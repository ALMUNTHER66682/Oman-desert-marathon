// Oman Desert Marathon: staff passwords. Only the page owner can set a new temporary password.
import { http } from '@google-cloud/functions-framework';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { createHash } from 'crypto';
initializeApp();
const ORIGIN = 'https://almunther66682.github.io';
const OWNER_HASH = '86cb9d170b7a0bee3c83534d5910fd77de387af9a5d6fec6049fb2b2fb3f9aab';
http('staffpw', async (req, res) => {
res.set('Access-Control-Allow-Origin', ORIGIN);
res.set('Vary', 'Origin');
if (req.method === 'OPTIONS') {
res.set('Access-Control-Allow-Methods', 'POST');
res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
res.set('Access-Control-Max-Age', '3600');
return res.status(204).send('');
}
if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
let me;
try {
const tok = String(req.get('Authorization') || '').replace(/^Bearer\s+/i, '');
me = await getAuth().verifyIdToken(tok, true);
} catch (e) {
return res.status(401).json({ error: 'auth' });
}
const body = req.body && typeof req.body === 'object' ? req.body : {};
const db = getFirestore();
try {
if (body.action === 'changed') {
const ref = db.doc('staff/' + me.uid);
const s = await ref.get();
if (s.exists && s.get('pw') === 'temp') await ref.update({ pw: 'own' });
return res.json({ ok: true });
}
if (body.action === 'reset') {
const email = String(me.email || '').toLowerCase();
const isOwner = !!email && createHash('sha256').update(email).digest('hex') === OWNER_HASH;
if (!isOwner) return res.status(403).json({ error: 'not-allowed' });
const uid = String(body.uid || ''), pw = String(body.password || '');
if (!/^[A-Za-z0-9]{10,64}$/.test(uid) || uid === me.uid) return res.status(400).json({ error: 'uid' });
if (pw.length < 6 || pw.length > 64) return res.status(400).json({ error: 'weak' });
const ref = db.doc('staff/' + uid);
const s = await ref.get();
if (!s.exists) return res.status(404).json({ error: 'no-staff' });
if (s.get('access') === 'relay') return res.status(403).json({ error: 'not-allowed' });
await getAuth().updateUser(uid, { password: pw });
await getAuth().revokeRefreshTokens(uid);
await ref.update({ pw: 'temp' });
return res.json({ ok: true });
}
return res.status(400).json({ error: 'action' });
} catch (e) {
return res.status(500).json({ error: 'failed' });
}
});
