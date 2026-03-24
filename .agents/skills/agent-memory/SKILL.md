---
name: "Agent Memory"
description: "Create, build, maintain, and compact the .agent-memory/ shared memory system for any project"
version: "2.0"
alwaysAllow:
  - "Bash"
  - "Write"
  - "Read"
  - "Glob"
  - "Grep"
  - "Edit"
---

# Agent Memory Skill

Manage the `.agent-memory/` cross-interface persistent memory system in the current working directory. This memory is read and written by any AI agent — Claude App, Claude Code CLI, VSCode, Craft Agent, or any file-reading tool.

## Trigger

Invoke with `/agent-memory` or when the user mentions managing project memory.

## Commands

The user triggers an operation with a keyword:

| Keyword      | Operation  | Description |
|--------------|------------|-------------|
| **init**     | Initialize | Scaffold `.agent-memory/`, README, index, CLAUDE.md, AGENTS.md |
| **build**    | Build      | Scan project and auto-generate initial memory files from existing docs |
| **save**     | Save       | Capture learnings from the current session into memory |
| **maintain** | Maintain   | Compact, trim stale, fix index, clean old session logs |
| **sync**     | Sync       | Pull in external changes + save current session (end-of-session habit) |
| **status**   | Status     | Read-only health check — file counts, staleness, sync |

If no keyword is given, ask:

> **What would you like to do with agent memory?**
> 1. **Init** — Set up `.agent-memory/` for this project (first time)
> 2. **Build** — Scan project and generate initial memories
> 3. **Save** — Capture current session learnings
> 4. **Sync** — Pull in external changes + save this session (recommended end-of-session)
> 5. **Maintain** — Compact, trim stale, fix index
> 6. **Status** — Show memory health report

---

## Operation: Init

Scaffold the `.agent-memory/` system from scratch. Delegates to the bootstrap script when available.

### Steps

1. **Check if `.agent-memory/bootstrap.sh` exists** in the working directory.
   - If yes: `bash .agent-memory/bootstrap.sh init`
   - If no: check if a global copy exists at `~/.agents/skills/agent-memory/bootstrap.sh` and copy it in first.
   - If neither exists: create the directory structure and files manually (see structure below).

2. **Verify the result:**
   - `.agent-memory/` directory with subdirs: `user/`, `feedback/`, `project/`, `decisions/`, `context/`, `conventions/`, `reference/`, `sessions/`
   - `.agent-memory/README.md` — self-describing spec
   - `.agent-memory/index.yaml` — empty registry
   - `CLAUDE.md` at project root — Claude entry point
   - `AGENTS.md` at project root — generic agent entry point

3. **Fill in TODOs** in CLAUDE.md and AGENTS.md with the project's actual structure and rules.

4. **Report** what was created.

---

## Operation: Build

Scan the project and auto-generate initial memory files from existing documentation.

### Steps

1. **Scan for documentation sources:**
   - `*.md` files (README, specs, plans, guides)
   - `package.json`, `pyproject.toml`, `Cargo.toml` (project metadata)
   - `CLAUDE.md`, `AGENTS.md` (existing context files)
   - `*.yaml`, `*.yml` config files
   - `.env.example` (technology indicators)
   - Existing `.agent-memory/` files from older formats (migrate them)

2. **For each significant source**, distill into a memory file:
   - Project overview → `project/overview.md`
   - Architecture / tech stack → `project/architecture.md` or `reference/architecture.md`
   - Roadmap / phases → `project/roadmap.md`
   - Design decisions → `decisions/{topic}.md`
   - Coding conventions → `conventions/{topic}.md`
   - User identity (from CLAUDE.md, commit history) → `user/identity.md`

3. **Distillation rules:**
   - Summarize, don't copy. Memories are pointers + distilled knowledge.
   - One topic per file. Split if a source covers multiple unrelated topics.
   - Reference the source document: "See `docs/architecture.md` for full details."
   - Use the standard frontmatter format with appropriate tags.

4. **Migrate old formats if found:**
   - Flat `{type}--{topic}.md` files → move to `{type}/{topic}.md`
   - `INDEX.yaml` (uppercase) → rename to `index.yaml`
   - Old frontmatter fields (`summary` → `description`, add `source` and `status`)
   - v1 index entries → update paths to use directory format

5. **Update `index.yaml`** with all new/migrated entries.

6. **Run** `bash .agent-memory/bootstrap.sh fix` to verify sync.

7. **Report** what was generated, with a summary table.

---

## Operation: Save

Capture learnings from the current conversation into memory.

### Steps

1. **Review the conversation** for saveable knowledge:
   - Decisions made (architecture, naming, tool choices, approach)
   - Feedback given (corrections, confirmations, preferences)
   - Conventions discovered or established
   - Status changes (phase transitions, blockers resolved, features completed)
   - Important context the next session should know

2. **For each piece of knowledge**, determine:
   - Does an existing memory cover this? → **Update** the file (bump `updated`, edit body)
   - Is this new? → **Create** a new file in the appropriate `{type}/` directory
   - Significant session? → **Create** a session log in `sessions/`

3. **Determine the source identifier:**
   - Claude App (Cowork): `claude-app`
   - Claude Code CLI: `claude-code`
   - VSCode extension: `vscode`
   - Craft Agent: `craft-agent`
   - If unsure, ask or use `other`

4. **Write memory files** using the standard format (see File Format below).

5. **Session log** (for significant sessions):
   ```markdown
   ---
   id: sessions/YYMMDD-{slug}
   type: session
   title: "Session Title"
   description: >-
     Brief description of what happened.
   tags: [relevant, tags]
   source: {source-id}
   created: YYYY-MM-DD
   updated: YYYY-MM-DD
   status: active
   ---

   ## What Happened
   - Bullet points of work done

   ## Decisions Made
   - Any decisions with brief rationale

   ## Open Threads
   - Unfinished work or questions for next session
   ```

