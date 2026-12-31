# Move Mix

Move Mix helps AFROTC cadets plan detachment PT and at-home workouts, record performance, and track PFRA results. It includes RB and SFH sessions, weight room circuits, partner workouts, exercise substitutions, a PFRA lap calculator, and nutrition and hydration estimates. PFRA scores are entered from official results.

## Run and deploy

Open `index.html` to launch the app or serve the repository with `python -m http.server 8000` and visit `http://localhost:8000/`. The app itself is a self-contained HTML file. Local files can run without a network connection, but their browser storage and file picker behavior vary. Use the same hosted address and browser profile for reliable access to existing saved data.

For GitHub Pages, publish the repository root from the approved release branch and keep `index.html`, `move-mix-v1.25.html`, and `version.json` together. The root opens the existing `move-mix-v1.25.html` URL. That filename remains stable for bookmarks and existing update checks. The current app version is **2.0.39**. Keep the same Pages origin. If the domain or protocol changes, export on the old origin and restore on the new one. Publish the HTML and version manifest together from one approved revision.

## Privacy and local storage

- The browser stores workouts, PFRA results, measurements, and preferences in `localStorage`. The current key is `moveMixCadetPT_v4`. The app can read the older `v3` and `v2` keys and leaves those originals in place during migration. The browser profile and origin determine who can access local data. Use a separate browser profile on a shared device.
- The hosted app checks for updates by fetching a fixed `version.json` on its own origin. The request has no credentials, referrer, query string, or data payload. The app uses no analytics or database. PT attendance Forms prefill is enabled by default and can be turned off in Preferences. Feedback stays in local drafts until the user chooses **Continue to Microsoft Forms**; that action opens a prefilled URL containing only the saved name, local date, running app version, and feedback description. Microsoft Forms receives those values in the page request. Neither attendance nor feedback is submitted automatically, and Move Mix cannot confirm submission. A content security policy limits script execution to the bundled script and limits connections to the hosting origin.
- Buddy names, classifications, daily assessment scores and reviewed attendance stay on the host device unless a cadet explicitly opens a prefilled Microsoft Form. Opening that link sends the seven attendance values to Microsoft in the page request; submission is a separate action. Move Mix does not log the URL. A received partner restriction profile stays in memory until completion, disconnect, reset, or page close. A paused partner workout needs the profile again after a reload before it can resume. The stored marker identifies an active partner workout and contains no partner details. Outgoing partner results stay in memory until cleared, another workout starts, or the page closes. Recipients can explicitly merge a results transfer into their own performance history.
- Partner QR codes and transfer files are readable by anyone who has them. Only share them with the intended person. Move Mix does not upload exports, but a folder or sharing app that syncs externally can upload copies. Choose a local folder when you want files to stay on the device.

## Running and cooldown

Save a weekly mileage goal in **Settings**. Enter your actual distance and time when finishing a run to add it to the local Monday–Sunday total in **My Progress**. **Run** mode offers easy, recovery, long, and tempo plans with estimated paces based on your PFRA 2-mile result and goal. When at least three timed runs of the same plan type and a similar distance were recorded in the previous 14 days, their median pace gently adjusts the estimate. The adjustment is capped at five percent, and run types remain separate. Choose movement minutes to start a timed block after the run. For at-home and run workouts, the summary recommends cooldown stretches starting with the muscles used most. Tap **Timer** beside a stretch to choose a hold time and start its ring.

After saving a new profile, Move Mix opens a ten-step visual guide to workout modes, setup, the active session, and each home tool. Use Next and Back to move through it, skip it, or reopen it from **Settings → User guide**. **What's New** opens once for each app version and remains available with the recent update history in Settings. **Home page widgets** controls which tool tiles appear and their order; settings are saved on this device. The **Exercise Library** tile opens a filterable overview of movements across all modes and locations, including exercises that are unavailable for the current workout. During an active workout, Move Mix requests a screen wake lock where supported and releases it on pause or when returning home. Device and browser support varies.

Timed movement blocks reserve a final finisher. A new movement needs at least half its normal set time remaining. Once started, the set gets its full timer. One-sided sets include a four-second countdown to switch sides. The final three seconds on each ring cue sound and vibration where available. Check the clock for your best reps and weight, or fewest drops for hold exercises. Count one drop each time you come down to rest, with zero as the goal for a full set. The scheduled switch between sides is part of the timer.

