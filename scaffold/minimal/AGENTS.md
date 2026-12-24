# Project guide

Run `npm ci` and `npm run dev`. Edit `src/pages/index.njk` and `src/_data/site.json`. Use the existing macros, CSS tokens and page layout. Add a link from home when you add a page. Keep all export transforms in `scripts/inline-build.mjs`.

Run `npm run check` to validate the data and build every format. Open `out-standalone/index.html` or `out-spa/app.html` and use **Search and commands**. With Chrome installed, run `npm run check:offline`.

[Set up the optional CMS and component assets](docs/agents/extensions.md)

[Publish a Markdown collection](docs/agents/collections.md) · `npm run collection:add -- posts`

Consult the [section reference](docs/agents/sections.md) before editing a component. Change [the registry](src/_data/sectionRegistry.json) to define new inputs, run `npm run sections:generate`, then `npm run check:sections`.

[Diagnose a build or export problem](docs/agents/troubleshooting.md)
