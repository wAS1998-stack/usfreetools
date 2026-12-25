'use strict';
const site = require('../site');
const UPDATED = 'December 25, 2026';
const page = (path, title, description, h1, html, extra) => Object.assign({
  path, file: path.slice(1) + '.html', title, description,
  body: `<div class="wrap"><section class="hero"><h1>${h1}</h1></section><div class="prose">${html}</div></div>`
}, extra || {});
const mail = `<a href="mailto:${site.email}">${site.email}</a>`;

module.exports = [
  page('/about', 'About USFreeTools', 'USFreeTools is a small independent site of free calculators for home and yard projects, rebuilt from scratch in December 2026.', 'About USFreeTools', `
<p>USFreeTools is a small independent site of free calculators for home and yard projects. You enter measurements in feet and inches and get a shopping list: how much to buy, in the units it is sold in.</p>
<h2>Why the site is small</h2>
<p>An earlier version of this site had 155 tools and several thousand automatically generated pages. Most of it was no better than what already existed elsewhere, so in December 2026 we took it all down and started again.</p>
<p>The site is now rebuilt one calculator at a time. A calculator goes up only when it covers the whole job, names the source for every number, and has been checked against a hand calculation. The <a href="/methodology">methodology page</a> lists what has been published and how it was checked.</p>
<h2>What it costs and how it is paid for</h2>
<p>Everything is free and there is no account. There are no ads on the site. The calculations run in your browser, so the numbers you type are not sent to us.</p>
<h2>Contact</h2>
<p>Corrections and requests are welcome at ${mail}.</p>`),

  page('/methodology', 'How the Numbers Are Checked | USFreeTools', 'How each USFreeTools calculator is built and checked: named sources, hand-checked results, and a dated list of what was published.', 'How the numbers are checked', `
<p>A calculator is only useful if you can trust the number enough to spend money on it. This is the standard each one has to meet before it is published.</p>
<h2>The standard</h2>
<ol>
  <li><b>It covers the real job.</b> Not one shape, but the parts a project is made of, added into one total.</li>
  <li><b>It takes feet and inches</b> and answers in the units the material is sold in, with the extra you should buy.</li>
  <li><b>Every fixed number has a named source.</b> Yields and coverage come from the manufacturer's data sheet. Guidance on thickness or depth says who gives it and links to them.</li>
  <li><b>The charts are computed by the calculator.</b> The tables on a page come from the same code as the calculator above them, so the two cannot disagree.</li>
  <li><b>Results are checked by hand.</b> Before publishing, a set of cases is worked out separately and compared with the calculator's output.</li>
  <li><b>Prices are yours.</b> We do not fill in prices. Cost appears when you type what your store or supplier charges.</li>
</ol>
<h2>What we do not do</h2>
<p>We do not publish pages generated in bulk, invented statistics, or review scores nobody gave. We do not send what you type anywhere.</p>
<h2>Published calculators</h2>
<ul>
  <li><b><a href="/tools/concrete-calculator">Concrete calculator</a></b>, published 25 December 2026. Sources: QUIKRETE Concrete Mix No. 1101 data sheet (revised October 2022), QUIKRETE post-setting instructions, Concrete Network. Hand-checked cases: a 10 × 10 ft slab at 4 inches, a 20 ft footing, a 10 inch post hole around a 4×4 post, and a set of three steps.</li>
</ul>
<h2>Corrections</h2>
<p>If a result looks wrong, write to ${mail} with what you entered and what you expected. Confirmed errors are fixed and noted on this page.</p>`),

  page('/contact', 'Contact | USFreeTools', 'How to reach USFreeTools about a wrong result, a missing calculator or anything else.', 'Contact', `
<p>Email ${mail}.</p>
<p>If you are reporting a wrong result, include the numbers you entered and the answer you expected. That is usually enough to find the problem.</p>`),

  page('/privacy', 'Privacy Policy | USFreeTools', 'What USFreeTools collects (very little), how analytics are used, and what stays on your device.', 'Privacy policy', `
<p>Last updated: ${UPDATED}</p>
<h2>What you type stays with you</h2>
<p>There are no accounts. The calculators run in your browser, and the numbers you enter are not sent to or stored on our servers.</p>
<p>A calculator may save your last inputs in your browser's local storage so they are still there when you come back. That copy stays on your device, and clearing your browser's site data removes it.</p>
<h2>Analytics</h2>
<p>We use Google Analytics 4 to see which pages are used and where the site is slow or broken. It records aggregated information such as the page address, referrer, approximate region, device and browser type. It does not receive anything you type into a calculator. Google Analytics may set measurement cookies. You can block or delete cookies in your browser and the site will keep working.</p>
<h2>Advertising</h2>
<p>This site shows no advertising. We do not use ad networks or retargeting pixels, and we do not sell, rent or share data with advertisers or data brokers.</p>
<h2>Children</h2>
<p>The site is not directed to children under 13 and we do not knowingly collect personal information from them.</p>
<h2>Your rights</h2>
<p>Depending on where you live (for example under GDPR in the EU or CCPA in California) you may have rights to access, delete or restrict the use of personal data. Write to ${mail} to use them.</p>
<h2>Changes</h2>
<p>If this policy changes, the new version will be posted here with a new date.</p>`),

  page('/terms', 'Terms of Service | USFreeTools', 'The terms for using the free calculators on USFreeTools: free to use, provided as is, with no warranty.', 'Terms of service', `
<p>Last updated: ${UPDATED}</p>
<p>By using USFreeTools.com you agree to these terms.</p>
<h2>Use</h2>
<p>The calculators are free for personal and commercial use. Use them lawfully.</p>
<h2>No warranty</h2>
<p>The calculators are provided "as is", without warranty of any kind. We work to make them accurate but do not guarantee that results are free of error. You use them at your own risk.</p>
<h2>Limitation of liability</h2>
<p>USFreeTools.com is not liable for any direct, indirect, incidental or consequential damages arising from the use of, or inability to use, the site.</p>
<h2>Content</h2>
<p>The content, design and code of the site belong to USFreeTools.com unless noted otherwise. Anything you enter into a calculator remains yours; we do not store it or claim it.</p>
<h2>Advertising</h2>
<p>The site carries no advertising. If that changes, these terms and the <a href="/privacy">privacy policy</a> will be updated first.</p>
<h2>Changes and governing law</h2>
<p>We may change these terms; continued use of the site means you accept the current version. These terms are governed by the laws of the United States.</p>
<h2>Contact</h2>
<p>Questions: ${mail}.</p>`),

  page('/disclaimer', 'Disclaimer | USFreeTools', 'Material estimates on USFreeTools are for planning. Confirm quantities and code requirements before you buy or build.', 'Disclaimer', `
<p>Last updated: ${UPDATED}</p>
<h2>Estimates, not quotes</h2>
<p>Material estimates assume simple shapes and the yields printed on the manufacturer's data sheet. Site conditions, waste, delivery minimums and the exact product you buy all change the real figure. Order a sensible margin and confirm quantities with your supplier before buying.</p>
<h2>Not professional advice</h2>
<p>Nothing here is engineering, construction or legal advice. Work that carries a structure, needs a permit or must meet a building code should follow your local code and, where required, a qualified professional.</p>
<h2>Accuracy</h2>
<p>Each calculator applies a published formula to the numbers you enter, and its sources are listed on the page and on the <a href="/methodology">methodology page</a>. Results should still be checked before you rely on them for anything that matters. We are not liable for decisions made from a result.</p>
<h2>Links to other sites</h2>
<p>Sources are linked so you can check them. We are not responsible for what those sites publish.</p>
<h2>Reporting an error</h2>
<p>If a result looks wrong, write to ${mail} with what you entered and what you expected.</p>`),

  { path: '/404', file: '404.html', noindex: true, title: 'Page Not Found | USFreeTools', description: 'That page does not exist.',
    body: `<div class="wrap"><section class="hero"><h1>That page is not here.</h1><p class="lede">It may have been removed when the site was rebuilt. The calculators are on the home page.</p><p style="margin-top:22px"><a class="btn copy" style="width:auto" href="/">Go to the calculators</a></p></section></div>` }
];
