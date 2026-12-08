# The Kremlin Files · Кремлёвские досье

An interactive historical political mystery set inside the Central Committee of the Communist Party of the Soviet Union during the August Coup of 1991. You play Andrei Volkov, a mid-level Party records officer who finds evidence that "emergency measures" were prepared before the coup, and who has to decide what to do with it as his own institution collapses around him.

- **Author:** Aiden Smith
- **Course:** Digital Humanities 200, final project
- **Instructor:** Professor Hilary Havens
- **Institution:** University of Tennessee, Knoxville
- **Semester:** Fall 2026
- **Built with:** Twine 2 / SugarCube 2, compiled with Tweego
- **Play online:** https://aidens05342.github.io/the-kremlin-files/

## Overview

The game argues that the Soviet collapse was not a single event but a contested political transition, full of competing interests, institutional instability and real uncertainty. The player experiences it from inside one of the institutions that was collapsing, a records desk in the Central Committee's General Department on Staraya Ploshchad in Moscow.

**Historical setting.** The game runs from 12 August 1991 (the prologue) through the coup of 19–21 August and its aftermath to 25 December 1991, the day Gorbachev resigned as Soviet president. The Soviet Union was formally dissolved the next day, 26 December 1991.

**Research question.** How do ordinary officials inside an authoritarian institution decide what to do when its authority suddenly becomes uncertain? And how do paperwork, procedure and personal incentives shape who is later held accountable?

**Academic objectives.** The player's choices pull between **loyalty**, **reform** and **survival**. The four endings each illustrate political science concepts: **political legitimacy**, **authoritarianism**, **democratization**, **regime change** and **institutional collapse**. The in-game *About This Project* page explains:
- the research question;
- why interactive fiction was chosen;
- how agency, institutional incentives and documentary evidence work in the game;
- the limits of the reconstruction.

## Features

- **The desk:** an in-tray and desk drawer, a rotary telephone, an ES-1841-style registry terminal, a Notebook and a Russian Dictionary.
- **Investigation:** mark key phrases in documents, search the registry terminal with them, and unlock restricted files.
- **Consequences without numbers:** trust with four colleagues, loyalty/reform/survival, cumulative exposure, and possession of documents. All of it is described in words, never as scores.
- **Four endings:** *The Survivor*, *The Witness*, *The Loyalist* and *The Scapegoat*, each reachable from more than one route; a playthrough takes about 15–20 minutes (an estimate).
- **History in the game:**
  - 15 historical notes (red <span lang="ru">ИСТОРИЧЕСКАЯ СПРАВКА</span> stamps), each with sources and a verification status;
  - 9 in-game documents (4 optional);
  - a 57-entry Russian dictionary with stress marks;
  - About, Bibliography and Credits pages.
