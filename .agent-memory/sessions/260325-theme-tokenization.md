---
id: sessions/260325-theme-tokenization
type: session
title: "Krawler Theme Cherry-Pick + Design Critique"
description: >-
  Krawler→Neometric cherry-pick: primary→red, font→Space Grotesk, muted→warm,
  primary-foreground→white (WCAG fix), ring→accent-purple (error-avoidance).
  Nav-03 button contrast fix. SPA design critique (74/100). Full theme comparison report.
tags: [theme, tokens, krawler, contrast, wcag, cherry-pick]
source: craft-agent
created: 2026-03-25
updated: 2026-03-25
status: active
---

## What Happened

- **Design critique** of out-spa/app.html via browser screenshots — score 74/100, 15 issues (P0: scroll broken, job board empty, modal trap)
- **Krawler vs Neometric** full token comparison — 35 vs 90+ tokens, HTML report with color swatches generated
- **Interactive cherry-pick** walkthrough (20 tokens, K/N per row):
  - `--primary` (light): gold oklch(0.80 0.17 83) → **red** oklch(0.55 0.22 25)
  - `--primary` (dark): gold hue 82 → **red hue 25**, kept boosted L=0.84
  - `--muted` (light): neutral oklch(0.945 0 0) → **warm** oklch(0.94 0.011 85)
  - `--font-stack-sans`: Inter Tight → **Space Grotesk** (+ font import in base.njk)
- **Contrast verification** via browser — flagged `--primary-foreground` (dark on red = ~2.5:1 FAILS AA)
  - Fixed: `--primary-foreground` → white oklch(1 0 0) in both light + dark
  - Fixed: nav-03.njk MY DASHBOARD button: `--panel-foreground` → `--primary-foreground`
- **Focus ring fix**: `--ring` changed from `var(--primary)` (red = looks like error) → `var(--accent-purple)` oklch(0.45 0.2 295)
- Backup created: `tokens-neometric-backup.css`

## Decisions Made

- **Red primary, keep everything else Neometric** — only 3 tokens + 1 re-hue cherry-picked from Krawler. Border (hard black), radius (2px), shadows (hard offset) all kept.
- **White primary-foreground** — matches all other theme presets (Claude, Cyberpunk, Twitter, Fubatalist). Dark-on-gold was designed for gold primary, breaks on red.
- **Purple focus ring** — user chose purple (option D) over blue (recommended), amber, black, or gold. Distinct from all semantic colors.
- **Space Grotesk as body font** — Krawler's geometric sans replaces Inter Tight for body; Inter Tight remains as display/heading font.

## Open Threads

- `--primary-foreground` kept as white but the old dark value `oklch(0.20 0.02 80)` was designed for gold — if primary ever reverts to gold, this needs to revert too
- Theme customizer Neometric preset may need its `--primary` updated in JS to match the new red (currently presets override on activation)
- `--panel-foreground: var(--primary)` in tokens.css still resolves to red — decorative ghost text on the hero right panel may need contrast check
- SPA scroll bug (P0 from design critique) is unrelated to theme work but still broken
