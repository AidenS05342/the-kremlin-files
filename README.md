# The Kremlin Files · Кремлёвские досье

An interactive historical political mystery set inside the Central Committee of the Communist Party of the Soviet Union during the August Coup of 1991. You play Andrei Volkov, a mid-level Party official who finds evidence that "emergency measures" were prepared before the coup, and who has to decide what to do with it as his own institution collapses around him.

> **Final development (December 2026).** The whole story is playable: the Prologue, Act I and all four endings, *The Survivor*, *The Witness*, *The Loyalist* and *The Scapegoat*, each reachable from more than one route. Optional sound (office ambience, a few effects, and synthesized Russian pronunciation) is built in. Still planned: an endings gallery, native-speaker pronunciation recordings, playtesting for length and page-level verification of every citation.

Final project for an undergraduate **Digital Humanities** course at the **University of Tennessee**. Built with **Twine 2 / SugarCube 2**.

**Play:** https://aidens05342.github.io/the-kremlin-files/

## Academic purpose

The game argues that the Soviet collapse was not a single event but a contested political transition. Its choices pull between **loyalty** (to the Party and state), **reform** and **survival**. Its four endings each illustrate a political science concept: **political legitimacy**, **authoritarianism**, **democratization**, **regime change** and **institutional collapse**. The in-game *About This Project* page explains each concept and where it appears.

**Fact and fiction.** Volkov, his colleagues and every document in the game are fictional. The events of August 1991 are real. Anything stamped **ИСТОРИЧЕСКАЯ СПРАВКА** ("historical note") opens a note with its sources. Real historical figures appear only through their documented public actions.

**Russian.** Beginner Russian vocabulary appears throughout. Hover over or tap a dotted word for its translation. Nothing in the story requires knowing Russian. Russian text is marked as Russian (`lang="ru"`) so screen readers pronounce it correctly.

## Status (final development, December 2026)

| Done | Still planned |
|---|---|
| Soviet-office desk interface: in-tray, desk drawer, rotary phone, ES-1841-style registry terminal, notebook, dictionary | Endings gallery on the title screen |
| Prologue (12 Aug) and Act I (19 Aug), fully playable and branching | Interface polish: the desk header still names the Central Committee's General Department in the September and December passages |
| Investigation: mark clues in documents → search the registry terminal → unlock files | Verification of the Russian transliteration and the items listed in `src/scripts/data/glossary.js`; an "unread" indicator for new in-tray documents |
| Relationships (trust with four characters), loyalty/reform/survival tracking, cumulative exposure | Audio verification: listening tests on real speakers and phones; real-device Russian speech synthesis; pronunciation accuracy checked by a Russian speaker |
| Optional sound, synthesized in the browser (no audio files): office ambience, telephone bell and receiver, paper, typewriter, drawer, shredder, terminal; pronunciation buttons in the Dictionary using the device's Russian voice; settings saved in the browser. See [`docs/audio.md`](docs/audio.md) | |
| All four endings complete: ***The Survivor***, ***The Witness***, ***The Loyalist*** and ***The Scapegoat*** (~15–20 min) | Page-level verification of every citation; expanded bibliography |
| 15 historical notes, 9 in-game documents (4 of them optional), 57-entry dictionary with stress marks, About, Bibliography, Credits | Playtesting: measure actual first-playthrough time (current pacing figures are estimates) |
| Onboarding: a new-game briefing (Volkov's personnel file) and *How to play* desk instructions, available from the title screen and the desk bar | Interactive practice mode |

## How to play locally

Open `index.html` in any modern browser. It is a single self-contained file; fonts load from Google Fonts when online.

## How to build

Requires [Tweego](https://www.motoslave.net/tweego/) 2.1.1, unpacked into `tools/tweego/` (not committed):

    scripts/build.sh        # compiles src/ → index.html

## How to test

    scripts/test.sh         # all tests, one file at a time (Node 20+, no packages; about 3 minutes)

`scripts/test.sh` runs `node --test --test-concurrency=1 tests/`. The two exhaustive path simulations each hold millions of states in memory (about 2.7 GB and 1.8 GB at peak), so they are run one after the other rather than side by side. This is the standard way to run the suite; plain `node --test tests/` runs the simulations concurrently and needs about 4.5 GB of free memory.

The tests check that every link leads to a real passage, that no passage is a dead end, that every Russian word, historical note, clue and document referenced in the story exists and every clue is placed in the story, that every note cites a known source, and the game rules (trust limits, clue recording, registry search, Packet 7/С holdings, save contents and ending resolution). They also check the onboarding: New game passes through the briefing, *How to play* is offered on the title screen, in the briefing and on the desk bar, the instructions cannot change game state, and neither the briefing nor the instructions reveal plot.

`tests/paths.test.mjs` is a **path simulation**: `tests/helpers/simulate.mjs` reads the real passages and interprets their choices, conditions and variable changes with the real game logic, then tries every combination of story choices (about 2.3 million distinct states; about 105 seconds and 2.7 GB of memory). It checks that all four endings can be reached, that every ending passes through the single ending resolution in Act III, that exposure is judged the same way on every route, that choices needing a document or a contact are only offered when the player has them, and that no route gets stuck. The Scapegoat ending's questioning and epilogue, which come after the ending is decided, are played through for every distinct variation the simulation reaches, with each of Volkov's four answers. It is a logic check, not a browser playthrough. `tests/paths-inattentive.test.mjs` repeats it for a player who marks no clues and never opens the terminal, and both check that no state is cut off from every ending. How alignment, trust, exposure and the story flags work is documented in [`docs/mechanics.md`](docs/mechanics.md).

Development of the final version happens on the `final-development` branch; `main` is the published version.

## Editing in the Twine 2 visual editor

The story source is standard Twee 3. To open it in Twine 2.6 or later:

1. Use the ready-made file **`twine/the-kremlin-files.twee`**. `scripts/build.sh` regenerates it from `src/` on every build.
2. In Twine: **Library → Import**, and choose that file.
3. Edit visually. To bring changes back, use **Build → Export as Twee** and copy the passages into the matching files under `src/`.

## Project structure

```
src/story/       StoryData, StoryInit, StoryInterface (desk layout), panels, title, side pages, stubs
src/prologue/    Prologue passages          src/act1/  Act I
src/act2/        Act II (Survivor, Witness and Loyalist routes)    src/act3/  Act III
src/epilogue/    the four endings                        src/documents/  in-game documents
src/academic/    About, Bibliography, Credits
src/scripts/     logic/ (game rules), data/ (glossary, notes, sources, documents, clues, registry), ui/ (macros, terminal)
src/styles/      CSS
tests/           automated tests
docs/            design document, implementation plan, development log, AI use log
```

## Credits

Concept and design: Aiden Smith. Developed with the assistance of Claude (Anthropic) in Claude Code; see `docs/ai-use-log.md`. SugarCube and Tweego by Thomas Michael Edwards (BSD 2-Clause). Fonts: PT Serif, PT Sans Narrow, PT Mono (ParaType) and Marck Script (Denis Masharov), all under the SIL Open Font License. All visuals are original CSS/SVG.
