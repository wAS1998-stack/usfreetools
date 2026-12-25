'use strict';
const site = require('../site');
const C = require('../../assets/calc/concrete.js');
const V = require('../../assets/calc/concrete-view.js');
const n = V.n;

const SRC = {
  mix: 'https://www.quikrete.com/PDFs/DATA_SHEET-Concrete%20Mix%201101.pdf',
  posts: 'https://www.quikrete.com/athome/SettingPostsInstructions.asp',
  cn: 'https://www.concretenetwork.com/Concrete/howmuch/calculator.htm'
};
const CHECKED = '25 December 2026';

// ---- charts, computed by the calculator itself
const slab = (l, w, t) => C.project({ pours: [{ type: 'slab', lenFt: l, widFt: w, thickIn: t }], wastePct: 10, bagLb: 80 });
const bag = (r, lb) => r.bags.find(b => b.lb === lb).count;
function slabTable(t) {
  const sizes = [[4, 4], [6, 6], [8, 8], [8, 10], [10, 10], [10, 12], [12, 12], [12, 16], [16, 20], [20, 20], [24, 24]];
  return `<div class="scroll"><table class="tbl"><thead><tr><th scope="col">Slab, ${t} in thick</th><th scope="col">Cubic yards</th><th scope="col">80 lb bags</th><th scope="col">60 lb bags</th></tr></thead><tbody>` +
    sizes.map(([l, w]) => { const r = slab(l, w, t); return `<tr><th scope="row">${l} × ${w} ft</th><td>${n(r.yd, 2)}</td><td>${n(bag(r, 80), 0)}</td><td>${n(bag(r, 60), 0)}</td></tr>`; }).join('') +
    '</tbody></table></div>';
}
// Fence posts by Quikrete's method: hole 3× the post width, depth = 1/3 of the height above ground + 6 in,
// 6 in of gravel in the bottom, concrete stops 3 in below ground.
function postRow(heightFt, post, dia) {
  const hole = heightFt * 12 / 3 + 6, conc = hole - 6 - 3;
  const v = C.pourVolume({ type: 'round', diaIn: dia, depthFt: 0, depthIn: conc, post, qty: 1 });
  return `<tr><th scope="row">${heightFt} ft</th><td>${dia} in × ${n(hole, 0)} in</td><td>${n(conc, 0)} in</td><td>${n(v, 2)}</td><td>${n(v / 0.375, 1)}</td><td>${n(v / 0.6, 1)}</td></tr>`;
}
const postTable = (post, dia) => `<div class="scroll"><table class="tbl"><thead><tr><th scope="col">Fence height</th><th scope="col">Hole</th><th scope="col">Concrete depth</th><th scope="col">Cubic feet per post</th><th scope="col">50 lb bags</th><th scope="col">80 lb bags</th></tr></thead><tbody>` +
  [4, 5, 6, 8].map(h => postRow(h, post, dia)).join('') + '</tbody></table></div>';

const perYard = C.BAGS.map(b => `<tr><th scope="row">${b.lb} lb</th><td>${n(b.cuft, 3).replace(/0+$/, '').replace(/\.$/, '')} cu ft</td><td>${Math.ceil(27 / b.cuft - 1e-9)}</td><td>${n(Math.ceil(27 / b.cuft - 1e-9) * b.lb, 0)} lb</td></tr>`).join('');
const cover = [3, 4, 5, 6, 8].map(t => `<tr><th scope="row">${t} in</th><td>${n(324 / t, 0)} sq ft</td><td>${n(0.6 * 12 / t, 2)} sq ft</td><td>${n(0.45 * 12 / t, 2)} sq ft</td></tr>`).join('');

const r10 = slab(10, 10, 4);
const post6 = C.pourVolume({ type: 'round', diaIn: 12, depthFt: 0, depthIn: 21, post: '4x4', qty: 1 });
const faq = [
  ['How many bags of concrete make a cubic yard?',
   `45 bags at 80 lb, 60 bags at 60 lb, 72 bags at 50 lb, or 90 bags at 40 lb. A cubic yard is 27 cubic feet, and an 80 lb bag of standard concrete mix yields about 0.60 cubic feet.`],
  ['How much concrete do I need for a 10 × 10 slab?',
   `At 4 inches thick, a 10 × 10 ft slab is ${n(r10.netCuft, 1)} cubic feet, which is ${n(r10.netCuft / 27, 2)} cubic yards. With 10% extra that is ${n(r10.yd, 2)} cubic yards: ${bag(r10, 80)} bags at 80 lb or ${bag(r10, 60)} bags at 60 lb.`],
  ['How many bags of concrete do I need per fence post?',
   `For a 6 ft fence on 4×4 posts in 12 inch holes, about ${n(post6, 2)} cubic feet per post: ${n(post6 / 0.375, 1)} bags at 50 lb or ${n(post6 / 0.6, 1)} bags at 80 lb. That assumes a 30 inch hole with 6 inches of gravel in the bottom and the concrete stopping 3 inches below the ground.`],
  ['How much area does a cubic yard of concrete cover?',
   `81 square feet at 4 inches thick, 54 square feet at 6 inches, and 108 square feet at 3 inches. Divide 324 by the thickness in inches.`],
  ['How thick should a concrete slab be?',
   `Concrete Network gives 4 inches as typical for residential patios, walkways and driveways, and 5 to 6 inches for garage floors and heavy-duty driveways. Standard bagged concrete mix is made for pours 2 inches thick or more.`]
];

