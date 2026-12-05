// Google Analytics 4 (property "vegamservices.com", stream "Vegam website").
// Kept in its own file because the site's Content-Security-Policy blocks inline <script> code.
// Allowed in the CSP on every page: googletagmanager.com, google-analytics.com, analytics.google.com
// Ad features are off: these statistics are not used for advertising (see privacy.html#cookies).
(function () {
  var ID = 'G-6B8Y3N66GE';
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
})();
