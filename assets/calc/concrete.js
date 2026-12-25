/* Concrete quantities. Pure functions, no DOM: the same file runs in the browser and in the
   build (node build.js), so the charts on the page are computed by the calculator itself.

   Bag yields are from the QUIKRETE Concrete Mix (No. 1101) data sheet, revised October 2022:
   40 lb = 0.30 cu ft, 50 lb = 0.375, 60 lb = 0.45, 80 lb = 0.60. */
(function (root) {
  'use strict';
  var CUFT_PER_YD = 27;
  var BAGS = [{ lb: 40, cuft: 0.30 }, { lb: 50, cuft: 0.375 }, { lb: 60, cuft: 0.45 }, { lb: 80, cuft: 0.60 }];
  var POSTS = { none: 0, '4x4': 3.5 * 3.5, '6x6': 5.5 * 5.5 };   // actual cross-section, square inches
  var MIN_THICKNESS_IN = 2;                                      // data sheet: "2 in (50 mm) thick or more"

  function num(v) { v = parseFloat(v); return isFinite(v) && v > 0 ? v : 0; }
  function feet(ft, inches) { return num(ft) + num(inches) / 12; }

  /* Volume of one pour in cubic feet, before waste. */
  function pourVolume(p) {
    var qty = Math.max(1, Math.round(num(p.qty)) || 1);
    var v = 0;
    if (p.type === 'slab') {
      v = feet(p.lenFt, p.lenIn) * feet(p.widFt, p.widIn) * num(p.thickIn) / 12;
    } else if (p.type === 'footing') {
      v = feet(p.lenFt, p.lenIn) * (num(p.widIn) / 12) * (num(p.depthIn) / 12);
    } else if (p.type === 'round') {
      var area = Math.PI * Math.pow(num(p.diaIn) / 2, 2);        // square inches
      var post = p.post === 'round' ? Math.PI * Math.pow(num(p.postDiaIn) / 2, 2) : (POSTS[p.post] || 0);
      v = Math.max(0, area - post) / 144 * feet(p.depthFt, p.depthIn);
    } else if (p.type === 'steps') {
      var n = Math.round(num(p.steps));
      v = feet(p.widFt, p.widIn) * (num(p.riseIn) / 12) * (num(p.runIn) / 12) * n * (n + 1) / 2;
    }
    return v * qty;
  }

  function label(p) {
    var qty = Math.max(1, Math.round(num(p.qty)) || 1), x = qty > 1 ? qty + ' × ' : '';
    function fi(ft, inch) { ft = num(ft); inch = num(inch); return (ft ? ft + ' ft' : '') + (ft && inch ? ' ' : '') + (inch ? inch + ' in' : '') || '0 ft'; }
    if (p.type === 'slab') return x + 'slab ' + fi(p.lenFt, p.lenIn) + ' × ' + fi(p.widFt, p.widIn) + ', ' + num(p.thickIn) + ' in thick';
    if (p.type === 'footing') return x + 'footing ' + fi(p.lenFt, p.lenIn) + ' long, ' + num(p.widIn) + ' in wide, ' + num(p.depthIn) + ' in deep';
    if (p.type === 'round') {
      var post = p.post === '4x4' ? ' around a 4×4 post' : p.post === '6x6' ? ' around a 6×6 post' : p.post === 'round' ? ' around a ' + num(p.postDiaIn) + ' in round post' : '';
      return x + (post ? 'post hole ' : 'round hole or column ') + num(p.diaIn) + ' in across, ' + fi(p.depthFt, p.depthIn) + ' deep' + post;
    }
    if (p.type === 'steps') return x + 'set of ' + Math.round(num(p.steps)) + ' steps, ' + fi(p.widFt, p.widIn) + ' wide';
    return '';
  }

  function bagsFor(cuft, bag) { return cuft > 0 ? Math.ceil(cuft / bag.cuft - 1e-9) : 0; }
  function roundUpQuarter(yd) { return yd > 0 ? Math.ceil(yd * 4 - 1e-9) / 4 : 0; }

  /* state: { pours: [...], wastePct, bagLb, bagPrice, yardPrice } */
  function project(state) {
    var pours = (state.pours || []).map(function (p) { return { label: label(p), cuft: pourVolume(p), type: p.type, thin: p.type === 'slab' && num(p.thickIn) > 0 && num(p.thickIn) < MIN_THICKNESS_IN }; });
    var net = pours.reduce(function (a, p) { return a + p.cuft; }, 0);
    var waste = Math.min(50, num(state.wastePct));
    var total = net * (1 + waste / 100);
    var bags = BAGS.map(function (b) {
      var count = bagsFor(total, b);
      return { lb: b.lb, cuft: b.cuft, count: count, weight: count * b.lb };
    });
    var chosen = bags.filter(function (b) { return b.lb === +state.bagLb; })[0] || bags[3];
    var bagPrice = num(state.bagPrice), yardPrice = num(state.yardPrice);
    var order = roundUpQuarter(total / CUFT_PER_YD);
    return {
      pours: pours, netCuft: net, wastePct: waste, cuft: total, yd: total / CUFT_PER_YD,
      bags: bags, chosen: chosen, bagCost: bagPrice ? chosen.count * bagPrice : null,
      order: order, orderCost: yardPrice ? order * yardPrice : null,
      thin: pours.some(function (p) { return p.thin; })
    };
  }

  /* Plain-language advice from the size of the job. A rule of thumb, stated as one on the page. */
  function advice(r) {
    if (!r.cuft) return '';
    var b = r.bags[3];
    if (r.yd <= 0.5) return 'A job this size is normally done with bags.';
    if (r.yd <= 1) return 'Bags or a truck both work here. ' + b.count + ' eighty-pound bags is ' + b.weight.toLocaleString('en-US') + ' lb to carry and mix, so rent a mixer or get help.';
    return 'Above about one cubic yard, ordering ready-mix is usually the easier way: in bags this is ' + b.count + ' eighty-pound bags, ' + b.weight.toLocaleString('en-US') + ' lb to carry and mix.';
  }

  var api = { CUFT_PER_YD: CUFT_PER_YD, BAGS: BAGS, MIN_THICKNESS_IN: MIN_THICKNESS_IN, feet: feet, pourVolume: pourVolume, label: label, bagsFor: bagsFor, roundUpQuarter: roundUpQuarter, project: project, advice: advice };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Concrete = api;
})(typeof window !== 'undefined' ? window : globalThis);
