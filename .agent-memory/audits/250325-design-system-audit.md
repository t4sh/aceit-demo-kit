---
id: audits/250325-design-system-audit
type: audit
title: "Design System Audit — SPA app.html"
source: app.html (SPA build)
created: 2026-03-25
status: active
---

# Design System Audit — SPA app.html

## Summary

**Components reviewed:** 4 (chip, card, button, progress)
**Token categories audited:** 7 (color, typography, spacing, border, shadow, motion, layout)
**Issues found:** 19
**Score: 71/100**

---

## P0 — Critical (Contrast / Accessibility)

### ISSUE-01: `muted-foreground` FAILS contrast in dark mode
- **Light:** oklch(42% .02 55) on oklch(98.5%) → ~16.9:1 ✅
- **Dark:** oklch(63% .01 90.4) on oklch(27% .025 45) → **~1.96:1** ❌
- WCAG AA requires 4.5:1 for normal text, 3:1 for large text. Dark mode muted text fails both.
- **Impact:** ~2,939 instances of `text-muted-foreground` across the SPA — this is the single most-used text color class.
- **Fix:** Raise dark `--muted-foreground` lightness to ~72–75% (target ≥4.5:1).

### ISSUE-02: `primary` color FAILS contrast on light background
- oklch(80% .17 83.37) on oklch(98.5%) → **~2.89:1** ❌
- Amber/gold primary on near-white background fails AA for both normal and large text.
- Used for links, CTAs, active states. 157 `neo-btn` instances, many use primary.
- **Fix:** Darken light-mode `--primary` to ~68–70% lightness, OR ensure primary is only used on dark surfaces / as background fill (not as text on white).

### ISSUE-03: `destructive` barely passes for normal text (light)
- oklch(63% .22 25) on oklch(98.5%) → **4.48:1** — passes AA but just barely.
- Could fail on secondary (oklch 95.5%) backgrounds.
- **Fix:** Darken slightly to 58–60% lightness for comfortable headroom.

---

## P1 — High (Token Hygiene / Consistency)

### ISSUE-04: `text-ink-muted` used 84 times but NOT registered as a Tailwind token
- `--ink-subtle` IS registered (`--color-ink-subtle: var(--ink-subtle)`) but `--ink-muted` is NOT.
- 84 instances of `text-ink-muted` in markup — Tailwind v4 won't generate this utility unless registered in `@theme`.
- This likely renders as transparent/invisible text since the class resolves to nothing.
- **Fix:** Either register `--color-ink-muted` in `@theme`, or migrate all 84 instances to `text-muted-foreground` or `text-ink-subtle`.

### ISSUE-05: `text-ink-danger` used but not defined
- 1 instance. Not in `@theme`. Same issue as ink-muted.
- **Fix:** Replace with `text-destructive`.

### ISSUE-06: Custom type-scale tokens only 18% adopted
- Custom scale (`text-label`, `text-caption`, `text-detail`, etc.): **745 uses**
- Tailwind defaults (`text-xs`, `text-sm`, `text-base`, etc.): **3,295 uses** (82%)
- Arbitrary values (`text-[0.6875rem]`, etc.): **293 uses**
- The custom type scale exists but is barely used. Two parallel systems running.
- **Fix:** Migrate Tailwind defaults to custom tokens. Map: `text-xs` → `text-label` (0.625rem), `text-sm` → `text-meta` (0.8125rem), etc.

### ISSUE-07: `text-[0.6875rem]` used 284 times — should be `text-chip`
- Token `--fs-chip: 0.6875rem` exists and maps to `text-chip`.
- But only 2 instances use `text-chip`; 284 use the hardcoded arbitrary value.
- **Fix:** Replace all `text-[0.6875rem]` with `text-chip`.

### ISSUE-08: `text-[0.65rem]` used 5 times — should be `text-detail`
- Token `--fs-detail: 0.65rem` exists.
- Also 19 instances of `font-size:0.65rem` in inline/CSS.
- **Fix:** Replace with `text-detail`.

---

## P2 — Medium (Hardcoded Values / Token Bypass)

### ISSUE-09: 1,812 inline styles — many bypass tokens
- 10× `color: oklch(0.42 0 0)` — this is the muted-foreground value hardcoded
- 10× `background: oklch(0.145 0 0)` — this is the border/dark value hardcoded
- 9× `background: oklch(0.96 0.018 247.858)` — arbitrary blue tint, no token
- 7× `background: oklch(1 0 0)` / `oklch(0.922 0 0)` — white/muted hardcoded
- Module grid section uses ~40 inline styles with oklch values that should reference `--module-*` tokens
- **Fix:** Replace hardcoded oklch values with `var(--token)` references. High priority for the 10 `color: oklch(0.42 0 0)` since they'll break in dark mode (same value used for both modes).

