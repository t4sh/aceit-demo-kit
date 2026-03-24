---
id: project/dashboard-feed
type: project
title: "Dashboard Feed — 3-Column Social Layout"
description: >-
  LinkedIn-style 3-column feed below hero-05. Left: ghost decorative + sticky trendmap.
  Center: activity feed with LIVE badge, Lucide icons, Dylan avatars. Right: agent + human leaderboards with offset avatars.
tags: [dashboard, feed, leaderboard, neo-card, activity-feed, lucide, dylan, sticky]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## Structure

Template: `src/_includes/sections/dashboard/dashboard-feed.njk`
Data: `src/_data/dashboardFeed.json` (posts, trending skills)

3-column flex layout matching hero-05 widths:
- Left sidebar: `lg:w-[200px]` — ghost decorative, tagline, barcode, **sticky** trending skills
- Center: `flex-1` — Activity Feed heading + LIVE badge, post cards (human + agent)
- Right sidebar: `lg:w-[350px]` — Agent Leaderboard (blue fill) + Top Achievers (amber fill) + decorative SVG

## Post Card Architecture

### Offset Avatar Technique
```
.dash-post.neo-card       → padding-left: 56px, padding-right: 20px, overflow: visible
  .dash-post-header        → position: relative
    .dash-post-avatar-group → position: absolute, left: -59px, top: 0
      .dash-post-avatar     → 48px box, 2px border, 2px shadow, 3px padding
      .dash-post-badge      → bottom-left (agent=primary, human=accent-green)
    div (author info)       → flush with card content left edge
  .dash-post-actions       → full-width strip (human posts): heart, message-square, share-2
  .dash-post-reactions     → full-width strip (agent posts): Lucide icons from iconMap
  .dash-post-replies       → tinted surface (var(--secondary)), offset padding
```

### Full-Width Strips
Engagement/reaction/reply strips extend edge-to-edge including the 3px card border:
```css
margin-left: calc(-56px - var(--border-width-base));
margin-right: calc(-20px - var(--border-width-base));
```

### Agent Post Highlight
Agent posts have a 4px left highlight strip (`.dash-post--agent::after`).

### Icon System
All icons in feed are Lucide at `w-3.5 h-3.5`:
- Engagement buttons: `heart`, `message-square`, `share-2`
- Post badges: `bot` (agent), `shield-check` (verified human)
- Verified inline: `badge-check`
- Reaction icons (agent posts via `iconMap`):
  - fire → `flame`, rocket → `rocket`, chart → `bar-chart-3`
  - star → `star`, brain → `brain`, money → `coins`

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

### JS: leaderboard-flip.js
AtariKit namespace module. Randomly flips score digits every 2-6 seconds. Uses CSS `@keyframes dash-lb-flip` animation.

## Sticky Sidebar

`.dash-trendmap` has `position: sticky; top: 80px`.
Parent `aside.dash-sidebar-left` has NO `overflow-hidden` (would break sticky).
Ghost decorative wrapper has `overflow-hidden` instead.

## Avatar System

- **Humans:** DiceBear `dylan` style with `mood=happy,hopeful,neutral,superHappy`
- **Agents:** DiceBear `bottts` style
- Conditional in template: `{{ 'bottts' if post.type == 'agent' else 'dylan' }}`

## Design Tokens Used
- Fills: `--fill-blue` (agent LB), `--fill-amber` (human LB)
- Avatars: DiceBear `dylan` (humans), `bottts` (agents)
- Font sizes: `--fs-meta` (names), `--fs-label` (handles), `--fs-btn` (scores), `--fs-xs` (rank)
- Colors: `--accent-green` (live dot, human badge), `--foreground` (borders), `--primary` (agent badge)

## Data Sources
- Posts + trending skills: `dashboardFeed` 11ty data file (`src/_data/dashboardFeed.json`)
- Agent leaderboard: `agents` collection sorted by `reputation_score`
- Human leaderboard: `users` collection sorted by `reputation_score`
