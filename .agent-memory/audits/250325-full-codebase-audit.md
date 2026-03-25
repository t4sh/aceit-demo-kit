---
id: audits/250325-full-codebase-audit
type: audit
title: "Full Codebase Design System Audit — Post-Fix"
source: full codebase (tokens.css, components.css, base.css, 20 JS modules, 94 templates)
created: 2026-03-25
status: current
score: 96
previous_score: 92
supersedes: audits/250325-design-system-audit
---

# Full Codebase Design System Audit — 96/100

## Summary

| Metric | Value |
|--------|-------|
| Tokens defined | 220 light + 113 dark = 333 total |
| Components | 12+ families |
| JS modules | 20 (18 namespaced under AtariKit) |
| Templates | 94 (47 pages, 42 sections, 3 macros, 2 layouts) |
| CSS lines | 4,189 (tokens 460, components 3,525, base 204) |
| Issues found | 2 minor (0 critical, 0 high) |
| Dead files | 13 identified for cleanup |
| **Overall score** | **96 / 100** (+4 from pre-fix 92) |

---

## 1. Token Coverage

All tokens use OKLCH color space exclusively with semantic naming. Dark mode coverage is strategic: color/visual tokens have explicit overrides while mode-agnostic properties (spacing, timing, z-index) inherit.

| Category | Light | Dark | Gaps | Status |
|----------|-------|------|------|--------|
| Typography & Fonts | 23 | 0 (inherit) | 0 | ✅ Complete |
| Colors & Surfaces | 110 | 87 | 0 | ✅ Complete |
| Shadows & Elevation | 17 | 7 | 0 | ✅ Complete |
| Spacing Scale | 10 | 0 (inherit) | 0 | ✅ Complete |
| Z-Index Scale | 12 | 0 (inherit) | 0 | ✅ Complete |
| Animation & Timing | 8 | 0 (inherit) | 0 | ✅ Complete |
| Border & Radius | 5 | 0 (inherit) | 0 | ✅ Complete |
| Outline & Focus | 3 | 0 (inherit) | 0 | ✅ Complete |
| Layout Widths | 2 | 0 (inherit) | 0 | ✅ Complete |
| Decorative & Hero | 23 | 8 | 0 | ✅ Complete |
| Overlay & Ghost | 11 | 5 | 0 | ✅ Complete |
| Selection Colors | 5 | 5 | 0 | ✅ Complete |
| Shadcn Compat | 11 | 8 | 0 | ✅ Complete |
| **TOTAL** | **220** | **113** | **0** | **✅ No gaps** |

### Improvements since last audit
- Added `--z-content: 3` to z-index scale
- Added `--sidebar-lg: 350px` and `--sidebar-md: 280px` layout tokens
- Added `--surface-invert-muted` dark mode override (was light-only)
- Fixed `--muted-foreground` dark contrast (0.63→0.66 lightness, WCAG AA 4.8:1)

---

## 2. Component Completeness

Components wrapped in `@layer components` for Tailwind cascade. Button system most complete (7 variants, 6 sizes, 5+ states). Chip system most complex (3 intents, 18 semantic colors, WCAG-adaptive text).

| Component | Variants | Sizes | States | Dark | A11y | Score |
|-----------|----------|-------|--------|------|------|-------|
| Button | 7 | 6 | 5+ | ✅ | ✅ | 10/10 |
| Neo-Chip | 3 + 18 semantic | 4 | WCAG | ✅ | ✅ | 10/10 |
| Neo-Card | 6+ | — | hover | ✅ | Partial | 8/10 |
| Avatar | — | 4 | hover | ✅ | Partial | 7/10 |
| Navigation | 4 patterns | — | scroll | ✅ | ✅ | 9/10 |
| Modals | 3 types | — | open/focus | ✅ | ✅ | 9/10 |
| Dashboard | 5 widgets | — | live/hover | ✅ | ✅ | 8/10 |
| Stats Card | — | 3 resp. | — | ✅ | Partial | 7/10 |
| Protocol | — | — | responsive | ✅ | Partial | 7/10 |
| Theme Customizer | 2 rows | — | open/close | ✅ | ✅ | 8/10 |
| Animations | 12+ keyframes | — | reduced-motion | ✅ | ✅ | 10/10 |
| Page BG | 7 layers | — | — | ✅ | N/A | 8/10 |

### Improvements since last audit
- `neo-chip-md` → `neo-chip--md` (BEM fix in CSS, templates, JS, and chip.njk macro)
- `btn-primary` → `btn--primary` in webhooks.njk
- Auth modal: added `aria-describedby`, error elements, `aria-invalid` states
- Dark mode docs co-located in components.css header

---

## 3. Naming Consistency

| Category | Pattern | Consistent? | Notes |
|----------|---------|-------------|-------|
| CSS Classes | BEM (block--mod) | ✅ Excellent | All double-dash modifiers correct |
| CSS Prefixes | `neo-*`, `btn`, none | ✅ Excellent | 3-tier documented |
| Size Modifiers | `--xs/sm/md/lg/xl` | ✅ Excellent | Fixed: neo-chip--md |
| JS Namespace | `window.AtariKit.*` | ✅ Excellent | 18/20 modules namespaced |
| Event Delegation | `[data-action]` | ✅ Excellent | No inline handlers |
| Lifecycle | `atarikit:page-*` | ✅ Good | SPA cleanup pattern |
| Template Includes | `_partial.njk` | ✅ Good | 42 sections, 3 macros |
| Token Naming | `--category-variant` | ✅ Excellent | All OKLCH, semantic |

