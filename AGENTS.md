# Agent Instructions

> For any AI agent, tool, or automation working on this project.
> Tool-specific configs: `.claude/` (Claude Code), `.cursor/rules/` (Cursor).

## Memory System
All persistent memory MUST be saved to `.agent-memory/` (NOT global/external locations).
Skill: `.agents/skills/agent-memory/SKILL.md` — read for the full spec and bootstrap instructions.
Read `.agent-memory/index.yaml` first. Load relevant memory files based on the current task.

## Common tasks

[Set up the optional CMS and component assets](docs/agents/extensions.md)

[Publish a Markdown collection](docs/agents/collections.md) · `npm run collection:add -- posts`

[Section reference](docs/agents/sections.md) · [Author a section](README.md#author-a-section) · `npm run check:sections`

[Choose minimal or showcase setup](README.md#start-a-new-project) · [Troubleshoot setup and builds](docs/agents/troubleshooting.md)

| Task | Working example | Check |
| --- | --- | --- |
| [Change the homepage headline](README.md#change-the-homepage-headline) | [Homepage hero data](src/pages/index.njk) | `npm run build` |
| [Rename a job](README.md#rename-a-job) | [Job records](src/_data/jobs.json) and [detail page](src/pages/job-detail.njk) | `npm run check` |
| [Export the demo](README.md#build-outputs) | [Export script](scripts/inline-build.mjs) | `npm run check` |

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
4. See [Build outputs](README.md#build-outputs) for the formats and files produced by `npm run build:all`.

## Imported Claude Cowork project instructions
