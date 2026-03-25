---
name: Theme Derivation v2 + Phase 2 Complete
description: "Phase 1.5 (v2 guards) + Phase 2 (shadow tier scaling, font role mapping, heading metrics) all implemented and build-verified. CDS shadows/typography pages created. Strategy doc updated."
type: session
---

## Session: 25 March 2026 — Theme Derivation v2 + Phase 2

### Phase 1.5: v2 Surface Fixes (done)
- L1 chroma gate: `parsed.c > 0.08` skips correction (preserves intentional colored surfaces)
- L1 accent exemption: `--accent` token skipped entirely (designer's signature color)
- L1b surface ladder: redistributes collapsed surfaces (range < 0.15) along fixed offsets from bg
- `setIfMissing()` helper: non-critical derivations respect explicit preset values

### Phase 2: Shadow + Typography (done)

**L3 Shadow Tier Scaling** (theme-customizer.js):
- Scales base `--shadow` across 7 tiers via multipliers (0.5×→2.0×)
- `--shadow-hard-accent` replaces border color with `var(--primary)`
- Uses existing `scaleShadowValue()` + `setIfMissing()` pattern

**L4 Font Role Mapping** (theme-customizer.js):
- Category detection: mono/serif/script/sans via keyword lists
- Display serif vs text serif distinction
- Mono → system-ui heading + mono body; Script → script heading + system-ui body; Serif → heading (+ body if text serif); Sans → unified
- `applyPreset()` step 4b merges `preset.fonts` into derivInput for L4 access

**L4b Heading Metrics** (theme-customizer.js + base.css):
- Humanist/serif: lighter weights (900→800, 800→700), open tracking
- Grotesque: tighter tracking
- Mono: tightest tracking
- base.css refactored: `var(--heading-weight-N, default)` and `var(--heading-tracking-N, default)`
- Defaults match Neometric originals exactly (zero visual change for existing presets)

**New Button Variants** (components.css):
- `.neo-btn--secondary`, `--ghost`, `--link`, `--lg`, `--icon`, `--icon-sm`, `--icon-xs`

**CDS Pages**:
- Updated `/cds/buttons/` (14 sections)
- Created `/cds/shadows/` and `/cds/typography/`
- Updated `/cds/` index

### Build
186 pages, 0.47s. Clean build passes. JS syntax verified.

### Phase 3: Button Rename + Migration (done)
- Dual `.btn` / `.neo-btn` selectors in components.css (non-breaking)
- Variant renames: `--fill` → `--primary`, `--danger` → `--destructive`
- Template migration: ~112 instances across 32 files
- Button Nunjucks macro: `src/_includes/macros/button.njk`
- CDS buttons page rewritten with canonical naming + naming reference table (§15)

### Phase 4: WCAG Contrast Post-pass (done)
- L6 in `computeDerivativeTokens()`: checks 6 text-on-surface pairs
- oklch L³ ≈ Y luminance approximation for contrast ratio
- Auto-corrects by shifting text lightness, preserving hue/chroma
- Console logging in dev mode

### CDS Page Consistency Audit (done)
- `ds-token-map.njk` was the outlier: missing `<section>` wrapper, `container` div, block comment header, and title block. Fixed to match the standard CDS pattern.
- `ds-color-derive.njk` intentionally uses `layouts/base.njk` (full-bleed utility page, not in CDS index) — no change needed.
- Updated `ds-index.njk` buttons description to reflect canonical naming (primary/destructive vs fill/danger).

### Phase 4b: Legacy Cleanup + Guards (done)
- Removed all legacy `.neo-btn` selectors from components.css and base.css
- Zero `.neo-btn` references remaining in CSS/JS (only in ds-buttons.njk naming reference table)

### Phase 4c: Script/Handwriting Heading Min-Size Guard (done)
- L4 font role mapping sets `--heading-min-size: 1.25rem` for script/handwriting fonts
- base.css: `font-size: max(var(--heading-min-size, 0px), UA-default)` on h3-h6
- Fallback values match UA-stylesheet defaults (1.17em, 1em, 0.83em, 0.67em) — zero visual change for non-script themes
- Utility classes in @layer utilities override freely

### Phase 4d: WCAG Preview Panel (done)
- New section in theme customizer bar showing live contrast ratios for 6 text-on-surface pairs
- Hoisted `parseOklch()`, `oklchLToLuminance()`, `contrastRatio()` to IIFE scope (shared by L6 derivation + panel)
- Green/red pass/fail badges with computed ratio display
- Auto-updates on: panel open, preset change, mode switch
- CSS: `.tc-wcag-section`, `.tc-wcag-grid`, `.tc-wcag-row`, `.tc-wcag-ratio`, `.tc-wcag-pass/fail`

### Build
184 pages, 1.31s. Clean build passes. JS syntax verified.

### Phase 4e: Neometric Base Token WCAG Fixes (done)
- Light `--primary-foreground`: `oklch(1 0 0)` → `oklch(0.15 0.04 55)` — dark warm text, 7.4:1
- Light `--destructive`: `oklch(0.63 0.22 25)` → `oklch(0.53 0.22 25)` — deeper red, 5.3:1 w/ white fg
- Dark `--muted-foreground`: `oklch(0.63 0.01 90.4)` → `oklch(0.66 0.01 90.4)` — L bump, 4.8:1
- Dark `--primary-foreground`: `oklch(1 0 0)` → `oklch(0.15 0.04 39)` — dark warm text, 11.3:1
- Before/after comparison: `_screenshots/wcag-before-after.html` (self-contained, embedded base64 screenshots)
- All 6 WCAG pairs now pass AA in both light and dark modes

### Remaining
- Phase 5: Visual regression testing across presets (screenshots, diverse theme import, WCAG audit)
- Debug button sizing on CDS buttons page (utility class investigation)
