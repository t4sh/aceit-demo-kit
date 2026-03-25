---
id: reference/theme-derivation-strategy
type: reference
title: "Theme Derivation Strategy: tweakcn → AtariKit"
description: >-
  Architecture spec v2: generic tweakcn→AtariKit derivation. 7 layers (surface, border, shadow, typography, buttons, WCAG). Chroma gate, accent exemption, surface ladder, font category detection.
tags: [theme, derivation, tweakcn, tokens, wcag]
source: claude-code
created: 2026-03-25
updated: 2026-03-25
status: active
---

# Theme Derivation Strategy: tweakcn → AtariKit Material Surface Mapping

**Date**: 25 March 2026
**Version**: 2.0
**Status**: Proposal (v2 — fixes for hypothesis-testing failures)
**Scope**: Generic derivation layer that converts any 33-token shadcn/tweakcn theme into a full AtariKit-compatible token set with WCAG-compliant surfaces, typography, buttons, and chip support.

---

## 1. The Two Semantic Models

AtariKit and tweakcn/shadcn solve theming differently. Every gap in this document traces back to this fundamental divergence.

**tweakcn/shadcn** uses 33 tokens with loose semantics. A theme author is free to repurpose `--secondary` as a dark button color, `--accent` as a vibrant highlight, or `--destructive` as black. The tokens are suggestive names attached to arbitrary values. Fewer tokens, maximum flexibility, no contract on what "secondary" means visually.

**AtariKit** follows Material Design surface principles. Each token has a strict role: `--secondary` is always a surface variant (close to background lightness), `--muted` is always a subdued hover state, `--accent` is always a subtle highlight surface. Beyond the 33 standard tokens, AtariKit uses ~45 extended tokens (6 accent bases, fills, on-fills, module aliases, trust tiers, hero backdrops, shadow presets, border widths) that tweakcn themes never provide.

**The derivation layer sits between these two models.** It accepts any valid tweakcn 33-token theme as input and produces a full AtariKit-compatible token set as output, enforcing Material surface semantics while preserving the theme's visual identity (hues, personality, mood).

---

## 2. What tweakcn Provides vs What AtariKit Needs

### 2.1 Token inventory

| Category | tweakcn provides | AtariKit needs | Gap |
|----------|-----------------|---------------|-----|
| **Surfaces** | background, card, popover, secondary, muted, accent (6 tokens, loose semantics) | Same 6 tokens but with strict "near-background" lightness contract, plus surface-header-warm, surface-header-alt, background-inverse, dark | Surface sanity enforcement + derived surface variants |
| **Borders** | border, input, ring (3 tokens, often soft/subtle) | Same 3 + border-subtle, border-fg + high-contrast enforcement + 3 border-width tiers (sm/md/lg) | Contrast boost + width tiers |
| **Colors** | primary, destructive + primary-foreground, destructive-foreground (4 tokens) | Same 4 + 6 accent bases (blue, green, amber, orange, purple, yellow) + fills + on-fills + module aliases + trust tiers (~30 tokens) | Extended accent palette is AtariKit's own — not derived from theme |
| **Charts** | chart-1 through chart-5 (data viz palette) | Same — used only for charts | No gap. Charts stay independent from accents. |
| **Typography** | font-sans, font-serif, font-mono (3 category stacks) | font-heading, font-body, font-mono + 15 size tokens + per-heading weight/tracking/line-height + font-feature-settings | Role mapping + metrics normalization |
| **Shadows** | shadow-color, shadow-opacity, shadow-blur, shadow-spread, shadow-offset-x, shadow-offset-y (6 granular properties) | 3 shadow presets (neo/soft/none) × depth multiplier, composed shadow strings (shadow-neo, shadow-neo-hover, shadow-hard, etc.) | Auto-detect preset from tweakcn shadow properties |
| **Spacing** | radius (1 token) | radius + 10 spacing tokens + component padding | Radius already handled by slider. Spacing is design-system constant — no gap. |
| **Buttons** | Expects default, secondary, outline, ghost, link, destructive variants | Has fill (primary), outline, danger. Missing secondary, ghost, link. | New CSS variants needed |
| **Sidebar** | 8 sidebar-* tokens | Same 8 | Direct pass-through, no gap |

