// ── App init ──────────────────────────────────────────────────────────────
// Wires up mode toggle, dropdowns, and the circle click handler.
// Depends on: audio-engine.js, music-tracks.js, breathing.js, meditation.js

let appMode = 'breathe'; // 'breathe' | 'meditate'

const btnBreathe  = document.getElementById('mode-breathe');
const btnMeditate = document.getElementById('mode-meditate');
const durSel      = document.getElementById('duration-select');
const patSel      = document.getElementById('pattern-select');

// ── Build music dropdown from MUSIC_REGISTRY ──────────────────────────────
(function buildMusicDropdown() {
  const dropdown = document.getElementById('music-dropdown');
  const label    = document.getElementById('music-label');
  dropdown.innerHTML = '';
  for (const [key, track] of Object.entries(MUSIC_REGISTRY)) {
    const opt = document.createElement('div');
    const isDefault = key === musicKey;
    opt.className   = 'select-option' + (isDefault ? ' selected' : '');
    opt.dataset.value = key;
    opt.textContent = track.label;
    dropdown.appendChild(opt);
    if (isDefault) label.textContent = track.label;
  }
})();

// ── Mode toggle ───────────────────────────────────────────────────────────
function setMusicDropdown(key) {
  const dropdown = document.getElementById('music-dropdown');
  const label    = document.getElementById('music-label');
  dropdown.querySelectorAll('.select-option').forEach(o => {
    o.classList.toggle('selected', o.dataset.value === key);
    if (o.dataset.value === key) label.textContent = o.textContent;
  });
  musicKey = key;
}

function setMode(m) {
  if (running) return;
  appMode = m;
  btnBreathe.classList.toggle('active',  m === 'breathe');
  btnMeditate.classList.toggle('active', m === 'meditate');
  durSel.style.display = m === 'breathe' ? '' : 'none';
  patSel.style.display = m === 'breathe' ? '' : 'none';
  if (m === 'breathe') {
    totalSec = parseInt(
      document.querySelector('#duration-dropdown .select-option.selected')?.dataset.value || 180
    );
    setMusicDropdown('omManiSolo');
  } else {
    setMusicDropdown('none');
  }
  resetUI();
  circleCta.textContent = m === 'meditate' ? 'tap to begin · 6 min' : 'tap when ready';
}

btnBreathe.addEventListener('click',  () => setMode('breathe'));
btnMeditate.addEventListener('click', () => setMode('meditate'));

// ── Circle click ──────────────────────────────────────────────────────────
circle.addEventListener('click', () => {
  if (appMode === 'meditate') {
    running ? stopMeditation() : startMeditation();
  } else {
    running ? stopSession() : startSession();
  }
});

// ── Dropdown helpers ──────────────────────────────────────────────────────
function closeAllDropdowns() {
  document.querySelectorAll('.custom-select').forEach(s => s.classList.remove('open'));
}

function setupSelect(selectId, triggerId, dropdownId, labelId, onSelect) {
  const sel      = document.getElementById(selectId);
  const trigger  = document.getElementById(triggerId);
  const dropdown = document.getElementById(dropdownId);
  const label    = document.getElementById(labelId);
  trigger.addEventListener('click', e => {
    if (running) return;
    e.stopPropagation();
    const isOpen = sel.classList.contains('open');
    closeAllDropdowns();
    if (!isOpen) sel.classList.add('open');
  });
  dropdown.addEventListener('click', e => {
    const opt = e.target.closest('.select-option');
    if (!opt) return;
    dropdown.querySelectorAll('.select-option').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    label.textContent = opt.textContent;
    onSelect(opt.dataset.value);
    sel.classList.remove('open');
  });
}

setupSelect('duration-select', 'duration-trigger', 'duration-dropdown', 'duration-label', val => { totalSec   = parseInt(val); });
setupSelect('pattern-select',  'pattern-trigger',  'pattern-dropdown',  'pattern-label',  val => { patternKey = val; });
setupSelect('music-select',    'music-trigger',    'music-dropdown',    'music-label',    val => { musicKey   = val; });

document.addEventListener('click', closeAllDropdowns);

// Preload voices (async in some browsers)
window.speechSynthesis?.getVoices();
window.speechSynthesis?.addEventListener('voiceschanged', () => {});
