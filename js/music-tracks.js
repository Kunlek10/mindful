// ── Music Tracks ──────────────────────────────────────────────────────────
// To add a new music track:
//   1. Write a startMyTrack() function below (follow the existing examples)
//   2. Add one line to MUSIC_REGISTRY at the top
//   That's it — the dropdown and playback wire up automatically.

// ── Registry ─────────────────────────────────────────────────────────────
const MUSIC_REGISTRY = {
  none:          { label: 'No Music',             start: () => {}                              },
  pentatonic:    { label: 'Pentatonic',          start: () => startPentatonic()               },
  tibetan:       { label: 'Tibetan Bowls',        start: () => startTibetan()                  },
  rain:          { label: 'Forest Rain',          start: () => startRain()                     },
  crystal:       { label: 'Crystal Bells',        start: () => startCrystal()                  },
  drone:         { label: 'Deep Drone',           start: () => startDeepDrone()                },
  karmapa:       { label: 'Karmapa Chanting',     start: () => startAudioFile('karmapa.mp3')   },
  omManiMonks:   { label: 'Om Mani (Monks)',      start: () => startAudioFile('om-mani-monks.mp3') },
  omManiSolo:    { label: 'Om Mani Padme Hung',   start: () => startAudioFile('om-mani-solo.mp3')  },
};

// ── Shared music state ────────────────────────────────────────────────────
let musicKey   = 'omManiSolo';
let musicTimer = null;
let musicStep  = 0;
let droneStops = [];

// ── Engine ────────────────────────────────────────────────────────────────
function startAmbientMusic() {
  musicStep = 0;
  droneStops = [];
  const track = MUSIC_REGISTRY[musicKey] || MUSIC_REGISTRY.pentatonic;
  track.start();
}

function stopAmbientMusic() {
  clearTimeout(musicTimer);
  musicTimer = null;
  droneStops.forEach(fn => { try { fn(1.5); } catch (_) {} });
  droneStops = [];
  musicNodes.forEach(n => { try { n.stop(getAudioCtx().currentTime + 1.5); } catch (_) {} });
  musicNodes = [];
}

// ── Track 1 — Pentatonic ──────────────────────────────────────────────────
// Warm D pentatonic melody over a soft drone
const PENTA_FREQS = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99, 880.00];
const PENTA_SEQ   = [0, 2, 4, 3, 5, 4, 2, 1, 3, 2, 0, 4, 5, 3, 1, 2];

function startPentatonic() {
  droneStops.push(makeDrone(73.42, 0.07));
  droneStops.push(makeDrone(110.0, 0.04));
  const tick = () => {
    if (!running) return;
    const freq = PENTA_FREQS[PENTA_SEQ[musicStep % PENTA_SEQ.length]];
    const dur  = 3.4 + Math.random() * 1.4;
    playNote(freq, 0.09, dur, 'triangle', 1800);
    if (musicStep % 3 === 0) playNote(freq * 1.5, 0.04, dur * 0.8, 'sine', 1200);
    musicStep++;
    musicTimer = setTimeout(tick, (dur - 0.9) * 1000);
  };
  musicTimer = setTimeout(tick, 2200);
}

// ── Track 2 — Tibetan Bowls ───────────────────────────────────────────────
// Slow resonant bowl strikes with long harmonic decay
const BOWL_FREQS = [220, 293.66, 329.63, 440, 523.25, 659.25];
const BOWL_SEQ   = [0, 2, 1, 3, 2, 4, 1, 5, 0, 3, 2, 4];

function startTibetan() {
  droneStops.push(makeDrone(55, 0.06, 'sine', 400));
  const tick = () => {
    if (!running) return;
    const freq = BOWL_FREQS[BOWL_SEQ[musicStep % BOWL_SEQ.length]];
    const dur  = 5 + Math.random() * 3;
    playNote(freq,         0.13, dur,       'sine', 3000, 0.01);
    playNote(freq * 2.0,   0.05, dur * 0.7, 'sine', 3000, 0.01);
    playNote(freq * 2.76,  0.03, dur * 0.5, 'sine', 3000, 0.01);
    musicStep++;
    musicTimer = setTimeout(tick, (dur - 1.5) * 1000);
  };
  musicTimer = setTimeout(tick, 2200);
}

