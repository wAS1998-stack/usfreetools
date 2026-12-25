#!/usr/bin/env python3
"""Whole-site check. Run from the repo root before every push; exits 1 on any problem.

    python3 scripts/check.py

- every internal link, script, stylesheet and JSON-LD URL resolves to a file or a _redirects rule
- every JSON-LD block parses; every page's HTML tags balance; no duplicate <title>
- sitemap-main.xml lists exactly the indexable pages (no noindex page, no missing page)
- nothing links to the removed /convert/, /percent/ or /height/ sections
"""
import collections, glob, json, os, re, sys
from html.parser import HTMLParser
root='.'
redir={l.split()[0] for l in open('_redirects') if l.strip() and not l.startswith('#')}
def exists(path):
    path=path.split('#')[0].split('?')[0]
    if path in ('','/'): return True
    p=path.lstrip('/')
    return os.path.isfile(p) or os.path.isfile(p+'.html') or os.path.isfile(os.path.join(p,'index.html')) or path in redir
pages=[f for f in glob.glob('*.html')+glob.glob('tools/*.html')+glob.glob('blog/*.html')+glob.glob('embed/*.html')]
broken=collections.Counter(); badld=[]; unbalanced=[]; noidx=[]; titles=collections.Counter(); 
VOID={'meta','link','br','img','input','hr','source','area','base','col','embed','track','wbr'}
class P(HTMLParser):
    def __init__(s): super().__init__(); s.stack=[]; s.err=0
    def handle_starttag(s,t,a):
        if t not in VOID: s.stack.append(t)
    def handle_endtag(s,t):
        if t in VOID: return
        if s.stack and s.stack[-1]==t: s.stack.pop()
        elif t in s.stack:
            while s.stack and s.stack.pop()!=t: s.err+=1
        else: s.err+=1
for f in pages:
    s=open(f,encoding='utf-8').read()
    for h in re.findall(r'(?:href|src)="([^"]+)"',s):
        if h.startswith(('http://','https://','mailto:','data:','#','javascript:','tel:')):
            m=re.match(r'https://usfreetools\.com(/[^"]*)?$',h)
            if m and not exists(m.group(1) or '/'): broken[(h,f)]+=1
            continue
        if not h.startswith('/'): 
            broken[('REL '+h,f)]+=1; continue
        if not exists(h): broken[(h,f)]+=1
    for b in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):
        try:
            d=json.loads(b)
            for u in re.findall(r'https://usfreetools\.com(/[^"\\ ]*)',b):
                if '{' in u: continue
                if not exists(u): broken[('LD '+u,f)]+=1
        except Exception as e: badld.append((f,str(e)[:60]))
    p=P(); p.feed(s)
    if p.err or p.stack: unbalanced.append((f,p.err,p.stack[-3:]))
    m=re.search(r'<meta name="robots" content="([^"]*)"',s)
    if m and 'noindex' in m.group(1): noidx.append(f)
    t=re.search(r'<title>(.*?)</title>',s,re.S)
    if not f.startswith('embed/'): titles[t.group(1).strip() if t else None]+=1
print('pages',len(pages),'broken',len(broken),'bad json-ld',len(badld),'unbalanced',len(unbalanced),'noindex',len(noidx))
for k,v in list(broken.items())[:25]: print('  BROKEN',k)
for x in badld[:10]: print('  LD',x)
for x in unbalanced[:10]: print('  UNBAL',x)
print('dup titles',[t for t,n in titles.items() if n>1][:5])
# sitemap: every URL exists, is indexable; every indexable non-embed page is in sitemap
sm=re.findall(r'<loc>([^<]+)</loc>',open('sitemap-main.xml').read())
smset=set(sm)
mismatch=[]
miss=[u for u in sm if not exists(u.replace('https://usfreetools.com',''))]
print('sitemap urls',len(sm),'missing files',miss[:5])
for f in pages:
    if f.startswith('embed/') or f.startswith('google') or f in ('404.html', 'sitemap.html'): continue
    u='https://usfreetools.com/'+('' if f=='index.html' else f[:-5])
    if (f in noidx) == (u in smset):
        print('  SITEMAP MISMATCH',f, 'noindex' if f in noidx else 'index'); mismatch.append(f)
# links from pages to gone sections
gone=[f for f in pages if re.search(r'(?:href|url)[=:]\s*"(?:https://usfreetools\.com)?/(?:convert|percent|height)[/"]',open(f).read())]
print('links to removed sections:',gone[:5])
dups=[t for t,n in titles.items() if n>1]
if broken or badld or unbalanced or miss or mismatch or gone or dups:
    sys.exit(1)
print('check: OK')
