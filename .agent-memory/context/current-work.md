---
id: context/current-work
type: context
title: Current Work & Next Session Priorities
description: >-
  v4-Polish merged to release (26 Mar). New WIP: .nvmrc (Node 24.1), SDStack mock/ data, CDS typography page. P1 lockfile + ESLint; P2 enhancements.
tags: [current, priorities, merged, cleanup, remaining, sdstack, typography]
source: craft-agent
created: 2026-03-24
updated: 2026-04-02
status: active
expires: 2026-04-16
---

## Project Snapshot (2 Apr 2026)

- **47 page templates** → unique routes + search-index JSON
- **17 real pages** with section compositions
- **13 coming-soon stubs** (placeholder pages)
- **11 custom data pages** (gates, reputation, templates, audit, webhooks, agent-guide, 7 CDS pages)
- **184 total built pages** (includes paginated agent/job/user detail pages)
- **Audit score:** 96/100 (`.agent-memory/audits/250325-full-codebase-audit.md`)
- **SPA:** ~191 KB gzip (1782 KB raw), 56 static pages + JSON data
- **Theme customizer:** 4 presets (Neometric, Luminist, Dietro, Stammi)
- **Color derivation:** 28 oklch relative-color expressions, 6 base accents → all fills/on-fills auto-derived

## Work in Progress (uncommitted, 2 Apr)

- **`.nvmrc`** — Node v24.1.0 pinned (staged)
- **`mock/`** — "SDStack" enterprise skill stack for Qore.loq (6 roles, 10 skills, 6 domains, 4 templates, 2 SVG brand assets). See `project/sdstack-mock.md`.
- **`src/pages/ds-typography.njk`** — New CDS page at `/cds/typography/`. Covers 5 font stacks (heading/body/mono/sans/serif), 15-step type scale (8–140 px), heading specs with L4 derivation overrides, body text, monospace, text colors, fluid type. CDS pages: 7 → 8.
- **`src/pages/landing-page-01.njk`** — SDStack product landing page at `/sdstack/`. Custom nav (Qore.loq logo, section anchors, sign-in), hero choreography, neo-card-light system, 12 sections, copy audited. Uses `base.njk` directly (no shared nav/footer). See `sessions/260402-sdstack-landing.md`.

## Recently Completed (26 Mar)

- **v4-Polish branch merged to release** — 8 commits, 150 files, +13k/-10k lines
- PR #1 reviewed: 14 issues found, 10 fixed (1 critical class bug, inline handlers, contrast, dead code)
- Event delegation migration complete — **zero inline onclick/onerror handlers** remain in `src/`
- `btn--destructive` contrast fixed: uses `--destructive-foreground` (white light / dark dark) instead of `--chip-fg-on-light`
- `escJsStr()` dead code removed from both filter files
- `closeClickHandler` guarded against swallowing `data-filter-action` clicks
- `var` → `const` consistency in handleChipAction and observer.js

## Previously Completed (25 Mar)

- Footer reorganization: 5 columns in `footer-01.njk`; `footer.json` removed
- Hero-04 palette: `--h-*` removed from runtime; `--gold`, `--hero-*`, shadcn aliases in `tokens.css` / hero / nav-03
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

## Verified absent on tree (25 Mar 2026)

Audit-listed **safe deletes** and **review-then-delete** sections are **not present** under `src/`:

- `_data/activity-feed.json`, `audit-log.json`, `all-agents.json`, `pages/index-A.json`, `footer.json`
- `assets/js/reveal.js`
- `sections/features/features-01.njk`, `footer/footer-02.njk`, `hero/hero-01.njk`, `nav/nav-02.njk`
- ~~`agents/_agent-card.njk`~~ — was missing and broke build; **restored** (required by `agent-registry-page.njk`, `agent-grid-01.njk`)

Root `wcag-before-after.html` — not in repo (artifact under `.agent-memory/audits/` if needed).

## Remaining gaps

### Build / deploy
1. **Uncommitted changes** — Commit from **IDE** only (`feedback/git-from-ide-only.md`)
2. **FUSE passthrough copy errors** — may still occur in VM; templates compile locally
3. **`package-lock.json`** — Regenerate on local machine before deploy (not Cowork ARM)

### Design-system audit (96/100)
4. Template **border widths** vs token scale; **reduced-motion** on additional keyframes
5. **ESLint** — 31 warnings (optional cleanup)
6. Root **`design-system-audit.md`** — remove or point to `.agent-memory/audits/250325-full-codebase-audit.md` if it still exists

### Memory / docs drift
7. Some `.agent-memory/*` prose still mentions **`--h-*`** historically — see `hero-token-migration.md` completion note

## Remaining To-Dos

### P0 — Complete
1. ~~Git commit all outstanding changes~~ ✅ v4-Polish merged to release (26 Mar)
2. ~~Footer reorganization~~ ✅ See `context/footer-reorg-plan.md` (archived)
3. ~~Build:all + SPA verification~~ ✅ All 3 outputs clean (181 pages, 170KB gzip SPA)

### P1 — Active
4. ~~Hero-04 token migration~~ ✅ Runtime `--h-*` gone; CDS table aligned (`ds-token-map.njk`)
5. ~~Dead file cleanup (audit list)~~ ✅ Paths verified absent — no action on this branch
6. Regenerate **package-lock.json** on local machine before deploy
7. Optional: sweep **ESLint warnings**; audit **border** / **reduced-motion** follow-ups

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
