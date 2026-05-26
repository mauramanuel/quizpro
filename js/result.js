/* ============================================================
   js/result.js — Ecrã de resultado final do quiz
   QuizPro v2.0
============================================================ */

'use strict';

/**
 * Renderiza o ecrã de resultado completo
 * @param {Object} attempt - Tentativa registada
 * @param {Object} quiz    - Quiz completado
 */
function renderResult(attempt, quiz) {
  const { score, correct, wrong, total, time, points } = attempt;

  // ── TÍTULO E SUBTÍTULO ──
  const titleMap = [
    { min: 100, title: 'Perfeito! Incrível! 🏆',       sub: 'Respondeste a tudo certo. Extraordinário!' },
    { min: 80,  title: 'Excelente trabalho! 🎉',        sub: 'Dominaste este quiz com distinção!' },
    { min: 60,  title: 'Muito bom! 👍',                 sub: 'Resultado sólido. Continua assim!' },
    { min: 40,  title: 'Bom esforço! 📚',               sub: 'Há espaço para melhorar. Tenta novamente!' },
    { min: 0,   title: 'Continua a tentar! 💪',         sub: 'Cada tentativa é uma oportunidade de aprender.' },
  ];
  const { title, sub } = titleMap.find(t => score >= t.min);

  document.getElementById('result-title').textContent = title;
  document.getElementById('result-sub').textContent   = `"${quiz.name}" — ${sub}`;

  // ── DETALHES ──
  document.getElementById('rd-correct').textContent = correct;
  document.getElementById('rd-wrong').textContent   = wrong;
  document.getElementById('rd-time').textContent    = formatTime(time);
  document.getElementById('rd-score').textContent   = score + '%';

  // ── BADGE DE RANK ──
  renderRankBadge(score, points);

  // ── GAUGE SVG ──
  renderGauge(score, correct, total);

  // ── REVISÃO DE RESPOSTAS ──
  renderAnswersReview(quiz);
}


/* ══════════════════════════════
   GAUGE CIRCULAR SVG
══════════════════════════════ */

/**
 * Renderiza o medidor circular SVG animado
 * @param {number} score   - Percentagem (0-100)
 * @param {number} correct - Respostas certas
 * @param {number} total   - Total de perguntas
 */