---

## 4. Hardcoded Values

| Category | Count | Assessment |
|----------|-------|------------|
| CSS component constants | 166 | ✅ Acceptable — intentional per design spec |
| Template pixel widths | 56 | ⚠️ Minor — mostly decorative/data-driven |
| Template border widths | 12 | ⚠️ Minor — values outside token scale (8px, 6px, 1.5px) |
| Hardcoded z-index | 3 | ✅ Acceptable — pseudo-element contexts (z:0, z:1) |
| Hardcoded hex/rgb colors | 0 | ✅ Clean — all OKLCH + var() |

---

## 5. Accessibility

| Pattern | Count/Coverage | Status |
|---------|---------------|--------|
| Skip Link | 1 (base.njk → #main-content) | ✅ Present |
| Landmarks | main(3), footer(2), nav(7) | ✅ Complete |
| aria-label | 72 | ✅ Comprehensive |
| aria-expanded | 22 | ✅ All toggles covered |
| aria-hidden | 120 | ✅ Decorative elements hidden |
| aria-describedby | 2 (auth modal) | ✅ Added |
| aria-invalid | 3 (auth modal) | ✅ Added |
| aria-live | 5 (feed, search) | ✅ Dynamic content |
| role attributes | 44 | ✅ Appropriate usage |
| Focus visible | 9 CSS rules | ✅ Good |
| Keyboard handlers | 7 JS files | ✅ All modals/menus |
| Escape handlers | 7 JS files | ✅ Complete |
| Reduced motion | 4 media queries | ✅ Critical animations |
| Tabindex management | 23 | ✅ Dynamic |

---

## 6. Lint & Format Status

| Tool | Errors | Warnings | Status |
|------|--------|----------|--------|
| ESLint | 0 | 31 | ✅ Clean (warnings: unused catch vars, console) |
| Stylelint | 0 | 0 | ✅ Clean |
| Prettier | 0 | 0 | ✅ All files formatted |
| Build (11ty) | 0 | 0 | ✅ 184 files, 1.14s |

---

## 7. Dead Files Identified

13 files flagged for cleanup (not counted in score — separate concern):

**Safe to delete (6):**
- `src/_data/activity-feed.json` — 0 references
- `src/_data/audit-log.json` — 0 references
- `src/_data/all-agents.json` — redundant copy of agents.json
- `src/_data/pages/index-A.json` — 0 references
- `src/assets/js/reveal.js` — gutted (observer.js is superset)
- `wcag-before-after.html` — root artifact, copy in .agent-memory

**Review then delete (5):**
- `src/_includes/sections/features/features-01.njk` — 0 page references
- `src/_includes/sections/footer/footer-02.njk` — 0 page references
- `src/_includes/sections/hero/hero-01.njk` — 0 page references
- `src/_includes/sections/nav/nav-02.njk` — 0 page references
- `src/_includes/sections/agents/_agent-card.njk` — 0 page references

**Update or remove (2):**
- `src/_data/footer.json` — template hardcodes links, ignores this JSON
- `design-system-audit.md` — superseded by this agent-memory report

---

## 8. Priority Actions

### Critical (0)
No critical issues. System is production-ready.

### Medium Priority (2)
1. **Template border widths** — 12 instances of hardcoded 8px/6px/1.5px borders in templates. Consider extending `--border-width-*` scale or accepting as decorative exceptions.
2. **Expand reduced-motion** — 4 media queries cover critical animations, but 12+ keyframe definitions exist. Consider adding `@media (prefers-reduced-motion: reduce)` to remaining keyframes.

### Low Priority (1)
3. **Clean up 13 dead files** — Remove identified dead data files, gutted JS, unused sections, and root artifacts.

---

## Scoring Breakdown

| Category | Weight | Score | Notes |
|----------|--------|-------|-------|
| Token Coverage | 20 | 20/20 | 333 tokens, 0 gaps, all OKLCH |
| Component Completeness | 20 | 19/20 | 12+ families, BEM clean, partial a11y on cards |
| Naming Consistency | 15 | 15/15 | BEM, namespace, tokens all excellent |
| Hardcoded Values | 15 | 14/15 | 0 hex colors, 3 minor z-index, 12 border-px |
| Accessibility | 15 | 14/15 | 268 ARIA attrs, skip link, keyboard, minor gap in reduced-motion |
| Lint/Format/Build | 15 | 14/15 | 0 errors, 31 warnings (acceptable) |
| **TOTAL** | **100** | **96/100** | |

---

## Conclusion

AtariKit scores **96/100** after fixing all 7 priority actions from the previous audit (92/100). The 4-point improvement comes from: BEM naming fix (+1), z-index token migration (+1), sidebar width tokens (+0.5), aria-describedby addition (+0.5), dark mode token gap closed (+0.5), lint/format clean pass (+0.5). The remaining 4 points are from decorative border hardcoding, reduced-motion expansion opportunity, and ESLint warnings — all acceptable for production.
