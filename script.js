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

// Loading splash (home page): lift it away once the page has loaded and the
// logo animation has had time to finish (about 1.5 s; less with reduced motion).
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('splash-js') || root.classList.contains('no-splash')) return;
  var start = Date.now();
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var minShow = reduced ? 500 : 1550;
  var done = false;
  var finish = function () {
    if (done) return;
    done = true;
    setTimeout(function () {
      root.classList.add('splash-done');
      // tell the service-area pop-up it can appear (after the splash has lifted)
      setTimeout(function () { document.dispatchEvent(new Event('vegam:splash-done')); }, 450);
      setTimeout(function () {
        var s = document.getElementById('splash');
        if (s && s.parentNode) s.parentNode.removeChild(s);
      }, 700);
    }, Math.max(0, minShow - (Date.now() - start)));
  };
  if (document.readyState === 'complete') finish();
  else window.addEventListener('load', finish);
  setTimeout(finish, 3000);   // slow connection: don't keep people waiting
})();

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

  // Mobile menu: drop-down sheet under the header with a dimmed backdrop.
  // Closes with the X button, the Escape key, a tap on the backdrop, a tap on
  // a link, or when the screen gets wide enough for the desktop menu.
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  var header = document.querySelector('.site-header');
  if (toggle && nav && header) {
    var root = document.documentElement;
    var mobile = window.matchMedia('(max-width: 860px)');
    var backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(backdrop);

    var setHeaderHeight = function () {
      root.style.setProperty('--header-h', Math.round(header.getBoundingClientRect().height) + 'px');
    };
    var isOpen = function () { return nav.classList.contains('open'); };

    var openMenu = function () {
      setHeaderHeight();
      nav.classList.add('open');
      root.classList.add('menu-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      var first = nav.querySelector('a');
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 50);
    };
    var closeMenu = function (returnFocus) {
      if (!isOpen()) return;
      nav.classList.remove('open');
      root.classList.remove('menu-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      if (returnFocus) toggle.focus({ preventScroll: true });
    };

    toggle.addEventListener('click', function () {
      if (isOpen()) closeMenu(false); else openMenu();
    });
    backdrop.addEventListener('click', function () { closeMenu(false); });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') { closeMenu(true); return; }
      // keep Tab inside the header (menu, button, logo, CTA) while open
      if (e.key === 'Tab' && !header.contains(document.activeElement)) {
        e.preventDefault();
        toggle.focus();
      }
    });
    var onBreakpoint = function () { if (!mobile.matches) closeMenu(false); };
    if (mobile.addEventListener) mobile.addEventListener('change', onBreakpoint);
    else if (mobile.addListener) mobile.addListener(onBreakpoint);
    // resize fallback: some browsers don't fire the media-query change event
    window.addEventListener('resize', function () {
      if (!isOpen()) return;
      if (!mobile.matches) closeMenu(false); else setHeaderHeight();
    });
    setHeaderHeight();
  }

  setupBooking();
  setupAreaPopup();
  setupBookMenu();

  // Current year in the footer
  document.querySelectorAll('.year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
});


/* ============================================================
   BOOK NOW — same "Pick date & time" sheet as the app.
   A button on every service card opens it.

   The customer picks how long they need (30 min, 1 hr, 1.5 hr, 2 hr).
   Booking gap: the first slot starts 2 hours after the customer
   opens the sheet (rounded up to :00 or :30), and the next slots
   follow at steps of the visit length:
     opened 11:30 AM, 30 min → 1:30, 2:00, 2:30, 3:00 …
     opened 11:30 AM, 1 hr   → 1:30, 2:30, 3:30 …
     opened 11:00 AM, 1 hr   → 1:00, 2:00, 3:00 …
   Other days keep the same rhythm from 8 AM. If the 2-hour mark is
   after working hours, the next morning is offered. Never before
   the soft launch. Confirming opens WhatsApp with the booking filled in
   (the website has no server).
   ============================================================ */
