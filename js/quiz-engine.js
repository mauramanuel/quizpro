/* ============================================================
   js/quiz-engine.js — Motor do quiz: perguntas, timer, scoring
   QuizPro v2.0
============================================================ */

'use strict';

/* ══════════════════════════════
   INICIAR QUIZ
══════════════════════════════ */

/**
 * Inicia um quiz pelo seu ID
 * @param {number} qid
 */
function startQuiz(qid) {
  const quiz = getQuizById(qid);
  if (!quiz) { showToast('Quiz não encontrado.', 'error'); return; }

  // Inicializar estado
  STATE.resetQuiz();
  STATE.quiz             = quiz;
  STATE.startTime        = Date.now();
  STATE.questionStartTime = Date.now();

  // Atualizar UI do cabeçalho
  document.getElementById('quiz-active-name').textContent = quiz.name;
  document.getElementById('q-total').textContent          = quiz.questions.length;
  document.getElementById('live-score').textContent       = '0';

  goScreen('screen-quiz');
  renderQuestion();
}


/* ══════════════════════════════
   RENDERIZAR PERGUNTA
══════════════════════════════ */

/**
 * Renderiza a pergunta atual
 */
function renderQuestion() {
  const quiz = STATE.quiz;
  const qi   = STATE.currentQ;
  const q    = quiz.questions[qi];
  const total = quiz.questions.length;

  STATE.answered          = false;
  STATE.questionStartTime = Date.now();

  // Meta
  document.getElementById('q-num-label').textContent = `Pergunta ${qi + 1}`;
  document.getElementById('q-current').textContent   = qi + 1;
  document.getElementById('q-category').textContent  = quiz.category || '';

  // Texto da pergunta
  const qText = document.getElementById('q-text');
  qText.textContent = q.q;
  qText.classList.remove('fade-up');
  void qText.offsetWidth; // reflow para reiniciar animação
  qText.classList.add('fade-up');

  // Progress bar
  const progress = (qi / total) * 100;
  const fill = document.getElementById('q-progress-fill');
  if (fill) fill.style.width = progress + '%';
  const bar = document.getElementById('q-progress-bar');
  if (bar) bar.setAttribute('aria-valuenow', Math.round(progress));

  // Limpar estado anterior
  const expBox = document.getElementById('explanation-box');
  expBox.className = 'explanation-box';
  expBox.innerHTML = '';
  document.getElementById('quiz-nav').innerHTML = '';

  // Renderizar opções
  renderAnswers(q);

  // Iniciar timer
  startTimer(quiz.timePerQ);
}

/**
 * Renderiza os botões de resposta
 * @param {Object} q - Pergunta atual
 */
function renderAnswers(q) {
  const grid   = document.getElementById('answers-grid');
  const letters = ['A', 'B', 'C', 'D', 'E'];

  grid.innerHTML = q.opts.map((opt, i) => `
    <button
      class="answer-btn fade-up"
      id="ans-${i}"
      style="animation-delay:${i * 0.06}s"
      onclick="selectAnswer(${i})"
      aria-label="Opção ${letters[i]}: ${opt}"
    >
      <span class="answer-letter" aria-hidden="true">${letters[i]}</span>
      <span>${opt}</span>
    </button>
  `).join('');
}


/* ══════════════════════════════
   SELECIONAR RESPOSTA
══════════════════════════════ */

/**
 * Processa a seleção de uma resposta
 * @param {number} idx - Índice da opção escolhida
 */
function selectAnswer(idx) {
  if (STATE.answered) return;
  STATE.answered = true;
  stopTimer();

  const quiz    = STATE.quiz;
  const qi      = STATE.currentQ;
  const q       = quiz.questions[qi];
  const correct = idx === q.correct;
  const timeSpent = Math.round((Date.now() - STATE.questionStartTime) / 1000);

  // Calcular pontos (mais rápido = mais pontos, bónus por rapidez)
  let points = 0;
  if (correct) {
    const maxTime    = quiz.timePerQ;
    const ratio      = Math.max(0, (maxTime - timeSpent) / maxTime);
    const speedBonus = Math.round(ratio * quiz.pointsPerCorrect * 0.5);
    points = quiz.pointsPerCorrect + speedBonus;
    STATE.liveScore += points;
    document.getElementById('live-score').textContent = STATE.liveScore;
  }

  // Registar resposta
  STATE.answers.push({ qi, chosen: idx, correct, timeSpent, points });

  // Aplicar estilos visuais
  const btns = document.querySelectorAll('.answer-btn');
  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.correct) {
      btn.classList.add('correct');
    } else if (i === idx && !correct) {
      btn.classList.add('wrong');
    }
  });

  // Feedback visual no timer
  const timerDisp = document.getElementById('timer-display');
  if (timerDisp) {
    timerDisp.style.borderColor = correct ? 'rgba(61,255,160,.5)' : 'rgba(255,79,109,.5)';
    setTimeout(() => { timerDisp.style.borderColor = ''; }, 1000);
  }

  // Mostrar explicação
  showExplanation(q, correct, points);

  // Mostrar botão de navegação
  showNavButton();
}

/**
 * Mostra a caixa de explicação após a resposta
 * @param {Object} q
 * @param {boolean} correct
 * @param {number} points
 */
