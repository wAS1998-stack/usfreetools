'use strict';
const site = require('../site');
module.exports = {
  path: '/', file: 'index.html',
  title: 'USFreeTools — Home Project Calculators That Tell You What to Buy',
  description: 'Free calculators for home and yard projects, in feet and inches. Each gives a shopping list, shows its formula and names the source for every number.',
  jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url + '/' },
           { '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: site.url + '/', logo: site.url + '/icon-512.png' }],
  body: `<div class="wrap">
<section class="hero">
  <h1>Work out what to buy before you start the job.</h1>
  <p class="lede">Free calculators for home and yard projects, in feet and inches. Each one covers the whole job, gives you a shopping list, and names the source for every number it uses.</p>
</section>

<section id="calculators" aria-labelledby="h-calc">
  <h2 id="h-calc">Calculators</h2>
  <div class="cards">
    <a class="card" href="/tools/concrete-calculator">
      <span class="tag">Concrete</span>
      <h3>Concrete calculator</h3>
      <p>Add every pour in the project: slab, footings, post holes, steps. Get cubic yards, bags by size, and a ready-mix order.</p>
      <span class="go">Open the calculator →</span>
    </a>
    <div class="card soon">
      <span class="tag">Next</span>
      <h3>Being built one at a time</h3>
      <p>Paint, mulch and topsoil, gravel, tile and flooring, drywall, deck boards. Each is finished and checked before the next one starts.</p>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="h-how">
  <h2 id="h-how">How each calculator is built</h2>
  <ol class="steps">
    <li><b>The whole job, not one shape</b><span>A patio is rarely just a slab. You can add the footings, post holes and steps to the same project and get one total.</span></li>
    <li><b>Numbers with a source</b><span>Bag yields and coverage come from the manufacturer's data sheet. Thickness and depth guidance names who says so, with a link.</span></li>
    <li><b>Checked by hand</b><span>Every result is compared with a separate hand calculation before the page goes up. The <a href="/methodology">method is written down</a>.</span></li>
  </ol>
</section>
</div>`
};
