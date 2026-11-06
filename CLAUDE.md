# Claude Instructions — Aceit Demo Kit

**Read `AGENTS.md` first.** It contains the complete project context, structure,
rules, and conventions shared across all AI tools.

## Memory System

All persistent memory MUST be saved to `.agent-memory/` (NOT `~/.claude/` or any other location).
Use the skill at `.agents/skills/agent-memory/SKILL.md` for the full spec.
Read `.agent-memory/index.yaml` before starting work.
Source identifier: `claude-code` (CLI) or `claude-app` (Claude App).

## Claude-Specific Notes

- This is a **1:1 port** — every pixel must match the original design. Don't refactor or "improve" the design.
- AtariKit namespace (`window.AtariKit.*`), event delegation, no inline handlers.
- **Browser debugging: ALWAYS use Chrome MCP first.** Never Puppeteer or JSDOM for debugging — they can't reach localhost from sandbox and lack browser APIs. See `.agent-memory/conventions/browser-verification.md`.
- The `.claude/` directory holds Claude-native settings. See `.claude/settings.json` for permissions config.
