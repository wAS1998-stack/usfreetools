# usfreetools.com — notes for anyone (or any Claude session) working on this site

Static HTML site on Cloudflare Pages. Every push to `main` deploys. No build step on Cloudflare:
the generated HTML is committed. Owner's goal is search traffic; the owner does no manual work.

## What happened (read this before changing anything)

- Jun 2026: launched as "155 free online tools" (text, developer, SEO tools, converters, calculators).
- Aug–Oct 2026: about 5,300 Google impressions in three months, 99 pages indexed. Weak but alive.
- 15 Oct 2026: 7,900 templated pages were published in one day (`/percent/`, `/height/`, `/convert/`).
- By Dec 2026: 71 pages indexed, 2–5 impressions a week, 1 click in 90 days. Google had crawled
  121 tool pages and chosen not to index them. Most were set to noindex on 29 Oct, but they stayed
  on the site and 987 `/convert/` pages stayed indexable.
- 25 Dec 2026 (this remodel): all 7,950 templated pages were deleted (they 404 on purpose), the
  site was refocused on calculators, and 89 commodity utilities were set to `noindex, follow`.

The lesson: on a domain with no links, page count is a liability. Do not repeat it.

## Rules

1. **Never add mass-generated pages.** No page whose only difference from its siblings is the
   numbers in it. No "X to Y" value pages, no per-number, per-city or per-state page sets.
2. **One new calculator at a time**, each a real tool with its own logic, a reference chart built
   from that logic, named sources, and a reason to exist that a competing page does not cover.
3. **Never invent numbers.** Prices, rates, code limits and dates come from a named source or are
   labeled as typical ranges the reader can edit. No invented publication dates.
4. **Index policy lives in `scripts/site_data.py`.** Home & garden, money, health, math and
   everyday calculators are indexable. Text, developer, SEO, unit-converter, timer, random,
   password and image tools stay live but noindex and out of the sitemap. Do not request indexing
   in Search Console for a noindex page.
5. **Do not undo the deletions** or redirect the deleted pages in bulk; a 404 is the correct answer.
6. **No filler.** Every paragraph answers a question a person doing the job would ask. No
   "instant, private and free" blurbs, no "why you can trust this tool", no generic "enter your
   values" steps (142 such sections were removed on 25 Dec 2026). If a page is better shorter,
   make it shorter.
7. Spend little. More on-page tweaking is not what the site lacks (see below).

## Pipeline (run from the repo root, in this order, then check)

    python3 scripts/hubs.py && python3 scripts/home.py && python3 scripts/pages.py \
      && python3 scripts/apply_policy.py && python3 scripts/postprocess.py && python3 scripts/check.py

- `site_data.py` — hubs, groups, index policy (data only)
- `hubs.py` — category hub pages from the `home-improvement.html` shell; tool breadcrumbs
- `home.py` — `index.html`
- `pages.py` — `blog.html` (guides index), `sitemap.html`, honest article dates
- `apply_policy.py` — shared nav and footer, robots meta, `sitemap-main.xml`
- `postprocess.py` — fonts, script defer, reserved widget heights, sitemap lastmod
- `check.py` — links, JSON-LD, HTML balance, sitemap vs. index policy. Must print `check: OK`.
- `indexnow.py` — runs in GitHub Actions on push; submits changed and dropped URLs to Bing & co.

`home-improvement.html` is hand-written and is the shell the other hubs are generated from.
Tool logic is in `js/tool-logic.js` (one function per tool, selected by `data-impl`). A new
calculator needs: `tools/<slug>.html`, its logic, `embed/<slug>.html`, `og/<slug>.png`, an entry
in a hub (`site_data.py`, or `home-improvement.html` for home & garden), a measured height in
`scripts/widget-heights.json`, then the pipeline.

## What actually limits traffic now

1. **No other site links to this one.** A web search for the domain name returns nothing. Until a
   few real sites link here, Google has little reason to rank it above established calculator
   sites. Links cannot be produced from this repo. Never buy links or spam communities.
2. **Time.** After a cleanup like this, Google re-evaluates a site over months, not days. Judge the
   remodel on Search Console impressions for the home & garden pages around March–June 2027.
3. **Depth in one subject.** The home & garden cluster is the only place the site can become the
   best answer. Worth building, one at a time and only if each is better than what ranks today:
   flooring (boxes of plank), roofing shingles (squares and bundles), insulation (batts and
   blown-in by R-value), brick and block with mortar, retaining wall block, asphalt driveway tons,
   rebar, sand, raised-bed soil mix, lawn fertilizer by N-P-K, baseboard and trim, stud wall
   framing, plywood and OSB sheets, post-hole and step concrete.

## The slow rebuild (owner's instruction, 25 Dec 2026: "rebuild slowly, top 1% way")

One calculator page per week at most, finished properly, in this order: concrete, paint, mulch,
gravel, square footage, tile, drywall, deck boards, fence, pavers, topsoil, sod, grass seed,
stairs, roof pitch, BTU; then the money calculators. A page is done when all of this is true:

1. It covers the real cases of the job, not one shape. Concrete, for example: slab, footing,
   post holes, steps and columns; bags by size and ready-mix by the yard.
2. Inputs are in feet and inches. The result says what to buy, with waste, and what it costs.
3. Its reference chart is computed from the same logic as the calculator, and the two agree.
4. Every factual number (yield per bag, coverage, code limit) names its source and links to it.
5. The results were checked against an independent hand calculation, and the page was tested at
   phone width in a browser with no script errors.
6. It was compared with the three pages that rank highest for its main search, and it is clearly
   better than each of them in at least one concrete way. If it cannot be, leave the page alone
   and move to the next.
7. No filler (rule 6).

Record each finished page here with its date, so the next run starts at the next page.

Finished: (none yet)

## Weekly review: what to do and what not to do

- Do: read Search Console; report impressions and indexed count for the home & garden pages
  against the 25 Dec 2026 baseline (71 indexed, 2–5 impressions a week); request indexing only for
  indexable pages; build at most one calculator from the list above when the data supports it.
- Don't: add page sets, rewrite titles every week, or run daily indexing requests. If nothing
  needs doing, do nothing and say so in one line.
