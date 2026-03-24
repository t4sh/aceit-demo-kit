---
id: sessions/250325-spa-fixes
type: session
title: "SPA Bug Fixes, Chrome MCP Workflow, npm Platform Guard"
description: >-
  Fixed 4 SPA bugs (nested main, nav-scroll, auth redirect, convertLinksToHash regex),
  established Chrome MCP-first debugging convention, added npm platform-binary guard rule.
tags: [spa, bugfix, nav-scroll, auth-modal, convertLinksToHash, chrome-mcp, npm, lightningcss]
source: claude-app
created: 2026-03-25
status: complete
---

## SPA Bugs Fixed

### 1. Nested `<main>` broke SPA content extraction
- **Root cause:** `dashboard-feed.njk` and `user-detail.njk` had inner `<main>` tags; SPA regex `/<main[^>]*>([\s\S]*?)<\/main>/i` (non-greedy) matched wrong closing tag
- **Fix:** Changed inner `<main>` to `<div>` with descriptive classes (`dash-feed-center`, `user-detail-center`)

### 2. Nav always white in SPA
- **Root cause:** `nav-scroll.js` was one-shot IIFE, never re-initialized on SPA page transitions
- **Fix:** Extracted `init()` function, re-run on `proto-kit:page-loaded` event, cleanup on `proto-kit:before-page-unload`

### 3. Dashboard route not found from auth modal
- **Root cause:** `auth-modal.js` used `window.location.href = '/dashboard/'` (full navigation) instead of hash routing
- **Fix:** SPA detection: `location.pathname.indexOf('app.html')` check → `location.hash = '/dashboard/'`

### 4. Nav profile badge not appearing after login (THE BIG ONE)
- **Root cause:** `convertLinksToHash` regex `/href=["'](\/[^"'#]*?)["']/g` allowed mismatched quotes — matched `href="/user/'` crossing from HTML attribute into JS string literal, breaking `nav-profile.js` IIFE entirely
- **Fix:** Separate regexes for `"` and `'` quoted attributes
- **Bonus:** Also fixed long-standing Terser warning `Unexpected token name «nav»`

## Nav Profile Badge Styling
- Badge background: `var(--surface)` instead of `transparent`
- Badge border/name/chevron: use design tokens instead of hardcoded oklch

## Chrome MCP-First Convention
- User corrected: stop using Puppeteer (can't reach localhost) and JSDOM (missing APIs)
- Updated CLAUDE.md rule #7, browser-verification convention, localhost-screenshots skill
- Decision matrix: Chrome MCP for debugging/quick screenshots, Playwright for systematic multi-breakpoint

## npm Platform Binary Guard
- **Root cause of Vercel deploy failure:** Previous session ran `npm install lightningcss-linux-arm64-gnu` explicitly, adding it as direct `dependency` — fails on x64 deploy
- **Rule added:** NEVER `npm install` platform-specific native binaries. Parent packages declare them as `optionalDependencies` — npm resolves automatically.
- Updated: `feedback/build-pipeline.md` (rule #8), `conventions/browser-verification.md`

## Files Modified
- `scripts/inline-build.mjs` — convertLinksToHash regex fix
- `src/_includes/sections/dashboard/dashboard-feed.njk` — inner `<main>` → `<div>`
- `src/_includes/sections/users/user-detail.njk` — inner `<main>` → `<div>`
- `src/assets/js/nav-scroll.js` — full rewrite for SPA lifecycle
- `src/assets/js/auth-modal.js` — SPA-aware dashboard redirect
- `src/assets/js/nav-profile.js` — design token colors, SPA redirect
- `CLAUDE.md` — rule #7 (Chrome MCP first)
- `.npmrc` — created (engine-strict=true)
