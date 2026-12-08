# The coded entry and the Archive of outcomes

Phases 15 and 16 of final development (8 December 2026). Both features are optional and small, and neither can change the story or how it ends.

## Phase 15 · The coded entry in the duty officer's log

**Code:**
- `src/scripts/logic/cipher.js` (rules and text)
- `src/scripts/ui/decoder.js` (the decoding slip)
- `src/documents/d8-duty-log.twee` (the coded entry)
- `src/documents/d8-reverse.twee` (the reward)
- the Notebook's "Decoded" section

**Tests:** `tests/cipher.test.mjs`.

### Concept and discovery

The duty officer's log (D8) gains one night entry. Every player receives the log at A2_Archive, on every route, as before:

> 20.08 · 00:30 — For the morning officer only, in reference code. Key: the circular of 09.08 on summer registration, point/word. **1/7 · 4/10 · 1/12 · 1/18 · 1/19** — See reverse.

The log already says it is "copied to the deputy head of sector each morning". That gives the night officer a plausible reason to write his pointer in a reference only a colleague would follow: so that the copy going upstairs says nothing about the reverse of the sheet. A short line under the log points the player to the key: "You have the circular in your in-tray."

### Mechanism

A book reference. Each group is *point/word* in the circular of 9 August (D1), which every player has held in the in-tray since the first desk scene and which is never removed. Words are counted as printed, after the point number; a bracketed word counts as a word.

The five words decode to **"incoming telephone registered without exception"**. That is the circular's own rule, used by the night officer to justify writing down a call he was told to keep quiet. A test recomputes the answer from the circular's text, so the key and the answer cannot drift apart.

The player types the decoded line into a **decoding slip** under the log. The slip has:
- a labelled text field and a "Check" button (Enter also works);
- capitals, punctuation, dashes and extra spaces are ignored;
- feedback for a wrong reading that says how many words were typed and **which word positions are right** ("Words 1, 2, 4 and 5 are right. Recount the others."), so a miscounted group can be corrected without guessing; the feedback never contains the answer;
- unlimited attempts and no timer;
- four progressive hints, one per press:
  1. where the key is;
  2. how to count, including the bracketed word;
  3. the first two words;
  4. the whole line, so nobody is ever stuck.

No Russian is needed: the key and the answer are in English.

### The reward

When the line is decoded, a "Turn the sheet over →" button appears and opens **the reverse of the sheet**. It is a pencilled note by an unnamed night duty officer:
- at 23:40, an anonymous call ordered the 19 August pages of the log removed "for safekeeping";
- at 00:15, a different anonymous voice cancelled that order;
- he carried out neither, wrote both calls down, and admits he does not know which caller, if either, had the right to give the order.

It speaks to institutional uncertainty, conflicting orders, accountability, documentary evidence and individual responsibility. It names nobody, fictional or historical, gives nothing away about the endings, and changes nothing. Once decoded, the Notebook shows the decoded line and a link back to the note.

### State, saves and older saves

`$cipher = { hints, solved }` is created only the first time the player uses the slip. New games, and every save made before Phase 15, have none, which simply means "unsolved". It is an ordinary story variable, so it is kept by the autosave and by save slots: a game saved mid-puzzle keeps its revealed hints.

### Isolation

- **Nothing reads `$cipher`** except the decoding slip and the Notebook. No rule in `src/scripts/logic/` reads it, and solving changes no choice, flag, alignment, trust, exposure, packet holding or ending (a test compares the same moment solved and unsolved).
- **No story passage links to the reward.** The decoding slip creates the button only after solving, and the Notebook link is inside the solved condition. The path simulation therefore never reaches the reward and never sets `$cipher`, so **its state counts are unchanged** (see Verification). No simulation limit was raised and no test was weakened.
- **The training exercise is untouched:** it does not use the log, and its Notebook page never shows the decoded section.

### Historical care

The code is invented for the game and is labelled so in three places: the log's footer, the reverse's footer and the Credits. It is not presented as a Soviet practice. The note makes no claim about any real instruction. For what really happened to the Central Committee's papers after the coup, it defers to the existing, sourced historical note on the sealing of Staraya Ploshchad.

## Phase 16 · The Archive of outcomes (endings gallery)

**Code:**
- `src/scripts/logic/outcomes.js` (the four files, the unlock rule, the HTML)
- `src/scripts/ui/gallery.js` (storage, unlocking, the dialog)

**Tests:** `tests/gallery.test.mjs`, which uses one real path to each ending, kept in `tests/fixtures/ending-paths.json`.

### Presentation

The archive is a dialog of four numbered case files on paper, in the existing dialog and document style, with the line "*n* of 4 outcomes documented".
- **A sealed file** shows only its number, "Sealed · outcome not yet documented" and two redaction bars: no title, no description, no requirement, no number.
- **A documented file** shows the stamp <span lang="ru">Дело закрыто</span> ("case closed · documented ✓"), the ending's title, a one-sentence description written at the level of the ending's own "What this ending shows" box, and the political science concept it illustrates.

There are no points, trophies or rankings.

### When an ending is documented

Only when its completed ending screen is shown (`Epilogue_Survivor`, `Epilogue_Witness`, `Epilogue_Loyalist`, `Epilogue_Scapegoat`), and only if the game's own ending resolution (`setup.resolveEnding`) gives that same ending for the current state.

