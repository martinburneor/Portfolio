// Runs before the page renders (classic script, not a module).
// If the visitor's language is Spanish, hide translatable text until es.json has loaded,
// so they don't see a flash of English. A timeout un-hides it in case loading fails.
(function () {
  try {
    var l = new URLSearchParams(location.search).get('lang')
      || localStorage.getItem('lang')
      || (navigator.language || '').slice(0, 2).toLowerCase();
    if (l === 'es') {
      var root = document.documentElement;
      root.lang = 'es';
      root.classList.add('i18n-pending');
      setTimeout(function () { root.classList.remove('i18n-pending'); }, 2000);
    }
  } catch (e) { /* storage blocked: show default language */ }
})();
