# Permanent Development Requirements

- Preserve existing functionality unless explicitly instructed otherwise.
- Preserve all locally saved user data across updates.
- Never transmit personal fitness data, PFRA results, injury information, or body measurements to external servers.
- Maintain compatibility with GitHub Pages, iOS, Android, and desktop browsers.
- Increment the application version with every update.
- Maintain a `CHANGELOG.md` documenting updates.
- Perform functional testing, not just syntax checks.
- Identify bugs, security concerns, and privacy risks during development and review.
- Commit and push updates to GitHub only after receiving the user's approval.

## Release workflow

Use the existing local Git repository and its configured Git authentication. Do not require a separate GitHub cloud integration.

After the user approves an update:

1. Run the functional tests. Record which checks ran and which still need a physical device.
2. Update `CHANGELOG.md` and the application version in the HTML metadata, `APP_VERSION`, and `version.json`. Keep the existing app URL and storage keys. After editing the inline script, regenerate its Content Security Policy hash as described in the README. Rerun relevant tests if these release edits affect runtime behavior.
3. Review the staged diff and commit only the approved changes.
4. From the local terminal, push with `git push origin main`. Never force-push or publish unapproved changes.
5. Verify that the push succeeded and that `git ls-remote origin refs/heads/main` reports the release commit.

## AI development guide for 2.0

The entry point `index.html` redirects to the stable app filename. The HTML contains the styles, all UI, the inline script including bundled QR generation, and the script hash. There is no build step. `version.json` powers the same-origin update check. Read the human maintenance and field guides in README.md and the release procedures above.

- **State and migrations.** `load` overlays saved data on `freshState`, validates settings, rehydrates movement IDs, and protects newer schemas. `save` checks for stale writers and storage errors. Retain the v4 key and older v3/v2 inputs. Schema 13 maps 100/AS100 to BC and 200/AS200 to BCL and rewrites duration prefixes before use. A legacy active session has no assigned start and continues through its original generator. Leave the old storage keys intact.
- **Generation.** `start` snapshots the assignment for a new PT session. `currentStation(round)` indexes the facility’s ordered array by (starting offset + zero-based round) modulo station count. `eligible` intersects the station allowlist with availability and injury filters. `adaptivePick` and current preferences choose a variation and dose. Both manual selection and substitutions pass through the eligible pool. A later empty station enters `stationHold`. Preserve the Home generator, scheduled plans, equipment filters, stand-alone Run mode and selected weight-room circuits.
- **Timing.** `showSession` dispatches the persisted stage. Warm-up, run, movement, switch, focus and transition timers use deadlines. Pause/resume shifts deadlines and the interval start. `finishTransition`, `renderRun` and the movement completion handler advance the rotation. The PT finisher becomes due at 6:48 a.m. through the existing 7:00 a.m. cutoff. Preserve the 4:30 group warm-up, two-minute focus meeting, ten-minute PT cooldown and home timing rules.
- **Attendance.** `dailyAssessments` maps local ISO days to nullable host scores. `buddyDraft` holds the current day's pair setup. `ptSession` snapshots IDs, names, classification, date, app version, scores and timed completed events. `completeWorkout` freezes one report per participant. The host ID is also the shared session ID. `reviewAttendance` records corrections and can exclude missed buddy activities. One save updates the pair. Reports survive reload in `attendanceReports`. Cadet-entered scores stay independent of PFRA, training difficulty and record medallions.
- **Feedback.** `feedbackDialog` limits fields to the report ID, optional name, time, version, section, category, description and local status. `queueFeedback` and `queueAttendance` are separate integration points. `persistPending` deduplicates local records and returns status through the dialog. Keep all external reporting disabled until explicitly approved. Any future retry needs stable IDs and confirmed receipts.
- **Challenge.** `winter.sessions` contains local completion IDs. `winter.manual` maps objective IDs to counts. `winterDialog` derives progress and challenge-only awards from configured objectives. A zero-length objective list cannot earn the all-objectives award. Ordinary End workout does not credit a challenge session. Keep challenge logic out of the general records system.
- **Backup and privacy.** `makeBackup`, `validateBackup`, and `importBackup` use explicit field lists. Format 4 adds host assessments and challenge progress. The workout-only rescue backup stays format 3. Never serialize the entire state into a backup, QR code, feedback or network request. Temporary partner restrictions and exercise results follow the pre-existing in-memory rules. Each device’s own reviewed pair attendance is intentionally retained separately.
- **Validation.** Run `python3 tests/run_browser.py`. It runs actual Chrome with a fresh profile and loopback origin. The test page posts only its synthetic pass/fail summary to its own test runner. Run the device and operational checks in tests/MANUAL.md before release. Keep the manifest simulation newer than the release. Regenerate the CSP hash after every inline script edit.

Pending external contracts include the workbook schemas, authorized delivery and receipt semantics, definitive station lanes and Winter Challenge dates and objectives. Treat X-Ray, Yankee, Zulu 1 and Zulu 2 as four PFO-led sections for testing. Each can exercise any starting offset with either classification. Keep section names off the cadet interface.
