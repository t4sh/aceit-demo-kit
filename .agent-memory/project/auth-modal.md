---
id: project/auth-modal
type: project
title: "Auth Modal & Dashboard Flow"
description: >-
  Sign-in modal on MY DASHBOARD click, navigates to /dashboard/ with hero-05. Auth is cosmetic (no backend).
tags: [auth, modal, dashboard, hero-05, nav-03]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## Auth Modal (`auth-modal.js`)

Modeled after the Cmd+K command palette pattern in `search.js`:

- **Trigger:** `[data-action="open-auth-modal"]` click (event delegation on `document`)
- **Structure:** Fixed backdrop + dialog box (420px, `--surface-card` bg, neo shadow)
- **Fields:** Email, password (with eye toggle), forgot password link, T&C checkbox (required)
- **Submit:** Checks T&C, then `window.location.href = '/dashboard/'`
- **Close:** Escape key, backdrop click
- **Namespace:** `window.AtariKit.authModal = { open, close }`
- **SPA cleanup:** Listens for `proto-kit:before-page-unload`

## Nav Button

Desktop (nav-03 col-right): `neo-btn neo-btn--sm` with inline `--h-panel-text` color.
Mobile (mobile-menu): `neo-btn neo-btn--fill neo-btn--sm`.

**Scrolled-state fix:** CSS `!important` overrides inline styles:
```css
#main-nav.nav-scrolled .nav-03-cta {
  color: var(--border) !important;
  border-color: var(--border) !important;
  box-shadow: var(--shadow-neo) !important;
  background: transparent !important;
}
```

## Hero-05 (`hero-05.njk`)

Same 3-column structure as hero-04. Dashboard-themed:
- Headline: "WELCOME." / Subtitle: "YOUR AGENT COMMAND CENTER"
- Stats: Agents (12 Active), Uptime (99.97%), Tasks Today (1,247), Status (All Green)
- Right panel: ghost "DB", emblem "D", module "DASH-01"
- Shorter min-height: `min(70dvh - 4rem, 640px)` vs hero-04's `min(100dvh - 4rem, 900px)`

## Dashboard Page

- Uses `navVariant: nav-03` (matches homepage, shows MY DASHBOARD in hero state)
- Hero data passed via front-matter YAML
- Placeholder section retained below hero for progressive replacement