// ── Track 3 — Forest Rain ─────────────────────────────────────────────────
// Filtered white-noise rain with sparse high bird-like tones
function startRain() {
  const ctx    = getAudioCtx();
  const bufLen = ctx.sampleRate * 4;
  const buf    = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data   = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

  const noise  = ctx.createBufferSource();
  noise.buffer = buf;
  noise.loop   = true;

  const filt1 = ctx.createBiquadFilter();
  filt1.type  = 'bandpass';
  filt1.frequency.value = 1200;
  filt1.Q.value = 0.4;

  const filt2 = ctx.createBiquadFilter();
  filt2.type  = 'highpass';
  filt2.frequency.value = 800;

  const env = ctx.createGain();
  env.gain.setValueAtTime(0, ctx.currentTime);
  env.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 3);

  noise.connect(filt1);
  filt1.connect(filt2);
  filt2.connect(env);
  env.connect(ctx.destination);
  noise.start();
  musicNodes.push(noise);

  droneStops.push((fade = 1.5) => {
    const t = ctx.currentTime;
    env.gain.cancelScheduledValues(t);
    env.gain.setValueAtTime(env.gain.value, t);
    env.gain.linearRampToValueAtTime(0, t + fade);
    noise.stop(t + fade + 0.1);
  });

  const BIRD = [1046.5, 1174.7, 1318.5, 1567.98, 1760];
  const tick = () => {
    if (!running) return;
    playNote(BIRD[Math.floor(Math.random() * BIRD.length)], 0.05, 1.5 + Math.random() * 1.5, 'sine', 4000, 0.05);
    musicStep++;
    musicTimer = setTimeout(tick, 1800 + Math.random() * 2400);
  };
  musicTimer = setTimeout(tick, 2200);
}

// ── Track 4 — Crystal Bells ───────────────────────────────────────────────
// Bright sine bell arpeggios with near-instant attack
const BELL_FREQS = [523.25, 659.25, 783.99, 1046.5, 1174.7, 1318.5, 1567.98];
const BELL_SEQ   = [0, 2, 4, 6, 5, 3, 1, 2, 4, 3, 5, 1, 0, 4, 2, 6];

function startCrystal() {
  droneStops.push(makeDrone(130.81, 0.04, 'sine', 500));
  const tick = () => {
    if (!running) return;
    const freq = BELL_FREQS[BELL_SEQ[musicStep % BELL_SEQ.length]];
    const dur  = 3 + Math.random() * 2;
    playNote(freq,         0.10, dur,       'sine', 6000, 0.02);
    playNote(freq * 2.76,  0.03, dur * 0.5, 'sine', 6000, 0.02);
    if (musicStep % 4 === 0) playNote(freq * 0.5, 0.04, dur * 1.2, 'sine', 1500, 0.1);
    musicStep++;
    musicTimer = setTimeout(tick, (dur - 0.6) * 1000);
  };
  musicTimer = setTimeout(tick, 2200);
}

// ── Track 5 — Deep Drone ──────────────────────────────────────────────────
// Slow evolving low pads, very minimal and meditative
const DRONE_FREQS = [55, 82.41, 110, 146.83, 164.81];
const DRONE_SEQ   = [0, 2, 1, 3, 2, 4, 0, 3, 1, 4, 2, 0];

function startDeepDrone() {
  droneStops.push(makeDrone(27.5, 0.07, 'sine', 200));
  droneStops.push(makeDrone(41.2, 0.04, 'sine', 300));
  const tick = () => {
    if (!running) return;
    const freq = DRONE_FREQS[DRONE_SEQ[musicStep % DRONE_SEQ.length]];
    const dur  = 8 + Math.random() * 6;
    playNote(freq,       0.08, dur,       'sine', 800, 0.5);
    playNote(freq * 1.5, 0.04, dur * 0.9, 'sine', 600, 0.45);
    playNote(freq * 2,   0.03, dur * 0.7, 'sine', 500, 0.4);
    musicStep++;
    musicTimer = setTimeout(tick, (dur - 2) * 1000);
  };
  musicTimer = setTimeout(tick, 2200);
}

// ── Audio file player ─────────────────────────────────────────────────────
// Plays any MP3/WAV from the audio/ folder. Loops automatically.
// Place files in breathing_project/audio/ and reference them by filename.
let _audioFileEl = null;

function startAudioFile(filename) {
  _audioFileEl = new Audio('audio/' + filename);
  _audioFileEl.loop   = true;
  _audioFileEl.volume = 0;
  _audioFileEl.play().catch(() => {});
  musicNodes.push({ stop: () => {} }); // keep stopAmbientMusic() happy

  // Fade in over 3 seconds
  const step = 0.05 / 30;
  let vol = 0;
  const fade = setInterval(() => {
    vol = Math.min(vol + step, 0.7);
    if (_audioFileEl) _audioFileEl.volume = vol;
    if (vol >= 0.7) clearInterval(fade);
  }, 100);

  droneStops.push((fadeSec = 1.5) => {
    if (!_audioFileEl) return;
    const el    = _audioFileEl;
    const start = el.volume;
    const steps = Math.round(fadeSec * 10);
    let i = 0;
    const fadeOut = setInterval(() => {
      i++;
      el.volume = Math.max(start * (1 - i / steps), 0);
      if (i >= steps) { clearInterval(fadeOut); el.pause(); _audioFileEl = null; }
    }, 100);
  });
}
