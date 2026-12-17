# Changelog

## 1.46.0

- Updated hand-release push-up instructions to include extending the arms sideways until parallel with the ground before returning the hands beneath the shoulders and pressing up.

## 1.45.0

- The movement clock, weight room, workout summary, and Records use the variation name saved with each result when comparing personal bests.
- The Chromium suite passed, including separate inchworm records and improvement comparisons. Physical iOS and Android checks remain pending. Native QR decoding was skipped and the JSON fallback passed.

## 1.44.0

- No-run at-home workouts now use one timed interval as both rest and transition between movements. It shows the next movement's instructions and then starts it directly.
- Browser functional suite passed, including the single transition, next movement instructions, and automatic start coverage. Native QR image decoding was skipped; JSON fallback passed. iOS Safari, Android Chrome, and other physical-device checks remain pending.

## 1.43.0

- Changed one-sided arm and leg switches to a four-second countdown with a cue at 4, 3, 2, and 1 while keeping both active halves intact.
- Preserved three-second switch timing for workouts that were already in progress during the update.
- Browser functional suite passed, including switch timing, cues, and active-workout update coverage. Native QR image decoding was skipped; JSON fallback passed. iOS Safari, Android Chrome, and other physical-device checks remain pending.

## 1.42.0

- At-home warm-ups now follow the timed PT warm-up sequence. After the sequence, any remaining selected time is labeled “Warm up on your own” and stays in the warm-up before the workout begins.
- Added five- and ten-minute home warm-up coverage, including the self-directed remainder and reload behavior.
- The headless Chromium suite passed, including five- and ten-minute home warm-up phases and reload behavior. Native QR image decoding was skipped while its JSON fallback passed. Physical device checks remain pending.

## 1.41.0

- Moved age, weekly mileage goal, workout group, and the recurring weekly plan into a Preferences dialog opened from the home tools, alongside Progress and Records.
- Added modal keyboard and focus handling and coverage for opening, closing, and editing preferences.
- The headless Chromium suite passed, including Preferences dialog navigation and editing. Native QR image decoding was skipped while its JSON fallback passed. Physical device checks remain pending.

## 1.40.0

- Added a recurring weekly plan with a home muscle focus and run type for each weekday, including recovery runs. On scheduled days, the home screen offers to continue with the plan or change today’s choice.
- Balanced home workouts now use local exercise history from the previous seven days to favor muscles with less recent work.
- Added browser coverage for weekly plan persistence, daily prompts, backup export, and recent muscle balancing. The headless Chromium suite passed; native QR image decoding was skipped while its JSON fallback passed. Physical device checks remain pending.

## 1.39.0

- Added three seconds to switch sides during one-sided sets while keeping both active halves intact.
- Timed home and run movement blocks reserve a finisher and skip a new set when less than half its time remains. Sets that start can finish on their own timer.
- Show personal bests beside the movement ring and record the number of times dropped from a hold.
- Added selectable timers to recommended stretches and countdown sound and vibration where supported.
- Headless Chromium passed the switch timing, countdown event, timed finisher, personal best, and hold backup checks. Phone sound and vibration checks remain pending. The browser used the JSON fallback for QR transfers.

## 1.38.0

- Added a month calendar in My Progress. Select a date to review completed workouts and add, edit, check off, or remove training goals.
- Added workout balance charts for cardio versus strength and strength by muscle group, with 7-day, 30-day, and all-time views.
- Included calendar goals and newly recorded workout activity in local backups.
- The headless browser suite verified goal editing, completion and restore, workout totals without double-counting, and both layouts at 320 pixels. Physical phone checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.37.0

- Reset workout now discards the current workout and returns home. Moved the full browser data reset into My Progress.
- End workout saves entered results and returns home with a shortcut to the completed workout.
- Pause freezes workout timers and keeps entered results. Return later to continue the paused workout or set up a new one.
- The headless browser suite verified pause across reload, timer and input restoration, the saved return home, and the two reset behaviors. It also verified partner reconnection after correcting an assertion that confused exercise names containing “knee” with saved injury data. Physical phone checks remain pending, and the test browser used the JSON fallback for QR transfers.

## 1.36.1

- Added high knees, jumping jacks, heel kicks, and leg swings to the five-minute dedicated run warm-up.
- The headless browser verified every warm-up cue and the handoff into the planned run. The full suite passed on rerun after a partner transfer timed out on the first run. Physical phone checks remain pending.

## 1.36.0

- Added a five-minute warm-up before dedicated runs. It cues an easy walk, easy jog, and gradual buildup to the planned run pace.
- The headless browser suite verified the run warm-up timing, reload, and handoff into the saved run plan, along with the PT cooldown. Physical phone checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.35.0

- Added a timed group PT cooldown with five minutes of Myrtl-style mobility followed by five minutes of full-body stretching. Start it from the completed workout summary.
- The headless browser suite verified both five-minute phases, the side switch, reload, and return to the saved summary. Physical phone checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.34.1

- Put My Progress, Records, Running the PFRA, and Nutrition & Hydration in a compact home grid. Tap each name to open it.
- The headless browser suite verified the two-column phone layout, four-column wide layout, and all four dialogs. Physical device checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.34.0

- Added Records for PFRA bests, fastest logged runs by distance, longest run, best weekly mileage, and best exercise reps, time, and weight.
- Added optional run times and 25 medallions for workouts, mileage, consistency, exercise variety, and PFRA milestones. Existing local records count toward unlocks.
- The headless browser suite verified personal bests, all 25 thresholds, the workout award, refresh, and run time backup restore on the final run. The first run stopped before completing the suite. Physical device checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.33.0

- Choose a muscle focus for each at-home workout. The rotation prioritizes matching exercises and mixes in supporting work while respecting current equipment, restrictions, and exclusions.
- The headless browser suite verified the targeted rotation, reload, restriction fallback, and reset to Balanced for the next workout. Physical device checks remain pending. The test browser used the JSON fallback for QR transfers.

## 1.32.0

- Set a weekly mileage goal in Preferences. Actual miles entered during PT, home workouts, or a dedicated run count toward the Monday–Sunday total and are included in backups and CSV.
- Plan easy, long, or tempo runs with a distance and a pace estimate based on PFRA results and goals. Add an optional timed movement block after the run.
- See cooldown stretches after the workout, ordered by estimated muscle use, with more time suggested for the most used areas.
- The headless browser suite passed, including weekly totals, skipped runs, PFRA pace, the movement timer, cooldown order, and backup restore. Physical device checks remain pending. The test browser used the JSON fallback for QR transfers.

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
