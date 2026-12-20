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

// 2) اكتب بريدك الإلكتروني، وهو نفس بريد حساب مالك الصفحة في Firebase وفي قواعد Firestore.
const ownerEmail = "PASTE_YOUR_EMAIL";

window.ODM_FIREBASE = firebaseConfig;
window.ODM_OWNER = ownerEmail;
