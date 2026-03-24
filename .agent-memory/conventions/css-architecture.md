---
id: conventions/css-architecture
type: convention
title: CSS Architecture Conventions
description: >-
  @layer ordering, token precedence rules, overlay specificity workaround, oklch color system, Tailwind v4 browser build constraints.
tags: [css, layers, tokens, tailwind, specificity, conventions]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## CSS Layer Order

All custom CSS is wrapped in `@layer`:
```
@layer base       — tokens.css, base.css (resets, page-bg, typography)
@layer components — components.css (neo-card, neo-chip, neo-btn, sections)
@layer utilities  — utilities.css (border-neo-*, custom utility classes)
```

## Critical: Overlay Specificity

`position: fixed` and `z-index` for overlays (theme customizer, Cmd+K search) MUST be declared **outside** `@layer` with `!important`. The SPA's Tailwind browser CDN compiles at runtime and may assign different layer precedence, causing layered styles to lose.

## Token Precedence

1. **`:root`** in tokens.css — light mode defaults
2. **`html.dark`** in tokens.css — dark mode overrides
3. **`style.setProperty()`** from theme customizer — inline overrides beat both

When the theme customizer sets tokens inline, it must set BOTH neo canonical tokens AND shadcn aliases explicitly (inline style overrides CSS rules regardless of specificity).

## Color System

All colors use oklch() notation. Hero-specific colors use `--h-*` prefix and are hardcoded per-section (not part of the theme system).

## Dark Mode

Uses `html.dark` class selector, NOT Tailwind `dark:` variants. Reason: Tailwind v4 browser build ignores `@custom-variant` so `dark:` utilities don't work at runtime.

## Tailwind @theme Registration

Custom properties registered in `base.njk`'s `@theme` block generate native Tailwind utilities. Both canonical (`--surface`, `--ink`) and shadcn aliases (`--background`, `--foreground`) are registered so either naming convention works in templates.
