/* ============================================================
   js/admin.js — Painel de administração completo
   QuizPro v2.0
============================================================ */

'use strict';

/* ══════════════════════════════
   NAVEGAÇÃO DE ABAS
══════════════════════════════ */

/**
 * Alterna entre abas do painel admin
 * @param {string} tab - 'users' | 'quizzes' | 'stats'
 * @param {HTMLElement} clickedBtn
 */
function switchAdminTab(tab, clickedBtn) {
  document.querySelectorAll('.admin-tab').forEach(t => {
    t.classList.remove('active');
    t.setAttribute('aria-selected', 'false');
  });
  document.querySelectorAll('.admin-panel').forEach(p => p.style.display = 'none');

  if (clickedBtn) {
    clickedBtn.classList.add('active');
    clickedBtn.setAttribute('aria-selected', 'true');
  }
  const panel = document.getElementById('atab-' + tab);
  if (panel) panel.style.display = 'block';

  // Renderizar conteúdo da aba ativa
  if (tab === 'users')   renderAdminUsers();
  if (tab === 'quizzes') renderAdminQuizzes();
  if (tab === 'stats')   renderAdminStats();
}


/* ══════════════════════════════
   ABA: UTILIZADORES
══════════════════════════════ */

/**
 * Renderiza tabela de utilizadores
 */
function renderAdminUsers() {
  const tbody = document.getElementById('users-tbody');
  if (!tbody) return;

  const users = DB.getAllUsers();

  tbody.innerHTML = users.map(u => {
    const stats   = DB.userStats(u.id);
    const isSelf  = STATE.user && u.id === STATE.user.id;
    const roleBadge = u.role === 'admin'
      ? '<span class="badge badge-gold">Admin</span>'
      : '<span class="badge badge-purple">Estudante</span>';
    const dateStr = formatDate(u.created);

    return `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div class="avatar" style="width:30px;height:30px;font-size:11px;flex-shrink:0"
               aria-hidden="true">${getInitials(u.name)}</div>
          <div>
            <div style="font-weight:500">${u.name}
              ${isSelf ? '<span class="badge badge-info" style="font-size:10px;padding:1px 7px;margin-left:4px">Eu</span>' : ''}
            </div>
            ${u.lastLogin
              ? `<div style="font-size:11px;color:var(--text3)">Último login: ${formatDate(u.lastLogin)}</div>`
              : `<div style="font-size:11px;color:var(--text3)">Nunca entrou</div>`
            }
          </div>
        </div>
      </td>
      <td style="color:var(--text2);font-size:13px">${u.email}</td>
      <td>${roleBadge}</td>
      <td style="text-align:center;font-weight:500">${stats.total}</td>
      <td style="text-align:center">
        ${stats.avg !== null
          ? `<span style="color:${stats.avg >= 80 ? 'var(--success)' : stats.avg >= 50 ? 'var(--gold)' : 'var(--danger)'};font-weight:600">${stats.avg}%</span>`
          : '<span style="color:var(--text3)">—</span>'}
      </td>
      <td style="color:var(--text2);font-size:13px">${dateStr}</td>
      <td>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn btn-outline btn-sm" onclick="openEditUser(${u.id})" aria-label="Editar ${u.name}">Editar</button>
          ${!isSelf
            ? `<button class="btn btn-danger btn-sm" onclick="deleteUserAdmin(${u.id})" aria-label="Remover ${u.name}">Remover</button>`
            : ''}
        </div>
      </td>
    </tr>`;
  }).join('');
}

/**
 * Abre modal para adicionar novo utilizador
 * (modal já definido no HTML, apenas limpa os campos)
 */
