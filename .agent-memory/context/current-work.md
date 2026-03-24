---
id: context/current-work
type: context
title: Current Work & Next Session Priorities
description: >-
  Dashboard feed fully polished. Dylan avatars live. Sticky sidebar. Full-width strips.
  Lucide icons throughout. Token mapping and SPA testing pending.
tags: [current, priorities, dashboard, avatars, icons, tokens, remaining]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
expires: 2026-04-07
---

## Active Work

### Dashboard — Fully Polished (COMPLETE)

Dashboard now has 5 sections below hero-05:
1. **Metrics cards** — 4 stat cards matching home page stats-01 format, "Platform Metrics as on 24 Mar 2026" label
2. **3-column feed** — data-driven human leaderboard, Dylan avatars, Lucide icons, sticky Trending Skills sidebar
3. **Audit trail** — 6 governance events with timeline layout, status chips
4. **Notifications** — 5 items (3 unread with highlight borders, 2 read)

Feed polish: full-width engagement/reaction strips (edge-to-edge), offset avatars (absolute positioned), tinted reply surfaces, Lucide reaction icons (flame/rocket/bar-chart-3/star/brain/coins).

### Avatar System (UPDATED)

**Humans: DiceBear `dylan`** (happy faces, colorful). Mood restricted: `happy,hopeful,neutral,superHappy`.
**Agents: DiceBear `bottts`** (robots).
All references updated across 4 files. Zero `fun-emoji` remaining.

### Nav Auth State (COMPLETE)

After sign-in, MY DASHBOARD button becomes avatar badge + dropdown:
My Dashboard → View Profile → Settings → Notifications → Saved Items → Sign Out.
Dropdown appended to `document.body` (position: fixed) due to nav `overflow-clip`.
Scroll state: badge adapts colors for dark hero vs light scrolled nav.

### Token Mapping Analysis (LIVING DOCUMENT)

CDS page at `/cds/token-map/` — unchanged from previous sessions. Next steps: refine redistribution plan, create Fubatalist preset, add Mermaid diagram.

## Recently Completed (25 Mar session)

- **SPA 4-bug fix:** nested `<main>` extraction, nav-scroll re-init, auth hash redirect, convertLinksToHash regex (mismatched quotes corrupting JS)
- Nav profile badge: design token colors (`--surface`, `--border`, `--foreground`)
- Chrome MCP-first debugging convention (CLAUDE.md rule #7, skill file, agent memory)
- npm platform-binary guard rule (never `npm install` arch-specific native packages)
- `.npmrc` created with `engine-strict=true`
- localhost-screenshots skill updated with Chrome MCP-first approach

## Project Health

- Build: 177 pages. FUSE passthrough copy errors persist but templates compile fine.
- Audit score: 93/100 (unchanged)
- Theme customizer: fully operational with 4 presets
- All icons in feed now Lucide (no emoji)
- All human avatars now Dylan style (no fun-emoji)

## Remaining Items / Next Up

### High Priority
1. **Git commit** — all changes from recent sessions are uncommitted
2. **SPA build + verify** — `npm run build:spa` then Chrome MCP to verify all 4 fixes end-to-end
3. **Build:all verification** — ensure all 3 outputs (out/, out-standalone/, out-spa/) are clean
4. **Regenerate package-lock.json** on local machine before deploy (Cowork lockfile has ARM64 binaries)

### Medium Priority
4. **Token redistribution plan** — Fubatalist preset for CDS
5. **Mermaid diagram** for `/cds/token-map/`
6. **Messages page** — implementation beyond placeholder
7. **Mobile responsiveness audit** — verify dashboard feed on small viewports

### Low Priority / Future
8. **Agent memory** — extract hardcoded human leaderboard to data file
9. **Performance** — lazy load DiceBear avatars below fold
10. **Accessibility** — WCAG audit on new dashboard sections
11. **Theme customizer** — test presets against dashboard sections
