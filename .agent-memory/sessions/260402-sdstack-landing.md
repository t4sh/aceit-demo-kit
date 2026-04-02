---
id: sessions/260402-sdstack-landing
type: session
title: "SDStack Landing Page Build"
description: >-
  Built landing-page-01.njk (/sdstack/) — complete product landing page for erp.ai SDStack.
  Custom nav, hero choreography, neo-card-light system, 12 sections, copy audit, WCAG fixes.
tags: [sdstack, landing-page, erp-ai, design, copywriting, nav, wcag, tokens, theme-customizer]
source: craft-agent
created: 2026-04-02
updated: 2026-04-03
status: active
---

## What Happened

- Built `src/pages/landing-page-01.njk` at `/sdstack/` — full product landing page for SDStack/erp.ai
- 12 sections: hero (centered, choreographed), value prop, roles grid, process bar, skills grid, marquee, domains, templates, combination, audience, CTA, minimal footer
- Copied erp.ai SVG logos to `src/assets/images/erp-ai/` (symbol + wordmark), converted to `currentColor`
- Made nav-03 logo configurable via `navLogo`/`navLogoHref`/`navLogoLabel` frontmatter
- Made base.njk favicon configurable via `favicon` frontmatter
- Later switched to `layouts/base.njk` directly with custom inline nav (no shared nav-03/footer)
- Custom nav: erp.ai wordmark, section anchors (Platform/Roles/Skills/Domains/Templates), Sign In button
- Solid nav background forced via JS `setProperty('important')` + MutationObserver (CSS `@layer !important` cascade inversion prevents CSS-only fix)

## Design Decisions

- **neo-card-light**: Unified card system — 1px border + 2px 2px hard offset shadow (default), 4px 4px on hover. Replaces both soft-shadow cards and heavy `governance-card`/`neo-card` for visual consistency. Krawler neo-brutalist DNA, dialed back.
- **Hero choreography**: 4-stage staggered reveal (tagline → headline scale-in → description → stats) with expo-out easing `cubic-bezier(0.16, 1, 0.3, 1)`. Top/bottom accent strips animate with `accentGrow`. `prefers-reduced-motion` respected.
- **Ghost text**: Decorative "26", "ROLES", "SKILLS" behind sections at 2-2.5% foreground opacity
- **Process bar contrast**: Dark bars use `var(--background)` for text (light on dark), orange bars use `var(--primary-foreground)` (designed pair)

## Copy Audit Applied

15 copy edits via copywriting skill:
- "The Problem" → "The Gap"
- "Building Enterprise Apps Shouldn't Require Enterprise Experience" → "Enterprise Apps Without the Enterprise Learning Curve"
- "tribal lore" → "undocumented decisions"
- Feature labels → benefit labels (Read it yourself / Feed it to your agent / Tested in production / Take only what you need)
- "Invocable Personas" → "Expert Personas"
- "Every Phase Covered" → "Schema to Scale"
- "Complete Coverage" → "Industry-Ready"
- "How the Pieces Combine" → "How You Actually Build"
- "Built for Builders Who Ship" → "Who This Is For"
- CTA: "Get SDStack" → "Sign In", body shortened to "You'll be building in minutes, not months"

## Global Design Token Changes (affects all pages)

Updated `tokens.css` — lighter default treatment across the board:
- `--border-width-base`: 3px (lg) → **2px (md)**
- `--border-width-thin`: 2px (md) → **1px (sm)**
- `--radius`: 2px → **1px**
- `--shadow-neo` (default): 4px 4px → **2px 2px**
- `--shadow-neo-hover`: 6px 6px → **4px 4px**
- `--shadow-neo-lg`: 8px 8px → **6px 6px**
- `--shadow-neo-sm`: 2px 2px → **1px 1px**
- `.neo-card:hover` translate: -2px → **-1px**

## Theme Customizer Updates

- Depth slider: range expanded to 25–200% (was 25–100%). Default=100% = current tokens. 200% = double for testing extremes.
- Fixed `applyShadowDepth()` clamp: `Math.min(1)` → `Math.min(2)` — slider was stuck at 100%.
- Border toggle: default changed from **Lg** → **Md** (matches new `--border-width-base`)
- Radius slider: default changed from 2px → **1px**
- SHADOW_STYLES.neo preset: all values updated to match new tokens
- SHADOW_TIERS multipliers: hover=2.0x, lg=3.0x, hard=2.0x (was 1.5/2.0/1.5)
- BORDER_SCALES: lg now goes to 4px/3px base (heavier for testing)
- Close + Reset buttons: grouped together (removed spacer), matched visually — same 29px height, `border-width-thin`, `shadow-neo-sm`, identical hover states

## Landing Page Nav Refinements

- Inline SVG logo (replaced `<img>` — `currentColor` doesn't work with external SVG via `<img>`)
- Nav links: `font-mono text-[11px] font-bold nav-link-text uppercase tracking-[0.12em]`
- Removed `text-muted-foreground hover:text-foreground` — `nav-link-text` handles colors
- Solid nav bg via JS `MutationObserver` + `setProperty('important')` — beats `@layer !important` cascade inversion

## Open Threads

- Theme customizer sheet still loads on this page (JS from base.njk) — user wanted it removed with just a light/dark/system toggle in footer. Not yet implemented.
- Mobile nav (hamburger menu) not customized for this page — still uses the global mobile menu
- 3 hardcoded oklch highlight colors in hero (pink/green/purple) and 3 hardcoded border colors in process bar — should be tokenized
