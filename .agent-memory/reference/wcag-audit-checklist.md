# WCAG Audit Checklist & Design System Test Cases

## Test Pages

All pages live under `/cds/` (source: `src/pages/ds-*.njk` + `demo-chips.njk`).

| Page | Permalink | Source File | Tests |
|------|-----------|-------------|-------|
| Chips | `/cds/chips/` | `src/pages/demo-chips.njk` | All chip sizes, 3 intents × 7 colors, status/priority/trust badges, macro output |
| Brand | `/cds/brand/` | `src/pages/ds-brand.njk` | Logo wordmark + favicon at multiple sizes, on page/card/inverse/accent surfaces, inline favicon data-URIs |
| Buttons | `/cds/buttons/` | `src/pages/ds-buttons.njk` | Default/outline/fill variants, 3 sizes, disabled/aria-disabled states, icons, links, button groups, focus ring |
| Cards | `/cds/cards/` | `src/pages/ds-cards.njk` | Default, 7 highlight colors, custom highlight, stat/job/governance patterns, table card, shadow suppression, padding ref |

## WCAG 2.1 AA Contrast Thresholds

- **Normal text** (< 18pt / < 14pt bold): **4.5:1** minimum
- **Large text** (≥ 18pt / ≥ 14pt bold): **3.0:1** minimum
- **UI components / graphical objects**: **3.0:1** minimum

## Surfaces to Test Against

| Surface | Token | Light oklch | Dark oklch |
|---------|-------|-------------|------------|
| Page background | `--surface` | `oklch(0.965 0.002 85)` | `oklch(0.205 0.015 75)` |
| Card background | `--surface-card` | `oklch(0.985 0.002 85)` | `oklch(0.245 0.015 75)` |

## Known WCAG Fixes Applied (2026-03-24)

### P0 — Critical (were < 3.0:1)
- `--ink-subtle` dark mode bumped from `0.5` → `0.65` (now 4.69:1 on surface, 5.24:1 on card)
- `--h-panel-text` dark mode changed from `oklch(0.13 0 0)` → `oklch(0.92 0 0)`
- Hero subtitle text bumped from `oklch(0.58 0 0)` → `oklch(0.42 0 0)` (hero-04, hero-05)

### P2 — Outline Chip WCAG Overrides
Text color darkened/brightened via `color-mix()` for outline-intent chips:

**Light mode** (mix with black):
| Color | Mix % | Selector |
|-------|-------|----------|
| Yellow | 65% | `.neo-chip--yellow:not(.neo-chip--tinted):not(.neo-chip--solid)` |
| Amber | 70% | `.neo-chip--amber:not(...)` |
| Green | 80% | `.neo-chip--green:not(...)` |
| Orange | 80% | `.neo-chip--orange:not(...)` |
| Red | 90% | `.neo-chip--red:not(...)` |

**Dark mode** (mix with white):
| Color | Mix % | Selector |
|-------|-------|----------|
| Purple | 65% | `html.dark .neo-chip--purple:not(...)` |
| Blue | 80% | `html.dark .neo-chip--blue:not(...)` |
| Red | 95% | `html.dark .neo-chip--red:not(...)` |

### P3 — Token Consolidation
- 6 hardcoded font-sizes → token references (`--fs-caption`, `--fs-chip`, `--fs-display`)
- 19 hardcoded chip foreground oklch values → `var(--chip-fg-on-light)` / `var(--chip-fg-on-dark)`
- Trust/health chip colors in JS → CSS custom property references
- Added `--fs-meta` (13px) token for hero subtitles

## Verification Script

Use this Python snippet to verify oklch contrast ratios programmatically:

```python
import math

def oklch_to_srgb(L, C, H):
    """Convert oklch(L C H) → (r,g,b) 0-1 range."""
    h_rad = math.radians(H)
    a = C * math.cos(h_rad)
    b = C * math.sin(h_rad)
    # oklab → linear sRGB
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l = l_ ** 3; m = m_ ** 3; s = s_ ** 3
    r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    b_ = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return max(0, min(1, r)), max(0, min(1, g)), max(0, min(1, b_))

def relative_luminance(r, g, b):
    def linearize(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)

def contrast_ratio(L1, L2):
    lighter = max(L1, L2)
    darker = min(L1, L2)
    return (lighter + 0.05) / (darker + 0.05)
```

## Hero Colors — Excluded from Tokenization

Per project decision: hero components (hero-04, hero-05) use hardcoded `--h-*` colors.
Contrast fixes are applied inline. The design system should adapt TO hero components, not vice versa.

## Future Audit Checklist

When adding new components or pages, verify:
1. Run all design-system test pages in both light and dark mode
2. Check text contrast on both `--surface` and `--surface-card`
3. For chips: verify outline, tinted, and solid intents separately
4. For buttons: verify fill variant text against accent background
5. For cards: verify highlight strip visibility (3.0:1 against card bg)
6. Test disabled states — 50% opacity compounds contrast loss
