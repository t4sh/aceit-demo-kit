---
id: feedback/git-from-ide-only
description: "Never run git commit/push/reset from Cowork — causes index locks and HEAD conflicts on FUSE mounts. All git operations should be done from IDE."
type: feedback
---

Never perform git operations (commit, push, reset, checkout, rebase) from Cowork sessions. The FUSE-mounted workspace causes index lock files and HEAD lock conflicts when git runs from the sandbox VM.

**Why:** Cowork's sandbox accesses the repo via a FUSE mount. Git's lock mechanism (`.git/index.lock`, `.git/HEAD.lock`) doesn't play well with this — locks get stuck, index gets corrupted, and the IDE's git state goes stale.

**How to apply:** When the user asks to commit, push, or do any git operation, remind them to do it from their IDE terminal instead. Cowork should only read/write source files — never touch `.git/` state. The existing `conventions/git-lock-fix.md` has the workaround (use `mv` instead of `rm` for stuck locks), but prevention is better than cure.
