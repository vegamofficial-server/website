// Loading splash: runs in <head> so a repeat visit in the same browser tab
// session skips the logo animation before anything is drawn.
// (Kept in its own file because the site's Content-Security-Policy blocks inline scripts.)
(function () {
  var root = document.documentElement;
  try {
    if (sessionStorage.getItem('vegamSplashSeen')) root.classList.add('no-splash');
    else sessionStorage.setItem('vegamSplashSeen', '1');
  } catch (e) { /* storage blocked: just show it */ }
  root.classList.add('splash-js');
})();
