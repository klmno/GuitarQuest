# GuitarQuest

A practice app for electric guitar, built for the Enya Inspire and its direct USB-C audio input. It follows `GuitarQuest-requirements.md` (version 0.1) through Phases 0 to 3 of the build order.

It is plain HTML, CSS and JavaScript: no build step, no framework and no dependencies (REQ-NF-5). Audio is analysed on the device and never uploaded (REQ-NF-4).

## Versions

The version is in `js/version.js` and shows in Settings > About and in the footer. Bump it (and add a line to its release notes) with every update: the offline cache in `sw.js` is named after it, so installed copies download the new files and show a "new version is ready" notice.

## Running it

- **Mac, Chrome or Edge:** open `index.html` straight from the folder. It works from `file://`, but offline install needs a server.
- **Local server (all browsers, offline install):** `python3 -m http.server 8000` in this folder, then open `http://localhost:8000/`.
- **iPad:** Safari only allows audio input on an https page. The simplest way is GitHub Pages: in the repository, go to *Settings > Pages*, choose *Deploy from a branch*, `main`, `/ (root)`. The app is then at `https://<you>.github.io/GuitarQuest/`, and *Share > Add to Home Screen* installs it.

## First run

1. **Connect:** plug in the guitar, click *Allow audio input*, and pick the Enya in the list. If the badge doesn't say "Guitar", go to *Settings > Guitar input* and press **This is my guitar (direct input)**. Scored lessons only run on a confirmed direct input (REQ-HW-2).
2. **Noise floor:** measured automatically in the first 2 seconds. Keep the strings quiet.
3. **Tune:** level 1.1, or the *Tuner* tab. All six strings must hold within ±5 cents. Without this, runs are practice only.
4. **Calibrate:** *Settings > Latency calibration*. Pick a note on each click. Redo it when you change input or headphones.

## What is in it

