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

// 3) Optional: satellite map. Paste an ArcGIS Location Platform API key here to show the satellite button.
window.ODM_ESRI_KEY = "";
