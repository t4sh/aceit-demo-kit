---
id: reference/architecture
type: reference
title: Atarikit Architecture Reference
description: >-
  11ty v3 + Nunjucks + Tailwind v4 stack, Terser+LightningCSS build, 28 pages, 21 sections, 15 JS modules.
tags: [atarikit, architecture, eleventy, tailwind, nunjucks]
created: 2026-03-22
updated: 2026-03-23
status: active
---

## Tech Stack
- **SSG:** 11ty v3 + Nunjucks
- **CSS:** Tailwind v4 (browser build via CDN), custom `@layer base, components, utilities`, oklch() color system
- **Design:** Neo-brutalist — hard shadows, variable-width borders, uppercase headings, Inter Tight + Hubot Sans + JetBrains Mono
- **JS:** Vanilla, all modules on `window.AtariKit.*` namespace, SPA-aware via custom events

## File Structure
```
src/
├── pages/              # 28 Nunjucks page templates (+ admin/, dashboard/ subdirs)
├── _includes/
│   ├── layouts/        # base.njk (@theme block, scripts), page.njk (nav+main+footer)
│   ├── sections/       # 21 components: hero(3), nav(2), footer(2), cta(2), jobs(3), agents(4), features, modules, stats, governance, protocol
│   └── macros/         # chip.njk, heroicon.njk
├── _data/              # 14 global JSON + pages/ subdir (2 page-specific)
└── assets/
    ├── css/            # tokens.css, base.css, components.css, utilities.css (all @layer)
    ├── js/             # 15 modules: theme-toggle, theme-customizer, agent-filters, job-board-filters, mobile-menu, module-filter, flip-display, live-feed, countup, reveal, observer, search, icons, torchlight, view-transitions
    └── images/         # krawler-logo.svg, krawler-favicon.svg
scripts/
└── inline-build.mjs   # Flatten + SPA + Terser JS + LightningCSS min/prefix
_plan/                  # Strategic brief, functional spec, prompt templates
out/                    # 11ty nested output (untouched)
out-standalone/         # Flat HTML files
out-spa/                # app.html + gzip (~120 KB)
```

## Build Scripts (package.json)
- `npm run dev` — 11ty serve on :3000 with livereload
- `npm run build` — 11ty compile to /out/
- `npm run build:standalone` — Flatten to /out-standalone/
- `npm run build:spa` — Single-file SPA to /out-spa/
- `npm run build:all` — build + build:standalone
- `npm run clean` — rm -rf out out-standalone out-spa
- `npm run reset` — clean + build:all + build:spa + dev

## Dependencies
- **devDependencies:** @11ty/eleventy ^3.0.0, browserslist, lightningcss ^1.32.0, markdown-it ^14.0.0, terser ^5.46.1
- **dependencies:** @tailwindcss/browser ^4.2.2, mime-types

## Key Patterns

### CSS Architecture
- **Tailwind @theme:** `base.njk` registers custom properties that generate utilities
- **CSS layers:** `@layer base, components, utilities` — **CRITICAL:** `position: fixed` and `z-index` for overlays must be declared **outside** `@layer` with `!important` — the SPA's Tailwind browser CDN compiles at runtime and may assign different layer precedence
- **Token architecture:** tokens.css (`:root` + `html.dark`) → components.css → base.css
- **Neo tokens as source of truth:** `--shadow-neo-*` defined with values, `--shadow-*` aliases point one-way
- **Border tokens:** `--border-width-sm/md/lg` scale. Templates use `.border-neo-base` / `.border-neo-thin`
- **shadcn/ui aliases:** Bottom of tokens.css maps to shadcn naming

### Component Naming
- **BEM with double-dash modifiers:** `neo-btn--fill`, `neo-chip--tinted`, `neo-card--highlight`
- **Prefix strategy:** `neo-*` = reusable design system primitives; unprefixed = page-specific
- **Chip system:** 4 sizes, 3 intents, 7 colors, WCAG contrast fixes via `color-mix()`

### JavaScript Patterns
- **AtariKit namespace:** All modules register on `window.AtariKit.*`
- **Event delegation:** Delegated `document.addEventListener('click')` instead of inline `onclick`
- **SPA lifecycle events:** `atari-kit:page-loaded` / `atari-kit:before-page-unload` — SPA build only
- **Theme customizer:** Bottom bar with presets, shadow/border/radius — `neo-*` localStorage keys
