// ── Audio Engine ──────────────────────────────────────────────────────────
// Core Web Audio primitives shared by music-tracks.js and meditation.js.
// Nothing here knows about music patterns or meditation — it's just sound tools.

let audioCtx = null;

// Nodes created by music-tracks.js are collected here so stopAmbientMusic()
// can clean them all up in one place.
let musicNodes = [];

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

// Buddhist monk clink — inharmonic metallic strike with fast decay
function playMonkClink(volume = 0.7) {
  const ctx = getAudioCtx();
  const now = ctx.currentTime;
  const partials = [
    { freq: 1120, gain: volume,        decay: 1.6 },
    { freq: 1680, gain: volume * 0.5,  decay: 1.1 },
    { freq: 2520, gain: volume * 0.25, decay: 0.7 },
    { freq: 3360, gain: volume * 0.1,  decay: 0.4 },
  ];
  const master = ctx.createGain();
  master.gain.setValueAtTime(1, now);
  master.connect(ctx.destination);
  partials.forEach(({ freq, gain, decay }) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.994, now + decay);
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + decay + 0.05);
  });
}

// Sustained drone — returns a stop() function for clean fade-out
function makeDrone(freq, vol, type = 'sine', cutoff = 600) {
  const ctx  = getAudioCtx();
  const now  = ctx.currentTime;
  const osc  = ctx.createOscillator();
  const env  = ctx.createGain();
  const filt = ctx.createBiquadFilter();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(cutoff, now);
  env.gain.setValueAtTime(0, now);
  env.gain.linearRampToValueAtTime(vol, now + 3);
  osc.connect(filt);
  filt.connect(env);
  env.connect(ctx.destination);
  osc.start(now);
  musicNodes.push(osc);
  return (fade = 1.5) => {
    const t = ctx.currentTime;
    env.gain.cancelScheduledValues(t);
    env.gain.setValueAtTime(env.gain.value, t);
    env.gain.linearRampToValueAtTime(0, t + fade);
    osc.stop(t + fade + 0.1);
  };
}

// Short melodic note with bloom attack and soft decay
function playNote(freq, vol, dur, type = 'triangle', cutoff = 2000, attack = 0.35) {
  const ctx  = getAudioCtx();
  const now  = ctx.currentTime;
  const osc  = ctx.createOscillator();
  const env  = ctx.createGain();
  const filt = ctx.createBiquadFilter();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(cutoff, now);
  env.gain.setValueAtTime(0, now);
  env.gain.linearRampToValueAtTime(vol, now + dur * attack);
  env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(filt);
  filt.connect(env);
  env.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.05);
  musicNodes.push(osc);
}
