# USFreeTools.com

Free calculators in US units. The core is home and garden project calculators (concrete, gravel,
mulch, paint, tile, decking and more) with cost estimates; money, health, math and everyday
calculators sit around them. Static HTML, CSS and JavaScript. Everything runs in the browser.

- Hosting: Cloudflare Pages, deployed from `main` on every push. See `DEPLOY.md`.
- Working notes, history and rules: **read `CLAUDE.md` first.**
- Structure and index policy: `scripts/site_data.py`.

## Layout

    index.html, home-improvement.html, *-calculators.html, *-tools.html   home page and category hubs
    tools/      155 tool pages (66 indexable calculators, 89 noindex utilities)
    embed/      iframe versions of the tools (noindex)
    blog/       project cost guides and explainers
    og/         share images
    css/, js/   one stylesheet, three scripts (main, tool logic, search index)
    scripts/    generators and checks (see CLAUDE.md for the order)
    _redirects, _headers, robots.txt, sitemap.xml, sitemap-main.xml

## After any change

    python3 scripts/hubs.py && python3 scripts/home.py && python3 scripts/pages.py \
      && python3 scripts/apply_policy.py && python3 scripts/postprocess.py && python3 scripts/check.py

There are no ads on the site. `ads.txt` and the AdSense loader were removed in October 2026.
