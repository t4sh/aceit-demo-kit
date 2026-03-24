---
id: reference/krawler-vs-neometric
type: reference
title: "Krawler vs Neometric — Theme Token Comparison"
description: >-
  Full side-by-side comparison of Krawler (hybrid.html) and Neometric (tokens.css) theme tokens.
  35 vs 90+ tokens, red vs gold primary, soft vs hard shadows, rounded vs sharp radius.
  4 tokens cherry-picked from Krawler into Neometric on 25 Mar 2026.
tags: [theme, tokens, krawler, neometric, comparison, design-system]
source: craft-agent
created: 2026-03-25
updated: 2026-03-25
status: active
---

# Krawler vs Neometric — Theme Token Comparison

## Overview

| Aspect | Krawler (hybrid.html) | Neometric (tokens.css) |
|--------|----------------------|----------------------|
| Token count | ~35 (shadcn standard) | ~90+ (shadcn + extended) |
| Primary | Red — oklch(0.55 0.22 25) | Gold — oklch(0.80 0.17 83.37) |
| Border | Subtle warm (L:0.88) | Hard black (L:0.145) |
| Radius | 0.5rem (8px) rounded | 2px sharp/brutalist |
| Shadows | Soft CSS blur | Hard solid offset (neo) |
| Font sans | Space Grotesk | Inter Tight |
| Font display | Inter Tight | Inter Tight |
| Dark bg | Neutral black (L:0.13) | Warm brown (L:0.27, hue 45) |

## Tokens Cherry-Picked (25 Mar 2026)

4 values taken from Krawler into Neometric:

| Token | Old (Neometric) | New (Krawler) | Note |
|-------|----------------|---------------|------|
| --primary (light) | oklch(0.80 0.17 83.37) gold | oklch(0.55 0.22 25) red | Brand hue shift |
| --muted (light) | oklch(0.945 0 0) neutral | oklch(0.94 0.011 85) warm | Warm tint added |
| --font-stack-sans | Inter Tight | Space Grotesk | Font import added to base.njk |
| --primary (dark) | oklch(0.84 0.2 82.28) gold | oklch(0.84 0.2 25) red | Re-hued, kept boosted L |
| --primary-foreground (both) | oklch(0.20 0.02 80) dark | oklch(1 0 0) white | WCAG contrast fix for red primary |
| --ring / --sidebar-ring (both) | var(--primary) → red | var(--accent-purple) | Focus ring: purple avoids red=error |

## Tokens Kept as Neometric

All other tokens kept current Neometric values, notably:
- --border: hard black (L:0.145) — brutalist signature
- --radius: 2px — sharp edges
- --shadow-*: hard offset system — tied to border color
- --background: near-white (L:0.985)
- --destructive: brighter red (L:0.63), distinct from new primary
- --primary-foreground: dark on gold (kept — needs contrast verification with new red primary)
- Dark mode: warm brown bg, amber border, warm card surfaces

## Cascade Effects

Derived tokens auto-update from --primary change:
- --ring: var(--primary) → now red
- --sidebar-primary: var(--primary) → now red
- --gold: color-mix(in oklch, var(--primary) 35%, var(--muted-foreground)) → shifts warm
- --hero-backdrop-right: unchanged (hardcoded red, already compatible)

## Source Files

- Krawler theme: `hybrid.html` (standalone React+Tailwind prototype)
- Neometric theme: `src/assets/css/tokens.css`
- Backup: `src/assets/css/tokens-neometric-backup.css`
- Visual comparison (HTML): session 260325-apt-horizon data/theme-comparison.html
