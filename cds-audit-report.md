# Crucent Design System — Audit Report

**Date:** 2026-03-24
**Pages reviewed:** 5 (Index, Brand, Buttons, Cards, Chips)
**Components reviewed:** 3 (neo-btn, neo-card, neo-chip)
**Issues found:** 9
**Score: 90 / 100**

---

## 1 — Naming Consistency

| # | Issue | Affected | Severity | Recommendation |
|---|-------|----------|----------|----------------|
| N1 | Chip **sizes** use single hyphen (`neo-chip-xs`, `neo-chip-sm`) while **intents** and **colors** use double hyphen (`neo-chip--tinted`, `neo-chip--red`) | `components.css`, all chip demo markup | P3 — Convention | Adopt BEM throughout: rename sizes to `neo-chip--xs`, `neo-chip--sm`, `neo-chip--md`, `neo-chip--lg`. This is a breaking change — update markup + CSS together. |
| N2 | Status chips mix single-hyphen class chains (`neo-chip-status-open`) — inconsistent with BEM modifier convention (`--`) | `components.css` L317-330, `demo-chips.njk` | P3 — Convention | These are semantic shortcuts, not BEM modifiers. **Acceptable as-is** — document the convention. |
| N3 | Trust/priority chips also use single hyphen (`neo-chip-trust-gold`, `neo-chip-priority-hot`) — same pattern as status | `components.css` L364-406 | P3 — Convention | Same ruling: semantic shortcuts. **Acceptable** if documented. |

**Summary:** The size ↔ modifier BEM inconsistency (N1) is the only real naming issue. Status/trust/priority chips (N2, N3) follow a consistent "semantic shortcut" pattern that should simply be documented.

---

## 2 — Token Coverage

| # | File | Line(s) | Hardcoded Value | Fix | Severity |
|---|------|---------|-----------------|-----|----------|
| T1 | `ds-brand.njk` | 164, 165 | `text-[9px]` (Tailwind arbitrary) | Replace with `text-caption` — maps to `--fs-caption: 0.5625rem` (= 9px) | P1 |
| T2 | `ds-brand.njk` | 162 | `p-[28px]` (Tailwind arbitrary) | Replace with `p-7` — Tailwind's 1.75rem = 28px | P1 |
| T3 | `ds-brand.njk` | 55, 126, 130, 134 | `style="filter: brightness(0) invert(1)"` | Replace with `style="filter: var(--ghost-img-filter)"` — the token already exists in `tokens.css` and handles dark mode properly | P2 |
| T4 | `ds-cards.njk` | 75, 79 | Inline `--highlight-color: oklch(...)` | **Acceptable** — demo-only custom color showcase; these intentionally demonstrate the override API | Info |
| T5 | `components.css` | 80-81 | `gap: 8px`, `padding: 12px 24px` in `.neo-btn` | These are raw px values instead of token references. Consider `gap: var(--spacing-2)` / `padding: var(--spacing-3) var(--spacing-6)` if spacing tokens exist, or document them as component-internal constants. | P3 |

---

## 3 — Component Completeness

### neo-btn (Buttons)

| Criterion | Coverage | Demo Page | Score |
|-----------|----------|-----------|-------|
| Variants (outline, fill) | ✅ Both shown | Sections 1–2 | 10/10 |
| Sizes (base, sm, xs) | ✅ All three | Section 1 | 10/10 |
| States (default, hover, active, disabled, aria-disabled, focus-visible) | ✅ All shown | Sections 3, 7 | 10/10 |
| With icons (Lucide) | ✅ Multiple combos | Section 4 | 10/10 |
| As `<a>` link | ✅ Demonstrated | Section 5 | 10/10 |
| Button groups | ✅ Form + toolbar + destructive | Section 6 | 10/10 |
| Dark mode | ✅ fill:hover override defined | CSS L139-143 | 10/10 |
| **Missing: loading state** | ❌ No spinner / loading variant exists | — | —2 |
| **Missing: danger / destructive variant** | ⚠️ No `neo-btn--danger` class | Section 6 text says "Confirm Delete" but uses regular fill | —1 |

**Button score: 8/10**

### neo-card (Cards)

| Criterion | Coverage | Demo Page | Score |
|-----------|----------|-----------|-------|
| Base card + hover lift | ✅ | Section 1 | 10/10 |
| Highlight variants (7 colors) | ✅ | Section 2 | 10/10 |
| Custom highlight via `--highlight-color` | ✅ | Section 3 | 10/10 |
| Content patterns (stat, job, governance) | ✅ | Section 4 | 10/10 |
| Card + table | ✅ | Section 5 | 10/10 |
| Chip shadow suppression inside cards | ✅ | Section 6 | 10/10 |
| Padding reference | ✅ | Section 7 | 10/10 |
| Dark mode | ✅ tokens swap via `html.dark` | — | 10/10 |
| **Missing: clickable/interactive card** | ⚠️ All cards are static containers; no `<a>` or `tabindex` card demo | — | —1 |