So an ending is never documented:
- during the Scapegoat questioning;
- on the invalid-state recovery page;
- from the training exercise (whose state is refused outright);
- by the path simulation, which never runs the browser code.

### Persistence

The archive is kept in `localStorage` under `kremlin-files.endings`, a list of ending keys, **separate from SugarCube's saves and from the story variables**. A documented ending therefore survives starting another game, loading an earlier save, the title screen, reloading the browser, and completing another ending.

Unknown, repeated or malformed entries are ignored. If storage is blocked or full, the archive keeps the outcomes for the current page only and says so, and nothing fails.

### Navigation and isolation

"Archive of outcomes" is on the title screen and on each completed ending screen. It is not in the Notebook (no clutter mid-story).

The archive is a dialog: opening and closing it never navigates, so it cannot change the game or write a save. Its code writes no story variable, calls no engine or save function, and no rule reads it.

## Accessibility (both)

- **Keyboard:**
  - Tab reaches every control, and Enter submits a reading.
  - A revealed hint receives focus, and after a correct reading the "Turn the sheet over" button does.
  - The archive opens with Enter and closes with Escape, and focus returns to its link.
- **Screen readers:**
  - The text field has a visible label.
  - Feedback is a polite live region.
  - Redaction bars are hidden from assistive technology; sealed files say "Sealed" in words.
- **Not colour alone:**
  - Feedback begins with ✓ or ✗ and states what is right in words.
  - Documented files say "documented ✓".
- **Contrast:** measured contrast on the archive's paper cards is 7.2:1 to 15.3:1.
- **Phone width:** both features fit at 390 px with no horizontal scrolling.
- **No external assets, no sound, no Russian needed.**

## Verification (8 December 2026)

**Automated:**
- `tests/cipher.test.mjs` (8 tests) and `tests/gallery.test.mjs` (8 tests).
- Deliberate breakages were tried, and the tests failed each time:
  - the unlock check bypassed;
  - any reading accepted.
- The complete suite: 235 of 235 pass with `scripts/test.sh`. The simulations are unchanged (2,293,925 and 1,510,025 states, none stuck, identical ending counts).

**Browser** (Chromium, local server, desktop 1280×900 and phone 390×844):

1. **Discovering the coded entry and solving it.**
   - Reached the log on a real path (to A2_Archive) and opened it from the in-tray.
   - Wrong readings, each with the expected feedback: empty, none right, four right, too few words.
   - Two hints.
   - Saved in a slot mid-puzzle, reloaded the browser and loaded the slot: the hints were still shown.
   - Solved with messy input (capitals, commas, a dash): the field locked, a toast appeared and focus moved to "Turn the sheet over".
2. **The reward.**
   - Read the reward and returned to the scene.
   - Reopened it from the Notebook.
   - A save from before solving loads unsolved; a save from after loads solved.
3. **Completing the game without solving.** All four endings were reached on real paths without touching the slip, as were the four replays in Phase 14.
4. **Archive, from a cleared browser.**
   - 0 of 4 and four sealed files, with no ending name anywhere in the dialog.
   - Completing the training exercise left the archive untouched (no record written).
   - Then all four endings were played. The Scapegoat was not documented during the questioning, only at its epilogue.
   - Each ending added exactly its own file (1 → 4 of 4).
   - At each ending, opening and closing the archive left the story variables and the autosave byte-identical.
   - After the first ending: loading an earlier save, reloading the browser and starting new games all kept the record.
5. **Storage blocked.** The archive opened, warned that it is not keeping records, and showed what this page had documented.
6. **Keyboard only.** The archive (open, read, Escape, focus back) and the slip (type, Enter, wrong feedback, hint, solve, open the reward), keyboard only.
7. **Regression.** The Phase 14 tutorial isolation run still returns the identical game, autosave, slot and storage.
8. **Errors.** No JavaScript errors. The only console messages are the existing `unload` policy notice and the missing `favicon.ico`.

**Time:** the puzzle is estimated at 2–4 minutes (five words to count in a short circular, with hints), not measured with players.

## Outstanding verification (not yet done)

These need people or devices that were not available in this session. They are open tasks, not passed checks:

1. **Human playtesting.** Nobody has played either feature yet. In particular, nobody has checked whether players notice the coded entry unprompted, or whether the archive encourages replaying without spoiling.
2. **Puzzle difficulty and time.** 2–4 minutes is an estimate. Still to check:
   - whether players count words the intended way (the bracketed “(August),” is the likeliest stumbling point, which hint 2 addresses);
   - how many need the later hints.
   Time it with 3–5 players who have not seen it.
3. **Cross-browser compatibility.** All browser checks ran in Chromium (Playwright). Safari (macOS and iOS) and Firefox are untested: the decoding form, the archive dialog and Escape, and `localStorage` persistence (including Safari's private browsing and its storage limits).
4. **Real-device accessibility.** Not yet checked:
   - on a physical phone: the on-screen keyboard over the decoding field, and touch;
   - with real screen readers (VoiceOver, TalkBack, NVDA): the live-region feedback, the labelled field, and the sealed files read as "Sealed".
   Keyboard use, labels and contrast were verified programmatically.

## Limitations

- The puzzle's time and difficulty are estimates; nobody has tried it yet.
- The archive is per browser: another browser or device, or clearing site data, starts it again. This is stated in the archive itself.
- Tested in Chromium only. Safari and Firefox, a real phone and real screen readers are still to do, as for the tutorial.
