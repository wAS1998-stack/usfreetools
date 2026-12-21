#!/usr/bin/env python3
"""Set every sitemap <lastmod> to the date the page's file last changed.

Run from the repo root (postprocess.py calls it last):
    python3 scripts/sitemap_lastmod.py
Uses the date of the last commit that touched the page's .html file; a file with
uncommitted changes gets today's date. Google only trusts lastmod when it is
consistently accurate, so a stale or invented date is worse than none.
The sitemap index gets the newest lastmod of each child sitemap.
"""
import datetime, os, re, subprocess

TODAY = datetime.date.today().isoformat()
DIRTY = set(subprocess.run(["git", "diff", "--name-only", "HEAD"], capture_output=True, text=True).stdout.split())
DIRTY |= set(subprocess.run(["git", "ls-files", "--others", "--exclude-standard"], capture_output=True, text=True).stdout.split())

# One git log pass: newest commit date per file.
last = {}
out = subprocess.run(["git", "log", "--format=@%cs", "--name-only", "HEAD"], capture_output=True, text=True).stdout
date = None
for line in out.splitlines():
    if line.startswith("@"):
        date = line[1:]
    elif line and line not in last:
        last[line] = date

def file_for(loc):
    path = re.sub(r"^https://usfreetools\.com/?", "", loc).rstrip("/")
    for cand in ([path + ".html", path + "/index.html"] if path else ["index.html"]):
        if os.path.exists(cand):
            return cand
    return None

def page_date(loc):
    f = file_for(loc)
    if f is None:
        return None
    return TODAY if f in DIRTY else last.get(f)

index = "sitemap.xml"
sm_index = open(index, encoding="utf-8").read()
changed = missing = 0
for child in re.findall(r"<loc>https://usfreetools\.com/([^<]+\.xml)</loc>", sm_index):
    s = open(child, encoding="utf-8").read()
    newest = "0000-00-00"
    def fix(m):
        global changed, missing, newest
        loc, lm = m.group(1), m.group(2)
        d = page_date(loc)
        if d is None:
            missing += 1
            d = lm
        newest = max(newest, d)
        if d != lm:
            changed += 1
        return m.group(0).replace(f"<lastmod>{lm}</lastmod>", f"<lastmod>{d}</lastmod>")
    s2 = re.sub(r"<url><loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>.*?</url>", fix, s)
    if s2 != s:
        open(child, "w", encoding="utf-8").write(s2)
    sm_index = re.sub(rf"(<loc>https://usfreetools\.com/{re.escape(child)}</loc><lastmod>)[^<]+", rf"\g<1>{newest}", sm_index)
open(index, "w", encoding="utf-8").write(sm_index)
print(f"sitemap_lastmod: {changed} lastmod values updated, {missing} URLs with no matching file")