6. **Update `index.yaml`** — add new entries, update descriptions for modified entries.

7. **Report** what was saved/updated.

---

## Operation: Sync

Combined operation: ingest external changes **then** save current session learnings. This is the recommended end-of-session command when you work across multiple editors.

### Why Sync Exists

When 4 different interfaces (Claude App, CLI, VSCode, Craft Agent) touch the same `.agent-memory/`, files get added or modified externally. Running `sync` in one pass avoids needing `/agent-memory :maintain` then `/agent-memory :save` separately.

### Steps

**Phase 1 — Ingest external changes:**

1. **Run bootstrap fix** to detect filesystem↔index mismatches:
   ```bash
   bash .agent-memory/bootstrap.sh fix
   ```

2. **Scan for unindexed files** — memory files on disk that aren't in `index.yaml`:
   - For each unindexed `.md` file in a memory directory (`user/`, `feedback/`, `project/`, etc.):
     - Read its frontmatter
     - Add an entry to `index.yaml` with its `id`, `path`, `type`, `title`, `tags`, `description`
   - Report each file discovered with its source (who created it)

3. **Scan for orphan index entries** — entries in `index.yaml` whose files no longer exist:
   - Remove orphan entries from `index.yaml`
   - Report each removal

4. **Check for updated content** — files whose `updated` date is newer than what the current agent last saw:
   - Read the file to absorb the updated content into context
   - No file changes needed — just awareness

**Phase 2 — Save current session:**

5. **Run the full Save operation** (see Operation: Save above):
   - Review conversation for saveable knowledge
   - Update existing memories or create new ones
   - Create session log if significant work was done
   - Update `index.yaml`

**Phase 3 — Report:**

6. **Single combined report:**
   ```
   Sync Report
   ───────────────
   External changes ingested:
     New files found:      X  (added to index)
     Orphan entries:       X  (removed from index)
     Updated externally:   X  (content refreshed)

   Session saved:
     Memories updated:     X
     Memories created:     X
     Session log:          Yes/No

   Index entries:          X total
   ```

---

## Operation: Maintain

Full maintenance cycle: compact, trim stale, fix index, clean old session logs.

### Steps

1. **Run bootstrap doctor:**
   ```bash
   bash .agent-memory/bootstrap.sh doctor
   ```
   This handles index↔filesystem sync and basic health reporting.

2. **Staleness check:**
   - `context/` memories not updated in 30+ days → ask: update, archive, or remove?
   - Any memory with `expires` date in the past → same question
   - Any memory with `status: archived` older than 90 days → suggest deletion

3. **Compaction:**
   - Read all memory files. Identify significant content overlap.
   - Suggest merges where two files cover the same topic.
   - Look for patterns in session logs that should be promoted to `conventions/` or `decisions/`.

4. **Session log cleanup:**
   - Session logs older than 60 days: check if key information is captured elsewhere.
   - If yes → safe to delete.
   - If no → extract valuable info into appropriate memory files first, then delete.

5. **Report** with full health summary:
   ```
   Memory Health Report
   ───────────────────────
   Total memories:        X
   By type:               user(X) feedback(X) project(X) decision(X) context(X) convention(X) reference(X) session(X)
   Stale (30+ days):      X
   Expired:               X
   Archived:              X
   Index fixes:           X
   Compaction candidates: X
   Sessions cleaned:      X
   ```

---

## Operation: Status

Quick read-only health check. No modifications.

### Steps

1. **Run:**
   ```bash
   bash .agent-memory/bootstrap.sh status
   ```

2. If `.agent-memory/` doesn't exist, suggest running `init`.

3. Report the output. If issues are found, suggest running `maintain`.

---

## File Format Reference

### Frontmatter Schema

```yaml
---
id: {type}/{topic}                # matches directory/filename (no .md)
type: user | feedback | project | decision | context | convention | reference | session
title: Human-readable title
description: >-
  One-line summary — decides relevance without opening the file.
tags: [tag1, tag2]
source: claude-app | claude-code | vscode | craft-agent | other
created: YYYY-MM-DD
updated: YYYY-MM-DD
status: active | archived
expires: YYYY-MM-DD              # optional — review date for context memories
supersedes: {id}                 # optional — ID of memory this replaces
---

Markdown body.
For feedback/decision types, include **Why:** and **How to apply:** sections.
```

### Memory Types

| Type       | Directory      | What Goes Here                                  | Changes     |
|------------|----------------|-------------------------------------------------|-------------|
| user       | user/          | Role, goals, preferences, collaboration style   | Rarely      |
| feedback   | feedback/      | Corrections and confirmations — do/don't        | As given    |
| project    | project/       | What the project IS (concept, progress, status) | Often       |
| decision   | decisions/     | Why things are the way they are (rationale)     | When changed|
| context    | context/       | Current state, active work, sprint focus        | Frequently  |
| convention | conventions/   | Patterns and rules for working on this project  | Occasionally|
| reference  | reference/     | External resources, architecture, patterns      | Rarely      |
| session    | sessions/      | Lightweight session logs                        | Each session|

### Rules

1. **Distill, don't transcribe.** Summaries and decisions, not conversation dumps.
2. **One idea per file.** Split if a memory covers unrelated topics.
3. **Update in place.** When facts change, edit the file. Don't append forever.
4. **Keep index in sync.** Every file in index, every index entry points to a file.
5. **Use `expires` on context.** Context goes stale. Set a review date.
6. **Reference, don't copy.** Point to source docs instead of duplicating content.
7. **No secrets.** No credentials, PII, or sensitive data in memory files.
8. **Absolute dates.** Convert "next Thursday" to "2026-03-27" when saving.