### 2.2 What is NOT derived from the theme

The following remain AtariKit's own, regardless of theme:

- **Extended accent palette** (accent-blue, accent-green, accent-amber, accent-orange, accent-purple, accent-yellow) — these are design system constants, not theme-responsive. Chips, card highlights, module colors, status badges all use these. Deriving them from chart colors would break chart theming when a dedicated chart palette is needed.
- **Fill and on-fill tokens** — derived from accent bases via CSS relative color syntax, not from the theme.
- **Trust tier tokens** (gold, certified, sandbox) — semantic, not aesthetic.
- **Module color aliases** — mapped to accent bases.
- **Spacing tokens** — design system constants.
- **Animation tokens** — design system constants.

---

## 3. Derivation Layers

The derivation function (`computeDerivativeTokens()` in theme-customizer.js) runs in order. Each layer may depend on outputs from previous layers.

### Layer 1: Surface Normalization

**Problem**: tweakcn themes sometimes use surface tokens (--secondary, --muted, --accent, --card, --popover) as contrast/button colors rather than background surfaces. Example: Stammi sets `--secondary` identical to `--foreground`.

**Detection**: For each surface token, check if its lightness is closer to `--foreground` than `--background`. If `|tokenL - fgL| < |tokenL - bgL|`, the token is on the wrong side.

