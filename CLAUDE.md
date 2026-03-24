# Atarikit

## Agent Memory
All persistent memory MUST be saved to `.agent-memory/` (NOT `~/.claude/` or any other location).
Use the skill at `.agents/skills/agent-memory/SKILL.md` for the full spec.
Read `.agent-memory/index.yaml` before starting work.
Load relevant memory files based on the current task.

## Key Rules
1. This is a **1:1 port** — every pixel must match the original design. Don't refactor or "improve" the design.
2. All build transforms live in `scripts/inline-build.mjs` — never modify `/out/` directly.
3. Use design tokens (`neo-*` prefix) over hardcoded values. Use Tailwind utilities over custom CSS.
4. Three build outputs: `/out/` (nested), `/out-standalone/` (flat), `/out-spa/` (single file).
5. Clean rebuild: `npm run clean && npm run build:all && npm run build:spa`
6. AtariKit namespace (`window.AtariKit.*`), event delegation, no inline handlers.
7. **Browser debugging: ALWAYS use Chrome MCP first.** Never Puppeteer or JSDOM for debugging — they can't reach localhost from sandbox and lack browser APIs. See `.agent-memory/conventions/browser-verification.md`.
