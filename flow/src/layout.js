/* Fixed-grid layout and orthogonal A* router. Pure functions over the model. */
(function () {
  const G = 10, CW = 220, CH = 130, NW = 160, NH = 60, OX = 60, OY = 70;

  class Heap {
    constructor() { this.a = []; }
    push(k, v) { const a = this.a; let i = a.length; a.push([k, v]);
      while (i) { const p = (i - 1) >> 1; if (a[p][0] <= k) break; a[i] = a[p]; i = p; } a[i] = [k, v]; }
    pop() { const a = this.a, top = a[0], last = a.pop();
      if (a.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break;
        if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[c][0] >= last[0]) break; a[i] = a[c]; i = c; } a[i] = last; }
      return top; }
  }

  // Rows where a new band of stations starts get extra vertical space.
  const rowY = r => OY + r * CH + [2, 4, 6, 8, 11, 13].filter(b => r >= b).length * 50;

  function build(M, collapsed, flows, inPlace) {
    const boxes = {}, groups = {};
    for (const s of M.stations) {
      const ns = M.nodes.filter(n => n.st === s.id);
      const xs = ns.map(n => n.at[0]), ys = ns.map(n => n.at[1]);
      const x0 = OX + Math.min(...xs) * CW - 20, y0 = rowY(Math.min(...ys)) - 44;
      const x1 = OX + Math.max(...xs) * CW + NW + 20, y1 = rowY(Math.max(...ys)) + NH + 30;
      const g = groups[s.id] = { id: s.id, x: x0, y: y0, w: x1 - x0, h: y1 - y0, collapsed: collapsed.has(s.id), count: ns.length };
      if (g.collapsed) {
        const w = 200, h = 80;
        const o = !inPlace && collapsed.size === M.stations.length && M.overview[s.id];
        boxes['@' + s.id] = { id: '@' + s.id, x: o ? 60 + o[0] * 340 : Math.round((x0 + x1 - w) / 2 / G) * G, y: o ? 60 + o[1] * 220 : Math.round((y0 + y1 - h) / 2 / G) * G, w, h };
      } else for (const n of ns) boxes[n.id] = { id: n.id, x: OX + n.at[0] * CW, y: rowY(n.at[1]), w: NW, h: NH };
    }
    const W = Math.ceil((Math.max(...Object.values(groups).map(g => g.x + g.w)) + 60) / G);
    const H = Math.ceil((Math.max(...Object.values(groups).map(g => g.y + g.h)) + 60) / G);
    const block = new Uint8Array(W * H), used = new Uint16Array(W * H * 2), soft = new Uint8Array(W * H);
    const fill = (arr, x, y, w, h, v) => { for (let j = Math.max(0, y / G | 0); j <= Math.min(H - 1, (y + h) / G); j++) for (let i = Math.max(0, x / G | 0); i <= Math.min(W - 1, (x + w) / G); i++) arr[j * W + i] = v; };
    for (const b of Object.values(boxes)) fill(block, b.x, b.y, b.w, b.h, 1);
    for (const g of Object.values(groups)) if (!g.collapsed) fill(soft, g.x, g.y, Math.min(g.w, 240), 26, 1);

    const st = Object.fromEntries(M.nodes.map(n => [n.id, n.st]));
    const key = id => collapsed.has(st[id]) ? '@' + st[id] : id;
    const edges = [], links = {}, seen = new Map();
    for (const f of flows) {
      const a = key(f.from), b = key(f.to);
      if (a === b) continue;
      if (f.link && !((a[0] === '@' || b[0] === '@') && (!['water', 'steam', 'power', 'residue', 'gas'].includes(f.type) || (collapsed.size === M.stations.length && ['water', 'steam'].includes(f.type))))) {
        (links[a] = links[a] || []).push({ f, dir: 'out' });
        (links[b] = links[b] || []).push({ f, dir: 'in' });
        continue;
      }
      const k = a + '|' + b + '|' + f.type;
      if (seen.has(k)) { seen.get(k).flows.push(f); continue; }
      const e = { a, b, type: f.type, flows: [f] }; seen.set(k, e); edges.push(e);
    }
    const dist = e => Math.abs(boxes[e.a].x - boxes[e.b].x) + Math.abs(boxes[e.a].y - boxes[e.b].y);
    edges.sort((p, q) => dist(p) - dist(q));

    const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const ports = b => { const r = [], x = b.x / G, y = b.y / G, w = b.w / G, h = b.h / G;
      for (const o of [0, -1, 1, -2, 2]) { const yy = y + h / 2 + o; r.push([x + w, yy, 0, Math.abs(o)], [x, yy, 2, Math.abs(o)]); }
      for (const o of [0, -2, 2, -4, 4, -6, 6]) { const xx = x + w / 2 + o; r.push([xx, y + h, 1, Math.abs(o) / 2 + 1], [xx, y, 3, Math.abs(o) / 2 + 1]); }
      return r; };
    const portUse = new Set();
    const cost = new Float32Array(W * H * 4), prev = new Int32Array(W * H * 4);
    for (const e of edges) {
      const A = boxes[e.a], B = boxes[e.b];
      cost.fill(Infinity); prev.fill(-1);
      const heap = new Heap(), goal = new Map();
      const tx = (B.x + B.w / 2) / G, ty = (B.y + B.h / 2) / G;
      const h = (x, y) => Math.max(0, Math.abs(x - tx) - B.w / G / 2) + Math.max(0, Math.abs(y - ty) - B.h / G / 2);
      for (const [x, y, d, pen] of ports(B)) { const c = (y + D[d][1]) * W + x + D[d][0]; goal.set(c * 4 + ((d + 2) % 4), { x, y, c: pen * 3 + (portUse.has(x + ',' + y) ? 40 : 0) }); }
      const start = new Map();
      for (const [x, y, d, pen] of ports(A)) {
        const nx = x + D[d][0], ny = y + D[d][1], s = (ny * W + nx) * 4 + d, c = pen * 3 + (portUse.has(x + ',' + y) ? 40 : 0);
        cost[s] = c; start.set(s, [x, y]); heap.push(c + 1.3 * h(nx, ny), s);
      }
      let best = -1, bestC = Infinity;
      while (heap.a.length) {
        const [k, s] = heap.pop(); if (k >= bestC) break;
        const c = s >> 2, d = s & 3, x = c % W, y = (c / W) | 0, g0 = cost[s];
        if (k > g0 + 1.3 * h(x, y) + 1e-2) continue;
        const gl = goal.get(s); if (gl && g0 + gl.c < bestC) { bestC = g0 + gl.c; best = s; }
        for (let nd = 0; nd < 4; nd++) {
          if (nd === (d + 2) % 4) continue;
          const nx = x + D[nd][0], ny = y + D[nd][1]; if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
          const nc = ny * W + nx; if (block[nc]) continue;
          const ax = nd & 1;
          const ng = g0 + 1 + (nd !== d ? 8 : 0) + used[nc * 2 + ax] * 14 + used[nc * 2 + 1 - ax] * 3 + soft[nc] * 6;
          const ns = nc * 4 + nd;
          if (ng < cost[ns]) { cost[ns] = ng; prev[ns] = s; heap.push(ng + 1.3 * h(nx, ny), ns); }
        }
      }
      if (best < 0) { e.pts = [[A.x + A.w / 2, A.y + A.h / 2], [B.x + B.w / 2, B.y + B.h / 2]]; continue; }
      const gl = goal.get(best), pts = [[gl.x, gl.y]];
      let s = best;
      for (;;) { const c = s >> 2; used[c * 2 + ((s & 3) & 1)]++; pts.push([c % W, (c / W) | 0]); if (prev[s] < 0) break; s = prev[s]; }
      pts.push(start.get(s)); pts.reverse();
      portUse.add(pts[0].join()); portUse.add(gl.x + ',' + gl.y);
      const out = [pts[0]];
      for (let i = 1; i < pts.length - 1; i++) { const p = out[out.length - 1], q = pts[i], r = pts[i + 1];
        if (!((p[0] === q[0] && q[0] === r[0]) || (p[1] === q[1] && q[1] === r[1]))) out.push(q); }
      out.push(pts[pts.length - 1]);
      e.pts = out.map(([x, y]) => [x * G, y * G]);
    }
    return { boxes, groups, edges, links, width: W * G, height: H * G };
  }
  window.MillLayout = { build };
})();
