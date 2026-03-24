# AtariKit Design System Audit

**Date:** 2026-03-24
**Scope:** Full codebase — 4 CSS files, 29 pages, 24 sections, 16 JS modules
**Focus:** Text sizes, WCAG AA contrast, token coverage

---

## Summary

| Metric | Count |
|---|---|
| Components reviewed | 24 sections + 29 pages |
| WCAG contrast failures | 15 |
| WCAG contrast warnings | 3 |
| Hardcoded font-sizes (CSS) | 6 |
| Hardcoded font-sizes (templates) | ~13 arbitrary `text-[…]` values |
| Tailwind default text utilities | 47 files using `text-xs` through `text-6xl` |
| Hardcoded colors (outside tokens.css) | 70+ instances across CSS, templates, JS |
| **Overall score** | **72 / 100** |

---

## 1. WCAG 2.1 AA Contrast — Failures

79 fg/bg pairings checked programmatically (oklch → sRGB → relative luminance → contrast ratio).

### Critical Failures (ratio < 3:1)

| Mode | Ratio | Need | Foreground | Background | Where |
|---|---|---|---|---|---|
| DARK | 1.24:1 | 4.5:1 | `h-panel-text` | `surface-card` | Dark mode hero panel text unreadable |
| LIGHT | 1.74:1 | 3.0:1 | `accent-yellow` | `surface-card` | Yellow on white — decorative only? |
| LIGHT | 1.81:1 | 3.0:1 | `accent-primary` | `surface` | Primary gold on page bg (large text) |
| LIGHT | 2.02:1 | 3.0:1 | `accent-amber` | `surface-card` | Amber on white card |
| DARK | 2.53:1 | 4.5:1 | `ink-subtle` | `surface` | Subtle text on dark bg |
| DARK | 2.83:1 | 4.5:1 | `ink-subtle` | `surface-card` | Subtle text on dark card |

### Moderate Failures (ratio 3.0–4.5:1)

| Mode | Ratio | Need | Foreground | Background | Where |
|---|---|---|---|---|---|
| LIGHT | 3.00:1 | 4.5:1 | `accent-green` | `surface-card` | Green text on card |
| LIGHT | 3.11:1 | 4.5:1 | `accent-orange` | `surface-card` | Orange text on card |
| LIGHT | 3.30:1 | 4.5:1 | `h-panel-text` | `burnt-orange` | Hero panel text on burnt orange panel |
| LIGHT | 3.48:1 | 4.5:1 | `gray-058` (oklch 0.58) | `h-sidebar` | Panel label in hero-04/05 (small text!) |
| LIGHT | 3.81:1 | 4.5:1 | `gray-058` (oklch 0.58) | `h-bg` | Panel label in hero-04/05 (small text!) |
| LIGHT | 3.89:1 | 4.5:1 | `accent-red` | `surface-card` | Red text on white card |
| LIGHT | 4.02:1 | 4.5:1 | `h-gold` | `h-sidebar` | Gold text on hero sidebar |
| DARK | 4.34:1 | 4.5:1 | `ink-muted` | `surface` | Muted text on dark bg |
| LIGHT | 4.40:1 | 4.5:1 | `h-gold` | `h-bg` | Gold text on hero bg |

### Warnings (passing but fragile — within 15% of threshold)

| Mode | Ratio | Need | Foreground | Background |
|---|---|---|---|---|
| DARK | 4.85:1 | 4.5:1 | `ink-muted` | `surface-card` |
| LIGHT | 4.92:1 | 4.5:1 | `chip-fg-light` | `accent-blue` |
| LIGHT | 5.06:1 | 4.5:1 | `accent-blue` | `surface-card` |

---

## 2. Text Size Token Coverage

### Type Scale Tokens (defined in tokens.css)

