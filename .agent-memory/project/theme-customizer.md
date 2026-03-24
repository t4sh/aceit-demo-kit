---
id: project/theme-customizer
type: project
title: Theme Customizer System
description: >-
  Complete theme customizer architecture — presets (Neometric/Claude/Cyberpunk/Twitter/Fubatalist), shadow styles/depth, border scale, mode toggle, all localStorage keys, UI layout. UX overhaul complete: full-width bar, bottom slide animation, close button inline at left.
tags: [atari-kit, theme-customizer, presets, shadows, borders, ux-overhaul]
created: 2026-03-23
updated: 2026-03-24
status: active
---

## Location
- CSS: `src/assets/css/components.css` (lines ~1380-1700)
- JS: `src/assets/js/theme-customizer.js`
- Theme toggle: `src/assets/js/theme-toggle.js`

## UI Layout (after UX overhaul)

### Sheet (`.tc-sheet`)
- **Position & animation**: `position: fixed; left: 0; right: 0; bottom: 0` — full viewport width
- **Styling**: `border-top: 3px solid var(--border)` (top border only, no side/bottom borders, no border-radius)
- **Shadow**: `box-shadow: 0 -4px 0 var(--border)` — inset shadow above
- **Animation**: `translateY(100%)` (closed) → `translateY(0)` (open), 300ms cubic-bezier
- **Overflow**: `overflow: hidden` (scrollable content clipped)

### Bar inner (`.tc-bar-inner`)
- **Layout**: `display: flex; align-items: center; justify-content: flex-start; flex-wrap: nowrap`
- **Padding**: `8px 16px 8px 0` (no left padding — close button handles positioning)
- **Desktop**: Single row, horizontal scroll if needed (`overflow-x: auto`)
- **Mobile** (`<max-width: 639px`): `flex-wrap: wrap`, controls stack

### Close button (`.tc-bar-close`)
- **Position**: First child inside `.tc-bar-inner` (before Mode section), NOT positioned absolutely
- **Styling**: Matches toggle group styling — `border: 2px solid var(--border)`, `box-shadow: 2px 2px 0 #000`, `background: var(--surface, #f5f5f5)`
- **Dimensions**: `padding: 7px 8px` — ~30px height, matches toggle group height (31px measured)
- **Alignment**: `align-self: flex-end; margin-bottom: 0` — bottom-aligned with toggle groups
- **Margin**: `margin-left: 24px` — positions at same x-coordinate as trigger button (left: 24px)
- **Hover**: `transform: translate(-1px, -1px); box-shadow: 3px 3px 0` — matches neo button behavior
- **Icon**: Lucide `x` icon (12px × 12px)

### Trigger button (`.tc-trigger`)
- **Position**: Unchanged — `left: 24px; bottom: -4px` fixed
- **Appearance**: Top-left/top-right rounded, side borders extend below viewport
- **Behavior**: Hidden when sheet open (via JS), reappears on close

### Divider (`.tc-divider`)
- **Location**: Between close button and Mode section
- **Styling**: Vertical separator, `align-self: stretch` to match toggle heights

### Sections
- **Vertical layout**: `display: flex; flex-direction: column`
- **Label**: Inline at top, `9px uppercase` font
- **Controls**: Left-aligned, stacked vertically
- **Gaps**: Consistent spacing between sections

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
neometric  → "Neometric"   — shadow: neo,  radius: 2px,     fonts: default (Inter/Hubot)
claude     → "Claude"      — shadow: soft, radius: 0.5rem,  fonts: system sans
cyberpunk  → "Cyberpunk"   — shadow: neo,  radius: 0.5rem,  fonts: Outfit + Fira Code
twitter    → "Twitter"     — shadow: soft, radius: 1.3rem,  fonts: Open Sans
fubatalist → "Fubatalist"  — shadow: soft, radius: 0.5rem,  fonts: system sans (shadcn zinc baseline, standard-only proof)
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

### Layout & Structure
- `.tc-sheet` — Full-width fixed bottom bar, animated slide-up
- `.tc-bar-inner` — Flex container for all controls, handles wrapping on mobile
- `.tc-bar-close` — Close button, styled as neo-button, first child in `.tc-bar-inner`
- `.tc-divider` — Vertical separator between close and Mode section
- `.tc-section` — Vertical flex group for each control section (Mode, Preset, Radius, Shadow, Depth, Border)

### Controls
- `.tc-toggle-group` — Shared outer border/shadow wrapper for grouped toggle buttons, uses `--border-width-thin` (2px)
- `.tc-toggle-btn` — Individual toggle button, flat style, 1px divider between consecutive buttons
- `.tc-depth-row` / `.tc-depth-slider` / `.tc-depth-value` — Depth slider (0.25-1.0 multiplier)
- `.tc-radius-row` / `.tc-radius-slider` / `.tc-radius-value` — Radius slider (0-16px)

## Files Modified (UX Overhaul)

| File | Changes |
|------|---------|
| `src/assets/css/components.css` | Sheet layout (full-width, top-border-only, translateY animation), bar-inner (flex-start, no-left-padding), close button (inline, margin-left 24px, neo-button style, bottom-aligned) |
| `src/assets/js/theme-customizer.js` | Close button moved to first child in `.tc-bar-inner`, divider added before Mode section |

## Verification — Desktop & Mobile

- **Desktop (1360px)**: Close button and toggle groups bottom-aligned (30px vs 31px height), no vertical drift
- **Mobile (390px)**: Controls wrap to multiple rows, close button at top-left, spacing consistent
- **Open/close cycle**: Sheet animates correctly, trigger reappears when closed
- **Styling**: Close button matches toggle groups (border, shadow, background, hover state)
