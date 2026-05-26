/* ============================================================
   js/utils.js — Funções utilitárias globais
   QuizPro v2.0
============================================================ */

'use strict';

/* ══════════════════════════════
   ECRÃS
══════════════════════════════ */

/**
 * Navega para um ecrã, escondendo todos os outros
 * @param {string} id - ID do ecrã destino
 */
function goScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}


/* ══════════════════════════════
   MODAIS
══════════════════════════════ */

/**
 * Abre modal
 * @param {string} id
 */
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

/**
 * Fecha modal
 * @param {string} id
 */
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

// Fechar modais ao clicar no overlay
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

// Fechar modais com Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      // Não fechar o modal de confirmação de saída durante quiz via ESC
      if (m.id !== 'confirm-modal') m.classList.remove('open');
    });
  }
});


/* ══════════════════════════════
   TOAST NOTIFICATIONS
══════════════════════════════ */

let _toastTimeout = null;

/**
 * Mostra uma notificação toast
 * @param {string} msg - Mensagem
 * @param {'success'|'error'|'info'} type - Tipo
 * @param {number} duration - Duração em ms
 */
function showToast(msg, type = 'success', duration = 3200) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  clearTimeout(_toastTimeout);

  const icons = { success: '✓', error: '✗', info: 'i' };
  toast.innerHTML = `
    <span style="font-size:16px;font-weight:700;flex-shrink:0">${icons[type] || '•'}</span>
    <span>${msg}</span>
  `;
  toast.className = `show ${type}`;

  _toastTimeout = setTimeout(() => {
    toast.className = '';
  }, duration);
}


/* ══════════════════════════════
   PASSWORD TOGGLE
══════════════════════════════ */

/**
 * Alterna visibilidade de password
 * @param {string} inputId
 * @param {HTMLElement} btn
 */
function togglePass(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  btn.setAttribute('aria-label', isPass ? 'Esconder password' : 'Mostrar password');
  btn.style.color = isPass ? 'var(--accent2)' : 'var(--text3)';
}


/* ══════════════════════════════
   FORMATAÇÃO
══════════════════════════════ */

/**
 * Iniciais de um nome
 * @param {string} name
 * @returns {string}
 */
function getInitials(name) {
  if (!name) return '?';
  return name.split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Percentagem arredondada
 * @param {number} num
 * @param {number} total
 * @returns {number}
 */
function pct(num, total) {
  if (!total) return 0;
  return Math.round((num / total) * 100);
}

/**
 * Formata data para pt-PT
 * @param {number} ts - timestamp
 * @returns {string}
 */
function formatDate(ts) {
  return new Date(ts).toLocaleDateString('pt-PT', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

/**
 * Formata segundos para "Xm Ys"
 * @param {number} secs
 * @returns {string}
 */
function formatTime(secs) {
  if (secs < 60) return `${secs}s`;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return s ? `${m}m ${s}s` : `${m}m`;
}

/**
 * Classe de cor com base na pontuação
 * @param {number} score
 * @returns {'great'|'ok'|'bad'}
 */
function scoreClass(score) {
  if (score >= 80) return 'great';
  if (score >= 50) return 'ok';
  return 'bad';
}

/**
 * Emoji de resultado com base na pontuação
 * @param {number} score
 * @returns {string}
 */
function scoreEmoji(score) {
  if (score === 100) return '🏆';
  if (score >= 80)  return '🎉';
  if (score >= 60)  return '👍';
  if (score >= 40)  return '📚';
  return '💪';
}

/**
 * Valida email
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}


/* ══════════════════════════════
   BACKGROUND — ESTRELAS SVG
══════════════════════════════ */

(function initStars() {
  const container = document.getElementById('stars-bg');
  if (!container) return;

  let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">';

  // Estrelas simples (pequenas)
  for (let i = 0; i < 130; i++) {
    const x   = (Math.random() * 100).toFixed(2);
    const y   = (Math.random() * 100).toFixed(2);
    const r   = (Math.random() * 1.2 + 0.3).toFixed(2);
    const op  = (Math.random() * 0.5 + 0.1).toFixed(2);
    const dur = (Math.random() * 4 + 2).toFixed(1);
    const del = (Math.random() * 4).toFixed(1);
    svg += `<circle cx="${x}%" cy="${y}%" r="${r}" fill="white" opacity="${op}">
      <animate attributeName="opacity" values="${op};${(+op * 0.2).toFixed(2)};${op}" dur="${dur}s" begin="${del}s" repeatCount="indefinite"/>
    </circle>`;
  }

  // Estrelas grandes (brilhantes)
  for (let i = 0; i < 12; i++) {
    const x  = (Math.random() * 96 + 2).toFixed(2);
    const y  = (Math.random() * 96 + 2).toFixed(2);
    const r  = (Math.random() * 1.5 + 1).toFixed(2);
    const dur = (Math.random() * 3 + 1.5).toFixed(1);
    const del = (Math.random() * 3).toFixed(1);
    svg += `<circle cx="${x}%" cy="${y}%" r="${r}" fill="white" opacity="0.1">
      <animate attributeName="opacity" values="0.1;0.7;0.1" dur="${dur}s" begin="${del}s" repeatCount="indefinite"/>
      <animate attributeName="r" values="${r};${(+r * 1.4).toFixed(2)};${r}" dur="${dur}s" begin="${del}s" repeatCount="indefinite"/>
    </circle>`;
  }

  svg += '</svg>';
  container.innerHTML = svg;
})();


/* ══════════════════════════════
   CONFETTI (celebração)
══════════════════════════════ */

/**
 * Dispara confetti no ecrã de resultado
 * @param {number} count - número de peças
 */
function fireConfetti(count = 60) {
  const colors = ['#7c5cfc', '#f5c842', '#3dffa0', '#ff4f6d', '#4fb3ff', '#ffd97a'];
  const shapes = ['■', '●', '▲', '◆', '★'];

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.textContent = shapes[Math.floor(Math.random() * shapes.length)];
    el.style.cssText = `
      position:fixed;
      left:${Math.random() * 100}vw;
      top:-20px;
      font-size:${Math.random() * 10 + 8}px;
      color:${colors[Math.floor(Math.random() * colors.length)]};
      z-index:9998;
      pointer-events:none;
      animation: confettiFall ${Math.random() * 2 + 1.5}s ease-in ${Math.random() * 1.5}s forwards;
      transform-origin: center;
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
}
