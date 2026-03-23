---
id: feedback/code-style
type: feedback
title: Code Style Preferences
description: >-
  Prefer Tailwind over custom CSS, tokens over hardcoded values, neo-* naming convention, build script for output transforms.
tags: [code-style, tailwind, tokens, naming]
created: 2026-03-22
updated: 2026-03-23
status: active
---

Prefer Tailwind utilities over custom CSS classes when Tailwind can handle it natively. Don't duplicate what Tailwind already does.

**Why:** Ashish explicitly said "let Tailwind v4's @container and the revised container utility handle these" when custom `.container-content` duplicated Tailwind functionality.

**How to apply:**
- Use `@theme` to register custom properties, which generates native Tailwind utilities
- Replace arbitrary values (`max-w-[1120px]`) with registered tokens (`max-w-content`)
- Use design tokens (`var(--shadow-hard)`) over hardcoded values (`6px 6px 0`)
- Use `.border-neo-base` / `.border-neo-thin` instead of hardcoded `border-2` / `border-3` in templates
- All output transformations (flattening, link rewriting) go in build script, never in source templates
- This is a 1:1 port — pixel parity matters. Don't "improve" the design, just systematize it.
- All theme variables use `neo-*` prefix for consistency (localStorage, CSS tokens, preset keys)
- When user says a name, double-check spelling (e.g., "lumanist" was corrected to "luminist")
