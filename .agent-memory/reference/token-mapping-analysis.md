---
id: reference/token-mapping-analysis
type: reference
title: Token Mapping Analysis — Standard vs Neometric vs Fubatalist
description: >-
  Three-way token comparison: Standard Default (shadcn/basecoat/tweakcn 33-token set) vs Neometric (Crucent extended) vs proposed Fubatalist. CDS page at /cds/token-map/.
tags: [tokens, mapping, shadcn, basecoat, tweakcn, neometric, fubatalist, redistribution, oklch, relative-color]
created: 2026-03-24
updated: 2026-03-24
status: active
---

## Standard Default Token Set (33 tokens)

shadcn/ui, Basecoat, and tweakcn share an **identical 33-token structure** with 100% name compatibility. Only color values and implementation differ.

### Breakdown
- **16 color pairs** (base + foreground): background, foreground, card, card-foreground, primary, primary-foreground, secondary, secondary-foreground, muted, muted-foreground, accent, accent-foreground, destructive, destructive-foreground, popover, popover-foreground
- **3 structural tokens**: border, input, ring
- **8 sidebar tokens**: sidebar-background, sidebar-foreground, sidebar-primary, sidebar-primary-foreground, sidebar-accent, sidebar-accent-foreground, sidebar-border, sidebar-ring
- **5 chart colors**: chart-1 through chart-5
- **1 radius**: radius

## Token Rename (COMPLETED — branch: token-rename-prototype)

### Phase 1–5: Canonical → Standard Default Rename
54 source files, 868 insertions / 890 deletions. All builds pass (159 files).

| Before (canonical) | After (standard) | Refs |
|---|---|---|
| `--surface` / `bg-surface` | `--background` / `bg-background` | ~170 |
| `--surface-card` / `bg-surface-card` | `--card` / `bg-card` | ~125 |
| `--surface-alt` / `bg-surface-alt` | `--secondary` / `bg-secondary` | ~60 |
| `--surface-hover` | `--muted` | ~2 |
| `--ink` / `text-ink` | `--foreground` / `text-foreground` | ~685 |
| `--ink-muted` / `text-ink-muted` | `--muted-foreground` / `text-muted-foreground` | ~620 |
| `--accent-primary` / `bg-accent-primary` | `--primary` / `bg-primary` | ~50 |
| `--accent-primary-fg` | `--primary-foreground` | ~10 |
| `--accent-red` | `--destructive` | ~22 |
| `--border-muted` | `--input` | ~8 |
| `--surface-inverse` | `--background-inverse` | ~15 |

### Stays Extended (not renamed)
`--ink-subtle`, `--border-subtle`, `--border-fg`, `--accent-blue/green/amber/orange/purple/yellow`, `--fill-*`, `--module-*`, `--warm-*`, `--trust-*`, `--shadow-neo-*`, `--h-*` (hero), animation/z-index/spacing tokens.

### Alias Block Reduction
Before: ~50 alias lines mapping canonical→shadcn names.
After: ~15 lines (only derived tokens like `--card-foreground: var(--foreground)`).

### Theme Customizer Simplification
SHADCN_TO_CANONICAL reverse map: most entries now empty (standard names ARE the canonical names). Only `--muted-foreground → [--ink-subtle]` and chart→stats mappings remain active.

## Color Derivation Strategy (CSS Relative Color Syntax)

### Problem
~78 hand-tuned extended color tokens (39 light + 39 dark) with massive overlap:
- `--accent-blue` = `--module-mrp` (identical oklch values)
- `--accent-green` = `--module-hr` (identical)
- `--accent-amber` = `--module-finance` (identical)
- `--destructive` = `--module-procurement` (identical)
- `--accent-purple` = `--module-erp` (identical)
- `--accent-orange` = `--module-crm` (identical)
- Every `--fill-*` = same hue at L:0.97, C:~0.015
- Every `--module-*-text` = same hue at lower L and C

### Solution: oklch Relative Color Syntax
CSS `oklch(from var(--base) L C h)` derives variants from any base color.

Three derivation recipes:

| Variant | Recipe | Purpose |
|---|---|---|
| `--fill-*` | `oklch(from base 0.97 0.015 h)` | Ultra-light tint for chip/badge bg |
| `--accent-*-fg` | `oklch(from base 0.95/0.20 0.02 h)` | Text ON the accent bg |
| `--on-fill-*` | `oklch(from base calc(l - 0.20) calc(c - 0.05) h)` | WCAG text on fill tint bg |

### Result
Before: 78 hand-tuned tokens (39 light + 39 dark)
After: 12 hand-tuned base + everything else derived
Dark mode: only override 6 base accents; all fills/fg/on-fill auto-adjust.

### Hue Families (6 bases cover everything)
- Blue (~264): accent-blue, module-mrp, module-analytics, fill-blue, hero-flip-a
- Green (~145): accent-green, module-hr, fill-green, surface-header-alt-green
- Amber (~85): accent-amber, module-finance, fill-amber, warm palette
- Red (~25): destructive, module-procurement, fill-red
- Purple (~295): accent-purple, module-erp, fill-purple
- Orange (~45): accent-orange, module-crm, fill-orange

### Exceptions (keep custom)
- Chip fg tokens (context-specific contrast)
- 4 unique-hue modules: logistics (195), quality (350), analytics (blue darker), devops (desaturated)
- Trust tiers (semantic, may consolidate later)
- Hero-04 palette (scoped, not theme-swappable)

### Prototype File
See `reference/color-derivation-prototype.css` for full working CSS.

### Browser Support
oklch relative color syntax: Chrome 119+, Safari 16.4+, Firefox 128+. All evergreens.

## Key Files
- `src/pages/ds-token-map.njk` — The CDS page
- `src/assets/css/tokens.css` — All token definitions (light + dark)
- `src/_includes/layouts/base.njk` — @theme block mapping tokens to Tailwind
- `src/assets/js/theme-customizer.js` — Preset application + derivative computation
- `.agent-memory/reference/color-derivation-prototype.css` — Derivation prototype

## Next Steps
1. Build before/after visual comparison (hardcoded vs derived colors)
2. Wire derivation into tokens.css
3. Create Fubatalist preset (standard-only proof)
4. Update ds-token-map.njk with derivation patterns
