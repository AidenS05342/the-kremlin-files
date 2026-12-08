# Training exercise (interactive tutorial)

Phase 14 of final development (8 December 2026). An optional, interactive tutorial that teaches the desk by doing, presented as a personnel-orientation exercise on practice files. It answers the main recommendation from the professor and from classroom playtesters: make the game easier to get into.

Code:
- `src/story/tutorial.twee` (passages)
- `src/scripts/logic/training.js` (Node-safe rules and data)
- `src/scripts/ui/tutorial.js` (entering, leaving, the save guard, macros)
- `src/styles/tutorial.css`

Tests: `tests/tutorial.test.mjs`.

## 1. Entry points

| Where | Who sees it | How |
|---|---|---|
| Title screen | Everyone | **First-time players** (no record of the tutorial in this browser and no autosave) see a highlighted box above *New game*: “Training exercise · recommended for new players”. **Returning players** see a plain “Training exercise (tutorial)” in the menu. |
| New-game briefing | First-time players only | A choice is added to the personnel file: “First time? Take the training exercise (about 4 minutes)”. |
| *How to play* (title screen, briefing and desk bar) | Everyone, at any time, including mid-game | A button at the end of the instructions: “Replay the training exercise”. Inside the training it reads “Restart the training exercise”. |

**Never forced.** *New game* goes straight to the briefing as before, and skipping takes one click from the welcome page. Completing the tutorial stores `done` in `localStorage` under `kremlin-files.tutorial`; skipping it stores `skipped`. That record is a browser preference, like the sound settings: it is not story state and never goes into a save. Once it exists, the tutorial is no longer recommended.

## 2. Lessons

Each lesson has a training card at the top of the passage, with:
- a training label that says it is not part of the story;
- “Lesson n of 6” and a six-step progress list (✓ done / current / to do, in words and symbols);
- the objective;
- a checklist (“✓ done” / “○ to do”);
- a feedback line (a live region);
- an optional hint (a native `<details>`);
- **Skip this lesson** and **Leave training** buttons.

The real desk panels are used throughout, with short text pointers such as “▲ Training: open this file”. The panel area being taught also gets a dashed highlight, but the pointer text is always there too.

| # | Lesson | What the player does | Feedback |
|---|---|---|---|
| — | Welcome | Read what the exercise is and is not; begin, or skip | — |
| 1 | The desk | Learns the four areas; opens the practice memo **from the real in-tray** | The task ticks; the memo opens |
| 2 | Documents | On the practice memo: answers what its classification stamp (<span lang="ru">ДСП</span>, “for official use only”) means; marks the key phrase (red dashes, like real clues); returns to the desk with the button under the memo | Right/wrong in words, with an explanation of restricted files (<span lang="ru">СЕКРЕТНО</span>) |
| 3 | The registry terminal | Opens the **real terminal panel**, which leads to a practice terminal; searches the memo's reference number **УК-17**; answers a question about what the record says | See §3 |
| 4 | The telephone | The desk phone rings (training line); answers it; picks one of three replies | The officer's reply and “What changed” in words; can try another reply |
| 5 | Consequences | Introduces loyalty, reform, survival, exposure, trust and documents; makes a practice decision about the memo (file it / keep it / show it) | What changed, in words; the Notebook's state-of-mind line for that choice; the memo really moves to the drawer if kept. Each retry starts from the same clean desk |
| 6 | Support tools | Opens the **real Notebook and Dictionary** from the desk bar; sees Russian words, historical notes (opens the existing, sourced note on the terminal), sound, and why Save/Load is off | Checklist ticks; “Finish training” appears |
| — | Completion | Summary; navigation by origin (see §5) | — |

Nothing in the exercise uses Russian the player must understand. Choice labels are English. Every Russian word has a translation or uses an existing Dictionary entry (the glossary is unchanged at 57 entries). The practice terminal accepts Latin letters.

## 3. Practice registry, hints and attempts

`setup.trainingSearch` deliberately forgives input. It ignores spaces, dashes and slashes, and accepts the search prefix (`поиск` / `search`). It reads Latin letters as the Cyrillic ones they resemble or transliterate, so `УК-17`, `ук17`, `YK-17`, `UK 17` and `search yk-17` all find the record. It contains only that one record. The real registry does not know the practice number, and the practice registry knows none of the real keys (a test checks both).

Every unsuccessful search gets the terminal's normal `ЗАПИСЬ НЕ НАЙДЕНА / RECORD NOT FOUND`, plus a specific line on the training card:
- **Right number, letters missing:** “The number is right, but it has two letters in front of it.”
- **Right letters, wrong number:** “The letters are right; check the number after them.”
- **Anything else:** “Use the reference number printed on the practice memo.”

Attempts are unlimited. After **two** unsuccessful searches the hint opens by itself: type `YK-17` or `UK 17`, or click the index card under the screen.

The marked practice phrase appears as an index card at the practice terminal, exactly like a real one, and in the Notebook's training page.

## 4. State isolation