Dedicated runs start with a five-minute warm-up. Walk for one minute and jog easily for one minute. Then do 30 seconds each of high knees, jumping jacks, heel kicks, and leg swings, switching legs after 15 seconds. Use the last minute to build toward the planned pace. Tap **Warm-up done → Start run** when you’re ready.

The app uses gentle holds of 20 to 30 seconds for its cooldown suggestions. [American Heart Association warm-up and cooldown guidance](https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down)

Move Mix writes its own exercise instructions and generates its own workout sequences. Its training engine uses general guidance from ACSM, NSCA, ACE, HPRC/CHAMP, and peer-reviewed research. HPRC’s military human-performance material informs functional movement coverage, group PT quality, and fatigue and injury-risk cautions. See the source-to-design notes and bundled QR-code license in [CONTENT_AND_LICENSES.md](CONTENT_AND_LICENSES.md).

After PT, tap **Start cooldown** from the workout summary. The group timer cues five minutes of mobility followed by five minutes of full-body stretching. The mobility block is an independently ordered Move Mix sequence.

## Records and medallions

The **Winter 2027 Fitness Challenge** is featured on the home screen. Open the **See PT attendance** tool tile to review locally saved reports and drafts. Dated benchmark entries and reflections stay on this device. Cardio, PFRA, social photos, repetition days, Murph proof, book reading, and cooking each have dedicated records; completed Move Mix workouts are recorded automatically. The packet composer copies formatted entries and downloads a local HTML file with saved selfies and Murph screenshots embedded. Move Mix does not upload challenge evidence. Text tracker entries are included in format 4 backups; picture files and packet-draft fields are excluded. The listed submission deadline is EOD January 12, 2027.

Open **Records** from the main screen or the workout summary. Personal bests show PFRA results, exercise records, and your running records. Enter the optional minutes and seconds with your actual run distance to track your fastest time for that distance. The 25 medallions are calculated from local records, so existing history and restored backups count.

## Training calendar and workout balance

Open **Preferences** from the home tools to set your age, weekly mileage goal, workout group, and recurring home muscle focuses and run types for each weekday. When a scheduled day arrives, the home screen offers to continue with the planned workout or change today’s choice. Home workout setup offers five plans: balanced full-body, strength, muscular endurance, cardio, and mobility and recovery. Plan selection limits the movement pool to exercises that fit that plan. “Never again” excludes a movement from future home plans on this device. Balanced home workouts use local exercise history from the last seven days to favor muscles that have had less recent work. The recurring plan and workout history remain in this browser and are included in JSON backups.

Open **My Progress** and tap a date in the training calendar to see completed workouts or add a goal. Edit, check off, or remove goals from the selected date. Calendar goals are included in JSON backups.

The workout balance charts show cardio versus strength and strength by main muscle group. Choose the last 7 days, last 30 days, or all time. The charts count completed cardio intervals and exercise blocks, using available logs for older workouts.

## Back up and restore

Open **My Progress → Backup & restore** and export a JSON backup. It includes completed workout history, performance, PFRA results, measurements, goals, difficulty and duration settings, running adjustments, nutrition preferences, configured workout settings, and the completed workout calendar. It excludes injury restrictions, unfinished workouts, temporary partner profiles, pending partner results, and the pulse reading for the current session. CSV is a readable export for spreadsheet use.

Select the JSON file to preview the merge. Move Mix adds missing records and updates matching IDs only when the imported record has a newer revision. Existing preferences take precedence, and backups fill gaps. Repeat imports do not add the same records again. Format 4 adds the host’s daily assessments and Winter Challenge progress. Formats 1 through 3 remain readable. Cadet names, buddy data, attendance drafts, pending reports and feedback stay outside the backup. Restore preserves existing same-day scores and manual counts and merges challenge sessions by ID. Importing settings that would change an active workout requires ending that workout first.

**Hard reset**, inside **My Progress**, deletes Move Mix’s saved records and preferences from this browser and origin. Export a backup first. Previously downloaded files remain available.

## Workout controls

Use **Pause workout** to keep the current timers and your entered results. On the home screen, choose **Continue paused workout** to pick up where you left off or **Start a new workout** to discard the paused session and set up another one. A partner profile still needs to be reimported after a reload.

