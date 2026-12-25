'use strict';
const site = require('./site');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MARK = '<svg viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#17150f"/><path d="M8 20V8h12" fill="none" stroke="#f6f4ef" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 20h7v-7" fill="none" stroke="#d9480f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* page: { path, title, description, body, jsonld: [], scripts: [], noindex, bodyClass }  v: asset version */
module.exports = function layout(page, v) {
  const url = site.url + (page.path === '/' ? '/' : page.path);
  const robots = page.noindex ? 'noindex, follow' : 'index, follow';
  const nav = site.nav.map(([href, text]) => `<a href="${href}"${href === page.path ? ' aria-current="page"' : ''}>${text}</a>`).join('');
  const foot = site.foot.map(([href, text]) => `<a href="${href}">${text}</a>`).join('');
  const ld = (page.jsonld || []).map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
  const scripts = (page.scripts || []).map(s => `<script defer src="${s}?v=${v}"></script>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${robots}">
${page.noindex ? '' : `<link rel="canonical" href="${url}">\n`}<meta name="theme-color" content="#17150f">
<meta property="og:site_name" content="${site.name}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(page.ogTitle || page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/site.css?v=${v}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
${ld}
<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${site.ga}');</script>
</head>
<body${page.bodyClass ? ` class="${page.bodyClass}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap"><a class="brand" href="/">${MARK}<span>US<b>Free</b>Tools</span></a><nav aria-label="Main">${nav}</nav></div></header>
<main id="main">
${page.body}
</main>
<footer class="foot"><div class="wrap"><span>© 2026 USFreeTools. Free to use. Nothing you type leaves your browser.</span><nav aria-label="Footer">${foot}</nav></div></footer>
${scripts}
</body>
</html>
`;
};
module.exports.esc = esc;
