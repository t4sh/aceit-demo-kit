---
id: project/build-status
type: project
title: Build Status & Audit History
description: >-
  Three audits (95→78→90→93/100, all resolved). Terser+LightningCSS optimization.
  3 build formats, 151 pages. SPA 120 KB gzip.
tags: [atarikit, build, audit, optimization]
created: 2026-03-22
updated: 2026-03-23
status: active
---

## Build Architecture

Three-directory output via `inline-build.mjs`:

- `/out/` — 11ty native nested output (151 HTML files). **Never modified by build script.**
- `/out-standalone/` — Flat sibling `.html` files. Built by `node scripts/inline-build.mjs`.
- `/out-spa/` — Single `app.html` + gzip (~120 KB gzipped). Built by `node scripts/inline-build.mjs --spa`.

Build commands: `npm run build:all && npm run build:spa`

## Audit History

| Audit | Score | Status |
|-------|-------|--------|
| #1 | 95/100 | All P0-P3 resolved |
| #2 | 78/100 | All 22 issues fixed |
| #3 | 90→93/100 | All 5 nits fixed |

## Build Optimization — Terser + LightningCSS

Applies to standalone + SPA only (source untouched):
- **Terser** — JS minification (compress 2-pass, mangle with reserved globals)
- **LightningCSS** — CSS minification + vendor prefixing (last 2 versions)

| Output | Before | After | Change |
|--------|--------|-------|--------|
| SPA raw | 1,189 KB | 1,054 KB | -9.2% |
| SPA gzip | 138 KB | 120 KB | -13.0% |
| Standalone total | 33.9 MB | 22.8 MB | -32.7% |

## Key Fixes Applied
- CSS @layer cascade conflict resolved (wrapped all custom CSS in `@layer`)
- SPA fixed-position overlays: `!important` outside `@layer` for theme customizer + Cmd+K search
- WCAG AA contrast on all chip color variants via `color-mix(in oklch)`
- Full event delegation (no inline onclick/oninput/onchange)
- AtariKit namespace on all 15 JS modules
- Escape key dismiss on filter panels
- Theme customizer cross-variable fix (shadow ↔ border independence)
