---
id: project/token-system
type: project
title: Token System Architecture
description: >-
  Dual token system: neo canonical to shadcn aliases, border-width scale, shadow variants, inline specificity rules, utility classes.
tags: [atari-kit, tokens, shadows, borders, shadcn, css]
created: 2026-03-23
updated: 2026-03-23
status: active
---

## Shadow Tokens (tokens.css `:root`)
Neo tokens are the **source of truth** (hardcoded values). Shadcn aliases point one-way to them:
```css
--shadow-neo-sm:    2px 2px 0 var(--border);
--shadow-neo:       4px 4px 0 var(--border);
--shadow-neo-md:    3px 3px 0 var(--border);
--shadow-neo-hover: 6px 6px 0 var(--border);
--shadow-neo-lg:    8px 8px 0 oklch(0 0 0 / 0.2);

/* Aliases (one-way, no circular refs) */
--shadow-sm:    var(--shadow-neo-sm);
--shadow-base:  var(--shadow-neo);
--shadow:       var(--shadow-neo);
--shadow-md:    var(--shadow-neo-md);
--shadow-hover: var(--shadow-neo-hover);
--shadow-lg:    var(--shadow-neo-lg);
--shadow-hard:  var(--shadow-neo-hover);
```

## Border Width Tokens (tokens.css `:root`)
```css
--border-width-sm: 1px;
--border-width-md: 2px;
--border-width-lg: 3px;
--border-width-thin: var(--border-width-md);  /* alias -> 2px */
--border-width-base: var(--border-width-lg);   /* alias -> 3px */
```

## Inline Style Specificity Rule
`style.setProperty()` overrides both `:root` and `:root.dark` CSS rules. When theme customizer sets shadow inline, it must set BOTH shadcn aliases AND neo canonical tokens explicitly. This is why SHADOW_STYLES has ~20 entries per variant — it covers every token that components.css might read.

## Border Utility Classes (utilities.css)
```css
.border-neo-base  { border-width: var(--border-width-base); }
.border-neo-thin  { border-width: var(--border-width-thin); }
.border-b-neo-base { border-bottom-width: var(--border-width-base); }
.border-t-neo-base { border-top-width: var(--border-width-base); }
.border-l-neo-base { border-left-width: var(--border-width-base); }
.border-r-neo-base { border-right-width: var(--border-width-base); }
```

## Template Migration (completed 2026-03-23)
All hardcoded `border-3`, `border-[3px]`, and `border-2 border-border` in .njk templates replaced with `border-neo-base` / `border-neo-thin`. Exceptions preserved: `border-2 border-transparent` (inactive toggles), `border-2 border-warm-200` (decorative), `border-2 border-border-subtle` (inline code).

## Reverse Map: SHADCN_TO_CANONICAL
In theme-customizer.js, maps shadcn alias names to canonical canonical token(s) so inline style overrides propagate correctly. E.g., setting `--primary` also sets `--accent-primary`.

## computeDerivativeTokens()
Generates canonical tokens from preset core values (e.g., ghost-ink layers, surface-hover, border-subtle from base border color).
