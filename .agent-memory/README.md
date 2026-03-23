---
title: Agent Memory System
version: "2.0"
created: 2026-03-23
updated: 2026-03-23
---

# `.agent-memory/` — Cross-Interface Persistent Memory

This directory is the **single source of truth** for project context shared across
all AI-powered interfaces: Claude App (Cowork), Claude Code CLI, VSCode
(Claude extension), Craft Agent, and any file-reading AI agent.

## Quick Start for Agents

1. Read `index.yaml` — it lists every memory file with type, description, and path.
2. Load only what's relevant to the current task. Don't read everything every time.
3. Memory records what was true **when written**. If it conflicts with the current
   codebase, trust what you observe now — then update the stale memory.

## Directory Structure

```
.agent-memory/
├── index.yaml              # Machine-readable registry (read this first)
├── README.md               # This file — system spec
├── user/                   # Who the user is, preferences, how to collaborate
│   └── {topic}.md
├── feedback/               # Corrections and confirmations — do / don't
│   └── {topic}.md
├── project/                # Ongoing work, goals, progress, status
│   └── {topic}.md
├── decisions/              # Architectural decisions with rationale (lightweight ADRs)
│   └── {topic}.md
├── context/                # Current phase, sprint, active focus
│   └── {topic}.md
├── conventions/            # Tone, voice, naming, code style rules
│   └── {topic}.md
├── reference/              # External resources, architecture docs, patterns
│   └── {topic}.md
├── sessions/               # Session logs (date-slug format)
│   └── YYMMDD-{slug}.md
```

## File Format

Every memory file uses **YAML frontmatter + Markdown body**:

```yaml
---
id: {type}/{topic}                # matches directory/filename (without .md)
type: user | feedback | project | decision | context | convention | reference | session
title: Human-readable title
description: >-
  One-line summary — used to decide relevance without opening the file.
tags: [atari-kit, theme, css]     # freeform, for filtering
created: YYYY-MM-DD
updated: YYYY-MM-DD
status: active | archived         # archived = soft-delete
---

Markdown body with the actual memory content.
Use **bold** for key facts. Structure with headings if needed.
For feedback/decision types, include **Why:** and **How to apply:** sections.
```

## Memory Types

| Type          | Directory      | Purpose                                              |
|---------------|----------------|------------------------------------------------------|
| `user`        | `user/`        | Role, goals, preferences, how to collaborate         |
| `feedback`    | `feedback/`    | Corrections and confirmations — what to do / not do  |
| `project`     | `project/`     | Ongoing work, goals, progress, status                |
| `decision`    | `decisions/`   | Architectural decisions with rationale               |
| `context`     | `context/`     | Current phase, active sprint, immediate focus        |
| `convention`  | `conventions/` | Tone, voice, naming rules, code style                |
| `reference`   | `reference/`   | External resources, architecture docs, patterns      |
| `session`     | `sessions/`    | Session logs — what was done, when, by which agent   |

## Operations

Any interface can perform these operations:

| Operation     | What it does                                                       |
|---------------|--------------------------------------------------------------------|
| **read**      | Load `index.yaml`, then relevant files by type/tags                |
| **save**      | Create or update a memory file + its index entry                   |
| **compact**   | Merge overlapping memories, trim stale content                     |
| **archive**   | Set `status: archived` — soft-delete without losing history        |
| **log**       | Append a session log to `sessions/`                                |

## Conventions

- Filenames: kebab-case, no type prefix (the directory IS the type)
- All dates: ISO 8601 (`YYYY-MM-DD`)
- Convert relative dates to absolute when saving ("Thursday" → "2026-03-27")
- No secrets, credentials, or PII
- Safe to commit to version control
- When updating, bump the `updated` date and revise description if changed
- When deleting, remove both the file and its `index.yaml` entry

## Discovery

Agents discover this system via two entry points:

- **`CLAUDE.md`** (project root) — read by Claude Code, VSCode, Claude App
- **`AGENTS.md`** (project root) — read by any AI agent, tool, or automation
