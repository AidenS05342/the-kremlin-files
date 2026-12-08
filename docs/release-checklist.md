# Release checklist (final submission, December 2026)

## 1. Manual acceptance (about 15–20 minutes, by the project owner)

These checks need a person, a real phone, or ears. Automated tests and browser scripts cannot do them.

**Status, 8 December 2026:** the project owner tested the game in Chrome, Safari and on a phone, against the local build served on the home network. Six problems were found and corrected (see the development log, "final release corrections"), along with the bibliography links. All final human verification tests then passed. Only the public-URL check remains, because it can be done only after deployment.

- [x] **Course details** (1 min). Check the README header, the About page subtitle and Credits: Digital Humanities 200, Professor Hilary Havens, University of Tennessee, Knoxville, Fall 2026.
- [x] **Portraits** (2 min). Start a new game (personnel file), open the Notebook after Act I starts, and answer a call. Check that the portraits look acceptable, that each matches its character, and that Sergei has the "no photograph on file" card.
- [x] **Sound** (3 min). Open Sound settings; turn on ambience and effects. On a scene with the telephone ringing, check that:
  - the bell rings at most three times and stops when you answer;
  - opening a document makes a paper sound;
  - the terminal beeps on a search;
  - ambience is quiet and not distracting;
  - "Master" off silences everything;
  - each volume slider changes loudness.
- [x] **Dictionary without pronunciation** (1 min). Open the Dictionary: there should be no ▶ buttons or pronunciation note, and every word should still show its Russian, transliteration, stress mark and translation.
- [x] **Ambience** (2 min). In Sound settings turn "Office ambience" on and leave the volume at its default (50). On laptop speakers and on the phone, you should hear a quiet room tone and a clock ticking, softer than the telephone bell. Turn "Sound on" off: everything stops.
- [x] **Tooltips** (1 min). Dotted underlines should appear only on Russian (Cyrillic) words. English words such as "Urgent" in Rudin's instruction are plain text.
- [x] **Cipher field** (1 min). Tap or Tab into the decoding field: the background stays light and the text dark while typing.
- [x] **Tutorial** (4 min). From the title screen, take the training exercise as a new player would, then finish it. Was anything unclear?
- [x] **Cipher and archive** (4 min). Reach the duty officer's log (Act II, in the in-tray) and decode the 00:30 entry using the circular, without hints if you can. Then reach any ending and open "Archive of outcomes".
- [x] **Academic pages** (3 min). Read About This Project, Bibliography, Credits and two historical notes (Old Square, Newspapers suspended). Do they say what you want to submit?
- [x] **Physical phone** (3 min; passed on the local build, to be re-checked on the deployed site). Open the game on your phone. Check that:
  - the title screen and the desk are readable;
  - the in-tray and terminal are below the text;
  - the keyboard does not hide the terminal or decoder field;
  - dialogs close.
- [ ] **Public URL** (1 min, after deployment; still to do). Open https://aidens05342.github.io/the-kremlin-files/. Check that the title screen's credit line ends "Fall 2026 · Final version", that a portrait loads in the personnel file, and that a Bibliography link opens its source.

## 2. Deployment (only after the owner approves)

Step 1 (the release commit on `final-development`) was made on 8 December 2026 with the message "chore: prepare final release". Run `git fetch origin` and check `git status` before step 2, in case the remote has changed since.

State on 8 December 2026:
- local `main` = `origin/main` = `ec1df3d` (the remote has not changed);
- `final-development` contains `main`, so the merge is a fast-forward with no conflicts;
- GitHub Pages serves the root of `main`: the live `index.html` is byte-identical to `main`'s.

Commands:

```sh
# 1. Commit the release work on final-development (after review)
git switch final-development
git add -A -- README.md docs src scripts tests index.html twine
git status --short          # check: nothing unexpected staged
git commit -m "chore: prepare final release"

# 2. Fast-forward main and publish
git switch main
git fetch origin
git merge --ff-only final-development
git push origin main

# 3. Optionally publish the development branch too
git push -u origin final-development
```

After pushing, GitHub Pages rebuilds in a minute or two. Then do the "Public URL" check above.
