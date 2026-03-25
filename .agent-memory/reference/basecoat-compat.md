---
id: reference/basecoat-compat
type: reference
title: Basecoat / shadcn Compatibility
description: >-
  Full Basecoat/shadcn/tweakcn compatibility. Four presets (Neometric, Luminist, Dietro, Stammi). SHADCN_TO_CANONICAL reverse map.
tags: [canonical, basecoat, shadcn, tweakcn, tokens]
created: 2026-03-22
updated: 2026-03-23
status: active
---

## Architecture

Atari-kit keeps canonical tokens (`--surface`, `--ink`, `--accent-primary`, `--shadow-neo-*`, `--border-width-*`) as source of truth. A **Basecoat/shadcn alias layer** at bottom of tokens.css maps to shadcn naming via `var()` references.

Both canonical and alias tokens are registered in `base.njk`'s `@theme` block so Tailwind generates utilities for both systems.

## Token Coverage (full Basecoat parity)

- Core: `--background`, `--foreground`, `--card`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--input`, `--ring`, `--border` + all `-foreground` variants
- Charts: `--chart-1` through `--chart-5`
- Sidebar: full sidebar token set
- Typography: `--font-sans`, `--font-serif`, `--font-mono`
- Radius: `--radius` (aliased to `--radius-neo`)
- Shadows: neo tokens to shadcn aliases (one-way). SHADOW_STYLES in JS sets both layers explicitly.

## Theme Customizer Integration

PRESETS object in theme-customizer.js stores full light/dark color palettes per theme. SHADCN_TO_CANONICAL reverse map ensures inline overrides propagate from shadcn aliases to canonical tokens. `computeDerivativeTokens()` generates canonical-specific tokens from preset core values.

## Four Presets

- **Neometric** — Default neo-brutalist (uses CSS tokens.css defaults, no overrides)
- **Luminist** — Warm terracotta, soft shadows, 0.5rem radius
- **Dietro** — Dark gritty, Oxanium font, 0px radius, neo shadows
- **Stammi** — Green teal, Outfit font, 0.5rem radius, soft shadows
