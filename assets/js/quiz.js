/* Quiz completo: 10 perguntas, uma por vez, com retorno na hora */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = !!window.gsap && !reduce;

  var perguntas = [
    { q: 'O que é feminicídio?', alternativas: ['Crime contra mulheres por serem mulheres.', 'Crime aleatório.', 'Roubo seguido de morte.'], correta: 0 },
    { q: 'Qual número ligar em caso de violência doméstica?', alternativas: ['150', '180', '100'], correta: 1 },
    { q: 'Qual tipo representa a maioria dos casos?', alternativas: ['Violência doméstica', 'Assalto', 'Acidente'], correta: 0 },
    { q: 'Onde ocorre a maioria dos feminicídios?', alternativas: ['Na rua', 'No trabalho', 'Em casa'], correta: 2 },
    { q: 'O que fazer ao presenciar violência contra a mulher?', alternativas: ['Ignorar', 'Denunciar', 'Participar'], correta: 1 },
    { q: 'Feminicídio é considerado:', alternativas: ['Crime de ódio de gênero', 'Acidente doméstico', 'Infração leve'], correta: 0 },
    { q: 'Qual a principal forma de prevenção?', alternativas: ['Educação e conscientização', 'Evitar ruas à noite', 'Mudança de endereço'], correta: 0 },
    { q: 'Quem pode denunciar casos de violência?', alternativas: ['Somente a vítima', 'Qualquer pessoa', 'A polícia apenas'], correta: 1 },
    { q: 'A Lei Maria da Penha protege:', alternativas: ['Todos os cidadãos', 'Mulheres em situação de violência doméstica', 'Apenas crianças'], correta: 1 },
    { q: 'O feminicídio é registrado oficialmente no Brasil desde:', alternativas: ['2010', '2015', '2006'], correta: 1 }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var start = $('quizStart'), box = $('quizBox'), end = $('quizEnd');
  var qEl = $('quizQuestion'), answers = $('quizAnswers'), fb = $('quizFeedback');
  var next = $('nextBtn'), count = $('quizCount'), scoreEl = $('quizScore'), bar = $('quizBar');
  var i = 0, score = 0;

  function show() {
    var p = perguntas[i];
    count.textContent = 'Pergunta ' + (i + 1) + ' de ' + perguntas.length;
    scoreEl.textContent = score + (score === 1 ? ' acerto' : ' acertos');
    bar.style.transform = 'scaleX(' + (i / perguntas.length) + ')';
    qEl.textContent = p.q;
    fb.textContent = ''; fb.className = 'feedback';
    next.hidden = true;
    answers.innerHTML = '';
    p.alternativas.forEach(function (alt, k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'answer';
      b.innerHTML = '<span class="letter" aria-hidden="true">' + 'ABC'[k] + '</span><span></span>';
      b.lastChild.textContent = alt;
      b.addEventListener('click', function () { choose(k, b); });
      answers.appendChild(b);
    });
    if (anim) gsap.fromTo([qEl, answers.children], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.05 });
  }

  function choose(k, btn) {
    var p = perguntas[i];
    var all = answers.querySelectorAll('.answer');
    all.forEach(function (b) { b.disabled = true; });
    all[p.correta].classList.add('is-correct');
    if (k === p.correta) {
      score++;
      fb.textContent = 'Resposta correta!';
      fb.classList.add('ok');
    } else {
      btn.classList.add('is-wrong');
      fb.textContent = 'Resposta incorreta. A certa é: ' + p.alternativas[p.correta];
      fb.classList.add('bad');
    }
    scoreEl.textContent = score + (score === 1 ? ' acerto' : ' acertos');
    bar.style.transform = 'scaleX(' + ((i + 1) / perguntas.length) + ')';
    next.hidden = false;
    next.firstChild.textContent = i === perguntas.length - 1 ? 'Ver resultado ' : 'Próxima ';
    next.focus();
  }

  function finish() {
    box.hidden = true; end.hidden = false;
    $('finalScore').textContent = score;
    $('finalMsg').textContent = score >= 8
      ? 'Você conhece bem o tema. Compartilhe esse conhecimento: informação salva vidas.'
      : score >= 5
        ? 'Bom resultado. Vale ler a página Entenda para completar o que faltou.'
        : 'Ainda há muito a aprender, e tudo bem. A página Entenda explica o essencial.';
    end.focus();
    if (anim) gsap.fromTo(end.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.07 });
  }

  $('startQuizBtn').addEventListener('click', function () {
    start.hidden = true; box.hidden = false; i = 0; score = 0; show(); qEl.focus();
  });
  next.addEventListener('click', function () {
    i++;
    if (i < perguntas.length) { show(); qEl.focus(); } else finish();
  });
  $('restartBtn').addEventListener('click', function () {
    end.hidden = true; box.hidden = false; i = 0; score = 0; show(); qEl.focus();
  });
})();
