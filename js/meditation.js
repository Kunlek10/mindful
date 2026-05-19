// ── Guided Meditation ─────────────────────────────────────────────────────
// Each segment = short phrases spoken one at a time with micro-pauses
// between them — sounds far more natural than one long sentence.

const MEDITATION_SCRIPT = [
  { phrases: ["Close your eyes.",          "Take a slow breath in.",         "And let it go."],                                  pause: 9000  },
  { phrases: ["Feel the weight of your body.",  "Let yourself settle.",       "Be fully held."],                                 pause: 12000 },
  { phrases: ["Bring your attention to the breath.", "Not changing it.",      "Just noticing.",  "In... and out."],              pause: 16000 },
  { phrases: ["With each exhale,",          "let your shoulders soften.",     "Let your jaw release.",  "Nothing to fix."],      pause: 18000 },
  { phrases: ["Follow the breath",          "like a slow quiet wave.",        "In.",  "And out.",       "In.",  "And out."],     pause: 26000 },
  { phrases: ["If a thought comes,",        "simply see it,",                 "and come back.",         "No judgment."],         pause: 22000 },
  { phrases: ["Let the breath find its own way.",  "Easy.",                   "Unhurried.",             "Complete."],            pause: 28000 },
  { phrases: ["Feel the stillness here.",   "You are present.",               "Right now.",             "That is enough."],      pause: 26000 },
  { phrases: ["Breathe in calm.",           "Breathe out what you no longer need."],                                             pause: 34000 },
  { phrases: ["Rest here.",                 "Still.",  "Open.",               "Nothing to do.",         "Just this breath."],    pause: 44000 },
  { phrases: ["Let your breath breathe you.", "Natural.",  "Effortless."],                                                       pause: 36000 },
  { phrases: ["Slowly begin to return.",    "Deepen your breath.",            "Move your fingers gently.", "When you're ready,", "open your eyes."], pause: 3000 },
];

const MED_TOTAL = 360;
let medTimers = [];

function getVoice() {
  const all = window.speechSynthesis.getVoices();
  return all.find(v => /samantha/i.test(v.name))
      || all.find(v => /karen|moira|fiona|victoria|zira/i.test(v.name))
      || all.find(v => v.lang === 'en-US' || v.lang === 'en-GB')
      || all[0] || null;
}

function speakPhrases(phrases, phraseIdx, onDone) {
  if (!running || phraseIdx >= phrases.length) { onDone(); return; }
  const utt  = new SpeechSynthesisUtterance(phrases[phraseIdx]);
  utt.rate   = 0.80 + (Math.random() * 0.06 - 0.03);
  utt.pitch  = 0.88 + (Math.random() * 0.06 - 0.03);
  utt.volume = 0.95;
  const voice = getVoice();
  if (voice) utt.voice = voice;
  utt.onend = () => {
    if (!running) return;
    const gap = phrases[phraseIdx].endsWith('.') ? 520 : 280;
    const t = setTimeout(() => speakPhrases(phrases, phraseIdx + 1, onDone), gap);
    medTimers.push(t);
  };
  window.speechSynthesis.speak(utt);
}

function speakSegment(idx) {
  if (!running || idx >= MEDITATION_SCRIPT.length) return;
  const seg = MEDITATION_SCRIPT[idx];
  speakPhrases(seg.phrases, 0, () => {
    if (!running) return;
    const t = setTimeout(() => speakSegment(idx + 1), seg.pause);
    medTimers.push(t);
  });
}

function startMeditation() {
  medTimers = [];
  totalSec = MED_TOTAL;
  startSession();
  const t = setTimeout(() => { if (running) speakSegment(0); }, 3200);
  medTimers.push(t);
}

function stopMeditation() {
  medTimers.forEach(clearTimeout);
  medTimers = [];
  window.speechSynthesis.cancel();
  stopSession();
}
