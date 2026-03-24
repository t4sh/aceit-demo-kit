---
id: conventions/browser-verification
type: convention
title: "Browser Debugging & Screenshots — Chrome MCP First"
description: >-
  ALWAYS use Chrome MCP for debugging, quick screenshots, and page verification.
  Never use Puppeteer or JSDOM for debugging — they can't reach localhost from the sandbox.
  Use Playwright only for systematic multi-breakpoint screenshot sets.
tags: [browser, verification, chrome, mcp, screenshot, dev-server, debugging]
source: claude-app
created: 2026-03-24
updated: 2026-03-25
status: active
---

## CRITICAL: Chrome MCP First, Always

**When you need to debug, verify, or take a quick screenshot — go straight to Chrome MCP.**

Do NOT:
- Try Puppeteer (it's a separate headless browser, can't reach user's localhost from sandbox)
- Try JSDOM (missing browser APIs: matchMedia, IntersectionObserver, etc.)
- Try to serve files and connect Puppeteer (the rabbit hole)
- Waste time on workarounds when Chrome MCP is already connected

## Quick Debugging with Chrome MCP

```
# 1. Get/create a tab
mcp__Claude_in_Chrome__tabs_context_mcp({ createIfEmpty: true })

# 2. Navigate
mcp__Claude_in_Chrome__navigate({ url: "http://localhost:3000/dashboard/" })

# 3. Screenshot
mcp__Claude_in_Chrome__computer({ action: "screenshot" })

# 4. Run JS to inspect state
mcp__Claude_in_Chrome__javascript_tool({
  action: "javascript_exec",
  text: "document.querySelector('#nav-profile-slot').innerHTML"
})

# 5. Interact (click, fill) then screenshot again
```

### Common Debugging Patterns

**Check if a JS module loaded:**
```js
JSON.stringify(Object.keys(window.AtariKit || {}))
```

**Inspect computed styles:**
```js
JSON.stringify(getComputedStyle(document.querySelector('.nav-profile-badge')).background)
```

**Simulate auth flow:**
```js
sessionStorage.setItem('krawler-auth', JSON.stringify({name:'Test',handle:'test',slug:'test',avatar:'Test'}));
window.AtariKit.navProfile.init();
```

**Measure element positions (gap debugging):**
```js
JSON.stringify(document.querySelector('.dash-post-actions').getBoundingClientRect())
```

## Tool Decision Matrix

| Need | Tool | Why |
|------|------|-----|
| Quick visual check / debug | **Chrome MCP** | Already connected, real browser |
| Verify a JS fix | **Chrome MCP** | Execute JS in live page context |
| One or two screenshots | **Chrome MCP** | Instant, no setup |
| Systematic multi-breakpoint set | **Playwright** | Automated viewport resizing |
| Before/after comparison | **Playwright** | Structured comparison HTML |
| Visual regression testing | **Playwright** | Repeatable, scriptable |

## Session Startup Checklist (when Chrome MCP needed)

### 1. Start Dev Server

```bash
npx @11ty/eleventy --serve --port=3000 --output=_dev
```

Verify: `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000`

### 2. Connect Chrome Extension

```
mcp__Claude_in_Chrome__tabs_context_mcp({ createIfEmpty: true })
```

### 3. Navigate to Dev Server

```
mcp__Claude_in_Chrome__navigate({ url: "http://localhost:3000" })
```

### 4. Quick Verification

```
mcp__Claude_in_Chrome__javascript_tool({
  action: "javascript_exec",
  text: "JSON.stringify({ title: document.title, url: location.href, navExists: !!document.getElementById('main-nav') })"
})
```

Expected: `{ title: "...", url: "http://localhost:3000/", navExists: true }`

## Systematic Screenshots (Playwright)

Only for multi-breakpoint work. Follow the `localhost-screenshots` skill instructions.

```bash
npm install playwright@latest 2>/dev/null
npx playwright install --with-deps chromium
```

See the skill file for the canonical screenshot script with all 8 breakpoints.

## Known Limitations

- **Puppeteer MCP is a separate browser** — can't see Chrome tabs or reach localhost from sandbox
- **JSDOM lacks browser APIs** — matchMedia, IntersectionObserver, sessionStorage may fail
- **Output dirs become read-only** after first build — use fresh dir names (`_dev`, `_build2`)
- **SPA build** needs `ELEVENTY_OUTPUT=<dir>` env var
- **LightningCSS** — if build fails with missing native binary, run `npm install` (NOT `npm install lightningcss-linux-arm64-gnu`). The parent `lightningcss` package declares platform binaries as `optionalDependencies` — npm resolves the correct one automatically. **NEVER directly install platform-specific native packages** like `lightningcss-linux-arm64-gnu`, `esbuild-linux-arm64`, etc. — they end up as direct `dependencies` in `package.json` and break deploys on other architectures (e.g. Vercel x64)
