# Audio

Optional sound for *The Kremlin Files* (Phases 10, 11 and 13, December 2026).
Code: `src/scripts/ui/audio.js` (playback, browser only) and `src/scripts/data/audio-cues.js`
(rules, Node-safe and tested in `tests/audio.test.mjs`).

## Principles

- **Optional.** Every sound repeats something already shown in text or on screen (the
  telephone shakes and says who is calling; documents, the typewriter, the drawer and the
  shredder are all described). Nothing needs to be heard to understand, decide or finish.
- **Never blocking.** Nothing is created or played before the player's first click or key
  press (browser autoplay rules). Every hook is wrapped so that a failure leaves the game
  silent but working.
- **Outside the story.** Preferences are stored by SugarCube's Setting API in the browser's
  local storage. Audio reads story variables to choose a cue but never writes one, so saves,
  the story state and the path simulation are unaffected.
- **No external services.** Everything runs in the page; nothing is downloaded.

## Settings

Opened from **Sound** on the desk bar or **Sound settings** on the title screen
(SugarCube's Settings dialog). All persist across sessions.

| Setting | Default |
|---|---|
| Sound on (master) | on |
| Overall volume | 70 |
| Office ambience | **off** (the player chooses it) |
| Ambience volume | 50 (was 35 before December 2026) |
| Sound effects | on |
| Effects volume | 60 |

## Asset sources and licences

**There are no audio files.** Every sound is synthesized at run time with the Web Audio
API by code written for this project (oscillators, filtered noise and envelopes). There is
therefore nothing to license or attribute, and total audio asset size is **0 bytes**; the
code is about 17 KB of the game's JavaScript. No encoder was available in the development
environment, and no external recordings were downloaded.

All sounds are **reconstructions**: approximations of what such objects sound like, not
recordings of 1991 or of any real object.

| Cue | When | What it is | Reconstructed |
|---|---|---|---|
| `ambient` | while "Office ambience" is on | brown noise filtered to 120–1200 Hz (room tone), a faint mains hum at 50 Hz with harmonics at 100, 150 and 200 Hz (Soviet mains frequency was 50 Hz), and a two-second wall-clock tick-tock, looped | yes |
| `ring` | when a call is pending (the phone on the desk shakes) | a struck double bell, at most three rings; stops when the call is answered or the scene changes | yes |
| `lift` | arriving at a telephone conversation | a plastic click and a low knock | yes |
| `paper` | opening a document | three short bursts of band-limited noise | yes |
| `typewriter` | the night Volkov types the carbon copy (A1_End) | sixteen key strikes and the carriage bell | yes |
| `drawer` | the night Volkov locks the packet in his drawer (A1_End) | a wooden slide and a lock click | yes |
| `shredder` | the shredding room (A3_Shredder) | a motor hum and tearing noise, fading in and out over about four seconds | yes |
| `beep` | each registry terminal search | a short, quiet square-wave beep | yes |

At most one of each effect plays at a time (starting it again stops the previous one),
and all effects except the bell stop when the scene changes.

## Ambience levels (retuned December 2026)

Manual testing found the ambience inaudible. Its room tone was filtered below 380 Hz and its
hum was a pure 50/100 Hz tone, both largely below what laptop and phone speakers reproduce,
and the ambience bus was halved again on top of its volume setting. The room tone is now
120–1200 Hz, the hum carries audible harmonics, the clock ticks are longer and louder, the
extra halving is gone and the default ambience volume is 50.

Measured with the read-only meter on the output (`setup.audio.level()`, RMS and peak in dBFS)
at the default settings, in Chromium:

| Signal | RMS before | RMS after | Peak after |
|---|---|---|---|
| Ambience | −44 dBFS | −35.5 dBFS | −23.4 dBFS |
| Telephone bell (unchanged) | −31.9 dBFS | −31.9 dBFS | −23.7 dBFS |
| Paper (unchanged) | −37 dBFS | −37.8 dBFS | −24.6 dBFS |

So the ambience now sits just under the bell and close to the paper effect, and is silent
when switched off or when "Sound on" is off. These are measurements of the signal, not of
how it sounds: whether it is pleasant and audible on real speakers still needs a listener.

## Russian pronunciation (removed, December 2026)

From Phases 10–13 the Dictionary offered ▶ buttons that read each term with the device's
synthesized Russian voice (Russian voices only, never another language). **They were removed
after manual acceptance testing in December 2026**, because the synthesized voices
mispronounced words and could mislead learners. The speech code, the pronunciation setting
and the buttons are gone; `tests/audio.test.mjs` checks that nothing calls speech synthesis
and that the Dictionary still shows every term's Russian, transliteration, stress mark and
translation. The stress marks remain the pronunciation guide.

## Outstanding verification

- Actual listening tests of every sound on desktop speakers and a phone.

## Testing

- Automated (`tests/audio.test.mjs`): the rules (defaults, cues), that pronunciation is
  fully removed while the Dictionary keeps its translations, that no story passage calls the audio system and that audio writes no story
  variable, that hooks are guarded, that script file names are unique, and that there are
  no audio files.
- Browser (Playwright): audio context state, the Settings dialog, persistence across reload,
  master mute, ambience start and stop, one-of-each effects, effects stopping on scene
  change, the bell starting with a pending call and stopping when answered, and (December 2026)
  output levels of the ambience and effects. These checks verify **playback
  events and interface state** (the engine's event log), not audible output: the automated
  browser has no speakers, and nobody has listened to the sounds in this session.
