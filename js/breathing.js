// ── Breathing Session ─────────────────────────────────────────────────────

const PATTERNS = {
  '44':  [{ name: 'Inhale', hint: 'breathe in', dur: 4 }, { name: 'Exhale', hint: 'breathe out', dur: 4 }],
  '478': [{ name: 'Inhale', hint: 'breathe in', dur: 4 }, { name: 'Hold',   hint: 'hold still',  dur: 7 }, { name: 'Exhale', hint: 'breathe out', dur: 8 }],
  'box': [{ name: 'Inhale', hint: 'breathe in', dur: 4 }, { name: 'Hold',   hint: 'hold still',  dur: 4 }, { name: 'Exhale', hint: 'breathe out', dur: 4 }, { name: 'Hold', hint: 'hold still', dur: 4 }],
};

let totalSec    = 180;
let patternKey  = '44';
let running     = false;
let intervalId  = null;
let elapsed     = 0;
let phaseIdx    = 0;
let phaseElapsed = 0;

// DOM refs
const circle      = document.getElementById('circle');
const phaseLabel  = document.getElementById('phase-label');
const phaseHint   = document.getElementById('phase-hint');
const playIcon    = document.getElementById('play-icon');
const circleCta   = document.getElementById('circle-cta');
const completeMsg = document.getElementById('complete-msg');
const arcFill     = document.getElementById('arc-fill');
const arcDot      = document.getElementById('arc-dot');
const arcSvg      = document.getElementById('arc-svg');

const ARC_R = 172;
const ARC_C = 2 * Math.PI * ARC_R;
arcFill.style.strokeDasharray  = ARC_C;
arcFill.style.strokeDashoffset = ARC_C;

function setArcProgress(pct) {
  arcFill.style.strokeDashoffset = ARC_C * (1 - pct);
  const angle = (pct * 360 - 90) * (Math.PI / 180);
  arcDot.setAttribute('cx', 174 + ARC_R * Math.cos(angle));
  arcDot.setAttribute('cy', 174 + ARC_R * Math.sin(angle));
  arcDot.style.opacity = pct > 0 ? '1' : '0';
}

function setCircleScale(scale, duration) {
  const t = duration > 0
    ? `transform ${duration}s cubic-bezier(0.45, 0.05, 0.55, 0.95)`
    : 'none';
  circle.style.transition = t;
  arcSvg.style.transition = t;
  circle.style.transform  = `scale(${scale})`;
  arcSvg.style.transform  = `scale(${scale})`;
}

function runPhase() {
  const phase = PATTERNS[patternKey][phaseIdx];
  phaseLabel.textContent = phase.name;
  phaseHint.textContent  = phase.hint;
  if (phase.name === 'Inhale')      setCircleScale(2, phase.dur);
  else if (phase.name === 'Exhale') setCircleScale(1, phase.dur);
  else setCircleScale(circle.style.transform === 'scale(1)' ? 1 : 2, 0);
}

function resetUI() {
  phaseLabel.textContent   = '';
  phaseHint.textContent    = '';
  playIcon.className       = 'ti ti-player-play-filled';
  playIcon.classList.remove('hidden');
  circleCta.classList.remove('hidden');
  arcFill.style.transition = 'none';
  setArcProgress(0);
  completeMsg.classList.remove('visible');
  setCircleScale(1, 0);
}

function tick() {
  elapsed++;
  phaseElapsed++;
  const phases    = PATTERNS[patternKey];
  const phase     = phases[phaseIdx];

  setArcProgress(Math.min(elapsed / totalSec, 1));

  if (phaseElapsed >= phase.dur) {
    phaseElapsed = 0;
    phaseIdx = (phaseIdx + 1) % phases.length;
  }

  if (elapsed >= totalSec) {
    clearInterval(intervalId);
    running = false;
    playIcon.className = 'ti ti-player-play-filled';
    playIcon.classList.remove('hidden');
    circleCta.classList.remove('hidden');
    phaseLabel.textContent = '';
    phaseHint.textContent  = '';
    setCircleScale(1, 1.5);
    completeMsg.classList.add('visible');
    stopAmbientMusic();
    return;
  }

  if (phaseElapsed === 0) runPhase();
}

function startSession() {
  elapsed = 0; phaseIdx = 0; phaseElapsed = 0;
  running = true;
  completeMsg.classList.remove('visible');
  arcFill.style.transition = 'none';
  setArcProgress(0);
  arcFill.getBoundingClientRect(); // force reflow so transition resets
  playIcon.classList.add('hidden');
  circleCta.classList.add('hidden');
  phaseLabel.textContent = '';
  phaseHint.textContent  = '';
  startAmbientMusic();
  setTimeout(() => {
    if (running) {
      playIcon.className = 'ti ti-player-pause-filled hidden';
      runPhase();
      intervalId = setInterval(tick, 1000);
    }
  }, 1800);
}

function stopSession() {
  clearInterval(intervalId);
  stopAmbientMusic();
  window.speechSynthesis?.cancel();
  running = false;
  resetUI();
}
