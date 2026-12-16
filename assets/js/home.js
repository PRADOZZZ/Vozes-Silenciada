/* Página inicial: linha de vozes, gráficos, quiz e mensagens */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger) && !reduce;
  var nf = new Intl.NumberFormat('pt-BR');

  /* ---------- Linha de vozes: 1.568 traços, um por vítima de 2025 ---------- */
  (function voice() {
    var svg = document.querySelector('.voice-svg');
    if (!svg) return;
    var N = 1568, H = 120, MID = H / 2, W = 0.62, GROUPS = 28;
    var seed = 1568;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    var heights = [];
    for (var i = 0; i < N; i++) {
      var t = i / N;
      // frases de fala: envelopes que sobem e somem, como uma voz gravada
      var phrase = Math.pow(Math.max(0, Math.sin(t * Math.PI * 9.5 + Math.sin(t * 7) * 1.4)), 0.7);
      var breath = 0.55 + 0.45 * Math.sin(t * Math.PI * 2.3 + 0.8);
      var grain = 0.35 + 0.65 * rnd();
      var h = 3 + (H - 10) * phrase * breath * grain;
      heights.push(Math.max(2, h));
    }

    var ns = 'http://www.w3.org/2000/svg';
    var old = svg.querySelector('.voice-path');
    if (old) old.remove();
    var per = Math.ceil(N / GROUPS);
    var groups = [];
    for (var g = 0; g < GROUPS; g++) {
      var d = '';
      for (var j = g * per; j < Math.min(N, (g + 1) * per); j++) {
        var hh = heights[j];
        d += 'M' + (j + (1 - W) / 2).toFixed(2) + ' ' + (MID - hh / 2).toFixed(1) + 'h' + W + 'v' + hh.toFixed(1) + 'h-' + W + 'z';
      }
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      p.setAttribute('class', 'voice-path');
      svg.appendChild(p);
      groups.push(p);
    }

    if (hasGsap) {
      gsap.set(groups, { scaleY: 0.04, opacity: 0.3, transformOrigin: '50% 50%' });
      gsap.to(groups, { scaleY: 1, opacity: 0.8, duration: 1.1, ease: 'power3.out', stagger: 0.045, delay: 0.25 });
      gsap.fromTo('.hero-inner > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.09 });
    }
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
