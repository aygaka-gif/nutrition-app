# دليل رفع ملفات PWA وتجهيز التطبيق للقبول من أول مرة على Google Play

## 1. الملفات التي يجب رفعها إلى مستودع GitHub (`nutrition-app`)
ارفع جميع محتويات هذا المجلد إلى المجلد الرئيسي (Root) للمستودع بحيث تكون الروابط المباشرة كالتالي:
- `manifest.json` -> `https://aygaka-gif.github.io/nutrition-app/manifest.json`
- `service-worker.js` -> `https://aygaka-gif.github.io/nutrition-app/service-worker.js`
- `offline.html` -> `https://aygaka-gif.github.io/nutrition-app/offline.html`
- `privacy-policy.html` -> `https://aygaka-gif.github.io/nutrition-app/privacy-policy.html`
- `play-store-safe.js` -> `https://aygaka-gif.github.io/nutrition-app/play-store-safe.js`
- مجلد `icons/` وبداخله الصور الأربع (`icon-192.png`, `icon-192-maskable.png`, `icon-512.png`, `icon-512-maskable.png`)
- مجلد `.well-known/assetlinks.json` (ملاحظة: على GitHub أنشئ الملف باسم `.well-known/assetlinks.json` وتأكد أن المستودع لا يتجاهل المجلدات التي تبدأ بنقطة، وإذا احتجت يمكنك إضافة ملف فارغ باسم `.nojekyll` في الجذر).

---

## 2. الإضافات المطلوبة داخل ملف `index.html`

### أ) داخل وسم `<head>` (قبل `</head>` مباشرة):
```html
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#0f766e">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Nutrition Eye">
<link rel="apple-touch-icon" href="icons/icon-192.png">
```

### ب) قبل إغلاق `</body>` مباشرة:
```html
<script src="play-store-safe.js"></script>
```
*(هذا السكريبت يفعّل الـ Service Worker تلقائياً، ويضيف تنبيه إخلاء المسؤولية الطبية، ويخفي نصوص وأرقام التحويل عبر إنستاباي عند فتح التطبيق من Google Play مع إبقاء خانة كود التفعيل ظاهرة).*

---

## 3. توليد حزمة `.aab` عبر PWABuilder
1. افتح [PWABuilder](https://www.pwabuilder.com/) وأدخل الرابط:
   `https://aygaka-gif.github.io/nutrition-app/`
2. تأكد أن التقييم مكتمل (Manifest + Service Worker + Icons).
3. اختر **Package for stores -> Android -> Generate Package**.
4. استخدم اسم الحزمة (Package ID): `com.nutritioneye.pro` (نفس الاسم المكتوب في `assetlinks.json`).
5. نزّل الملف المضغوط واستخرج منه ملف **`.aab`** وملف التوقيع.

---

## 4. نقاط القبول من أول مرة في Google Play Console
1. **تحديث `assetlinks.json`:** بعد رفع `.aab` لأول مرة في Play Console، ادخل إلى **Setup -> App integrity -> App signing** وانسخ **SHA-256 certificate fingerprint**، ثم ضعه مكان `REPLACE_WITH_SHA256_FROM_GOOGLE_PLAY_CONSOLE` في ملف `.well-known/assetlinks.json` على GitHub (هذا يزيل شريط المتصفح العلوي من التطبيق).
2. **سياسة الخصوصية (Privacy Policy):** في قسم **App content -> Privacy policy**، ضع الرابط:
   `https://aygaka-gif.github.io/nutrition-app/privacy-policy.html`
3. **إقرار تطبيقات الصحة (Health Apps Declaration):** حدّد فئة **Nutrition and weight management** (تغذية وإدارة وزن) و**لا** تختر Medical / Clinical Decision Support، واكتب بوضوح أن التطبيق أداة مساعدة لتخطيط الوجبات ولا يشخّص أو يعالج الأمراض.
4. **أمان البيانات (Data Safety):** اختر أن التطبيق **لا يجمع ولا يشارك** بيانات المستخدمين مع أطراف ثالثة (لأن البيانات تُحفظ محلياً فقط).
5. **الاختبار المغلق (للحساب الشخصي):** قبل فتح النشر العام، ادعُ **12 مختبراً** على الأقل في مسار **Closed Testing** واطلب منهم البقاء مشتركين لمدة **14 يوماً متواصلة**.
