---
id: project/hero-v2-krawler
type: project
title: Hero V2 — Krawler Design Implementation
description: >-
  Hero V2 (Krawler design): hero-04/05, nav-03, canonical tokens (--hero-*, --gold, shadcn aliases — old --h-* removed). Flex layout, CSS pseudo bleed. All bugs fixed. Theme Customizer two-row bar complete.
tags: [hero, nav, krawler, layout, oklch]
source: claude-app
created: 2026-03-23
updated: 2026-03-26
status: active
---

# Hero V2 — Krawler Design

## What was built

### hero-04.njk — Krawler hero section
- Ported from a standalone React/Tailwind hero mockup to Nunjucks
- 3-column flex layout: left sidebar (200/180px), center (flex-1), right accent panel (350/280px)
- ALL colors hardcoded in OKLCH via `--h-*` CSS custom properties in `tokens.css`
- Light/dark switching via `html.dark` CSS selector — NOT Tailwind `dark:` variants (Tailwind v4 browser build ignores `@custom-variant` for dark:)
- Decorative backdrop fills via CSS pseudo-elements (`.hero-col-left::before`, `.hero-col-right::after`) in components.css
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

## Key color tokens (canonical — in tokens.css)

> **NOTE:** The original `--h-*` scoped tokens were removed in the hero token migration (Mar 2026).
> All hero colors now use canonical tokens: `--hero-backdrop-left/right`, `--hero-hatch-left/right`,
> `--gold`, `--background`, `--foreground`, `--primary`, and shadcn aliases.
> See `context/hero-token-migration.md` (archived) for the full migration map.

| Token | Light | Dark |
|-------|-------|------|
| `--hero-backdrop-left` | `oklch(0.88 0.015 75)` | `oklch(0.09 0 0)` |
| `--hero-backdrop-right` | `oklch(0.58 0.19 55)` | `oklch(0.5 0.22 55)` |
| `--hero-hatch-left` | `oklch(0.8 0.025 75 / 0.45)` | `oklch(0.35 0.03 75 / 0.55)` |
| `--hero-hatch-right` | `oklch(0.5 0.17 55 / 0.3)` | `oklch(0.4 0.18 55 / 0.3)` |
| `--gold` | `color-mix(in oklch, var(--primary) 35%, var(--muted-foreground))` | 45% mix |

## Bug fixes applied (2026-03-24)

### A. Nav/hero right band misalignment — FIXED
**Root cause (two issues combined):**
1. `border-l-[8px]` on the flex container consumes 8px from available flex width, but this alone doesn't cause misalignment since both nav and hero have the same border.
2. The hero center column (flex-1) had `min-width: auto` (CSS default), and the large "KRAWLER." headline (`text-[clamp(3rem,10vw,8.125rem)]`) established an intrinsic minimum width wider than the available space. This pushed the right column ~10px beyond the container boundary.

**Fix:** Added `min-w-0` to the hero center column (`flex-1` div in hero-04.njk). This allows the flex item to shrink below its content's intrinsic minimum width, keeping the right column properly within the container.

**Verification:** JS `getBoundingClientRect()` confirms 0px difference between nav and hero right columns at all tested breakpoints (1024, 1360, 1440px).

### B. Left red border invisible — FIXED
**Root cause:** The `::before` pseudo-elements on `.hero-col-left` and `.nav-03-col-left` use `right: 100%` to extend backdrop colors to the viewport edge. This positions the pseudo's right edge at the column's padding-box left edge — which is exactly where the container's 8px border occupies. The pseudo paints OVER the border area, making it invisible.

**Proof:** Setting `display: none !important` on the pseudos immediately reveals the red border underneath.

**Fix:** Changed `right: 100%` to `right: calc(100% + 8px)` on both `.nav-03-col-left::before` and `.hero-col-left::before` in components.css. This offsets the pseudo by the border width so it starts just outside the border area, leaving the red border visible.

**Key insight:** A `::before` pseudo with `right: 100%` on a child element covers the PARENT's border area between border-box and padding-box. This happens regardless of whether the border is on the parent or the child — the pseudo extends from the child's padding-box edge leftward into whatever space exists.

### C. Duplicate backdrop fills — FIXED (previous session)
**Root cause:** hero-04 had BOTH inline `<div>` elements AND CSS pseudo-elements creating backdrop fills.