const state = V.DEFAULT_STATE, result = C.project(state);

module.exports = {
  path: '/tools/concrete-calculator', file: 'tools/concrete-calculator.html', bodyClass: 'has-dock',
  title: 'Concrete Calculator — Bags & Yards for Slabs, Post Holes, Steps',
  description: 'Add every pour in your project (slab, footings, post holes, steps) and get cubic yards, bags by size and a ready-mix order. Yields from the Quikrete data sheet.',
  scripts: ['/assets/calc/concrete.js', '/assets/calc/concrete-view.js', '/assets/calc/concrete-ui.js'],
  jsonld: [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url + '/' },
      { '@type': 'ListItem', position: 2, name: 'Home & Garden', item: site.url + '/home-improvement' },
      { '@type': 'ListItem', position: 3, name: 'Concrete Calculator', item: site.url + '/tools/concrete-calculator' }] },
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Concrete Calculator', url: site.url + '/tools/concrete-calculator',
      description: 'Add every pour in a project (slab, footings, post holes, steps) and get cubic yards, bags by size and a ready-mix order.',
      applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: site.name, url: site.url + '/' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ],
  body: `<div class="wrap">
<section class="hero">
  <p class="crumb"><a href="/">Home</a> › <a href="/home-improvement">Home &amp; Garden</a> › Concrete</p>
  <h1>Concrete calculator</h1>
  <p class="lede">Add every pour in your project and get one total: cubic yards, bags by size, and what to order from a ready-mix truck.</p>
  <p class="checked"><b>✓</b> Bag yields from the <a href="${SRC.mix}" rel="noopener">QUIKRETE Concrete Mix data sheet</a>. Results checked by hand on ${CHECKED}.</p>
</section>

<section class="calc" aria-label="Concrete calculator">
  <form id="calc-form" autocomplete="off" novalidate>${V.form(state)}</form>
  <div id="calc-out" class="calc-out" aria-live="polite">${V.results(result)}</div>
</section>
<a class="dock" id="dock" href="#calc-out">${V.dock(result)}</a>

<div class="prose">
<section class="section" aria-labelledby="h-slabs">
  <h2 id="h-slabs">Concrete for common slab sizes</h2>
  <p>Every figure below includes 10% extra, the margin <a href="${SRC.cn}" rel="noopener">Concrete Network</a> builds into its own estimates. Ground is never perfectly flat and forms bow, so the exact volume always comes up short.</p>
</section>
</div>
${slabTable(4)}
${slabTable(6)}
<div class="prose">
<p class="note">Bags are rounded up to whole bags. Cubic yards are the exact volume plus 10%.</p>

<section class="section" aria-labelledby="h-posts">
  <h2 id="h-posts">Concrete per fence post</h2>
  <p><a href="${SRC.posts}" rel="noopener">QUIKRETE's post-setting instructions</a> call for a hole three times the width of the post, dug to one third to one half of the post's height above ground plus 6 inches. Put 6 inches of gravel in the bottom and stop the concrete 3 to 4 inches below ground level. So the concrete is about 9 inches shallower than the hole.</p>
  <h3>4×4 posts in 12 inch holes</h3>
  <p>A 4×4 is 3.5 inches wide, so three times its width is 10.5 inches. A 12 inch auger is the nearest common size above that.</p>
</section>
</div>
${postTable('4x4', 12)}
<div class="prose"><h3>6×6 posts in 16 inch holes</h3></div>
${postTable('6x6', 16)}
<div class="prose">
<p class="note">Hole depth uses the one-third rule. Bags are shown to one decimal so you can multiply by the number of posts, then round up. Where the ground freezes, your building department may require posts and footings to go deeper, below the frost line.</p>

<section class="section" aria-labelledby="h-math">
  <h2 id="h-math">How the calculator works it out</h2>
  <p>Everything is converted to feet, multiplied out to cubic feet, then divided by 27 for cubic yards.</p>
  <ul>
    <li><b>Slab:</b> length × width × thickness.</li>
    <li><b>Footing:</b> length × width × depth.</li>
    <li><b>Post hole or round column:</b> π × (diameter ÷ 2)² × depth, minus the space the post takes up. A 4×4 post is really 3.5 × 3.5 inches and a 6×6 is 5.5 × 5.5.</li>
    <li><b>Steps:</b> width × rise × run × n(n + 1) ÷ 2 for n steps poured solid. Each step sits on a full block of concrete as deep as all the steps below it.</li>
  </ul>
  <p class="formula">10 ft × 10 ft × (4 ÷ 12) ft = ${n(r10.netCuft, 2)} cu ft<br>${n(r10.netCuft, 2)} × 1.10 = ${n(r10.cuft, 2)} cu ft with 10% extra<br>${n(r10.cuft, 2)} ÷ 27 = ${n(r10.yd, 2)} cubic yards<br>${n(r10.cuft, 2)} ÷ 0.60 = ${n(r10.cuft / 0.6, 1)}, so ${bag(r10, 80)} bags at 80 lb</p>
</section>

<section class="section" aria-labelledby="h-bags">
  <h2 id="h-bags">Bags or a ready-mix truck?</h2>
  <p>The arithmetic decides it. One cubic yard is 45 eighty-pound bags: 3,600 lb to load, carry and mix, and all of it has to be placed before the first batch stiffens. Concrete Network's advice is that larger jobs such as driveways are easier ordered by the yard, with bags for the smaller ones. Many ready-mix suppliers have a minimum order or charge extra for small loads, so ask when you call.</p>
</section>
</div>
<div class="scroll"><table class="tbl"><thead><tr><th scope="col">Bag</th><th scope="col">Yield per bag</th><th scope="col">Bags per cubic yard</th><th scope="col">Weight per cubic yard</th></tr></thead><tbody>${perYard}</tbody></table></div>
<div class="prose">
<p class="note">Yields are for QUIKRETE Concrete Mix No. 1101. Other mixes are close but not identical, so check the bag you buy.</p>

<section class="section" aria-labelledby="h-cover">
  <h2 id="h-cover">How far concrete goes</h2>
  <p>Coverage is 324 ÷ thickness in inches, in square feet per cubic yard.</p>
</section>
</div>
<div class="scroll"><table class="tbl"><thead><tr><th scope="col">Thickness</th><th scope="col">One cubic yard covers</th><th scope="col">One 80 lb bag covers</th><th scope="col">One 60 lb bag covers</th></tr></thead><tbody>${cover}</tbody></table></div>
<div class="prose">
<section class="section" aria-labelledby="h-thick">
  <h2 id="h-thick">How thick to pour</h2>
  <ul>
    <li><b>Patios, walkways and ordinary driveways:</b> 4 inches is typical, according to Concrete Network.</li>
    <li><b>Garage floors and heavy-duty driveways:</b> often 5 to 6 inches, from the same source.</li>
    <li><b>Never under 2 inches</b> with standard concrete mix. The QUIKRETE data sheet says the mix is designed for pours 2 inches thick or more.</li>
    <li><b>Control joints:</b> the same data sheet says to cut joints 1 inch deep every 6 to 8 feet in a slab.</li>
  </ul>
  <p>These are general figures. A slab that carries a structure or a vehicle heavier than a car, or anything that needs a permit, should follow your local building code.</p>
</section>

<section class="section" aria-labelledby="h-faq">
  <h2 id="h-faq">Questions people ask</h2>
  ${faq.map(([q, a]) => `<h3>${q}</h3>\n  <p>${a}</p>`).join('\n  ')}
</section>

<section class="section" aria-labelledby="h-src">
  <h2 id="h-src">Sources</h2>
  <ul class="sources">
    <li><a href="${SRC.mix}" rel="noopener">QUIKRETE Concrete Mix (No. 1101) data sheet</a>, revised October 2022: yield per bag, minimum thickness, control joints.</li>
    <li><a href="${SRC.posts}" rel="noopener">QUIKRETE, Setting Posts in Concrete</a>: hole width and depth, gravel base, fill level.</li>
    <li><a href="${SRC.cn}" rel="noopener">Concrete Network, concrete calculator</a>: 10% margin, typical slab thickness, bags versus ordering by the yard.</li>
  </ul>
  <p class="note">Found a wrong number? <a href="/contact">Tell us</a> what you entered and what you expected.</p>
</section>
</div>
</div>`
};
