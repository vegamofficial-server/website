/* ============================================================
   VEGAM LINKS — edit these in one place and every page updates.

   waitlist:  paste your Google Form link here.
              While it's empty, "Join the waitlist" opens WhatsApp instead.
   instagram: paste your Instagram profile link here,
              e.g. "https://www.instagram.com/vegam.official/"
              While it's empty, the Instagram links stay hidden.
   ============================================================ */
var VEGAM_LINKS = {
  waitlist: "",
  instagram: "https://www.instagram.com/vegam.services/"
};

// Anti-clickjacking: GitHub Pages can't send the X-Frame-Options header, so if
// another site loads Vegam inside a hidden frame, break out of it.
if (window.top !== window.self) {
  try { window.top.location = window.self.location.href; }
  catch (e) { document.documentElement.style.display = 'none'; }
}

// Safety check: only accept https links to the expected sites, so a typo or a
// tampered value can never turn a button into a "javascript:" or phishing link.
function safeUrl(value, allowedHosts) {
  try {
    var u = new URL(value);
    if (u.protocol !== 'https:') return '';
    var host = u.hostname.toLowerCase();
    var ok = allowedHosts.some(function (h) { return host === h || host.slice(-(h.length + 1)) === '.' + h; });
    return ok ? u.href : '';
  } catch (e) { return ''; }
}
VEGAM_LINKS.waitlist = safeUrl(VEGAM_LINKS.waitlist, ['docs.google.com', 'forms.gle', 'forms.office.com', 'wa.me']);
VEGAM_LINKS.instagram = safeUrl(VEGAM_LINKS.instagram, ['instagram.com']);

document.addEventListener('DOMContentLoaded', function () {
  // Apply the links above
  if (VEGAM_LINKS.waitlist) {
    document.querySelectorAll('[data-link="waitlist"]').forEach(function (a) { a.href = VEGAM_LINKS.waitlist; });
  }
  if (VEGAM_LINKS.instagram) {
    var handle = VEGAM_LINKS.instagram.replace(/\/+$/, '').split('/').pop();
    document.querySelectorAll('[data-link="instagram"]').forEach(function (a) {
      a.href = VEGAM_LINKS.instagram;
      if (a.hasAttribute('data-show-handle') && handle) a.textContent = '@' + handle;
    });
  } else {
    document.querySelectorAll('[data-link="instagram"]').forEach(function (a) {
      var li = a.closest('li');
      (li || a).style.display = 'none';
    });
    document.querySelectorAll('[data-hide-if-empty="instagram"]').forEach(function (el) { el.style.display = 'none'; });
  }

  // Mobile menu (drawer below the header, ≤900px — keep in sync with styles.css)
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  var backdrop = document.querySelector('.nav-backdrop');
  var header = document.querySelector('.site-header');
  var mobile = window.matchMedia('(max-width: 900px)');
  if (toggle && nav) {
    var isOpen = function () { return nav.classList.contains('open'); };

    var setOpen = function (open, restoreFocus) {
      nav.classList.toggle('open', open);
      if (backdrop) backdrop.classList.toggle('open', open);
      document.documentElement.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) {
        var first = nav.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      } else if (restoreFocus) {
        toggle.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener('click', function () { setOpen(!isOpen(), false); });
    if (backdrop) backdrop.addEventListener('click', function () { setOpen(false, true); });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { if (isOpen()) setOpen(false, false); });
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false, true); return; }
      // Keep Tab focus inside the header (logo, waitlist, menu button, links) while open
      if (e.key === 'Tab' && header) {
        var items = Array.prototype.filter.call(
          header.querySelectorAll('a[href], button'),
          function (el) { return el.offsetWidth || el.offsetHeight || el.getClientRects().length; }
        );
        if (!items.length) return;
        var firstEl = items[0], lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
        else if (!header.contains(document.activeElement)) { e.preventDefault(); firstEl.focus(); }
      }
    });

    // Rotating a tablet / resizing to desktop width: drop the open state
    var onChange = function (e) { if (!e.matches && isOpen()) setOpen(false, false); };
    if (mobile.addEventListener) mobile.addEventListener('change', onChange);
    else if (mobile.addListener) mobile.addListener(onChange);
  }

  // Current year in the footer
  document.querySelectorAll('.year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
});
