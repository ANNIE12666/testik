/**
 * quiz.js — основная логика сюжетной игры ФТИ УрФУ.
 * Typewriter-нарратор, сцены с CSS-текстурами, анимированные частицы.
 */

import { QUESTIONS } from './questions.js';
import { TRACKS, calcScores, getTopTrack } from './results.js';

// ─── State ────────────────────────────────────────────────────────────────────

let currentIndex    = 0;
let collectedScores = [];
let twTimerId       = null;
let twSkip          = false;
let twDone          = false;

// ─── DOM refs ─────────────────────────────────────────────────────────────────

const screens = {
  start:  document.getElementById('start-screen'),
  quiz:   document.getElementById('quiz-screen'),
  result: document.getElementById('result-screen'),
};

const sceneBg        = document.getElementById('scene-bg');
const sceneParticles = document.getElementById('scene-particles');
const hudSceneNum    = document.getElementById('hud-scene-num');
const hudLocation    = document.getElementById('hud-location');
const progressBar    = document.getElementById('progress-bar');
const qNum           = document.getElementById('q-num');
const qTotal         = document.getElementById('q-total');
const gameDialog     = document.getElementById('game-dialog');
const narrationEl    = document.getElementById('narration-text');
const questionEl     = document.getElementById('question-text');
const optionsEl      = document.getElementById('options');
const skipHint       = document.getElementById('skip-hint');
const resultBg       = document.getElementById('result-bg');
const resIcon        = document.getElementById('res-icon');
const resProgram     = document.getElementById('res-program');
const resTitle       = document.getElementById('res-title');
const resDesc        = document.getElementById('res-desc');
const resEpilogue    = document.getElementById('res-epilogue');
const scoreBarsEl    = document.getElementById('score-bars');
const trackLink      = document.getElementById('track-link');

// ─── Screen management ────────────────────────────────────────────────────────

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

// ─── Scene management ─────────────────────────────────────────────────────────

function setScene(sceneKey, location, sceneNum) {
  sceneBg.style.transition = 'opacity .4s ease';
  sceneBg.style.opacity    = '0';
  setTimeout(() => {
    sceneBg.dataset.scene = sceneKey;
    sceneBg.style.opacity = '1';
    spawnParticles(sceneNum);
  }, 200);
  hudSceneNum.textContent = 'Сцена ' + sceneNum;
  hudLocation.textContent = location;
  const accent = QUESTIONS[sceneNum - 1].accent || '#4f83f0';
  gameDialog.style.setProperty('--scene-accent', accent);
}

function spawnParticles(sceneNum) {
  sceneParticles.innerHTML = '';
  const acc = QUESTIONS[sceneNum - 1].accent || '#4f83f0';
  for (let i = 0; i < 14; i++) {
    const p      = document.createElement('div');
    p.className  = 'scene-particle';
    const size   = (Math.random() * 4 + 2).toFixed(1);
    const drift  = ((Math.random() - 0.5) * 100).toFixed(1);
    const left   = (Math.random() * 95).toFixed(1);
    const bottom = (Math.random() * 25).toFixed(1);
    const dur    = (Math.random() * 10 + 7).toFixed(1);
    const delay  = (Math.random() * 12).toFixed(1);
    const glow   = (parseFloat(size) * 2).toFixed(0);
    p.setAttribute('style',
      'width:' + size + 'px;height:' + size + 'px;background:' + acc +
      ';left:' + left + '%;bottom:' + bottom +
      '%;--drift:' + drift + 'px;animation-duration:' + dur +
      's;animation-delay:-' + delay + 's;box-shadow:0 0 ' + glow + 'px ' + acc + ';'
    );
    sceneParticles.appendChild(p);
  }
}

// ─── Typewriter ───────────────────────────────────────────────────────────────

function typewrite(el, text, onDone, speed) {
  speed = speed || 28;
  clearTimeout(twTimerId);
  el.textContent = '';
  twSkip = false;
  twDone = false;
  let i = 0;
  skipHint.style.display = 'block';

  function tick() {
    if (twSkip) { el.textContent = text; finish(); return; }
    if (i < text.length) { el.textContent += text[i++]; twTimerId = setTimeout(tick, speed); }
    else finish();
  }
  function finish() {
    skipHint.style.display = 'none';
    twDone = true;
    if (onDone) onDone();
  }
  tick();
}

