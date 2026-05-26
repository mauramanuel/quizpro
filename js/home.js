/* ============================================================
   js/home.js — Ecrã principal: dashboard, quizzes, histórico
   QuizPro v2.0
============================================================ */

'use strict';

/**
 * Renderiza todo o ecrã Home para o utilizador atual
 */
function renderHome() {
  const user = STATE.user;
  if (!user) return;

  // Avatar e informações
  document.getElementById('home-avatar').textContent  = getInitials(user.name);
  document.getElementById('home-username').textContent = user.name;
  document.getElementById('home-role').textContent     = user.role === 'admin' ? 'Administrador' : 'Estudante';
  document.getElementById('home-greeting').textContent = user.name.split(' ')[0];

  // Botão admin
  const adminBtn = document.getElementById('admin-btn');
  if (adminBtn) adminBtn.style.display = user.role === 'admin' ? 'inline-flex' : 'none';

  renderStats();
  renderQuizGrid();
  renderHistory();
}

/**
 * Renderiza bloco de estatísticas do utilizador
 */
function renderStats() {
  const stats = DB.userStats(STATE.user.id);

  document.getElementById('stat-quizzes').textContent = stats.total;
  document.getElementById('stat-avg').textContent     = stats.avg !== null ? stats.avg + '%' : '—';
  document.getElementById('stat-best').textContent    = stats.best !== null ? stats.best + '%' : '—';
  document.getElementById('stat-time').textContent    = stats.avgTime ? formatTime(stats.avgTime) : '—';
}

/**
 * Renderiza grelha de quizzes (com filtros ativos)
 */
function renderQuizGrid() {
  const grid  = document.getElementById('quiz-grid');
  const empty = document.getElementById('quiz-empty');
  if (!grid) return;

  // Aplica filtros
  let list = filterQuizzesByDiff(STATE.filterDiff);
  if (STATE.searchQuery) {
    const q = STATE.searchQuery.toLowerCase();
    list = list.filter(qz =>
      qz.name.toLowerCase().includes(q) ||
      qz.category.toLowerCase().includes(q) ||
      qz.desc.toLowerCase().includes(q)
    );
  }

  if (!list.length) {
    grid.innerHTML = '';
    if (empty) empty.style.display = 'flex';
    return;
  }
  if (empty) empty.style.display = 'none';

  const diffBadge = { 'Fácil': 'badge-success', 'Intermédio': 'badge-purple', 'Difícil': 'badge-danger' };

  grid.innerHTML = list.map((q, idx) => {
    const best    = DB.bestAttempt(STATE.user.id, q.id);
    const hasDone = best !== null;
    const delay   = idx * 0.04;

    return `
    <div class="quiz-card fade-up" style="animation-delay:${delay}s" role="listitem"
         onclick="startQuiz(${q.id})"
         onkeydown="if(event.key==='Enter'||event.key===' ')startQuiz(${q.id})"
         tabindex="0" aria-label="Quiz: ${q.name}, ${q.difficulty}, ${q.questions.length} perguntas">

      <div class="quiz-card-deco" style="background:${q.iconBg}"></div>

      <div class="quiz-card-icon" style="background:${q.iconBg}" aria-hidden="true">${q.icon}</div>

      <h3>${q.name}</h3>
      <p>${q.desc}</p>

      <div class="quiz-card-meta">
        <span class="badge ${diffBadge[q.difficulty] || 'badge-purple'}">${q.difficulty}</span>
        <span style="font-size:13px;color:var(--text2)">
          ${q.questions.length} perguntas · ${q.timePerQ}s/perg.
        </span>
      </div>

      ${hasDone ? `
        <div class="quiz-card-footer">
          <span class="badge badge-gold">⭐ Melhor: ${best.score}%</span>
          <span class="badge badge-purple">↺ Repetir</span>
        </div>
      ` : ''}
    </div>`;
  }).join('');
}

/**
 * Renderiza lista de histórico de tentativas
 */
