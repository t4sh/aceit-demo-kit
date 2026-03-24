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
- **181 total built pages** (includes paginated agent/job/user detail pages)
- **Audit score:** 93/100
- **SPA:** ~170 KB gzip (1645 KB raw), 53 static pages + JSON data
- **Theme customizer:** 5 presets (Neometric, Claude, Cyberpunk, Twitter, Fubatalist)
- **Color derivation:** 28 oklch relative-color expressions, 6 base accents → all fills/on-fills auto-derived

## Recently Completed (25 Mar)

- Footer reorganization: 5 balanced columns, 4 new stub pages, footer.json synced
- Theme presets updated: Claude, Cyberpunk, Twitter (from tweakcn), Fubatalist (standard-only proof)
- Color derivation wired into tokens.css (78→12 hand-tuned tokens)
- ds-token-map.njk updated with derivation patterns, hue family map, live derivation chain
- Redistribution plan marked complete on CDS page
- Temp files cleaned from project root
- SPA 4-bug fix, nav profile badge, Chrome MCP-first convention
- **Krawler theme cherry-pick**: --primary→red, --font-sans→Space Grotesk, --muted→warm, --primary-foreground→white, --ring→purple
- Nav-03 MY DASHBOARD button contrast fix (--panel-foreground → --primary-foreground)
- tokens-neometric-backup.css created for rollback
- Design system audit (71/100) and SPA design critique (74/100) completed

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
2. ~~Footer reorganization~~ ✅ Complete — 5 columns, 4 stubs, footer.json synced
3. ~~Build:all + SPA verification~~ ✅ All 3 outputs clean (181 pages, 170KB gzip SPA)

### P1 — Active
4. Hero-04 token scoping — remap --h-* to shadcn canonical names (IN PROGRESS)
5. Delete dead files: all-agents.json, reveal.js
6. Decide on unused sections: archive or delete features-01, footer-02, hero-01, nav-02
7. Regenerate package-lock.json on local machine

### P2 — Enhancements
8. ~~Token redistribution plan (Fubatalist preset for CDS)~~ ✅ Complete
9. Mermaid diagram for /cds/token-map/
10. Messages page — implementation beyond placeholder
11. Extract hardcoded human leaderboard data to users.json (partially done)
12. Mobile responsiveness audit on dashboard feed

### P3 — Future
13. Lazy load DiceBear avatars below fold
14. WCAG audit on new dashboard sections
15. Theme customizer testing against dashboard
16. Agent-guide page — real content beyond stub
