---
id: conventions/git-lock-fix
type: convention
title: "Clearing Git Lock Files in FUSE-mounted Repos"
description: >-
  How to clear .git lock files when FUSE filesystem prevents rm/unlink.
  Use mv (rename) instead of rm. Common in Cowork VM sessions.
tags: [git, fuse, locks, vm, troubleshooting]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## Problem

When working in a FUSE-mounted filesystem (e.g., Cowork VM sessions), git operations can leave behind lock files that cannot be deleted with `rm` or `unlink` due to FUSE permission restrictions:

```
fatal: Unable to create '.git/index.lock': File exists.
```

Attempting `rm -f .git/index.lock` fails with `Operation not permitted`.

## Fix: Rename Instead of Delete

FUSE blocks `unlink` but allows `rename`. Use `mv` to move lock files out of the way:

```bash
mv .git/index.lock .git/index.lock.bak
mv .git/HEAD.lock .git/HEAD.lock.bak
mv .git/refs/heads/<branch>.lock .git/refs/heads/<branch>.lock.bak
```

### Full cleanup script

```bash
# Find and rename all git lock files
for f in $(find .git -name '*.lock' -type f 2>/dev/null); do
  mv "$f" "${f}.bak" 2>/dev/null && echo "Cleared: $f" || echo "Failed: $f"
done
```

### After committing, clean up the .bak files

```bash
rm -f .git/index.lock.bak .git/HEAD.lock.bak .git/refs/heads/*.lock.bak
```

If `rm` also fails on the `.bak` files (same FUSE issue), they're harmless — git ignores files that don't end in `.lock`.

## Also: Prevent .fuse_hidden Pollution

FUSE creates `.fuse_hidden*` ghost files throughout the repo. Add to `.gitignore`:

```
.fuse_hidden*
```

## Why This Happens

The Cowork VM mounts the user's folder via FUSE. FUSE translates filesystem calls but sometimes holds file descriptors open after a git process exits, leaving stale lock files that the FUSE layer won't release for deletion. Renaming works because it changes the directory entry without requiring the file descriptor to be closed.
