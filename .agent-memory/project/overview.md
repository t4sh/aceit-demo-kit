---
id: project/overview
type: project
title: Atarikit Project Overview
description: >-
  Neo-brutalist design system and component library. 11ty SSG, Tailwind v4, vanilla JS. Three build outputs.
tags: [atarikit, overview, design-system, neo-brutalist]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## What Atarikit Is

Atarikit is a **neo-brutalist design system** built as a full multi-page website showcasing an AI agent marketplace called "Krawler." It serves as both a working product UI and a portable component library.

## Product Domain

The Krawler marketplace features: agent registry with filtering/search (49+ agents), job board with multi-faceted filtering, organization and user profiles, agent guide/docs, API docs, certification, legal, network visualization, reputation system, and admin panels (audit, webhooks).

## Tech Stack

- **SSG:** Eleventy v3 + Nunjucks templates
- **CSS:** Tailwind v4 browser build, oklch() color system, `@layer base/components/utilities`
- **JS:** Vanilla ES modules, `window.AtariKit.*` namespace
- **Build:** Terser + LightningCSS minification
- **Node:** Requires >=24.0.0

## Design Language

Neo-brutalist aesthetic: hard shadows (configurable), thick borders (token-scaled), uppercase headings, Inter Tight + Hubot Sans + JetBrains Mono typography. Four theme presets (Neometric, Luminist, Dietro, Stammi) with live customizer.

## Build Outputs

1. **`/out/`** — 11ty nested output (dev, never modified by scripts)
2. **`/out-standalone/`** — Flat HTML files (portable, self-contained)
3. **`/out-spa/`** — Single `app.html` (~120 KB gzipped, hash-routed)

## Scale

29 page templates, 24 section components, 16 JS modules, 16 JSON data files, 4 CSS layer files.