This is the central design requirement. The tutorial never runs on the player's game state.

**Separate state.** `setup.startTutorial()`:
1. Copies the player's game with `setup.trainingStash`. The copy is SugarCube's own `State.marshalForSave()`, with the live variables committed exactly as a save commits them (`setup.commitStateToSave`), so a clue marked in the current scene is kept. It is a deep, plain JSON copy.
2. Keeps that copy in memory and in `sessionStorage` (`kremlin-files.tutorial-stash`), so it survives a page reload.
3. Replaces SugarCube's variables with a fresh **training state** (`setup.trainingState`). That is a new game's shape plus a `tutorial` record; the training desk starts clean.

Everything the lessons do (practice trust, pulls, exposure, the memo in the drawer, glossary words met, notes opened) changes only this training state.

**No saves of any kind during training.** `Config.saves.isAllowed` returns false whenever the training state is loaded. SugarCube checks it before the autosave, slot saves and save files. In addition, the tutorial passages carry none of the autosave tags. This matters because lesson 6 opens the real Notebook, Dictionary and Historical notes pages, which are tagged `side` and normally autosave: the guard refuses those saves.

**Leaving.** `setup.exitTutorial(dest)` always puts the kept game back first, with `State.unmarshalForSave`. It then does one of the following:
- `back`: re-shows the same passage with `Engine.show()`, exactly as *Continue* does, so the player is where they were with the same variables;
- `title`: goes to the title screen;
- `new`: starts a new game, as the title screen's *New game* does;
- `continue`: loads the autosave.

Saving stays refused while the game is being put back. Returning therefore never rewrites the autosave, not even with an updated date. The kept copy is then deleted.

**Re-showing a passage is safe.** Re-showing runs the passage's code again. Story passages only set values on arrival and never add to them (`<<set $phone to null>>`, guarded first-visit flags), so showing one twice leaves the same state. This was checked with random walks through the story simulation (3,174 passage arrivals over 43 passages: no change on re-showing). It is the same property *Continue* has always relied on.

**Failure cases.**
- **Restarting** from inside the training keeps the original copy; it never copies the training state as if it were the game.
- **Reloading** mid-training keeps everything: SugarCube restores the training passage from its own session state, the guard still refuses saves, and the kept game is read back from `sessionStorage`.
- **Kept copy lost** (storage cleared): leaving goes to the title screen with a clean state. It never invents a game, and the autosave is untouched.

**What the tutorial cannot touch.** Its code and passages contain no story flags, character trust, documents, clues, packet decisions or ending rules (a test checks the source). No story passage leads into it. The simulation stubs `setup.startTutorial` as a no-op, as it already did for the How to play dialog.

## 5. Completion

The completion page recaps the five skills and says nothing was saved. What it offers depends on where the tutorial was opened:

| Opened from | Choices |
|---|---|
| Title screen | **Continue your saved game** (only if an autosave exists), **Begin a new game**, **Return to the title screen**. If an autosave exists, a note says that a new game replaces the automatic save once the story begins, and that save slots are kept. |
| Mid-game (desk bar, briefing, any page with *How to play*) | **Return to your game** (or “to your personnel file” from the briefing) and **Return to the title screen**. A new game is not offered here: it would throw away the game in progress. |

## 6. Accessibility

- **Keyboard:** every control is a link or a button.
  - Focus moves to the passage on each new page, as in the rest of the game.
  - After a correct answer, focus moves to “Continue”.
  - After a reply or a decision, focus moves to its result.
  - The terminal input is focused on arrival.
  - Shift+Tab from a lesson reaches the in-tray (the hint says so).
  - Escape closes the instructions dialog.
- **Screen readers:**
  - Feedback is a polite live region.
  - The progress list marks the current lesson with `aria-current="step"` and says “(done)” / “(current lesson)”.
  - The terminal's results are read once, through its existing status region.
- **Not colour alone:**
  - Feedback begins “✓ Correct.” or “✗ Not quite.”.
  - Tasks say “✓ done” / “○ to do”.
  - Desk pointers are text.
  - Motion (a small nudge of the pointers) happens only when reduced motion is not requested.
- **Sound and images:**
  - Nothing depends on sound: the ringing phone is shown as the caller's name and a ringing animation.
  - The practice caller has no portrait (the drawn silhouette is used), so the lesson does not depend on image files.
- **Phone width:** the cards stack above the desk panels, the progress list shortens to numbers, and the lesson 3 question sits under the terminal it asks about.

## 7. Historical framing

The exercise is labelled throughout as training that is not part of the story:
- the desk calendar reads <span lang="ru">Учебное занятие</span> · Training;
- each card has a training label;
- the welcome and completion pages, the memo, the practice record and the caller all carry the same notice.

The welcome page says it “does not depict a real Soviet training course”. The memo is about typewriter ribbons and describes no event. The only historical note used is the existing one on the terminal, which is itself labelled a reconstruction. The exercise names no story characters and mentions no packet, coup, ending or threshold (tests check this).

