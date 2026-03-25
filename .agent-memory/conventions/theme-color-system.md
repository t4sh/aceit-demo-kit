---
id: conventions/theme-color-system
type: convention
title: "Theme Color System — Primary Hue & Auto-Derived Hero Backdrop"
description: >-
  Primary color shifted from red (hue 25) to warm amber (hue 55 light / 39 dark).
  Hero backdrop/hatch auto-derived from primary hue in computeDerivativeTokens().
  All four presets manually warmed. New tweakcn themes get auto backdrop.
tags: [theme, primary, color, hero, backdrop, hatch, auto-derive, tokens]
created: 2026-03-25
updated: 2026-03-25
status: active
---

# Theme Color System

## Primary Color Change (25 Mar 2026)

The Neometric default primary shifted from cool red to warm amber:

| Token | Before | After |
|-------|--------|-------|
| --primary (light) | oklch(0.55 0.22 25) red | oklch(0.70 0.19 55.15) warm amber |
| --primary-hover (light) | oklch(0.48 0.20 25) | oklch(0.62 0.17 55.15) |
| --primary (dark) | oklch(0.84 0.20 25) | oklch(0.82 0.35 39) |
| --primary-hover (dark) | oklch(0.48 0.20 25) | oklch(0.75 0.32 39) |

**Rationale**: User found the red too dark/harsh, especially in dark mode. Amber stays warm and distinctive without the "danger" connotation.

## Hero Backdrop Right-Edge Fill

The hero sections have a decorative fill on the right edge using:
- `--hero-backdrop-right` — solid darker fill behind hero content
- `--hero-hatch-right` — diagonal line pattern overlay (with alpha)

These MUST match the primary hue family. If they use a different hue than the primary, the right edge will look mismatched.

### tokens.css defaults (Neometric)
```css
/* Light */
--hero-backdrop-right: oklch(0.58 0.19 55);
--hero-hatch-right: oklch(0.50 0.17 55 / 0.30);

/* Dark */
--hero-backdrop-right: oklch(0.50 0.22 55);
--hero-hatch-right: oklch(0.40 0.18 55 / 0.30);
```

### Key constraint
Backdrop should be darker than primary but NOT drop into a completely different color zone. The neometric amber (hue 55) was initially set to hue 25 (red) for backdrop which looked like dark blood-red — user rejected it. Stay in the same hue ±5° as the primary.

## Auto-Derive in Theme Customizer

`computeDerivativeTokens()` in `theme-customizer.js` auto-generates hero backdrop/hatch from the preset's `--primary` when the preset doesn't explicitly set them:

```javascript
/* Only fires if preset doesn't include --hero-backdrop-right */
if (primary && !values['--hero-backdrop-right']) {
  // Parse primary's oklch(L C H) → generate darker variants at same hue
  // Light: backdrop L=0.58, hatch L=0.50 with /0.30 alpha
  // Dark: backdrop L=0.50, hatch L=0.40 with /0.30 alpha
  // Chroma capped at 0.25 (light) / 0.30 (dark) to prevent gamut blowout
}
```

This means:
- **Existing presets** (Luminist, Dietro, Stammi) have explicit hero tokens → auto-derive skipped
- **New pasted themes** (tweakcn, etc.) won't have hero tokens → auto-derived from primary
- **Override priority**: explicit preset value > auto-derived > tokens.css default

## All Four Presets — Warmed Primaries

Each preset was manually shifted warmer (not a mechanical formula):

| Preset | Light primary | Dark primary | Hue shift |
|--------|--------------|-------------|-----------|
| Neometric | oklch(0.70 0.19 55.15) | oklch(0.82 0.35 39) | tokens.css |
| Luminist | oklch(0.62 0.125 52) | oklch(0.67 0.145 50) | brown 39° → amber 52° |
| Dietro | oklch(0.66 0.27 355) | oklch(0.68 0.28 352) | magenta 341° → rose 355° |
| Stammi | oklch(0.66 0.155 258) | oklch(0.67 0.165 255) | indigo 245° → violet 258° |

**Pattern**: ~13° warmer in light, ~11° in dark. Chroma/lightness hand-tuned per theme.

## Border Contrast Boost (25 Mar 2026)

tweakcn themes have soft borders (L close to background), unlike Neometric's high-contrast borders.
`computeDerivativeTokens()` auto-boosts border contrast when `|bgL - borderL| < 0.35`:

- Lerps all three oklch channels (L, C, H) toward `--foreground`
- **Light mode intensity**: 0.45 (moderate — keeps borders as mid-tones, not near-black)
- **Dark mode intensity**: 0.75 (stronger — borders need to pop on dark backgrounds)
- Neometric is unaffected (gap ~0.84 light, ~0.40 dark — both above threshold)
- `--border-subtle` is re-derived from the boosted border value

## Surface Sanity Pass (25 Mar 2026)

Some tweakcn themes use surface tokens as contrast/button colors (e.g. Stammi `--secondary` = same as `--foreground`).
`computeDerivativeTokens()` checks surface tokens and fixes any that are closer to fg than bg:

**Tokens checked**: `--secondary`, `--muted`, `--accent`, `--card`, `--popover`

**Detection**: `|tokenL - fgL| < |tokenL - bgL|` → token is on the "wrong side"

**Fix**: derive a proper surface tint:
- Lightness: `bgL ± 0.04` (offset from background)
- Chroma: `min(original, 0.02)` (low tint, keeps token's hue)
- Hue: preserved from original token
- Paired `-foreground` token is also flipped if needed

**Corrections applied**:
| Theme | Token | Before | After |
|-------|-------|--------|-------|
| Stammi light | --secondary | 0.188 (=fg) | 0.960 (surface) |
| Stammi dark | --secondary | 0.962 (=fg) | 0.040 (surface) |
| Luminist dark | --secondary | 0.982 (white) | 0.308 (surface) |
| Dietro dark | --accent | 0.89 (bright teal) | 0.205 (surface) |

## Files

- `src/assets/css/tokens.css` — lines ~81 (light primary), ~170 (hover), ~175-178 (hero backdrop), ~323 (dark primary), ~368 (dark hover), ~373-376 (dark hero backdrop)
- `src/assets/js/theme-customizer.js` — PRESETS object (all four), `computeDerivativeTokens()` for auto-derive, border boost, surface sanity pass
