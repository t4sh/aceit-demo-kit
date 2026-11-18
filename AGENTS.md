# Agent Instructions

> For any AI agent, tool, or automation working on this project.
> Tool-specific configs: `.claude/` (Claude Code), `.cursor/rules/` (Cursor).

## Memory System
All persistent memory MUST be saved to `.agent-memory/` (NOT global/external locations).
Skill: `.agents/skills/agent-memory/SKILL.md` — read for the full spec and bootstrap instructions.
Read `.agent-memory/index.yaml` first. Load relevant memory files based on the current task.

## Hosted previews

Stable demos for `main` · [Cloudflare Pages](https://aceit-demo-kit.pages.dev/) · [Vercel](https://aceit-demo-kit.vercel.app/)

Use the Cloudflare Pages and Vercel checks on the same commit to find branch-specific preview URLs. Both providers are under evaluation on their free tiers. Choose the custom domain after the hosting decision.

## Structure
- `src/pages/` — 28 Nunjucks page templates (+ admin/, dashboard/)
- `src/_includes/` — 2 layouts, 21 sections, 2 macros
- `src/_data/` — 16 JSON data files
- `src/assets/css/` — 4 CSS files (tokens, base, components, utilities) with @layer
- `src/assets/js/` — 15 JS modules (AtariKit namespace, event delegation)
- `scripts/inline-build.mjs` — Build pipeline (flatten, SPA, Terser, LightningCSS)
- `_plan/` — Strategic brief, functional spec

## Key Rules
1. This is a **1:1 port** — every pixel must match the original design.
2. All build transforms in `scripts/inline-build.mjs` — never modify `/out/` directly.
3. Use design tokens (`neo-*` prefix) over hardcoded values. Use Tailwind utilities over custom CSS.
4. Three build outputs: `/out/` (nested), `/out-standalone/` (flat), `/out-spa/` (single file).
5. Clean rebuild: `npm run clean && npm run build:all && npm run build:spa`

## Imported Claude Cowork project instructions
