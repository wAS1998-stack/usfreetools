#!/usr/bin/env python3
"""Build the home page (index.html) from the tool pages and scripts/site_data.py.

    python3 scripts/hubs.py && python3 scripts/home.py && python3 scripts/apply_policy.py && python3 scripts/postprocess.py

The home page leads with the home-project calculators (the focus of the site), then the
project cost guides, then money, health, math and everyday calculators. The commodity
utilities are one line of links at the bottom. Names and icons come from each tool's <h1>.
"""
import glob, html, json, re
from site_data import HUBS, HOME_SLUG, NOINDEX_BLOG, tool_is_indexable

SITE = "https://usfreetools.com"
TITLE = "Free Home Project, Money & Health Calculators | USFreeTools"
DESC = ("Free calculators in US units: concrete, mulch, paint and tile quantities with cost estimates, "
        "plus mortgage, sales tax, BMI and percentage. No signup.")

# Cost guides shown on the home page, in this order.
GUIDES = ["how-much-does-a-concrete-patio-cost", "how-much-does-a-paver-patio-cost", "how-much-does-a-deck-cost",
          "how-much-does-it-cost-to-paint-a-room", "how-much-does-new-sod-cost"]


def tool_meta(slug):
    s = open(f"tools/{slug}.html", encoding="utf-8").read()
    h1 = re.search(r"<h1>([^<]*)</h1>", s).group(1).strip()
    icon, _, name = h1.partition(" ")
    return icon, html.unescape(name)


def link(slug):
    icon, name = tool_meta(slug)
    return f'<a href="/tools/{slug}" class="calc-link"><span class="ci" aria-hidden="true">{icon}</span>{html.escape(name)}</a>'


def group(title, slugs):
    return (f'<div class="calc-group"><h3>{html.escape(title)}</h3>'
            f'<div class="calc-grid">{"".join(link(s) for s in slugs)}</div></div>')


# Home & Garden groups come straight from the hub page, so the two never disagree.
hub = open(f"{HOME_SLUG}.html", encoding="utf-8").read()
hub_body = hub[hub.index('<div class="page-header">'):hub.index('<footer class="footer">')]
home_groups = []
for m in re.finditer(r'<section class="section" id="[a-z-]+">.*?<h2[^>]*>(.*?)</h2>(.*?)</section>', hub_body, re.S):
    slugs = list(dict.fromkeys(re.findall(r'href="/tools/([a-z0-9-]+)"', m.group(2))))
    if slugs:
        home_groups.append((html.unescape(m.group(1)), slugs))
n_home = len({s for _, g in home_groups for s in g})
assert n_home >= 20, home_groups

by_slug = {h["slug"]: h for h in HUBS}
def hub_section(slug, eyebrow, heading, lead, anchor):
    h = by_slug[slug]
    groups = [(g, [s for s in slugs if tool_is_indexable(s)]) for g, slugs in h["groups"]]
    body = "".join(group(g, slugs) for g, slugs in groups if slugs)
    return (f'<section class="section home-block" id="{anchor}"><div class="section-inner">'
            f'<div class="section-head"><div class="eyebrow">{eyebrow}</div><h2>{heading}</h2><p>{lead}</p></div>'
            f'{body}<p class="more-link"><a href="/{slug}">All {html.escape(h["name"].lower())} →</a></p></div></section>')

n_calcs = sum(1 for f in glob.glob("tools/*.html") if tool_is_indexable(f[6:-5]))

guide_cards = []
for g in GUIDES:
    assert g not in NOINDEX_BLOG
    s = open(f"blog/{g}.html", encoding="utf-8").read()
    h1 = html.unescape(re.sub(r"<[^>]+>", "", re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S).group(1))).strip()
    d = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', s).group(1))
    guide_cards.append(f'<a href="/blog/{g}" class="cat-card"><h3>{html.escape(h1)}</h3><span>{html.escape(d)}</span></a>')

old = open("index.html", encoding="utf-8").read()
tail_head = old[old.index('<link rel="preconnect" href="https://fonts.googleapis.com">'):old.index("</head>")]
tail_head = re.sub(r"\s*<style id=\"home-css\">.*?</style>", "", tail_head, flags=re.S).rstrip()

website = {"@context": "https://schema.org", "@type": "WebSite", "name": "USFreeTools", "url": SITE + "/",
           "description": "Free calculators for home projects, money, health and everyday math, in US units.",
           "potentialAction": {"@type": "SearchAction", "target": SITE + "/tools?q={search_term_string}",
                               "query-input": "required name=search_term_string"}}

CSS = """<style id="home-css">
.home-block { padding: 26px 0 34px; }
.home-block .section-head { text-align: left; margin-bottom: 26px; }
.home-block .section-head p { margin: 0; max-width: 720px; }
.calc-group { margin-bottom: 26px; }
.calc-group h3 { font-family: var(--font-body); font-size: .82rem; font-weight: 600; text-transform: uppercase; letter-spacing: .1em; color: var(--gray); margin-bottom: 12px; }
.calc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(232px, 1fr)); gap: 12px; }
.calc-link { display: flex; align-items: center; gap: 10px; min-height: 54px; padding: 12px 16px; background: var(--paper2); border: 1px solid var(--border); border-radius: 12px; font-weight: 600; color: var(--ink); line-height: 1.25; transition: var(--transition); }
.calc-link:hover { border-color: var(--primary); color: var(--primary); transform: translateY(-2px); box-shadow: var(--shadow); }
.calc-link .ci { font-size: 1.3rem; line-height: 1; flex: none; }
.more-link { margin-top: 4px; font-weight: 600; }
.home-first { background: var(--paper2); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 44px 0 30px; }
.home-guides .cat-card { padding: 22px 22px; }
.home-guides .cat-card h3 { font-size: 1.08rem; line-height: 1.25; margin-bottom: 8px; }
.home-note { max-width: 100%; border: 1px solid var(--border); }
.home-note ul { margin-bottom: 0; }
@media (max-width: 720px) { .calc-grid { grid-template-columns: 1fr 1fr; gap: 10px; } .calc-link { padding: 10px 12px; font-size: .92rem; } }
@media (max-width: 380px) { .calc-grid { grid-template-columns: 1fr; } }
</style>"""

page = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#FF4D00">
  <meta property="og:locale" content="en_US">
  <meta property="og:site_name" content="USFreeTools">
  <meta name="twitter:image" content="{SITE}/og-image.png">
  <title>{html.escape(TITLE)}</title>
  <meta name="description" content="{html.escape(DESC)}">
  <meta name="author" content="USFreeTools.com">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="{SITE}/">
  <meta property="og:title" content="USFreeTools — free calculators for home projects, money and everyday math">
  <meta property="og:description" content="{html.escape(DESC)}">
  <meta property="og:url" content="{SITE}/">
  <meta property="og:type" content="website">
  <meta property="og:image" content="{SITE}/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="USFreeTools — free project, money and health calculators">
  <meta name="twitter:description" content="{html.escape(DESC)}">
  <script type="application/ld+json">{json.dumps(website, ensure_ascii=False)}</script>
  {tail_head}
  {CSS}
</head>
<body>

<nav class="nav"><div class="nav-inner"><a href="/" class="nav-logo">🔧 USFree<span>Tools</span></a><div class="nav-links"></div><button class="nav-toggle" aria-label="Menu"><span></span><span></span><span></span></button></div></nav>

<section class="hero">
  <div class="hero-badge"><span class="dot"></span>{n_calcs} calculators · US units · formulas shown</div>
  <h1>Free calculators for <em>home projects</em>, money and everyday math</h1>
  <p>Work out how much to buy and what it will cost before you go to the store. Every calculator shows its formula and where the numbers come from.</p>
  <div class="hero-search">
    <input type="text" id="heroSearch" placeholder="Search calculators… e.g. 'concrete'" aria-label="Search calculators">
    <button id="heroSearchBtn">Search →</button>
  </div>
</section>

<section class="section home-block home-first" id="home-garden"><div class="section-inner">
  <div class="section-head"><div class="eyebrow">Start here</div><h2>Home &amp; garden project calculators</h2>
  <p>How much concrete, gravel, mulch, paint or tile to buy, with the waste allowance built in and a cost estimate you can edit to your supplier's price.</p></div>
  {"".join(group(t, s) for t, s in home_groups)}
  <p class="more-link"><a href="/{HOME_SLUG}">Pick calculators by project →</a></p>
</div></section>

<section class="section home-block home-guides" id="cost-guides"><div class="section-inner">
  <div class="section-head"><div class="eyebrow">Before you budget</div><h2>Project cost guides</h2>
  <p>What a project typically costs, DIY and installed, and which choices move the price most.</p></div>
  <div class="categories-grid">{"".join(guide_cards)}</div>
</div></section>

{hub_section("finance-calculators", "Money", "Money calculators", "Run the numbers before you borrow, buy or negotiate pay.", "money")}

{hub_section("health-calculators", "Health &amp; fitness", "Health and fitness calculators", "General guidance from the published formulas, not medical advice.", "health")}

{hub_section("math-calculators", "Math &amp; school", "Math and school calculators", "The answer and the working, for homework, grades and everyday sums.", "math")}

{hub_section("everyday-tools", "Everyday", "Everyday calculators", "Dates, kitchen ratios, gas mileage and tire sizes.", "everyday")}

<section class="section home-block" id="about-the-numbers"><div class="section-inner"><div class="content-inner home-note">
  <h2>How these calculators work</h2>
  <ul>
    <li><strong>The formula is on the page.</strong> Each calculator explains how the result is worked out, so you can check it by hand.</li>
    <li><strong>Sources are named.</strong> Building limits come from the International Residential Code, weather formulas from the National Weather Service, health formulas from the CDC and published clinical equations. The full list is on the <a href="/methodology">methodology page</a>.</li>
    <li><strong>Prices are yours to change.</strong> Cost estimates start from typical US price ranges and are labeled as approximate. Type in your own supplier's price for a real figure.</li>
    <li><strong>Nothing is uploaded.</strong> Everything is calculated in your browser. There is no account and nothing to install.</li>
  </ul>
  <h3>More free tools</h3>
  <p>The site also has <a href="/unit-converters">unit converters</a>, <a href="/text-tools">text tools</a>, <a href="/developer-tools">developer tools</a> and <a href="/seo-tools">SEO tools</a>. The <a href="/tools">full list of tools</a> has all of them.</p>
</div></div></section>

<footer class="footer"></footer>

<script defer src="/js/tools-index.js"></script>
<script defer src="/js/main.js"></script>
</body>
</html>
"""
open("index.html", "w", encoding="utf-8").write(page)
print("home: wrote index.html —", n_home, "home & garden calculators,", n_calcs, "calculators in total,", len(guide_cards), "guides")
