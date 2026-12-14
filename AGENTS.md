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