## 8. Verification (8 December 2026)

Automated: `tests/tutorial.test.mjs`, 18 tests. They run the real `src/scripts/ui/tutorial.js` against a model of SugarCube's State, Engine and Save. Two deliberate breakages were tried, and the isolation tests failed both times:
- the save guard switched off: 4 tests failed;
- the restore step removed: 5 tests failed.

Browser (Chromium via Playwright, local server, `index.html` as built), desktop 1280×900 and phone 390×844:

1. **First-time player completing the tutorial.** Started from a cleared browser via the recommended title button, through every lesson. Wrong answers, the hint and retries were used. Ended with *Begin a new game* → briefing, with no training data left in the variables.
2. **First-time player skipping.** “Skip training and start a new game” → briefing; the browser records `skipped`, and the recommendation is not shown again.
3. **Returning player replaying.** The plain title link and the How to play button both work.
4. **Active playthrough interrupted.** At `D2_RoutingSlip`, with a clue marked in that scene and a save slot made, the full tutorial was replayed, including the real Notebook, Dictionary and Historical notes. On return, the following were byte-for-byte identical to before:
   - the passage;
   - the story variables (the clue still marked);
   - the autosave;
   - the slot;
   - every `localStorage` key.
5. **Existing save loaded after completion.** The slot made before the tutorial loads to the same state. From the title screen, *Continue your saved game* loads the autosave, which stays byte-identical.
6. **Wrong searches, then success.**
   - `17` → “two letters in front”;
   - `hello` → generic feedback, and the hint opens;
   - `UK-71` → “check the number”;
   - then `yk 17` / `УК-17` / `UK-17` → found.
   - The index card fills the box.
7. **Keyboard only.** The whole tutorial, from the title screen to the briefing, with Tab, Shift+Tab, Enter, typing and Escape only.
8. **Audio disabled.** All sound settings off: the tutorial completes and the call is shown in words. Also run with sound effects on. (At the time, the Dictionary also had pronunciation buttons; they were removed in December 2026, see `docs/audio.md`.)
9. **Leaving and reloading.**
   - Leaving mid-lesson, leaving after a page reload, and restarting then leaving all restored the identical game.
   - Opening the Notebook during lesson 2 returns to the memo. A first draft returned to lesson 1; this was found in the browser and fixed.
10. **Layout and errors.** No horizontal overflow on any tutorial page at 390 px. No new console errors; the only ones are the existing `unload` permissions-policy notice and the missing `favicon.ico`.
11. **All four endings still reachable, with the tutorial in between.**
    - In the browser, one complete path to each ending (31–34 choices, taken from the path simulation) was played from *New game* to *The Survivor*, *The Witness*, *The Loyalist* and *The Scapegoat*. Halfway through each run, the training was replayed from *How to play* and left, and the story continued with identical variables and passage.
    - The path simulations are unchanged from Phase 12, none stuck:

      | Player model | States | Survivor | Witness | Loyalist | Scapegoat |
      |---|---|---|---|---|---|
      | Thorough | 2,293,925 | 99,466 | 65,720 | 282,428 | 260,160 |
      | Inattentive | 1,510,025 | 60,616 | 38,536 | 185,336 | 185,644 |
12. **Launched from the briefing.** For a first-time player, “First time? Take the training exercise” is offered there. Leaving the training returns to the same briefing, with identical variables.

**Time.** About 990 words, of which roughly 200 are answer options and labels that players scan. A scripted run takes about 9 seconds, which says nothing about people. The estimate for a first-time player reading everything is **about 4 minutes** (3–5). Measuring it with real players remains a playtesting task.

## 9. Outstanding verification (not yet done)

These need people or devices that were not available in this session. They are recorded as open tasks, not as passed:

1. **Human playtesting.** First-time players have not yet used the tutorial. In particular, nobody has checked that it actually makes the game easier to get into, which was the professor's recommendation.
2. **Measured completion time.** About 4 minutes is an estimate from the word count, not a measurement. It should be timed with 3–5 first-time players.
3. **Safari and Firefox compatibility.** All browser checks ran in Chromium (Playwright). Safari (desktop and iOS) and Firefox are untested, including the `<details>` hints, `sessionStorage` after a reload, and the terminal input.
4. **Real-device accessibility.** No checks yet on a physical phone (touch, on-screen keyboard over the terminal) or with real screen readers (VoiceOver, TalkBack, NVDA). The ARIA roles, live regions and keyboard path were verified programmatically, not by listening.

## 10. Limitations

- The completion time is an estimate, not a measurement.
- The tutorial was verified in Chromium only. Firefox and Safari, a real phone and a real screen reader were not tested in this session.
- The practice terminal reuses the real terminal's code but its own page, so a future change to the real terminal page's layout must be copied by hand.
- If storage is cleared while the tutorial is open, leaving it goes to the title screen. The autosave and slots are kept, but anything not yet saved in the scene the player left is lost. This is the same as closing the tab.
