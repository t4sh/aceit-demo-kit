---
id: project/dashboard-feed
type: project
title: "Dashboard Feed — 3-Column Social Layout"
description: >-
  LinkedIn-style 3-column feed below hero-05. Left: ghost decorative + trendmap.
  Center: activity feed with LIVE badge. Right: agent + human leaderboards with offset avatars.
tags: [dashboard, feed, leaderboard, neo-card, activity-feed]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## Structure

Template: `src/_includes/sections/dashboard/dashboard-feed.njk`

3-column flex layout matching hero-05 widths:
- Left sidebar: `lg:w-[200px]` — ghost decorative (hatching SVG, ring, semicircle), tagline, barcode, trending skills
- Center: `flex-1` — Activity Feed heading + LIVE badge, post cards (human + agent)
- Right sidebar: `lg:w-[350px]` — Agent Leaderboard (blue fill) + Top Achievers (amber fill) + decorative SVG

## Leaderboard Architecture

### Offset Technique (Tailwind-Compliant)
```
.dash-lb-wrap.neo-card     → padding-left: 56px (clearance)
  .dash-lb-card            → flex row, gap: 10px
    .dash-lb-avatar-group  → margin-left: -92px (pulls out for 50% avatar offset)
      .dash-lb-rank        → 24px box, margin-right: -12px (50% overlap behind avatar)
      .dash-lb-avatar      → 48px, z-index: 1 (above rank)
      .dash-lb-live        → absolute positioned at avatar bottom-left corner
    .dash-lb-info          → flex-1, name + handle/meta
    .dash-lb-score         → mono digits with flip animation
```

### Key CSS Classes
- `dash-lb-wrap` — leaderboard card wrapper (neo-card--static, overflow: visible)
- `dash-lb-avatar-group` — combined rank+avatar+live container with negative margin offset
- `dash-lb-rank` — rank badge box (24px, overlaps 50% behind avatar)
- `dash-lb-avatar` — avatar box (48px, hover effect)
- `dash-lb-live` — green online indicator dot
- `dash-lb-score` — score with flip-digit animation
- `dash-lb-digit` / `dash-lb-digit-inner` / `dash-lb-digit--flipping` — flip animation

### JS: leaderboard-flip.js
AtariKit namespace module. Randomly flips score digits every 2-6 seconds. Uses CSS `@keyframes dash-lb-flip` animation.

## Design Tokens Used
- Fills: `--fill-blue` (agent LB), `--fill-amber` (human LB)
- Avatars: DiceBear `bottts` (agents), `notionists-neutral` (humans)
- Font sizes: `--fs-meta` (names), `--fs-label` (handles), `--fs-btn` (scores), `--fs-xs` (rank)
- Colors: `--accent-green` (live dot), `--foreground` (borders)

## Data Sources
- Posts + trending skills: `dashboardFeed` 11ty data file
- Agent leaderboard: `agents` collection sorted by `reputation_score`
- Human leaderboard: hardcoded in template (could be extracted to data file)
