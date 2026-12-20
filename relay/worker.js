/*
  Oman Desert Marathon: tracking relay (Cloudflare Worker)

  Each organiser's phone runs the free Traccar Client app (or OwnTracks).
  The app sends its location here; this relay checks the phone's code and
  writes the position to that organiser's entry on the site's map.

  Settings in Cloudflare (Settings > Variables and Secrets):
    RELAY_USER  the username of the relay account you created on the control page
    RELAY_PASS  that account's password (add it as a Secret)

  Nothing else needs changing. The relay reads the public Firebase settings
  from the site itself.
*/
const SITE = 'https://almunther66682.github.io/Oman-desert-marathon/';
const MIN_GAP_MS = 10000;      // ignore updates from the same phone closer than 10 seconds apart
const CODE_RE = /^[A-Za-z0-9_-]{12,64}$/;

let CFG = null;                 // {apiKey, projectId, authDomain}
let AUTH = null;                // {idToken, refreshToken, exp}
const CODES = new Map();        // code -> {uid, until}
const LAST = new Map();         // code -> time of last write

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (request.method === 'GET' && !url.searchParams.has('id') && !url.searchParams.has('deviceid')) {
        return text('Oman Desert Marathon tracking relay is running.', 200);
      }
      const fix = await readFix(request, url);
      if (!fix) return text('No location in this request.', 400);
      if (!CODE_RE.test(fix.code)) return text('Unknown device.', 403);

      const uid = await uidFor(fix.code, env);
      if (!uid) return text('Unknown device.', 403);

      const last = LAST.get(fix.code) || 0;
      if (fix.t - last < MIN_GAP_MS) return ok();   // older, repeated or too soon after the last one
      await writePos(uid, fix, env);
      LAST.set(fix.code, fix.t);
      return ok();
    } catch (e) {
      return text('Relay error: ' + (e && e.message || e), 500);
    }
  }
};

const ok = () => new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } });
const text = (s, status) => new Response(s, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });

