---
id: conventions/js-patterns
type: convention
title: JavaScript Conventions
description: >-
  AtariKit namespace, event delegation, SPA lifecycle events, no inline handlers, module registration pattern.
tags: [javascript, conventions, namespace, spa, events]
source: claude-code
created: 2026-03-24
updated: 2026-03-26
status: active
---

## AtariKit Namespace

All 16 JS modules register on `window.AtariKit.*`. No global function pollution.

## Event Delegation

All click/input/change/error handlers use delegated `document.addEventListener()`. **No inline `onclick`, `oninput`, `onchange`, `onerror` attributes** anywhere in `src/`. This was an explicit correction from Ashish during audit fixes, completed in the v4-Polish merge (26 Mar 2026).

### Data Attribute Patterns
- **Filter chips:** `data-filter-action="remove-agent-filter"` + `data-filter-value="trust:sandbox"` (colon-separated type:value)
- **Image error fallback:** `data-hide-on-error` hides the image; `data-show-next` also reveals `nextElementSibling` (fallback initials)
- **Search results:** `data-action="close-palette"` on `<a>` tags
- **User actions:** `data-action="connect"` + `data-user-id="..."` on buttons

## SPA Lifecycle Events

The SPA build uses hash-based routing with custom lifecycle events:
- `atari-kit:page-loaded` — fired after SPA page content is swapped in
- `atari-kit:before-page-unload` — fired before current page is torn down

Modules that need cleanup or re-initialization should listen for these events.

## Module Pattern

Each JS file follows:
```js
(function () {
  'use strict';
  // ... module code ...
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.ModuleName = { publicApi };
})();
```

## Keyboard Accessibility

- Escape key dismisses all filter panels, modals, and overlays
- Search overlay: Cmd+K / Ctrl+K to open
- Theme customizer: close button + Escape

## Variable Style

Use `const`/`let` throughout. No `var` declarations. Enforced in v4-Polish merge.

## 16 Modules

agent-filters, job-board-filters, theme-customizer, theme-toggle, search, live-feed, module-filter, flip-display, mobile-menu, nav-scroll, observer, countup, view-transitions, reveal, icons, torchlight.
