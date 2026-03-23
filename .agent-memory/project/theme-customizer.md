---
id: project/theme-customizer
type: project
title: Theme Customizer System
description: >-
  Complete theme customizer architecture — presets (Neometric/Luminist/Dietro/Stammi), shadow styles/depth, border scale, mode toggle, all localStorage keys, UI layout.
tags: [atari-kit, theme-customizer, presets, shadows, borders]
created: 2026-03-23
updated: 2026-03-23
status: active
---

## Location
- CSS: `src/assets/css/components.css` (lines ~1380-1700)
- JS: `src/assets/js/theme-customizer.js`
- Theme toggle: `src/assets/js/theme-toggle.js`

## UI Layout
- **Trigger button**: Fixed bottom-left (left:24px, bottom:-4px), emerges upward from viewport edge. Top corners rounded, side borders extend below viewport edge for flush look.
- **Bottom bar**: Full-width fixed bar, slides up with 300ms cubic-bezier animation. `overflow: hidden`.
- **Bar inner**: Flex-wrap, center-justified, gap 10px/16px. Sections are vertical (label on top, left-aligned, 9px uppercase). Dividers use `align-self: stretch`.
- **Close button**: Absolute positioned `top:10px; right:8px` — vertically aligned with first row of toggle groups.

## Control Groups (in order)
1. **Mode** — System / Light / Dark (grouped toggle buttons)
2. **Preset** — Neometric / Luminist / Dietro / Stammi (grouped toggle with color swatches)
3. **Radius** — Slider 0-16px (default 2px)
4. **Shadow** — Neo-Brutalist / Soft / None (grouped toggle)
5. **Depth** — Slider 25%-100% (continuous scale, default 100%)
6. **Border** — Sm / Md / Lg (grouped toggle)
7. **Reset** — Resets to Neometric defaults

## Preset Names & Keys
```
neometric  → "Neometric"  (was Krawler)    — shadow: neo
luminist   → "Luminist"   (was Claude)     — shadow: soft
dietro     → "Dietro"     (was Doom 64)    — shadow: neo
stammi     → "Stammi"     (was Supabase)   — shadow: soft
```

## localStorage Keys (all prefixed `neo-`)
- `neo-theme-overrides` — JSON of all inline style token overrides
- `neo-theme-preset` — Active preset key
- `neo-theme-fonts` — JSON of font overrides (sans, mono, link)
- `neo-shadow-style` — `neo` | `soft` | `none`
- `neo-shadow-depth` — Float 0.25-1.0 (default 1)
- `neo-border-scale` — `sm` | `md` | `lg`
- `theme-preference` — `system` | `light` | `dark` (used by theme-toggle.js)

## Shadow System
- **SHADOW_STYLES** object: `neo`, `soft`, `none` — each sets ALL 15 shadow tokens + 5 border-width tokens explicitly (to beat inline specificity).
- **Shadow depth**: Continuous multiplier (0.25-1.0). `scaleShadowValue()` parses CSS shadow strings, halves px values, floors at 1px. `getShadowValuesAtDepth(styleKey, mult)` combines style + depth.
- **Neo tokens as source of truth**: `--shadow-neo-sm: 2px 2px 0 var(--border)` defined first, then `--shadow-sm: var(--shadow-neo-sm)` as alias.

## Mode Toggle — No-Reset Behavior
`onThemeChange()` only swaps the active preset's color tokens for the new mode (light/dark). It does NOT call `clearAllOverrides()` or `applyPreset()`, so shadow, depth, border, radius, and font customizations are preserved.

## Key JS Functions
- `applyShadowStyle(key)` — Applies shadow style respecting current depth
- `applyShadowDepth(mult)` — Re-applies current shadow style at new multiplier
- `applyBorderWidth(key)` — Sets border-width tokens from BORDER_SCALES
- `applyPreset(key)` — Full preset: clear, colors, derivatives, radius, shadow+depth, fonts, persist
- `onThemeChange()` — Light/dark swap: only re-applies color tokens, preserves everything else
- `buildSheet()` — Generates all bar HTML
- `openSheet()` / `closeSheet()` — Animation + UI sync

## CSS Classes
- `.tc-section` — Vertical flex, label on top, left-aligned
- `.tc-toggle-group` — Shared outer border/radius/shadow, uses `--border-width-thin`
- `.tc-toggle-btn` — Flat inner buttons, 1px divider between consecutive
- `.tc-depth-row` / `.tc-depth-slider` / `.tc-depth-value` — Depth slider layout
- `.tc-radius-row` / `.tc-radius-slider` / `.tc-radius-value` — Radius slider layout