// ─── Quiz rendering ───────────────────────────────────────────────────────────

function updateProgress(index) {
  const pct = (index / QUESTIONS.length) * 100;
  progressBar.style.width = pct + '%';
  qNum.textContent        = String(index + 1);
  qTotal.textContent      = String(QUESTIONS.length);
}

function renderOptions(options) {
  optionsEl.innerHTML = '';
  options.forEach(opt => {
    const btn     = document.createElement('button');
    btn.className = 'opt';
    btn.innerHTML = '<span class="opt-dot" aria-hidden="true"></span><span>' + opt.text + '</span>';
    btn.addEventListener('click', () => handleAnswer(btn, opt.scores));
    optionsEl.appendChild(btn);
  });
}

function renderQuestion(index, animate) {
  const q = QUESTIONS[index];
  updateProgress(index);
  setScene(q.scene, q.location, index + 1);

  const doRender = () => {
    questionEl.textContent = '';
    optionsEl.innerHTML    = '';
    typewrite(narrationEl, q.narration, () => {
      questionEl.textContent = q.text;
      renderOptions(q.options);
    });
    if (animate) {
      gameDialog.classList.remove('dialog-hide');
      gameDialog.classList.add('dialog-show');
      gameDialog.addEventListener('animationend', () => gameDialog.classList.remove('dialog-show'), { once: true });
    }
  };

  if (animate) {
    gameDialog.classList.add('dialog-hide');
    gameDialog.addEventListener('animationend', doRender, { once: true });
  } else {
    doRender();
  }
}

// ─── Dialog skip ─────────────────────────────────────────────────────────────

gameDialog.addEventListener('click', e => {
  if (!twDone && !e.target.closest('.opt')) twSkip = true;
});
skipHint.addEventListener('click', () => { twSkip = true; });

// ─── Answer handling ──────────────────────────────────────────────────────────

function handleAnswer(btn, scores) {
  btn.classList.add('chosen');
  document.querySelectorAll('.opt').forEach(b => b.setAttribute('disabled', 'true'));
  collectedScores.push(scores);
  currentIndex++;
  setTimeout(() => {
    if (currentIndex < QUESTIONS.length) renderQuestion(currentIndex, true);
    else showResult();
  }, 420);
}

// ─── Result rendering ─────────────────────────────────────────────────────────

function showResult() {
  clearTimeout(twTimerId);
  const totals   = calcScores(collectedScores);
  const topKey   = getTopTrack(totals);
  const track    = TRACKS[topKey];
  const grandSum = totals.cs + totals.ph + totals.ch;

  resultBg.className = 'result-bg ' + topKey;
  document.getElementById('result-badge').style.boxShadow = '0 0 30px ' + track.color + '55';
  resIcon.textContent    = track.icon;
  resProgram.textContent = track.program;
  resTitle.textContent   = 'Твой трек — ' + track.name;
  resDesc.textContent    = track.desc;
  resEpilogue.textContent = track.epilogue;
  trackLink.href         = track.link;

  scoreBarsEl.innerHTML = '';
  [
    { key: 'cs', label: TRACKS.cs.name },
    { key: 'ph', label: TRACKS.ph.name },
    { key: 'ch', label: TRACKS.ch.name },
  ].forEach(({ key, label }) => {
    const pct = grandSum > 0 ? Math.round((totals[key] / grandSum) * 100) : 0;
    const row = document.createElement('div');
    row.className = 'sbar';
    row.innerHTML =
      '<span class="sbar-label">' + label + '</span>' +
      '<div class="sbar-track"><div class="sbar-fill ' + key + '" data-pct="' + pct + '"></div></div>' +
      '<span class="sbar-pct">' + pct + '%</span>';
    scoreBarsEl.appendChild(row);
  });

  showScreen('result');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    scoreBarsEl.querySelectorAll('.sbar-fill').forEach(el => { el.style.width = el.dataset.pct + '%'; });
  }));
}

// ─── Init ─────────────────────────────────────────────────────────────────────

function startQuiz() {
  currentIndex    = 0;
  collectedScores = [];
  clearTimeout(twTimerId);
  showScreen('quiz');
  renderQuestion(0, false);
}

document.getElementById('start-btn').addEventListener('click', startQuiz);
document.getElementById('restart-btn').addEventListener('click', () => showScreen('start'));
