# usfreetools.com — notes for anyone (or any Claude session) working on this site

Static site on Cloudflare Pages. Every push to `main` deploys; other branches get a preview at
`<branch>.usfreetools.pages.dev`. Cloudflare runs no build: the generated HTML is committed.
The owner's goal is search traffic. The owner does no manual work and watches cost.

## Where things stand (updated 25 Dec 2026)

- `main`: the old site, still carrying 7,950 auto-generated pages.
- PR #32 (`refocus-calculators`): the old site cleaned up. Deletes the auto-generated pages,
  hides 89 generic tools from Google, removes filler. Waiting for the owner to merge. It is the
  interim site until the rebuild is ready.
- `rebuild` (this branch): the site rebuilt from scratch, on the owner's instruction
  ("rebuild from scratch", "slowly, top 1% way"). One finished calculator so far. It replaces
  `main` once the owner approves the look and it has about six calculators.

## What happened to the old site (do not repeat it)

- Jun 2026: launched as "155 free online tools". Aug–Oct: about 5,300 Google impressions in
  three months, 99 pages indexed.
- 15 Oct 2026: 7,900 templated pages published in one day (`/percent/`, `/height/`, `/convert/`).
- Dec 2026: 71 pages indexed, 2–5 impressions a week, 1 click in 90 days. Google had crawled 121
  tool pages and chosen not to index them.

On a domain nobody links to, page count is a liability.

## Rules

1. **Never add mass-generated pages.** No page whose only difference from a sibling is its numbers.
2. **One calculator at a time**, finished to the standard below before the next starts.
3. **Never invent numbers.** Every fixed number names its source and links to it. Prices are not
   pre-filled: cost appears when the visitor types their own price.
4. **No filler.** Every paragraph answers a question someone doing the job would ask.
5. **Spend little.** No daily tasks. Do not re-polish finished pages without data that says to.

## The standard a calculator must meet

1. Covers the real job: the parts of a project added into one total (see the concrete calculator).
2. Inputs in feet and inches; answer in the units the material is sold in, with the extra to buy.
3. Fixed numbers come from a manufacturer's data sheet or a named authority, fetched and read in
   the session that writes the page, and listed under Sources.
4. Charts on the page are computed at build time by the calculator's own module.
5. `test.js` has hand-worked cases for it (the arithmetic written in a comment) and they pass.
6. Compared with the pages that rank highest for its main search, it is better in at least one
   concrete way, and that way is written down in the commit message.
7. Tested in a browser at 360 px and 1280 px: no script errors, no horizontal overflow.
8. Listed on `/methodology` with its date, sources and checked cases, and on the home page.

## How the site is built

    node test.js && node build.js      # tests, then build + link/JSON-LD/title checks ("check: OK")

- `src/site.js` — name, URL, navigation. `src/layout.js` — the page shell.
- `src/pages/*.js` — one module per page (or a list, as in `static.js`). Add new pages to the
  `pages` array in `build.js`.
- `assets/calc/<name>.js` — pure calculation, no DOM; runs in Node for the charts and tests and in
  the browser. `<name>-view.js` — HTML templates shared by build and browser, so the page is
  prerendered exactly as the script draws it. `<name>-ui.js` — event wiring only.
- `assets/site.css` — the only stylesheet. System fonts, no external requests except Google Analytics.
- `build.js` writes `*.html`, `tools/*.html`, `sitemap.xml`, `robots.txt` into the repo root.
- URLs stay `/tools/<name>-calculator`, as on the old site. Old pages that have not been rebuilt
  return 404 on purpose; old section pages redirect to the home page (`_redirects`).
- `scripts/indexnow.py` runs in GitHub Actions on pushes to `main`.

## Order of work

Concrete (done 25 Dec 2026). Then: paint, mulch and topsoil, gravel, tile and flooring, drywall,
deck boards. After those six the rebuild can replace `main`. Later: fence, pavers, sod and seed,
stairs, roofing, insulation.

## What actually limits traffic

1. No other site links to this one. That cannot be fixed from the repo. Never buy links or spam.
2. Time: Google re-judges a cleaned-up site over months. Look at Search Console around
   March–June 2027, not weekly.
3. Being the best answer for a specific job. That is what the standard above is for.
