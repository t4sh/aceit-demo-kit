---
id: project/build-status
type: project
title: Build Status & Audit History
description: >-
  Five audits (95→78→93→92→96/100). Terser+LightningCSS optimization.
  3 build formats, 184 pages. SPA ~170 KB gzip.
tags: [atarikit, build, audit, optimization]
created: 2026-03-22
updated: 2026-03-26
status: active
---

## Build Architecture

Three-directory output via `inline-build.mjs`:

- `/out/` — 11ty native nested output (184 HTML files). **Never modified by build script.**
- `/out-standalone/` — Flat sibling `.html` files. Built by `node scripts/inline-build.mjs`.
- `/out-spa/` — Single `app.html` + gzip (~170 KB gzipped). Built by `node scripts/inline-build.mjs --spa`.

Build commands: `npm run build:all && npm run build:spa`

## Audit History

| Audit | Score | Status |
|-------|-------|--------|
| #1 Build audit | 95/100 | All P0-P3 resolved |
| #2 Build audit | 78/100 | All 22 issues fixed |
| #3 Build audit | 90→93/100 | All 5 nits fixed |
| #4 Design system (SPA) | 71/100 | Superseded by #5 |
| #5 Full codebase | 92→96/100 | All 7 actions fixed, 2 minor remain |

Latest audit: `.agent-memory/audits/250325-full-codebase-audit.md`

## Build Optimization — Terser + LightningCSS

Applies to standalone + SPA only (source untouched):
- **Terser** — JS minification (compress 2-pass, mangle with reserved globals)
- **LightningCSS** — CSS minification + vendor prefixing (last 2 versions)

| Output | Before | After | Change |
|--------|--------|-------|--------|
| SPA raw | 1,782 KB | ~1,500 KB | est. -16% |
| SPA gzip | ~220 KB | ~191 KB | est. -13% |
| Standalone total | 33.9 MB | ~23 MB | est. -32% |

## Lint Status (25 Mar 2026)
- ESLint: 0 errors, 31 warnings (acceptable — unused catch vars, console)
- Stylelint: 0 errors
- Prettier: all files formatted
- Build: 184 files, 1.14s, 0 errors

## Key Fixes Applied
- CSS @layer cascade conflict resolved (wrapped all custom CSS in `@layer`)
- SPA fixed-position overlays: `!important` outside `@layer` for theme customizer + Cmd+K search
- WCAG AA contrast on all chip color variants via `color-mix(in oklch)`
- Full event delegation (no inline onclick/oninput/onchange)
- AtariKit namespace on all 20 JS modules (18 namespaced, 2 utility)
- Escape key dismiss on filter panels
- Theme customizer cross-variable fix (shadow ↔ border independence)
- BEM naming fix: neo-chip--md, btn--primary (double-dash modifiers)
- z-index migration to --z-* tokens, sidebar widths to --sidebar-* tokens
- aria-describedby on auth modal form inputs
- button.njk macro: disabled attr only on <button>, not <a>
