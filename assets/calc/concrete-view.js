/* HTML for the concrete calculator. Shared by the build (prerender) and the browser (updates),
   so the page that loads is exactly what the script would draw. No DOM access here. */
(function (root) {
  'use strict';
  var C = typeof module !== 'undefined' && module.exports ? require('./concrete.js') : root.Concrete;

  var TYPES = [['slab', 'Slab, patio or pad'], ['footing', 'Footing or trench'], ['round', 'Post hole, pier or round column'], ['steps', 'Steps']];
  var DEFAULTS = {
    slab: { type: 'slab', qty: 1, lenFt: 10, lenIn: 0, widFt: 10, widIn: 0, thickIn: 4 },
    footing: { type: 'footing', qty: 1, lenFt: 20, lenIn: 0, widIn: 16, depthIn: 8 },
    round: { type: 'round', qty: 1, diaIn: 10, depthFt: 2, depthIn: 6, post: '4x4', postDiaIn: 4 },
    steps: { type: 'steps', qty: 1, steps: 3, widFt: 4, widIn: 0, riseIn: 7, runIn: 11 }
  };
  var DEFAULT_STATE = { pours: [DEFAULTS.slab], wastePct: 10, bagLb: 80, bagPrice: '', yardPrice: '' };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n(v, d) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function money(v) { return '$' + n(v, Math.round(v * 100) % 100 ? 2 : 0); }
  function val(v) { return v === undefined || v === null ? '' : esc(v); }

  function numInput(k, v, aria, attrs) {
    return '<input type="number" inputmode="decimal" min="0" step="any" data-k="' + k + '" value="' + val(v) + '" aria-label="' + aria + '"' + (attrs || '') + '>';
  }
  function ftIn(name, kFt, kIn, p) {
    return '<div class="f"><span class="lbl">' + name + '</span><span class="pair">' +
      '<span class="u">' + numInput(kFt, p[kFt], name + ', feet') + '<i>ft</i></span>' +
      '<span class="u">' + numInput(kIn, p[kIn], name + ', inches') + '<i>in</i></span></span></div>';
  }
  function inches(name, k, p, hint) {
    return '<div class="f"><span class="lbl">' + name + '</span><span class="u">' + numInput(k, p[k], name + ', inches') + '<i>in</i></span>' + (hint ? '<small>' + hint + '</small>' : '') + '</div>';
  }

  function dims(p) {
    if (p.type === 'slab') return ftIn('Length', 'lenFt', 'lenIn', p) + ftIn('Width', 'widFt', 'widIn', p) + inches('Thickness', 'thickIn', p);
    if (p.type === 'footing') return ftIn('Length', 'lenFt', 'lenIn', p) + inches('Width', 'widIn', p) + inches('Depth', 'depthIn', p);
    if (p.type === 'round') {
      var opts = [['none', 'No post (solid)'], ['4x4', '4×4 post'], ['6x6', '6×6 post'], ['round', 'Round post']].map(function (o) {
        return '<option value="' + o[0] + '"' + (p.post === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('');
      return inches('Hole diameter', 'diaIn', p) + ftIn('Concrete depth', 'depthFt', 'depthIn', p) +
        '<div class="f"><label class="lbl" for="post-' + p._i + '">Post in the hole</label><select id="post-' + p._i + '" data-k="post">' + opts + '</select></div>' +
        (p.post === 'round' ? inches('Post diameter', 'postDiaIn', p) : '') +
        '<p class="fieldnote">Concrete depth is the hole depth minus the gravel in the bottom and the gap left below ground, usually about 9 inches less than the hole.</p>';
    }
    return '<div class="f"><span class="lbl">Number of steps</span><span class="u">' + numInput('steps', p.steps, 'Number of steps', ' step="1"') + '</span></div>' +
      ftIn('Width', 'widFt', 'widIn', p) + inches('Rise per step', 'riseIn', p) + inches('Run per step', 'runIn', p);
  }

  function pour(p, i, count) {
    p = Object.assign({}, p, { _i: i });
    var types = TYPES.map(function (t) { return '<option value="' + t[0] + '"' + (p.type === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('');
    return '<fieldset class="pour" data-i="' + i + '"><legend>Pour ' + (i + 1) + '</legend>' +
      '<div class="grid head"><div class="f wide"><label class="lbl" for="type-' + i + '">What are you pouring?</label><select id="type-' + i + '" data-k="type">' + types + '</select></div>' +
      '<div class="f"><span class="lbl">How many</span><span class="u">' + numInput('qty', p.qty, 'How many of this pour', ' min="1" step="1"') + '</span></div></div>' +
      '<div class="grid">' + dims(p) + '</div>' +
      (count > 1 ? '<button type="button" class="link remove" data-remove="' + i + '">Remove this pour</button>' : '') +
      '</fieldset>';
  }

  function form(state) {
    var bagOpts = C.BAGS.map(function (b) { return '<option value="' + b.lb + '"' + (+state.bagLb === b.lb ? ' selected' : '') + '>' + b.lb + ' lb bags</option>'; }).join('');
    var wasteOpts = [0, 5, 10, 15].map(function (w) { return '<option value="' + w + '"' + (+state.wastePct === w ? ' selected' : '') + '>' + (w ? w + '% extra' : 'No extra') + '</option>'; }).join('');
    return '<div id="pours">' + state.pours.map(function (p, i) { return pour(p, i, state.pours.length); }).join('') + '</div>' +
      '<button type="button" class="btn ghost" data-add>+ Add another pour</button>' +
      '<fieldset class="pour opts"><legend>Buying</legend><div class="grid">' +
      '<div class="f"><label class="lbl" for="waste">Extra for spills and uneven ground</label><select id="waste" data-s="wastePct">' + wasteOpts + '</select></div>' +
      '<div class="f"><label class="lbl" for="bag">Bag size</label><select id="bag" data-s="bagLb">' + bagOpts + '</select></div>' +
      '<div class="f"><label class="lbl" for="bagprice">Price per bag <em>(optional)</em></label><span class="u pre"><i>$</i><input type="number" inputmode="decimal" min="0" step="any" id="bagprice" data-s="bagPrice" value="' + val(state.bagPrice) + '" placeholder="your store"></span></div>' +
      '<div class="f"><label class="lbl" for="ydprice">Ready-mix price per cubic yard <em>(optional)</em></label><span class="u pre"><i>$</i><input type="number" inputmode="decimal" min="0" step="any" id="ydprice" data-s="yardPrice" value="' + val(state.yardPrice) + '" placeholder="your supplier"></span></div>' +
      '</div></fieldset>';
  }

  function results(r) {
    if (!r.cuft) return '<p class="empty">Enter the size of your pour to see how much concrete to buy.</p>';
    var rows = r.bags.map(function (b) {
      return '<tr' + (b.lb === r.chosen.lb ? ' class="on"' : '') + '><th scope="row">' + b.lb + ' lb</th><td>' + n(b.count, 0) + '</td><td>' + n(b.weight, 0) + ' lb</td></tr>';
    }).join('');
    var bagCost = r.bagCost === null ? '<p class="hint">Add your store’s price per bag to see the cost.</p>'
      : '<p class="cost">' + n(r.chosen.count, 0) + ' × ' + r.chosen.lb + ' lb bags = <b>' + money(r.bagCost) + '</b></p>';
    var ydCost = r.orderCost === null ? '<p class="hint">Add your supplier’s price per yard to compare.</p>'
      : '<p class="cost">' + n(r.order, 2) + ' cu yd = <b>' + money(r.orderCost) + '</b> before delivery fees</p>';
    var list = r.pours.length > 1 ? '<h3>By pour, before extra</h3><ul class="byp">' + r.pours.map(function (p) {
      return '<li><span>' + esc(p.label) + '</span><b>' + n(p.cuft, 1) + ' cu ft</b></li>';
    }).join('') + '</ul>' : '';
    return '<p class="kicker">You need</p>' +
      '<p class="big"><span class="num">' + n(r.yd, 2) + '</span> cubic yards</p>' +
      '<p class="sub">' + n(r.cuft, 1) + ' cubic feet' + (r.wastePct ? ', including ' + r.wastePct + '% extra' : ', with no extra added') + '</p>' +
      (r.thin ? '<p class="warn">A slab under ' + C.MIN_THICKNESS_IN + ' inches is thinner than standard concrete mix is made for. Use a sand or topping mix for thin pours.</p>' : '') +
      '<h3>In bags</h3><table class="bags"><thead><tr><th scope="col">Bag</th><th scope="col">Bags</th><th scope="col">To carry</th></tr></thead><tbody>' + rows + '</tbody></table>' + bagCost +
      '<h3>From a ready-mix truck</h3><p class="order">Order <b>' + n(r.order, 2) + ' cubic yards</b> <span>(rounded up to the next quarter yard)</span></p>' + ydCost +
      '<p class="advice">' + esc(C.advice(r)) + '</p>' + list +
      '<button type="button" class="btn copy" data-copy>Copy shopping list</button>';
  }

  function shoppingList(r) {
    var lines = ['Concrete: ' + n(r.yd, 2) + ' cubic yards (' + n(r.cuft, 1) + ' cu ft' + (r.wastePct ? ', includes ' + r.wastePct + '% extra' : '') + ')'];
    r.pours.forEach(function (p) { lines.push('- ' + p.label + ': ' + n(p.cuft, 1) + ' cu ft'); });
    lines.push('Bags: ' + n(r.chosen.count, 0) + ' × ' + r.chosen.lb + ' lb (' + n(r.chosen.weight, 0) + ' lb)' + (r.bagCost !== null ? ', ' + money(r.bagCost) : ''));
    lines.push('Or ready-mix: ' + n(r.order, 2) + ' cubic yards' + (r.orderCost !== null ? ', ' + money(r.orderCost) : ''));
    lines.push('usfreetools.com/tools/concrete-calculator');
    return lines.join('\n');
  }

  function dock(r) { return r.cuft ? '<span>' + n(r.yd, 2) + ' cu yd</span><span>' + n(r.chosen.count, 0) + ' × ' + r.chosen.lb + ' lb bags ↓</span>' : '<span>Enter a size</span><span>↓</span>'; }

  var api = { dock: dock, TYPES: TYPES, DEFAULTS: DEFAULTS, DEFAULT_STATE: DEFAULT_STATE, pour: pour, form: form, results: results, shoppingList: shoppingList, n: n, money: money, esc: esc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ConcreteView = api;
})(typeof window !== 'undefined' ? window : globalThis);
