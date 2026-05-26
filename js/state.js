/* ============================================================
   js/state.js — Estado global da aplicação
   QuizPro v2.0
============================================================ */

'use strict';

const STATE = {
  /* Sessão */
  user: null,

  /* Quiz ativo */
  quiz: null,
  currentQ: 0,
  answers: [],          // [{qi, chosen, correct, timeSpent}]
  timerRef: null,
  timeLeft: 0,
  startTime: null,
  questionStartTime: null,
  answered: false,
  liveScore: 0,

  /* Filtros da home */
  filterDiff: 'all',
  searchQuery: '',

  /* ── HELPERS ── */

  resetQuiz() {
    this.quiz = null;
    this.currentQ = 0;
    this.answers = [];
    this.timerRef = null;
    this.timeLeft = 0;
    this.startTime = null;
    this.questionStartTime = null;
    this.answered = false;
    this.liveScore = 0;
  },

  get totalTime() {
    if (!this.startTime) return 0;
    return Math.round((Date.now() - this.startTime) / 1000);
  },

  get correctCount() {
    return this.answers.filter(a => a.correct).length;
  },

  get wrongCount() {
    return this.answers.filter(a => !a.correct).length;
  },

  get scorePercent() {
    if (!this.quiz) return 0;
    return Math.round(this.correctCount / this.quiz.questions.length * 100);
  },
};
