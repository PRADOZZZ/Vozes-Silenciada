/* Página inicial: linha de vozes, gráficos, quiz e mensagens */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger) && !reduce;
  var nf = new Intl.NumberFormat('pt-BR');

  /* ---------- Traços à mão: preparar para "desenhar" ---------- */
  function prepDraw(paths) {
    paths.forEach(function (p) {
      var len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });
  }

  /* ---------- Abertura ---------- */
  (function hero() {
    var lines = document.querySelectorAll('.mega .line > span');
    var under = document.querySelectorAll('.scribble-under path');
    var arrow = document.querySelectorAll('.scribble-arrow path');
    if (!hasGsap || !lines.length) return;
    prepDraw([].slice.call(under).concat([].slice.call(arrow)));
    var tl = gsap.timeline({ delay: 0.15 });
    tl.from('.hero-bg img', { scale: 1.08, duration: 1.8, ease: 'power2.out' }, 0)
      .from(lines, { yPercent: 105, duration: 1.1, ease: 'power4.out', stagger: 0.12 }, 0.1)
      .to(under, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut', stagger: 0.18 }, '-=0.35')
      .from('.hero-foot', { opacity: 0, y: 16, duration: 0.7, ease: 'power3.out' }, '-=0.5')
      .from('.hero-note', { opacity: 0, duration: 0.4 }, '-=0.1')
      .to(arrow, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out', stagger: 0.15 }, '<');

    gsap.to('.hero-bg img', {
      yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    // ao rolar, as linhas se afastam em velocidades diferentes
    var parts = document.querySelectorAll('.mega .line');
    [-6, 4, -2].forEach(function (x, k) {
      if (!parts[k]) return;
      gsap.to(parts[k], {
        xPercent: x, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 }
      });
    });
  })();

  /* ---------- Contagem: 1.568 quadrados (49 x 32) que se enchem ao rolar ---------- */
  (function count() {
    var svg = document.querySelector('.tally-grid');
    if (!svg) return;
    var COLS = 49, ROWS = 32, STEP = 9, SIZE = 6.4, N = COLS * ROWS;
    var ns = 'http://www.w3.org/2000/svg';
    var cells = [];
    var frag = document.createDocumentFragment();
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', c * STEP);
        rect.setAttribute('y', r * STEP);
        rect.setAttribute('width', SIZE);
        rect.setAttribute('height', SIZE);
        frag.appendChild(rect);
        cells.push(rect);
      }
    }
    svg.appendChild(frag);
    if (!hasGsap) return;

    var val = document.querySelector('.count-val');
    var circle = document.querySelectorAll('.scribble-circle path');
    var note = document.querySelector('.count-note');
    prepDraw([].slice.call(circle));
    gsap.set(note, { opacity: 0, y: 8 });
    cells.forEach(function (el) { el.style.opacity = 0.12; });

    var shown = 0, done = false;
    function paint(n) {
      if (n > shown) { for (var i = shown; i < n; i++) cells[i].style.opacity = 1; }
      else { for (var j = n; j < shown; j++) cells[j].style.opacity = 0.12; }
      shown = n;
      val.textContent = nf.format(n);
    }
    paint(0);
    ScrollTrigger.create({
      trigger: '.count', start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: function (st) {
        var p = Math.min(1, st.progress / 0.82);
        paint(Math.round(p * N));
        var full = st.progress >= 0.82;
        if (full && !done) {
          done = true;
          gsap.to(circle, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' });
          gsap.to(note, { opacity: 1, y: 0, duration: 0.5, delay: 0.35, ease: 'power3.out' });
        } else if (!full && done) {
          done = false;
          gsap.to(circle, { strokeDashoffset: function (i, el) { return el.getTotalLength(); }, duration: 0.3 });
          gsap.to(note, { opacity: 0, y: 8, duration: 0.2 });
        }
      }
    });
  })();

  /* ---------- X do Sinal Vermelho, desenhado quando aparece ---------- */
  (function sinal() {
    var paths = document.querySelectorAll('.sinal-x path');
    if (!hasGsap || !paths.length) return;
    prepDraw([].slice.call(paths));
    gsap.to(paths, {
      strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut', stagger: 0.3,
      scrollTrigger: { trigger: '.sinal', start: 'top 75%', once: true }
    });
  })();

  /* ---------- Evolução anual ---------- */
  (function years() {
    var el = document.getElementById('yearChart');
    if (!el) return;
    var data = [[2015, 449], [2016, 929], [2017, 1075], [2018, 1229], [2019, 1330], [2020, 1354], [2021, 1347], [2022, 1455], [2023, 1475], [2024, 1492], [2025, 1568]];
    var max = 1600;
    el.innerHTML = data.map(function (d) {
      return '<div class="bar" aria-hidden="true"><span class="bar-val">' + nf.format(d[1]) + '</span>' +
        '<span class="bar-col" style="--h:' + (d[1] / max * 82).toFixed(2) + '"></span>' +
        '<span class="bar-year">' + (d[0] === 2015 ? '2015*' : d[0]) + '</span></div>';
    }).join('');

    if (hasGsap) {
      gsap.from(el.querySelectorAll('.bar-col'), {
        scaleY: 0, duration: 0.9, ease: 'power3.out', stagger: 0.05,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
      gsap.from(el.querySelectorAll('.bar-val'), {
        opacity: 0, duration: 0.5, stagger: 0.05, delay: 0.35,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
    }
  })();

  /* ---------- Faixa etária ---------- */
  if (hasGsap) {
    gsap.from('#ageChart .hb-fill', {
      scaleX: 0, duration: 1, ease: 'power3.out', stagger: 0.1,
      scrollTrigger: { trigger: '#ageChart', start: 'top 88%', once: true }
    });
  }

  /* ---------- Números que contam ---------- */
  (function counters() {
    var els = document.querySelectorAll('[data-count]');
    if (!hasGsap) return;
    els.forEach(function (el) {
      var target = parseFloat(el.dataset.count);
      var dec = parseInt(el.dataset.decimals || '0', 10);
      var fmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      var o = { v: 0 };
      el.textContent = fmt.format(0);
      gsap.to(o, {
        v: target, duration: 1.6, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: function () { el.textContent = fmt.format(o.v); }
      });
    });
  })();

  /* ---------- Quiz ---------- */
  (function quiz() {
    var form = document.getElementById('quizForm');
    if (!form) return;
    var result = document.getElementById('quizResult');
    var submit = document.getElementById('submitQuiz');
    var retry = document.getElementById('retryQuiz');
    var qs = form.querySelectorAll('.q');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var answered = 0, correct = 0;
      qs.forEach(function (q) { if (q.querySelector('input:checked')) answered++; });
      if (answered < qs.length) {
        var first = Array.prototype.find.call(qs, function (q) { return !q.querySelector('input:checked'); });
        first.querySelector('input').focus();
        first.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
        submit.textContent = 'Responda as ' + qs.length + ' perguntas';
        setTimeout(function () { submit.textContent = 'Verificar respostas'; }, 2200);
        return;
      }
      qs.forEach(function (q) {
        var ans = q.dataset.answer;
        var chosen = q.querySelector('input:checked');
        q.querySelectorAll('input').forEach(function (inp) {
          inp.disabled = true;
          if (inp.value === ans) inp.closest('label').classList.add('is-correct');
        });
        if (chosen.value === ans) correct++;
        else chosen.closest('label').classList.add('is-wrong');
      });
      form.classList.add('is-checked');

      document.getElementById('score').textContent = correct;
      var title = document.getElementById('resultTitle');
      var msg = document.getElementById('resultMessage');
      if (correct === qs.length) {
        title.textContent = 'Parabéns!';
        msg.textContent = 'Você demonstra um ótimo conhecimento sobre o tema. Continue se informando e compartilhando esse conhecimento!';
      } else if (correct >= qs.length / 2) {
        title.textContent = 'Bom trabalho!';
        msg.textContent = 'Você conhece o básico, mas ainda pode aprender mais sobre o feminicídio. Continue pesquisando!';
      } else {
        title.textContent = 'É importante aprender mais';
        msg.textContent = 'O feminicídio é um problema grave que exige compreensão de toda a sociedade. Explore nosso site para saber mais.';
      }
      result.hidden = false;
      submit.hidden = true;
      retry.hidden = false;
      result.focus({ preventScroll: true });
      result.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });

    retry.addEventListener('click', function () {
      form.reset();
      form.classList.remove('is-checked');
      form.querySelectorAll('label').forEach(function (l) { l.classList.remove('is-correct', 'is-wrong'); });
      form.querySelectorAll('input').forEach(function (i) { i.disabled = false; });
      result.hidden = true;
      submit.hidden = false;
      retry.hidden = true;
      qs[0].querySelector('input').focus();
    });
  })();

  /* ---------- Mensagens de força ---------- */
  (function messages() {
    var btn = document.getElementById('newMessageBtn');
    var text = document.getElementById('messageText');
    if (!btn || !text) return;
    var list = [
      'Sua vida importa. Sua voz merece ser ouvida. Você é mais forte do que imagina.',
      'Você não está sozinha. Existem redes de apoio prontas para te ajudar. Não hesite em procurá-las.',
      'A violência não é normal, não é culpa sua e não deve ser tolerada. Você merece respeito e segurança.',
      'A sua força é maior que qualquer medo. A sua voz é mais poderosa que qualquer silêncio imposto.',
      'Denunciar é um ato de coragem. Proteger-se é um direito. Viver sem violência é uma possibilidade real.',
      'Você é resiliente, capaz e digna de uma vida plena e segura. Não desista de buscar ajuda.',
      'A esperança é um ato de resistência. Continue acreditando que um futuro melhor é possível.',
      'Nenhuma violência é justificável. Nenhum amor verdadeiro machuca. Você merece amor e respeito.',
      'Cada passo que você dá em direção à sua segurança é uma vitória. Celebre sua coragem.',
      'A sua história não termina aqui. Existem páginas de paz, segurança e felicidade esperando por você.'
    ];
    var idx = 0;
    btn.addEventListener('click', function () {
      var next;
      do { next = Math.floor(Math.random() * list.length); } while (next === idx);
      idx = next;
      if (!hasGsap) { text.textContent = list[idx]; return; }
      gsap.to(text, {
        opacity: 0, y: -8, duration: 0.2, ease: 'power2.in',
        onComplete: function () {
          text.textContent = list[idx];
          gsap.fromTo(text, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
        }
      });
    });
  })();
})();
