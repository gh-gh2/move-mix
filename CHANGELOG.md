## 2.0.39 · Development candidate

- Integrated feedback drafts with the requested Microsoft Forms endpoint. The form URL contains only the saved name, browser-local YYYY-MM-DD date, running app version, and feedback description; the date value is JSON-quoted before URL encoding.
- Save feedback drafts locally while typing, retain multiple reports, require a nonempty description, and state clearly that Move Mix cannot verify Forms submission.
- Verification: `python3 tests/run_browser.py` passed all 66 browser scenarios; 177 same-origin manifest requests carried no query data, cookies, or referrers. Coverage includes required-description validation, spaces, apostrophes, hyphens, multiline and special-character feedback, local draft recovery, actual running version, and multiple reports. The form host was inaccessible to the web inspection tool, so actual rendering inside Microsoft Forms could not be independently observed.

## 2.0.38 · Development candidate

- Added movement-specific instructions for Crazy 7s, scapular push-ups, hanging knee and leg raises, negative pull-ups, Copenhagen planks, Pallof presses, resistance-band exercises, and mobility drills.
- Added explicit counting guidance that distinguishes timed holds and timed movement from repetition work, plus side-switch cues for unilateral and alternating movements.
- Preserved workout generation and saved-data keys.
- Verification: `python3 tests/run_browser.py` passed all 65 browser scenarios; 176 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.
- The full inventory and per-movement status are in `EXERCISE_AUDIT.md`. Shared/generated instructions remain for entries listed there; those are still outstanding before the requested comprehensive rewrite is complete.

## 2.0.37 · Development candidate

- Clarified Assisted Single-Leg Squats with an explicit switch after half the assigned repetitions or time.
- Rewrote Cossack Squat instructions to describe the wide stance and alternating bent-knee sides.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 64 browser scenarios; 175 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.36 · Development candidate

- Clarified Alternating Superman instructions with the opposite arm and leg pairings, the order to switch sides, and a small-range form cue.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 63 browser scenarios; 173 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.35 · Development candidate

- Set the standard rest between regular Home movements to 15 seconds. Strength, mobility, EMOM, and explosive rest timings keep their objective-specific values.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 62 browser scenarios; 172 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.34 · Development candidate

- Made the footer version a manual update check that bypasses the automatic check cooldown and reports whether an update is available or the app is current.
- Kept checks same-origin and added browser coverage for a manual check immediately after an automatic check.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 61 browser scenarios; 171 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.33 · Development candidate

- Shortened the What's New dialog to the newest release and the two releases immediately before it.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 61 browser scenarios; 170 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.32 · Development candidate

- Winter Challenge now opens with only the benchmark titles visible; choosing a title expands its progress, instructions, and edit controls.
- Re-rendering after edits keeps the edited benchmark open while preserving all locally saved challenge data.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 61 browser scenarios; 170 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.31 · Development candidate

- Active workout screens now hide the app title and controls, home introduction, featured challenge, and home menu so the workout stays in focus.
- Pausing returns to the full home screen with the existing Continue paused workout control.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 61 browser scenarios; 170 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.30 · Development candidate

- Added a device-local Shorter / Standard / Longer rest preference that changes movement rest intervals by about 25 percent.
- Added an in-workout Shorten rest button that cuts the current movement rest by five seconds and saves Shorter for future rest intervals.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 61 browser scenarios; 170 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.29 · Development candidate

- Home equipment choices appear only when At home mode uses “Workout using selected equipment”; users must select at least one item before starting.
- Missing equipment now gets a clear prompt, and empty Home movement pools describe equipment, space, and injury filters instead of blaming injury selection alone.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 60 browser scenarios; 168 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.28 · Development candidate

- SFH Court and Pull-up Bars groups now complete two movement blocks before each two-lap run, then repeat that cadence. Their runs still have no focus lap or focus meeting, and the 6:32 a.m. location exchange remains in place.
- Saved the movement count with the active session so pause and reload preserve the cadence.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 59 browser scenarios; 167 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.27 · Development candidate

- Added **Recovery / PFRA prep** to PT mode as a separate 25–30 minute workout. It uses a 30-minute cap including PT warm-up and about 26 minutes of planned activity: three gentle mobility rounds, an easy 60-second jog, two controlled 10-second strides with walking recovery, and a few light push-up and sit-up rehearsals.
- The recovery format skips station assignment and the beginning-of-PT effort assessment, keeps PT attendance reporting, uses bodyweight movements, and applies injury filters.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 59 browser scenarios; 165 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.26 · Development candidate

