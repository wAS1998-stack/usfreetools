# usfreetools.com — notes for anyone (or any Claude session) working on this site

Static site on Cloudflare Pages. Every push to `main` deploys; other branches get a preview at
`<branch>.usfreetools.pages.dev`. Cloudflare runs no build: the generated HTML is committed.
The owner does no manual work, watches cost, and has given full authority to change and publish
the site (open a pull request, merge it, confirm the deploy).

## Target (owner, 25 Dec 2026): 10,000 page views a month

"Make it like initially, when we got good impressions", then grow from there.

- Start of the site (Aug–Oct 2026): about 1,700 Google impressions a month at an average position
  of 77, 99 pages indexed, almost no clicks. Position 77 earns nothing.
- After 7,900 templated pages were published on 15 Oct 2026: 2–5 impressions a week, 71 indexed.
- 25 Dec 2026: the templated pages were deleted and the site cleaned up (PR #32, live).

10,000 page views is roughly 7,000–8,000 visits a month. For a calculator site that means on the
order of 40–60 pages that each reach page one for their own specific searches. The work is moving
pages from page eight to page one, one page at a time. The checkpoints below are planning targets
set on 25 Dec 2026, not forecasts; nobody can promise them.

| Phase | When | Work | Checkpoint (Search Console) |
|---|---|---|---|
| 1. Recover | to end Feb 2027 | Rebuild the pages Google already showed, most impressions first | impressions back to 1,500+ a month |
| 2. Rank | Mar–Jun 2027 | Rebuild the rest of home & garden; answer the exact searches each page shows for | 300+ clicks a month |
| 3. Grow | Jul–Dec 2027 | New calculators only where Search Console shows demand; earn links | 3,000 visits a month by Sep; 10,000 page views by year end |

If a checkpoint is missed by a wide margin, tell the owner plainly and reassess. Do not answer a
miss by publishing more pages faster.

## Order of work (one calculator at a time)

Pages that earned impressions at the start come first, in this order (impressions Aug–Oct 2026):
pace (966), GPA to percentage (606), pay raise (419), sales tax (330), then square footage,
firewood, PPI, paint, topsoil, gravel, mulch. Searches seen then: "8 min mile in km", "3.5 gpa to
percentage", "percentage to gpa", "500 plus tax", "how many yards in a ton of gravel", "how many
pieces of wood in a cord". After those: tile, drywall, deck boards, fence, pavers, sod, grass
seed, stairs, roof pitch, BTU, mortgage, down payment, discount, percentage increase.

Rebuilt so far (add each one here with its date):
- concrete-calculator — 25 Dec 2026

## Rules

1. **Never add mass-generated pages.** No page whose only difference from a sibling is its numbers.
   Do not restore `/percent/`, `/height/` or `/convert/`; they return 404 on purpose.
2. **One calculator at a time**, finished to the standard below before the next starts.
3. **Never invent numbers.** Every fixed number names its source and links to it. Rebuilt pages do
   not pre-fill prices: cost appears when the visitor types their own.
4. **No filler.** Every paragraph answers a question someone doing the job would ask.
5. **Keep what earned impressions.** Do not delete or noindex a calculator on the list above.
6. **Spend little.** Do not re-polish a finished page without data that says to.
7. Index policy is in `scripts/site_data.py`: calculators are indexable; text, developer, SEO,
   unit-converter, timer, random, password and image tools stay live but noindex. Never request
   indexing in Search Console for a noindex page.

## The standard a rebuilt calculator must meet

1. Covers the real job, not one case, and answers the exact searches people use for it.
2. Inputs in the units people have; the answer in the units they need, with what to do next.
3. Fixed numbers come from a manufacturer's data sheet or a named authority, fetched and read in
   the session that writes the page, and listed under Sources on the page.
4. Charts on the page are computed at build time by the calculator's own module.
5. `test.js` has hand-worked cases for it (the arithmetic written in a comment) and they pass.
6. Compared with the pages that rank highest for its main search, it is better in at least one
   concrete way, and that way is written in the commit message.
7. Tested in a browser at 360 px and 1280 px: no script errors, no horizontal overflow.
8. Listed on `/methodology` with its date, sources and checked cases.

## How the site is built (two systems during the rebuild)

    node test.js && node build.js                      # rebuilt calculators (new system)
    python3 scripts/hubs.py && python3 scripts/home.py && python3 scripts/pages.py \
      && python3 scripts/apply_policy.py && python3 scripts/postprocess.py && python3 scripts/check.py

Run both, in that order. Both must end with `check: OK`.

**New system** (rebuilt calculators): `build.js`, `src/`, `assets/`, `test.js`.
- `assets/calc/<name>.js` pure calculation (runs in Node and the browser); `<name>-view.js` HTML
  templates shared by the build and the browser; `<name>-ui.js` event wiring. `assets/site.css`
  is the new design. `src/pages/<name>.js` is the page; add it to `calculators` in `build.js`.
- `build.js` has `FULL = false`: it writes only the rebuilt calculator pages over the old ones at
  the same URL (`tools/<slug>.html`). `src/pages/home.js` and `static.js` are the new home and
  company pages, ready for when `FULL` is switched on after every indexable calculator is rebuilt.
- The concrete calculator is the model to copy.

**Old system** (everything else): Python scripts in `scripts/` over hand-written HTML with
`css/style.css` and `js/tool-logic.js`. `site_data.py` holds hubs and index policy.
`home-improvement.html` is hand-written and is the shell the other hubs are generated from.

**Publishing a rebuilt calculator:** add it to `REBUILT` in `scripts/site_data.py` (icon and card
name), give its WebApplication JSON-LD a `description` (the hubs use it as card text), update its
card in `home-improvement.html` if it is a home & garden tool, add it to `/methodology` and to
the list above, run both pipelines, then branch, pull request, merge, and confirm the Cloudflare
check on the merge commit succeeded.

## Scheduled tasks

Scheduled tasks belong to the owner and follow their own stored prompts. This file does not
assign, change or switch off any of them. Since 26 Dec 2026 (owner's ask) the weekly scheduled
task rebuilds one calculator each Monday, the next one in "Order of work", to the standard above,
and checks Search Console. It ships nothing that falls short of the standard: an unfinished
rebuild stays a draft pull request and the next run finishes it first. The owner can also ask
for a rebuild in any session.

## What limits traffic besides the pages

1. No other site links to this one. That cannot be fixed from the repo. Honest ways: answer a real
   question on a DIY forum and link the one calculator that helps; offer the embeddable widget to
   garden centers and contractors; list the site in directories (`marketing/SUBMISSIONS.md`).
   Never buy links or spam.
2. Time. Google re-judges a cleaned-up site over months. Report monthly, not weekly.
