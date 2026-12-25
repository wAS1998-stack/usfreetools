#!/usr/bin/env python3
"""Rebuild the guides index (blog.html) and the HTML sitemap (sitemap.html) from the pages
themselves, and keep article dates honest. Idempotent. Run after scripts/home.py:

    python3 scripts/hubs.py && python3 scripts/home.py && python3 scripts/pages.py && python3 scripts/apply_policy.py && python3 scripts/postprocess.py

- blog.html: indexable guides first (project cost guides, then explainers), other articles below.
  Card text comes from each article's own <h1> and meta description.
- sitemap.html: every calculator by category, the guides, and the company pages.
- articles: datePublished can never be earlier than the day the file was first committed
  (the original template carried invented 2025 dates).
"""
import glob, html, re, subprocess
from site_data import HUBS, HOME_SLUG, NOINDEX_BLOG, tool_is_indexable

ICONS = {"concrete": "🧱", "paver": "🧩", "deck": "🛖", "paint": "🎨", "sod": "🟩", "percentages": "🧮", "bmi": "❤️"}


def article(slug):
    s = open(f"blog/{slug}.html", encoding="utf-8").read()
    h1 = html.unescape(re.sub(r"<[^>]+>", "", re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S).group(1))).strip()
    desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', s).group(1))
    return h1, desc


def card(slug, tag):
    h1, desc = article(slug)
    icon = next((v for k, v in ICONS.items() if k in slug), "📄")
    return (f'<a href="/blog/{slug}" class="blog-card"><div class="blog-card-img">{icon}</div><div class="blog-card-body">'
            f'<div class="blog-meta"><span>{tag}</span></div><h3>{html.escape(h1)}</h3><p>{html.escape(desc)}</p></div></a>')


slugs = sorted(f[5:-5] for f in glob.glob("blog/*.html"))
cost = [s for s in slugs if s.startswith("how-much-")]
explain = [s for s in slugs if s not in cost and s not in NOINDEX_BLOG]
other = [s for s in slugs if s in NOINDEX_BLOG]

# ---- blog.html
b = open("blog.html", encoding="utf-8").read()
b = re.sub(r"<title>.*?</title>", "<title>Project Cost Guides &amp; Calculator Explainers | USFreeTools</title>", b, count=1, flags=re.S)
b = re.sub(r'<meta name="description" content="[^"]*">',
           '<meta name="description" content="What a patio, deck, paint job or new lawn typically costs, DIY and installed, plus plain-English guides to the math behind the calculators.">', b, count=1)
b = re.sub(r"(<h1[^>]*>).*?(</h1>\s*<p[^>]*>).*?(</p>)",
           r"\1Guides\2Project cost guides and plain-English explainers that go with the calculators.\3", b, count=1, flags=re.S)
grid = ('<section class="section"><div class="section-inner">'
        '<h2 style="margin:36px 0 4px">Project cost guides</h2><div class="blog-grid" style="padding:20px 0 30px">\n  '
        + "\n  ".join(card(s, "Project cost guide") for s in cost)
        + '\n</div><h2 style="margin:10px 0 4px">Calculator explainers</h2><div class="blog-grid" style="padding:20px 0 30px">\n  '
        + "\n  ".join(card(s, "Explainer") for s in explain)
        + '\n</div><h2 style="margin:10px 0 4px">More articles</h2><div class="blog-grid" style="padding:20px 0 60px">\n  '
        + "\n  ".join(card(s, "Article") for s in other)
        + "\n</div></div></section>\n")
a = b.index('<section class="section">'); z = b.index("<footer")
b = b[:a] + grid + b[z:]
open("blog.html", "w", encoding="utf-8").write(b)

# ---- sitemap.html
def tool_name(slug):
    s = open(f"tools/{slug}.html", encoding="utf-8").read()
    return html.unescape(re.search(r"<h1>([^<]*)</h1>", s).group(1).strip().partition(" ")[2])

def ul(items):
    return "<ul>" + "".join(f'<li><a href="{u}">{html.escape(n)}</a></li>' for u, n in items) + "</ul>"

hub = open(f"{HOME_SLUG}.html", encoding="utf-8").read()
home_tools = list(dict.fromkeys(re.findall(r'href="/tools/([a-z0-9-]+)"', hub[hub.index('<section class="section" id='):hub.index('<footer class="footer">')])))
parts = ['<h1>Sitemap</h1>', '<p class="lead">Every calculator, tool and guide on USFreeTools, by category.</p>',
         "<h2>Main pages</h2>", ul([("/", "Home"), ("/home-improvement", "Home & Garden Calculators"), ("/tools", "All Tools A–Z"),
                                   ("/blog", "Guides"), ("/methodology", "Methodology"), ("/about", "About Us"), ("/contact", "Contact")]),
         '<h2><a href="/home-improvement">Home &amp; Garden Calculators</a></h2>',
         ul([(f"/tools/{s}", tool_name(s)) for s in sorted(home_tools, key=tool_name)])]
for h in sorted(HUBS, key=lambda h: not h.get("index", True)):
    tools = sorted((s for _, g in h["groups"] for s in g), key=tool_name)
    parts += [f'<h2><a href="/{h["slug"]}">{html.escape(h["name"])}</a></h2>', ul([(f"/tools/{s}", tool_name(s)) for s in tools])]
parts += ["<h2>Guides</h2>", ul([(f"/blog/{s}", article(s)[0]) for s in cost + explain + other]),
          "<h2>Legal</h2>", ul([("/privacy", "Privacy Policy"), ("/terms", "Terms of Service"), ("/disclaimer", "Disclaimer")])]
sm = open("sitemap.html", encoding="utf-8").read()
a = sm.index('<div class="content-page">'); z = sm.index("<footer")
sm = sm[:a] + '<div class="content-page"><div class="content-inner">\n' + "\n".join(parts) + "\n</div></div>\n" + sm[z:]
open("sitemap.html", "w", encoding="utf-8").write(sm)

# ---- honest article dates
fixed = 0
for slug in slugs:
    f = f"blog/{slug}.html"
    first = subprocess.run(["git", "log", "--diff-filter=A", "--format=%cs", "--", f], capture_output=True, text=True).stdout.split()
    if not first:
        continue
    born = first[-1]
    s = open(f, encoding="utf-8").read(); o = s
    def pub(m):
        return m.group(1) + (born if m.group(2) < born else m.group(2)) + m.group(3)
    s = re.sub(r'("datePublished":\s*")(\d{4}-\d\d-\d\d)(")', pub, s)
    s = re.sub(r'("dateModified":\s*")(\d{4}-\d\d-\d\d)(")', pub, s)
    s = re.sub(r"(Published )(\d{4}-\d\d-\d\d)()", pub, s)
    if s != o:
        open(f, "w", encoding="utf-8").write(s); fixed += 1
print(f"pages: blog index {len(cost)}+{len(explain)}+{len(other)} cards; sitemap.html rebuilt; {fixed} article dates corrected")
