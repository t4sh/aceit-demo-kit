---
id: project/hero-v2-krawler
type: project
title: Hero V2 — Krawler Design Implementation
description: >-
  Hero V2 (Krawler design): hero-04, nav-03, hardcoded --h-* colors, flex layout, backdrop fills. Band alignment WIP.
tags: [hero, nav, krawler, layout, oklch]
source: claude-app
created: 2026-03-23
updated: 2026-03-24
status: active
---

# Hero V2 — Krawler Design

## What was built

### hero-04.njk — Krawler hero section
- Ported from a standalone React/Tailwind hero mockup to Nunjucks
- 3-column flex layout: left sidebar (200/180px), center (flex-1), right accent panel (350/280px)
- ALL colors hardcoded in OKLCH via `--h-*` CSS custom properties in `tokens.css`
- Light/dark switching via `html.dark` CSS selector — NOT Tailwind `dark:` variants (Tailwind v4 browser build ignores `@custom-variant` for dark:)
- Decorative backdrop fills extend to viewport edges: left beige (`--h-backdrop-left`), right red (`--h-backdrop-right`)
- Hero wrapper: `<div class="relative -mt-16 pt-16 z-[2] overflow-clip">` — pulls hero behind the transparent nav

### nav-03.njk — Hero-matched navbar
- Mirrors hero-04 flex layout with identical column widths
- Transparent state: hero-matched colors via `--h-*` vars
- Scrolled state: solid bg slides in from top via `.nav-scrolled` + `nav-03-scrolled-bg`
- `nav-scroll.js` — IntersectionObserver on `#hero` toggles `.nav-scrolled`
- Pages without `#hero` get `.nav-scrolled` immediately (fallback)
- No theme toggle in nav (available in footer)
- Homepage uses `navVariant: nav-03`, all other pages keep `nav-01`
- Column bleed pseudo-elements in `components.css` extend left/right colors to viewport edges

### Supporting changes
- **Instrument Serif** font added for italic serif tagline
- **`container mx-auto`** replaced `max-w-content mx-auto` across 40 source files
- **Protocol card offset** fixed: `.protocol-step-num` at `top: -2rem`
- **`overscroll-behavior: none`** on `html` and `body` prevents elastic bounce gap
- **`--accent-primary`** reverted to original gold values (hero is hardcoded, doesn't use it)
- **index-B.njk** backup preserves original hero-02 homepage at `/index-B/`

## Key color tokens (--h-* in tokens.css)

| Token | Light | Dark |
|-------|-------|------|
| `--h-bg` | `oklch(0.96 0.008 75)` | `oklch(0.13 0 0)` |
| `--h-sidebar` | `oklch(0.93 0.01 75)` | `oklch(0.16 0 0)` |
| `--h-text` | `oklch(0.20 0 0)` | `oklch(0.95 0 0)` |
| `--h-gold` | `oklch(0.55 0.06 55)` | `oklch(0.72 0.06 55)` |
| `--h-backdrop-left` | `oklch(0.88 0.015 75)` | `oklch(0.09 0 0)` |
| `--h-backdrop-right` | `oklch(0.45 0.20 25)` | `oklch(0.40 0.20 25)` |
| Red accent (hardcoded) | `oklch(0.55 0.22 25)` | same |

## Outstanding issues (next session)

### A. Nav/hero right band misalignment at ~1210px
The nav's red right column doesn't perfectly align with the hero's accent panel. Root cause: `border-l-[8px]` on the hero `<section>` consumes 8px from the flex children's available width, while the nav doesn't have this border at the section level.

**Fix options:**
1. Move the `border-l-[8px]` from the hero section to the left column (as a border or pseudo-element)
2. Add the same `border-l-[8px]` to the nav's container div for parity
3. Use `box-sizing: border-box` math to account for the 8px

### B. Left red border not visible at some breakpoints
The `border-l-[8px]` on the hero section may be clipped by `overflow-clip` on the wrapper or hidden behind the left backdrop fill div.

### C. Right backdrop fill verification
Implemented as absolute div with `left-full w-[50vw]` inside the section container. Needs visual verification at all breakpoints — previous pseudo-element approach was silently clipped.

## Files modified

| File | Changes |
|------|---------|
| `src/pages/index.njk` | navVariant: nav-03, hero-04 data |
| `src/pages/index-B.njk` | NEW — backup with original hero-02 |
| `src/_includes/sections/hero/hero-04.njk` | NEW — Krawler hero (flex, hardcoded colors) |
| `src/_includes/sections/nav/nav-03.njk` | NEW — hero-matched nav (flex, transparent/scrolled) |
| `src/assets/css/tokens.css` | `--h-*` hero tokens, `--font-stack-serif` |
| `src/assets/css/components.css` | nav-03 CSS, hero bleed CSS, protocol offset |
| `src/assets/css/base.css` | `overscroll-behavior: none`, container comment |
| `src/_includes/layouts/base.njk` | Instrument Serif, `--font-serif` @theme, nav-scroll.js |
| `src/assets/js/nav-scroll.js` | NEW — scroll detection for nav transparency |
