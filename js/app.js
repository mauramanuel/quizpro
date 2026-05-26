/* ============================================================
   js/app.js — Bootstrap da aplicação
   Inicialização global, listeners e arranque
   QuizPro v2.0
============================================================ */

'use strict';

/* ══════════════════════════════
   ARRANQUE
══════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  // Garantir que apenas o ecrã de autenticação está visível
  goScreen('screen-auth');

  // Pré-focar o campo de email
  const emailInput = document.getElementById('login-email');
  if (emailInput) setTimeout(() => emailInput.focus(), 200);

  console.log('%c QuizPro v2.0 ', 'background:#7c5cfc;color:#fff;font-weight:bold;padding:4px 8px;border-radius:4px;');
  console.log('%c Sistema de Quiz Profissional', 'color:#9d7fff');
});


/* ══════════════════════════════
   TECLAS DE ATALHO GLOBAIS
══════════════════════════════ */

document.addEventListener('keydown', e => {
  // Enter nos formulários de auth → submeter
  if (e.key === 'Enter' && document.getElementById('screen-auth')?.classList.contains('active')) {
    const loginForm = document.getElementById('form-login');
    const regForm   = document.getElementById('form-register');
    if (loginForm?.style.display !== 'none') doLogin();
    else if (regForm?.style.display !== 'none') doRegister();
  }
});


/* ══════════════════════════════
   SERVICE WORKER (offline ready)
  — Regista SW se suportado —
══════════════════════════════ */

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('SW registado:', reg.scope))
      .catch(() => { /* SW opcional, falha silenciosa */ });
  });
}
