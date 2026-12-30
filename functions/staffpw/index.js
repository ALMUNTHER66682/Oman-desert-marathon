/* Oman Desert Marathon: staff passwords.
   POST with the caller's Firebase sign-in token (Authorization: Bearer ...) and a JSON body:
   {action:'reset', uid, password}  the page owner, or a full-access organiser, gives a staff member a new temporary password
   {action:'changed'}               the caller changed their own password on the page; clears the "temporary" mark */
const admin = require('firebase-admin');
const crypto = require('crypto');
admin.initializeApp();

const ORIGIN = 'https://almunther66682.github.io';
const OWNER_HASH = '86cb9d170b7a0bee3c83534d5910fd77de387af9a5d6fec6049fb2b2fb3f9aab'; // SHA-256 of the owner's email, same as firebase-config.js

exports.staffpw = async (req, res) => {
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
    me = await admin.auth().verifyIdToken(tok, true);
  } catch (e) {
    return res.status(401).json({ error: 'auth' });
  }
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const db = admin.firestore();
  try {
    if (body.action === 'changed') {
      const ref = db.doc('staff/' + me.uid);
      const s = await ref.get();
      if (s.exists && s.get('pw') === 'temp') await ref.update({ pw: 'own' });
      return res.json({ ok: true });
    }
    if (body.action === 'reset') {
      const email = String(me.email || '').toLowerCase();
      const isOwner = !!email && crypto.createHash('sha256').update(email).digest('hex') === OWNER_HASH;
      let full = isOwner;
      if (!full) {
        const c = await db.doc('staff/' + me.uid).get();
        full = c.exists && c.get('access') === 'full';
      }
      if (!full) return res.status(403).json({ error: 'not-allowed' });
      const uid = String(body.uid || ''), pw = String(body.password || '');
      if (!/^[A-Za-z0-9]{10,64}$/.test(uid) || uid === me.uid) return res.status(400).json({ error: 'uid' });
      if (pw.length < 6 || pw.length > 64) return res.status(400).json({ error: 'weak' });
      const ref = db.doc('staff/' + uid);
      const s = await ref.get();
      if (!s.exists) return res.status(404).json({ error: 'no-staff' });
      if (s.get('access') === 'relay') return res.status(403).json({ error: 'not-allowed' });
      if (s.get('access') === 'full' && !isOwner) return res.status(403).json({ error: 'not-allowed' });
      await admin.auth().updateUser(uid, { password: pw });
      await admin.auth().revokeRefreshTokens(uid);
      await ref.update({ pw: 'temp' });
      return res.json({ ok: true });
    }
    return res.status(400).json({ error: 'action' });
  } catch (e) {
    return res.status(500).json({ error: 'failed' });
  }
};