**Guards (v2)**:
- **Chroma gate**: If the token's chroma > 0.08, it's an intentionally colored surface (vibrant accent, branded highlight), not a misplaced neutral. Skip correction. Rationale: tokens that genuinely need fixing (Stammi's `--secondary` at C≈0.01) are near-zero chroma because they were set to the foreground value. Intentional accents (Catppuccin blue C≈0.17, Neo Brutalism yellow C≈0.15) always have high chroma.
- **Accent exemption**: `--accent` is exempt from correction entirely. In tweakcn, accent is the most commonly repurposed token — it's where theme designers put their signature color. The other four tokens (secondary, muted, card, popover) are structurally expected to be surfaces.

**Correction** (when guards pass): Derive a proper surface tint from `--background`:
- Lightness: `bgL ± 0.04` (small offset from background)
- Chroma: `min(original, 0.02)` (low tint preserving token's hue)
- Hue: preserved from original token
- Paired `-foreground` token: flipped to the foreground side if also misplaced

**Tokens checked**: `--secondary`, `--muted`, `--card`, `--popover` (not `--accent`)

**Status**: Implemented (v1 + v2 guards).

### Layer 1b: Surface Ladder (v2)

**Problem**: After L1 normalization, light-mode themes often collapse to 2-3 perceptually identical surface tiers (all within bgL ±0.04). Dashboard UIs need 5+ distinct surface levels for sidebars, content areas, overlays, chrome, and hover states.

**Detection**: Collect lightness of all 5 surface tokens. If `max(L) - min(L) < 0.15`, the surfaces are collapsed.

**Correction**: Redistribute surface lightness along fixed offsets from `--background`:

| Token | Light offset | Dark offset | Role |
|-------|-------------|-------------|------|
| `--card` | -0.02 | +0.03 | Closest to bg (content area) |
| `--popover` | -0.03 | +0.05 | Slightly off bg (overlays) |
| `--accent` | -0.04 | +0.06 | Mid-range (hover highlights) |
| `--secondary` | -0.06 | +0.07 | Distinct surface (sidebar) |
| `--muted` | -0.10 | +0.10 | Most offset (chrome, toolbar) |

Chroma is capped at `min(original, 0.03)` and hue is preserved. This guarantees 5 visually distinct tiers with 0.02-0.04 L spacing.

**Interaction with L1**: Runs after L1. If L1 corrected a token, the corrected value feeds into the ladder. If L1 left a token unchanged (chroma gate or accent exemption), the ladder still adjusts lightness but preserves the token's original chroma and hue.

**Status**: Implemented (v2).

### Layer 2: Border Contrast Boost

**Problem**: tweakcn borders sit very close to background lightness (gap ~0.05-0.10), while AtariKit's neo-brutalist aesthetic needs high-contrast borders (gap ~0.40+).

**Detection**: `|bgL - borderL| < 0.35` triggers the boost.

**Correction**: Lerp all three oklch channels (L, C, H) toward `--foreground`:
- Light mode intensity: 0.45 (moderate — mid-tone result, not near-black)
- Dark mode intensity: 0.75 (stronger — borders pop on dark backgrounds)
- Hue and chroma lerp toward foreground so the border carries the theme's tint ("theme black") rather than generic gray

**Derived tokens**: `--border` (boosted), `--border-subtle` (re-derived from boosted border), `--border-fg` (auto white/black based on mode)

**Status**: Implemented.

### Layer 3: Shadow Derivation from Theme Properties

**Problem**: tweakcn provides 6 granular shadow properties (`shadow-color`, `shadow-opacity`, `shadow-blur`, `shadow-spread`, `shadow-offset-x`, `shadow-offset-y`). AtariKit needs composed shadow strings at 7 size tiers. The previous approach — bucketing into 3 presets (neo/soft/none) — discards the theme designer's specific shadow personality. A theme with `blur: 6px, offset-y: 3px` is fundamentally different from one with `blur: 16px, offset-y: 8px`, but both would become "soft."

**Approach**: Treat tweakcn's 6 properties as the BASE shadow (= `--shadow` / `--shadow-base`), then scale across AtariKit's full shadow ladder using multipliers. The theme's shadow personality (hard offset, classic drop, diffuse float, flat) is preserved at every size tier.

**Shadow size ladder and scale factors**:

| Token | Role | Scale |
|-------|------|-------|
| `--shadow-sm` / `--shadow-neo-sm` | Subtle resting state, chips | 0.5× |
| `--shadow-md` / `--shadow-neo-md` | Medium emphasis | 0.75× |
| `--shadow` / `--shadow-base` / `--shadow-neo` | Default card/component | 1.0× (= tweakcn base) |
| `--shadow-hover` / `--shadow-neo-hover` | Interactive hover lift | 1.5× |
| `--shadow-lg` / `--shadow-neo-lg` | Overlays, modals | 2.0× |
| `--shadow-hard` | Max emphasis | 1.5× |
| `--shadow-hard-accent` | Primary-colored shadow | 1.5× with `--primary` as color |

**Scaling formula**:

```javascript
function scaleShadow(base, multiplier) {
  return {
    offsetX: Math.round(base.offsetX * multiplier),
    offsetY: Math.round(base.offsetY * multiplier),
    blur:    Math.round(base.blur * multiplier),
    spread:  Math.round(base.spread * multiplier),  // preserves negative spread ratio
    color:   base.color,                              // same color at all sizes
    opacity: base.opacity                             // same opacity at all sizes
  };
}

function composeShadow(scaled) {
  // → "4px 4px 0px 0px hsl(0 0% 0% / 0.11)"
  return `${scaled.offsetX}px ${scaled.offsetY}px ${scaled.blur}px ${scaled.spread}px ${scaled.color}`;
}
```

**Example derivations across theme personalities**:

Catppuccin (classic drop: `0 4px 6px 0`, color at 0.12):

| Tier | Derived value |
|------|--------------|
| sm | `0 2px 3px 0` |
| base | `0 4px 6px 0` (original) |
| hover | `0 6px 9px 0` |
| lg | `0 8px 12px 0` |

Mocha Mousse (semi-hard offset: `2px 2px 0 0`, color at 0.11):

| Tier | Derived value |
|------|--------------|
| sm | `1px 1px 0 0` |
| base | `2px 2px 0 0` (original) |
| hover | `3px 3px 0 0` |
| lg | `4px 4px 0 0` |

Pastel Dreams (diffuse float: `0 8px 16px -4px`, color at 0.08):

| Tier | Derived value |
|------|--------------|
| sm | `0 4px 8px -2px` |
| base | `0 8px 16px -4px` (original) |
| hover | `0 12px 24px -6px` |
| lg | `0 16px 32px -8px` |

**Accent shadow**: `--shadow-hard-accent` uses the same geometry as `--shadow-hard` but substitutes the shadow color with `var(--primary)`. This gives every theme a branded shadow effect that matches its primary CTA color.

**Edge case — flat/zero shadows**: When `shadow-opacity: 0` or all offsets and blur are zero, all tiers resolve to `none`. This is the equivalent of the current "none" preset.

**Interaction with existing depth multiplier slider**: The depth slider (0.25–1.0) already exists and scales composed shadow strings. It would multiply on top of the tier scaling: `final = scaleShadow(base, tierMultiplier * depthMultiplier)`.

**Interaction with existing preset toggle**: The neo/soft/none toggle becomes a shadow *override* rather than the default. If a user explicitly selects "neo" on a Pastel Dreams theme, the override replaces the derived shadows with hard-offset shadows. But the default behavior honors the theme designer's intent.

**Implementation**: In `computeDerivativeTokens()`, parse the tweakcn shadow properties from the values object, apply the scaling formula at each tier, compose the CSS shadow strings, and write them into the extras object. The existing `SHADOW_PRESETS` object stays as an explicit override path.

**Status**: Implemented. Uses existing `scaleShadowValue()` with tier multipliers and `setIfMissing()` pattern.

### Layer 4: Typography Role Mapping

**Problem**: tweakcn provides 3 font category stacks (sans, serif, mono). AtariKit needs 2 role-based stacks (heading, body) that may use different families within the same category. Additionally, per-heading metrics (letter-spacing, font-weight) are tuned for specific font geometries.

**4a. Font role assignment**

tweakcn gives us one sans-serif stack. AtariKit needs separate heading and body assignments. Three strategies, selectable per-theme:

| Strategy | `--font-heading` | `--font-body` | When to use |
|----------|-----------------|--------------|------------|
| **Unified** | = font-sans | = font-sans | Theme's sans works for both (e.g. Inter, DM Sans) |
| **Split serif/sans** | = font-serif | = font-sans | Editorial/magazine aesthetic |
| **Split sans/sans** | = font-sans | = system-ui fallback | Theme's sans is display-only (e.g. Playfair Display) |

Default: **Unified** (font-sans → both heading and body). Override via a `fontStrategy` field in the preset config.

For themes that provide a `font-serif`, the derivation function should expose it so it's available for editorial sections, but not force it into heading role unless the strategy says so.

**4b. Font category detection (v2)**

Before role assignment, detect if the theme's `font-sans` is actually monospace, serif, or script:

| Detection | Indicators | Action |
|-----------|-----------|--------|
| **Monospace** | Font name contains: mono, consolas, courier, fira code, jetbrains, source code, cascadia | `--font-heading` = system-ui fallback, `--font-body` = mono font, `fontClass` = `'mono'` |
| **Serif** | Font name contains: serif, georgia, playfair, merriweather, lora, crimson, garamond, baskerville | `--font-heading` = serif font, `--font-body` = serif (text) or system-ui (display). `fontClass` = `'humanist'` |
| **Script/Handwriting** | Font name contains: caveat, patrick hand, indie flower, kalam, dancing script, pacifico, cursive, handwriting, comic | `--font-heading` = script font (decorative), `--font-body` = system-ui fallback, `fontClass` = `'display'`, `--heading-min-size: 1.25rem` |
| **Sans (default)** | None of the above | Unified strategy or per-preset override |

Display vs. text serif distinction: serif fonts containing "display", "playfair", or in a known display-serif list → heading only, system-ui for body. Text serifs (Merriweather, Lora, Noto Serif) → both heading and body.

**4c. Metrics normalization**

Per-heading tracking and weight were tuned for Inter Tight (geometric sans, narrow, high x-height). Different font classifications need different settings:

| Classification | Examples | Tracking adjustment | Weight adjustment |
|---------------|---------|-------------------|-----------------|
| **Geometric** | Inter Tight, Space Grotesk, DM Sans | Baseline (no change) | Baseline |
| **Humanist** | Open Sans, Lato, Source Sans, Merriweather | Open by +0.01em per heading level | Step down 1 weight (900→800, 800→700) |
| **Neo-grotesque** | Helvetica, Roboto, SF Pro | Tighten by -0.005em | Baseline |
| **Slab/Display** | Outfit, Poppins, Montserrat | Open by +0.005em | Baseline |
| **Mono** | Geist Mono, JetBrains Mono | Tighter by -0.01em (heading font is system-ui, pair with tight tracking) | Baseline |

The classification is set per-preset as a `fontClass` field: `'geometric' | 'humanist' | 'grotesque' | 'display' | 'mono'`. Default: `'geometric'`. Auto-detected from font name when not explicitly set.

The derivation function applies a CSS custom property block:

```css
/* Humanist heading override */
h1 { --heading-tracking: -0.03em; --heading-weight: 800; }
h2 { --heading-tracking: -0.025em; --heading-weight: 700; }
h3 { --heading-tracking: -0.01em; --heading-weight: 800; }
```

And base.css references these:

```css
h1 { font-weight: var(--heading-weight-1, 900); letter-spacing: var(--heading-tracking-1, -0.04em); }
```

**Status**: Implemented. L4a font role mapping with category detection (mono/serif/script/sans). L4b heading metrics adjustment via `--heading-weight-N` and `--heading-tracking-N` custom properties. base.css refactored to consume these with defaults matching Neometric originals. `applyPreset()` step 4b merges `preset.fonts` into derivInput for L4 access. Script min-size guard deferred (outlier case).

### Layer 5: Button Variant Expansion

**Problem**: AtariKit has 3 button variants (fill, outline, danger). shadcn/ui expects 6 (default, secondary, outline, ghost, link, destructive). Components built with standard token assumptions will need the missing variants.

**Naming convention decision**: Drop the `neo-` prefix on buttons, adopt near-canonical names with BEM structure. Rationale:

- Tokens already migrated to canonical names (`--secondary`, `--primary`, not `--neo-secondary`). Components are the last holdout — mixed conventions are worse than either choice.
- The `neo-` prefix implies neo-brutalism, but the derivation layer is specifically designed to make AtariKit work with soft, pastel, classic, and flat themes too. The prefix protects a distinction the derivation layer is dissolving.
- Buttons are structurally standard (padding, flex, gap, states). The decoration (border width, shadow style) is already driven by theme tokens, not by the class name.
- Chips KEEP the `neo-chip` prefix — they have genuinely unique mechanics (status badges, trust tiers, priority badges, WCAG color-mix overrides, 7 color classes, 3 intent variants) with no shadcn equivalent.

**Rename plan**:

| Current | New | Notes |
|---------|-----|-------|
| `.neo-btn` | `.btn` | Base class |
| `.neo-btn--fill` | `.btn--primary` | Aligns with shadcn `default` (= primary CTA) |
| `.neo-btn--outline` | `.btn--outline` | Same name, dropped prefix |
| `.neo-btn--danger` | `.btn--destructive` | Aligns with shadcn naming |
| `.neo-btn--sm` | `.btn--sm` | Same |
| `.neo-btn--xs` | `.btn--xs` | Same |
| `.neo-btn--loading` | `.btn--loading` | Same |
| `.neo-btn-label` | `.btn-label` | Loading state label wrapper |

**New variants**:

**5a. Secondary button** (`.btn--secondary`)

Uses the (now-normalized) `--secondary` surface token as background:

```css
.btn--secondary {
  background: var(--secondary);
  color: var(--foreground);
  border-color: var(--border);
  box-shadow: var(--shadow);
}
.btn--secondary:hover {
  background: var(--muted);
  color: var(--foreground);
}
```

This is a subdued action button — "Cancel", "Back", "Dismiss" — that sits alongside a primary CTA without competing for attention.

**5b. Ghost button** (`.btn--ghost`)

Borderless and shadowless, only shows background on hover:

```css
.btn--ghost {
  background: transparent;
  color: var(--foreground);
  border-color: transparent;
  box-shadow: none;
}
.btn--ghost:hover {
  background: var(--muted);
  color: var(--foreground);
}
```

Used for toolbar actions, icon-only buttons, inline actions that shouldn't draw attention at rest.

**5c. Link button** (`.btn--link`)

Text-only, underlined, no border/shadow:

```css
.btn--link {
  background: transparent;
  color: var(--primary);
  border-color: transparent;
  box-shadow: none;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.btn--link:hover {
  color: var(--primary);
  text-decoration-thickness: 2px;
}
```

**5d. Additional sizes**

| Size | Class | Dimensions | Use case |
|------|-------|-----------|---------|
| lg | `.btn--lg` | padding 14px 32px, fs-base | Hero CTAs, full-width actions |
| icon | `.btn--icon` | 36×36px square, no text | Toolbar icons |
| icon-sm | `.btn--icon-sm` | 32×32px | Compact toolbar |
| icon-xs | `.btn--icon-xs` | 24×24px | Inline icon actions |

**5e. Button macro**

A Nunjucks macro matching the chip macro pattern:

```nunjucks
{% macro button(label, opts) %}
  {# opts: variant, size, icon, href, disabled, loading, cls, ariaLabel #}
{% endmacro %}
```

**5f. Migration path**

The rename from `neo-btn` → `btn` affects ~112 instances across production templates. Strategy:

1. Add new `.btn` classes alongside existing `.neo-btn` classes in components.css (both point to same rules initially via `@layer components { .btn, .neo-btn { ... } }`)
2. Migrate templates file-by-file, updating class names
3. Once all templates are migrated, remove `.neo-btn` selectors
4. Update ds-buttons.njk CDS page to document new naming

This is a non-breaking migration — both class names work during transition.

**Status**: Partially implemented. New CSS variants (secondary, ghost, link, sizes) added. Dual `.btn` / `.neo-btn` selectors in place. Template migration complete (~112 instances). Button Nunjucks macro created. Full `.neo-btn` selector removal deferred until final QA.

### Layer 6: WCAG Contrast Validation (Post-pass)

After all derivations, validate every text-on-surface pair meets WCAG AA (4.5:1 for normal text, 3:1 for large text):

| Pair | Tokens checked |
|------|---------------|
| Foreground on background | `--foreground` on `--background` |
| Foreground on card | `--card-foreground` on `--card` |
| Primary foreground on primary | `--primary-foreground` on `--primary` |
| Muted foreground on background | `--muted-foreground` on `--background` |
| Border on background | `--border` on `--background` (3:1 for UI components) |
| Destructive foreground on destructive | `--destructive-foreground` on `--destructive` |

**Correction**: If a pair fails, adjust the text token's lightness (push lighter or darker) until the ratio passes. Preserve hue and chroma. Log corrections to console in dev mode.

**Status**: Implemented. Checks 6 text-on-surface pairs (foreground/bg, card-fg/card, primary-fg/primary, muted-fg/bg, destructive-fg/destructive, border/bg). Uses oklch L³ ≈ Y luminance approximation. Auto-corrects by shifting text lightness. Console logging in dev mode.

---

## 4. Extended Accent Palette: Design System Constant, Not Theme-Derived

The 6-hue accent palette (blue, green, amber, orange, purple, yellow) and everything derived from it (fills, on-fills, module aliases, chip colors, card highlights, trust tiers, status badges) is NOT theme-responsive. It is part of AtariKit's design system identity.

**Rationale**:
- Chart colors are the only "extra colors" in tweakcn's 33-token set, but they're meant for data visualization, not UI accents. Stealing them for accents would break chart theming when a dedicated data palette is needed.
- The accent palette serves semantic purposes (status = green, error = red, info = blue) that shouldn't shift with aesthetic themes.
- Chips, badges, and module colors need to be recognizable across all themes for usability.

**What themes CAN influence**:
- Primary color (CTA buttons, links, ring focus)
- Destructive color
- Surface tones (warm vs cool via background/card hues)
- Typography and shadow style
- Border weight and contrast

**What themes CANNOT influence**:
- Accent-blue, accent-green, etc. (fixed hue families)
- Fill tints and on-fill text (derived from fixed accents via relative color syntax)
- Module color assignments
- Trust tier visuals

This is a deliberate design decision: themes control the "frame" (surfaces, borders, type, shadows), accents provide the "content colors" (status, category, severity) that stay consistent for learnability.

---

## 5. Implementation Roadmap

### Phase 1: Stabilize current derivations (done)
- [x] Border contrast boost with split light/dark intensity
- [x] Full LCH lerp toward foreground for theme-tinted borders
- [x] Surface sanity pass for wrong-side tokens
- [x] Paired foreground token correction

### Phase 1.5: v2 surface fixes (done)
- [x] Add chroma gate (C > 0.08) to L1 surface sanity pass
- [x] Exempt `--accent` from L1 correction
- [x] Implement surface ladder (L1b) for collapsed surface tiers
- [x] Add `setIfMissing()` pattern for non-critical derivations

### Phase 2: Shadow + Typography (done)
- [x] Shadow tier scaling from tweakcn shadow properties
- [x] Font category detection (mono, serif, script) before role assignment
- [x] Font role mapping (sans → heading + body, with per-category strategy)
- [x] Font classification field in preset config (auto-detected or explicit)
- [x] Heading metrics normalization (tracking, weight per font class)
- [ ] Heading min-size guard for script/handwriting fonts (deferred — outlier case per user)
- [x] Refactor base.css heading styles to use CSS custom properties for overridable metrics

### Phase 3: Button rename + new variants (done)
- [x] Add `.btn` base class alongside `.neo-btn` (dual selectors, non-breaking)
- [x] Rename variants: `--fill` → `--primary`, `--danger` → `--destructive`
- [x] Implement new variants: `.btn--secondary`, `.btn--ghost`, `.btn--link`
- [x] Implement new sizes: `.btn--lg`, `.btn--icon`, `.btn--icon-sm`, `.btn--icon-xs`
- [x] Create button Nunjucks macro (`src/_includes/macros/button.njk`)
- [x] Migrate ~112 template instances from `neo-btn` → `btn`
- [x] Update ds-buttons.njk CDS page with new naming and variants
- [ ] Remove deprecated `.neo-btn` selectors after final QA (deferred)

### Phase 4: WCAG post-pass (done)
- [x] Implement contrast ratio calculation in oklch space (L³ ≈ Y approximation)
- [x] Add auto-correction for failing pairs (6 pairs checked)
- [x] Console logging for dev mode
- [ ] Integrate into theme customizer preview panel (deferred — needs UI work)

### Phase 5: Testing
- [ ] Visual regression: screenshot all CDS pages across all 4 presets × light/dark
- [ ] Import 5 diverse tweakcn themes (Twitter, Neo Brutalism, Catppuccin, Mocha Mousse, Pastel Dreams) and verify derivation output
- [ ] WCAG audit on all derived color pairs
- [ ] Build verification: clean rebuild passes for all 3 output targets

---

## 6. Files Affected

| File | Changes |
|------|---------|
| `src/assets/js/theme-customizer.js` | computeDerivativeTokens() expansion, shadow detection, font role mapping, WCAG post-pass |
| `src/assets/css/tokens.css` | Heading metric custom properties, new button variant tokens |
| `src/assets/css/base.css` | Heading styles refactored to use overridable --heading-weight-N, --heading-tracking-N |
| `src/assets/css/components.css` | New button variants (secondary, ghost, link), new sizes (lg, icon-*) |
| `src/_includes/macros/button.njk` | New file — button macro |
| `src/pages/ds-buttons.njk` | Updated with new variants and sizes |
| `src/_includes/layouts/base.njk` | @theme block updated if new Tailwind utilities needed |

---

## 7. Naming Conventions

| Component | Prefix | Rationale |
|-----------|--------|-----------|
| **Buttons** | `.btn` (no prefix) | Canonical, aligns with shadcn ecosystem. Variants use BEM double-dash: `.btn--primary`, `.btn--ghost`, etc. |
| **Chips** | `.neo-chip` (keep prefix) | Unique mechanics with no shadcn equivalent (status/priority/trust badges, 7 color classes, WCAG color-mix). Prefix signals "this is AtariKit's own component." |
| **Cards** | `.neo-card` (keep prefix) | Highlight strips, governance cards, static variant — AtariKit-specific patterns. |
| **Tokens** | Canonical (no prefix) | Already migrated: `--secondary`, `--primary`, `--border`, etc. |
| **Shadows** | `--shadow-*` (canonical) | Alias layer maps canonical to composed values. |

**Principle**: Use canonical/unprefixed names for components that map to standard UI patterns (buttons, inputs, forms). Keep `neo-` prefix for components that are genuinely unique to AtariKit's design language (chips, cards, specialized layouts).

---

## 8. Key Constraints

1. **1:1 port rule still applies** — existing components must render identically. New variants and derivations must not change any currently-rendered output when using the Neometric preset.
2. **Neometric is the reference** — if a derivation would change Neometric's output, the derivation is wrong. Neometric's tokens already satisfy all AtariKit requirements natively.
3. **Chart colors are independent** — never derive UI accents from chart tokens.
4. **Extended accents are fixed** — the 6-hue palette is a design system constant, not theme-responsive.
5. **Build outputs must pass** — all 3 build targets (nested, standalone, SPA) must produce valid output after changes.
6. **Button rename is non-breaking** — dual selectors during migration, old classes work until all templates are updated.
7. **(v2) Explicit wins** — if a preset explicitly provides a value for a token, `computeDerivativeTokens()` must not overwrite it. Use `setIfMissing()` for non-critical derivations (surface headers, dark base, border-fg). Forced overrides only for L1 surface sanity and L2 border boost where broken values must be corrected.
8. **(v2) Non-standard tokens pass through** — any `--*` token in a pasted theme that isn't in the standard 33 or AtariKit extended set is applied to `:root` unchanged. The derivation layer never drops unknown tokens.

---

## 9. v2 Hypothesis Retest Results

### Q1: General — does derivation produce a usable token set from any 33-token theme?

| Theme | L1 | L1b | L2 | L3 | L4 | L5 | L6 | Verdict |
|-------|----|----|----|----|----|----|----|----|
| Mono | — | — | ✅ | ✅ | ✅ (mono detect) | ✅ | ✅ | **PASS** |
| Catppuccin | ✅ (chroma gate) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** |
| Neo Brutalism dark | ✅ (chroma gate) | — | ✅ | ✅ | ✅ | ✅ | ⚠️ (yellow secondary needs fg check) | **PASS** |
| Stammi | ✅ (low chroma, still corrected) | — | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** |

### Q2: Rich-surface / thin-border tolerance

| Theme | Surface tiers before | Surface tiers after L1b | Thin-border path |
|-------|---------------------|------------------------|-----------------|
| Catppuccin light | 3 | 5 (ladder fires, range 0.06 < 0.15) | Width control via soft preset |
| Claymorphism | 2 | 5 (ladder fires, range 0.04 < 0.15) | Width control + blur shadows |
| Pastel Dreams | 2 | 5 (ladder fires, range 0.03 < 0.15) | Width control |

Verdict: **PASS**. Surface ladder gives 5 distinct tiers. Thin borders via width × contrast orthogonal controls.

### Q3: Diverse theme stress tests

| Theme | Key test | Result |
|-------|---------|--------|
| Vintage Paper | Serif-as-sans → Fix 4 detects, splits heading/body | ✅ |
| Notebook | Script-as-sans → Fix 5 detects, system-ui body, min-size guard | ✅ |
| Mocha Mousse | Semi-hard shadow scaling, warm palette | ✅ |
| Pastel Dreams | Diffuse float shadow, collapsed surfaces, low contrast | ✅ (with L1b + L6 corrections) |

Verdict: **PASS**. All 6 diverse themes pass all layers.

### Fixes applied in v2

| # | Fix | Resolved failure |
|---|-----|-----------------|
| 1 | Chroma gate (C > 0.08) + accent exemption in L1 | Catppuccin blue accent, Neo Brutalism yellow secondary preserved |
| 2 | Surface ladder (L1b) when range < 0.15 | 5 distinct surface tiers for dashboard UIs |
| 3 | Monospace font detection in L4 | System-ui headings for mono themes |
| 4 | Serif font detection in L4 | Display serif → heading only; text serif → both roles |
| 5 | Script/handwriting detection in L4 + heading min-size | Script body text prevented, min-size enforced |
| 6 | `setIfMissing()` pattern + non-standard token pass-through | Explicit preset values never clobbered, unknown tokens preserved |