function renderGauge(score, correct, total) {
  const wrap    = document.getElementById('result-gauge-wrap');
  if (!wrap) return;

  const radius  = 72;
  const stroke  = 14;
  const size    = (radius + stroke) * 2 + 4;
  const cx      = size / 2;
  const cy      = size / 2;
  const circumf = 2 * Math.PI * radius;
  const dash    = (circumf * score / 100).toFixed(2);

  // Cor baseada na pontuação
  const color = score >= 80 ? '#3dffa0'
              : score >= 60 ? '#f5c842'
              : score >= 40 ? '#4fb3ff'
              : '#ff4f6d';

  // Gradiente ID único
  const gid = 'gauge-grad-' + Date.now();

  wrap.innerHTML = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"
         role="img" aria-label="Pontuação: ${score}%">
      <defs>
        <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stop-color="${color}"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.6"/>
        </linearGradient>
        <filter id="glow-${gid}">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      <!-- Trilho de fundo -->
      <circle
        cx="${cx}" cy="${cy}" r="${radius}"
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        stroke-width="${stroke}"
      />

      <!-- Arco de progresso -->
      <circle
        cx="${cx}" cy="${cy}" r="${radius}"
        fill="none"
        stroke="url(#${gid})"
        stroke-width="${stroke}"
        stroke-linecap="round"
        stroke-dasharray="${dash} ${circumf.toFixed(2)}"
        transform="rotate(-90 ${cx} ${cy})"
        filter="url(#glow-${gid})"
        style="transition: stroke-dasharray 1.2s cubic-bezier(0.16,1,0.3,1)"
      >
        <animate
          attributeName="stroke-dasharray"
          from="0 ${circumf.toFixed(2)}"
          to="${dash} ${circumf.toFixed(2)}"
          dur="1.2s"
          begin="0.1s"
          fill="freeze"
          calcMode="spline"
          keySplines="0.16 1 0.3 1"
        />
      </circle>

      <!-- Percentagem central -->
      <text
        x="${cx}" y="${cy - 8}"
        text-anchor="middle"
        fill="${color}"
        font-family="'Syne', sans-serif"
        font-size="32"
        font-weight="800"
        letter-spacing="-1"
      >${score}%</text>

      <!-- Subtexto -->
      <text
        x="${cx}" y="${cy + 16}"
        text-anchor="middle"
        fill="rgba(255,255,255,0.4)"
        font-family="'DM Sans', sans-serif"
        font-size="13"
      >${correct}/${total} certas</text>
    </svg>
  `;
}


/* ══════════════════════════════
   BADGE DE CLASSIFICAÇÃO
══════════════════════════════ */

/**
 * Exibe badge de classificação (S, A, B, C, D)
 * @param {number} score
 * @param {number} points
 */
function renderRankBadge(score, points) {
  const wrap = document.getElementById('result-rank-badge');
  if (!wrap) return;

  const ranks = [
    { min: 100, label: 'S',  color: '#f5c842', bg: 'rgba(245,200,66,.15)',   title: 'Lendário' },
    { min: 80,  label: 'A+', color: '#3dffa0', bg: 'rgba(61,255,160,.12)',   title: 'Excelente' },
    { min: 60,  label: 'A',  color: '#4fb3ff', bg: 'rgba(79,179,255,.12)',   title: 'Muito Bom' },
    { min: 40,  label: 'B',  color: '#9d7fff', bg: 'rgba(157,127,255,.12)',  title: 'Bom' },
    { min: 0,   label: 'C',  color: '#ff4f6d', bg: 'rgba(255,79,109,.12)',   title: 'A Melhorar' },
  ];
  const rank = ranks.find(r => score >= r.min);

  wrap.innerHTML = `
    <span style="
      display:inline-flex;align-items:center;gap:8px;
      padding:6px 18px;border-radius:100px;
      background:${rank.bg};border:1px solid ${rank.color}33;
      color:${rank.color};font-family:'Syne',sans-serif;
      font-size:14px;font-weight:700;letter-spacing:.5px;
    ">
      <span style="font-size:20px;line-height:1">${rank.label}</span>
      ${rank.title}
      ${points ? `· <span style="color:var(--gold)">${points} pts</span>` : ''}
    </span>
  `;
}


/* ══════════════════════════════
   REVISÃO DE RESPOSTAS
══════════════════════════════ */

/**
 * Renderiza lista de revisão pergunta a pergunta
 * @param {Object} quiz
 */
function renderAnswersReview(quiz) {
  const container = document.getElementById('answers-review');
  if (!container) return;

  const letters = ['A', 'B', 'C', 'D', 'E'];

  container.innerHTML = quiz.questions.map((q, i) => {
    const ans    = STATE.answers.find(a => a.qi === i);
    const isOk   = ans && ans.correct;
    const isSkip = !ans || ans.chosen === -1;

    const chosenLabel  = isSkip ? '—' : letters[ans.chosen];
    const correctLabel = letters[q.correct];

    const statusIcon  = isOk ? '✓' : (isSkip ? '⏱' : '✗');
    const statusColor = isOk ? 'var(--success)' : (isSkip ? 'var(--text3)' : 'var(--danger)');
    const dotCls      = isOk ? 'ok' : 'no';

    return `
    <div class="review-item" role="listitem">
      <div class="review-dot ${dotCls}" aria-hidden="true"></div>
      <div class="review-q" title="${q.q}">${i + 1}. ${q.q}</div>
      <div class="review-badge" style="color:${statusColor};font-size:12px;white-space:nowrap">
        ${statusIcon} ${isOk
          ? chosenLabel
          : (isSkip ? 'Tempo' : `${chosenLabel} → ${correctLabel}`)}
      </div>
    </div>`;
  }).join('');
}