- Added one easy 60-second jog and two smooth 10-second strides with walking recovery to the two-days-before-PFRA tune-up. The stride instructions keep effort controlled and say to skip them if the user has pain or heavy legs.
- Preserved the mobility-first order, small push-up and sit-up rehearsals, and device-local injury and Never again filters.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 58 browser scenarios; 162 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.25 · Development candidate

- Added a dedicated Home PFRA tune-up for two days before a test: gentle shoulder, hip, and ankle mobility, a few easy push-up and sit-up rehearsals, and a brief relaxed march. It uses no equipment or running, and the instructions tell users to finish fresh.
- The plan respects injury, equipment, and Home Never again filters; other workout plans and saved data remain intact.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 58 browser scenarios; 160 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site checks remain pending.

## 2.0.24 · Development candidate

- SFH Court and Pull-up Bars groups now exchange locations at 6:32 a.m. local time instead of at the workout midpoint. Sessions begun after 6:32 stay with their assigned location; Annex assignments are unchanged.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 58 browser scenarios; 158 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site PT checks remain pending.

## 2.0.23 · Development candidate

- Changed the scheduled PT finisher start to 6:48 a.m. and retained the 7:00 a.m. cutoff and manual queue control.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 58 browser scenarios; 157 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site PT checks remain pending.

## 2.0.22 · Development candidate

- Added an Exercise Library home tool that opens a read-only, filterable overview of all movements across modes, locations, and equipment. The existing in-workout Movement Bank remains limited to movements eligible for that workout.
- Added the new tile to existing saved home layouts while retaining the other saved tile order and settings.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 57 browser scenarios; 153 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site PT checks remain pending.

## 2.0.21 · Development candidate

- Shortened the Home training method picker to Automatic / Recommended, Classic sets, Circuit training, Tempo training, Isometric training, EMOM, AMRAP, Interval training, Ladder training, and Move Mix Classic.
- Retired overlapping or less common choices from setup and map old saved preferences to a retained method. Existing active plans retain their original method behavior.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 57 browser scenarios; 153 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site PT checks remain pending.

## 2.0.20 · Development candidate

- SFH Court and Pull-up Bar PT assignments now use two-lap runs without focus laps or focus group meetings. Annex assignments retain their four-lap focus runs.
- Added a working Skip warm-up control to Home, PT, and dedicated Run warm-ups.
- Reduced Home workout plans to balanced full-body, strength, muscular endurance, cardio, and mobility and recovery. Plan movement pools now stay within the selected objective, and old saved objectives map to a supported plan.
- Added a device-local Never again control for excluding a movement from future Home plans. It is separate from PT rotation exclusions.
- Added clearer setup, movement, form, and scaling instructions for the newer exercise library.
- Updated the app version and CSP hash. Verification: `python3 tests/run_browser.py` passed all 56 browser scenarios; 157 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site PT checks remain pending.

# Changelog

## 2.0.19 · Development candidate

- Enabled Microsoft Forms attendance prefill by default for users without a saved choice. A saved opt-out is retained, and cadets can turn it off in Preferences; opening the form still leaves attendance pending until submission is confirmed externally.
- Verification: `python3 tests/run_browser.py` passed. Physical iOS Safari, Android Chrome, and on-site PT checks remain pending.

## 2.0.18 · Development candidate

- Added an opt-in Microsoft Forms attendance handoff. One reviewed submission covers a workout pair; individual reports leave buddy fields blank.
- Attendance review now uses the session date captured in America/Denver, saved profile names, and assessment score snapshots. Zero reps and missing scores remain distinct.
- Added a local manual reporting fallback and kept reports pending after opening Forms because the app cannot verify submission. Prefill is off by default and no form URL is logged or automatically submitted.
- Added browser coverage for all seven field mappings, quoted date formatting, special characters, paired and individual forms, zero and missing scores, persistence after refresh, and no false receipt status.
- Verification: `python3 tests/run_browser.py` passed. Mobile browser and on-site checks remain pending.

## 2.0.17

- Removed the arrow overlays from the screenshot-based User guide while retaining all ten screenshots and the Back, Next, Skip, and Finish navigation.
- Updated the app version, update overview, and same-origin version manifest.
- Verification: `python3 tests/run_browser.py` passed all 55 browser scenarios; 152 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site PT checks remain pending.

## 2.0.16

