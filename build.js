#!/usr/bin/env node
/* Builds the whole site into the repo root (Cloudflare Pages serves the root as-is, so the output is committed).
     node build.js        build, then check every page
   Pages live in src/pages. Calculator logic lives in assets/calc and is used both here and in the browser. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const layout = require('./src/layout'), site = require('./src/site');
const root = __dirname;

// FULL = false while the old site's pages still exist: only the rebuilt calculators are generated here, and the
// home page, hubs, sitemap and robots.txt stay with the Python scripts in scripts/. Set FULL = true once every
// indexable calculator is rebuilt; then this file writes the whole site (home.js and static.js are ready for that).
const FULL = false;
const calculators = [require('./src/pages/concrete')];
const pages = FULL ? [require('./src/pages/home'), ...calculators, ...require('./src/pages/static')] : calculators;

// one version string for all assets, so a change busts caches everywhere
const assetFiles = ['assets/site.css', ...fs.readdirSync(path.join(root, 'assets/calc')).map(f => 'assets/calc/' + f)].sort();
const v = crypto.createHash('sha1').update(assetFiles.map(f => fs.readFileSync(path.join(root, f))).join('')).digest('hex').slice(0, 10);

for (const p of pages) {
  const out = path.join(root, p.file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, layout(p, v));
}

const indexable = pages.filter(p => !p.noindex);
if (FULL) {
  // sitemap: indexable pages only; lastmod is the day the generated file last changed in git (today if uncommitted)
  const { execSync } = require('child_process');
  const today = new Date().toISOString().slice(0, 10);
  function lastmod(file) {
    try {
      if (execSync(`git status --porcelain -- "${file}"`, { cwd: root }).toString().trim()) return today;
      return execSync(`git log -1 --format=%cs -- "${file}"`, { cwd: root }).toString().trim() || today;
    } catch (e) { return today; }
  }
  fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    indexable.map(p => `  <url><loc>${site.url}${p.path === '/' ? '/' : p.path}</loc><lastmod>${lastmod(p.file)}</lastmod></url>`).join('\n') + '\n</urlset>\n');
  fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

}

// ---- checks
const problems = [];
const redirects = fs.readFileSync(path.join(root, '_redirects'), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#')).map(l => l.split(/\s+/)[0]);
const exists = href => {
  const p = href.split('#')[0].split('?')[0];
  if (p === '' || p === '/') return true;
  const f = path.join(root, p);
  return (fs.existsSync(f) && fs.statSync(f).isFile()) || fs.existsSync(f + '.html') || redirects.includes(p);
};
const titles = new Set();
for (const p of pages) {
  const html = fs.readFileSync(path.join(root, p.file), 'utf8');
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const h = m[1];
    if (/^(https?:|mailto:|data:|#)/.test(h)) { if (h.startsWith(site.url) && !exists(h.slice(site.url.length))) problems.push(`${p.file}: broken ${h}`); continue; }
    if (!h.startsWith('/')) problems.push(`${p.file}: relative link ${h}`); else if (!exists(h)) problems.push(`${p.file}: broken ${h}`);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) { try { JSON.parse(m[1]); } catch (e) { problems.push(`${p.file}: invalid JSON-LD`); } }
  if (titles.has(p.title)) problems.push(`${p.file}: duplicate title`); titles.add(p.title);
  if (!p.noindex && p.title.length > 65) problems.push(`${p.file}: title is ${p.title.length} characters`);
  if (!p.noindex && (p.description.length < 70 || p.description.length > 165)) problems.push(`${p.file}: description is ${p.description.length} characters`);
  if ((html.match(/<h1[ >]/g) || []).length !== 1) problems.push(`${p.file}: needs exactly one h1`);
  if (/\bundefined\b|\bNaN\b|\[object Object\]/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) problems.push(`${p.file}: template leak (undefined / NaN)`);
}
console.log(`built ${pages.length} page(s)${FULL ? ', sitemap and robots.txt' : ' (hybrid: old pipeline writes the rest)'}, assets v=${v}`);
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
console.log('check: OK');