**Fix:** Removed the inline `<div>` backdrop fills. CSS pseudo-elements in components.css now handle all bleed.

### D. Scrolled-state border visible — FIXED
**Root cause:** The existing CSS rule `#main-nav.nav-scrolled .nav-03-col { border-color: transparent !important; }` targeted columns, but the border is on the container `<div>`, not the columns.

**Fix:** Added new rule: `#main-nav.nav-scrolled > .container { border-color: transparent !important; }`

### E. Hero right decorative fill not extending to viewport edge — FIXED
**Root cause:** `.hero-col-right` had `overflow-hidden` in its Tailwind classes (to clip the 320px ghost text). This also clipped the `::after` pseudo-element that extends the red background to the viewport edge. The nav's `.nav-03-col-right` did NOT have `overflow-hidden`, which is why the nav's right fill worked.

**Fix:** Removed `overflow-hidden` from `.hero-col-right`. Wrapped the ghost text in its own `<div class="absolute inset-0 overflow-hidden pointer-events-none">` container so it clips internally without affecting the column's `::after` pseudo.

**Key insight:** `overflow-hidden` on a positioned element clips ALL overflow, including `::after` pseudos that extend beyond the element boundary. When using pseudo-elements for viewport-bleed techniques, the parent must be `overflow: visible`.

### F. Hero overlapping stat counter cards — FIXED
**Root cause:** Hero wrapper has `z-[2]` and stats section had `z-[1]`. The stat cards use negative margins (`-mt-12 md:-mt-20 lg:-mt-28`) to intentionally overlap upward into the hero area, but since the hero had a higher z-index, it painted over the stat cards, hiding their top portion.

**Fix:** Changed stats section from `z-[1]` to `z-[3]` in `stats-01.njk`. This ensures stat cards paint above the hero wrapper.

### G. Mobile backdrop fills missing at <lg widths — FIXED
**Root cause:** At `<lg` (below 1024px), both hero columns are `max-lg:hidden` and the nav right column is also hidden. The `::before`/`::after` pseudos on those columns don't render when their parent has `display: none`, leaving the viewport gaps between container edge and viewport edge unfilled.

**Fix:** Added a `@media (max-width: 1023px)` block in components.css with:
- `#hero::before` — left fill with `right: calc(100% + 8px)` (offset for border)
- `#hero::after` — right fill with `left: 100%`
- `#main-nav > .container::after` — right fill (nav left fill is handled by always-visible nav-03-col-left)
- `#main-nav.nav-scrolled > .container::after` — transparent override for scrolled state
- `.nav-03-col-left { background-color: transparent !important; }` — drops the sidebar bg color when hero left col is hidden, so the logo area blends with the hero bg

These fills are scoped to `<lg` only, so they don't conflict with the column-level pseudos at `≥lg`.

