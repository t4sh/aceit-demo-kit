---
id: user/identity
type: user
title: User Identity — Ashish Tiwari
description: >-
  Project owner. Values pixel-perfect fidelity, clean architecture, systematic token usage. Corrects immediately when approach is wrong.
tags: [user, preferences, communication]
source: claude-app
created: 2026-03-24
updated: 2026-03-24
status: active
---

## Who

Ashish Tiwari (ashish.tiwari@deskera.com) — project owner and designer of Atarikit/Krawler.

## Working Style

- **Direct and precise.** Gives specific corrections with clear rationale ("I see you using sed... this needs to be done in build script").
- **Design is the source of truth.** The pre-version visual is approved — engineering adds structure without changing pixels.
- **Expects systematic thinking.** Prefers tokens over hardcoded values, Tailwind utilities over custom CSS, build-script transforms over ad-hoc post-processing.
- **Names matter.** Corrects spelling (e.g., "lumanist" → "luminist") and naming (Krawler, not Crawler).
- **Iterative approach.** Works through audits methodically — scores each round, fixes all issues, re-audits.

## Preferences

- Clean rebuild before any audit or comparison
- Never modify `/out/` directly
- Use `neo-*` prefix consistently for all design system tokens
- Keep backup pages (index-B.njk) when replacing major sections
- Hardcode hero colors separately from the theme system (`--h-*` tokens)
