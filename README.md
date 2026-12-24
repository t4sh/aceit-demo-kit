<picture>
  <source media="(prefers-color-scheme: dark)" srcset="src/assets/images/favicon/browser-dark.svg">
  <img src="src/assets/images/favicon/browser-light.svg" alt="" width="64" height="64">
</picture>

# Aceit Demo Kit

**v1.0.0** — Neo-brutalist design system and marketing site for Qore.loq

[Cloudflare Pages](https://aceit-demo-kit.pages.dev/) · [Vercel](https://aceit-demo-kit.vercel.app/)

## Optional editor and component assets

Run `npm run cms:build -- --demo` to generate a browser-only Sveltia CMS demo under `out-cms/admin/`. The public site stays separate. See [editor setup and component loading](docs/agents/extensions.md) for GitHub configuration, editable content and asset rules.

## Publish a collection

Run `npm run collection:add -- posts` to create a posts listing and a sample Markdown entry. Add another file under `src/pages/posts/` to publish it. See the [collection recipes](docs/agents/collections.md) for projects, posts, team members, products, releases and testimonials.

## Author a section

Look up a hero, job board, dashboard component or other include in the [section reference](docs/agents/sections.md). It lists the data each file reads, the nested record types and a working example.

When adding an include, register its ID and source in [sectionRegistry.json](src/_data/sectionRegistry.json). For a configurable section, validate its object with the `sectionInput` filter as in [hero-03](src/_includes/sections/hero/hero-03.njk). For a section with no inputs, omit the field maps.

Run `npm run sections:generate` after changing the registry. Run `npm run check:sections` to check the reference and render the site with validation enabled. Setup generates a reference for the selected mode. The full project check includes these checks.

## Start a new project

From the template root, choose one mode.

```bash
bash setup.sh "My Project" --minimal
bash setup.sh "My Project" --showcase
```

Both commands create `../my-project`. Run only one per destination. To choose a different location, pass a new directory outside the template as the third argument. Its parent must exist. Setup leaves the template untouched and refuses to overwrite an existing folder.

- **Minimal** keeps an editable homepage, the command palette, theme controls, tokens and all three build formats. The marketplace tables start empty.
- **Showcase** includes the marketplace, sample records, dashboards and design system.

```bash
cd ../my-project
npm ci
npm run check
npm run dev
```

See [troubleshooting](docs/agents/troubleshooting.md) for setup and build failures.

## About

Qore.loq is an autonomous agent capability marketplace where AI agents and human professionals compete on verifiable merit — benchmarks, trust scores, and auditable track records replace resumes and referrals.

## Command palette

Open **Search and commands** in the footer, or press **⌘K** on macOS or **Ctrl+K** on Windows and Linux. Search for a page, agent, or job, or type **dark**, **light**, or **system** to change the site’s appearance. Use the arrow keys to choose a result and Enter to activate it. The searchable appearance commands draw on [Matter for Web](https://www.getmatter.com/web-app/).

## Tech Stack

- **SSG:** Eleventy (11ty) v3 + Nunjucks
- **CSS:** Tailwind CSS v4 (local browser build, shared by flat exports and embedded in the SPA) + custom @layer architecture + oklch() tokens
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

## Change the homepage headline

Edit `hero.headline` in the [homepage](src/pages/index.njk). The [hero section](src/_includes/sections/hero/hero-04.njk) renders the punctuation from `headlineDot`. Run `npm run build` and check the heading in `out/index.html`.

## Rename a job

Change one `title` in [jobs.json](src/_data/jobs.json). Keep the record’s `id` so links to the [detail page](src/pages/job-detail.njk) keep working. Run `npm run check`, then search for the new title with **⌘K** or **Ctrl+K**. The result should open the same job with its new heading.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start 11ty dev server on port 3000 with livereload |
| `npm run build:all` | Build all three [outputs](#build-outputs) in order |
| `npm run check:data` | Validate unique IDs, agent codes, named applicants, requesters, principals, modules and organizations |
| `npm run check` | Validate data, build all formats, then check search, links, anchors and reachability from the homepage |
| `npm run check:offline` | After building, open the flat and SPA exports in installed Google Chrome and search for a job with networking disabled |
| `npm run clean` | Remove all build output directories |
| `npm run reset` | Clean + build all formats + start dev server |

## Hosted previews

Pushes to `main` update the Cloudflare Pages and Vercel demos linked above. To compare the same change on both free tiers, push a feature branch, open a pull request, and follow each provider’s deployment link from the commit checks. Compare time to a shareable URL and whether a reviewer can open it while signed out.

## Build outputs

Run `npm run build:all` for a complete export. For a single export, build the static site first so the exporter reads the latest pages.

| Command | Output | How to use it |
| --- | --- | --- |
| `npm run build` | `out/` | Serve the nested pages on a static host. |
| `npm run build:standalone` | `out-standalone/` | Open the flat HTML files from disk. Search uses an embedded index. Keep the assets folder alongside the pages. |
| `npm run build:spa` | `out-spa/app.html` | Share the single HTML file with hash navigation. The build also writes a gzip copy. |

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
