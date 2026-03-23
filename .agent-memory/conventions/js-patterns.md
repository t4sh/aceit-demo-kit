---
id: conventions/js-patterns
type: convention
title: JavaScript Conventions
description: >-
  AtariKit namespace, event delegation, SPA lifecycle events, no inline handlers, module registration pattern.
tags: [javascript, conventions, namespace, spa, events]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## AtariKit Namespace

All 16 JS modules register on `window.AtariKit.*`. No global function pollution.

## Event Delegation

All click/input/change handlers use delegated `document.addEventListener()`. **No inline `onclick`, `oninput`, `onchange` attributes** in templates. This was an explicit correction from Ashish during audit fixes.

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

## 16 Modules

agent-filters, job-board-filters, theme-customizer, theme-toggle, search, live-feed, module-filter, flip-display, mobile-menu, nav-scroll, observer, countup, view-transitions, reveal, icons, torchlight.