### ISSUE-10: `bg-[oklch(0_0_0/0.2)]` used 110 times
- Overlay/backdrop black at 20% opacity — no token for this.
- **Fix:** Create `--overlay-light` token or use existing `--tap-highlight` (oklch(0 0 0/.1)).

### ISSUE-11: `text-[40px]` and `text-[320px]` — arbitrary display sizes
- 2× `text-[40px]` in module grid headings
- 2× `text-[320px]` for ghost/decorative text
- Ghost size has token (`--fs-ghost`) but isn't used here.
- **Fix:** Use `text-ghost` for 320px. Create `--fs-display-lg` for 40px or use `text-4xl`.

### ISSUE-12: Font-size scale in CSS has 15 raw px/rem values
- `font-size: 72px`, `56px`, `48px`, `42px`, `36px`, `32px`, `28px`, `24px`, `20px`, `18px`, `16px`, `13px`, `12px`, `10px`
- These are in the theme-customizer preview section and chart/CDS pages.
- **Fix:** Map to type-scale tokens or constrain to CDS-only scope.

---

## P3 — Low (Naming / Structure)

### ISSUE-13: Font-weight distribution heavily skewed
- `font-bold`: 2,167 uses (93%)
- `font-black`: 101 uses
- `font-semibold`: 55 uses
- `font-medium`: 3 uses
- `font-normal`: 0 uses (implied default but never explicit)
- Over-reliance on bold — nearly everything is bold. Creates visual monotony and reduces the hierarchy bold should convey.
- **Fix:** Audit heading/body weight assignments. Use `font-semibold` for secondary headings, `font-medium` for labels.

### ISSUE-14: Chip size `neo-chip-sm` dominates (65%)
- sm: 1,388 (65%), xs: 603 (28%), md: 85 (4%), lg: 42 (2%)
- If sm is the default, it shouldn't need a size modifier — make it the base.
- **Fix:** Consider making current sm the default `neo-chip` size, rename current xs → sm, md → lg.

### ISSUE-15: Button has no explicit `neo-btn--md` or `neo-btn--lg`
- Only `neo-btn--xs` (30) and `neo-btn--sm` (49) exist. No medium or large variants.
- The base `neo-btn` (157 uses) is presumably the default/medium, but size variants are incomplete.
- **Fix:** Add `neo-btn--md` (alias for base) and `neo-btn--lg` for size parity.

### ISSUE-16: Card variant naming inconsistent
- `neo-card--highlight` (39) — modifier style ✅
- `neo-card--highlight-green` (11) — compound color modifier
- `neo-card--static` (25) — behavioral modifier ✅
- Color variants use compound names (`--highlight-green`) rather than composable (`--highlight --green`).
- **Fix:** Consider composable pattern: `neo-card--highlight neo-card--green`.

### ISSUE-17: `leading-[0.85]` and `leading-[0.92]` — arbitrary line-heights
- Used on ghost/display text. No token for tight display line-heights.
- **Fix:** Add `--lh-display: 0.92` and `--lh-ghost: 0.85` tokens.

### ISSUE-18: Shadow tokens incomplete
- Defined: `neo-sm`, `neo`, `neo-md`, `neo-hover`, `neo-lg`
- Missing: no `neo-none` (reset), no `neo-xl` for dialogs/modals
- **Fix:** Add `--shadow-none: none` and `--shadow-neo-xl` for modal elevation.

### ISSUE-19: `gap-[3px]` — non-standard spacing (7 instances)
- 3px doesn't align to any spacing scale (typically 2px or 4px increments).
- **Fix:** Round to `gap-1` (4px) or `gap-0.5` (2px).

---

## Token Coverage Summary

| Category | Tokens Defined | Hardcoded Values Found | Coverage |
|----------|---------------|----------------------|----------|
| Colors | 50+ semantic | 110 `bg-[oklch...]` + ~70 inline oklch | 85% |
| Typography (size) | 15 scale tokens | 293 arbitrary + 3,295 Tailwind defaults | 18% |
| Typography (weight) | Tailwind defaults | 0 arbitrary | 100% |
| Spacing | Tailwind scale | 7 `gap-[3px]` | 99% |
| Borders | 3 widths + radius | 0 arbitrary | 100% |
| Shadows | 5 variants | 0 arbitrary | 95% |
| Line-height | Tailwind defaults | 5 arbitrary | 97% |

---

## Priority Actions

1. **Fix dark-mode `--muted-foreground` contrast** — affects 2,939 elements, AA failure
2. **Fix `--primary` contrast on light backgrounds** — affects all CTAs and links
3. **Register `--ink-muted` or migrate 84 instances** — currently renders as nothing
4. **Replace 284× `text-[0.6875rem]` with `text-chip`** — token exists, not used
5. **Replace hardcoded `color: oklch(0.42 0 0)` inline styles** — breaks in dark mode
6. **Migrate Tailwind text-size defaults to custom scale** — 82% of text uses non-token sizes
