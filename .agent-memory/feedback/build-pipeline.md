---
id: feedback/build-pipeline
type: feedback
title: Build Pipeline Rules
description: >-
  Flattening lives in build script only, never modify /out/, EPERM gotcha, always clean rebuild before audit.
tags: [build, eleventy, pipeline, inline-build]
created: 2026-03-22
updated: 2026-03-23
status: active
---

All flattening/rewriting logic MUST live in `scripts/inline-build.mjs`, NOT in source templates or sed/post-processing on existing files.

**Why:** Ashish explicitly corrected this: "I see you using sed, and performing this task on 'existing' files, but they'll get overwritten in the next build... this needs to be done in build script." Also: "don't change the `/out/` folder and what's generated inside it at all."

**How to apply:**
1. Source files (`src/`) always use directory-style URLs (`/agents/`, `/job/1/`)
2. `/out/` is 11ty's native nested output — never touch it
3. `/out-standalone/` gets flat files via build script only
4. `/out-spa/` gets app.html via `--spa` flag
5. Before any audit or comparison: `rm -rf out out-standalone out-spa && npx @11ty/eleventy --quiet`
6. EPERM gotcha: dev server locks files in `out/`. If passthrough copy fails, use `cat` redirect.
7. Always verify output after build: check file counts and grep for key changes.
8. **NEVER `npm install` platform-specific native binaries directly** (e.g. `lightningcss-linux-arm64-gnu`, `esbuild-linux-arm64`). They land as direct `dependencies` in `package.json` and break deploys on other architectures (Vercel is x64). These packages are `optionalDependencies` of their parent — npm resolves the correct one automatically. If a native binary is missing in this VM, just run `npm install` (no package name) to re-resolve.