function renderHistory() {
  const list    = document.getElementById('history-list');
  const clearBtn = document.getElementById('clear-hist-btn');
  if (!list) return;

  const attempts = DB.userAttempts(STATE.user.id).slice(0, 10);

  if (clearBtn) clearBtn.style.display = attempts.length ? 'inline-flex' : 'none';

  if (!attempts.length) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <div>Sem histórico ainda.</div>
        <div style="font-size:13px">Complete o seu primeiro quiz para começar!</div>
      </div>`;
    return;
  }

  list.innerHTML = attempts.map((a, i) => {
    const quiz  = getQuizById(a.quizId);
    const cls   = scoreClass(a.score);
    const date  = formatDate(a.date);
    return `
    <div class="history-item fade-up" style="animation-delay:${i * 0.03}s">
      <div class="history-item-left">
        <div class="history-item-emoji" aria-hidden="true">${quiz ? quiz.icon : '📋'}</div>
        <div>
          <div class="history-item-name">${quiz ? quiz.name : 'Quiz'}</div>
          <div class="history-item-meta">
            ${date} · ${a.correct}/${a.total} certas · ${formatTime(a.time)}
            ${a.points ? ` · <span style="color:var(--gold)">${a.points} pts</span>` : ''}
          </div>
        </div>
      </div>
      <div class="history-score ${cls}" aria-label="Pontuação: ${a.score}%">${a.score}%</div>
    </div>`;
  }).join('');
}

/**
 * Filtra quizzes por dificuldade
 * @param {string} diff
 * @param {HTMLElement} btn
 */
function filterQuizzes(diff, btn) {
  STATE.filterDiff = diff;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderQuizGrid();
}

/**
 * Pesquisa quizzes por texto
 * @param {string} query
 */
function searchQuizzes(query) {
  STATE.searchQuery = query;
  renderQuizGrid();
}

/**
 * Limpa histórico do utilizador atual
 */
function clearHistory() {
  if (!confirm('Tens a certeza que queres apagar todo o teu histórico?')) return;
  DB.clearUserHistory(STATE.user.id);
  renderStats();
  renderHistory();
  showToast('Histórico apagado.');
}


/* ══════════════════════════════
   LEADERBOARD
══════════════════════════════ */

/**
 * Renderiza lista de ranking global
 */
function renderLeaderboard() {
  const list = document.getElementById('lb-list');
  if (!list) return;

  const ranking = DB.globalRanking();

  if (!ranking.length) {
    list.innerHTML = '<div class="empty-state"><div class="empty-icon">🏆</div><div>Ainda não há pontuações.</div></div>';
    return;
  }

  const medals = ['🥇', '🥈', '🥉'];

  list.innerHTML = ranking.map((r, i) => {
    const rankCls  = i === 0 ? 'top1' : i === 1 ? 'top2' : i === 2 ? 'top3' : '';
    const rankMark = medals[i] || (i + 1);
    const isSelf   = STATE.user && r.userId === STATE.user.id;
    const scoreCol = r.score >= 80 ? 'var(--success)' : r.score >= 50 ? 'var(--gold)' : 'var(--danger)';

    return `
    <div class="lb-item ${isSelf ? 'card-glow' : ''}" ${isSelf ? 'style="border-color:rgba(124,92,252,.4)"' : ''}>
      <div class="lb-rank ${rankCls}" aria-hidden="true">${rankMark}</div>
      <div class="avatar" style="width:32px;height:32px;font-size:11px" aria-hidden="true">
        ${getInitials(r.user?.name || '?')}
      </div>
      <div class="lb-info">
        <div class="lb-name">${r.user?.name || 'Anónimo'} ${isSelf ? '<span class="badge badge-purple" style="font-size:10px;padding:1px 7px">Eu</span>' : ''}</div>
        <div class="lb-detail">${r.attempts} quiz${r.attempts !== 1 ? 'zes' : ''} · ${r.points} pts</div>
      </div>
      <div class="lb-score" style="color:${scoreCol}">${r.score}%</div>
    </div>`;
  }).join('');
}
