/* Página Entenda: modo escuro, voltar ao topo e sumário ativo */
(function () {
  'use strict';
  var root = document.documentElement;

  var theme = document.querySelector('.theme-btn');
  function syncTheme() {
    var dark = root.classList.contains('dark');
    theme.setAttribute('aria-pressed', String(dark));
    theme.querySelector('span').textContent = dark ? 'Modo claro' : 'Modo escuro';
  }
  if (theme) {
    syncTheme();
    theme.addEventListener('click', function () {
      root.classList.toggle('dark');
      try { localStorage.setItem('vs-tema', root.classList.contains('dark') ? 'escuro' : 'claro'); } catch (e) {}
      syncTheme();
    });
  }

  var top = document.querySelector('.to-top');
  if (top) {
    var onScroll = function () { top.classList.toggle('is-on', window.scrollY > 500); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    top.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      document.querySelector('.back-link').focus({ preventScroll: true });
    });
  }

  var links = document.querySelectorAll('.toc a');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-active'); });
        var a = map[en.target.id];
        if (a) a.classList.add('is-active');
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.chapter').forEach(function (s) { io.observe(s); });
  }
})();
