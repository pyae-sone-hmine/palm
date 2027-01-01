/* 3D mill view. Consumes the same model and layout as the 2D schematic. */
(function () {
  const T = window.THREE, A = window.MillAssets, S = 1 / 16; // layout px -> world units
  const HEIGHT = { steam: 5.2, water: 4.4, power: 6, effluent: .35, residue: .6, gas: 3.6, biogas: 3 };

  function create(M, host, onAct) {
    const node = Object.fromEntries(M.nodes.map(n => [n.id, n])), stn = Object.fromEntries(M.stations.map(s => [s.id, s]));
    const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    renderer.domElement.className = 'gl'; host.prepend(renderer.domElement);
    const labels = document.createElement('div'); labels.className = 'labels3d'; host.insertBefore(labels, renderer.domElement.nextSibling);
    const scene = new T.Scene(); scene.background = new T.Color(0xcfdde6); scene.fog = new T.Fog(0xcfdde6, 320, 700);
    const cam = new T.PerspectiveCamera(40, 1, 1, 1500);
    const ctl = new T.MapControls(cam, renderer.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = 1.35; ctl.minDistance = 12; ctl.maxDistance = 420; ctl.zoomToCursor = true;
    scene.add(new T.HemisphereLight(0xffffff, 0x8a8f80, 1.9));
    const sun = new T.DirectionalLight(0xfff4e0, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0005; sun.shadow.normalBias = .05;
    scene.add(sun, sun.target);

    const models = {}; for (const n of M.nodes) { const m = A.build(n); m.scale.setScalar(1.3); m.userData.height *= 1.3; m.userData.act = 'node:' + n.id; models[n.id] = m; }
    let content = new T.Group(); scene.add(content);
    let cur = null, L, items = [], flows = [], parts, fly = null, phase = 0, bounds, active = true, ground;
    const W = (x, y) => new T.Vector3(x * S, 0, y * S);
    const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8 }, o));
    const slab = (w, h, d, x, y, z, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; content.add(b); return b; };
    const label = (cls, html, pos, act, prio) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.dataset.act = act; labels.appendChild(e); return { e, pos, prio }; };
    labels.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (a) onAct(a.dataset.act); });

    function dispose() { content.traverse(o => { if (o.isMesh && !o.userData.shared) { let p = o; while (p && !p.userData.anim) p = p.parent; if (!p) { o.geometry.dispose(); o.material.dispose(); } } }); scene.remove(content); content = new T.Group(); scene.add(content); labels.textContent = ''; items = []; flows = []; }

    function makeGround(b) {
      if (ground) return; ground = new T.Group(); scene.add(ground);
      const g = new T.Mesh(new T.PlaneGeometry(2000, 2000), std(0x8fa876)); g.rotation.x = -Math.PI / 2; g.position.set(b.cx, -.3, b.cz); g.receiveShadow = true; ground.add(g);
      const yard = new T.Mesh(new T.BoxGeometry(b.w + 16, .3, b.d + 16), std(0xb7b3a8)); yard.position.set(b.cx, -.16, b.cz); yard.receiveShadow = true; ground.add(yard);
      const road = std(0x5d6166);
      for (const s of [-1, 1]) { const r1 = new T.Mesh(new T.BoxGeometry(b.w + 16, .05, 4), road); r1.position.set(b.cx, 0, b.cz + s * (b.d / 2 + 5)); const r2 = new T.Mesh(new T.BoxGeometry(4, .05, b.d + 14), road); r2.position.set(b.cx + s * (b.w / 2 + 6), .01, b.cz); r1.receiveShadow = r2.receiveShadow = true; ground.add(r1, r2); }
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      ground.add(A.scenery((k, C) => {
        for (let x = b.x0 - 40; x < b.x1 + 40; x += 9) for (let z = b.z0 - 40; z < b.z1 + 40; z += 9) {
          if (x > b.x0 - 14 && x < b.x1 + 14 && z > b.z0 - 14 && z < b.z1 + 14) continue;
          if (rnd() < .45) k.palm(x + rnd() * 3, z + rnd() * 3, 1.3 + rnd() * .5); }
        // perimeter fence
        for (let x = b.x0 - 9; x <= b.x1 + 9; x += 6) for (const z of [b.z0 - 9, b.z1 + 9]) k.box(.2, 1.6, .2, x, -.3, z, C.mid);
        for (const z of [b.z0 - 9, b.z1 + 9]) k.box(b.w + 18, .1, .1, b.cx, 1.1, z, C.mid);
      }));
      sun.position.set(b.cx - 80, 160, b.cz + 60); sun.target.position.set(b.cx, 0, b.cz);
      const r = Math.max(b.w, b.d) * .75; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 10, far: 500 }); sun.shadow.camera.updateProjectionMatrix();
    }
    const box2 = bs => { const x0 = Math.min(...bs.map(b => b.x)) * S, z0 = Math.min(...bs.map(b => b.y)) * S, x1 = Math.max(...bs.map(b => b.x + b.w)) * S, z1 = Math.max(...bs.map(b => b.y + b.h)) * S; return { x0, z0, x1, z1, w: x1 - x0, d: z1 - z0, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 }; };

    function update(layout, opts) {
      L = layout; dispose();
      const gs = Object.values(L.groups), all = false;
      makeGround(box2(gs));
      bounds = all ? box2(Object.values(L.boxes)) : box2(gs);
      const center = {};
      for (const s of M.stations) {
        const g = L.groups[s.id], col = new T.Color(s.color);
        let b;
        if (g.collapsed) { const c = L.boxes['@' + s.id], p = W(c.x + c.w / 2, c.y + c.h / 2); const w = all ? 15 : Math.min(g.w * S, 15), d = all ? 9 : Math.min(g.h * S, 9); b = { cx: p.x, cz: p.z, w, d }; }
        else b = box2([g]);
        const pad = slab(b.w, .2, b.d, b.cx, .1, b.cz, std(new T.Color(0xdedcd5).lerp(col, .12)));
        const edgeM = std(col);
        for (const i of [-1, 1]) { slab(b.w, .26, .3, b.cx, .13, b.cz + i * b.d / 2, edgeM); slab(.3, .26, b.d, b.cx + i * b.w / 2, .13, b.cz, edgeM); }
        const lab = label('l-st', `<b style="background:${s.color}">${s.num}</b>${s.name}<button data-act="${g.collapsed ? 'expand' : 'collapse'}:${s.id}" aria-label="${g.collapsed ? 'Expand' : 'Collapse'} ${s.name}">${g.collapsed ? '+' : '−'}</button>`, new T.Vector3(b.cx, g.collapsed ? 13 : 1, g.collapsed ? b.cz : b.z0), 'station:' + s.id, 0);
        if (g.collapsed) {
          const ns = M.nodes.filter(n => n.st === s.id && !['in', 'out'].includes(n.kind));
          const rep = ns.slice().sort((a, c) => models[c.id].userData.height - models[a.id].userData.height)[0] || M.nodes.find(n => n.st === s.id);
          const m = models[rep.id]; m.position.set(b.cx, .2, b.cz); m.userData.act = 'station:' + s.id; content.add(m); pad.userData.act = 'station:' + s.id;
          lab.pos.y = m.userData.height + 2; center['@' + s.id] = new T.Vector3(b.cx, 0, b.cz);
          items.push({ id: '@' + s.id, m, lab, st: s.id });
        } else {
          lab.alt = new T.Vector3(b.x0 + 4, 0, b.z0 - .5); items.push({ id: '#' + s.id, lab, st: s.id });
          for (const n of M.nodes) if (n.st === s.id) { const c = L.boxes[n.id], p = W(c.x + c.w / 2, c.y + c.h / 2), m = models[n.id];
            m.position.set(p.x, .2, p.z); m.userData.act = 'node:' + n.id; content.add(m); center[n.id] = p;
            items.push({ id: n.id, m, st: s.id, lab: label('l-nd' + (n.opt ? ' opt' : ''), n.name + (n.opt ? ' *' : ''), new T.Vector3(p.x, Math.min(m.userData.height, 14) + 1.2, p.z), 'node:' + n.id, 2) }); }
        }
      }
      const addFlow = (pts, type, fl, link) => {
        const t = M.flowTypes[type], opt = fl.every(f => f.opt), path = new T.CurvePath();
        for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) > .01) path.add(new T.LineCurve3(pts[i - 1], pts[i]));
        const len = path.getLength(); if (len < .1) return;
        const mt = std(t.color, { emissive: t.color, emissiveIntensity: .35, transparent: true, opacity: link ? .55 : opt ? .6 : .9 });
        const mesh = new T.Mesh(new T.TubeGeometry(path, Math.min(400, Math.max(8, Math.ceil(len * 1.5))), link ? .13 : .2, 6), mt);
        mesh.userData.act = 'flow:' + fl[0].id; content.add(mesh);
        const n = Math.max(1, Math.round(len / (link ? 9 : 4))), samples = path.getSpacedPoints(Math.max(2, Math.ceil(len * 2)));
        flows.push({ mesh, fl, len, n, samples, col: new T.Color(t.color), base: mt.opacity, on: true });
      };
      for (const e of L.edges) { const h = HEIGHT[e.type] || 1.3; const pts = e.pts.map(([x, y]) => W(x, y).setY(h));
        const a = center[e.a].clone().setY(h), b = center[e.b].clone().setY(h);
        // join routed path to equipment centres with right-angle stubs
        const j = (c, p, q) => Math.abs(p.x - q.x) < .01 ? new T.Vector3(p.x, h, c.z) : new T.Vector3(c.x, h, p.z);
        addFlow([a, j(a, pts[0], pts[1]), ...pts, j(b, pts[pts.length - 1], pts[pts.length - 2]), b], e.type, e.flows, false); }
      { let i = 0; const seen = new Set();
        for (const id in L.links) for (const { f, dir } of L.links[id]) { if (dir !== 'out') continue;
          const key = id => center[id] ? id : '@' + node[id].st, a = center[key(f.from)], b = center[key(f.to)];
          const kk = key(f.from) + key(f.to) + f.type; if (seen.has(kk)) continue; seen.add(kk);
          const h = (HEIGHT[f.type] || 3) + 1.5 + (i++ % 6) * .35;
          addFlow([a.clone().setY(1), a.clone().setY(h), new T.Vector3(b.x, h, a.z), b.clone().setY(h), b.clone().setY(1)], f.type, [f], true); flows[flows.length - 1].quiet = !opts.links; } }
      const total = flows.reduce((s, f) => s + f.n, 0);
      parts = new T.InstancedMesh(new T.SphereGeometry(.42, 10, 8), new T.MeshBasicMaterial(), Math.max(1, total)); parts.count = total; parts.frustumCulled = false; content.add(parts);
      let i = 0; for (const f of flows) for (let k = 0; k < f.n; k++) parts.setColorAt(i++, f.col.clone().lerp(new T.Color(0xffffff), .25));
      step(0);
    }

    const mtx = new T.Matrix4();
    function step(dt) { phase += dt * 5; let i = 0;
      for (const f of flows) for (let k = 0; k < f.n; k++) { const u = ((phase / f.len) + k / f.n) % 1, p = f.samples[Math.floor(u * (f.samples.length - 1))];
        mtx.makeScale(f.on ? 1 : 0, f.on ? 1 : 0, f.on ? 1 : 0).setPosition(p); parts.setMatrixAt(i++, mtx); }
      if (parts) parts.instanceMatrix.needsUpdate = true;
      if (dt || !step.done) { for (const it of items) if (it.m) for (const a of it.m.userData.anim) a(phase / 5); step.done = true; } }

    const ring = new T.Mesh(new T.RingGeometry(5.6, 6.2, 48), new T.MeshBasicMaterial({ color: 0x1f8fff, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
    function highlight(sel) { cur = sel;
      const match = !sel ? () => true : sel.type === 'node' ? f => f.from === sel.id || f.to === sel.id : sel.type === 'flow' ? f => f.id === sel.id : f => node[f.from].st === sel.id || node[f.to].st === sel.id;
      const ids = new Set(), key = id => L.boxes[id] ? id : '@' + node[id].st;
      for (const f of flows) { f.on = f.fl.some(match) && (!!sel || !f.quiet); f.mesh.visible = !f.quiet || f.on; f.mesh.material.opacity = !sel ? f.base : f.on ? 1 : .08; f.mesh.material.depthWrite = f.on; }
      if (sel) for (const f of M.flows) if (match(f)) { ids.add(key(f.from)); ids.add(key(f.to)); }
      ring.visible = false;
      for (const it of items) { const cur = sel && (it.id === sel.id || it.id === '@' + sel.id || it.id === '#' + sel.id);
        it.hl = !!sel && (cur || ids.has(it.id)); it.lab.e.classList.toggle('cur', !!cur); it.lab.e.classList.toggle('dim', !!sel && !it.hl && it.id[0] !== '#');
        if (cur && it.m) { ring.position.set(it.m.position.x, .35, it.m.position.z); ring.visible = true; } }
      step(0);
    }

    function flyTo(target, dist, now, minY = .45) { const dir = now || !fly && cam.position.lengthSq() === 0 ? new T.Vector3(.15, .8, 1).normalize() : cam.position.clone().sub(ctl.target).normalize();
      
      if (dir.y < minY) { const hz = Math.hypot(dir.x, dir.z) || 1, k = Math.sqrt(1 - minY * minY) / hz; dir.set(dir.x * k, minY, dir.z * k); }
      const to = target.clone().addScaledVector(dir, dist);
      if (now) { cam.position.copy(to); ctl.target.copy(target); ctl.update(); fly = null; } else fly = { t: 0, s: performance.now(), p0: cam.position.clone(), t0: ctl.target.clone(), p1: to, t1: target }; }
    const fitDist = (w, d) => { const v = Math.tan(cam.fov * Math.PI / 360); return Math.max(w / 2 / (v * cam.aspect), d * .4 / v) * 1.08; };
    function fit(now) { resize(); flyTo(new T.Vector3(bounds.cx, 0, bounds.cz), Math.min(400, fitDist(bounds.w + 10, bounds.d + 10)), now); }
    function focus(b) { const q = box2([b]); flyTo(new T.Vector3(q.cx, 2, q.cz), Math.max(55, Math.min(150, fitDist(q.w, q.d))), false, .82); }
    function zoom(f) { const d = cam.position.distanceTo(ctl.target); flyTo(ctl.target.clone(), Math.max(12, Math.min(400, d / f))); }
    ctl.addEventListener('start', () => fly = null);

    // picking
    const ray = new T.Raycaster(); let down;
    const pick = e => { const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam);
      const hit = ray.intersectObjects(items.filter(i => i.m).map(i => i.m), true).find(h => !h.object.material.transparent);
      if (hit) { let o = hit.object; while (o && !o.userData.act) o = o.parent; return o.userData.act; }
      const fh = ray.intersectObjects(flows.filter(f => f.on && f.mesh.visible).map(f => f.mesh))[0]; return fh && fh.object.userData.act; };
    renderer.domElement.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
    renderer.domElement.addEventListener('pointerup', e => { if (down && e.button === 0 && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) onAct(pick(e) || 'close:'); down = null; });
    renderer.domElement.addEventListener('dblclick', e => { const a = pick(e); if (a && a.startsWith('station:')) onAct('expand:' + a.slice(8)); });

    let w = 0, h = 0;
    function resize() { const W2 = host.clientWidth, H2 = host.clientHeight; if (!W2 || (W2 === w && H2 === h)) return; w = W2; h = H2; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const v = new T.Vector3();
    function placeLabels() { const dist = cam.position.distanceTo(ctl.target), placed = [];
      const inSt = it => cur && cur.type === 'station' && it.st === cur.id && it.m;
      const order = items.map(it => ({ it, p: it.lab.e.classList.contains('cur') ? -2 : inSt(it) ? -1.5 : it.hl && cur.type !== 'station' ? -1 : it.lab.prio })).sort((a, b) => a.p - b.p);
      for (const { it, p } of order) { const l = it.lab; let show = p < 2 || (!cur && dist < 120);
        if (show) { v.copy(l.alt && dist < 160 ? l.alt : l.pos).project(cam); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h;
          if (v.z > 1 || x < -50 || x > w + 50 || y < 0 || y > h + 20) show = false;
          else { if (!l.w) { l.e.style.display = ''; l.w = l.e.offsetWidth; l.h = l.e.offsetHeight; }
            const r = [x - l.w / 2, y - l.h, x + l.w / 2, y];
            const hitR = () => placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
            if (p === 0) { const y0 = r[1]; for (const k of [0, 1, -1, 2, -2, 3]) { r[1] = y0 + k * (l.h + 2); r[3] = r[1] + l.h; if (!hitR()) break; } }
            if (p <= 0 && x > 0 && x < w) { const dx = Math.max(4 - r[0], Math.min(0, w - 4 - r[2])); r[0] += dx; r[2] += dx; }
            if (p > -2 && hitR()) show = false;
            else { placed.push(r); l.e.style.transform = `translate(${Math.round(r[0])}px,${Math.round(r[1])}px)`; } } }
        l.e.style.display = show ? '' : 'none'; } }

    function frame(dt, speed) { if (!active) return; resize();
      if (fly) { fly.t = Math.min(1, Math.max(0, (performance.now() - fly.s) / 800)); const u = fly.t < .5 ? 2 * fly.t * fly.t : 1 - Math.pow(-2 * fly.t + 2, 2) / 2; cam.position.lerpVectors(fly.p0, fly.p1, u); ctl.target.lerpVectors(fly.t0, fly.t1, u); if (fly.t === 1) fly = null; }
      ctl.update(); if (speed) step(dt * speed); placeLabels(); renderer.render(scene, cam); }
    function show(on) { active = on; renderer.domElement.hidden = labels.hidden = !on; }
    return { update, highlight, fit, focus, zoom, frame, show };
  }
  window.MillView3D = { create };
})();
