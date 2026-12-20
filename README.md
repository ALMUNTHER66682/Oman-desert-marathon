# ماراثون الصحراء العُماني 2027: نسخة GitHub للنتائج الحية

صفحة نتائج يفتحها أي شخص دون تسجيل دخول، وتتحدث مباشرة من Firebase.
لوحة الحكام والمنظمين في الصفحة نفسها على الرابط الذي ينتهي بـ `#control`، ويدخلها الطاقم بالبريد وكلمة المرور.

## الملفات
- `index.html`: الصفحة كاملة، والصور بداخلها.
- `firebase-config.js`: تضع فيه إعدادات Firebase وبريدك.
- `firestore.rules`: قواعد الحماية، تلصقها في Firebase ولا ترفعها إلى GitHub.

## أولاً: Firebase
1. افتح console.firebase.google.com وأنشئ مشروعاً جديداً (يمكنك إيقاف Google Analytics).
2. من Build اختر Firestore Database ثم Create database، واختر أقرب موقع لك، ثم Production mode.
3. في تبويب Rules احذف الموجود والصق محتوى `firestore.rules`، واكتب بريدك مكان PASTE_YOUR_EMAIL، ثم Publish.
4. من Build اختر Authentication ثم Get started، وفعّل Email/Password.
5. في تبويب Users اضغط Add user وأنشئ حسابك أنت، ثم حساباً لكل حكم أو منظم.
6. في تبويب Settings ثم User actions ألغِ تفعيل Enable create (sign-up)، حتى لا يستطيع غير من أنشأت لهم حسابات الدخول.
7. من الترس (Project settings) ثم Your apps اضغط رمز الويب `</>`، وسجّل تطبيقاً، وانسخ كتلة firebaseConfig.

## ثانياً: ملف الإعداد
افتح `firebase-config.js` والصق كتلة firebaseConfig مكان الكتلة الموجودة، واكتب بريدك في ownerEmail.

## ثالثاً: GitHub Pages
1. في github.com أنشئ مستودعاً جديداً عاماً (Public).
2. اضغط Add file ثم Upload files، وارفع `index.html` و`firebase-config.js`، ثم Commit.
3. من Settings ثم Pages اختر Deploy from a branch، والفرع main والمجلد / (root)، ثم Save.
4. بعد دقيقة أو اثنتين يظهر الرابط بالشكل https://اسمك.github.io/اسم-المستودع/
5. في Firebase: Authentication ثم Settings ثم Authorized domains، أضف `اسمك.github.io`.

## يوم السباق
- الجمهور: الرابط نفسه.
- الطاقم: الرابط مع `#control` في آخره، ثم الدخول بالبريد وكلمة المرور.
- أول دخول لكل حكم: يسجّل اسمه ولجنته، فيظهر لك في قسم الطاقم بصلاحية «الموقع فقط»، وتختار له الصلاحية.
- قائمة المتسابقين: حمّلها من قسم إدارة المتسابقين بملف Excel أو CSV. إلى أن تُحمَّل تظهر بيانات تجريبية.

## التكلفة
خطة Firebase المجانية تسمح بـ 50,000 قراءة في اليوم. كل زيارة للصفحة تقرأ سجل كل متسابق مرة، ثم سجلاً واحداً مع كل تسجيل وقت أثناء فتحها.
مع 500 متسابق يكفي ذلك نحو 100 زيارة في اليوم. لجمهور أكبر تحتاج خطة الدفع حسب الاستخدام (Blaze)، وسعر القراءة فيها نحو 0.03 دولار لكل 100,000 قراءة حسب موقع قاعدة البيانات.