**End workout** saves the current session and returns home. **View last workout** reopens the summary. **Reset workout** at the top discards the current session and returns home. Saved history and preferences stay available.

## Known limitations

- Browser storage can be cleared, evicted, or unavailable. Keep a backup and use one tab for a workout. If another tab has saved changes, the older tab protects the newer saved data and lets you export its in-memory progress before reloading.
- Import rejects invalid or unsupported data before writing any changes. Some invalid values accepted by older releases cannot be restored. Legacy workout entries that lacked dates remain undated in backup data. Backup files and transfers have a 5 MB input limit.
- QR image scanning depends on the device and browser providing `BarcodeDetector`. Use the JSON transfer file when the image picker, camera capture, or decoder is unavailable. Large results sets may exceed QR capacity and still work as a transfer file.
- Save dialogs, download locations, and camera access differ across browsers. Nutrition, pace, and heart rate results are estimates. Injury filtering applies the restrictions supplied by both partners and does not determine whether someone is cleared to exercise.

## Functional testing

Run `python tests/run_browser.py` with a Chromium browser installed. Use `--browser` to supply its executable if needed. The runner starts a dedicated local server, uses an isolated browser profile, simulates a newer manifest, and checks the requests received by the server. It uses synthetic fitness data. You can also open `/tests/browser.html` on a fresh localhost port for an interactive run. The newer manifest test requires the runner.

After editing the inline script, calculate its CSP hash from the exact text between `<script>` and `</script>` and replace the `sha256-…` value in the HTML. Preserve the script's leading and trailing newlines. For example:

```python
from base64 import b64encode
from hashlib import sha256
from pathlib import Path

html = Path('move-mix-v1.25.html').read_text(encoding='utf-8')
script = html.split('<script>', 1)[1].split('</script>', 1)[0]
print('sha256-' + b64encode(sha256(script.encode()).digest()).decode())
```

Run the [physical device checklist](tests/MANUAL.md) before publishing and record the device, OS, browser, outcome, and any skipped checks.

## Organized PT field guide

On first launch, save your first and last name and confirm BC or BCL. Edit either in **Preferences**. Choose PT, then select Individual, Buddy pair, or Two buddy pairs. Each pair uses one active phone. Enter the buddy’s name and classification with their agreement. Both classifications retain their earlier timing and difficulty settings. Import a partner profile when partner restrictions should participate in exercise filtering.

Confirm SFH, RB, or the existing weight-room circuit. At SFH, choose the PFO-assigned start at Annex North, Annex South, Pull Up Bars, or Basketball Court. At RB, choose the assigned basketball-court lane. In **Record today’s scores**, enter each cadet’s one-minute HRPU and sit-ups and save. Blank means unmeasured. After the group warm-up, follow the station displayed above the workout. The run screen identifies the regroup point. **Change station / exercise number** rejoins the current rotation, including after a late arrival. It skips the unfinished activity. **Make next exercise the finisher** queues the normal finisher. **End workout** saves an early end.

At the summary, **Submit Attendance** opens review. One person confirms both cadets’ names, scores, and completed activities. Review the buddy’s checked activities and completion status together. Movement and transition times are elapsed app timer values. Buddy times initially reflect the pair’s phone. Adjust individual activity times during review or leave them blank if unmeasured. **Save both reports for submission** records both in one local save. Each record has its own ID and shares the pair’s session ID. Inspect the saved reporting data to test its structure. Outstanding drafts are accessible from home and all reports from **Preferences → Attendance records**. Keep the phone’s browser data until the reporting mechanism is available. The Excel service has received nothing at this stage.

At the summary, generate the partner results QR or JSON file for the buddy to import on their phone. Do this before closing the app or starting another session. This transfer carries separately logged exercise results. The host retains the pair’s attendance. In **Preferences → Feedback and bug reports**, enter a required description. Drafts and multiple reports stay on this device. **Continue to Microsoft Forms** opens the prefilled form with the saved name, local date, running app version and description; category and section remain local. Submit in Microsoft Forms. Move Mix cannot confirm receipt.

## Maintaining the PT release

