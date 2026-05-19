# Mindful — Breathing & Meditation App

A minimal, elegant web app for guided breathing exercises and meditation. No frameworks, no dependencies beyond the browser — just HTML, CSS, and vanilla JavaScript.

## Features

### Breathe Mode
- Animated bubble that expands on inhale and contracts on exhale
- Three breathing patterns:
  - **4–4** — Inhale 4s, Exhale 4s (simple, calming)
  - **4–7–8** — Inhale 4s, Hold 7s, Exhale 8s (stress relief)
  - **Box** — Inhale 4s, Hold 4s, Exhale 4s, Hold 4s (focus)
- Session durations: 3 min or 5 min
- Circular arc progress ring that fills as the session runs

### Meditate Mode
- 6-minute guided meditation with a natural-sounding voice (Web Speech API)
- Phrases are spoken in short, human-paced bursts with breathing gaps between them
- Uses the same breathing animation as Breathe mode

### Ambient Music
Five synthesized tracks and three real audio recordings to choose from:

| Track | Type |
|---|---|
| Pentatonic | Synthesized warm melody |
| Tibetan Bowls | Synthesized resonant bowl strikes |
| Forest Rain | Synthesized white-noise rain with bird tones |
| Crystal Bells | Synthesized bright bell arpeggios |
| Deep Drone | Synthesized low meditative pads |
| Karmapa Chanting | Audio recording |
| Om Mani (Monks) | Audio recording |
| Om Mani Padme Hung | Audio recording |

## Project Structure

```
mindful/
├── index.html              — App shell, HTML only
├── css/
│   └── styles.css          — All styles and animations
├── js/
│   ├── audio-engine.js     — Web Audio primitives (drone, note, clink)
│   ├── music-tracks.js     — MUSIC_REGISTRY + all track functions
│   ├── breathing.js        — Session state, tick loop, arc/bubble animation
│   ├── meditation.js       — Guided meditation script and TTS logic
│   └── app.js              — Mode toggle, dropdowns, circle click handler
└── audio/
    └── *.mp3               — Real audio recordings (not included in repo)
```

## Adding a New Music Track

1. Write a `startMyTrack()` function in `js/music-tracks.js`
2. Add one line to `MUSIC_REGISTRY` at the top of the same file:
   ```js
   mytrack: { label: 'My Track', start: () => startMyTrack() },
   ```
The dropdown updates automatically — no other files need to change.

## Adding a Real Audio File

1. Place an MP3 or WAV file in the `audio/` folder
2. Add one line to `MUSIC_REGISTRY` in `js/music-tracks.js`:
   ```js
   myaudio: { label: 'My Audio', start: () => startAudioFile('myfile.mp3') },
   ```

## Running the App

Open `index.html` directly in a browser — no build step or server required.

> For audio files to load correctly, run from a local server:
> ```
> npx serve .
> ```
> or use the Live Server extension in VS Code.

## Tech Stack

- HTML5 / CSS3 / Vanilla JavaScript
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) — synthesized music
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) — guided meditation voice
- [Tabler Icons](https://tabler.io/icons) — play/pause icons
