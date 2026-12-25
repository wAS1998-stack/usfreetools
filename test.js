#!/usr/bin/env node
/* Hand-checked cases for the calculators. Each expected value was worked out separately from the
   code (the arithmetic is in the comment). Run with: node test.js */
'use strict';
const C = require('./assets/calc/concrete.js');
let failed = 0;
function near(name, got, want, tol) {
  const ok = Math.abs(got - want) <= (tol || 1e-6);
  if (!ok) failed++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name + ': ' + got + (ok ? '' : ' (expected ' + want + ')'));
}
// 10 ft × 10 ft × 4/12 ft = 33.3333 cu ft
near('slab 10x10x4in', C.pourVolume({ type: 'slab', lenFt: 10, widFt: 10, thickIn: 4 }), 33.333333, 1e-5);
// 12 ft 6 in × 8 ft 3 in × 5/12 = 12.5 × 8.25 × 0.416667 = 42.96875
near('slab 12ft6 x 8ft3 x 5in', C.pourVolume({ type: 'slab', lenFt: 12, lenIn: 6, widFt: 8, widIn: 3, thickIn: 5 }), 42.96875, 1e-6);
// 20 ft × 16/12 × 8/12 = 17.7778
near('footing 20ft x16in x8in', C.pourVolume({ type: 'footing', lenFt: 20, widIn: 16, depthIn: 8 }), 17.777778, 1e-5);
// (π·5² − 3.5²)/144 × 2.5 ft = (78.5398 − 12.25)/144 × 2.5 = 1.150865
near('10in hole 30in deep, 4x4 post', C.pourVolume({ type: 'round', diaIn: 10, depthFt: 2, depthIn: 6, post: '4x4' }), 1.150865, 1e-5);
// π·6²/144 × 4 ft = 0.785398 × 4 = 3.141593, times 6 piers = 18.849556
near('six 12in piers 4ft deep, no post', C.pourVolume({ type: 'round', diaIn: 12, depthFt: 4, post: 'none', qty: 6 }), 18.849556, 1e-5);
// (π·8² − π·2²)/144 × 3 ft = 188.4956/144 × 3 = 3.926991
near('16in hole 3ft deep, 4in round post', C.pourVolume({ type: 'round', diaIn: 16, depthFt: 3, post: 'round', postDiaIn: 4 }), 3.926991, 1e-5);
// 4 ft × 7/12 × 11/12 × (3·4/2 = 6) = 12.8333
near('3 steps 4ft wide 7in rise 11in run', C.pourVolume({ type: 'steps', widFt: 4, riseIn: 7, runIn: 11, steps: 3 }), 12.833333, 1e-5);

// project: 10×10 slab at 4 in with 10% extra = 36.6667 cu ft = 1.358 cu yd
const r = C.project({ pours: [{ type: 'slab', lenFt: 10, widFt: 10, thickIn: 4 }], wastePct: 10, bagLb: 80, bagPrice: 6.5, yardPrice: 160 });
near('project cu ft', r.cuft, 36.666667, 1e-5);
near('project cu yd', r.yd, 1.358025, 1e-5);
// 36.6667/0.30 = 122.2 → 123;  /0.375 = 97.8 → 98;  /0.45 = 81.5 → 82;  /0.60 = 61.1 → 62
near('40 lb bags', r.bags[0].count, 123); near('50 lb bags', r.bags[1].count, 98);
near('60 lb bags', r.bags[2].count, 82); near('80 lb bags', r.bags[3].count, 62);
near('80 lb weight', r.bags[3].weight, 4960);                 // 62 × 80
near('bag cost', r.bagCost, 403);                             // 62 × 6.50
near('ready-mix order', r.order, 1.5);                        // 1.358 → next quarter yard
near('ready-mix cost', r.orderCost, 240);                     // 1.5 × 160
// exactly one yard must not round up: 27 cu ft / 0.60 = 45 bags, order 1.00
const y = C.project({ pours: [{ type: 'slab', lenFt: 9, widFt: 9, thickIn: 4 }], wastePct: 0, bagLb: 80 });
near('one yard exactly', y.cuft, 27, 1e-9); near('45 bags per yard', y.bags[3].count, 45); near('order 1.00', y.order, 1);
// bags per cubic yard: 90, 72, 60, 45
C.BAGS.forEach((b, i) => near('bags per yard ' + b.lb + ' lb', C.bagsFor(27, b), [90, 72, 60, 45][i]));
// empty and bad input give zero, not NaN
near('empty input', C.project({ pours: [{ type: 'slab' }], wastePct: 10 }).cuft, 0);
near('negative input', C.pourVolume({ type: 'slab', lenFt: -5, widFt: 10, thickIn: 4 }), 0);
console.log(failed ? failed + ' FAILED' : 'all tests passed');
process.exit(failed ? 1 : 0);
