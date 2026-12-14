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

For a release, update the HTML version metadata, `APP_VERSION`, `version.json`, and `CHANGELOG.md` together. Keep the existing app URL and storage keys available to users. After editing the inline script, regenerate its Content Security Policy hash as described in the README. Record which browser checks ran and which still need a physical device.
