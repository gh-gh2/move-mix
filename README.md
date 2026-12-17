# Move Mix

Move Mix helps AFROTC cadets plan detachment PT and at-home workouts, record performance, and track PFRA results. It includes RB and SFH sessions, weight room circuits, partner workouts, exercise substitutions, a PFRA lap calculator, and nutrition and hydration estimates. PFRA scores are entered from official results.

## Run and deploy

Open `index.html` to launch the app or serve the repository with `python -m http.server 8000` and visit `http://localhost:8000/`. The app itself is a self-contained HTML file. Local files can run without a network connection, but their browser storage and file picker behavior vary. Use the same hosted address and browser profile for reliable access to existing saved data.

For GitHub Pages, publish the repository root from the approved release branch and keep `index.html`, `move-mix-v1.25.html`, and `version.json` together. The root opens the existing `move-mix-v1.25.html` URL. That filename remains stable for bookmarks and existing update checks. The actual release version is **1.46.0**. Keep the same Pages origin. If the domain or protocol changes, export on the old origin and restore on the new one. Publish the HTML and version manifest together from one approved revision.

## Privacy and local storage

- The browser stores workouts, PFRA results, measurements, and preferences in `localStorage`. The current key is `moveMixCadetPT_v4`. The app can read the older `v3` and `v2` keys and leaves those originals in place during migration. The browser profile and origin determine who can access local data. Use a separate browser profile on a shared device.
- The hosted app checks for updates by fetching a fixed `version.json` on its own origin. The request has no credentials, referrer, query string, or data payload. The app uses no analytics, external services, or database. A content security policy limits script execution to the bundled script and limits connections to the hosting origin.
- A received partner profile stays in memory until completion, disconnect, reset, or page close. A paused partner workout needs the profile again after a reload before it can resume. The stored marker identifies an active partner workout and contains no partner details. Outgoing partner results stay in memory until cleared, another workout starts, or the page closes. Recipients can explicitly merge a results transfer into their own performance history.
- Partner QR codes and transfer files are readable by anyone who has them. Only share them with the intended person. Move Mix does not upload exports, but a folder or sharing app that syncs externally can upload copies. Choose a local folder when you want files to stay on the device.

## Running and cooldown

Save a weekly mileage goal in **Preferences**. Enter your actual distance when finishing a run to add it to the local Monday–Sunday total in **My Progress**. **Run** mode offers easy, recovery, long, and tempo plans with estimated paces based on your PFRA 2-mile result and goal. Choose movement minutes to start a timed block after the run. For at-home and run workouts, the summary recommends cooldown stretches starting with the muscles used most. Tap **Timer** beside a stretch to choose a hold time and start its ring.

Timed movement blocks reserve a final finisher. A new movement needs at least half its normal set time remaining. Once started, the set gets its full timer. One-sided sets include a four-second countdown to switch sides. The final three seconds on each ring cue sound and vibration where available. Check the clock for your best reps and weight, or fewest drops for hold exercises. Count one drop each time you come down to rest, with zero as the goal for a full set. The scheduled switch between sides is part of the timer.

Dedicated runs start with a five-minute warm-up. Walk for one minute and jog easily for one minute. Then do 30 seconds each of high knees, jumping jacks, heel kicks, and leg swings, switching legs after 15 seconds. Use the last minute to build toward the planned pace. Tap **Warm-up done → Start run** when you’re ready.

The app uses gentle holds of 20 to 30 seconds for its cooldown suggestions. [American Heart Association warm-up and cooldown guidance](https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down)

After PT, tap **Start cooldown** from the workout summary. The group timer cues five minutes of mobility followed by five minutes of full-body stretching. The mobility block adapts drills from [Jay Johnson’s Myrtl routine](https://www.runnerspace.com/video.php?video_id=8190).

## Records and medallions

Open **Records** from the main screen or the workout summary. Personal bests show PFRA results, exercise records, and your running records. Enter the optional minutes and seconds with your actual run distance to track your fastest time for that distance. The 25 medallions are calculated from local records, so existing history and restored backups count.

## Training calendar and workout balance

Open **Preferences** from the home tools to set your age, weekly mileage goal, workout group, and recurring home muscle focuses and run types for each weekday. When a scheduled day arrives, the home screen offers to continue with the planned workout or change today’s choice. Balanced home workouts use local exercise history from the last seven days to favor muscles that have had less recent work. The recurring plan and workout history remain in this browser and are included in JSON backups.

Open **My Progress** and tap a date in the training calendar to see completed workouts or add a goal. Edit, check off, or remove goals from the selected date. Calendar goals are included in JSON backups.

The workout balance charts show cardio versus strength and strength by main muscle group. Choose the last 7 days, last 30 days, or all time. The charts count completed cardio intervals and exercise blocks, using available logs for older workouts.

## Back up and restore

Open **My Progress → Backup & restore** and export a JSON backup. It includes completed workout history, performance, PFRA results, measurements, goals, difficulty and duration settings, running adjustments, nutrition preferences, configured workout settings, and the completed workout calendar. It excludes injury restrictions, unfinished workouts, temporary partner profiles, pending partner results, and the pulse reading for the current session. CSV is a readable export for spreadsheet use.

Select the JSON file to preview the merge. Move Mix adds missing records and updates matching IDs only when the imported record has a newer revision. Existing preferences take precedence, and backups fill gaps. Repeat imports do not add the same records again. Format 3 is the current backup format. Valid format 1 and 2 backups can also be imported. Importing settings that would change an active workout requires ending that workout first.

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