var VEGAM_BOOKING = {
  whatsapp: "919995588303",
  launch: new Date(2026, 11, 8, 0, 0, 0),   // 8 December 2026 (months count from 0)
  gapMinutes: 120,                          // booking gap: 2 hours
  roundTo: 30,                              // slots start on :00 or :30
  dayStart: 8 * 60,                         // first slot 8 AM (minutes from midnight)
  dayEnd: 20 * 60,                          // last slot must end by 8 PM
  durations: [30, 60, 90, 120],             // visit lengths the customer can pick (minutes)
  defaultDuration: 60,
  days: 14,                                 // how many day chips to show
  groups: [['Morning', 12 * 60], ['Afternoon', 16 * 60], ['Evening', 24 * 60]]   // name, starts before
};

function setupBooking() {
  var dialog = document.getElementById('book-dialog');
  var cards = document.querySelectorAll('.service');
  if (!dialog || !cards.length) return;

  var B = VEGAM_BOOKING;
  var $ = function (id) { return document.getElementById(id); };
  var lenBox = $('book-len');
  var form = $('book-form'), sub = $('book-sub'), daysBox = $('book-days'), slotsBox = $('book-slots');
  var monthEl = $('book-month'), earliestBtn = $('book-earliest'), earliestTxt = $('book-earliest-text');
  var sumDay = $('book-sum-day'), sumTime = $('book-sum-time'), confirmBtn = $('book-confirm');
  var areaSel = $('book-area'), nameIn = $('book-name'), errorBox = $('book-error');

  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  var dayOnly = function (d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  var addDays = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
  var sameDay = function (a, b) { return a && b && a.toDateString() === b.toDateString(); };
  var at = function (day, min) { return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, min); };
  // 750 → "12:30 PM"; short form drops ":00" → "8 AM" (like the app)
  var clock = function (min, short) {
    var h = Math.floor(min / 60) % 24, m = min % 60;
    var mm = (short && m === 0) ? '' : ':' + (m < 10 ? '0' : '') + m;
    return (h % 12 || 12) + mm + ' ' + (h < 12 ? 'AM' : 'PM');
  };
  var lenName = function (d) { return d < 60 ? d + ' min' : (d / 60) + ' hr'; };
  var slotRange = function (min) { return clock(min) + ' - ' + clock(min + state.dur); };
  var dayName = function (d) { return WD[d.getDay()] + ', ' + d.getDate() + ' ' + MO[d.getMonth()]; };
  var today = function () { return dayOnly(new Date(Date.now())); };
  var dayLabel = function (d) {
    if (sameDay(d, today())) return 'Today';
    if (sameDay(d, addDays(today(), 1))) return 'Tomorrow';
    return null;
  };

  // Work out, from the time right now: the earliest start, and the slot alignment (:00 or :30)
  var plan = null;
  var makePlan = function () {
    var now = new Date(Date.now());
    now.setSeconds(0, 0);
    var t = new Date(now.getTime() + B.gapMinutes * 60000);
    var mins = t.getHours() * 60 + t.getMinutes();
    var up = Math.ceil(mins / B.roundTo) * B.roundTo - mins;     // round up to :00 / :30
    t = new Date(t.getTime() + up * 60000);
    var anchor = t.getHours() * 60 + t.getMinutes();               // first slot time, e.g. 1:30 PM = 810
    var earliest = t < B.launch ? new Date(B.launch) : t;
    plan = { earliest: earliest, anchor: anchor };
  };
  // Slots for one day: steps of the visit length, in rhythm with the first slot, from the earliest start
  var slotsFor = function (day) {
    var list = [], step = state.dur;
    var start = B.dayStart + (((plan.anchor - B.dayStart) % step) + step) % step;
    for (var m = start; m + step <= B.dayEnd; m += step) {
      if (at(day, m) >= plan.earliest) list.push(m);
    }
    return list;
  };
  var isOpen = function (day, min) { return min !== null && slotsFor(day).indexOf(min) !== -1; };
  var firstSlot = function () {
    var d = dayOnly(plan.earliest);
    for (var i = 0; i < 3; i++, d = addDays(d, 1)) {
      var s = slotsFor(d);
      if (s.length) return { day: d, min: s[0] };
    }
    return null;
  };

  var state = { service: '', day: null, min: null, first: null, trigger: null, dur: B.defaultDuration };

  // Visit length buttons
  var renderLen = function () {
    lenBox.innerHTML = '';
    B.durations.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = lenName(d);
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', d === state.dur ? 'true' : 'false');
      if (d === state.dur) b.className = 'on';
      b.addEventListener('click', function () {
        if (d === state.dur) return;
        var keepDay = state.day;
        state.dur = d;
        makePlan();
        state.first = firstSlot();
        if (!state.first) return;
        // stay on the same day if it still has slots, starting from its first one
        var s = keepDay ? slotsFor(keepDay) : [];
        if (s.length) { state.day = keepDay; state.min = s[0]; }
        else { state.day = state.first.day; state.min = state.first.min; }
        render();
      });
      lenBox.appendChild(b);
    });
  };

  // "Book now" button on each card
  cards.forEach(function (card) {
    var h = card.querySelector('h3'), body = card.querySelector('.body');
    if (!h || !body) return;
    var name = h.textContent.trim();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-green btn-book';
    btn.textContent = 'Book now';
    btn.setAttribute('aria-label', 'Book ' + name);
    btn.addEventListener('click', function () { openBooking(name, btn); });
    body.appendChild(btn);
  });

  var renderDays = function () {
    daysBox.innerHTML = '';
    for (var i = 0; i < B.days; i++) {
      (function (d) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'book-day' + (sameDay(d, state.day) ? ' on' : '');
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', sameDay(d, state.day) ? 'true' : 'false');
        b.setAttribute('aria-label', dayName(d));
        var wd = document.createElement('span'); wd.className = 'wd'; wd.textContent = WD[d.getDay()];
        if (d.getDay() === 0 || d.getDay() === 6) wd.classList.add('wknd');
        var num = document.createElement('strong'); num.textContent = d.getDate();
        var lab = document.createElement('small'); lab.textContent = dayLabel(d) || MO[d.getMonth()];
        b.appendChild(wd); b.appendChild(num); b.appendChild(lab);
        b.addEventListener('click', function () {
          state.day = d;
          if (!isOpen(d, state.min)) state.min = slotsFor(d)[0] === undefined ? null : slotsFor(d)[0];
          render();
        });
        daysBox.appendChild(b);
      })(addDays(state.first.day, i));
    }
  };

  var renderSlots = function () {
    slotsBox.innerHTML = '';
    var slots = slotsFor(state.day);
    var from = 0;
    B.groups.forEach(function (g) {
      var inGroup = slots.filter(function (m) { return m >= from && m < g[1]; });
      from = g[1];
      if (!inGroup.length) return;     // hide a group with no slots left (e.g. morning, later today)
      var head = document.createElement('p'); head.className = 'book-group'; head.textContent = g[0];
      var grid = document.createElement('div'); grid.className = 'book-slots';
      grid.setAttribute('role', 'radiogroup'); grid.setAttribute('aria-label', g[0] + ' times');
      inGroup.forEach(function (m) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'book-slot';
        var on = state.min === m;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        if (on) { b.classList.add('on'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4L18 8"/></svg>'; }
        b.appendChild(document.createTextNode(clock(m, true)));
        b.addEventListener('click', function () { state.min = m; render(); });
        grid.appendChild(b);
      });
      slotsBox.appendChild(head);
      slotsBox.appendChild(grid);
    });
  };

  var render = function () {
    var f = state.first;
    earliestTxt.textContent = (dayLabel(f.day) || dayName(f.day)) + ' · ' + slotRange(f.min);
    var onEarliest = sameDay(state.day, f.day) && state.min === f.min;
    earliestBtn.classList.toggle('on', onEarliest);
    earliestBtn.setAttribute('aria-pressed', onEarliest ? 'true' : 'false');
    renderLen();
    sub.textContent = state.service + ' · ' + lenName(state.dur);
    monthEl.textContent = MONTH[state.day.getMonth()] + ' ' + state.day.getFullYear();
    renderDays();
    renderSlots();
    sumDay.textContent = dayName(state.day);
    if (state.min !== null) {
      sumTime.textContent = slotRange(state.min) + ' · ' + lenName(state.dur);
      confirmBtn.textContent = 'Confirm ' + dayName(state.day) + ' · ' + clock(state.min);
      confirmBtn.disabled = false;
    } else {
      sumTime.textContent = 'Pick a time';
      confirmBtn.textContent = 'Pick a time';
      confirmBtn.disabled = true;
    }
    showError('');
  };

  var showError = function (msg) { errorBox.textContent = msg; errorBox.hidden = !msg; };

  // Recalculate from the current time; keep the customer's pick if it still fits
  var refresh = function () {
    makePlan();
    state.first = firstSlot();
    if (!state.first) return false;
    if (!state.day || !isOpen(state.day, state.min)) { state.day = state.first.day; state.min = state.first.min; }
    return true;
  };

  window.vegamOpenBooking = openBooking;   // used by the hero "Book now" drop-down
  function openBooking(service, trigger) {
    state.service = service;
    state.trigger = trigger;
    state.day = null; state.min = null;   // each opening starts from the earliest slot
    var savedArea = getSavedArea();       // area picked in the service-area pop-up
    if (savedArea) areaSel.value = savedArea;
    if (!refresh()) return;
    render();
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    document.documentElement.classList.add('book-open');
    // show the picked day chip without losing the row's side padding
    var on = daysBox.querySelector('.on');
    var first = daysBox.firstElementChild;
    daysBox.scrollLeft = (on && first) ? on.getBoundingClientRect().left - first.getBoundingClientRect().left : 0;
  }
  var closeBooking = function () { if (dialog.close) dialog.close(); else dialog.removeAttribute('open'); };

  earliestBtn.addEventListener('click', function () {
    state.day = state.first.day; state.min = state.first.min; render();
    daysBox.scrollLeft = 0;
  });
  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('book-open');
    if (state.trigger) state.trigger.focus({ preventScroll: true });
  });
  dialog.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeBooking); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) closeBooking(); });

  // ---- Share my location (phone GPS → Google Maps link in the WhatsApp message) ----
  // Nothing is stored or sent anywhere by the website: the link only goes into
  // the WhatsApp message the customer sends themselves.
  var loc = null;
  var locBox = $('book-loc'), locBtn = $('book-loc-btn'), locTitle = $('book-loc-title');
  var locNote = $('book-loc-note'), locRemove = $('book-loc-remove');
  var LOC_HINT = 'So your Vegam Partner finds your home easily (optional)';
  var setLoc = function (status, title, note) {
    locBox.className = 'book-loc' + (status ? ' ' + status : '');
    locTitle.textContent = title;
    locNote.textContent = note;
    locRemove.hidden = status !== 'done';
    locBtn.disabled = status === 'busy';
    locBtn.setAttribute('aria-pressed', status === 'done' ? 'true' : 'false');
  };
  var clearLoc = function () { loc = null; setLoc('', 'Share my location', LOC_HINT); };

  // The site's Permissions-Policy header (set in Cloudflare) must allow geolocation=(self)
  var policy = document.permissionsPolicy || document.featurePolicy;
  var policyBlocks = !!(policy && policy.allowsFeature && !policy.allowsFeature('geolocation'));
  if (!('geolocation' in navigator) || policyBlocks) {
    setLoc('fail', 'Location not available', 'This browser can\'t share location. You can send it on WhatsApp instead.');
    locBtn.disabled = true;
  } else {
    locBtn.addEventListener('click', function () {
      setLoc('busy', 'Finding your location…', 'Allow location access if your phone asks.');
      navigator.geolocation.getCurrentPosition(function (pos) {
        loc = {
          lat: pos.coords.latitude.toFixed(6),
          lng: pos.coords.longitude.toFixed(6),
          acc: Math.round(pos.coords.accuracy || 0)
        };
        setLoc('done', 'Location added', loc.acc ? 'Accurate to about ' + loc.acc + ' m' : 'Your current location will be sent');
      }, function (err) {
        loc = null;
        var msg = err && err.code === 1
          ? 'Location permission was blocked. Turn it on in your browser settings, or send it on WhatsApp.'
          : 'Couldn\'t get your location. Tap to try again, or send it on WhatsApp.';
        setLoc('fail', 'Share my location', msg);
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    });
    locRemove.addEventListener('click', clearLoc);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var picked = { day: state.day, min: state.min };
    refresh();
    if (!sameDay(picked.day, state.day) || picked.min !== state.min) {
      // time moved on while the sheet was open: the slots were updated
      render();
      showError('The times have been updated to keep a 2-hour gap. Please check your time and confirm again.');
      return;
    }
    var name = nameIn.value.replace(/\s+/g, ' ').trim().slice(0, 60);
    var lines = [
      'Hi Vegam, I would like to book a visit.',
      '',
      'Service: ' + state.service,
      'Date: ' + dayName(state.day) + ' ' + state.day.getFullYear(),
      'Time: ' + slotRange(state.min) + ' (' + lenName(state.dur) + ')',
      'Area: ' + areaSel.value
    ];
    if (name) lines.push('Name: ' + name);
    if (loc) lines.push('Location: https://maps.google.com/?q=' + loc.lat + ',' + loc.lng);
    window.open('https://wa.me/' + B.whatsapp + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    closeBooking();
  });
}

/* ============================================================
   SERVICE AREA POP-UP — appears just after the splash and asks
   where the customer's home is. A served area is remembered and
   filled into the booking window; "Somewhere else" offers the
   waitlist. Shown once per visit, never again once an area is picked.
   ============================================================ */
var VEGAM_AREAS = ['Kakkanad', 'Infopark', 'Edachira'];

function getSavedArea() {
  try {
    var a = localStorage.getItem('vegamArea');
    return VEGAM_AREAS.indexOf(a) !== -1 ? a : '';
  } catch (e) { return ''; }
}

function setupAreaPopup() {
  var dlg = document.getElementById('area-dialog');
  if (!dlg || !dlg.showModal) return;
  var root = document.documentElement;
  var steps = { ask: document.getElementById('area-ask'), yes: document.getElementById('area-yes'), no: document.getElementById('area-no') };
  var yesName = document.getElementById('area-yes-name');

  var show = function (name) {
    Object.keys(steps).forEach(function (k) { steps[k].hidden = k !== name; });
    var focusMe = steps[name].querySelector('button, a');
    if (focusMe) focusMe.focus({ preventScroll: true });
  };
  var close = function () { if (dlg.open) dlg.close(); };

  dlg.querySelectorAll('[data-area]').forEach(function (b) {
    b.addEventListener('click', function () {
      var area = b.getAttribute('data-area');
      if (area) {
        try { localStorage.setItem('vegamArea', area); } catch (e) {}
        yesName.textContent = area;
        show('yes');
      } else {
        show('no');
      }
    });
  });
  // "Check your service area" in the hero drop-down opens this pop-up on demand
  window.vegamAskArea = function () {
    var book = document.getElementById('book-dialog');
    if (book && book.open) return;
    show('ask');
    if (!dlg.open) dlg.showModal();
    root.classList.add('area-open');
  };
  dlg.querySelectorAll('[data-area-back]').forEach(function (b) { b.addEventListener('click', function () { show('ask'); }); });
  dlg.querySelectorAll('[data-area-close]').forEach(function (b) { b.addEventListener('click', close); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('close', function () {
    root.classList.remove('area-open');
    try { sessionStorage.setItem('vegamAreaAsked', '1'); } catch (e) {}
  });

  // Should it appear at all?
  var asked = false;
  try { asked = !!sessionStorage.getItem('vegamAreaAsked'); } catch (e) {}
  if (asked || getSavedArea()) return;

  var opened = false;
  var open = function () {
    if (opened) return;
    opened = true;
    // don't interrupt someone who is already booking
    var book = document.getElementById('book-dialog');
    if (book && book.open) return;
    var menu = document.getElementById('book-menu');   // or browsing the hero Book now menu
    if (menu && menu.classList.contains('open')) return;
    show('ask');
    dlg.showModal();
    root.classList.add('area-open');
  };
  var splashShowing = root.classList.contains('splash-js') && !root.classList.contains('no-splash') && !root.classList.contains('splash-done');
  if (splashShowing) {
    document.addEventListener('vegam:splash-done', open);
    setTimeout(open, 4500);              // in case the splash event never comes
  } else {
    setTimeout(open, 700);
  }
}

/* ============================================================
   HERO "BOOK NOW" DROP-DOWN — one list headed "Services", with a
   photo of the service under the pointer and a link to check the
   service area. Picking a service opens the same "Pick date & time"
   window as the Book now buttons on the cards. Built from the
   service cards, so it always matches them.
   ============================================================ */
function setupBookMenu() {
  var menu = document.getElementById('book-menu');
  var btn = document.getElementById('hero-book');
  var panel = document.getElementById('book-panel');
  if (!menu || !btn || !panel || !window.vegamOpenBooking) return;

  var items = [];
  document.querySelectorAll('#services .service').forEach(function (card) {
    var h = card.querySelector('h3'), img = card.querySelector('img');
    if (h) items.push({ name: h.textContent.trim(), img: img ? img.getAttribute('src') : '', alt: img ? img.alt : '' });
  });
  if (!items.length) return;

  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  var list = el('div', 'bp-list');
  list.appendChild(el('p', 'bp-title', 'Services'));
  var ul = el('ul', 'bp-items');
  list.appendChild(ul);
  var pic = el('div', 'bp-pic');
  var img = el('img');
  img.alt = ''; img.decoding = 'async';
  pic.appendChild(img);
  var setPic = function (item) { img.src = item.img; img.alt = item.alt; };

  items.forEach(function (item) {
    var li = el('li');
    var b = el('button', 'bp-item', item.name);
    b.type = 'button';
    b.addEventListener('mouseenter', function () { setPic(item); });
    b.addEventListener('focus', function () { setPic(item); });
    b.addEventListener('click', function () { close(); window.vegamOpenBooking(item.name, btn); });
    li.appendChild(b); ul.appendChild(li);
  });

  var area = el('button', 'bp-area');
  area.type = 'button';
  area.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg><span>Check your service area</span>';
  area.addEventListener('click', function () { close(); if (window.vegamAskArea) window.vegamAskArea(); else location.hash = 'services'; });
  list.appendChild(area);

  panel.appendChild(list); panel.appendChild(pic);

  btn.setAttribute('role', 'button');
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-controls', 'book-panel');
  btn.setAttribute('aria-expanded', 'false');

  var isOpen = function () { return !panel.hidden; };
  var open = function () {
    setPic(items[0]);
    panel.hidden = false;
    menu.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  };
  var close = function () {
    panel.hidden = true;
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  };
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    if (isOpen()) close(); else { open(); ul.querySelector('button').focus({ preventScroll: true }); }
  });
  document.addEventListener('click', function (e) { if (isOpen() && !menu.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { close(); btn.focus(); } });
}

/* ============================================================
   Caveat (handwritten step numbers and footer note): loaded after the page,
   so it never holds up the first paint. DM Sans is self-hosted in styles.css.
   ============================================================ */
(function () {
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap';
  document.head.appendChild(l);
})();
