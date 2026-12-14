# Changelog

## 1.31.2

- Added a clearly labeled **Back to home** button on the completed workout screen and show the running app version at the bottom of the page.
- The headless browser suite verified the footer version, the return to workout setup, and preservation of the completed workout. Physical device checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.31.1

- Confirm a completed workout is saved only after the browser accepts the write. Keep the results visible and offer a retry and a workout backup if saving fails.
- Keep entered results when ending a workout, and rebuild the completed summary from the saved performance log when needed.
- Verified finisher results after refresh, simulated storage failure, backup download, and save retry in the headless browser. The suite passed on rerun after an intermittent backup import timeout. Physical device checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.31.0

- When an at-home workout reaches its time goal, choose a finisher, add 5 to 30 minutes in five-minute steps, or finish the workout.
- The optional home finisher aims for a harder available movement variation, cues explosiveness, and gives 10 fewer seconds than its usual set.
- The headless browser suite passed, including time goal timing, extensions, saving the last set, and the finisher. Physical device checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.30.0

- Timed movements performed one side at a time now get one-third more time, up to 1:20 total. A three-second countdown ends with a cue to switch sides halfway through.
- The headless browser suite passed, including the 1:20 cap, the midpoint countdown, and the leg and arm switch cues. Physical device checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.29.0

- Added a 4:30 group PT warm-up with timed movement cues, an arm circle direction switch, and separate wrist and ankle roll intervals.
- Added a button to open the first movement or weight room workout as soon as the group finishes warming up.
- The headless browser suite passed, including the full cue sequence, reload, early handoff, and home and weight room flows. Physical device checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.28.0

- Added a per-movement option in the Movement Bank to exclude a movement from automatic personal rotations while keeping it available for manual selection.
- Saved rotation exclusions locally and included them in user-initiated backups.
- Verification: browser suite passed, including rotation selection and backup checks. Native QR image decoding was skipped by the test browser. Physical checks on iOS Safari, Android Chrome and desktop remain pending.

## 1.27.0

- Added a selectable 5- or 10-minute at-home warm-up before the timed workout. The selected workout duration starts after warm-up.
- Clarified the at-home no-running flow as rest followed by the next exercise.
- Verification: browser suite passed on the final rerun. One earlier run failed the partner injury persistence assertion; the immediate rerun passed. Native QR image decoding was skipped by the test browser. Physical checks on iOS Safari, Android Chrome and desktop remain on the manual checklist.

## 1.26.0

- Added strict validation for backups and partner transfers, including record shapes, units, exercise IDs, dates and settings. Escaped displayed records and guarded CSV cells against formula interpretation.
- Added cumulative format 3 backups for completed workouts, recorded performance, PFRA results, measurements, goals, difficulty settings, running adjustments, nutrition preferences and the calendar. Kept valid format 1 and 2 backups readable, with a merge preview, deduplication and protection for newer local records.
- Kept existing storage keys and added a migration for older local workout history and home exercises. Added visible storage failure and stale tab messages.
- Kept partner profiles and outgoing results in memory. Added safe reconnection after reload, profile cleanup and an explicit way to clear pending partner results.
- Moved automatic update checks to `version.json`, omitted credentials and referrers, and delayed refresh during active workouts or pending partner transfers.
- Fixed weight room resume, home optional running, quiet movement selection, outdoor route selection at RB and injury restricted transitions. Added a GitHub Pages entry point, a browser suite and a manual device checklist.

## 1.25.0

- Baseline Move Mix release imported into this repository.
