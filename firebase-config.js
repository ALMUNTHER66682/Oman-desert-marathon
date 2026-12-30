// إعداد ربط الصفحة بـ Firebase
// 1) احذف الكتلة التالية كلها، والصق مكانها كتلة firebaseConfig كما نسختها من Firebase
//    (إعدادات المشروع ← تطبيقاتك ← تطبيق الويب ← Config).
const firebaseConfig = {
  apiKey: "AIzaSyC_r2GPybDUljDVbA2Zq7lMa8hYAhszXt4",
  authDomain: "oman-desert-marathon.firebaseapp.com",
  projectId: "oman-desert-marathon",
  storageBucket: "oman-desert-marathon.firebasestorage.app",
  messagingSenderId: "1077075400445",
  appId: "1:1077075400445:web:f0df21702edf2a569d9094"
};

// 2) Owner account: stored as a fingerprint (SHA-256) so the email itself is not public.
window.ODM_OWNER_HASH = "86cb9d170b7a0bee3c83534d5910fd77de387af9a5d6fec6049fb2b2fb3f9aab";

window.ODM_FIREBASE = firebaseConfig;

// 3) Optional: satellite map. Paste your MapTiler API key (cloud.maptiler.com > API keys) between the quotes
//    to show the satellite button. Map data © MapTiler © OpenStreetMap contributors.
window.ODM_MAPTILER_KEY = "OhOYRDVE6kWj7VGyAJOz";

// 4) Optional: tracking app relay. After you set up the Cloudflare relay (see relay/SETUP-ar.md), paste its address
//    between the quotes, for example https://odm-relay.yourname.workers.dev
window.ODM_RELAY_URL = "https://odm-relay.almunther94111669.workers.dev";
// 5) Staff passwords: the server address that lets only the page owner set a new temporary password for an organiser.
window.ODM_ADMIN_URL = "https://staffpw-1077075400445.europe-west1.run.app";
