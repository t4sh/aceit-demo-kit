---
id: project/migration-philosophy
type: project
title: Atari-Kit Migration Philosophy
description: >-
  Core approach for pre-version to atari-kit migration. No refactoring — exact 1:1 CSS/HTML port with @layer separation and data extraction.
tags: [atari-kit, migration, philosophy]
created: 2026-03-22
updated: 2026-03-23
status: archived
---

The atari-kit migration from pre-version/index.html is a **faithful port, not a refactor**.

**What changes:**
- CSS moves into `@layer base/components/utilities` files (tokens.css, base.css, components.css, utilities.css)
- Inline content becomes Nunjucks data files (JSON) + templates (.njk)
- Hash router becomes 11ty page routes (individual .njk pages)
- Tailwind v4 browser build with `@theme` block maps CSS vars to utility classes

**What stays identical:**
- Every CSS property value (font-size, weight, tracking, line-height, colors, shadows, borders, spacing)
- Every visual treatment (neo-brutalist borders, hard shadows, chip styling, card structure)
- The page-bg multi-layer background (hatch, dots, kebab, barcode, ghost text, shapes)
- The full neo-chip system (sizes, intents, semantic colors, status/priority variants)
- The full neo-card system (3px border, 2px radius, 4px shadow, hover states)

**Why:** The pre-version is the design source of truth. Ashish approved the visual. The atari-kit adds engineering structure (SSG, components, data separation) without changing a single pixel.

**How to apply:** When comparing, extract EXACT CSS values from pre-version and verify each one in atari-kit. Do not "approximate" or "clean up" values.
