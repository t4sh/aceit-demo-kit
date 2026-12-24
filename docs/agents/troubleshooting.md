# Demo Kit troubleshooting

| Symptom | What to inspect and change | Verify |
| --- | --- | --- |
| Setup reports EEXIST | The chosen folder already exists. Choose another sibling name so setup can preserve existing projects. | Check `aceitMode` in the new package.json. |
| The heading stays the same | In the showcase, edit `hero.headline` in `src/pages/index.njk`. In minimal mode, the first heading reads `name` from `src/_data/site.json`. | Run `npm run build` and read `out/index.html`. |
| A job or profile loses a link | Match the reported issuer or applicant to an agent code. Check the agent’s principal and organization against the user and organization IDs. Update ownership counts after transferring an agent. | Run `npm run check:data`, then `npm run check`. |
| A page is missing from search | Inspect `src/pages/search-index.njk`. The showcase lists selected pages plus records. Minimal mode uses the Eleventy page collection. Set a title and a reachable permalink. | Run `npm run check` and inspect `out/assets/js/search-index.json`. |
| Search works online but fails from disk | Open the flat export or the SPA. The static site fetches JSON, while portable exports embed it. Rebuild from the current sources before testing. | Run `npm run check` then `npm run check:offline` with Chrome installed. |
| SPA behavior stops after navigating | Use delegated events or initialize on `atarikit:page-loaded` and remove page listeners on `atarikit:before-page-unload`. | Run `npm run build:all`, then navigate away and back twice in `out-spa/app.html`. |
| An export looks different offline | The browser version of Tailwind, Google Fonts and Lucide use external hosts. Check the failed network requests before editing tokens. | Compare the same file with and without networking. The offline test covers search and navigation. |

Minimal projects start with empty data arrays so validation and both exporters still work. The original showcase contains the marketplace pages, dashboards, design system and sample records.

## Section validation

When a build reports `[sections]`, start with the field path in the error. For example, `hero-04.stats[0].label` identifies the label on the first hero statistic. Check the [section reference](sections.md) and correct the input at its source. If you intentionally changed the contract, update [the registry](../../src/_data/sectionRegistry.json) and run `npm run sections:generate`. Run `npm run check:sections` to verify the reference and render the site.
