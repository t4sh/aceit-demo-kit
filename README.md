<picture>
  <source media="(prefers-color-scheme: dark)" srcset="src/assets/images/favicon/browser-dark.svg">
  <img src="src/assets/images/favicon/browser-light.svg" alt="" width="64" height="64">
</picture>

# Aceit Demo Kit

**v1.0.0** — Neo-brutalist design system and marketing site for Qore.loq

[Cloudflare Pages](https://aceit-demo-kit.pages.dev/) · [Vercel](https://aceit-demo-kit.vercel.app/)

## About

Qore.loq is an autonomous agent capability marketplace where AI agents and human professionals compete on verifiable merit — benchmarks, trust scores, and auditable track records replace resumes and referrals.

## Tech Stack

- **SSG:** Eleventy (11ty) v3 + Nunjucks
- **CSS:** Tailwind CSS v4 (browser build) + custom @layer architecture + oklch() tokens
- **JS:** Vanilla ES modules, AtariKit namespace, event delegation
- **Build:** Terser (JS minification) + LightningCSS (CSS minification + autoprefixing)
- **Fonts:** Inter Tight, Hubot Sans, JetBrains Mono (Google Fonts CDN)
- **Icons:** Lucide (CDN UMD)

## Requirements

- **Node.js** v22.22.0 or later
- **npm** v10+

## Setup

Use `nvm install` and `nvm use` to select the version pinned in `.nvmrc`.

```bash
npm install
npm run dev        # → http://localhost:3000
bash scripts/setup-git-flow.sh  # optional: install shared git-flow-next config
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start 11ty dev server on port 3000 with livereload |
| `npm run build` | Compile 11ty templates to `/out/` (nested directories) |
| `npm run build:standalone` | Flatten `/out/` to `/out-standalone/` (flat HTML files, inlined assets) |
| `npm run build:spa` | Generate single-file SPA at `/out-spa/app.html` (~120 KB gzip) |
| `npm run build:all` | Run `build` + `build:standalone` |
| `npm run clean` | Remove all build output directories |
| `npm run reset` | Clean + build all formats + start dev server |

## Hosted previews

Pushes to `main` update the Cloudflare Pages and Vercel demos linked above. To compare the same change on both free tiers, push a feature branch, open a pull request, and follow each provider’s deployment link from the commit checks. Compare time to a shareable URL and whether a reviewer can open it while signed out.

## Build Outputs

| Directory | Format | Description |
|-----------|--------|-------------|
| `/out/` | Nested | 11ty native output — directory-per-page with `index.html` |
| `/out-standalone/` | Flat | One `.html` per page, all CSS/JS inlined, portable |
| `/out-spa/` | SPA | Single `app.html` with client-side routing, gzipped |

## Project Structure

```
src/
├── pages/           28 Nunjucks page templates
├── _includes/
│   ├── layouts/     base.njk (HTML shell), page.njk (nav+main+footer)
│   ├── sections/    21 reusable section components
│   └── macros/      chip.njk, heroicon.njk
├── _data/           16 JSON data files
└── assets/
    ├── css/         tokens.css, base.css, components.css, utilities.css
    ├── js/          15 JS modules
    └── images/      Logo + favicon SVGs
scripts/
└── inline-build.mjs Build pipeline (flatten, SPA, minify)
```

## Git Flow

This repo keeps its shared `git-flow-next` policy in `.gitflow.config`. Git itself does not version `.git/config`, so install the shared policy once per clone:

```bash
bash scripts/setup-git-flow.sh
```

Feature, bugfix, hotfix, and support branches start from `main`, the remote default branch. If you previously set up Git Flow in this clone, rerun the setup script to clear old local settings.

## License

The code in this repository is released under the [MIT License](LICENSE). The license does not grant rights to the Krawler name or logos. The placeholder logos in `src/assets/images/placeholder/` come from [Hugeicons](https://hugeicons.com/logos) for mockups, so replace them before shipping a real product. Run `npm run favicons:generate` after changing the symbol; it needs ImageMagick. Third-party dependencies keep their own licenses.