| Token | Value | Purpose |
|---|---|---|
| `--fs-micro` | 0.5rem (8px) | Fine print, decorative counters |
| `--fs-caption` | 0.5625rem (9px) | Card badges, skill tags |
| `--fs-label` | 0.625rem (10px) | Filter chips, small labels |
| `--fs-detail` | 0.65rem (~10.4px) | Detail tables, chart labels |
| `--fs-chip` | 0.6875rem (11px) | Neo-chip base |
| `--fs-xs` | 0.75rem (12px) | Small text, meta info |
| `--fs-btn` | 0.875rem (14px) | Buttons, inputs |
| `--fs-body` | 1rem (16px) | Base body |
| `--fs-subhead` | 1.125rem (18px) | Sub-headings |
| `--fs-title` | 1.25rem (20px) | Card titles |
| `--fs-display` | 1.5rem (24px) | Section stats |
| `--fs-hero` | clamp(2rem, 4.5vw, 3.25rem) | Hero headline |
| `--fs-section` | clamp(2rem, 4vw, 3rem) | Section headlines |
| `--fs-ghost` | clamp(72px, 12vw, 140px) | Decorative ghost text |

### Hardcoded font-size in CSS (components.css)

| Line | Class | Value | Should Be |
|---|---|---|---|
| 1834 | `.tc-section__title` | `9px` | `var(--fs-caption)` |
| 1872 | `.tc-toggle-btn` | `11px` | `var(--fs-chip)` |
| 1946 | `.tc-radius-value` | `11px` | `var(--fs-chip)` |
| 1988 | `.tc-depth-value` | `11px` | `var(--fs-chip)` |
| 1998 | `.tc-reset-btn` | `11px !important` | `var(--fs-chip)` |
| 2162 | `.auth-modal-title` | `1.5rem` | `var(--fs-display)` |

### Hardcoded text-[…] in Templates

| File | Line(s) | Value | Token Equivalent |
|---|---|---|---|
| `_agent-card.njk` | 39, 64, 68, 72 | `text-[0.6875rem]` | `--fs-chip` — needs Tailwind utility |
| `job-detail.njk` | 157, 169, 181, 206, 225 | `text-[0.65rem]` | `--fs-detail` — needs Tailwind utility |
| `job-board-01.njk` | 116 | `text-[0.6875rem]` | `--fs-chip` |
| `hero-04.njk` | 112 | `text-[13px]` | No token — gap in scale between `--fs-xs` (12px) and `--fs-btn` (14px) |
| `hero-05.njk` | 95 | `text-[13px]` | Same gap — needs `--fs-meta` or similar |
| `hero-04.njk` | 152 | `text-[40px]` | Decorative — acceptable exception |
| `hero-05.njk` | 134 | `text-[40px]` | Decorative — acceptable exception |

### Missing Tailwind Utility Mapping

The `@theme` block in `base.njk` maps `--fs-*` tokens to Tailwind `--text-*` utilities, but templates still use raw `text-[value]` instead of the mapped utilities. Tokens like `--fs-chip` and `--fs-detail` should be consumable as `text-chip` and `text-detail` in templates.

---

## 3. Hardcoded Colors (Token Bypass)

### Hero / Nav Sections (highest concentration)

The `oklch(0.55 0.22 25)` burnt-orange value appears **16+ times** across hero-04, hero-05, and nav-03 as raw inline values. This color is not tokenized in `:root` — it should be `--h-accent` or similar.

The `oklch(0.58 0 0)` gray appears in hero-04 and hero-05 for panel labels but has no token — should be `--h-label` or reuse `--h-text-muted` (currently 0.40, a different shade).

| Location | Instances | Colors |
|---|---|---|
| `hero-04.njk` | 10 | `oklch(0.55 0.22 25)`, `oklch(0.58 0 0)`, `oklch(0 0 0 / 0.2–0.35)` |
| `hero-05.njk` | 9 | Same palette — direct copy from hero-04 |
| `nav-03.njk` | 2 | `oklch(0.55 0.22 25)` for right panel and border |
| `components.css` | 24 | Chip fg colors, nav hover colors, job filter colors |
| `theme-customizer.js` | 40+ | Theme preset definitions (acceptable — these ARE the values) |
| `agent-filters.js` | 3 | Trust tier colors duplicated from tokens |
| `agent-registry-page.njk` | 3 | Trust tier colors duplicated from tokens |