function showExplanation(q, correct, points) {
  const expBox = document.getElementById('explanation-box');
  const icon   = correct ? '✓' : '✗';
  const label  = correct ? 'Correto!' : 'Errado!';
  const color  = correct ? 'var(--success)' : 'var(--danger)';
  const ptsStr = correct && points ? ` <span style="color:var(--gold);font-weight:600">+${points} pts</span>` : '';

  expBox.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
      <span style="color:${color};font-size:16px;font-weight:700">${icon} ${label}${ptsStr}</span>
    </div>
    ${q.exp ? `<div style="color:var(--text2);line-height:1.65;font-size:14px">${q.exp}</div>` : ''}
  `;
  expBox.classList.add('show');
}

/**
 * Mostra botão para avançar / ver resultado
 */
function showNavButton() {
  const quiz   = STATE.quiz;
  const isLast = STATE.currentQ === quiz.questions.length - 1;
  const nav    = document.getElementById('quiz-nav');

  nav.innerHTML = isLast
    ? `<button class="btn btn-gold btn-lg" onclick="finishQuiz()">
         Ver resultados
         <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
       </button>`
    : `<button class="btn btn-primary" onclick="nextQuestion()">
         Próxima pergunta
         <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
       </button>`;
}


/* ══════════════════════════════
   NAVEGAÇÃO
══════════════════════════════ */

/**
 * Avança para a próxima pergunta
 */
function nextQuestion() {
  STATE.currentQ++;
  if (STATE.currentQ >= STATE.quiz.questions.length) {
    finishQuiz();
  } else {
    renderQuestion();
  }
}

/**
 * Finaliza o quiz e regista a tentativa
 */
function finishQuiz() {
  stopTimer();

  const quiz    = STATE.quiz;
  const total   = quiz.questions.length;
  const correct = STATE.correctCount;
  const wrong   = STATE.wrongCount;
  const score   = STATE.scorePercent;
  const timeSec = STATE.totalTime;
  const points  = STATE.liveScore;

  // Guardar tentativa na BD
  const attempt = DB.addAttempt({
    userId:  STATE.user.id,
    quizId:  quiz.id,
    score, correct, wrong, total,
    time:    timeSec,
    points,
  });

  goScreen('screen-result');
  renderResult(attempt, quiz);

  // Confetti para pontuações altas
  if (score >= 80) {
    setTimeout(() => fireConfetti(score === 100 ? 100 : 60), 400);
  }
}


/* ══════════════════════════════
   TIMER
══════════════════════════════ */

/**
 * Inicia o temporizador para a pergunta atual
 * @param {number} seconds
 */
function startTimer(seconds) {
  stopTimer();

  STATE.timeLeft = seconds;
  _updateTimerUI(seconds, seconds);

  STATE.timerRef = setInterval(() => {
    STATE.timeLeft--;
    _updateTimerUI(STATE.timeLeft, seconds);

    if (STATE.timeLeft <= 0) {
      stopTimer();
      _onTimeOut();
    }
  }, 1000);
}

/**
 * Para o timer
 */
function stopTimer() {
  if (STATE.timerRef) {
    clearInterval(STATE.timerRef);
    STATE.timerRef = null;
  }
}

/**
 * Atualiza a UI do timer
 * @param {number} remaining
 * @param {number} total
 */
function _updateTimerUI(remaining, total) {
  const numEl  = document.getElementById('timer-num');
  const dispEl = document.getElementById('timer-display');
  if (!numEl || !dispEl) return;

  numEl.textContent = remaining;

  const isUrgent = remaining <= Math.min(10, Math.floor(total * 0.3));
  numEl.className  = 'timer-num' + (isUrgent ? ' urgent pulse' : '');
  dispEl.className = 'timer-display' + (isUrgent ? ' urgent' : '');
}

/**
 * Tratamento de tempo esgotado
 */
function _onTimeOut() {
  if (STATE.answered) return;
  STATE.answered = true;

  const qi = STATE.currentQ;
  const q  = STATE.quiz.questions[qi];

  // Registar como errado (chosen = -1 = sem resposta)
  STATE.answers.push({ qi, chosen: -1, correct: false, timeSpent: STATE.quiz.timePerQ, points: 0 });

  // Realçar resposta correta
  const btns = document.querySelectorAll('.answer-btn');
  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.correct) btn.classList.add('correct');
  });

  // Explicação de tempo esgotado
  const expBox = document.getElementById('explanation-box');
  expBox.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
      <span style="color:var(--danger);font-size:16px;font-weight:700">⏱ Tempo esgotado!</span>
    </div>
    <div style="color:var(--text2);font-size:14px;line-height:1.65">
      A resposta correta era: <strong style="color:var(--success)">${q.opts[q.correct]}</strong>
      ${q.exp ? `<br><br>${q.exp}` : ''}
    </div>
  `;
  expBox.classList.add('show');

  showNavButton();
}


/* ══════════════════════════════
   HELPERS DE NAVEGAÇÃO
══════════════════════════════ */

/**
 * Volta ao ecrã inicial e limpa estado do quiz
 */
function goHome() {
  stopTimer();
  STATE.resetQuiz();
  renderHome();
  goScreen('screen-home');
}

/**
 * Reinicia o mesmo quiz
 */
function retryQuiz() {
  if (!STATE.quiz) { goHome(); return; }
  const qid = STATE.quiz.id;
  startQuiz(qid);
}

/**
 * Navega para o painel de administração
 */
function goAdmin() {
  if (!STATE.user || STATE.user.role !== 'admin') {
    showToast('Acesso restrito a administradores.', 'error');
    return;
  }
  renderAdminUsers();
  goScreen('screen-admin');
}


/* ══════════════════════════════
   ATALHOS DE TECLADO
══════════════════════════════ */

document.addEventListener('keydown', e => {
  // Só funciona no ecrã de quiz
  if (!document.getElementById('screen-quiz')?.classList.contains('active')) return;
  if (STATE.answered) return;

  // 1-4 ou A-D para selecionar resposta
  const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
  const key    = e.key.toLowerCase();

  if (keyMap[key] !== undefined) {
    e.preventDefault();
    selectAnswer(keyMap[key]);
  }
});
