/* ============================================================
   js/db.js — Base de dados em memória
   Estrutura completa com utilizadores, tentativas e sessões.
   QuizPro v2.0
============================================================ */

'use strict';

const DB = (() => {

  /* ── DADOS INICIAIS ── */
  let _users = [
    {
      id: 1,
      name: 'Administrador',
      email: 'admin@quiz.com',
      pass: 'admin123',
      role: 'admin',
      active: true,
      created: Date.now() - 86400000 * 30,
      lastLogin: Date.now() - 86400000,
    },
    {
      id: 2,
      name: 'Maria João',
      email: 'maria@quiz.com',
      pass: 'maria123',
      role: 'student',
      active: true,
      created: Date.now() - 86400000 * 10,
      lastLogin: Date.now() - 3600000 * 5,
    },
    {
      id: 3,
      name: 'Carlos Mendes',
      email: 'carlos@quiz.com',
      pass: 'carlos123',
      role: 'student',
      active: true,
      created: Date.now() - 86400000 * 3,
      lastLogin: Date.now() - 3600000 * 2,
    },
    {
      id: 4,
      name: 'Ana Luísa',
      email: 'ana@quiz.com',
      pass: 'ana12345',
      role: 'student',
      active: true,
      created: Date.now() - 86400000 * 1,
      lastLogin: null,
    },
  ];

  let _attempts = [
    { id: 101, userId: 2, quizId: 1, score: 80, correct: 4, wrong: 1, total: 5, time: 62, date: Date.now() - 86400000 * 2, points: 320 },
    { id: 102, userId: 2, quizId: 2, score: 100, correct: 5, wrong: 0, total: 5, time: 45, date: Date.now() - 86400000 * 1, points: 500 },
    { id: 103, userId: 3, quizId: 3, score: 60, correct: 3, wrong: 2, total: 5, time: 88, date: Date.now() - 86400000 * 1, points: 180 },
    { id: 104, userId: 3, quizId: 1, score: 40, correct: 2, wrong: 3, total: 5, time: 120, date: Date.now() - 3600000 * 6, points: 80 },
  ];

  let _nextUserId = 5;
  let _nextAttemptId = 200;


  /* ══════════════════════════════
     UTILIZADORES — CRUD
  ══════════════════════════════ */

  /**
   * Encontra utilizador por email (case-insensitive)
   * @param {string} email
   * @returns {Object|undefined}
   */
  function findByEmail(email) {
    return _users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  }

  /**
   * Encontra utilizador por ID
   * @param {number} id
   * @returns {Object|undefined}
   */
  function findById(id) {
    return _users.find(u => u.id === id);
  }

  /**
   * Devolve todos os utilizadores (cópia)
   * @returns {Array}
   */
  function getAllUsers() {
    return _users.map(u => ({ ...u }));
  }

  /**
   * Cria novo utilizador
   * @param {Object} data - { name, email, pass, role }
   * @returns {Object} Utilizador criado
   * @throws {Error} Se email duplicado
   */
  function createUser({ name, email, pass, role = 'student' }) {
    if (findByEmail(email)) throw new Error('Email já registado.');
    const user = {
      id: _nextUserId++,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      pass,
      role,
      active: true,
      created: Date.now(),
      lastLogin: null,
    };
    _users.push(user);
    return { ...user };
  }

  /**
   * Atualiza dados de utilizador
   * @param {number} id
   * @param {Object} updates - campos a atualizar
   * @returns {Object|null}
   */
  function updateUser(id, updates) {
    const idx = _users.findIndex(u => u.id === id);
    if (idx === -1) return null;

    // Verificar email duplicado (excluindo o próprio)
    if (updates.email) {
      const existing = findByEmail(updates.email);
      if (existing && existing.id !== id) throw new Error('Email já em uso por outro utilizador.');
      updates.email = updates.email.trim().toLowerCase();
    }

    _users[idx] = { ..._users[idx], ...updates };
    return { ..._users[idx] };
  }

  /**
   * Remove utilizador e as suas tentativas
   * @param {number} id
   * @returns {boolean}
   */
  function deleteUser(id) {
    const idx = _users.findIndex(u => u.id === id);
    if (idx === -1) return false;
    _users.splice(idx, 1);
    _attempts = _attempts.filter(a => a.userId !== id);
    return true;
  }

  /**
   * Atualiza lastLogin
   * @param {number} id
   */
  function recordLogin(id) {
    updateUser(id, { lastLogin: Date.now() });
  }


  /* ══════════════════════════════
     TENTATIVAS — CRUD
  ══════════════════════════════ */

  /**
   * Regista nova tentativa
   * @param {Object} data
   * @returns {Object} Tentativa criada
   */
  function addAttempt({ userId, quizId, score, correct, wrong, total, time, points }) {
    const attempt = {
      id: _nextAttemptId++,
      userId, quizId, score, correct, wrong, total, time,
      points: points || 0,
      date: Date.now(),
    };
    _attempts.push(attempt);
    return { ...attempt };
  }

  /**
   * Tentativas de um utilizador específico
   * @param {number} userId
   * @returns {Array}
   */
  function userAttempts(userId) {
    return _attempts
      .filter(a => a.userId === userId)
      .map(a => ({ ...a }))
      .sort((a, b) => b.date - a.date);
  }

  /**
   * Todas as tentativas
   * @returns {Array}
   */
  function allAttempts() {
    return _attempts.map(a => ({ ...a }));
  }

  /**
   * Melhor tentativa de um utilizador num quiz
   * @param {number} userId
   * @param {number} quizId
   * @returns {Object|null}
   */
  function bestAttempt(userId, quizId) {
    const att = _attempts.filter(a => a.userId === userId && a.quizId === quizId);
    if (!att.length) return null;
    return { ...att.reduce((best, cur) => cur.score > best.score ? cur : best) };
  }

  /**
   * Limpa o histórico de um utilizador
   * @param {number} userId
   */
  function clearUserHistory(userId) {
    _attempts = _attempts.filter(a => a.userId !== userId);
  }


  /* ══════════════════════════════
     ESTATÍSTICAS
  ══════════════════════════════ */

  /**
   * Estatísticas resumidas de um utilizador
   * @param {number} userId
   * @returns {Object}
   */
  function userStats(userId) {
    const atts = _attempts.filter(a => a.userId === userId);
    if (!atts.length) return { total: 0, avg: null, best: null, totalTime: 0, totalPoints: 0 };

    const avg  = Math.round(atts.reduce((s, a) => s + a.score, 0) / atts.length);
    const best = Math.max(...atts.map(a => a.score));
    const avgTime = Math.round(atts.reduce((s, a) => s + a.time, 0) / atts.length);
    const totalPoints = atts.reduce((s, a) => s + (a.points || 0), 0);

    return { total: atts.length, avg, best, avgTime, totalPoints };
  }

  /**
   * Ranking global: melhor score por utilizador
   * @returns {Array} Ordenado por score desc
   */
  function globalRanking() {
    const map = {};
    _attempts.forEach(a => {
      if (!map[a.userId] || a.score > map[a.userId].score) {
        map[a.userId] = {
          userId: a.userId,
          score: a.score,
          attempts: _attempts.filter(x => x.userId === a.userId).length,
          points: _attempts.filter(x => x.userId === a.userId).reduce((s, x) => s + (x.points || 0), 0),
        };
      }
    });
    return Object.values(map)
      .map(entry => ({
        ...entry,
        user: findById(entry.userId),
      }))
      .filter(e => e.user)
      .sort((a, b) => b.score - a.score || b.points - a.points);
  }

  /**
   * Estatísticas globais (para painel admin)
   * @returns {Object}
   */
  function globalStats() {
    const atts = _attempts;
    return {
      totalUsers: _users.filter(u => u.role === 'student').length,
      totalAttempts: atts.length,
      avgScore: atts.length ? Math.round(atts.reduce((s, a) => s + a.score, 0) / atts.length) : 0,
      perfectScores: atts.filter(a => a.score === 100).length,
    };
  }


  /* ── API PÚBLICA ── */
  return {
    // Utilizadores
    findByEmail,
    findById,
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
    recordLogin,
    // Tentativas
    addAttempt,
    userAttempts,
    allAttempts,
    bestAttempt,
    clearUserHistory,
    // Estatísticas
    userStats,
    globalRanking,
    globalStats,
  };

})();
