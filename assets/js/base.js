/* Vozes Silenciadas — comportamento comum a todas as páginas */
(function () {
  'use strict';

  var EXIT_URL = 'https://www.google.com/search?q=previs%C3%A3o+do+tempo';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ---------- Saída rápida: botão ou tecla Esc ---------- */
  function quickExit() {
    try { document.title = 'Previsão do tempo'; document.body.style.visibility = 'hidden'; } catch (e) {}
    // replace() não deixa esta página no botão "voltar"
    window.location.replace(EXIT_URL);
  }
  document.querySelectorAll('[data-exit]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); quickExit(); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    // Esc fecha um modal ou o menu primeiro; com nada aberto, sai do site
    if (document.querySelector('dialog[open]') || root.classList.contains('menu-open')) return;
    quickExit();
  });

  /* ---------- Cabeçalho ---------- */
  var header = document.querySelector('.site-header');
  if (header && !header.classList.contains('is-light')) {
    var onScroll = function () { header.classList.toggle('is-solid', window.scrollY > 40); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Menu no celular ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) {
    var setMenu = function (open) {
      root.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    menuBtn.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
    });
  }

  /* ---------- Revelação suave ---------- */
  var items = document.querySelectorAll('[data-reveal]');
  if (!items.length || reduce) return;
  root.classList.add('js-motion');

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.batch(items, {
      start: 'top 88%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true });
      }
    });
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.transition = 'opacity .8s cubic-bezier(.22,1,.36,1), transform .8s cubic-bezier(.22,1,.36,1)';
        en.target.style.opacity = 1;
        en.target.style.transform = 'none';
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    root.classList.remove('js-motion');
  }
})();
