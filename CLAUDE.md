## Agent skills

### Issue tracker

Issues live in GitHub Issues (`live-miracles/wake-up-support`), managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-label vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Releases

Releases are published by pushing a `v*` tag (see the Publish section of `README.md`). The workflow attaches the installer but writes no notes, so after the workflow finishes, add notes with `gh release edit vX.Y.Z --notes-file <file>`.

Write the notes from `git log <previous-tag>..<tag>`: a short list of user-visible changes, grouped under Added, Changed and Fixed where they apply. Skip version-bump commits and internal-only work (lint config, CI) unless it affects users.