### Acceptable Exceptions

- `theme-customizer.js` preset definitions: These define override values — hardcoded by nature.
- `base.njk` meta theme-color: Browser requirement, must be literal.
- Favicon SVG fills: Static asset, acceptable.
- Dynamic template interpolation (`{{ job.module.color }}`): Data-driven, sourced from `_data/`.

---

## 4. Component Completeness

| Component | Tokens | States | Dark Mode | Docs | Score |
|---|---|---|---|---|---|
| `neo-card` | ✅ | ✅ hover | ✅ | ❌ | 8/10 |
| `neo-btn` | ✅ | ✅ hover/active/disabled | ✅ | ❌ | 8/10 |
| `neo-chip` | ⚠️ hardcoded fg | ✅ | ✅ | ❌ | 6/10 |
| `nav-03` | ⚠️ hardcoded colors | ✅ scrolled/mobile | ✅ | ❌ | 5/10 |
| `hero-04` | ⚠️ hardcoded colors + sizes | ✅ | ✅ | ❌ | 5/10 |
| `hero-05` | ⚠️ hardcoded colors + sizes | ✅ | ✅ | ❌ | 5/10 |
| `auth-modal` | ⚠️ hardcoded title size | ✅ | ✅ | ❌ | 6/10 |
| Theme customizer | ⚠️ hardcoded sizes | ✅ | ✅ | ❌ | 6/10 |
| Job filter chips | ⚠️ hardcoded fg colors | ✅ | ✅ | ❌ | 6/10 |
| Trust tier badges | ⚠️ duplicated in JS | ✅ | ✅ | ❌ | 6/10 |

---

## 5. Priority Actions

### P0 — Critical WCAG Failures

1. **Dark mode `h-panel-text` on `surface-card` (1.24:1):** `--h-panel-text` in dark mode is `oklch(0.13 0 0)` — nearly black on a dark card. Needs to flip to a light value in dark mode, e.g., `oklch(0.92 0 0)`.

2. **`ink-subtle` in dark mode (2.53–2.83:1):** At `oklch(0.5 0.01 75)` it's too dim on dark surfaces. Bump to `oklch(0.60 0.01 75)` minimum.

3. **Panel label gray `oklch(0.58 0 0)` in hero-04/05 (3.48–3.81:1 on small text):** At 13px this text needs 4.5:1. Either darken to ~`oklch(0.45 0 0)` or increase to 16px+.

### P1 — Hero Color Tokenization

4. **Create `--h-accent: oklch(0.55 0.22 25)`** with a dark mode override. Replace all 16+ raw instances in hero-04, hero-05, and nav-03.

5. **Create `--h-label: oklch(0.45 0 0)`** (darkened from 0.58 for WCAG compliance). Replace all `oklch(0.58 0 0)` instances.

6. **Review `accent-primary` (gold) on light bg (1.81:1 for large text):** Only used for decorative/large headings — document as decorative-only or darken to `oklch(0.72 0.17 83)`.

### P2 — Typography Token Hygiene

7. **Register `text-chip` and `text-detail` in `@theme`** so templates can use `text-chip` instead of `text-[0.6875rem]`.

8. **Add `--fs-meta: 0.8125rem` (13px)** to fill the gap between `--fs-xs` (12px) and `--fs-btn` (14px), replacing `text-[13px]` in hero stats.

9. **Replace 6 hardcoded font-sizes in components.css** with `var(--fs-*)` tokens.

### P3 — Chip & Filter Color Tokens

10. **Promote chip-fg colors to tokens.css:** The `oklch(0.13 0.02 75)` and `oklch(0.99 0.003 85)` values appear 12 times in components.css. Define as `--chip-fg-on-light` and `--chip-fg-on-dark`.

11. **Remove trust-tier color duplication** in `agent-filters.js` and `agent-registry-page.njk` — reference CSS custom properties via `getComputedStyle()` instead.

### P4 — Documentation

12. No components have written documentation. Prioritize documenting `neo-card`, `neo-btn`, `neo-chip` (the three most-used primitives) with variants, states, and accessibility notes.
