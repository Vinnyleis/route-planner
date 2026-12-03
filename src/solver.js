/* Route solver: splits stops into 1-7 routes and orders each route.
   Works on a travel-time matrix D (seconds) where index 0 is the start point
   (or a zero-cost dummy when there is no start point) and 1..n are stops.
   Runs in a browser Web Worker or in Node for tests. */
(function (root) {
  'use strict';

  const END = -1;

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  function makeCost(D, closed) {
    return (a, b) => (b === END ? (closed ? D[a][0] : 0) : D[a][b]);
  }

  function routeCost(r, c) {
    if (!r.length) return 0;
    let t = c(0, r[0]);
    for (let i = 0; i + 1 < r.length; i++) t += c(r[i], r[i + 1]);
    return t + c(r[r.length - 1], END);
  }

  // ---------- single-route improvement (asymmetric-safe) ----------
  function twoOpt(r, D, closed, c) {
    let improved = true, any = false;
    const L = r.length;
    if (L < 3) return false;
    const fw = new Float64Array(L), bw = new Float64Array(L);
    while (improved) {
      improved = false;
      for (let t = 1; t < L; t++) { fw[t] = fw[t - 1] + D[r[t - 1]][r[t]]; bw[t] = bw[t - 1] + D[r[t]][r[t - 1]]; }
      outer:
      for (let i = 0; i < L - 1; i++) {
        const prev = i === 0 ? 0 : r[i - 1];
        for (let j = i + 1; j < L; j++) {
          const next = j === L - 1 ? END : r[j + 1];
          const oldC = c(prev, r[i]) + (fw[j] - fw[i]) + c(r[j], next);
          const newC = c(prev, r[j]) + (bw[j] - bw[i]) + c(r[i], next);
          if (newC < oldC - 1e-7) {
            for (let a = i, b = j; a < b; a++, b--) { const x = r[a]; r[a] = r[b]; r[b] = x; }
            improved = any = true;
            break outer;
          }
        }
      }
    }
    return any;
  }

  function orOpt(r, c) {
    let improved = true, any = false;
    while (improved) {
      improved = false;
      const L = r.length;
      search:
      for (let s = 1; s <= 3; s++) {
        for (let i = 0; i + s <= L; i++) {
          const prev = i === 0 ? 0 : r[i - 1];
          const next = i + s === L ? END : r[i + s];
          const first = r[i], last = r[i + s - 1];
          const rem = c(prev, next) - c(prev, first) - c(last, next);
          for (let j = 0; j <= L; j++) {
            if (j >= i && j <= i + s) continue;
            const a = j === 0 ? 0 : r[j - 1];
            const b = j === L ? END : r[j];
            const ins = c(a, first) + c(last, b) - c(a, b);
            if (rem + ins < -1e-7) {
              const seg = r.splice(i, s);
              r.splice(j > i ? j - s : j, 0, ...seg);
              improved = any = true;
              break search;
            }
          }
        }
      }
    }
    return any;
  }

  function optimizeRoute(r, D, closed, c) {
    let guard = 0;
    while (guard++ < 50) {
      const a = twoOpt(r, D, closed, c);
      const b = orOpt(r, c);
      if (!a && !b) break;
    }
  }

  function cheapestInsertion(nodes, c) {
    const r = [];
    for (const v of nodes) {
      let best = Infinity, pos = 0;
      for (let j = 0; j <= r.length; j++) {
        const a = j === 0 ? 0 : r[j - 1], b = j === r.length ? END : r[j];
        const d = c(a, v) + c(v, b) - c(a, b);
        if (d < best) { best = d; pos = j; }
      }
      r.splice(pos, 0, v);
    }
    return r;
  }

  // ---------- construction: balanced clustering ----------
  function project(pts) {
    let lat0 = 0; for (const p of pts) lat0 += p.lat; lat0 /= pts.length || 1;
    const k = Math.cos(lat0 * Math.PI / 180);
    return pts.map(p => [p.lng * k, p.lat]);
  }

  function balancedAssign(xy, centers, sizes) {
    // sizes[c] = target size of cluster c. Greedy by distance with exact capacities.
    const n = xy.length, k = centers.length, pairs = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
      const dx = xy[i][0] - centers[j][0], dy = xy[i][1] - centers[j][1];
      pairs.push([dx * dx + dy * dy, i, j]);
    }
    pairs.sort((a, b) => a[0] - b[0]);
    const lab = new Int32Array(n).fill(-1), cnt = new Int32Array(k);
    let left = n;
    for (const [, i, j] of pairs) {
      if (lab[i] >= 0 || cnt[j] >= sizes[j]) continue;
      lab[i] = j; cnt[j]++; if (--left === 0) break;
    }
    return lab;
  }

  function kmeansBalanced(xy, k, sizes, rand, iters) {
    const n = xy.length;
    // k-means++ init
    const centers = [xy[Math.floor(rand() * n)].slice()];
    while (centers.length < k) {
      const d = xy.map(p => Math.min(...centers.map(c => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2)));
      let s = d.reduce((a, b) => a + b, 0) * rand(), i = 0;
      for (; i < n - 1; i++) { s -= d[i]; if (s <= 0) break; }
      centers.push(xy[i].slice());
    }
    let lab;
    for (let it = 0; it < iters; it++) {
      lab = sizes ? balancedAssign(xy, centers, sizes) : nearestAssign(xy, centers);
      const sum = centers.map(() => [0, 0, 0]);
      for (let i = 0; i < n; i++) { const s = sum[lab[i]]; s[0] += xy[i][0]; s[1] += xy[i][1]; s[2]++; }
      for (let j = 0; j < k; j++) if (sum[j][2]) centers[j] = [sum[j][0] / sum[j][2], sum[j][1] / sum[j][2]];
    }
    return lab;
  }

  function nearestAssign(xy, centers) {
    return Int32Array.from(xy, p => {
      let b = 0, bd = Infinity;
      centers.forEach((c, j) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; b = j; } });
      return b;
    });
  }

  function sweepLabels(xy, depotXY, sizes, offset) {
    const n = xy.length;
    const ang = xy.map((p, i) => [Math.atan2(p[1] - depotXY[1], p[0] - depotXY[0]), i]);
    ang.sort((a, b) => a[0] - b[0]);
    const lab = new Int32Array(n);
    let pos = 0;
    for (let j = 0; j < sizes.length; j++) for (let t = 0; t < sizes[j]; t++, pos++) lab[ang[(pos + offset) % n][1]] = j;
    return lab;
  }

  // ---------- multi-route local search ----------
  function makeEval(opts, D, c) {
    const svc = opts.serviceSec || 0;
    const timeOf = (r, rc) => rc + r.length * svc;
    if (opts.mode === 'time') {
      return (costs, routes) => {
        let mx = 0, tot = 0;
        for (let i = 0; i < costs.length; i++) { const t = timeOf(routes[i], costs[i]); mx = Math.max(mx, t); tot += costs[i]; }
        return mx + 0.1 * tot;
      };
    }
    return (costs) => costs.reduce((a, b) => a + b, 0);
  }

  function interRoute(routes, costs, ctx) {
    const { c, minSize, maxSize, evalObj } = ctx;
    const k = routes.length;
    if (k < 2) return false;
    let any = false, improved = true;
    let cur = evalObj(costs, routes);
    const tryCommit = (a, b, ra, rb) => {
      const ca = routeCost(ra, c), cb = routeCost(rb, c);
      const save = [routes[a], routes[b], costs[a], costs[b]];
      routes[a] = ra; routes[b] = rb; costs[a] = ca; costs[b] = cb;
      const v = evalObj(costs, routes);
      if (v < cur - 1e-6) { cur = v; return true; }
      routes[a] = save[0]; routes[b] = save[1]; costs[a] = save[2]; costs[b] = save[3];
      return false;
    };
    let rounds = 0;
    while (improved && rounds++ < 200) {
      improved = false;
      for (let a = 0; a < k && !improved; a++) for (let b = 0; b < k && !improved; b++) {
        if (a === b) continue;
        const A = routes[a], B = routes[b];
        // relocate one stop A -> B
        if (A.length - 1 >= minSize && B.length + 1 <= maxSize) {
          for (let i = 0; i < A.length && !improved; i++) {
            const v = A[i];
            const pa = i === 0 ? 0 : A[i - 1], na = i === A.length - 1 ? END : A[i + 1];
            const rem = c(pa, na) - c(pa, v) - c(v, na);
            let best = Infinity, bj = -1;
            for (let j = 0; j <= B.length; j++) {
              const pb = j === 0 ? 0 : B[j - 1], nb = j === B.length ? END : B[j];
              const d = c(pb, v) + c(v, nb) - c(pb, nb);
              if (d < best) { best = d; bj = j; }
            }
            if (ctx.mode !== 'time' && rem + best >= -1e-6) continue;
            const ra = A.slice(); ra.splice(i, 1);
            const rb = B.slice(); rb.splice(bj, 0, v);
            if (tryCommit(a, b, ra, rb)) improved = any = true;
          }
        }
        // swap one stop each (a<b to avoid duplicates)
        if (!improved && a < b) {
          for (let i = 0; i < A.length && !improved; i++) for (let j = 0; j < B.length && !improved; j++) {
            const u = A[i], w = B[j];
            const pa = i === 0 ? 0 : A[i - 1], na = i === A.length - 1 ? END : A[i + 1];
            const pb = j === 0 ? 0 : B[j - 1], nb = j === B.length - 1 ? END : B[j + 1];
            const d = c(pa, w) + c(w, na) - c(pa, u) - c(u, na) + c(pb, u) + c(u, nb) - c(pb, w) - c(w, nb);
            if (ctx.mode !== 'time' && d >= -1e-6) continue;
            if (ctx.mode === 'time' && d >= 60) continue;
            const ra = A.slice(), rb = B.slice(); ra[i] = w; rb[j] = u;
            if (tryCommit(a, b, ra, rb)) improved = any = true;
          }
        }
        // 2-opt*: exchange tails
        if (!improved && a < b) {
          for (let i = 0; i <= A.length && !improved; i++) for (let j = 0; j <= B.length && !improved; j++) {
            const la = i + (B.length - j), lb = j + (A.length - i);
            if (la < minSize || lb < minSize || la > maxSize || lb > maxSize) continue;
            if ((i === 0 && j === 0) || (i === A.length && j === B.length)) continue;
            const ai = i === 0 ? 0 : A[i - 1], an = i === A.length ? END : A[i];
            const bj = j === 0 ? 0 : B[j - 1], bn = j === B.length ? END : B[j];
            const d = c(ai, bn) + c(bj, an) - c(ai, an) - c(bj, bn);
            if (ctx.mode !== 'time' && d >= -1e-6) continue;
            if (ctx.mode === 'time' && d >= 60) continue;
            const ra = A.slice(0, i).concat(B.slice(j)), rb = B.slice(0, j).concat(A.slice(i));
            if (tryCommit(a, b, ra, rb)) improved = any = true;
          }
        }
      }
    }
    return any;
  }

  function localSearch(routes, ctx) {
    const { D, closed, c } = ctx;
    routes.forEach(r => optimizeRoute(r, D, closed, c));
    const costs = routes.map(r => routeCost(r, c));
    let guard = 0;
    while (guard++ < 30) {
      if (!interRoute(routes, costs, ctx)) break;
      routes.forEach((r, i) => { optimizeRoute(r, D, closed, c); costs[i] = routeCost(r, c); });
    }
    return ctx.evalObj(routes.map(r => routeCost(r, c)), routes);
  }

  function perturb(routes, ctx, rand) {
    const k = routes.length;
    const kicks = 2 + Math.floor(rand() * 4);
    for (let t = 0; t < kicks; t++) {
      if (k > 1 && rand() < 0.6) {
        const a = Math.floor(rand() * k); let b = Math.floor(rand() * (k - 1)); if (b >= a) b++;
        const A = routes[a], B = routes[b];
        if (!A.length || !B.length) continue;
        const i = Math.floor(rand() * A.length), j = Math.floor(rand() * B.length);
        const x = A[i]; A[i] = B[j]; B[j] = x;
      } else {
        const r = routes[Math.floor(rand() * k)];
        if (r.length < 8) continue;
        // double bridge
        const p = [1, 2, 3].map(() => 1 + Math.floor(rand() * (r.length - 2))).sort((x, y) => x - y);
        if (p[0] === p[1] || p[1] === p[2]) continue;
        const nr = r.slice(0, p[0]).concat(r.slice(p[2]), r.slice(p[1], p[2]), r.slice(p[0], p[1]));
        r.splice(0, r.length, ...nr);
      }
    }
  }

  const clone = rs => rs.map(r => r.slice());

  function solve(input) {
    const { D, coords, depot, k: kIn, mode = 'stops', closed = false, timeLimit = 2500, seed = 7, serviceSec = 0 } = input;
    const n = D.length - 1;
    const k = Math.max(1, Math.min(kIn, n));
    const c = makeCost(D, closed);
    const q = Math.floor(n / k), rem = n % k;
    const sizes = Array.from({ length: k }, (_, j) => q + (j < rem ? 1 : 0));
    const ctx = {
      D, closed, c, mode, serviceSec,
      minSize: mode === 'stops' ? q : 1,
      maxSize: mode === 'stops' ? (rem ? q + 1 : q) : n,
    };
    ctx.evalObj = makeEval(ctx, D, c);
    const rand = rng(seed);
    const t0 = Date.now();
    const allXY = project(depot ? [depot, ...coords] : coords);
    const depotXY = depot ? allXY[0] : null;
    const xy = depot ? allXY.slice(1) : allXY;

    const fromLabels = lab => {
      const g = Array.from({ length: k }, () => []);
      lab.forEach((l, i) => g[l].push(i + 1));
      // insert far-from-start stops first for better cheapest insertion
      return g.map(nodes => cheapestInsertion(nodes.sort((a, b) => D[0][b] - D[0][a]), c));
    };

    let best = null, bestV = Infinity, starts = 0;
    const consider = routes => {
      const v = localSearch(routes, ctx);
      starts++;
      if (v < bestV - 1e-6) { bestV = v; best = clone(routes); }
    };

    // Construction phase: several clusterings, each fully optimized.
    const constructions = [];
    if (k === 1) constructions.push(() => new Int32Array(n));
    else {
      if (depotXY) for (let o = 0; o < 4; o++) constructions.push(() => sweepLabels(xy, depotXY, sizes, Math.floor(o * n / (4 * k))));
      for (let s = 0; s < 6; s++) constructions.push(() => kmeansBalanced(xy, k, sizes, rand, 12));
    }
    for (const make of constructions) {
      consider(fromLabels(make()));
      if (Date.now() - t0 > timeLimit * 0.5) break;
    }

    // Iterated local search from the best solution.
    let cur = clone(best), curV = bestV, iters = 0, stall = 0;
    const stallLimit = 150 + n * 12;
    while (Date.now() - t0 < timeLimit && stall++ < stallLimit) {
      const cand = clone(cur);
      perturb(cand, ctx, rand);
      const v = localSearch(cand, ctx);
      iters++;
      if (v < curV - 1e-6 || rand() < 0.03) { cur = cand; curV = v; }
      if (v < bestV - 1e-6) { bestV = v; best = clone(cand); stall = 0; }
    }

    const costs = best.map(r => routeCost(r, c));
    return { routes: best, costs, objective: bestV, starts, iters, ms: Date.now() - t0 };
  }

  // ---------- distance helpers ----------
  function haversine(a, b) {
    const R = 6371000, toR = Math.PI / 180;
    const dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  // Straight-line estimate: road distance ~1.3x, ~30 mph average.
  function estimateMatrix(points) {
    const n = points.length;
    const dist = [], dur = [];
    for (let i = 0; i < n; i++) {
      dist.push(new Array(n)); dur.push(new Array(n));
      for (let j = 0; j < n; j++) {
        const d = i === j ? 0 : haversine(points[i], points[j]) * 1.3;
        dist[i][j] = d; dur[i][j] = d / 13.4;
      }
    }
    return { dist, dur };
  }

  const api = { solve, routeCost, makeCost, estimateMatrix, haversine, END };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RouteSolver = api;
})(typeof self !== 'undefined' ? self : this);
