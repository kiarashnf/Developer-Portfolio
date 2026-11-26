/* Runs before first paint (loaded in <head>) so the saved theme/language never flash. */
(function () {
  'use strict';
  var root = document.documentElement;
  try {
    var theme = localStorage.getItem('theme');
    var lang = localStorage.getItem('lang');
    if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
    if (lang === 'fa') { root.lang = 'fa'; root.dir = 'rtl'; }
  } catch (e) { /* storage blocked: keep defaults */ }
})();
