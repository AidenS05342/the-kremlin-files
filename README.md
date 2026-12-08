# The Kremlin Files · Кремлёвские досье

An interactive historical political mystery set inside the Central Committee of the Communist Party of the Soviet Union during the August Coup of 1991. You play Andrei Volkov, a mid-level Party official who finds evidence that "emergency measures" were prepared before the coup, and who has to decide what to do with it as his own institution collapses around him.

> **🚧 Work in progress (final development, December 2026).** The Prologue, Act I and three complete routes, to the endings *The Survivor*, *The Witness* and *The Loyalist*, are playable. **The fourth ending, *The Scapegoat*, is planned.** In the game it currently appears as a clearly marked "in development" card.

Final project for an undergraduate **Digital Humanities** course at the **University of Tennessee**. Built with **Twine 2 / SugarCube 2**.

**Play:** https://aidens05342.github.io/the-kremlin-files/

## Academic purpose

The game argues that the Soviet collapse was not a single event but a contested political transition. Its choices pull between **loyalty** (to the Party and state), **reform** and **survival**. Its four endings each illustrate a political science concept: **political legitimacy**, **authoritarianism**, **democratization**, **regime change** and **institutional collapse**. The in-game *About This Project* page explains each concept and where it appears.

**Fact and fiction.** Volkov, his colleagues and every document in the game are fictional. The events of August 1991 are real. Anything stamped **ИСТОРИЧЕСКАЯ СПРАВКА** ("historical note") opens a note with its sources. Real historical figures appear only through their documented public actions.

**Russian.** Beginner Russian vocabulary appears throughout. Hover over or tap a dotted word for its translation. Nothing in the story requires knowing Russian. Russian text is marked as Russian (`lang="ru"`) so screen readers pronounce it correctly.

## Prototype status (November 2026)

| Done | In development |
|---|---|
| Soviet-office desk interface: in-tray, desk drawer, rotary phone, ES-1841-style registry terminal, notebook, dictionary | Remaining branches of Acts II–III |
| Prologue (12 Aug) and Act I (19 Aug), fully playable and branching | Ending: *The Scapegoat* (currently a clearly marked "in development" card) |
| Investigation: mark clues in documents → search the registry terminal → unlock files | More documents, intercepts and vocabulary (target 40–60 words) |
| Relationships (trust with four characters), loyalty/reform/survival tracking, cumulative exposure | Ambient sound |
| Three complete routes through 23 August, to the endings ***The Survivor***, ***The Witness*** and ***The Loyalist*** (~15–20 min) | Page-level verification of every citation; expanded bibliography |
| 15 historical notes, 42-entry dictionary, About, Bibliography, Credits | Playtesting and timing |
| Onboarding: a new-game briefing (Volkov's personnel file) and *How to play* desk instructions, available from the title screen and the desk bar | Interactive practice mode |

## How to play locally

Open `index.html` in any modern browser. It is a single self-contained file; fonts load from Google Fonts when online.

## How to build

Requires [Tweego](https://www.motoslave.net/tweego/) 2.1.1, unpacked into `tools/tweego/` (not committed):

    scripts/build.sh        # compiles src/ → index.html

## How to test

    node --test tests/      # story-graph, cross-reference, game-logic and path-simulation tests (Node 18+, no packages)

The tests check that every link leads to a real passage, that no passage is a dead end, that every Russian word, historical note, clue and document referenced in the story exists and every clue is placed in the story, that every note cites a known source, and the game rules (trust limits, clue recording, registry search, Packet 7/С holdings, save contents and ending resolution). They also check the onboarding: New game passes through the briefing, *How to play* is offered on the title screen, in the briefing and on the desk bar, the instructions cannot change game state, and neither the briefing nor the instructions reveal plot.

`tests/paths.test.mjs` is a **path simulation**: `tests/helpers/simulate.mjs` reads the real passages and interprets their choices, conditions and variable changes with the real game logic, then tries every combination of story choices (about 2.3 million distinct states; about 90 seconds and 3 GB of memory). It checks that all four endings can be reached, that every ending passes through the single ending resolution in Act III, that exposure is judged the same way on every route, that choices needing a document or a contact are only offered when the player has them, and that no route gets stuck. It is a logic check, not a browser playthrough. `tests/paths-inattentive.test.mjs` repeats it for a player who marks no clues and never opens the terminal, and both check that no state is cut off from every ending. How alignment, trust, exposure and the story flags work is documented in [`docs/mechanics.md`](docs/mechanics.md).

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
src/epilogue/    Survivor, Witness and Loyalist endings  src/documents/  in-game documents
src/academic/    About, Bibliography, Credits
src/scripts/     logic/ (game rules), data/ (glossary, notes, sources, documents, clues, registry), ui/ (macros, terminal)
src/styles/      CSS
tests/           automated tests
docs/            design document, implementation plan, development log, AI use log
```

## Credits

Concept and design: Aiden Smith. Developed with the assistance of Claude (Anthropic) in Claude Code; see `docs/ai-use-log.md`. SugarCube and Tweego by Thomas Michael Edwards (BSD 2-Clause). Fonts: PT Serif, PT Sans Narrow, PT Mono (ParaType) and Marck Script (Denis Masharov), all under the SIL Open Font License. All visuals are original CSS/SVG.
