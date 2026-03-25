---
id: sessions/250325-agent-memory-sync
type: session
title: "Agent-memory sync — bootstrap + index repair"
description: >-
  Ran skill sync: fixed bootstrap.sh (set -e + pipefail), corrected footer-reorg index path, indexed git-from-ide-only, status now validates any indexed path extension.
tags: [agent-memory, bootstrap, index]
source: vscode
created: 2026-03-25
updated: 2026-03-25
status: active
---

## What Happened
- Ran `bootstrap.sh fix`: initially failed on `feedback/git-from-ide-only.md` because `[ -z "$type" ] && type=...` exits under `set -e` when `type` is already set.
- Patched `do_fix` to use `if [ -z ... ]; fi` defaults and `|| true` on grep pipelines.
- Corrected `index.yaml` entry for `context/footer-reorg-plan` to `path: context/footer-reorg-plan.md` (file was moved under `context/`).
- `bootstrap.sh fix` then added `feedback/git-from-ide-only.md` to the index.
- Patched `do_status` index sync: orphan index entries are now “path missing on disk” (not “path not in *.md file list”), so `audits/*.html` is valid.
- Patched stale scan: `updated=$(grep ...)` no longer trips `pipefail` when a markdown file has no `updated:` frontmatter.

## Decisions Made
- Keep HTML audit artifacts indexed as `path: …html`; extend tooling rather than converting audits to `.md` only.

## Open Threads
- `do_fix`’s `sed -i` may need BSD/macOS `sed -i ''` if bumping `updated` ever silently fails; verify on next fix run.
