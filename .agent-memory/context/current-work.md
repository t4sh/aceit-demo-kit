---
id: context/current-work
type: context
title: Current Work & Next Session Priorities
description: >-
  Hero V2 alignment fixes applied (A/B/C). Needs visual verification with npm run reset.
tags: [current, priorities, hero, nav]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
expires: 2026-04-07
---

## Active Work

### Hero V2 — All bugs fixed and verified ✅ (COMPLETE)

All alignment, visibility, and responsive bugs debugged and fixed with live Chrome screenshots confirming correct rendering at all breakpoints.

## Recently Completed

- **Fix A:** Right band misalignment — `min-w-0` on hero center column
- **Fix B:** Left border invisible — pseudo offset `calc(100% + 8px)`
- **Fix C:** Duplicate backdrop fills — removed inline `<div>`s
- **Fix D:** Scrolled-state border — added container border rule
- **Fix E:** Hero right fill not extending — removed `overflow-hidden` from `.hero-col-right`, wrapped ghost text in own clip container
- **Fix F:** Stat cards hidden behind hero — stats `z-[1]` → `z-[3]`
- **Fix G:** Mobile backdrop fills at `<lg` — section-level pseudos on `#hero` and nav container; nav left col bg transparent while retaining `::before` decorative fill
- Visual verification passed at 375px, 857px, 1020px, 1024px, 1360px, 1440px, 1800px (light + dark + scroll)
- Full agent memory sync (15 files indexed)

## Project Health

- Build: dev server works via `--output=_build` (old `out/` is read-only from previous mount)
- Audit score: 93/100 (all issues resolved)
- Migration: complete (archived)
- Theme customizer: fully operational with 4 presets