/* ---------- reading the app's request (Traccar old and new formats, OwnTracks) ---------- */
async function readFix(request, url) {
  const q = Object.fromEntries(url.searchParams);
  let body = null;
  if (request.method === 'POST') {
    const type = (request.headers.get('content-type') || '').toLowerCase();
    const raw = await request.text();
    if (raw) {
      if (type.includes('json') || /^\s*[\[{]/.test(raw)) { try { body = JSON.parse(raw); } catch (e) { body = null; } }
      else if (type.includes('form') || raw.includes('=')) body = Object.fromEntries(new URLSearchParams(raw));
    }
  }
  const items = [];
  const push = (o, base) => { if (o && typeof o === 'object') items.push({ ...base, ...o }); };
  if (Array.isArray(body)) body.forEach(o => push(o, q));
  else if (body && typeof body === 'object') {
    const loc = body.location;
    if (Array.isArray(loc)) loc.forEach(l => push(l, { ...q, device_id: body.device_id ?? body.deviceId ?? body.id }));
    else if (loc && typeof loc === 'object') push(loc, { ...q, device_id: body.device_id ?? body.deviceId ?? body.id });
    else push(body, q);
  } else push(q, {});

  let best = null;
  for (const o of items) {
    const f = one(o, request);
    if (f && (!best || f.t >= best.t)) best = f;
  }
  return best;
}

function one(o, request) {
  const c = o.coords || {};
  let lat = num(c.latitude ?? o.lat ?? o.latitude);
  let lon = num(c.longitude ?? o.lon ?? o.lng ?? o.longitude);
  if ((lat === null || lon === null) && typeof o.location === 'string') {
    const [a, b] = o.location.split(',').map(num); lat = a; lon = b;
  }
  if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180 || (lat === 0 && lon === 0)) return null;
  const code = String(o.device_id ?? o.deviceId ?? o.id ?? o.deviceid ?? request.headers.get('x-limit-d') ?? '').trim();
  const acc = num(c.accuracy ?? o.accuracy ?? o.acc);
  let b = o.battery && typeof o.battery === 'object' ? num(o.battery.level) : num(o.batt ?? o.battery);
  if (b !== null && b <= 1 && !('batt' in o)) b = b * 100;
  return { code, lat, lon, acc, b: b === null ? null : Math.max(0, Math.min(100, Math.round(b))), t: when(o.timestamp ?? o.tst ?? o.time) };
}

function num(v) { const n = typeof v === 'number' ? v : parseFloat(v); return Number.isFinite(n) ? n : null; }

function when(v) {
  const now = Date.now();
  let t = null;
  if (typeof v === 'number' || (/^\d+(\.\d+)?$/.test(String(v || '')))) { t = Number(v); if (t < 1e12) t *= 1000; }
  else if (v) { t = Date.parse(String(v).replace(' ', 'T')); }
  if (!Number.isFinite(t) || t > now + 5 * 60000 || t < now - 24 * 3600000) t = now;
  return Math.round(t);
}

/* ---------- Firebase ---------- */
async function config() {
  if (CFG) return CFG;
  const r = await fetch(SITE + 'firebase-config.js', { cf: { cacheTtl: 300 } });
  const s = await r.text();
  const get = k => { const m = s.match(new RegExp(k + '\\s*:\\s*["\']([^"\']+)["\']')); return m && m[1]; };
  const cfg = { apiKey: get('apiKey'), projectId: get('projectId'), authDomain: get('authDomain') };
  if (!cfg.apiKey || !cfg.projectId || !cfg.authDomain) throw new Error('could not read the site settings');
  CFG = cfg;
  return CFG;
}

async function idToken(env) {
  const cfg = await config();
  if (AUTH && AUTH.exp > Date.now() + 120000) return AUTH.idToken;
  if (!env.RELAY_USER || !env.RELAY_PASS) throw new Error('RELAY_USER or RELAY_PASS is not set in Cloudflare');
  let r, j;
  if (AUTH && AUTH.refreshToken) {
    r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + cfg.apiKey, {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(AUTH.refreshToken)
    });
    j = await r.json();
    if (r.ok) { AUTH = { idToken: j.id_token, refreshToken: j.refresh_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 }; return AUTH.idToken; }
  }
  const user = String(env.RELAY_USER).trim().toLowerCase();
  const email = user.includes('@') ? user : user + '@' + cfg.authDomain;
  r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + cfg.apiKey, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: env.RELAY_PASS, returnSecureToken: true })
  });
  j = await r.json();
  if (!r.ok) throw new Error('relay sign-in failed: ' + (j.error && j.error.message || r.status));
  AUTH = { idToken: j.idToken, refreshToken: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 };
  return AUTH.idToken;
}

const docs = cfg => `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/`;

async function uidFor(code, env) {
  const hit = CODES.get(code);
  if (hit && hit.until > Date.now()) return hit.uid;
  const cfg = await config(), tok = await idToken(env);
  const r = await fetch(docs(cfg) + 'trk/' + encodeURIComponent(code), { headers: { authorization: 'Bearer ' + tok } });
  if (r.status === 404) { CODES.set(code, { uid: null, until: Date.now() + 60000 }); return null; }
  if (!r.ok) throw new Error('could not check the device code (' + r.status + ')');
  const j = await r.json();
  const uid = j.fields && j.fields.uid && j.fields.uid.stringValue || null;
  CODES.set(code, { uid, until: Date.now() + 5 * 60000 });
  return uid;
}

async function writePos(uid, fix, env) {
  const cfg = await config(), tok = await idToken(env);
  const f = { lat: { doubleValue: fix.lat }, lon: { doubleValue: fix.lon }, t: { integerValue: String(fix.t) }, src: { stringValue: 'app' } };
  if (fix.acc !== null) f.acc = { doubleValue: fix.acc };
  if (fix.b !== null) f.b = { integerValue: String(fix.b) };
  const u = docs(cfg) + 'staff/' + encodeURIComponent(uid) + '?updateMask.fieldPaths=pos&currentDocument.exists=true';
  const r = await fetch(u, {
    method: 'PATCH', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' },
    body: JSON.stringify({ fields: { pos: { mapValue: { fields: f } } } })
  });
  if (!r.ok) {
    if (r.status === 404) CODES.delete(fix.code);
    throw new Error('could not save the location (' + r.status + ')');
  }
}
