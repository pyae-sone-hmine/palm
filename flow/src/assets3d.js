/* Procedural 3D equipment library. Each builder fills a group ~8 wide (x) by ~5 deep (z), y up.
 * Proportions are illustrative only. Register new builders in BY_KIND or BY_ID. */
(function () {
  const T = window.THREE;
  const C = { steel: 0xb9c3cc, dark: 0x4a5560, mid: 0x7d8892, conc: 0xc9c6bd, roof: 0x5d7a8c, blue: 0x3d6f9e, green: 0x4f7f5f, red: 0xb5483a, yellow: 0xe0a526, orange: 0xd2691e, cream: 0xe6e1d3, white: 0xf1f3f5, water: 0x4a90c2, pome: 0x4d3b2a, oil: 0xd98a1c, fibre: 0x9a6b3c, shell: 0x3e3128, efb: 0x7a5a35, fruit: 0x8e2f1c, rust: 0x8c5a3c, insul: 0xd5d9dc };
  const mats = {};
  const mat = c => mats[c] || (mats[c] = new T.MeshStandardMaterial({ color: c, roughness: .62, metalness: .15, flatShading: false }));
  const geo = {};
  const G = (k, f) => geo[k] || (geo[k] = f());
  const BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 20), CYL6 = new T.CylinderGeometry(1, 1, 1, 6),
    CONE = new T.ConeGeometry(1, 1, 20), SPH = new T.SphereGeometry(1, 16, 10), ICO = new T.IcosahedronGeometry(1, 0),
    DOME = new T.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), TOR = new T.TorusGeometry(1, .08, 6, 24);
  const PRISM = (() => { const s = new T.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(0, 1); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; })();
  const WEDGE = (() => { const s = new T.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(-.5, 1); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; })();

  function kit(root) {
    const anim = [];
    let parent = root;
    const add = (g, c, x, y, z, sx, sy, sz) => { const m = new T.Mesh(g, mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
    const k = {
      anim,
      box: (w, h, d, x, y, z, c = C.steel) => add(BOX, c, x, y + h / 2, z, w, h, d),
      cyl: (r, h, x, y, z, c = C.steel) => add(CYL, c, x, y + h / 2, z, r, h, r),
      cylx: (r, l, x, y, z, c = C.steel) => { const m = add(CYL, c, x, y, z, r, l, r); m.rotation.z = Math.PI / 2; return m; },
      cylz: (r, l, x, y, z, c = C.steel) => { const m = add(CYL, c, x, y, z, r, l, r); m.rotation.x = Math.PI / 2; return m; },
      cone: (r, h, x, y, z, c = C.steel) => add(CONE, c, x, y + h / 2, z, r, h, r),
      funnel: (r, h, x, y, z, c = C.steel) => { const m = add(CONE, c, x, y + h / 2, z, r, h, r); m.rotation.x = Math.PI; return m; },
      dome: (r, h, x, y, z, c = C.steel) => add(DOME, c, x, y, z, r, h, r),
      ball: (r, x, y, z, c, sy = 1) => add(SPH, c, x, y, z, r, r * sy, r),
      rock: (r, x, y, z, c) => add(ICO, c, x, y, z, r, r * .85, r),
      ring: (r, x, y, z, c = C.dark, axis = 'y') => { const m = add(TOR, c, x, y, z, r, r, r); if (axis === 'y') m.rotation.x = Math.PI / 2; if (axis === 'x') m.rotation.y = Math.PI / 2; return m; },
      gable: (w, h, d, x, y, z, c = C.roof) => { const m = add(PRISM, c, x, y, z, d, h, w); m.rotation.y = Math.PI / 2; return m; },
      wedge: (w, h, d, x, y, z, c = C.conc) => add(WEDGE, c, x, y, z, w, h, d),
      hex: (r, h, x, y, z, c) => add(CYL6, c, x, y + h / 2, z, r, h, r),
      group(x, y, z, fn) { const g = new T.Group(); g.position.set(x, y, z); const p = parent; p.add(g); parent = g; fn(g); parent = p; return g; },
      spin(g, axis = 'y', s = 2) { anim.push(t => g.rotation[axis] = t * s); return g; },
      legs(w, d, h, x = 0, z = 0, c = C.dark) { for (const i of [-1, 1]) for (const j of [-1, 1]) k.box(.22, h, .22, x + i * w / 2, 0, z + j * d / 2, c); },
      frame(w, d, h, x = 0, z = 0) { k.legs(w, d, h, x, z); k.box(w + .3, .18, d + .3, x, h, z, C.mid); },
      rail(w, d, y, x = 0, z = 0) { for (const j of [-1, 1]) k.box(w, .08, .08, x, y + .7, z + j * d / 2, C.yellow); for (const i of [-1, 1]) k.box(.08, .08, d, x + i * w / 2, y + .7, z, C.yellow); for (const i of [-1, 1]) for (const j of [-1, 1]) k.box(.08, .7, .08, x + i * w / 2, y, z + j * d / 2, C.yellow); },
      ladder(x, z, h) { k.box(.06, h, .06, x - .25, 0, z, C.yellow); k.box(.06, h, .06, x + .25, 0, z, C.yellow); for (let y = .5; y < h; y += .6) k.box(.5, .05, .05, x, y, z, C.yellow); },
      motor(x, y, z, c = C.blue) { k.cylx(.4, 1, x, y + .45, z, c); k.box(.5, .25, .4, x, y + .8, z, c); },
      pile(r, h, x, z, c, y = 0) { k.dome(r, h, x, y, z, c); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.rock(r * .28, x + Math.cos(a) * r * .75, y + h * .2, z + Math.sin(a) * r * .75, c); } },
      bunches(n, w, d, x, y, z, c = C.fruit) { for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / n); k.rock(.38, x + Math.cos(a) * r * w / 2, y + (1 - r) * .7, z + Math.sin(a) * r * d / 2, i % 3 ? c : 0xc0561f); } },
      shed(w, d, h, x = 0, z = 0, c = C.roof) { k.legs(w - .4, d - .4, h, x, z, C.mid); k.gable(w + .4, 1.1, d + .4, x, h, z, c); },
      vessel(r, l, x, y, z, c = C.steel) { k.cylx(r, l, x, y, z, c); k.ball(r, x - l / 2, y, z, c).scale.x = r * .45; k.ball(r, x + l / 2, y, z, c).scale.x = r * .45; },
      tank(r, h, x, z, c = C.steel, y = 0, band) { k.cyl(r, h, x, y, z, c); k.cone(r, r * .3, x, y + h, z, c); if (band) k.cyl(r + .03, .35, x, y + h * .65, z, band); },
      basin(w, d, h, x, z, liquid) { k.box(w, h, .25, x, 0, z - d / 2, C.conc); k.box(w, h, .25, x, 0, z + d / 2, C.conc); k.box(.25, h, d, x - w / 2, 0, z, C.conc); k.box(.25, h, d, x + w / 2, 0, z, C.conc); k.box(w, h * .75, d, x, 0, z, liquid); },
      pond(liquid, w = 7.4, d = 4.6) { k.box(w + .8, .5, d + .8, 0, 0, 0, 0x8a7a5c); k.box(w, .56, d, 0, 0, 0, liquid); },
      truck(x, z, load, c = C.blue) { k.group(x, 0, z, () => { k.box(5, .3, 1.8, 0, .6, 0, C.dark); k.box(1.3, 1.6, 1.9, 2, .9, 0, c); k.box(.1, .6, 1.6, 2.66, 1.7, 0, 0x9cc3d9);
        for (const i of [-1.7, -.7, 1.9]) for (const j of [-.9, .9]) k.cylz(.42, .3, i, .42, j, 0x222222);
        if (load === 'tank') { k.vessel(.9, 3, -.8, 1.9, 0, C.insul); k.cylx(.93, .3, -.8, 1.9, 0, C.oil); }
        else { k.box(3.5, .9, 2, -.8, .9, 0, C.mid); if (load === 'ffb') k.bunches(16, 3, 1.6, -.8, 1.9, 0); else if (load) k.dome(1.5, .7, -.8, 1.8, 0, load).scale.z = .9; } }); },
      belt(x1, y1, x2, y2, z = 0, load = C.fruit, w = 1.1) { const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1);
        const g = k.group((x1 + x2) / 2, (y1 + y2) / 2, z, () => { k.box(L, .25, w, 0, -.12, 0, 0x2f3438); for (const j of [-1, 1]) k.box(L, .35, .1, 0, -.15, j * w / 2, C.yellow);
          const items = []; for (let i = 0; i < 6; i++) items.push(k.rock(.28, 0, .3, 0, load));
          anim.push(t => items.forEach((m, i) => m.position.x = (((t * .25 + i / 6) % 1) - .5) * (L - .5))); });
        g.rotation.z = a;
        for (const u of [.15, .5, .85]) { const h = y1 + (y2 - y1) * u; if (h > .3) for (const j of [-1, 1]) k.box(.15, h, .15, x1 + (x2 - x1) * u, 0, z + j * w / 2, C.dark); } },
      puffs(x, y, z, c = 0xf4f6f8, n = 5, s = 1) { const m = new T.MeshStandardMaterial({ color: c, transparent: true, opacity: .55, depthWrite: false });
        const ps = []; for (let i = 0; i < n; i++) { const p = new T.Mesh(SPH, m); parent.add(p); ps.push(p); }
        anim.push(t => ps.forEach((p, i) => { const u = (t * .3 + i / n) % 1; p.position.set(x + u * 1.5 * s, y + u * 3.5 * s, z); p.scale.setScalar((.3 + u * .8) * s * (u > .85 ? (1 - u) / .15 : 1) + .01); })); },
      palm(x, z, s = 1) { k.group(x, 0, z, g => { g.scale.setScalar(s); k.cyl(.22, 3.5, 0, 0, 0, 0x7b6248); for (let i = 0; i < 7; i++) { const f = k.group(0, 3.5, 0, () => { const l = k.box(2.4, .08, .7, 1.1, 0, 0, i % 2 ? 0x3f7d3a : 0x4f9142); l.rotation.z = -.35; l.position.y = -.3; }); f.rotation.y = i * .9; } }); },
      drum(r, l, y, c = C.mid) { k.legs(l * .8, r * 1.4, y - r * .7); const g = k.group(0, y, 0, () => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.box(l, .14, .14, 0, Math.cos(a) * r, Math.sin(a) * r, c); } for (const i of [-.5, 0, .5]) k.ring(r, i * l, 0, 0, C.dark, 'x'); }); k.spin(g, 'x', 1.2); k.funnel(r * .9, 1.2, 0, y - r - 1.2, 0, C.steel); },
    };
    return k;
  }

  const cyclone = (k, x, z, h, c = C.steel, r = 1.1) => { k.legs(r * 1.6, r * 1.6, h, x, z); k.funnel(r, 2.2, x, h - 1.6, z, c); k.cyl(r, 2.2, x, h + .6, z, c); k.cyl(r * .45, 1, x, h + 2.8, z, C.mid); k.box(1.6, .7, .7, x + r, h + 1.9, z + r * .5, c); };
  const column = (k, x, z, h, c = C.steel) => { k.legs(1.2, 1.2, 1.5, x, z); k.funnel(.9, 1.2, x, .6, z, c); k.box(1.4, h, 1.4, x, 1.8, z, c); k.box(.5, .8, .05, x, 3, z + .72, 0x2b3a45); };
  const fan = (k, x, y, z) => { k.cylz(.8, .7, x, y + .8, z, C.blue); k.motor(x + 1.1, y, z); };
  const silo = (k, x, z, h, c = C.steel) => { k.legs(2.4, 2.4, 2, x, z); k.funnel(1.5, 1.6, x, .8, z, c); k.box(2.6, h, 2.6, x, 2.4, z, c); for (let y = 3.4; y < 2.4 + h; y += 1.2) k.box(2.7, .12, 2.7, x, y, z, C.mid); k.gable(2.8, .8, 2.8, x, 2.4 + h, z, C.roof); };
  const vtank = (k, c, band, r = 1.5, h = 3.4) => { k.cyl(r + .3, .3, 0, 0, 0, C.conc); k.tank(r, h, 0, 0, c, .3, band); k.ladder(0, r + .15, h + .5); k.cylx(.15, 1.2, r + .4, 1, 0, C.mid); k.motor(r + 1.3, 0, .8); };
  const centrifuge = (k, c) => { k.box(5, .4, 3, 0, 0, 0, C.conc); k.box(2, 1.2, 1.6, -.4, .4, 0, c); k.cyl(1.1, .8, -.4, 1.6, 0, c); k.dome(1.1, .9, -.4, 2.4, 0, C.insul); k.cyl(.2, 1.2, -.4, 3.1, 0, C.mid); k.motor(1.6, .4, 0); k.box(.8, 1.8, .5, -2.6, 0, 1, C.cream); };
  const screwPress = (k, c) => { k.box(7, .5, 2.6, 0, 0, 0, C.conc); k.box(6.4, .5, 1.8, 0, .5, 0, C.dark); k.motor(-2.6, 1, 0); k.box(1.2, 1.5, 1.6, -1.4, 1, 0, c);
    k.cylx(.75, 2.6, .6, 1.8, 0, C.steel); for (let i = 0; i < 6; i++) k.ring(.78, -.5 + i * .45, 1.8, 0, C.dark, 'x'); k.funnel(.9, 1.3, -.2, 2.4, 0, c); k.box(1, 1.3, 1.4, 2.5, 1, 0, c); k.box(2.6, .2, .8, .6, .5, 1.3, C.oil); };
  const bunker = (k, c, n = 2) => { k.box(7, 1.6, .3, 0, 0, -2, C.conc); for (let i = 0; i <= n; i++) k.box(.3, 1.6, 4, -3.5 + i * 7 / n, 0, 0, C.conc); for (let i = 0; i < n; i++) k.pile(Math.min(1.6, 3 / n), 1.6, -3.5 + (i + .5) * 7 / n, 0, Array.isArray(c) ? c[i] : c); };
  const gate = (k, c) => { k.box(8, .06, 3.4, 0, 0, 0, 0x55595e); k.box(1.4, 2.4, 1.4, -3, 0, -2.2, C.cream); k.box(1.8, .2, 1.8, -3, 2.4, -2.2, c); };

  const BY_KIND = {
    in: k => gate(k, C.green), out: k => gate(k, C.red),
    tank: (k, n) => vtank(k, C.steel, n.st === 'recovery' ? 0xc2185b : n.st === 'water' || n.st === 'power' || n.st === 'boiler' ? C.water : C.oil),
    storage: k => { k.cyl(2.6, .3, 0, 0, 0, C.conc); k.tank(2.4, 5.5, 0, 0, C.cream, .3, C.oil); for (const y of [1.8, 3.2]) k.cyl(2.43, .08, 0, y, 0, C.mid); k.ladder(0, 2.55, 6); },
    conv: (k, n) => k.belt(-3.6, 1, 3.6, 2.6, 0, n.st === 'kernel' ? 0x5b4632 : n.st === 'efb' ? C.efb : C.fruit),
    elev: k => { k.box(1, 8, 1, -.7, 0, 0, C.steel); k.box(1, 8, 1, .7, 0, 0, C.steel); k.box(2.8, 1.4, 1.4, 0, 8, 0, C.green); k.box(2.6, 1.2, 1.4, 0, 0, 0, C.green); k.motor(1.9, 8.2, 0); k.belt(-3.8, .8, -1.2, 1, 0); },
    press: k => screwPress(k, C.green),
    drum: k => k.drum(1.3, 5, 3),
    sep: k => centrifuge(k, C.blue),
    cyclone: k => cyclone(k, 0, 0, 3.5),
    column: k => { column(k, -1, 0, 5); k.cylx(.45, 2.4, .6, 6.3, 0); cyclone(k, 2, 0, 3.4, C.steel, .9); fan(k, .3, 0, 1.4); },
    silo: k => { silo(k, -.8, 0, 6); k.box(1.8, 1.6, 1.6, 2.2, 0, 0, C.red); k.cylx(.4, 1.6, 1.2, 2.2, 0, C.insul); fan(k, 2, 1.6, 0); },
    mill: k => { k.frame(3, 2.4, 2); k.cylz(1.3, 1.8, 0, 3.4, 0, C.orange); k.funnel(1.2, 1.4, 0, 4.5, 0); k.motor(2.4, 2.2, 0); k.box(1.4, .2, 1.4, 2.3, 2, 0, C.mid); k.legs(1.2, 1.2, 2, 2.3, 0); },
    screen: k => { k.frame(4, 2.4, 1.2); const g = k.group(0, 2, 0, () => { k.box(4.4, .2, 2.2, 0, 0, 0, 0x6b6f72); for (const j of [-1.1, 1.1]) k.box(4.4, .6, .12, 0, 0, j, C.yellow); }); g.rotation.z = -.12; k.anim.push(t => g.position.y = 2 + Math.sin(t * 30) * .04); k.motor(0, 2.3, 1.5); },
    bin: k => bunker(k, C.fibre),
    bath: k => { k.basin(6, 4, 1.6, 0, 0, C.water); k.box(6.4, .2, .8, 0, 1.6, 0, C.mid); },
    pond: k => k.pond(C.pome),
    gutter: k => { k.box(7.6, .5, 1.4, 0, 0, 0, C.conc); k.box(7.4, .55, .9, 0, 0, 0, C.oil); for (let i = -3; i <= 3; i++) k.box(.12, .6, 1.4, i, 0, 0, C.dark); },
    header: (k, n) => { const c = n.st === 'water' ? C.water : C.insul; for (const x of [-3, 0, 3]) { k.box(.25, 3, .25, x, 0, 0, C.dark); k.box(.25, .2, 2, x, 2.8, 0, C.dark); } k.cylx(.45, 7.6, 0, 3.4, 0, c); for (const x of [-2.4, -.8, .8, 2.4]) { k.cyl(.2, 3.4, x, 0, .9, c); k.ring(.35, x, 1.8, 1.25, C.red, 'z'); } },
    vessel: k => { for (const x of [-1.8, 1.8]) k.box(.5, 1.2, 2, x, 0, 0, C.conc); k.vessel(1.4, 5, 0, 2.4, 0, C.insul); k.cyl(.25, 1.5, 0, 3.6, 0, C.red); k.cyl(.25, 1.2, 1.6, 3.6, 0); k.cylx(.25, 2, 2.4, 4.8, 0); },
    boiler: k => { k.box(4.5, 6, 3.6, -.8, 0, 0, 0x8d6e63); for (let y = 1; y < 6; y += 1.2) k.box(4.6, .12, 3.7, -.8, y, 0, C.dark); k.box(1.2, .8, .1, -.8, .8, 1.82, 0xff7a1a); k.vessel(.8, 4, -.8, 6.8, 0, C.insul); k.box(5.2, .15, 4.2, -.8, 4, 0, C.mid); k.rail(5.2, 4.2, 4.15, -.8, 0); k.funnel(1.1, 1.6, 2.6, 2.5, 0, C.green); k.legs(1.4, 1.4, 3.6, 2.6, 0); k.ladder(-2.6, 2.2, 4.2); },
    stack: k => { k.box(2.6, 1, 2.6, 0, 0, 0, C.conc); k.cyl(.9, 12, 0, 1, 0, 0x9aa3aa); for (const y of [10, 12]) k.cyl(.93, .8, 0, y, 0, C.red); k.puffs(0, 13, 0, 0xc9ced3, 6, 1.4); },
    turbine: k => { k.box(8, .2, 4.6, 0, 0, 0, C.conc); k.box(6, 1, 2.4, 0, 0, 0, C.conc); k.cylx(1.1, 1.6, -1.4, 2.1, 0, C.green); k.cylx(1.4, 1.8, .3, 2.2, 0, C.green); k.cylx(.3, 2, 2, 2.1, 0); k.cyl(.35, 2, -1.4, 3, 0, C.insul); k.cylx(.35, 2.4, -2.6, 4.6, 0, C.insul); },
    gen: k => { k.box(6, .5, 2.8, 0, 0, 0, C.conc); k.cylx(1.3, 3.4, 0, 1.9, 0, 0x5b4a9e); for (let i = -1; i <= 1; i++) k.ring(1.33, i, 1.9, 0, C.dark, 'x'); k.box(1.6, .8, 1.4, 0, 3.1, 0, 0x5b4a9e); k.cylx(.3, 1.2, 2.3, 1.9, 0); },
    elec: k => { k.box(4, 3, 3, -1.6, 0, 0, C.cream); k.box(4.4, .3, 3.4, -1.6, 3, 0, C.roof); k.box(1, 2, .1, -1.6, 0, 1.52, C.dark); k.box(1.8, 2, 1.6, 2.2, 0, 0, C.mid); for (let i = 0; i < 5; i++) k.box(.08, 1.6, 2.1, 1.5 + i * .35, .2, 0, C.dark); for (const i of [-.5, 0, .5]) k.cyl(.1, .8, 2.2 + i, 2, 0, C.rust); },
    motor: k => { k.box(7, .3, 3.6, 0, 0, 0, C.conc); for (const x of [-2.2, 0, 2.2]) { k.motor(x, .3, .8); k.cyl(.4, .6, x + .8, .3, .8, C.green); } for (let i = 0; i < 5; i++) k.box(1.1, 2.4, .7, -2.4 + i * 1.2, .3, -1.1, 0xa7b0b8); },
  };

  const BY_ID = {
    'ffb-in': k => { gate(k, C.green); k.truck(.6, .3, 'ffb', C.red); },
    weighbridge: k => { k.box(7, .3, 2.8, 0, 0, .6, C.mid); k.group(0, .3, 0, () => k.truck(0, .6, 'ffb')); k.box(2, 2.6, 1.6, -2, 0, -1.8, C.cream); k.box(2.4, .25, 2, -2, 2.6, -1.8, C.roof); },
    grading: k => { k.box(7.6, .15, 4.6, 0, 0, 0, C.conc); k.bunches(22, 3, 3, -1.8, .4, 0); k.bunches(12, 2, 2.4, 1.8, .4, .4, 0x4a2a2a); k.shed(3, 4, 3.4, 2.2, 0); },
    ramp: k => { k.box(2.5, 3.5, 4.4, -2.6, 0, 0, C.conc); k.wedge(5, 3.5, 4.4, 1.15, 0, 0); for (const z of [-2.1, -.7, .7, 2.1]) k.wedge(5, 4.2, .15, 1.15, 0, z, C.mid); for (const z of [-1.4, 0, 1.4]) for (let i = 0; i < 5; i++) k.rock(.42, -1 + i * .8, 3.6 - i * .56, z, i % 2 ? C.fruit : 0xb8481c); },
    'loose-fruit': k => { k.box(3, 1.2, 2, 0, 0, 0, C.green); for (let i = 0; i < 20; i++) k.rock(.18, Math.sin(i * 7) * 1.3, 1.3 + (i % 3) * .1, Math.cos(i * 3) * .8, C.orange); },
    cages: k => { for (const z of [-.6, .6]) k.box(8, .12, .12, 0, 0, z, C.dark); for (let x = -3.8; x < 4; x += .8) k.box(.2, .06, 1.8, x, 0, 0, C.rust); for (const x of [-1.9, 1.9]) { k.box(3.2, 1.6, 2, x, .5, 0, 0x6d5a4a); for (const i of [-1, 1]) k.cylz(.3, 1.6, x + i, .35, 0, 0x222222); k.bunches(10, 2.8, 1.6, x, 2.2, 0); } },
    sterilizer: k => { for (const z of [-1.3, 1.3]) { k.vessel(1.15, 6.4, 0, 1.7, z, C.insul); k.cylx(1.25, .25, -3.2, 1.7, z, C.red); for (const x of [-2, 0, 2]) { k.box(.4, .8, 1.6, x, 0, z, C.conc); k.ring(1.18, x, 1.7, z, C.mid, 'x'); } } k.cylx(.2, 6, 0, 3.4, 0, C.red); for (const x of [-1.5, 1.5]) k.cyl(.15, 1, x, 2.6, 0, C.red); },
    exhaust: k => { k.cyl(.8, 3, 0, 0, 0, C.mid); k.cyl(.35, 4, 0, 3, 0, C.mid); k.puffs(0, 7, 0); },
    tippler: k => { k.legs(4, 3, 6); k.box(4.6, .5, 3.4, 0, 6, 0, C.yellow); k.box(1, .6, 1, 0, 5.4, 0, C.dark); k.box(.06, 1.6, .06, 0, 3.8, 0, C.dark); const g = k.group(0, 3.2, 0, () => k.box(2.4, 1.3, 1.6, 0, -.6, 0, 0x6d5a4a)); k.anim.push(t => g.rotation.x = Math.sin(t) * .6); k.funnel(1.4, 1.6, 0, .4, 0); },
    thresher: k => { k.box(8, .3, 4.4, 0, 0, 0, C.conc); k.drum(1.6, 6, 3.8, C.steel); },
    digester: k => { k.frame(3.6, 3.6, 2.5); k.rail(3.8, 3.8, 2.7); k.cyl(1.4, 5, 0, 1.6, 0, C.green); for (const y of [3.5, 5]) k.cyl(1.44, .15, 0, y, 0, C.dark); k.box(1.2, .8, 1.2, 0, 6.6, 0, C.dark); k.cyl(.45, 1.2, 0, 7.4, 0, C.blue); const g = k.group(0, 8.7, 0, () => k.box(1.4, .15, .25, 0, 0, 0, C.yellow)); k.spin(g); k.cyl(.15, 4, 1.6, 2, -1, C.red); },
    'efb-store': k => { k.belt(-3.8, 1, .5, 3.6, 0, C.efb); k.pile(2, 2.4, 2, 0, C.efb); },
    'efb-mulch': k => { k.box(8, .1, 4.6, 0, 0, 0, 0x7d6a45); for (const x of [-2.4, 0, 2.4]) { k.palm(x, -.6, .9); k.cyl(1, .25, x, .1, -.6, C.efb); } k.pile(1, .8, 1.2, 1.4, C.efb); },
    shredder: k => { k.box(4, 2, 2.6, 0, .6, 0, C.orange); k.legs(3.6, 2.2, .6); for (const j of [-1, 1]) { k.box(4, 1, .15, 0, 2.6, j * 1.25, C.orange); k.box(.15, 1, 2.6, j * 1.95, 2.6, 0, C.orange); } k.box(3.8, .05, 2.4, 0, 2.6, 0, 0x333333); for (const z of [-.55, .55]) { const g = k.group(0, 3, z, () => { k.cylx(.3, 3.6, 0, 0, 0, C.mid); for (let i = 0; i < 8; i++) k.box(.12, 1, .2, -1.6 + i * .45, -.5, 0, C.dark).rotation.x = i; }); k.spin(g, 'x', z * 6); } k.motor(2.8, .6, 0); },
    'efb-press': k => screwPress(k, 0x6b8e23),
    'efb-biomass': k => bunker(k, 0xa88a5a),
    'efb-oil': k => { gate(k, C.oil); k.truck(.6, .3, 'tank', C.green); },
    gutter: k => { k.legs(6, .8, 1); k.box(7.6, .4, 1.2, 0, 1, 0, C.steel); k.box(7.4, .45, .9, 0, 1, 0, C.oil); },
    'sand-trap': k => { k.cyl(1.8, 2.4, 0, 0, 0, C.steel); k.cyl(1.65, .05, 0, 2.4, 0, C.oil); k.pile(.8, .8, 2.8, 1, 0xc2a878); },
    screen: k => { k.frame(3, 3, 1.2); k.cyl(1.7, .5, 0, 1.4, 0); const g = k.group(0, 2, 0, () => { k.cyl(1.7, .4, 0, 0, 0, C.yellow); k.cyl(1.55, .05, 0, .4, 0, 0x6b5a3a); k.box(1, .2, .6, 2, .1, 0, C.yellow); }); k.anim.push(t => g.position.x = Math.sin(t * 30) * .04); },
    cst: k => { k.legs(3, 3, 3.4); k.funnel(2.1, 2.6, 0, 1, 0, C.cream); k.cyl(2.1, 6, 0, 3.6, 0, C.cream); k.cyl(2.14, .5, 0, 8.4, 0, C.oil); k.cyl(2.14, .5, 0, 3.8, 0, 0x8a5a2b); k.cone(2.2, .8, 0, 9.6, 0, C.roof); k.box(5, .15, 5, 0, 6, 0, C.mid); k.rail(5, 5, 6.15); k.ladder(0, 2.55, 6.2); },
    'vac-dryer': k => { k.frame(3, 3, 2); k.funnel(1.2, 1.2, -.5, 1.6, 0); k.cyl(1.2, 3.6, -.5, 2.8, 0, C.insul); k.dome(1.2, .7, -.5, 6.4, 0, C.insul); k.cylx(.2, 3, 1, 7.2, 0); k.cyl(.2, 6.5, 2.5, .7, 0); k.motor(2.5, 0, .8); },
    'cpo-store': k => { for (const x of [-1.9, 1.9]) { k.tank(1.85, 6.5, x, 0, C.cream, 0, C.oil); k.cyl(1.88, .1, x, 2.2, 0, C.mid); } k.box(4, .15, .7, 0, 6.6, 0, C.mid); k.ladder(-1.9, 2, 6.6); },
    'cpo-out': k => { gate(k, C.oil); k.truck(.6, .3, 'tank'); },
    'pit-sale': k => { gate(k, C.rust); k.truck(.6, .3, 'tank', C.rust); },
    desander: k => { k.frame(3, 2, 2.5); for (const x of [-.8, .8]) { k.funnel(.5, 2, x, 1.6, 0, 0xc2185b); k.cyl(.5, 1, x, 3.6, 0, 0xc2185b); } k.cylx(.2, 4, 0, 4.9, 0); },
    strainer: k => { k.legs(2, 2, 1); k.cyl(1.3, 2.2, 0, 1, 0, C.steel); k.cyl(1.15, .05, 0, 3.2, 0, 0x6b4a2a); const g = k.group(0, 3.3, 0, () => k.box(2.2, .15, .25, 0, 0, 0, C.dark)); k.spin(g); },
    separator: k => { k.frame(6, 2.6, 1.4); k.vessel(1, 4, 0, 2.7, 0, 0x2f7f86); k.box(4.4, .6, 2.2, 0, 1.6, 0, 0x2f7f86); k.motor(-3, 1.6, 0); k.funnel(.6, 1.2, 1.5, .2, 0); },
    cbc: k => { k.legs(6.5, 1, 1.6); k.box(7.4, .9, 1.3, 0, 1.6, 0, C.steel); const g = k.group(0, 2.6, 0, () => { k.cylx(.12, 7, 0, 0, 0, C.dark); for (let i = 0; i < 14; i++) { const p = k.box(.1, .9, .3, -3.2 + i * .5, -.45, 0, C.orange); p.rotation.x = i * .9; } }); k.spin(g, 'x', 3); k.motor(3.2, 2.6, 1); },
    depericarper: k => { column(k, 0, 0, 6.5, 0x8f9aa3); k.cylx(.6, 2.6, 1.6, 7.7, 0); k.box(1.6, 1, 1.6, 0, 8.3, 0, C.mid); fan(k, -2.4, 0, 0); },
    'fibre-cyclone': k => { cyclone(k, -.8, 0, 4.5, C.steel, 1.5); k.pile(1.3, 1.3, 2.2, .6, C.fibre); },
    polishing: k => k.drum(1.1, 5.5, 2.6, 0x8c7b6b),
    destoner: k => { column(k, -.5, 0, 4.5, 0x8f9aa3); fan(k, 1.6, 0, 0); k.pile(.7, .6, -2.6, 1, 0x888888); },
    'nut-grading': k => { k.drum(1, 5, 2.6, C.yellow); for (const x of [-1.6, 1.6]) k.box(1.2, .8, 1.4, x, 0, 0, C.mid); },
    winnow: k => { column(k, -2.2, 0, 5); column(k, .4, 0, 5); cyclone(k, 2.8, 0, 3.4, C.steel, .8); k.cylx(.35, 5, .3, 6.4, 0); },
    'dry-shell': k => bunker(k, C.shell), 'wet-shell': k => bunker(k, 0x2c2622),
    'wet-sep': k => { k.legs(2.2, 2.2, 2.6, -1.4, 0); k.funnel(1.6, 2.4, -1.4, .8, 0, 0x8d7b68); k.cyl(1.6, 1.6, -1.4, 3.2, 0, 0x8d7b68); k.cyl(1.45, .05, -1.4, 4.8, 0, 0xa58b6f); k.group(2, 0, 0, () => k.drum(.8, 2.6, 2)); },
    'k-store': k => { k.box(7, 3.5, 4.4, 0, 0, 0, 0xb8a88a); k.gable(7.4, 2, 4.8, 0, 3.5, 0); k.box(2.4, 2.6, .1, 0, 0, 2.22, C.dark); k.pile(1, 1, 0, 2.6, 0x6b5040); },
    'k-out': k => { gate(k, C.green); k.truck(.6, .3, 0x6b5040, C.green); },
    intake: k => { k.box(8, .1, 3, 0, 0, -1, 0x3f7fae); k.box(2.4, 2.4, 2, 1.5, 0, 1.4, C.cream); k.gable(2.8, .9, 2.4, 1.5, 2.4, 1.4); k.cylz(.25, 2.4, 1.5, .8, -.6, C.blue); },
    wtp: k => { k.cyl(2.2, 1.6, -1.6, 0, 0, C.conc); k.cyl(2, .05, -1.6, 1.6, 0, C.water); const g = k.group(-1.6, 1.7, 0, () => k.box(4.2, .2, .4, 0, 0, 0, C.yellow)); k.spin(g, 'y', .5); for (const z of [-1.1, 1.1]) { k.cyl(.9, 2.6, 2.4, 0, z, C.blue); k.dome(.9, .5, 2.4, 2.6, z, C.blue); } },
    'wt-store': k => { k.legs(2.6, 2.6, 5); k.box(3.4, .2, 3.4, 0, 2.5, 0, C.mid); k.tank(2.2, 3, 0, 0, 0x6fa8d6, 5, C.white); k.cyl(.25, 5, 0, 0, 0, C.blue); },
    bwt: k => { for (const x of [-2, 0, 2]) { k.cyl(.8, 3.4, x, .3, 0, 0x2f8f83); k.dome(.8, .5, x, 3.7, 0, 0x2f8f83); } k.cylx(.15, 6, 0, 1.5, 1.1, C.blue); k.box(6.5, .3, 3, 0, 0, 0, C.conc); },
    feedwater: k => { k.frame(5, 2, 2.5); k.vessel(1.1, 4.6, 0, 3.8, 0, 0x6fa8d6); k.cyl(.6, 1.6, -.8, 4.8, 0, 0x6fa8d6); k.dome(.6, .4, -.8, 6.4, 0, 0x6fa8d6); k.motor(0, 0, 1.6); },
    fuel: k => { bunker(k, [C.fibre, C.shell]); },
    flue: k => { k.frame(4.4, 2.4, 2.4); for (const x of [-1.5, -.5, .5, 1.5]) for (const z of [-.6, .6]) { k.cyl(.42, 1.8, x, 3.6, z, C.mid); k.funnel(.42, 1, x, 2.6, z, C.mid); } k.box(4.4, .8, 2.4, 0, 5.4, 0, C.dark); k.funnel(1.6, 1.4, 0, 1, 0, C.dark); },
    ash: k => bunker(k, 0x8a8a88, 1), 'res-ash': k => bunker(k, 0x8a8a88, 1),
    backup: k => { k.box(5, 2.6, 2.4, -1, .3, 0, C.yellow); k.box(5.4, .3, 2.8, -1, 0, 0, C.dark); for (let i = 0; i < 5; i++) k.box(.15, 1.6, .05, -3 + i * .4, .8, 1.22, C.dark); k.cyl(.15, 1.2, 0, 2.9, 0, C.dark); k.box(.25, 7, .25, 3, 0, 0, C.mid); k.box(.2, .2, 3, 3, 6.4, 0, C.mid); },
    'other-steam': k => { k.box(4, 3, 3, 0, 0, 0, 0xa9b4bd); k.gable(4.4, 1.2, 3.4, 0, 3, 0); k.cylx(.25, 2, -3, 2, 0, C.insul); },
    washings: k => { k.box(6, .1, 4, 0, 0, 0, C.conc); k.cyl(1.4, .04, 0, .1, 0, 0x5a4630); k.box(6, .16, .4, 0, 0, 1.6, 0x333333); },
    overflow: k => { k.tank(1.2, 2.5, -1, 0, C.steel); k.cylx(.15, 1.6, .8, 2.2, 0); k.cyl(.15, 2.2, 1.6, 0, 0); k.basin(1.6, 1.6, .5, 1.8, 0, C.pome); },
    drains: k => { k.box(7.6, .5, 1.6, 0, 0, 0, C.conc); k.box(7.4, .55, 1.1, 0, 0, 0, C.pome); k.basin(2.4, 2.4, 1, 0, 0, C.pome); },
    'fat-pit': k => { k.basin(7, 4.4, 1.4, 0, 0, C.pome); for (const x of [-1.2, 1.2]) k.box(.2, 1.4, 4.4, x, 0, 0, C.conc); k.box(2, .05, 4, -2.3, 1.06, 0, 0xb8741a); k.box(2, .05, 2.5, 0, 1.06, .6, 0xa8691c); },
    'pit-oil': k => vtank(k, 0xa58c74, C.rust, 1.3, 2.6),
    cooling: k => { k.pond(0x5a4330); k.puffs(-1.5, .6, 0, 0xffffff, 4, .8); k.puffs(1.5, .6, .5, 0xffffff, 4, .8); },
    anaerobic: k => { k.pond(0x3a2c20); const g = k.dome(3.4, 1.8, 0, .5, 0, 0x2e3236); g.scale.z = 2.1; k.cylx(.15, 2, 3.4, 1, 0, 0x0ca678); },
    aerobic: k => { k.pond(0x6b5a40); for (const x of [-1.8, 1.8]) { k.box(1, .4, 1, x, .5, 0, C.blue); const g = k.group(x, .7, 0, () => { for (let i = 0; i < 8; i++) k.rock(.25, Math.cos(i * .8) * 1.1, .2 + (i % 2) * .2, Math.sin(i * .8) * 1.1, 0xe8eef2); }); k.spin(g, 'y', 3); } },
    polish: k => { k.pond(0x6f7f62); k.box(.3, .7, 4.6, 0, 0, 0, 0x8a7a5c); },
    't-sludge': k => { for (const x of [-1.9, 1.9]) k.basin(3.4, 4, .6, x, 0, 0x5c4a38); },
    land: k => { k.box(8, .1, 4.6, 0, 0, 0, 0x6f8a4a); for (const z of [-1.2, 1.2]) k.box(7.6, .14, .4, 0, 0, z, 0x6b5a40); for (const x of [-2.6, 0, 2.6]) k.palm(x, 0, .8); },
    discharge: k => { k.box(8, .1, 2.6, 0, 0, 1, 0x4f86a8); k.box(3, .8, 1.2, -2, 0, -.8, C.conc); k.box(.3, 1.8, 1.6, -.6, 0, -.8, C.mid); k.box(1, 1.4, .8, 2, 0, -1.4, C.cream); },
    'gas-clean': k => { for (const x of [-1.8, 0]) { k.cyl(.7, 5, x, 0, 0, 0x2f9e78); k.dome(.7, .4, x, 5, 0, 0x2f9e78); } k.ball(1.4, 2.3, 1.6, 0, 0xdfe5e2); k.cylx(.15, 4.5, .2, 1, 1, 0x0ca678); },
    'gas-gen': k => { k.box(6, 2.6, 2.6, 0, 0, 0, 0x2f9e78); k.box(6.1, .3, 2.7, 0, 2.6, 0, C.white); k.cyl(.2, 2, 1.8, 2.9, 0, C.dark); k.cylx(.4, 2, .5, 3.4, 0); },
    'gas-fuel': k => { k.vessel(1.3, 4, 0, 1.8, 0, 0x2f9e78); k.legs(3, 1.6, 1); k.cyl(.4, 5, 1.5, 2.5, 0, C.mid); },
    flare: k => { k.cyl(.35, 8, 0, 0, 0, C.mid); k.legs(1.4, 1.4, 4); const f = k.cone(.6, 2, 0, 8, 0, 0xff8c1a); k.anim.push(t => f.scale.y = 2 + Math.sin(t * 12) * .4); },
    'res-dec': k => bunker(k, 0x6e5236, 1), 'res-grit': k => bunker(k, [0xc2a878, 0x888888]), 'res-bio': k => bunker(k, [C.fibre, C.shell, C.efb], 3), 'res-sludge': k => bunker(k, 0x5c4a38, 1),
    'res-out': k => { for (const z of [-1.5, 0, 1.5]) { const m = k.cylx(.6, 6, 0, .2, z, 0x5e4a32); m.scale.x = .6; } },
  };

  // Merge static meshes per material to keep draw calls low.
  function merge(root) {
    root.updateMatrixWorld(true);
    const by = new Map(), inv = new T.Matrix4().copy(root.matrixWorld).invert();
    for (const m of [...root.children]) { if (!m.isMesh || m.userData.keep || m.material.transparent) continue;
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.deleteAttribute('uv'); g.clearGroups();
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(g); root.remove(m); }
    for (const [mt, gs] of by) { const m = new T.Mesh(T.mergeGeometries(gs), mt); m.castShadow = m.receiveShadow = true; root.add(m); }
  }
  function build(n) {
    const root = new T.Group(), k = kit(root);
    (BY_ID[n.id] || BY_KIND[n.kind])(k, n);
    const f = root.children.find(c => c.geometry === CONE && n.id === 'flare'); if (f) f.userData.keep = true;
    merge(root);
    root.userData.anim = k.anim; root.userData.height = new T.Box3().setFromObject(root).max.y;
    return root;
  }
  function scenery(fn) { const root = new T.Group(), k = kit(root); fn(k, C); for (const c of root.children) if (c.isGroup) c.traverse(o => { if (o.isMesh) o.updateMatrixWorld(true); });
    // flatten nested groups
    root.updateMatrixWorld(true); const all = []; root.traverse(o => o.isMesh && all.push(o)); const flat = new T.Group(); for (const m of all) { m.applyMatrix4(m.parent.matrixWorld); flat.add(m); } merge(flat); return flat; }
  window.MillAssets = { build, scenery, has: n => !!(BY_ID[n.id] || BY_KIND[n.kind]) };
})();
