/* ============================================================
   js/auth.js — Autenticação: login, registo, logout, perfil
   QuizPro v2.0
============================================================ */

'use strict';

/**
 * Alterna entre abas Login / Registo
 * @param {'login'|'register'} tab
 */
function switchAuthTab(tab) {
  const tabs  = document.querySelectorAll('.auth-tab');
  const forms = { login: document.getElementById('form-login'), register: document.getElementById('form-register') };

  tabs.forEach((t, i) => {
    const isActive = (tab === 'login' && i === 0) || (tab === 'register' && i === 1);
    t.classList.toggle('active', isActive);
    t.setAttribute('aria-selected', isActive);
  });

  forms.login.style.display    = tab === 'login'    ? 'flex' : 'none';
  forms.register.style.display = tab === 'register' ? 'flex' : 'none';

  // Limpar erros anteriores
  ['login-error', 'reg-error'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.classList.remove('visible'); }
  });
}

/**
 * Exibe erro num formulário
 * @param {string} id - ID do elemento de erro
 * @param {string} msg
 */
function showFormError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
  el.style.display = 'block';
  // shake no campo pai
  el.closest('form')?.classList.add('shake');
  setTimeout(() => el.closest('form')?.classList.remove('shake'), 400);
}

/**
 * Limpa erro de formulário
 * @param {string} id
 */
function clearFormError(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = '';
  el.classList.remove('visible');
  el.style.display = 'none';
}


/* ══════════════════════════════
   LOGIN
══════════════════════════════ */

function doLogin() {
  clearFormError('login-error');

  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;

  // Validações
  if (!email || !pass) {
    showFormError('login-error', 'Por favor preencha todos os campos.');
    return;
  }
  if (!isValidEmail(email)) {
    showFormError('login-error', 'Email inválido. Verifique o formato (ex: nome@dominio.com).');
    return;
  }

  // Autenticação
  const user = DB.findByEmail(email);
  if (!user) {
    showFormError('login-error', 'Email não encontrado. Verifique ou crie uma conta.');
    return;
  }
  if (user.pass !== pass) {
    showFormError('login-error', 'Password incorreta. Tente novamente.');
    return;
  }
  if (!user.active) {
    showFormError('login-error', 'Esta conta foi desativada. Contacte o administrador.');
    return;
  }

  // Sucesso
  DB.recordLogin(user.id);
  loginSuccess(user);
}


/* ══════════════════════════════
   REGISTO
══════════════════════════════ */

function doRegister() {
  clearFormError('reg-error');

  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-pass').value;
  const pass2 = document.getElementById('reg-pass2').value;

  // Validações
  if (!name || !email || !pass || !pass2) {
    showFormError('reg-error', 'Por favor preencha todos os campos.');
    return;
  }
  if (name.length < 2) {
    showFormError('reg-error', 'O nome deve ter pelo menos 2 caracteres.');
    return;
  }
  if (!isValidEmail(email)) {
    showFormError('reg-error', 'Email inválido. Verifique o formato (ex: nome@dominio.com).');
    return;
  }
  if (pass.length < 6) {
    showFormError('reg-error', 'A password deve ter pelo menos 6 caracteres.');
    return;
  }
  if (pass !== pass2) {
    showFormError('reg-error', 'As passwords não coincidem. Verifique e tente novamente.');
    return;
  }
  if (DB.findByEmail(email)) {
    showFormError('reg-error', 'Este email já está registado. Tente entrar ou use outro email.');
    return;
  }

  // Criar utilizador
  try {
    const user = DB.createUser({ name, email, pass, role: 'student' });
    showToast('Conta criada com sucesso! Bem-vindo(a) 🎉');
    loginSuccess(user);
  } catch (e) {
    showFormError('reg-error', e.message);
  }
}


/* ══════════════════════════════
   LOGIN SUCCESS / LOGOUT
══════════════════════════════ */

/**
 * Processa login bem-sucedido
 * @param {Object} user
 */
function loginSuccess(user) {
  STATE.user = user;
  renderHome();
  goScreen('screen-home');
}

/**
 * Termina sessão
 */
function doLogout() {
  stopTimer();
  STATE.resetQuiz();
  STATE.user = null;

  // Limpar campos de login
  document.getElementById('login-email').value = '';
  document.getElementById('login-pass').value  = '';
  clearFormError('login-error');

  goScreen('screen-auth');
  showToast('Sessão terminada. Até breve!', 'info');
}


/* ══════════════════════════════
   PERFIL
══════════════════════════════ */

/**
 * Abre o modal de perfil com os dados atuais
 */
function openProfileModal() {
  if (!STATE.user) return;
  document.getElementById('p-name').value  = STATE.user.name;
  document.getElementById('p-email').value = STATE.user.email;
  document.getElementById('p-pass').value  = '';
  openModal('profile-modal');
}

/**
 * Guarda alterações do perfil
 */
function saveProfile() {
  if (!STATE.user) return;

  const name  = document.getElementById('p-name').value.trim();
  const email = document.getElementById('p-email').value.trim();
  const pass  = document.getElementById('p-pass').value;

  // Validações
  if (!name || !email) {
    showToast('Nome e email são obrigatórios.', 'error');
    return;
  }
  if (name.length < 2) {
    showToast('O nome deve ter pelo menos 2 caracteres.', 'error');
    return;
  }
  if (!isValidEmail(email)) {
    showToast('Email inválido. Formato: nome@dominio.com', 'error');
    return;
  }
  if (pass && pass.length < 6) {
    showToast('A nova password deve ter pelo menos 6 caracteres.', 'error');
    return;
  }

  // Preparar updates
  const updates = { name, email };
  if (pass) updates.pass = pass;

  try {
    const updated = DB.updateUser(STATE.user.id, updates);
    if (!updated) { showToast('Erro ao guardar perfil.', 'error'); return; }

    STATE.user = updated;
    closeModal('profile-modal');
    renderHome();
    showToast('Perfil atualizado com sucesso! ✓');
  } catch (e) {
    showToast(e.message, 'error');
  }
}
