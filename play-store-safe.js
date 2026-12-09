/**
 * Nutrition Eye Pro — PWA & Google Play Compliance Helper
 * 1) Registers the Service Worker for offline support & PWABuilder readiness.
 * 2) In Android TWA / Standalone app mode, hides external payment instructions (e.g., InstaPay)
 *    to comply with Google Play Payments Policy, keeping only the Activation Code input.
 * 3) Appends a clear Medical Disclaimer footer required by Google Play Health Apps Policy.
 */
(function () {
  // 1. Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./service-worker.js').catch(function (err) {
        console.warn('SW registration failed:', err);
      });
    });
  }

  // 2. Detect Android App (TWA) or Standalone PWA mode
  var isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.indexOf('android-app://') !== -1 ||
    new URLSearchParams(window.location.search).get('source') === 'pwa';

  document.addEventListener('DOMContentLoaded', function () {
    // Add Medical Disclaimer banner/footer (always visible for Health Policy compliance)
    if (!document.getElementById('nep-medical-disclaimer')) {
      var disclaimer = document.createElement('div');
      disclaimer.id = 'nep-medical-disclaimer';
      disclaimer.setAttribute('dir', 'rtl');
      disclaimer.style.cssText =
        'margin:16px auto;padding:10px 14px;max-width:960px;background:#fefce8;border:1px solid #fde047;border-radius:8px;font-size:12px;line-height:1.6;color:#713f12;text-align:center;';
      disclaimer.innerHTML =
        '<strong>تنبيه طبي:</strong> هذا التطبيق أداة مساعدة لتخطيط الوجبات وحساب القيم الغذائية فقط، ولا يغني عن الاستشارة الطبية المتخصصة ولا يُستخدم للتشخيص أو العلاج. ' +
        '<a href="privacy-policy.html" style="color:#0f766e;font-weight:700;text-decoration:underline;margin-right:6px;">سياسة الخصوصية وإخلاء المسؤولية</a>';
      document.body.appendChild(disclaimer);
    }

    // In Google Play / Standalone app mode: hide external payment instructions (InstaPay / transfer numbers)
    if (isStandalone) {
      var style = document.createElement('style');
      style.textContent = '.web-only-payment, [data-payment-external="true"] { display: none !important; }';
      document.head.appendChild(style);

      // Fallback text-based hiding for elements mentioning external payment instructions
      var candidates = document.querySelectorAll('section, div, p, li, a, button');
      candidates.forEach(function (el) {
        if (el.closest('#nep-medical-disclaimer')) return;
        var hasInput = el.querySelector('input, textarea, select');
        if (hasInput) return; // Never hide containers that hold the activation code input
        var txt = (el.textContent || '').trim();
        if (
          txt.length > 0 &&
          txt.length < 600 &&
          (txt.indexOf('إنستاباي') !== -1 ||
            txt.indexOf('InstaPay') !== -1 ||
            txt.indexOf('01024387652') !== -1 ||
            txt.indexOf('حول المبلغ') !== -1 ||
            txt.indexOf('ج.م') !== -1)
        ) {
          el.style.display = 'none';
        }
      });
    }
  });
})();
