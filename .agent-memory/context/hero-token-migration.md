---
id: context/hero-token-migration
type: context
title: Hero-04 Token Migration — --h-* to shadcn canonical
description: >-
  Complete mapping for replacing 16 scoped --h-* tokens with shadcn canonical
  names + 7 new extended tokens. Hatching kept with new names.
tags: [hero, tokens, migration, shadcn, canonical, hatching]
created: 2026-03-25
updated: 2026-03-25
status: active
expires: 2026-04-08
---

## Token Mapping: --h-* → canonical

### Direct replacements (use existing standard tokens)

| Old `--h-*` token | New canonical | Notes |
|---|---|---|
| `--h-bg` | `--background` | Values identical: oklch(0.96 0.008 75) |
| `--h-sidebar` | `--sidebar` | Values identical: oklch(0.93 0.01 75) |
| `--h-text` | `--foreground` | Values identical: oklch(0.20 0 0) |
| `--h-text-muted` | `--muted-foreground` | Value changes: 0.40→0.58 L (hybrid is lighter, but current tokens.css already has 0.42) — keep current value |
| `--h-border` | `--border` | Current hero --h-border matches hybrid --border exactly |

### New extended tokens (replace scoped --h-* with theme-participatory names)

| Old `--h-*` token | New extended token | Light value | Dark value | Derivation |
|---|---|---|---|---|
| `--h-gold` | `--gold` | `color-mix(in oklch, var(--primary) 35%, var(--muted-foreground))` | `color-mix(in oklch, var(--primary) 45%, var(--muted-foreground))` | Derived from primary — theme-responsive |
| `--h-gold-50` | `--gold` at 50% opacity | (use Tailwind `text-gold/50` or `oklch(from var(--gold) l c h / 0.5)`) | same | Derived from --gold |
| `--h-ghost` | `--panel-overlay` | `oklch(0 0 0 / 0.08)` | `oklch(0 0 0 / 0.15)` | Decorative ghost text opacity |
| `--h-panel-text` | `--panel-foreground` | `var(--primary)` | `oklch(0.13 0 0)` | Module reference text on accent panel |
| `--h-backdrop-left` | `--hero-backdrop-left` | `oklch(0.88 0.015 75)` | `oklch(0.09 0 0)` | Left column hatch fill |
| `--h-backdrop-right` | `--hero-backdrop-right` | `oklch(0.45 0.20 25)` | `oklch(0.40 0.20 25)` | Right column hatch fill |
| `--h-hatch-left` | `--hero-hatch-left` | `oklch(0.80 0.025 75 / 0.45)` | `oklch(0.35 0.03 75 / 0.55)` | Left column hatch line color |
| `--h-hatch-right` | `--hero-hatch-right` | `oklch(0.35 0.18 25 / 0.35)` | `oklch(0.28 0.16 25 / 0.35)` | Right column hatch line color |
| `--h-hatch-spacing` | `--hero-hatch-spacing` | `10px` | `10px` | Hatch line spacing |
| `--h-hatch-width` | `--hero-hatch-width` | `1px` | `1px` | Hatch line width |

### Tokens eliminated (hardcoded oklch values in hero-04.njk become token refs)

| Old hardcoded value | New token reference |
|---|---|
| `oklch(0.55 0.22 25)` (badge border, headline dot, right panel bg) | `var(--primary)` / `bg-primary` |
| `oklch(0.42 0 0)` (stat labels) | `text-muted-foreground` |

### New extended tokens from hybrid.html (not hero-specific, used by other sections too)

| Token | Purpose | Light | Dark |
|---|---|---|---|
| `--surface-invert` | Dark surface (steps, ticker) | `oklch(0.15 0 0)` | `oklch(0.13 0 0)` |
| `--surface-invert-muted` | Light text on inverted surface | `oklch(1 0 0 / 0.5)` | `oklch(1 0 0 / 0.5)` |
| `--primary-hover` | Button hover state | `oklch(0.48 0.20 25)` | same |
| `--code` | SDK code block bg | `oklch(0.10 0 0)` | `oklch(0.10 0 0)` |
| `--code-header` | Code block header bg | `oklch(0.14 0 0)` | `oklch(0.14 0 0)` |

## Files to modify

1. **tokens.css** — Delete all 16 `--h-*` definitions (light + dark). Add 7 new extended tokens: `--gold`, `--panel-overlay`, `--panel-foreground`, `--hero-backdrop-left/right`, `--hero-hatch-left/right/spacing/width`.
2. **hero-04.njk** — Replace all `style="color: var(--h-*)"` with Tailwind classes or new token refs.
3. **hero-05.njk** — Same pattern as hero-04.
4. **nav-03.njk** — Replace `var(--h-bg, ...)` → `var(--background)`, `var(--h-gold, ...)` → `var(--gold)`, `var(--h-panel-text, ...)` → `var(--panel-foreground)`, `var(--h-sidebar, ...)` → `var(--sidebar)`, `var(--h-text, ...)` → `var(--foreground)`.
5. **nav-profile.js** — Replace `var(--h-panel-text, ...)` → `var(--panel-foreground)`.
6. **components.css** — Replace `--h-hatch-left/right` → `--hero-hatch-left/right`, `--h-backdrop-left/right` → `--hero-backdrop-left/right`.
7. **base.njk (@theme block)** — Register new extended tokens if needed for Tailwind utility generation.

## Impact assessment

- **index.njk** (home page): Uses hero-04 + nav-03. Directly affected.
- **dashboard/index.njk**: Uses hero-05 + nav-03. Directly affected.
- **All other pages**: Use nav-01 (not nav-03) and no hero. NOT affected.
- **Theme customizer**: No impact — hero tokens are not part of the preset system (they're scoped decoration). The new `--gold` and `--panel-foreground` being derived from `--primary` means they'll auto-adjust when presets change.
