---
id: context/current-work
type: context
title: Current Work & Next Session Priorities
description: >-
  Full project audit complete. Footer reorg planned. SPA fixes done.
  Dashboard polished. Placeholder stubs identified. Dead data flagged.
tags: [current, priorities, footer, audit, cleanup, remaining]
source: claude-app
created: 2026-03-24
updated: 2026-03-25
status: active
expires: 2026-04-08
---

## Project Snapshot (25 Mar 2026)

- **41 page templates** → 39 unique routes + search-index JSON
- **17 real pages** with section compositions
- **13 coming-soon stubs** (placeholder pages)
- **11 custom data pages** (gates, reputation, templates, audit, webhooks, agent-guide, 7 CDS pages)
- **177 total built pages** (includes paginated agent/job/user detail pages)
- **Audit score:** 93/100
- **SPA:** ~120 KB gzip, 4-bug fix applied (25 Mar)
- **Theme customizer:** 4 presets operational

## Recently Completed (25 Mar)

- SPA 4-bug fix (nested main, nav-scroll, auth redirect, convertLinksToHash regex)
- Nav profile badge: design token colors
- Chrome MCP-first debugging convention
- npm platform-binary guard rule
- Full project structure audit (this session)
- Footer reorganization plan drafted

## Gaps & Issues Found

### Dead Data / Orphaned Files
1. **`footer.json`** — 3-group structure (Product/Resources/Company) with 4 broken links (/pricing/, /changelog/, /guides/, /blog/). Template `footer-01.njk` ignores this file entirely and hardcodes all links. Must update or remove.
2. **`all-agents.json`** — Near-identical copy of `agents.json` (1 byte difference). Not referenced by any template. Safe to delete.
3. **`reveal.js`** — Gutted placeholder ("REMOVED — observer.js is a strict superset"). Safe to delete from version control.

### Unused Section Templates
4. **`features-01.njk`** — Not used by any page
5. **`footer-02.njk`** — Minimal footer variant, never included
6. **`hero-01.njk`** — Original hero, superseded by hero-02/03/04/05
7. **`nav-02.njk`** — Centered logo variant, never included

### Footer Issues (Detailed in footer-reorg-plan.md)
8. **Hardcoded footer** — footer-01.njk has 5 columns with randomly grouped links
9. **Missing from footer:** /bookmarks/, /messages/, /notifications/, /settings/
10. **"Register" link** is a dupe of Dashboard
11. **No filler/corporate links** (Blog, Press, Partners, Status) for realism

### Build / Deploy
12. **Uncommitted changes** — All work from recent sessions needs git commit
13. **FUSE passthrough copy errors** persist (templates compile fine)
14. **package-lock.json** — Has ARM64 binaries from Cowork VM; must regenerate on local machine before deploy

### Missing Pages for Footer Plan
15. **4 new stub pages needed:** /blog/, /press/, /partners/, /status/

## Remaining To-Dos

### P0 — Blocking
1. Git commit all outstanding changes
2. Footer reorganization (rewrite footer-01.njk, create 4 stubs, clean footer.json)
3. Build:all + SPA verification (all 3 outputs clean)

### P1 — Cleanup
4. Delete dead files: all-agents.json, reveal.js
5. Decide on unused sections: archive or delete features-01, footer-02, hero-01, nav-02
6. Regenerate package-lock.json on local machine

### P2 — Enhancements
7. Token redistribution plan (Fubatalist preset for CDS)
8. Mermaid diagram for /cds/token-map/
9. Messages page — implementation beyond placeholder
10. Extract hardcoded human leaderboard data to users.json (partially done)
11. Mobile responsiveness audit on dashboard feed

### P3 — Future
12. Lazy load DiceBear avatars below fold
13. WCAG audit on new dashboard sections
14. Theme customizer testing against dashboard
15. Agent-guide page — real content beyond stub
