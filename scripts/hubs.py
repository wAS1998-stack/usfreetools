#!/usr/bin/env python3
"""Generate category hub pages (/finance-calculators, /text-tools, ...) from the
home-improvement.html shell, and point tool breadcrumbs at them. Hub data lives in
scripts/site_data.py. Idempotent. Run from the repo root, in this order:
    python3 scripts/hubs.py && python3 scripts/home.py && python3 scripts/apply_policy.py && python3 scripts/postprocess.py
"""
import glob, html, json, re

SITE = "https://usfreetools.com"

from site_data import HUBS, HOME_SLUG, HOME_NAME

def tool_meta(slug):
    s = open(f"tools/{slug}.html", encoding="utf-8").read()
    h1 = re.search(r"<h1>([^<]*)</h1>", s).group(1).strip()
    icon, _, name = h1.partition(" ")
    desc = ""
    for b in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try: d = json.loads(b)
        except Exception: continue
        if isinstance(d, dict) and d.get("@type") in ("WebApplication", "SoftwareApplication"):
            desc = d.get("description", ""); break
    if len(desc) > 115:
        desc = desc[:115].rsplit(" ", 1)[0].rstrip(",;:—-") + "…"
    return icon, html.unescape(name), desc

def card(slug):
    icon, name, desc = tool_meta(slug)
    return (f'<a href="/tools/{slug}" class="cat-card"><span class="cat-icon">{icon}</span>'
            f'<h3>{html.escape(name)}</h3><span>{html.escape(desc)}</span></a>')

shell = open("home-improvement.html", encoding="utf-8").read()
head_end = shell.index('<div class="page-header">')
foot_start = shell.index('<footer class="footer">')
HEAD, FOOT = shell[:head_end], shell[foot_start:]

def other_hubs(cur):
    links = [(HOME_SLUG, "Home & Garden Calculators")] + [(h["slug"], h["name"]) for h in HUBS if h["slug"] != cur]
    return " · ".join(f'<a href="/{s}">{html.escape(n)}</a>' for s, n in links)

all_slugs = []
for h in HUBS:
    slugs = [s for _, g in h["groups"] for s in g]
    all_slugs += slugs
    n = len(slugs)
    head = HEAD
    head = re.sub(r"<title>.*?</title>", f"<title>{html.escape(h['title'])}</title>", head, count=1)
    head = re.sub(r'<meta name="description" content="[^"]*"', f'<meta name="description" content="{html.escape(h["desc"])}"', head, count=1)
    head = head.replace(f"{SITE}/home-improvement", f"{SITE}/{h['slug']}")
    head = re.sub(r'<meta property="og:title" content="[^"]*"', f'<meta property="og:title" content="{html.escape(h["name"])}"', head, count=1)
    head = re.sub(r'<meta property="og:description" content="[^"]*"', f'<meta property="og:description" content="{html.escape(h["lead"][:150])}"', head, count=1)
    head = re.sub(r'<meta property="og:image" content="[^"]*"', f'<meta property="og:image" content="{SITE}/og/{slugs[0]}.png"', head, count=1)
    il = {"@context": "https://schema.org", "@type": "ItemList", "name": h["name"],
          "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{SITE}/tools/{s}", "name": tool_meta(s)[1]} for i, s in enumerate(slugs)]}
    bc = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
          {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"},
          {"@type": "ListItem", "position": 2, "name": h["name"], "item": f"{SITE}/{h['slug']}"}]}
    head = re.sub(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "ItemList".*?</script>',
                  lambda m: '<script type="application/ld+json">' + json.dumps(il, ensure_ascii=False) + "</script>", head, count=1, flags=re.S)
    head = re.sub(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "BreadcrumbList".*?</script>',
                  lambda m: '<script type="application/ld+json">' + json.dumps(bc, ensure_ascii=False) + "</script>", head, count=1, flags=re.S)
    body = [f'<div class="page-header"><h1>{html.escape(h["name"])}</h1><p>{html.escape(h["lead"])}</p>'
            f'<p style="font-size:.95rem;opacity:.85">{n} free tools · no signup · runs in your browser</p></div>']
    for i, (gname, g) in enumerate(h["groups"]):
        body.append(f'<section class="section" id="g{i+1}"><div class="section-inner"><h2 style="margin-bottom:18px">{html.escape(gname)}</h2>'
                    f'<div class="categories-grid">{"".join(card(s) for s in g)}</div></div></section>')
    gt, items = h["guide"]
    body.append('<section class="section"><div class="section-inner"><div class="content-inner" style="max-width:100%;border:1px solid var(--border)">'
                f'<h2>{html.escape(gt)}</h2><ul>' + "".join(f"<li>{x}</li>" for x in items) + "</ul>"
                f'<h3>More categories</h3><p>{other_hubs(h["slug"])} · <a href="/tools">All tools</a></p></div></div></section>\n')
    open(f"{h['slug']}.html", "w", encoding="utf-8").write(head + "\n".join(body) + FOOT)

# every tool belongs to exactly one hub (or Home & Garden)
home = set(re.findall(r'href="/tools/([a-z0-9-]+)"', shell[head_end:foot_start]))
tools = {f[6:-5] for f in glob.glob("tools/*.html")}
dupes = {s for s in all_slugs if all_slugs.count(s) > 1}
missing = tools - set(all_slugs) - home
unknown = set(all_slugs) - tools
assert not dupes and not missing and not unknown, (dupes, missing, unknown)
HUB_OF = {s: h for h in HUBS for _, g in h["groups"] for s in g}

# tool pages: breadcrumbs -> real hub URL
for slug, h in HUB_OF.items():
    f = f"tools/{slug}.html"; s = open(f, encoding="utf-8").read(); o = s
    s = re.sub(r'(<div class="tool-breadcrumb">\s*<a href="/">Home</a> › )<a href="/tools">Tools</a> › <a href="/tools\?cat=[a-z]+">[^<]*</a>',
               rf'\1<a href="/{h["slug"]}">{html.escape(h["name"])}</a>', s, count=1)
    def fix_ld(m):
        d = json.loads(m.group(1))
        if d.get("@type") != "BreadcrumbList": return m.group(0)
        last = d["itemListElement"][-1]
        d["itemListElement"] = [d["itemListElement"][0],
            {"@type": "ListItem", "position": 2, "name": h["name"], "item": f"{SITE}/{h['slug']}"},
            {"@type": "ListItem", "position": 3, "name": last["name"], "item": last["item"]}]
        return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + "</script>"
    s = re.sub(r'<script type="application/ld\+json">(\{"@context": "https://schema.org", "@type": "BreadcrumbList".*?)</script>', fix_ld, s, flags=re.S)
    if s != o: open(f, "w", encoding="utf-8").write(s)

# old /tools?cat= links -> real hub URLs
CAT_MAP = {"text": "text-tools", "developer": "developer-tools", "seo": "seo-tools", "math": "math-calculators",
           "unit": "unit-converters", "converter": "unit-converters", "security": "everyday-tools", "image": "everyday-tools",
           "business": "finance-calculators", "utility": "everyday-tools", "random": "everyday-tools", "design": "developer-tools"}
files = glob.glob("*.html") + glob.glob("tools/*.html") + glob.glob("blog/*.html")
for f in files:
    s = open(f, encoding="utf-8").read(); o = s
    s = re.sub(r'href="/tools\?cat=([a-z]+)"', lambda m: f'href="/{CAT_MAP.get(m.group(1), "tools")}"', s)
    if s != o: open(f, "w", encoding="utf-8").write(s)

print("hubs:", len(HUBS), "tools mapped:", len(HUB_OF), "home&garden:", len(home & tools))