**Important:** The `.nav-03-col-left::before` pseudo must NOT be made transparent — it provides the decorative backdrop fill (area #1, warm tan extending to viewport edge). Only the column's own `background-color` should be transparent. An earlier attempt that also set `.nav-03-col-left::before { background: transparent !important; }` incorrectly killed the decorative fill at ~857px.

### H. Decorative hatching pattern on backdrop fills — ADDED
**Inspiration:** Aceternity UI "Scales Container" — horizontal scale line pattern.

**Implementation:** `repeating-linear-gradient(0deg, ...)` layered on top of the solid backdrop color in all pseudo-elements. 1px lines every 10px, with a slightly darker shade of the backdrop at ~35-45% opacity.

**Tokens added to tokens.css:**
- Light: `--h-hatch-left: oklch(0.80 0.025 75 / 0.45)`, `--h-hatch-right: oklch(0.35 0.18 25 / 0.35)`
- Dark: `--h-hatch-left: oklch(0.04 0 0 / 0.45)`, `--h-hatch-right: oklch(0.28 0.16 25 / 0.35)`

**Applied to:** All 7 backdrop pseudo-elements (nav-03-col-left::before, nav-03-col-right::after, hero-col-left::before, hero-col-right::after, mobile #hero::before/::after, mobile #main-nav > .container::after).

**Scrolled state:** `background: transparent !important` on scrolled-state rules correctly overrides the layered gradient+color, so hatching disappears when nav is scrolled.

**Verified:** 375px, 1020px, 1440px, 1800px in light + dark mode. Scrolled state confirmed clean.

## Debugging notes

- **file:// protocol breaks CSS:** Absolute asset paths resolve to filesystem root with file://. Always use `npm run dev` or HTTP server.
- **overflow-clip on wrapper:** Essential to prevent backdrop fills from causing horizontal scroll. Don't remove.
- **Pseudo-element vs border interaction:** A `::before` pseudo with `right: 100%` on an element will visually cover any border-left on its containing block. Use `right: calc(100% + Xpx)` where X = border width to preserve border visibility.
- **Flexbox min-width trap:** `flex: 1` items default to `min-width: auto`, which prevents shrinking below content's intrinsic width. Large headlines or long words can push sibling flex items out of bounds. Always add `min-w-0` to flex-1 items with variable-width content.
- **Chrome in Chrome MCP** is the correct screenshot pipeline for sandbox → user's localhost. Puppeteer can't reach sandbox localhost due to network isolation.
- **overflow-hidden vs pseudo bleed:** Never put `overflow-hidden` on an element that uses `::before`/`::after` for viewport-bleed. Use an inner wrapper for content clipping instead.
- **z-index stacking for overlapping sections:** When sections intentionally overlap via negative margins, the overlapping section must have a HIGHER z-index than the section it overlaps into.

## Visual verification — PASSED (2026-03-24, final)

All checks confirmed via live Chrome screenshots at localhost:3000:
1. ✅ Nav/hero right red band alignment at 1024px, 1360px, 1440px, 1800px — 0px difference
2. ✅ Left red border visible at all breakpoints (375, 857, 1020, 1024, 1360, 1440, 1800px)
3. ✅ Left decorative fill (backdrop) extends to viewport edge — nav + hero (desktop + mobile)
4. ✅ Right decorative fill (backdrop) extends to viewport edge — nav + hero (desktop + mobile)
5. ✅ Mobile (375px): left red border on section visible, left/right columns hidden
6. ✅ Dark mode: all colors transition correctly
7. ✅ Scroll: nav transitions from transparent to solid, border disappears
8. ✅ Stat counter cards overlap hero correctly (visible on top, not hidden behind)
9. ✅ Nav left column bg transparent at <lg BUT `::before` pseudo retains warm tan fill (verified at 857px and 1020px via JS — `colBg: rgba(0,0,0,0)`, `beforeBg: oklch(0.88 0.015 75)`)

## Files modified

| File | Changes |
|------|---------|
| `src/pages/index.njk` | navVariant: nav-03, hero-04 data |
| `src/pages/index-B.njk` | NEW — backup with original hero-02 |
| `src/_includes/sections/hero/hero-04.njk` | `min-w-0` on center column, `overflow-hidden` removed from right col + ghost text wrapped in clip container, inline backdrops removed |
| `src/_includes/sections/nav/nav-03.njk` | Hero-matched nav — border on container |
| `src/_includes/sections/stats/stats-01.njk` | `z-[1]` → `z-[3]` so stat cards paint above hero |
| `src/assets/css/tokens.css` | `--h-*` hero tokens, `--font-stack-serif` |
| `src/assets/css/components.css` | pseudo offset `calc(100% + 8px)`, scrolled-state rules, mobile `<lg` backdrop fills on `#hero` and nav container |
| `src/assets/css/base.css` | `overscroll-behavior: none`, container comment |
| `src/_includes/layouts/base.njk` | Instrument Serif, `--font-serif` @theme, nav-scroll.js |
| `src/assets/js/nav-scroll.js` | NEW — scroll detection for nav transparency |

## Related Work — Theme Customizer UX Overhaul (2026-03-24, complete)

**Status**: Complete ✅

**Changes**:
- Sheet layout redesigned: full-width bar, top-border-only, translateY slide animation
- Close button moved inline at left (first child in `.tc-bar-inner`), styled as neo-button
- Bar inner: flex-start aligned, no left padding, wraps on mobile
- Divider added before Mode section
- Desktop alignment verified: close button and toggle groups bottom-aligned (30px vs 31px height)
- Mobile (390px) wrapping confirmed

**Impact on Hero V2**: None — Theme Customizer is independent. Hero V2 uses hardcoded color tokens (`--h-*`), not theme customizer presets.
