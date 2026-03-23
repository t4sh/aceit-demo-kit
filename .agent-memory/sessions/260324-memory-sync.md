---
id: sessions/260324-memory-sync
type: session
title: "Agent Memory Sync & Build"
description: >-
  Full memory system audit, gap analysis, and build. Created 5 new memories, updated 2, fixed frontmatter on 1.
tags: [memory, sync, build, housekeeping]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## What Happened

- Full scan of project structure (29 pages, 24 sections, 16 JS modules, 16 data files)
- Read all 9 existing memory files and audited for gaps and staleness
- bootstrap.sh not found on disk (only exists in .agents/skills/ spec, not yet copied)

## Changes Made

### New memories created (5)
- `project/overview.md` — project identity, domain, scale, build outputs
- `conventions/css-architecture.md` — @layer rules, overlay specificity, dark mode, token precedence
- `conventions/js-patterns.md` — AtariKit namespace, event delegation, SPA lifecycle, module pattern
- `user/identity.md` — Ashish's working style, preferences, communication patterns
- `context/current-work.md` — hero V2 alignment issues, recently completed work, project health

### Updated memories (2)
- `reference/architecture.md` — counts updated (29 pages, 24 sections, 16 JS, 16 data files), removed stale _plan/ reference, date bumped
- `project/hero-v2-krawler.md` — added missing frontmatter fields (id, type, description, tags, source, status)

### Index updated
- Added 5 new entries, updated descriptions for modified entries, bumped version date

## Decisions Made

- Used `claude-app` as source identifier for all memories created in this Cowork session
- Set `expires: 2026-04-07` on context/current-work.md (2-week review window)
- Kept migration-philosophy as archived — migration is complete, but the rationale is still useful reference
- hero-v2-krawler status changed from `in-progress` to `active` (it has open issues but the core implementation is done)

## Phase 2: Hero Bug Debugging & Fixes

### Issue A — Right band misalignment: FIXED
- Root cause: `border-l-[8px]` on flex container consumed 8px from available width
- Fix: Moved border to left column in both nav-03 and hero-04
- Added `max-lg:border-l-[8px]` on hero section for mobile (left col is `max-lg:hidden`)

### Issue B — Left border clipped: FIXED (by A)
- Border is now inside the container, not at the overflow boundary

### Issue C — Duplicate backdrop fills: FIXED
- hero-04 had both inline `<div>`s AND CSS pseudo-elements for backdrop bleed
- Removed inline divs — CSS pseudos now sole technique (matches nav-03)

### Debugging note
`file://` can't load CSS (absolute paths). Must use `npm run dev` or HTTP server. Old `out/` was read-only from prior mount — used `--output=_build` as workaround.

### Files changed
- `src/_includes/sections/hero/hero-04.njk` — border moved, backdrops removed, mobile fallback
- `src/_includes/sections/nav/nav-03.njk` — border moved to left column

## Phase 3: Final Debugging & Verification (continued session)

### Fix A — Right band misalignment: FIXED (correct root cause)
- First attempt (moving border to left column) failed — `::before` pseudo covers the column's own border
- Correct root cause: hero center column `min-width: auto` + large headline pushes right column ~10px beyond container
- Fix: `min-w-0` on hero center column

### Fix B — Left border invisible: FIXED
- Root cause: `::before` pseudo with `right: 100%` on left column paints over the 8px border area
- Proved by toggling pseudo `display: none` — border immediately visible
- Fix: `right: calc(100% + 8px)` on both `.nav-03-col-left::before` and `.hero-col-left::before`

### Fix D — Scrolled-state border: FIXED
- Added `#main-nav.nav-scrolled > .container { border-color: transparent !important; }`

### Visual verification — ALL PASSED
- 375px (mobile): border visible, columns hidden ✅
- 1024px: aligned, border visible ✅
- 1360px: aligned, border visible ✅
- 1440px: aligned, border visible ✅
- Dark mode: transitions correct ✅
- Scroll: nav transitions correctly ✅

## Open Threads

- bootstrap.sh needs to be copied from `.agents/skills/agent-memory/bootstrap.sh` into `.agent-memory/`
