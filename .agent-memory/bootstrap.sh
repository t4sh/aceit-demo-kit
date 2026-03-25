#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────
# .agent-memory — cross-interface persistent memory toolkit
#
# Usage:
#   bash .agent-memory/bootstrap.sh [command] [project-root]
#
# Commands:
#   init     Create .agent-memory/ structure + entry points (default)
#   status   Read-only health check — file counts, staleness, index sync
#   fix      Fix index.yaml ↔ filesystem mismatches (non-destructive)
#   doctor   Full diagnostic: status + fix + staleness report
#
# Safe to re-run. Skips files that already exist on init.
# ─────────────────────────────────────────────────────────────────
set -euo pipefail

CMD="${1:-init}"
ROOT="${2:-.}"
MEM="$ROOT/.agent-memory"
TODAY=$(date +%Y-%m-%d)

# ── Colors (if terminal supports them) ──
if [ -t 1 ]; then
  G='\033[0;32m'; Y='\033[0;33m'; R='\033[0;31m'; C='\033[0;36m'; B='\033[1m'; N='\033[0m'
else
  G=''; Y=''; R=''; C=''; B=''; N=''
fi

# ═══════════════════════════════════════════════════════════════
# INIT — scaffold the directory structure and entry points
# ═══════════════════════════════════════════════════════════════
do_init() {
  echo -e "${B}🧠 Initializing .agent-memory/ in ${ROOT}${N}"
  echo ""

  # ── Directories ──
  for dir in user feedback project decisions context conventions reference sessions; do
    mkdir -p "$MEM/$dir"
  done
  echo -e "  ${G}✓${N} Directory tree created"

  # ── README.md ──
  if [ ! -f "$MEM/README.md" ]; then
cat > "$MEM/README.md" << HEREDOC
---
title: Agent Memory System
version: "2.0"
created: ${TODAY}
updated: ${TODAY}
---

# \`.agent-memory/\` — Cross-Interface Persistent Memory

Single source of truth for project context shared across all AI interfaces:
Claude App, Claude Code CLI, VSCode, Craft Agent, or any file-reading agent.

## Quick Start for Agents

1. Read \`index.yaml\` — lists every memory file with type, description, and path.
2. Load only what's relevant to the current task.
3. If a memory conflicts with the current codebase, trust what you observe — then update the memory.

## Directory Structure

\`\`\`
.agent-memory/
├── index.yaml              # Machine-readable registry (read first)
├── README.md               # System spec (this file)
├── user/                   # Who the user is, preferences
├── feedback/               # Corrections and confirmations
├── project/                # Ongoing work, goals, progress
├── decisions/              # Architectural decisions (lightweight ADRs)
├── context/                # Current phase, sprint, active focus
├── conventions/            # Tone, voice, naming, code style
├── reference/              # External resources, architecture docs
└── sessions/               # Session logs (YYMMDD-slug.md)
\`\`\`

## File Format

\`\`\`yaml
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
---

Markdown body here.
For feedback/decision types, include **Why:** and **How to apply:** sections.
\`\`\`

## Memory Types

| Type         | Directory      | Purpose                                        | Changes    |
|--------------|----------------|------------------------------------------------|------------|
| user         | user/          | Role, goals, preferences, collaboration style  | Rarely     |
| feedback     | feedback/      | Corrections and confirmations — do / don't     | As given   |
| project      | project/       | Ongoing work, goals, progress, status          | Often      |
| decision     | decisions/     | Architectural decisions with rationale          | When changed|
| context      | context/       | Current phase, active sprint, immediate focus  | Frequently |
| convention   | conventions/   | Tone, voice, naming rules, code style          | Occasionally|
| reference    | reference/     | External resources, architecture docs          | Rarely     |
| session      | sessions/      | Session logs — what, when, which agent         | Each session|

## Operations

Any interface can perform: **init**, **build**, **save**, **maintain**, **status**.
Always keep \`index.yaml\` in sync with the filesystem.

## Rules

1. **Distill, don't transcribe.** Summaries and decisions, not transcripts.
2. **One idea per file.** Split if a memory covers unrelated topics.
3. **Update in place.** When facts change, edit the file. Don't append forever.
4. **Keep index in sync.** Every file in index, every index entry points to a file.
5. **Use \`expires\` on context.** Context goes stale. Set a review date.
6. **Reference, don't copy.** Point to source docs instead of duplicating content.
7. **No secrets.** No credentials, PII, or sensitive data. Safe to commit.

## Conventions

- Filenames: kebab-case, no type prefix (directory IS the type)
- Dates: ISO 8601 (YYYY-MM-DD), always absolute (never "next Thursday")
- Source identifiers: claude-app, claude-code, vscode, craft-agent, other
HEREDOC
  echo -e "  ${G}✓${N} README.md"
  else
    echo -e "  ${Y}⊘${N} README.md (exists)"
  fi

  # ── index.yaml ──
  if [ ! -f "$MEM/index.yaml" ]; then
cat > "$MEM/index.yaml" << HEREDOC
# .agent-memory index — master registry of all memory files
# Read this first. Load only what's relevant to the current task.
# Any AI interface may read, update, compact, or trim this index.

version: "2.0"
updated: ${TODAY}

memories: []
# Example entry (uncomment and edit):
#  - id: project/overview
#    type: project
#    path: project/overview.md
#    description: "What this project is and why it exists."
HEREDOC
  echo -e "  ${G}✓${N} index.yaml"
  else
    echo -e "  ${Y}⊘${N} index.yaml (exists)"
  fi

  # ── CLAUDE.md ──
  if [ ! -f "$ROOT/CLAUDE.md" ]; then
cat > "$ROOT/CLAUDE.md" << 'HEREDOC'
# Agent Instructions

## Memory System
This project uses a shared agent memory system at `.agent-memory/`.
Before starting work, read `.agent-memory/index.yaml` to discover available context.
Load relevant memory files based on the current task. Update memories when context changes.
See `.agent-memory/README.md` for the full spec (file format, types, conventions).

## Project Structure
<!-- TODO: Fill in your project's directory layout -->

## Key Rules
<!-- TODO: Add project-specific rules -->
HEREDOC
  echo -e "  ${G}✓${N} CLAUDE.md"
  else
    echo -e "  ${Y}⊘${N} CLAUDE.md (exists)"
  fi

  # ── AGENTS.md ──
  if [ ! -f "$ROOT/AGENTS.md" ]; then
cat > "$ROOT/AGENTS.md" << 'HEREDOC'
# Agent Instructions

> For any AI agent, tool, or automation working on this project.
> For Claude-specific context, see `CLAUDE.md`.

## Memory System
This project uses a persistent, file-based memory system at `.agent-memory/`.

**Before starting work:**
1. Read `.agent-memory/index.yaml` to discover available context.
2. Load relevant memory files based on the current task.
3. Update or create memories when you learn something future sessions should know.

See `.agent-memory/README.md` for the full spec.

## Project Structure
<!-- TODO: Fill in your project's directory layout -->

## Key Rules
<!-- TODO: Add project-specific rules -->
HEREDOC
  echo -e "  ${G}✓${N} AGENTS.md"
  else
    echo -e "  ${Y}⊘${N} AGENTS.md (exists)"
  fi

  echo ""
  echo -e "${G}Done.${N} Fill in CLAUDE.md and AGENTS.md with your project details."
}

# ═══════════════════════════════════════════════════════════════
# STATUS — read-only health check
# ═══════════════════════════════════════════════════════════════
do_status() {
  echo -e "${B}🧠 Memory Health Report${N}"
  echo "───────────────────────────────"

  if [ ! -d "$MEM" ]; then
    echo -e "${R}✗ .agent-memory/ not found.${N} Run: bash bootstrap.sh init"
    exit 1
  fi

  # Count files by type
  total=0
  for dir in user feedback project decisions context conventions reference sessions; do
    count=$(find "$MEM/$dir" -name "*.md" 2>/dev/null | wc -l | tr -d ' ')
    if [ "$count" -gt 0 ]; then
      printf "  %-14s %s\n" "$dir/" "$count"
    fi
    total=$((total + count))
  done
  echo "───────────────────────────────"
  printf "  %-14s %s\n" "Total" "$total"
  echo ""

  # Index entry count (exclude commented lines)
  idx_count=$(grep -c "^  - id:" "$MEM/index.yaml" 2>/dev/null || true)
  [ -z "$idx_count" ] && idx_count=0
  echo -e "  Index entries:  ${C}${idx_count}${N}"

  # Sync check
  # Files on disk (excluding README, bootstrap, SKILL)
  fs_files=$(find "$MEM" -mindepth 2 -name "*.md" | sed "s|^$MEM/||" | sort)
  # Files in index (exclude commented lines starting with #)
  idx_files=$(grep -v '^\s*#' "$MEM/index.yaml" 2>/dev/null | grep "path:" 2>/dev/null | sed 's/.*path: *//' | sort || true)

  orphan_fs=""
  orphan_idx=""
  if [ -n "$fs_files" ] || [ -n "$idx_files" ]; then
    orphan_fs=$(comm -23 <(echo "$fs_files") <(echo "$idx_files") 2>/dev/null || true)
    while IFS= read -r p; do
      [ -z "$p" ] && continue
      [ ! -f "$MEM/$p" ] && orphan_idx="${orphan_idx}${p}"$'\n'
    done <<< "$idx_files"
  fi

  if [ -n "$orphan_fs" ]; then
    echo ""
    echo -e "  ${Y}⚠ Files NOT in index:${N}"
    echo "$orphan_fs" | sed 's/^/    /'
  fi

  if [ -n "$orphan_idx" ]; then
    echo ""
    echo -e "  ${R}✗ Index entries with no file:${N}"
    echo "$orphan_idx" | sed 's/^/    /'
  fi

  if [ -z "$orphan_fs" ] && [ -z "$orphan_idx" ]; then
    echo -e "  Index sync:     ${G}✓ all clean${N}"
  fi

  # Staleness (files not updated in 30+ days)
  echo ""
  stale=0
  thirty_days_ago=$(date -d "30 days ago" +%Y-%m-%d 2>/dev/null || date -v-30d +%Y-%m-%d 2>/dev/null || echo "")
  if [ -n "$thirty_days_ago" ]; then
    while IFS= read -r f; do
      updated=$(grep "^updated:" "$f" 2>/dev/null | head -1 | sed 's/updated: *//' || true)
      if [ -n "$updated" ] && [[ "$updated" < "$thirty_days_ago" ]]; then
        stale=$((stale + 1))
      fi
    done < <(find "$MEM" -mindepth 2 -name "*.md" 2>/dev/null)
    echo -e "  Stale (30+ days): ${stale}"
  fi

  # Expired
  expired=0
  while IFS= read -r f; do
    exp=$(grep "^expires:" "$f" 2>/dev/null | head -1 | sed 's/expires: *//' || true)
    if [ -n "$exp" ] && [[ "$exp" < "$TODAY" ]]; then
      expired=$((expired + 1))
      echo -e "  ${Y}⏰ Expired: $(basename "$(dirname "$f")")/$(basename "$f" .md)${N} (was $exp)"
    fi
  done < <(find "$MEM" -mindepth 2 -name "*.md" 2>/dev/null)
  if [ "$expired" -eq 0 ]; then
    echo -e "  Expired:          0"
  fi

  echo ""
  echo -e "  Entry points:   $([ -f "$ROOT/CLAUDE.md" ] && echo -e "${G}CLAUDE.md ✓${N}" || echo -e "${R}CLAUDE.md ✗${N}")  $([ -f "$ROOT/AGENTS.md" ] && echo -e "${G}AGENTS.md ✓${N}" || echo -e "${R}AGENTS.md ✗${N}")"
}

# ═══════════════════════════════════════════════════════════════
# FIX — repair index ↔ filesystem mismatches
# ═══════════════════════════════════════════════════════════════
do_fix() {
  echo -e "${B}🔧 Fixing index.yaml ↔ filesystem${N}"

  if [ ! -d "$MEM" ]; then
    echo -e "${R}✗ .agent-memory/ not found.${N} Run init first."
    exit 1
  fi

  fixed=0

  # Find files on disk not in index
  for f in $(find "$MEM" -mindepth 2 -name "*.md" | sort); do
    relpath="${f#$MEM/}"
    if ! grep -v '^\s*#' "$MEM/index.yaml" 2>/dev/null | grep -q "path: $relpath"; then
      # Extract frontmatter fields
      id=$(grep "^id:" "$f" 2>/dev/null | head -1 | sed 's/id: *//' || true)
      type=$(grep "^type:" "$f" 2>/dev/null | head -1 | sed 's/type: *//' || true)
      desc=$(grep "^description:" "$f" 2>/dev/null | head -1 | sed 's/description: *//' || true)
      if [ -z "$id" ]; then       id="${relpath%.md}"; fi
      if [ -z "$type" ]; then     type=$(dirname "$relpath"); fi
      if [ -z "$desc" ]; then     desc="(no description)"; fi

      # Append to index
      echo "" >> "$MEM/index.yaml"
      echo "  - id: $id" >> "$MEM/index.yaml"
      echo "    type: $type" >> "$MEM/index.yaml"
      echo "    path: $relpath" >> "$MEM/index.yaml"
      echo "    description: $desc" >> "$MEM/index.yaml"

      echo -e "  ${G}+${N} Added to index: $relpath"
      fixed=$((fixed + 1))
    fi
  done

  # Find index entries pointing to missing files
  while IFS= read -r path; do
    if [ ! -f "$MEM/$path" ]; then
      echo -e "  ${Y}⚠${N} Index points to missing file: $path (remove manually or create the file)"
      fixed=$((fixed + 1))
    fi
  done < <(grep -v '^\s*#' "$MEM/index.yaml" 2>/dev/null | grep "path:" | sed 's/.*path: *//')

  if [ "$fixed" -eq 0 ]; then
    echo -e "  ${G}✓ Already in sync${N}"
  else
    # Bump updated date
    sed -i "s/^updated:.*/updated: $TODAY/" "$MEM/index.yaml" 2>/dev/null || true
    echo -e "\n  Fixed ${fixed} issue(s). Index updated."
  fi
}

# ═══════════════════════════════════════════════════════════════
# DOCTOR — full diagnostic (status + fix)
# ═══════════════════════════════════════════════════════════════
do_doctor() {
  do_status
  echo ""
  do_fix
}

# ═══════════════════════════════════════════════════════════════
# DISPATCH
# ═══════════════════════════════════════════════════════════════
case "$CMD" in
  init)    do_init ;;
  status)  do_status ;;
  fix)     do_fix ;;
  doctor)  do_doctor ;;
  *)
    echo "Usage: bash bootstrap.sh [init|status|fix|doctor] [project-root]"
    echo ""
    echo "  init     Create .agent-memory/ structure + entry points (default)"
    echo "  status   Read-only health check"
    echo "  fix      Repair index ↔ filesystem mismatches"
    echo "  doctor   Full diagnostic: status + fix"
    exit 1
    ;;
esac
