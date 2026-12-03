// Stress + correctness tests for the solver.
const S = require('../src/solver.js');
const fs = require('fs');

function rng(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// Synthetic neighbourhoods: several dense clusters plus scattered houses (city-like).
function makePoints(n, seed) {
  const r = rng(seed), pts = [];
  const hubs = Array.from({ length: 5 }, () => ({ lat: 33.40 + r() * 0.2, lng: -112.10 + r() * 0.25 }));
  for (let i = 0; i < n; i++) {
    if (r() < 0.75) { const h = hubs[Math.floor(r() * hubs.length)]; pts.push({ lat: h.lat + (r() - 0.5) * 0.02, lng: h.lng + (r() - 0.5) * 0.02 }); }
    else pts.push({ lat: 33.40 + r() * 0.2, lng: -112.10 + r() * 0.25 });
  }
  return pts;
}

// Asymmetric "road-like" matrix: straight-line x1.3 with +-10% random direction skew.
function matrix(points, seed) {
  const r = rng(seed), { dur } = S.estimateMatrix(points);
  return dur.map((row, i) => row.map((v, j) => (i === j ? 0 : Math.round(v * (0.9 + r() * 0.2)))));
}

function buildD(stops, depot, seed) {
  if (depot) return matrix([depot, ...stops], seed);
  const M = matrix(stops, seed), n = stops.length;
  return [new Array(n + 1).fill(0), ...M.map(row => [0, ...row])];
}

function validate(res, n, k, mode) {
  const seen = new Set();
  for (const r of res.routes) for (const v of r) { if (v < 1 || v > n || seen.has(v)) return 'bad/duplicate stop ' + v; seen.add(v); }
  if (seen.size !== n) return 'missing stops: ' + (n - seen.size);
  if (res.routes.length !== Math.min(k, n)) return 'route count';
  if (res.routes.some(r => !r.length)) return 'empty route';
  if (mode === 'stops') {
    const ls = res.routes.map(r => r.length);
    if (Math.max(...ls) - Math.min(...ls) > 1) return 'unbalanced ' + ls;
  }
  return null;
}

function permutations(a) {
  if (a.length <= 1) return [a];
  const out = [];
  a.forEach((x, i) => permutations(a.slice(0, i).concat(a.slice(i + 1))).forEach(p => out.push([x, ...p])));
  return out;
}
function bestTSP(nodes, c) {
  let best = Infinity;
  for (const p of permutations(nodes)) best = Math.min(best, S.routeCost(p, c));
  return best;
}
function exact(D, k, closed) { // stops mode, k = 1 or 2
  const n = D.length - 1, c = S.makeCost(D, closed), all = Array.from({ length: n }, (_, i) => i + 1);
  if (k === 1) return bestTSP(all, c);
  let best = Infinity;
  const half = Math.floor(n / 2);
  const sizes = n % 2 ? [half, half + 1] : [half];
  for (let mask = 0; mask < 1 << n; mask++) {
    const A = all.filter((_, i) => mask >> i & 1);
    if (!sizes.includes(A.length)) continue;
    const B = all.filter((_, i) => !(mask >> i & 1));
    best = Math.min(best, bestTSP(A, c) + bestTSP(B, c));
  }
  return best;
}

// Naive baseline: what a basic app does (balanced k-means groups + nearest neighbour order).
function naive(D, stops, k, closed) {
  const n = stops.length, c = S.makeCost(D, closed);
  // balanced-ish split by longitude bands
  const idx = stops.map((p, i) => [p.lng, i + 1]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const groups = Array.from({ length: k }, (_, j) => idx.slice(Math.floor(j * n / k), Math.floor((j + 1) * n / k)));
  let tot = 0;
  for (const g of groups) {
    const left = new Set(g), r = []; let cur = 0;
    while (left.size) { let b = null, bd = Infinity; for (const v of left) if (D[cur][v] < bd) { bd = D[cur][v]; b = v; } r.push(b); left.delete(b); cur = b; }
    tot += S.routeCost(r, c);
  }
  return tot;
}

let fails = 0;
const log = (...a) => console.log(...a);

log('== 1. Exact-optimum check on small cases (stops mode) ==');
let gaps = [];
for (let t = 0; t < 40; t++) {
  const n = t % 2 ? 8 : 9, k = t % 4 < 2 ? 1 : 2, closed = t % 3 === 0;
  const stops = makePoints(n, 100 + t), depot = t % 5 ? { lat: 33.5, lng: -112 } : null;
  const D = buildD(stops, depot, 500 + t);
  const res = S.solve({ D, coords: stops, depot, k, closed, timeLimit: 150, seed: t + 1 });
  const err = validate(res, n, k, 'stops'); if (err) { fails++; log('FAIL', err); }
  const opt = exact(D, k, closed), got = res.costs.reduce((a, b) => a + b, 0);
  gaps.push((got - opt) / opt * 100);
  if (got < opt - 1e-6) { fails++; log('FAIL: below optimum?!', got, opt); }
}
log(`  40 cases: matched optimum in ${gaps.filter(g => g < 1e-9).length}/40, worst gap ${Math.max(...gaps).toFixed(2)}%`);

log('\n== 2. Stress: 150 stops, 1-7 routes, both modes, open/closed, with/without start ==');
const instances = [];
const rows = [];
for (const n of [150, 120, 37, 7]) for (let k = 1; k <= 7; k++) for (const mode of ['stops', 'time']) for (const closed of [false, true]) {
  if (n < 150 && (mode === 'time' || closed)) continue;
  const seed = n * 100 + k * 10 + (mode === 'time') * 2 + closed;
  const stops = makePoints(n, seed), depot = seed % 3 ? { lat: 33.48, lng: -112.0 } : null;
  const D = buildD(stops, depot, seed + 1);
  const res = S.solve({ D, coords: stops, depot, k, mode, closed, timeLimit: 2500, seed, serviceSec: 120 });
  const err = validate(res, n, k, mode);
  if (err) { fails++; log('FAIL', n, k, mode, closed, err); }
  const tot = res.costs.reduce((a, b) => a + b, 0);
  const nv = naive(D, stops, Math.min(k, n), closed);
  rows.push({ n, k, mode, closed, depot: !!depot, total: tot, naive: nv, max: Math.max(...res.costs), sizes: res.routes.map(r => r.length).join('/'), ms: res.ms, starts: res.starts, iters: res.iters });
  if (n === 150) instances.push({ n, k, mode, closed, depot: !!depot, D, ours: res.routes, oursTotal: tot, oursMax: Math.max(...res.costs) });
}
for (const r of rows) log(`  n=${String(r.n).padStart(3)} k=${r.k} ${r.mode.padEnd(5)} ${r.closed ? 'loop' : 'open'} start=${r.depot ? 'Y' : 'N'}  total ${(r.total / 60).toFixed(0).padStart(4)} min  vs naive ${(r.naive / 60).toFixed(0).padStart(4)} min (${((1 - r.total / r.naive) * 100).toFixed(0)}% less)  sizes ${r.sizes}  ${r.ms}ms`);
const big = rows.filter(r => r.n === 150 && r.mode === 'stops');
log(`  Avg saving vs naive (150 stops, equal-stops mode): ${(big.reduce((a, r) => a + (1 - r.total / r.naive), 0) / big.length * 100).toFixed(1)}%`);

fs.writeFileSync(__dirname + '/instances.json', JSON.stringify(instances));
log(`\n${fails ? fails + ' FAILURES' : 'All validity checks passed.'}`);
process.exit(fails ? 1 : 0);
