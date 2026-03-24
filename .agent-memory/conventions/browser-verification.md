---
id: conventions/browser-verification
type: convention
title: "Browser Screen Capture Pipeline — Session Startup"
description: >-
  Steps to verify the browser capture pipeline works at session start. Use Claude in Chrome MCP for live verification.
tags: [browser, verification, chrome, mcp, screenshot, dev-server]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## Session Startup Checklist

Run these steps at the start of every session to confirm the browser capture pipeline is operational.

### 1. Start Dev Server

```bash
# Use a fresh output dir — previous ones may be read-only
npx @11ty/eleventy --serve --port=3000 --output=_dev
```

Verify with:
```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
# Should return 200
```

### 2. Connect Chrome Extension

```
mcp__Claude_in_Chrome__tabs_context_mcp({ createIfEmpty: true })
```

- If extension is disconnected, a reconnect dialog appears on user's end
- Wait for user to confirm, then retry
- Returns `availableTabs` array with tab IDs

### 3. Navigate to Dev Server

```
mcp__Claude_in_Chrome__navigate({ url: "http://localhost:3000", tabId: <tabId> })
```

### 4. Verify Page Content

```
mcp__Claude_in_Chrome__read_page({ tabId: <tabId>, filter: "interactive" })
```

- Confirms page loaded and DOM is accessible
- Returns interactive elements (links, buttons, inputs)

### 5. Test JavaScript Execution

```
mcp__Claude_in_Chrome__javascript_tool({
  action: "javascript_exec",
  tabId: <tabId>,
  text: "document.title"
})
```

- Confirms JS execution works in page context
- Use for clicking elements, reading computed styles, triggering modals

### 6. Visual Verification (Optional)

Puppeteer screenshots (`mcp__puppeteer__puppeteer_screenshot`) run in a **separate headless browser** — they won't show the same page as Chrome. For visual verification:

- Use `javascript_tool` to inspect computed styles and DOM state
- Use `read_page` with `filter: "all"` to check element tree
- Use `gif_creator` for recording interactions in the actual Chrome tab

### Known Limitations

- **Puppeteer is a separate browser instance** — don't use it to verify Chrome tab content
- **Output dirs become read-only** after the first build in this env — use fresh dir names (`_dev`, `_build2`, etc.)
- **`out/` is read-only** from a previous mount — always use `--output=<dir>` flag
- **SPA build** needs `ELEVENTY_OUTPUT=<dir>` env var to point at the 11ty output directory
- **LightningCSS** needs `lightningcss-linux-arm64-gnu` installed for ARM64 environments

### Quick One-Liner Test

After steps 1-3, run this to confirm the full pipeline:

```
mcp__Claude_in_Chrome__javascript_tool({
  action: "javascript_exec",
  tabId: <tabId>,
  text: "JSON.stringify({ title: document.title, url: location.href, navExists: !!document.getElementById('main-nav') })"
})
```

Expected: `{ title: "...", url: "http://localhost:3000/", navExists: true }`
