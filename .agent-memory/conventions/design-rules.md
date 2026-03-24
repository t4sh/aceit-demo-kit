---
id: conventions/design-rules
type: convention
title: Design Rules — Persistent Visual & Interaction Rules
description: >-
  Enforced design rules for component styling. Logo/link color matching, nav hover behavior, etc.
tags: [design, rules, nav, logo, color, convention]
source: user-directive
created: 2026-03-24
updated: 2026-03-24
status: active
---

# Design Rules

## 1. Nav logo color must match nav link color

**Rule:** The nav logo SVG color must always match the nav link color — in every state (default, hover, scrolled, dark mode).

**Rationale:** User directive — logo and links should read as a unified element, not visually separated.

**Implementation:**
- Transparent state: logo and links both use `var(--h-gold)` (inline style on SVG in nav-03.njk)
- Transparent hover: both shift to `oklch(0.55 0.22 25)` (red accent)
- Scrolled state: both use `var(--ink-muted)`, hover → `var(--ink)`
- Dark mode: `html.dark` overrides apply uniformly

**Files:** `nav-03.njk` (inline style), `components.css` (scrolled + hover rules)

## 2. No underline on nav-03 link hover

**Rule:** Nav links in the hero-matched `nav-03` navbar must NOT show underlines on hover. This is an exception to the general `.nav-link-text:hover` underline behavior.

**Rationale:** User directive — nav-03 is a branded hero nav with its own hover treatment (color change only, no underline).

**Implementation:** `.nav-03-link:hover { text-decoration: none !important; }` in components.css

**Files:** `components.css` (nav-03 link hover rule)