- **Onboarding:** a new-game briefing (Volkov's personnel file), *How to play* desk instructions, and an optional **training exercise**: six practice lessons on the real desk, about four minutes, that never touch your game or saves ([`docs/tutorial.md`](docs/tutorial.md)).
- **Optional extras:**
  - a **coded entry** in the duty officer's log, solvable with a document already on your desk;
  - an **Archive of outcomes** recording the endings you have reached ([`docs/secret-and-archive.md`](docs/secret-and-archive.md));
  - optional synthesized office **sound**: ambience and a few effects ([`docs/audio.md`](docs/audio.md)). Synthesized Russian pronunciation was removed after testing because the device voices mispronounced words; the Dictionary's stress marks are the guide;
  - **character portraits**, original illustrations ([`docs/images.md`](docs/images.md)).

## Playing

Play online at the address above, or open `index.html` locally in a modern browser. The `assets/portraits/` folder must sit beside it. Fonts load from Google Fonts when online; without them the game falls back to system fonts.

The game saves itself at each new scene ("Continue" on the title screen). Six save slots and save files are under "Save / Load".

## Historical and fictional content

- **Fictional:**
  - the characters (Volkov, Rudin, Belova, Zaitsev, Markova, Sergei);
  - every document in the tray, including Packet 7/С and its appendices;
  - the duty officer's log, its coded entry and the note on its reverse;
  - the training exercise and the four personal outcomes.
- **Real history:** marked with the red stamp, which opens a note with its sources. Real people appear only through documented public actions.
- **Reconstructions, labelled as such:** the registry terminal, the portraits (illustrations of fictional people) and the sounds (synthesized).
- **Source checks:** the historical sources were audited in December 2026 ([`docs/source-audit.md`](docs/source-audit.md)). Notes that are only partly verified say in the game exactly what remains unconfirmed.

## Accessibility

- **Keyboard:** fully playable by keyboard. A skip link leads to the story, focus moves to each new passage, and Escape closes dialogs.
- **Screen readers:**
  - Russian text is marked `lang="ru"` and translated for screen readers;
  - terminal results and puzzle feedback are announced;
  - portraits have alternative text.
- **Not colour alone:** state is always given in words or symbols, never colour alone; text contrast was measured.
- **Reduced motion:** respected.
- **Nothing required:** no sound, images or Russian are needed to play.

Checked in Chromium with automated layout and accessibility checks at 1440, 1280, 768, 390 and 320 px, and keyboard-only runs. **Not yet tested:** Safari, Firefox, a physical phone, and real screen readers.

## Technical architecture

- **Source:** Twee 3 in `src/`, compiled by Tweego into a single `index.html` (SugarCube 2.30); portrait SVGs are in `assets/portraits/`. There are no runtime dependencies beyond the browser, and no build dependencies beyond Tweego and Node for the tests.
- **Rules are separate from presentation:**
  - `src/scripts/logic/` and `src/scripts/data/` hold the game rules and content data; they don't depend on the browser, so the tests run them directly in Node;
  - `src/scripts/ui/` holds the browser-only code: macros, the terminal, sound, the tutorial, the decoder and the archive.
- **One ending resolution:** a single decision at the end of Act III picks the ending. How alignment, trust, exposure, documents and the story flags work is in [`docs/mechanics.md`](docs/mechanics.md).
- **Kept in the browser, apart from saves:** the Archive of outcomes, sound settings and the tutorial record.
- **Isolated state:** the tutorial runs on a separate, unsaved state.

## Building

Requires [Tweego](https://www.motoslave.net/tweego/) 2.1.1, unpacked into `tools/tweego/` (not committed):

    scripts/build.sh        # compiles src/ → index.html, and exports twine/the-kremlin-files.twee

`scripts/head.html` adds the favicon to the page head. The build is reproducible: building twice gives byte-identical output.

**Editing in Twine 2.6+:** use **Library → Import** with `twine/the-kremlin-files.twee`. To bring changes back, use **Build → Export as Twee** and copy the passages into the matching files under `src/`.

## Testing

    scripts/test.sh         # all automated tests, one file at a time (Node 20+, no packages; about 5 minutes)

The suite (235 tests) checks:
- **The story graph:** every link leads somewhere, and there are no dead ends.
- **Cross-references:** every Russian word, note, clue and document exists, and every note cites a known source.
- **Game rules:** the rules and the ending resolution.
- **Onboarding:** the briefing and instructions.
- **Tutorial isolation:** it runs the real tutorial code against a model of SugarCube's state and saves.
- **Coded entry:** the key is recomputed from the circular's text.
- **Archive of outcomes.**

Two **exhaustive path simulations** read the real passages and try every combination of story choices:
- a thorough player: 2,293,925 distinct states;
- an inattentive player who marks no clues and never uses the terminal: 1,510,025 states.

They check that all four endings are reachable, that every ending goes through the single resolution, and that no state is stuck. They are logic checks, not browser playthroughs. They need about 3 GB of memory, which is why `scripts/test.sh` runs the test files one at a time.

## Known limitations

- **Refreshing or closing the page** resumes from the start of the current scene. Clues marked and terminal searches made in that scene since it began are lost (a SugarCube session limitation). *How to play* tells players to save to a slot before refreshing or closing; a slot save, or moving to the next scene, keeps them.
- **The Archive of outcomes and settings are per browser:** another device, or clearing site data, starts them again.
- **Russian:** vocabulary and transliteration have been reviewed, but not by a native speaker. There is no audio pronunciation (removed after testing); stress marks show which syllable is stressed.
- **Sources:** some historical notes are only partly verified and say so. No page numbers in the scholarly books have been confirmed ([`docs/source-audit.md`](docs/source-audit.md)).
- **Estimates, not measurements:** completion times (story about 15–20 minutes, tutorial about 4, puzzle 2–4) have not been measured with players.
- **Browsers:** tested in Chromium only (desktop and emulated phone widths).

**Possible future work:** playtesting with more players; native-speaker review; page-level citation checks; testing on Safari, Firefox, physical phones and screen readers.

## Project structure

```
src/story/        desk layout, panels, title, side pages, tutorial
src/prologue/  src/act1/  src/act2/  src/act3/  src/epilogue/   the story
src/documents/    in-game documents
src/academic/     About, Bibliography, Credits
src/scripts/      logic/ (rules), data/ (content), ui/ (browser code)
src/styles/       CSS
assets/portraits/ character portraits (SVG, generated by scripts/make-portraits.mjs)
scripts/          build, test, head.html, portrait generator
tests/            automated tests and the path simulator
twine/            Twine 2 export (generated)
docs/             design, plan, development log, AI use log, mechanics, audio, images,
                  tutorial, secret-and-archive, source-audit, release-checklist
```

The final version was developed on the `final-development` branch; `main` is the published version.

## Credits and attribution

- **Concept, design and historical research direction:** Aiden Smith.
- **AI assistance:** developed with Claude (Anthropic) in Claude Code. Every phase is documented in [`docs/ai-use-log.md`](docs/ai-use-log.md).
- **Software:** SugarCube 2 and Tweego by Thomas Michael Edwards (BSD 2-Clause); compatible with Twine 2 (GPL-3.0).
- **Fonts:** PT Serif, PT Sans Narrow and PT Mono (ParaType), and Marck Script (Denis Masharov), all under the SIL Open Font License, served by Google Fonts.
- **Images:** all visuals are original CSS and SVG. The portraits are original illustrations generated by a script written for this project. No photographs or third-party images are used.
- **Sound:** synthesized in the browser by the game's own code. There are no audio files.
