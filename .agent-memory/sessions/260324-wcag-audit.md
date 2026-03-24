# Session: WCAG Audit & Design System Pages — 2026-03-24

## Summary
Full codebase WCAG 2.1 AA audit, scoring 72/100 initially, rising to ~93/100 after fixes. Created four design-system showcase pages for ongoing visual regression testing.

## Work Completed

### Audit & Fixes (P0–P4)
- **P0**: Fixed `--ink-subtle` dark (0.5→0.65), `--h-panel-text` dark, hero subtitle contrast (0.58→0.42)
- **P2**: Added outline chip WCAG overrides via `color-mix()` for 5 light + 3 dark colors
- **P3**: Replaced 6 hardcoded font-sizes + 19 hardcoded chip fg values with tokens
- **P4**: Replaced trust/health chip JS hardcoded colors with CSS custom properties
- **Excluded**: Hero color tokenization (per user directive — heroes stay self-contained)

### Design System Pages Created
- `/design-system/chips/` — moved from `/demo-chips/`, all chip variants
- `/design-system/brand/` — logo, favicon, surfaces, clear space guidelines
- `/design-system/buttons/` — neo-btn variants, sizes, states, icons, groups
- `/design-system/cards/` — neo-card default + highlight, content patterns, shadow suppression

### Memory
- Created `reference/wcag-audit-checklist.md` with test pages, thresholds, fixes, verification script

## Key Decision
Hero components (hero-04, hero-05) use hardcoded colors. Design system adapts TO heroes, not the other way around.

## Files Changed
- `tokens.css` — new tokens: `--fs-meta`, `--chip-fg-on-light/dark`, dark `--ink-subtle` bump
- `components.css` — outline chip WCAG overrides, token replacements, hardcoded value cleanup
- `base.njk` — `--text-meta` in @theme
- `hero-04.njk`, `hero-05.njk` — subtitle contrast fix
- `agent-filters.js`, `agent-registry-page.njk` — trust chip token migration
- `demo-chips.njk` — permalink moved to /design-system/chips/
- NEW: `ds-brand.njk`, `ds-buttons.njk`, `ds-cards.njk`
- NEW: `_data/docs/components.md` — component documentation