- Replaced the brief text-only quick guide with a ten-step walkthrough using screenshots captured from Move Mix 2.0.16. Arrows point to workout modes, setup controls, the active session, and all six home tools.
- Added progress, Back, Next, Skip, and Finish controls. The guide can be reopened from Settings, and new profile setup continues to the update overview after the guide closes.
- Added browser coverage for loading all ten local screenshots, guide navigation, skipping, reopening from Settings, and same-origin asset privacy. Fixed Chrome process-group cleanup in the browser runner.
- Preserved the existing storage keys, saved guide completion behavior, and stable app URL.
- Verification: `python3 tests/run_browser.py` passed all 55 browser scenarios; 152 same-origin manifest requests carried no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and on-site PT checks remain pending.

## 2.0.15

- Increased the final three-second ping volume and vibration duration, with a rising tone across the countdown.
- Added a Screen Wake Lock request while the active workout screen is visible. The app releases the lock when a workout is paused or the user returns home, and retries after the page becomes visible again. Unsupported or denied requests fall back to the device's normal screen timeout.
- Added browser coverage for longer vibration pulses and wake lock acquire/release behavior.
- Verification: `python3 tests/run_browser.py` passed all 55 browser scenarios. The runner confirmed 152 same-origin manifest requests had no query data, cookies, or referrers. iOS Safari, Android Chrome, and on-site PT checks remain pending.

## 2.0.14 · Development candidate

- Fixed Winter Fitness Challenge Move Mix-use tracking when a workout is ended during an active movement. Meaningful elapsed movement now counts even if the regular movement-feedback step was not reached; an immediately ended session remains uncredited.
- Added deterministic browser coverage for both the active-movement completion and no-activity cases, plus the displayed 1 / 5 counter.
- Preserved the challenge session storage format and all existing challenge progress.
- Verification: `python3 tests/run_browser.py` passed all 53 browser scenarios. The runner confirmed 150 same-origin manifest requests had no query data, cookies, or referrers. Physical iOS Safari, Android Chrome, and organizer floor checks remain pending.

## 2.0.13 · Development candidate

- Expanded the documented training-engine foundation to include ACSM, NSCA, ACE, HPRC/CHAMP military human-performance material, and peer-reviewed exercise science.
- Mapped source themes to Move Mix design choices, including functional movement coverage, movement quality in group PT, individual progression, recovery, and conservative explosive-work programming.
- Clarified that references inform original Move Mix heuristics and do not validate a specific Move Mix prescription or imply endorsement.
- Verification: `python3 tests/run_browser.py` passed all 52 browser scenarios. Physical-device and organizer floor checks remain pending.

## 2.0.12 · Development candidate

- Replaced the third-party routine reference in PT cooldown with an independently ordered Move Mix mobility sequence.
- Added `CONTENT_AND_LICENSES.md` to document original workout content, exercise-science references, and the bundled QR-code generator’s MIT license.
- Added a browser check that app UI does not expose third-party commercial program names.
- Verification: `python3 tests/run_browser.py` passed all 52 browser scenarios. Physical-device and organizer floor checks remain pending.

## 2.0.11 · Development candidate

- Added structured Home plans with training objectives, compatible methods, experience-aware exercise selection, sets and doses, rest, variations, recovery handling and optional run intervals. Move Mix Classic remains available.
- Added 186 candidate exercise definitions and expanded Movement Bank filters, instructions and alternatives while preserving stable exercise IDs. Equipment-free plans exclude equipment-dependent exercises; equipment plans require selected gear.
- Added progression prompts based on at least three directly recorded results for the same exercise and metric.
- Updated SFH to Court, Pull-up bars, Annex North and Annex South while preserving station IDs. Court and bars switch halfway; bar-dependent exercises are available only at the bars.
- Kept Home planning settings in schema 14 and preserved existing storage keys and Run mode.
- Verification: `python3 tests/run_browser.py` passed all 51 browser scenarios. Physical-device and organizer floor checks remain pending.

## 2.0.10 — local review candidate

- Added per-run-plan adaptive pace estimates. Three timed, similar-distance runs of the same type in the previous 14 days are required; the median-based change is capped at five percent.
- Removed weight inputs from bodyweight-only movement and circuit records while preserving historical weight values.
- Added saved home tile visibility and ordering controls, a post-profile quick guide with a Settings shortcut, and a once-per-version What's New overview with recent update history.
- Corrected Winter Fitness Challenge headings, deadline countdown, expiration checks, and packet labels to January 12, 2027. Existing challenge sessions and records remain in place.
- Updated the local app version and browser coverage for adaptation thresholds, widget persistence, onboarding, update overview, bodyweight logs, and challenge date behavior.

