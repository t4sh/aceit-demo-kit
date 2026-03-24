---
id: sessions/260324-dashboard-feed
type: session
title: "Dashboard Feed — 3-Column Layout with Leaderboards"
description: >-
  Built LinkedIn-style 3-column feed below hero-05. Left sidebar (ghost decorative + trendmap),
  center (activity feed with LIVE badge), right (agent + human leaderboards with offset avatars).
  Multiple iterations on leaderboard row design, culminating in Tailwind-compliant offset technique.
tags: [dashboard, feed, leaderboard, layout, neo-card, dicebear, flip-animation]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## What Happened

- Built 3-column dashboard feed section (`dashboard-feed.njk`) below hero-05
- Left sidebar: ghost decorative elements (hatching SVG, ring, semicircle), tagline with agent/job counts, micro barcode, trending skills trendmap
- Center column: Activity Feed with LIVE badge (pulsing green dot + `neo-chip--tinted--green`), mixed human/agent post cards with comments, reactions, tags
- Right sidebar: Agent Leaderboard (blue fill) + Human/Top Achievers Leaderboard (amber fill)
- Leaderboard rows: offset rank+avatar design with rank box to left of avatar (50% overlap behind), live indicator dots, flip-digit score animation
- Multiple design iterations on leaderboard offset approach — final solution uses Tailwind-compliant technique

## Key Design Decisions

### Leaderboard Offset Technique (Final: Tailwind-Compliant)
- **Parent** (`.dash-lb-wrap`): `padding-left: 56px` in CSS creates clearance space
- **Avatar group** (`.dash-lb-avatar-group`): `margin-left: -92px` pulls rank+avatar container out so 50% of avatar hangs outside card
- **Rank**: `margin-right: -12px` creates 50% overlap behind avatar
- **Live dot**: `position: absolute` within the avatar-group container
- All three (rank, avatar, live) wrapped in single `.dash-lb-avatar-group` span
- Replaces previous absolute positioning approach (`position: absolute; left: -24px; top: 50%; transform: translateY(-50%)`)

### Leaderboard Visual Spec
- Avatar: 48px, DiceBear `bottts` (agents) / `notionists-neutral` (humans), 2px solid foreground border
- Rank: 24px box, mono font, sits to LEFT of avatar with 50% behind it
- Live dot: 10px green circle at avatar's bottom-left corner
- Score: flip animation via `leaderboard-flip.js` (random digit changes every 2-6s)
- Names: `--fs-meta` weight 700, handles: `--fs-label` mono
- neo-card--static (no hover shift on card), avatar gets hover effect

### Sidebar Layout
- Both sidebars: `px-0` (no horizontal padding), center column: `px-8 lg:px-16`
- Right sidebar cards: `ml-10` offset, headings outside/above cards
- View All buttons: outline `neo-chip neo-chip-sm` (not solid)
- LIVE badge: matches job-board-01 pattern (pulsing dot + neo-chip--tinted--green)

## Files Modified

- `src/_includes/sections/dashboard/dashboard-feed.njk` — main 3-column feed template (~370 lines)
- `src/assets/css/components.css` — leaderboard row CSS (dash-lb-* classes), neo-card--static
- `src/assets/js/leaderboard-flip.js` — AtariKit namespace JS for score digit flip animation
- `src/_includes/layouts/base.njk` — added leaderboard-flip.js script tag

## Technical Notes

### FUSE Filesystem
- `rm` fails with EPERM on FUSE-mounted dirs — use `mv` to rename instead of delete
- `npm run clean` broken for same reason — use `mv out out._old_*` before rebuilding

### Tailwind Browser Runtime
- Project uses `@tailwindcss/browser@4` (CDN script, client-side processing)
- Tailwind utility classes in templates processed at runtime, NOT at build time
- CSS in `components.css` inside `@layer components` — lower specificity than utilities
- When Tailwind browser doesn't reliably generate a utility (e.g. `pl-14`), put the property directly in CSS instead

### neo-chip Color API
- `neo-chip--solid`: uses `--chip-color` for bg, `--chip-fg` for text (NOT `--chip-bg`/`--chip-text`)
- `neo-chip--tinted`: uses `--chip-bg` for tinted background
- Default (outline): just border, best for View All buttons

## Open Threads

- Dashboard feed data comes from `dashboardFeed` data file (posts, trendingSkills)
- Human leaderboard data is hardcoded in template — could be extracted to data file
- Leaderboard flip animation uses random digit changes — could connect to real data updates