function openAddUserModal() {
  ['nu-name', 'nu-email', 'nu-pass'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('nu-role').value = 'student';
  openModal('add-user-modal');
}

/**
 * Cria utilizador a partir do modal de admin
 */
function adminAddUser() {
  const name  = document.getElementById('nu-name').value.trim();
  const email = document.getElementById('nu-email').value.trim();
  const pass  = document.getElementById('nu-pass').value;
  const role  = document.getElementById('nu-role').value;

  // Validações
  if (!name || !email || !pass) {
    showToast('Preencha todos os campos obrigatórios.', 'error'); return;
  }
  if (name.length < 2) {
    showToast('O nome deve ter pelo menos 2 caracteres.', 'error'); return;
  }
  if (!isValidEmail(email)) {
    showToast('Email inválido. Formato: nome@dominio.com', 'error'); return;
  }
  if (pass.length < 6) {
    showToast('A password deve ter pelo menos 6 caracteres.', 'error'); return;
  }

  try {
    DB.createUser({ name, email, pass, role });
    closeModal('add-user-modal');
    renderAdminUsers();
    showToast(`Utilizador "${name}" criado com sucesso! ✓`);
  } catch (e) {
    showToast(e.message, 'error');
  }
}

/**
 * Abre modal de edição com dados do utilizador
 * @param {number} uid
 */
function openEditUser(uid) {
  const user = DB.findById(uid);
  if (!user) return;

  document.getElementById('eu-id').value    = user.id;
  document.getElementById('eu-name').value  = user.name;
  document.getElementById('eu-email').value = user.email;
  document.getElementById('eu-pass').value  = '';
  document.getElementById('eu-role').value  = user.role;

  openModal('edit-user-modal');
}

/**
 * Guarda edição de utilizador
 */
function adminSaveUser() {
  const id    = parseInt(document.getElementById('eu-id').value);
  const name  = document.getElementById('eu-name').value.trim();
  const email = document.getElementById('eu-email').value.trim();
  const pass  = document.getElementById('eu-pass').value;
  const role  = document.getElementById('eu-role').value;

  // Validações
  if (!name || !email) {
    showToast('Nome e email são obrigatórios.', 'error'); return;
  }
  if (!isValidEmail(email)) {
    showToast('Email inválido.', 'error'); return;
  }
  if (pass && pass.length < 6) {
    showToast('A nova password deve ter pelo menos 6 caracteres.', 'error'); return;
  }

  const updates = { name, email, role };
  if (pass) updates.pass = pass;

  try {
    const updated = DB.updateUser(id, updates);
    if (!updated) { showToast('Erro ao guardar.', 'error'); return; }

    // Se é o próprio utilizador logado, atualizar estado
    if (STATE.user && STATE.user.id === id) {
      STATE.user = updated;
    }

    closeModal('edit-user-modal');
    renderAdminUsers();
    showToast(`Utilizador "${name}" atualizado. ✓`);
  } catch (e) {
    showToast(e.message, 'error');
  }
}

/**
 * Remove utilizador (com confirmação)
 * @param {number} uid
 */
function deleteUserAdmin(uid) {
  const user = DB.findById(uid);
  if (!user) return;

  if (!confirm(`Remover "${user.name}"?\n\nO histórico de tentativas também será apagado. Esta ação é irreversível.`)) return;

  DB.deleteUser(uid);
  renderAdminUsers();
  showToast(`Utilizador "${user.name}" removido.`, 'info');
}


/* ══════════════════════════════
   ABA: QUIZZES
══════════════════════════════ */

/**
 * Renderiza visualizador de quizzes no admin
 */
function renderAdminQuizzes() {
  const container = document.getElementById('admin-quiz-editor');
  if (!container) return;

  const diffBadge = { 'Fácil': 'badge-success', 'Intermédio': 'badge-purple', 'Difícil': 'badge-danger' };
  const allAttempts = DB.allAttempts();

  container.innerHTML = QUIZZES.map(q => {
    const qAttempts = allAttempts.filter(a => a.quizId === q.id);
    const avg = qAttempts.length
      ? Math.round(qAttempts.reduce((s, a) => s + a.score, 0) / qAttempts.length)
      : null;

    return `
    <div class="q-item">
      <div class="q-item-header">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <span style="font-size:24px" aria-hidden="true">${q.icon}</span>
          <span class="q-item-name">${q.name}</span>
          <span class="badge ${diffBadge[q.difficulty] || 'badge-purple'}">${q.difficulty}</span>
          <span class="badge badge-info">${q.category}</span>
        </div>
        <div class="q-item-meta">
          ${q.questions.length} perguntas ·
          ${q.timePerQ}s/perg. ·
          ${q.pointsPerCorrect} pts/certa
          ${avg !== null ? ` · Média: <strong style="color:var(--accent2)">${avg}%</strong>` : ''}
          · ${qAttempts.length} tentativa${qAttempts.length !== 1 ? 's' : ''}
        </div>
      </div>

      <p class="q-desc">${q.desc}</p>

      <div class="q-questions-preview">
        ${q.questions.map((question, i) => `
          <div class="q-question-prev">
            <span class="q-question-num">${i + 1}.</span>
            <span>${question.q}</span>
          </div>
        `).join('')}
      </div>
    </div>`;
  }).join('');
}


/* ══════════════════════════════
   ABA: ESTATÍSTICAS
══════════════════════════════ */

/**
 * Renderiza painel de estatísticas globais com barras SVG
 */
function renderAdminStats() {
  const container = document.getElementById('admin-stats-content');
  if (!container) return;

  const global      = DB.globalStats();
  const allAttempts = DB.allAttempts();

  if (!allAttempts.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📊</div>
        <div>Ainda não há dados de tentativas.</div>
        <div style="font-size:13px">Os dados surgirão assim que os utilizadores completarem quizzes.</div>
      </div>`;
    return;
  }

  // ── CARTÕES GLOBAIS ──
  const cardsHTML = `
    <div class="stats-grid" style="margin-bottom:28px">
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-num">${global.totalUsers}</div>
        <div class="stat-label">Estudantes</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📋</div>
        <div class="stat-num">${global.totalAttempts}</div>
        <div class="stat-label">Tentativas totais</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📈</div>
        <div class="stat-num">${global.avgScore}%</div>
        <div class="stat-label">Média global</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🏆</div>
        <div class="stat-num">${global.perfectScores}</div>
        <div class="stat-label">Pontuações perfeitas</div>
      </div>
    </div>`;

  // ── BARRAS POR QUIZ ──
  const quizStats = QUIZZES.map(q => {
    const qAtts = allAttempts.filter(a => a.quizId === q.id);
    const avg   = qAtts.length ? Math.round(qAtts.reduce((s, a) => s + a.score, 0) / qAtts.length) : 0;
    const best  = qAtts.length ? Math.max(...qAtts.map(a => a.score)) : 0;
    return { ...q, attempts: qAtts.length, avg, best };
  }).sort((a, b) => b.attempts - a.attempts);

  const barColor = avg => avg >= 80 ? 'var(--success)' : avg >= 50 ? 'var(--gold)' : 'var(--danger)';

  const barsHTML = `
    <div class="section-title" style="font-size:16px;margin-bottom:16px">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M2 14V8M6 14V5M10 14V9M14 14V3" stroke="var(--accent)" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      Desempenho por Quiz
    </div>
    ${quizStats.map(q => `
      <div class="admin-stats-bar-wrap" style="background:var(--card);border:1px solid var(--border);border-radius:12px;padding:16px;margin-bottom:12px">
        <div class="admin-stats-bar-label">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:20px" aria-hidden="true">${q.icon}</span>
            <div>
              <div class="admin-stats-bar-name">${q.name}</div>
              <div style="font-size:12px;color:var(--text2)">${q.attempts} tentativa${q.attempts !== 1 ? 's' : ''} · Melhor: ${q.best}%</div>
            </div>
          </div>
          <div style="text-align:right">
            <div style="font-family:'Syne',sans-serif;font-size:20px;font-weight:700;color:${barColor(q.avg)}">${q.avg}%</div>
            <div style="font-size:12px;color:var(--text2)">média</div>
          </div>
        </div>
        <div class="progress-bar" style="height:6px;margin-top:10px">
          <div class="progress-fill" style="width:${q.avg}%;background:${barColor(q.avg)};transition:width 1s ease"></div>
        </div>
      </div>
    `).join('')}`;

  // ── DISTRIBUIÇÃO DE SCORES (SVG) ──
  const brackets    = [
    { label: '0–39%',  min: 0,   max: 39  },
    { label: '40–59%', min: 40,  max: 59  },
    { label: '60–79%', min: 60,  max: 79  },
    { label: '80–99%', min: 80,  max: 99  },
    { label: '100%',   min: 100, max: 100 },
  ];
  const buckets   = brackets.map(b => ({
    ...b,
    count: allAttempts.filter(a => a.score >= b.min && a.score <= b.max).length,
  }));
  const maxCount  = Math.max(...buckets.map(b => b.count), 1);
  const chartW    = 340;
  const chartH    = 140;
  const barW      = 44;
  const gap       = (chartW - buckets.length * barW) / (buckets.length + 1);
  const bucketColors = ['#ff4f6d', '#f5c842', '#4fb3ff', '#7c5cfc', '#3dffa0'];

  const chartBars = buckets.map((b, i) => {
    const h   = b.count ? Math.round((b.count / maxCount) * (chartH - 30)) : 2;
    const x   = gap + i * (barW + gap);
    const y   = chartH - 20 - h;
    return `
      <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="6"
            fill="${bucketColors[i]}" opacity="0.75"/>
      <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle"
            fill="rgba(255,255,255,.6)" font-size="11" font-family="'DM Sans',sans-serif">
        ${b.count}
      </text>
      <text x="${x + barW / 2}" y="${chartH - 4}" text-anchor="middle"
            fill="rgba(255,255,255,.35)" font-size="10" font-family="'DM Sans',sans-serif">
        ${b.label}
      </text>`;
  }).join('');

  const chartHTML = `
    <div class="section-title" style="font-size:16px;margin:24px 0 16px">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M3 9h12M9 3l4 6-4 6" stroke="var(--gold)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      Distribuição de Pontuações
    </div>
    <div style="background:var(--card);border:1px solid var(--border);border-radius:12px;padding:20px">
      <svg width="100%" viewBox="0 0 ${chartW} ${chartH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gráfico de distribuição de pontuações">
        <!-- Linha base -->
        <line x1="0" y1="${chartH - 20}" x2="${chartW}" y2="${chartH - 20}"
              stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
        ${chartBars}
      </svg>
    </div>`;

  container.innerHTML = cardsHTML + barsHTML + chartHTML;

  // Animar barras de progresso após render
  setTimeout(() => {
    container.querySelectorAll('.progress-fill').forEach(el => {
      const w = el.style.width;
      el.style.width = '0';
      requestAnimationFrame(() => { el.style.width = w; });
    });
  }, 50);
}