**Card score: 9/10**

### neo-chip (Chips)

| Criterion | Coverage | Demo Page | Score |
|-----------|----------|-----------|-------|
| Sizes (xs, sm, md, lg) | ✅ | Section 1 | 10/10 |
| Intents × 7 colors (outline, tinted, solid) | ✅ 3 × 7 matrix | Section 2 | 10/10 |
| On page bg + on card surface | ✅ Every section dual-tested | Sections 1–6 | 10/10 |
| Status badges (14 statuses) | ✅ | Section 3 | 10/10 |
| Priority badges (4 levels) | ✅ | Section 4 | 10/10 |
| Trust tier badges (gold, certified, sandbox) | ✅ | Section 5 | 10/10 |
| Macro-generated (`chip.njk`) | ✅ | Section 6 | 10/10 |
| Audit log table context | ✅ | Section 7 | 10/10 |
| WCAG overrides (color-mix) | ✅ Outline + tinted, light + dark | CSS L290-313 | 10/10 |
| Dark mode | ✅ Full dark overrides | CSS L271-277, L307-313, L348-361 | 10/10 |
| **Missing: icon chips demo in all sizes** | ⚠️ Only one icon chip shown via macro | Section 6 | —1 |

**Chip score: 9/10**

---

## 4 — WCAG 2.1 AA Contrast

All WCAG fixes from the 2026-03-24 audit session remain applied:

| Check | Status | Notes |
|-------|--------|-------|
| `--ink-subtle` dark mode (4.69:1 on surface) | ✅ Pass | Bumped `0.5 → 0.65` |
| Hero subtitle contrast | ✅ Pass | `0.58 → 0.42` applied |
| Outline chip text (light — yellow/amber/green/orange/red) | ✅ Pass | `color-mix()` darkening |
| Outline chip text (dark — purple/blue/red) | ✅ Pass | `color-mix()` brightening |
| Fill button text on accent bg | ✅ Pass | Uses `--accent-primary-fg` |
| Card highlight strip visibility | ✅ Pass | 4px strip uses full-chroma accent colors |
| Disabled button contrast | ⚠️ Marginal | `opacity: 0.5` can compound to below 3.0:1 for outline variant on light bg |
| Status chip text on colored bg | ✅ Pass | `--chip-fg-on-light` / `--chip-fg-on-dark` properly assigned |

---

## 5 — Brand Page Specific

| # | Issue | Line(s) | Fix |
|---|-------|---------|-----|
| B1 | Hardcoded `brightness(0) invert(1)` filter | 55, 126, 130, 134 | Use `var(--ghost-img-filter)` token (same as T3) |
| B2 | Arbitrary `text-[9px]` | 164–165 | `text-caption` (same as T1) |
| B3 | Arbitrary `p-[28px]` | 162 | `p-7` (same as T2) |
| B4 | No dark mode surface color swatches | — | **Suggested enhancement:** Add dark-mode color swatch row showing `--surface` / `--surface-card` / `--ink` / `--ink-muted` in their dark values |

---

## 6 — Index Page (TOC)

| Check | Status |
|-------|--------|
| Links to all 4 demo pages | ✅ |
| Highlight colors match page themes | ✅ (amber → brand, green → buttons, blue → cards, purple → chips) |
| Audit notes card with WCAG thresholds | ✅ |
| Back navigation on child pages | ✅ All 4 pages have ← Back link |

No issues found on the index page.

---

## Priority Actions

### P1 — Fix Now (3 items)

1. **T1 + T2:** Replace `text-[9px]` → `text-caption` and `p-[28px]` → `p-7` in `ds-brand.njk` (lines 162–165).
2. **T3 / B1:** Replace 4× hardcoded `filter: brightness(0) invert(1)` → `filter: var(--ghost-img-filter)` in `ds-brand.njk`.

### P2 — Add to Backlog (3 items)

3. **Loading state:** Add a `neo-btn--loading` variant with a spinner icon and `pointer-events: none`.
4. **Danger button:** Add `neo-btn--danger` (red fill) for destructive actions — currently using generic fill for "Confirm Delete."
5. **Interactive card demo:** Add a clickable card example (`<a class="neo-card">`) to the cards page.

### P3 — Document / Defer (3 items)

6. **BEM size naming (N1):** Document or migrate `neo-chip-xs` → `neo-chip--xs`. Breaking change — schedule for next major version.
7. **Button component px values (T5):** Document `gap: 8px` / `padding` as intentional component-internal constants, or add spacing tokens.
8. **Dark mode brand swatches (B4):** Add a dark-mode token swatch section to the brand demo page.
