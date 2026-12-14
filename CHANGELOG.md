# Changelog

## 1.26.0

- Added strict validation for backups and partner transfers, including record shapes, units, exercise IDs, dates and settings. Escaped displayed records and guarded CSV cells against formula interpretation.
- Added cumulative format 3 backups for completed workouts, recorded performance, PFRA results, measurements, goals, difficulty settings, running adjustments, nutrition preferences and the calendar. Kept valid format 1 and 2 backups readable, with a merge preview, deduplication and protection for newer local records.
- Kept existing storage keys and added a migration for older local workout history and home exercises. Added visible storage failure and stale tab messages.
- Kept partner profiles and outgoing results in memory. Added safe reconnection after reload, profile cleanup and an explicit way to clear pending partner results.
- Moved automatic update checks to `version.json`, omitted credentials and referrers, and delayed refresh during active workouts or pending partner transfers.
- Fixed weight room resume, home optional running, quiet movement selection, outdoor route selection at RB and injury restricted transitions. Added a GitHub Pages entry point, a browser suite and a manual device checklist.

## 1.25.0

- Baseline Move Mix release imported into this repository.
