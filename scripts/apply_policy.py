#!/usr/bin/env python3
"""Apply the site-wide chrome and the index policy from scripts/site_data.py. Idempotent.

    python3 scripts/hubs.py && python3 scripts/home.py && python3 scripts/apply_policy.py && python3 scripts/postprocess.py

- the same navigation links and footer on every page
- <meta name="robots"> on every tool, hub and blog page (index or noindex,follow)
- sitemap-main.xml rebuilt from the pages that are indexable (lastmod is filled in by
  scripts/sitemap_lastmod.py, which postprocess.py runs)
- fails if any page links to a section that no longer exists
"""
import glob, html, re, sys
from site_data import HUBS, HOME_SLUG, NOINDEX_BLOG, STATIC_PAGES, tool_is_indexable

SITE = "https://usfreetools.com"

NAV_LINKS = ('<div class="nav-links"><a href="/home-improvement">Home &amp; Garden</a><a href="/finance-calculators">Money</a>'
             '<a href="/health-calculators">Health</a><a href="/math-calculators">Math</a><a href="/everyday-tools">Everyday</a>'
             '<a href="/blog">Guides</a><a href="/tools" class="nav-cta">All Tools →</a></div>')

FOOTER = '''<footer class="footer"><div class="footer-inner">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="/" class="nav-logo">🔧 USFree<span>Tools</span></a>
        <p>Free calculators for home projects, money, health and everyday math. US units, formulas shown, nothing to sign up for.</p>
      </div>
      <div class="footer-col"><h4>Popular Calculators</h4>
        <a href="/tools/concrete-calculator">Concrete Calculator</a>
        <a href="/tools/paint-calculator">Paint Calculator</a>
        <a href="/tools/mulch-calculator">Mulch Calculator</a>
        <a href="/tools/gravel-calculator">Gravel Calculator</a>
        <a href="/tools/square-footage-calculator">Square Footage Calculator</a>
        <a href="/tools/mortgage-calculator">Mortgage Calculator</a>
        <a href="/tools/sales-tax-calculator">Sales Tax Calculator</a>
      </div>
      <div class="footer-col"><h4>Categories</h4>
        <a href="/home-improvement">Home &amp; Garden Calculators</a>
        <a href="/finance-calculators">Finance Calculators</a>
        <a href="/health-calculators">Health &amp; Fitness Calculators</a>
        <a href="/math-calculators">Math Calculators</a>
        <a href="/everyday-tools">Everyday Calculators</a>
        <a href="/blog">Project Cost Guides</a>
        <a href="/tools">All Tools A–Z</a>
      </div>
      <div class="footer-col"><h4>Company</h4>
        <a href="/about">About Us</a>
        <a href="/methodology">Methodology</a>
        <a href="/contact">Contact</a>
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms of Service</a>
        <a href="/disclaimer">Disclaimer</a>
        <a href="/sitemap">Sitemap</a>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2026 USFreeTools.com · All Rights Reserved</p>
      <div class="footer-badges"><span class="footer-badge">100% Free</span><span class="footer-badge">No Signup</span><span class="footer-badge">Runs in Your Browser</span></div>
    </div>
  </div></footer>'''

GONE = re.compile(r'href="/(?:convert|percent|height)(?:[/"?#])')
hub_index = {h["slug"]: h.get("index", True) for h in HUBS}
hub_index[HOME_SLUG] = True


def wants_index(path):
    """True/False for pages the policy covers, None to leave the page's own tag alone."""
    if path.startswith("tools/"):
        return tool_is_indexable(path[6:-5])
    if path.startswith("blog/"):
        return path[5:-5] not in NOINDEX_BLOG
    if path[:-5] in hub_index:
        return hub_index[path[:-5]]
    return None


pages = [f for f in glob.glob("*.html") + glob.glob("tools/*.html") + glob.glob("blog/*.html")
         if not f.startswith("google")]
changed, bad = 0, []
for f in sorted(pages):
    s = open(f, encoding="utf-8").read(); o = s
    s = re.sub(r'<div class="nav-links">.*?</div>', lambda m: NAV_LINKS, s, count=1, flags=re.S)
    if f != "404.html":
        s = re.sub(r'<footer class="footer">.*?</footer>', lambda m: FOOTER, s, count=1, flags=re.S)
    # blocks that only listed links into the removed answer pages
    s = re.sub(r'<article class="content-inner"[^>]*>(?:(?!</article>).)*?href="/(?:convert|percent|height)/(?:(?!</article>).)*</article>\s*',
               "", s, flags=re.S)
    want = wants_index(f)
    if want is not None:
        tag = '<meta name="robots" content="%s">' % ("index, follow" if want else "noindex, follow")
        if re.search(r'<meta name="robots" content="[^"]*">', s):
            s = re.sub(r'<meta name="robots" content="[^"]*">', tag, s, count=1)
        else:
            s = s.replace("</title>", "</title>\n  " + tag, 1)
    if GONE.search(s):
        bad.append(f)
    if s != o:
        open(f, "w", encoding="utf-8").write(s); changed += 1

# sitemap: every indexable page, nothing else
def is_indexable_file(path):
    s = open(path, encoding="utf-8").read()
    m = re.search(r'<meta name="robots" content="([^"]*)"', s)
    return not (m and "noindex" in m.group(1))

old = dict(re.findall(r"<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>", open("sitemap-main.xml", encoding="utf-8").read()))
rows = []
def add(path, prio, freq):
    f = (path or "index") + ".html"
    assert is_indexable_file(f), f + " is in the sitemap list but is noindex"
    loc = SITE + "/" + path
    rows.append(f"  <url><loc>{loc}</loc><lastmod>{old.get(loc, '2026-12-25')}</lastmod><changefreq>{freq}</changefreq><priority>{prio}</priority></url>")
for path, prio, freq in STATIC_PAGES:
    add(path, prio, freq)
for h in HUBS:
    if h.get("index", True):
        add(h["slug"], "0.8", "weekly")
home = open(HOME_SLUG + ".html", encoding="utf-8").read()
home_tools = set(re.findall(r'href="/tools/([a-z0-9-]+)"', home[home.index('<div class="page-header">'):home.index('<footer class="footer">')]))
n_tools = 0
for f in sorted(glob.glob("tools/*.html")):
    slug = f[6:-5]
    if tool_is_indexable(slug):
        add("tools/" + slug, "0.9" if slug in home_tools else "0.7", "monthly"); n_tools += 1
n_blog = 0
for f in sorted(glob.glob("blog/*.html")):
    if f[5:-5] not in NOINDEX_BLOG:
        add(f[:-5], "0.7", "monthly"); n_blog += 1
open("sitemap-main.xml", "w", encoding="utf-8").write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(rows) + "\n</urlset>\n")

print(f"apply_policy: {changed} of {len(pages)} pages changed; sitemap {len(rows)} URLs ({n_tools} tools, {n_blog} guides)")
if bad:
    print("pages still linking to removed sections:", bad)
    sys.exit(1)