| Change | Where to work | Check before releasing |
| --- | --- | --- |
| Exercise or variation | In the app HTML, edit the stable movement ID in `progressions` / `movementBank`, plus `movementInstructions`, `movementMuscles`, gear and injury rules as applicable. Preserve historical IDs. | Check all difficulty levels, injury filters, substitutions, timer behavior and the movement bank. |
| Station or rotation | Edit the ordered `ptStations.SFH` or `ptStations.RB` array. SFH assignment choices are Annex North, Annex South, Pull Up Bars, and Basketball Court; RB choices are basketball-court lanes. Keep the existing station IDs stable for saved sessions. SFH uses Court and Pull Up Bars, which switch halfway, plus fixed Annex North and Annex South assignments; the Annex IDs remain `annex` and `core`. Movement eligibility is filtered by the assigned area. | Use the same saved starting area for cadets in one group and verify identical station timing across profiles. Confirm the later group-to-area mapping with the organizer. Check floor space, bar capacity, running route, track access and regroup signs. |
| Runs and intensity | Edit `availableRuns` and `assignRun` for routes, `durationFor`, `levelFor` and `transitionDuration` for dose. The weight room has its own `weightWods`. | Compare two clean profiles and two start offsets. Test Home and an in-progress older session. |
| Reporting | Attendance review and feedback have separate queue functions. Feedback drafts and pending reports remain local; the approved Microsoft Forms handoff sends only four explicitly mapped values after the user selects Continue. | Do not treat a form launch as a receipt. Any future automatic delivery requires an approved receipt contract. Keep credentials on the approved server, never send the entire browser store, and test retries and partial acceptance before enabling background delivery. |
| Winter Challenge | `winterChallenge` defines the dated objectives; `state.winter.tracker` stores cardio days, previous/new PFRA attempts, social photo references, repetition days, Murph proof, book reflection, and cooking records. Completed active workouts append their start timestamps to `winter.sessions`. Image blobs live in same-origin IndexedDB and are omitted from JSON backups. | Check date uniqueness for cardio and repetition benchmarks, PFRA improvement rules, local photo storage/download, backup merge, automatic workout logging, and January 12, 2027 expiration behavior. |

### Hosting, recovery and administrative access

The repository maintainer needs write access and the configured local Git credentials. A Pages administrator needs access to the repository’s Pages publishing settings. Cadets need only a supported browser. Excel administration and credentials are separate from Pages access. For release, follow the approval and remote verification procedure in AGENTS.md. Deploy the HTML, entry point and manifest as one revision on the existing Pages origin.

If a user sees old screens, confirm the app version in the footer and complete or pause work before refreshing. A paused session still blocks in-app updates. If a save fails, keep the tab open and follow the storage status message. A second tab can own a newer revision. Back up before deleting browser data. A pending attendance report indicates local storage only. A missing eligible movement requires a PFO-approved alternative station or an early end. Reimport a temporary partner profile after a reload if the app requests it.

For a rollback, retain the affected device data and export a backup first. Prepare a reviewed Git revert on a branch using the last approved stable revision and test it on a copy of the newer store. An older release can reject a newer schema and protect it from writes. A fix-forward build that reads schema 13 may be needed to restore operation. Never clear a cadet's store to make an older release start. Publish the tested recovery through the normal approval process.


## Workout engine update · 2.0.11

Home workouts now use a structured, saved plan with an objective, compatible training method, experience level, equipment mode, sets, repetitions or work time, recovery and variation cues. Equipment-free selection excludes all equipment-required movements; equipment plans only use gear explicitly selected in Settings. Beginner plans filter advanced exercises. Move Mix Classic remains available.

The shared exercise database and Movement Bank include movement patterns, primary and secondary muscle groups, equipment, difficulty, space, impact, fatigue and PFRA tags, with searchable filters and instructions. Progression prompts use only at least three directly recorded results for the same exercise and metric. They do not infer success from session completion.

SFH now exposes Court, Pull-up bars, Annex North and Annex South. Court and bars exchange at the midpoint; Annex North and South remain assigned. Exercises requiring a pull-up bar only appear when the current station is at the bars. Group-to-section mapping remains a local organizer decision and is not encoded in this version. PT station choices use a stable per-day exercise sequence and fixed movement interval timing.

This update adds a backward-compatible schema 14 state field for Home planning settings and the saved plan. Existing v4 storage and older v3/v2 migration inputs remain in place. Existing records, local storage keys and the standalone Run mode are preserved.
