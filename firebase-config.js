// إعداد ربط الصفحة بـ Firebase
// 1) احذف الكتلة التالية كلها، والصق مكانها كتلة firebaseConfig كما نسختها من Firebase
//    (إعدادات المشروع ← تطبيقاتك ← تطبيق الويب ← Config).
const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT.firebaseapp.com",
  projectId: "PASTE_PROJECT",
  storageBucket: "PASTE_PROJECT.appspot.com",
  messagingSenderId: "PASTE",
  appId: "PASTE"
};

// 2) اكتب بريدك الإلكتروني، وهو نفس بريد حساب مالك الصفحة في Firebase وفي قواعد Firestore.
const ownerEmail = "PASTE_YOUR_EMAIL";

window.ODM_FIREBASE = firebaseConfig;
window.ODM_OWNER = ownerEmail;