| Area | Where | Requirements |
| --- | --- | --- |
| Direct input, device picker, microphone refusal, device-loss pause, capture settings check | `js/audio.js`, Settings | REQ-HW-1..5 |
| Monitoring with clean / warm / crunch tone | `js/audio.js` | REQ-HW-7 |
| YIN pitch detection in an AudioWorklet, onsets, noise gate, level and clipping | `js/worklet.js` | REQ-DET-1, 2, 7 |
| Note detection options (Settings > Guitar input): hum filter (50/60 Hz notches, found automatically during the noise-floor measurement, and used for the gate), new notes from SuperFlux spectral flux (Böck & Widmer, DAFx-13) or the older level jump, sensitivity, ringing-note removal, an optional pitch low-pass, readings to confirm. Defaults measured with `node tests/detect-bench.js` | `js/worklet.js`, `js/audio.js` | REQ-DET-2, 6 |
| Chord recognition: 12-bin chroma over the 150 ms after an onset, matched against harmonic chord templates, with a confidence value | `js/worklet.js`, `js/chords.js` | REQ-DET-5 |
| "I didn't hear that clearly" instead of a wrong mark, unclear notes not scored, more than 20% unclear reported as an input problem | `js/lesson.js`, `js/scoring.js` | REQ-DET-6, REQ-SC-2 |
| Tuner with reference tones and A4 setting, tuning check before scoring, drift warning mid-lesson | `js/tuner.js`, `js/lesson.js` | REQ-DET-9 |
| Latency calibration, offset subtracted before timing is scored | `js/audio.js` | REQ-DET-4 |
| Beginner (waits), Intermediate, Advanced; practice lock; loop with tempo ramp; metronome, count-in, backing tracks | `js/lesson.js`, `js/sound.js` | REQ-FN-2, 3, 5, 6 |
| 294 levels in 14 units, 60 songs (traditional, public domain or original, origin on every card) | `js/curriculum.js`, `js/curriculum-extra.js`, `js/songs.js`, `js/songs-extra.js` | REQ-FN-1, 4, REQ-NF-6 |
| Tab songs: My songs can also be written as plain-text guitar tab (pasted into the Creator, or imported as .tab or .txt). The tab is read straight into lesson notes with its strings, frets, h/p/slides/bends/vibrato, dead notes, xN repeats and pm lines; the rhythm comes from the spacing. Stored, exported and kept in the songs folder as .tab. Only custom songs: lessons and practice are unchanged | `js/tab.js`, `js/custom.js`, `js/ui-creator.js` | |
| Creator: write songs in ABC with fields, note-length buttons, a clickable fretboard or notes played on the guitar; live tab, notation, Listen and error checking; saved to this browser and listed under Songs > My songs with Play, Edit, Export and Delete; Import .abc files (several tunes per file) | `js/abc.js`, `js/custom.js`, `js/ui-creator.js`, `js/ui-help.js` | |
| Songs folder: My songs kept as one .abc file per song in a folder the user picks (File System Access API, Chrome and Edge on a computer). Saving, renaming and deleting update the files; files added or edited in the folder come into My songs (the newer side wins); choosing the same folder after cleared browser data brings the songs back. The folder handle is kept in IndexedDB, and after a reload the browser may ask for access again. Download all my songs as one .abc file works in every browser | `js/folder.js`, Settings | |
| Practice room: 72 named exercises in 7 categories (warm-ups such as 1-2-3-4 and the spider, the five pentatonic boxes, blues and major pentatonic, scales and modes, arpeggios and triads, 12-bar shuffles, famous progressions, one-minute changes, Travis picking, bends and vibrato, speed ladders), with search, Listen, note steps and scoring | `js/practice.js`, `js/ui-practice.js` | |
| Palm mute in Listen: muted notes are synthesised short (about 0.25 s), darker and about 6 dB quieter in the range laptop speakers play; PM marks are read under or right above a tab block | `js/preview.js`, `js/tab.js` | |
| Creator fixes: a suggested fix with an apply button on most errors (meter, tempo, key, K: line, unexpected characters, C# written as ^C, unclosed chords and chord symbols, notes out of the guitar's range, short bars filled with a rest), Fix all, and Tidy up (removes comments, lyrics, unused header lines, decorations, grace notes, slurs, annotations and unreadable characters for ABC; text lines for tab); every change is one undoable edit | `js/abc.js` (`ABC.tidy`, `ABC.applyFix`), `js/tab.js` (`TAB.tidy`), `js/ui-creator.js` | |
| Creator editor with line numbers: lines with an error or warning are marked in red or yellow, the cursor line is highlighted, long lines scroll sideways so the numbers stay aligned, and clicking a problem scrolls to its line | `js/ui-creator.js` | |
| Note steps: play any lesson or song with 10%, 20% ... 100% of its notes (strongest beats first, each step adding to the last); the score is capped at the step, and a step is cleared at 80% | `js/steps.js`, `js/ui-lesson.js` | |
| Listen: hear any lesson or song first with a synthesised electric guitar (pickup, amp, cabinet and room; clean or crunch), with the playhead moving on the highway, tab and notation | `js/preview.js` | |
| Notes picked while others still ring (single notes or a whole strummed chord): at each new note a linear predictor is learned from the 150 ms before it, which puts a notch on every partial that was sounding, and the new pitch is measured on what is left. The plain and the cleaned signal are compared, so a string picked again, or a note an octave above a ringing one, is still told apart. A new strum's chord uses only the energy it added. Measured with `node tests/detect-bench.js` on an ideal and on a realistic (inharmonic, beating) string: 733 of 768 notes right, 3 wrong (the comb filters of 1.17: 662 right, 9 wrong) | `js/worklet.js` | REQ-DET-1, 5, 6 |
| Fretboard with finger colours, falling-note highway, tab with rhythm and technique marks, standard notation, chord boxes shown before the change, live feedback | `js/render.js`, `js/ui-lesson.js` | REQ-UI-1..6 |
| Left-handed mode, flipped fretboard and tab (low E on top), display size, alternative tunings and capo | Settings | REQ-UI-7, 8 |
| Scoring out of 100 per note, stars at 60 / 80 / 95, progress, weak spots, chord-change speed, streak; profiles with their own progress and settings, a switcher in the top bar, "Who is playing?" at start-up, export and import | `js/scoring.js`, `js/store.js`, Progress | REQ-SC-1..4 |
| Footswitch keys (learnable), voice commands, auto-advance | `js/controls.js` | REQ-PF-3 |
| Keyboard shortcuts: up to 8 per page (lesson, learn, songs, practice, creator, tuner, settings, profiles, help), keys 1 to 8 by default, chosen per profile in Settings; the key is shown in front of each button's name | `js/shortcuts.js`, Settings | |
| PWA: manifest, service worker, icons | `manifest.webmanifest`, `sw.js` | REQ-PF-1 |
| Phase 0 input test page | `phase0/` | Build order, Phase 0 |

## Lesson notation

Lessons are written in a terse text format (see the top of `js/notation.js`):

```
q 6:0 6:1 6:3 | e 5:0 5:2 h 5:3     durations q h w e s (dotted with "."), string:fret
[Am] d u d   [F#m@E]   [P6:5]       chords, strums, movable barre and power-chord shapes
3:5h7 3:7p5 3:5/7 3:7b2 2:5~ 6:0pm  hammer, pull, slide, bend, vibrato, palm mute
E4 F#3 Bb3                          pitches, placed on the neck in the level's position
```

## Tests

```
node tests/run.js                        # detector accuracy, notes and chords over ringing strings, every level and practice exercise parses and fits its bars
node tests/make-wav.js /tmp/guitar.wav   # synthesized test recording
node tests/detect-bench.js               # compares the note-detection options (about a minute)
npm i --no-save playwright               # only needed for the browser test
python3 -m http.server 8777 & node tests/browser.test.js && node tests/progress.test.js && node tests/profiles.test.js && node tests/preview.test.js && node tests/steps-ui.test.js && node tests/creator.test.js && node tests/practice-ui.test.js && node tests/folder-ui.test.js && node tests/tab-ui.test.js && node tests/shortcuts-ui.test.js && node tests/detect-ui.test.js && node tests/editor-lines.test.js && node tests/fixes.test.js && node tests/palm-mute.test.js
```

The detector tests use synthesized plucked strings, clean and overdriven:

- all ten notes from E2 to E6 are identified
- first stable pitch comes 26 to 41 ms after the pick
- all 16 test chords are matched, with no false matches

REQ-NF-1 asks for accuracy measured on a recorded test set of the real guitar. That still needs recordings of the Inspire.

## Known limits

- **Techniques:** bends are measured against their target. Hammer-ons, pull-offs and slides are recognised as notes without a new pick attack. Vibrato is displayed but not scored. Palm muting gives a hint, not a penalty.
- **Position:** the app never penalises the position you play a note in. It only suggests a place when a wrong note is heard (REQ-POS-2/3). The open-string sustain analysis in REQ-POS-3 is not built yet.
- **Chords:** the app recognises "that was A minor". It cannot tell you that a single string is muted (risk 8.2).
- **Android:** USB audio input on Android tablets is untested.