## 2.0.9 — local review candidate

- Removed the separate large PT attendance card from the home screen. The equal-sized See PT attendance tool tile remains the entry point to saved reports.
- Browser checks confirm the duplicate card is absent and the attendance tile still opens local reports.

## 2.0.8 — local review candidate

- Moved See PT attendance into the home tools grid and matched its fixed tile size to My Progress, Records, and the other tools.
- Browser functional checks compare every tool tile at phone and desktop widths and confirm the attendance tile opens reports.

## 2.0.7 — local review candidate

- Updated the home challenge summary to derive completion from dated tracker records and automatically recorded workouts.
- Browser functional checks cover progress summary synchronization. Physical-device checks remain pending.

## 2.0.6 — local review candidate

- Replaced Winter Challenge count fields with dated cardio, PFRA, social photo, hand-release push-up, sit-up, Murph, book, and cooking records. Completed Move Mix workout dates are tracked automatically.
- Social selfies and Murph screenshots are saved in local IndexedDB and embedded in downloaded packets. Text tracker entries are included in explicit format 4 backups; picture files and packet-draft fields are excluded.
- Browser tests cover dated entries, local image storage and packet embedding, automatic workout dates, and backup behavior. Physical-device checks remain pending.

## 2.0.5 — local review candidate

- Matched the PT Attendance home module’s heading, spacing, and minimum card height to the Winter Challenge module.
- Browser functional checks compare both module dimensions at phone width. Physical-device checks remain pending.

## 2.0.4 — local review candidate

- Added a local Winter Challenge submission composer with fields for each benchmark, locally saved written answers, copy-ready form text, selfie and Murph screenshot selection, and a downloadable HTML packet with selected pictures embedded. No evidence is uploaded; packet answers and pictures are excluded from Move Mix backups.
- Browser functional coverage checks answer persistence, packet text generation, selected image embedding, and backup exclusion. Physical device and final form mapping remain pending.

## 2.0.3 — local review candidate

- Updated the SFH assigned starting locations to Annex North, Annex South, Pull Up Bars, and Basketball Court, and reordered the assignment menu to match. Kept the existing rotation IDs and order so an active saved workout keeps its station assignment. RB starts are labeled as basketball court lanes.
- Browser functional checks confirm the available location labels. Physical SFH/RB walk-through remains pending.

## 2.0.2 — local review candidate

- Added a PT attendance module to the home screen with a local report and draft count and a direct link to the existing attendance review list.
- Browser functional checks cover opening saved attendance from home. Physical iOS and Android layout checks remain pending.

## 2.0.1 — local review candidate

- Added a featured Winter 2026 Fitness Challenge module to the home screen with all nine benchmarks, targets, and evidence requirements. Challenge progress remains local; evidence packet delivery is not enabled. The stated January 12, 2026 deadline is displayed as passed.
- Browser functional checks cover opening the home module and saving benchmark progress. Physical iOS and Android layout checks remain pending.

## 2.0.0 — local review candidate

- Added a device-local cadet name and BC/BCL setup. Schema 13 preserves the previous storage keys, classifications’ training parameters, exercise durations, records and in-progress legacy workouts.
- Added assigned SFH and RB station cycles, facility-compatible exercise variations, deterministic running routes, regroup directions, mid-session corrections and a queued finisher. Home, dedicated Run and weight-room modes retain their existing generation paths.
- Added one-phone buddy attendance, including separate nullable daily scores, actual activity records, editable buddy activities and stable per-person report IDs linked to a shared session. Draft and pending records remain on the host device.
- Added local feedback review and Winter Challenge tracking with separate four-, six- and all-objective awards. The approved Excel services and challenge catalog are pending.
- Backup format 4 includes host daily scores and challenge progress. Formats 1–3 remain readable. Identifiable reports, buddy details and temporary transfers stay outside backups.
- All 44 real-time headless Chrome scenarios passed, including paired attendance retries, blocked-station recovery, outdoor regrouping, backup migration and challenge award thresholds. All 102 manifest checks omitted query data, cookies and referrers. Physical iOS/Android and live PFO facility checks remain pending.
- Added maintenance guides and an operational tabletop. The stable release remains 1.46.0 until approval.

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
