(function () {
  const M = window.MILL_MODEL, T = window.MillTwin, REF = window.MILL_REFERENCE, APP = window.MILL_APPENDIX;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const node = Object.fromEntries(M.nodes.map(n => [n.id, n]));
  const stn = Object.fromEntries(M.stations.map(s => [s.id, s]));
  const flow = Object.fromEntries(M.flows.map(f => [f.id, f]));
  const svg = $('#svg'), world = $('#world'), stage = $('#stage');

  const state = { on: new Set(Object.keys(M.flowTypes)), opt: true, links: true, collapsed: new Set(), sel: null, playing: !matchMedia('(prefers-reduced-motion: reduce)').matches, speed: 1 };
  let view = { x: 0, y: 0, k: 1 }, L, anims = [], phase = 0, tween = null;
  const cache = new Map();
  let v3 = null, is3d = false;

  // ---------- rendering
  for (const [id, t] of Object.entries(M.flowTypes)) {
    const m = el('marker', { id: 'ar-' + id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 9, markerHeight: 9, markerUnits: 'userSpaceOnUse', orient: 'auto' }, $('#defs'));
    el('path', { d: 'M0 0 10 5 0 10z', fill: t.color }, m);
  }
  const wrap = (s, n) => { const out = ['']; for (const w of s.split(' ')) { const c = out[out.length - 1]; if (c && (c + ' ' + w).length > n) out.push(w); else out[out.length - 1] = c ? c + ' ' + w : w; } return out; };
  const visible = () => M.flows.filter(f => state.on.has(f.type) && (state.opt || !f.opt));
  const pathD = pts => { let d = `M${pts[0]}`; for (let i = 1; i < pts.length - 1; i++) { const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(8, l1 / 2, l2 / 2);
      d += `L${b[0] - (b[0] - a[0]) / l1 * r},${b[1] - (b[1] - a[1]) / l1 * r}Q${b} ${b[0] + (c[0] - b[0]) / l2 * r},${b[1] + (c[1] - b[1]) / l2 * r}`; }
    return d + `L${pts[pts.length - 1]}`; };

  function render() {
    const ck = [...state.on].sort() + '|' + state.opt + '|' + [...state.collapsed].sort() + is3d;
    if (!cache.has(ck)) { if (cache.size > 30) cache.clear(); cache.set(ck, window.MillLayout.build(M, state.collapsed, visible(), is3d)); }
    L = cache.get(ck); world.textContent = ''; anims = [];
    const gG = el('g', {}, world), gE = el('g', {}, world), gN = el('g', {}, world);
    for (const s of M.stations) {
      const g = L.groups[s.id]; if (g.collapsed) continue;
      const e = el('g', { class: 'group', 'data-group': s.id }, gG);
      el('rect', { x: g.x, y: g.y, width: g.w, height: g.h, rx: 10, fill: s.color, 'fill-opacity': .045, stroke: s.color, 'stroke-opacity': .35 }, e);
      const h = el('g', { class: 'ghead', 'data-act': 'station:' + s.id, transform: `translate(${g.x},${g.y})`, tabindex: 0, role: 'button', 'aria-label': `Station ${s.num} ${s.name}` }, e);
      el('rect', { x: 8, y: 7, width: 26, height: 18, rx: 4, fill: s.color }, h);
      el('text', { x: 21, y: 20, class: 'gnum', 'text-anchor': 'middle' }, h, s.num);
      el('text', { x: 41, y: 21, class: 'gtitle', fill: s.color }, h, s.name);
      const c = el('g', { class: 'gbtn', 'data-act': 'collapse:' + s.id, transform: `translate(${g.x + g.w - 26},${g.y + 6})`, tabindex: 0, role: 'button', 'aria-label': `Collapse ${s.name}` }, e);
      el('rect', { width: 20, height: 20, rx: 4 }, c); el('path', { d: 'M5 10h10' }, c);
    }
    for (const e of L.edges) {
      const t = M.flowTypes[e.type], d = pathD(e.pts), opt = e.flows.every(f => f.opt);
      const g = el('g', { class: 'edge' + (opt ? ' opt' : ''), 'data-act': 'flow:' + e.flows[0].id }, gE);
      e.el = g;
      el('path', { d, class: 'hit' }, g);
      el('path', { d, class: 'line', stroke: t.color, 'stroke-width': opt ? 1.8 : 2.4, 'stroke-dasharray': t.dot ? '2 5' : (t.dash || opt) ? '7 5' : 'none', 'marker-end': `url(#ar-${e.type})` }, g);
      const seg = []; let len = 0;
      for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({ a, b, l, s: len }); len += l; }
      const n = Math.max(1, Math.round(len / 70));
      for (let i = 0; i < n; i++) anims.push({ c: el('circle', { r: 3.6, fill: t.color, class: 'dot' }, g), seg, len, off: i * len / n });
    }
    for (const b of Object.values(L.boxes)) {
      let g;
      if (b.id[0] === '@') {
        const s = stn[b.id.slice(1)], g = el('g', { class: 'node snode', 'data-id': b.id, 'data-act': 'station:' + s.id, transform: `translate(${b.x},${b.y})`, tabindex: 0, role: 'button', 'aria-label': `Station ${s.num} ${s.name}` }, gN);
        el('rect', { width: b.w, height: b.h, rx: 10, class: 'body', stroke: s.color }, g);
        el('rect', { width: 8, height: b.h, rx: 3, fill: s.color }, g);
        const lines = wrap(s.name, 20);
        lines.forEach((l, i) => el('text', { x: 20, y: 26 + i * 17 - (lines.length - 1) * 6, class: 'stitle' }, g, l));
        el('text', { x: 20, y: 68, class: 'ssub' }, g, `Station ${s.num} · ${L.groups[s.id].count} items`);
        const c = el('g', { class: 'gbtn', 'data-act': 'expand:' + s.id, transform: `translate(${b.w - 28},8)`, tabindex: 0, role: 'button', 'aria-label': `Expand ${s.name}` }, g);
        el('rect', { width: 20, height: 20, rx: 4 }, c); el('path', { d: 'M5 10h10M10 5v10' }, c);
      } else {
      const n = node[b.id], s = stn[n.st];
      g = el('g', { class: 'node' + (n.opt ? ' opt' : '') + (n.kind === 'in' || n.kind === 'out' ? ' term' : ''), 'data-id': n.id, 'data-act': 'node:' + n.id, transform: `translate(${b.x},${b.y})`, tabindex: 0, role: 'button', 'aria-label': n.name }, gN);
      el('rect', { width: b.w, height: b.h, rx: n.kind === 'in' || n.kind === 'out' ? 22 : 7, class: 'body' }, g);
      el('path', { d: window.MILL_ICONS[n.kind], transform: 'translate(11,18)', class: 'ico', stroke: s.color }, g);
      const lines = wrap(n.name + (n.opt ? ' *' : ''), 16);
      lines.forEach((l, i) => el('text', { x: 44, y: b.h / 2 + 4.5 + (i - (lines.length - 1) / 2) * 15, class: 'nlabel' }, g, l));
      if (n.qc) el('circle', { cx: b.w - 8, cy: 8, r: 3.5, class: 'qc' }, g);
    }
      if (state.links && L.links[b.id]) {
        const by = new Map(); for (const k of L.links[b.id]) { const key = k.dir + k.f.type; if (!by.has(key)) by.set(key, []); by.get(key).push(k); }
        let x = 4;
        for (const ks of by.values()) { const { f, dir } = ks[0], col = M.flowTypes[f.type].color;
          const c = el('g', { class: 'chip', 'data-act': 'flow:' + f.id, transform: `translate(${x},${b.h + 5})` }, g);
          el('rect', { width: 22, height: 14, rx: 7, fill: col }, c);
          el('path', { d: dir === 'out' ? 'M7 10l8-6M10 4h5v5' : 'M15 4l-8 6M12 10H7V5', class: 'chipa' }, c);
          c._tip = ks.map(k => `${dir === 'out' ? 'To' : 'From'} ${node[dir === 'out' ? k.f.to : k.f.from].name}: ${k.f.label}`).join('\n');
          x += 25; if (x > b.w - 10) break; }
      }
    }
    if (is3d) v3.update(L, { links: state.links });
    tick(0); highlight(); syncSide();
  }

  function tick(dt) {
    phase += dt * 60 * state.speed;
    for (const a of anims) { const p = (phase + a.off) % a.len; let s = a.seg[0]; for (const q of a.seg) { if (p >= q.s) s = q; else break; }
      const u = (p - s.s) / s.l; a.c.setAttribute('cx', (s.a[0] + (s.b[0] - s.a[0]) * u).toFixed(1)); a.c.setAttribute('cy', (s.a[1] + (s.b[1] - s.a[1]) * u).toFixed(1)); }
  }
  let last = performance.now();
  function frame(now) { const dt = Math.max(0, Math.min(.1, (now - last) / 1000)); last = now;
    if (!$('#view-map').hidden) { if (is3d) v3.frame(dt, state.playing ? state.speed : 0); else if (state.playing) tick(dt); }
    if (tween) { tween.t = Math.min(1, tween.t + dt / .4); const u = 1 - Math.pow(1 - tween.t, 3);
      for (const k of ['x', 'y', 'k']) view[k] = tween.a[k] + (tween.b[k] - tween.a[k]) * u; apply(); if (tween.t === 1) tween = null; }
    requestAnimationFrame(frame); }

  function highlight() {
    if (is3d) return v3.highlight(state.sel);
    const sel = state.sel; world.classList.toggle('focus', !!sel);
    world.querySelectorAll('.hl').forEach(e => e.classList.remove('hl'));
    world.querySelectorAll('.cur').forEach(e => e.classList.remove('cur'));
    if (!sel) return;
    const key = id => state.collapsed.has(node[id].st) ? '@' + node[id].st : id;
    const match = sel.type === 'node' ? f => f.from === sel.id || f.to === sel.id : sel.type === 'flow' ? f => f.id === sel.id : f => node[f.from].st === sel.id || node[f.to].st === sel.id;
    const ids = new Set();
    for (const f of M.flows) if (match(f)) { ids.add(key(f.from)); ids.add(key(f.to)); }
    const cur = new Set(sel.type === 'node' ? [key(sel.id)] : sel.type === 'station' ? (state.collapsed.has(sel.id) ? ['@' + sel.id] : M.nodes.filter(n => n.st === sel.id).map(n => n.id)) : []);
    cur.forEach(i => ids.add(i));
    world.querySelectorAll('.node').forEach(e => { if (ids.has(e.dataset.id)) e.classList.add('hl'); if (cur.has(e.dataset.id) && sel.type === 'node' || (cur.has(e.dataset.id) && e.dataset.id[0] === '@')) e.classList.add('cur'); });
    for (const e of L.edges) if (e.flows.some(match)) e.el.classList.add('hl');
  }

  // ---------- view
  function apply() { world.setAttribute('transform', `translate(${view.x},${view.y}) scale(${view.k})`); $('#zoom-v').textContent = Math.round(view.k * 100) + '%'; }
  const go = (b, now) => { if (now) { tween = null; view = b; apply(); } else tween = { a: { ...view }, b, t: 0 }; };
  function fitBox(b, max = 1.3, now) { if (is3d) return v3.focus(b); const w = stage.clientWidth, h = innerWidth <= 760 && state.sel ? stage.clientHeight / 2 : stage.clientHeight - 50, pad = innerWidth <= 760 ? 10 : 30;
    const k = Math.min(max, (w - pad * 2) / b.w, (h - pad * 2) / b.h);
    go({ k, x: w / 2 - (b.x + b.w / 2) * k, y: h / 2 - (b.y + b.h / 2) * k }, now); }
  function fit(now) { if (is3d) return v3.fit(now); const bs = [...Object.values(L.boxes), ...Object.values(L.groups).filter(g => !g.collapsed)];
    const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y));
    fitBox({ x, y, w: Math.max(...bs.map(b => b.x + b.w)) - x, h: Math.max(...bs.map(b => b.y + b.h)) - y }, 1.2, now); }
  function zoomAt(f, cx = stage.clientWidth / 2, cy = stage.clientHeight / 2) { if (is3d) return v3.zoom(f); tween = null;
    const k = Math.max(.15, Math.min(3, view.k * f)); view = { k, x: cx - (cx - view.x) * k / view.k, y: cy - (cy - view.y) * k / view.k }; apply(); }
  svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const ptrs = new Map(); let drag = null, moved = false;
  svg.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) { moved = false; drag = [e.clientX, e.clientY]; } else moved = true; });
  addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; const p = ptrs.get(e.pointerId);
    if (ptrs.size === 2) { const o = [...ptrs].find(([i]) => i !== e.pointerId)[1], r = svg.getBoundingClientRect();
      zoomAt(Math.hypot(e.clientX - o[0], e.clientY - o[1]) / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1), (e.clientX + o[0]) / 2 - r.left, (e.clientY + o[1]) / 2 - r.top); }
    else { if (!moved && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) > 5) { moved = true; svg.classList.add('panning'); $('#tip').hidden = true; }
      if (moved) { tween = null; view.x += e.clientX - p[0]; view.y += e.clientY - p[1]; apply(); } }
    ptrs.set(e.pointerId, [e.clientX, e.clientY]); });
  const up = e => { if (!ptrs.delete(e.pointerId)) return; svg.classList.remove('panning'); if (!ptrs.size) setTimeout(() => moved = false); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  svg.addEventListener('click', e => { if (moved) return; const a = e.target.closest('[data-act]'); if (a) act(a.dataset.act); else select(null); });
  svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.act) { e.preventDefault(); e.stopPropagation(); act(e.target.dataset.act); } });
  svg.addEventListener('dblclick', e => { const a = e.target.closest('.snode'); if (a) act('expand:' + a.dataset.id.slice(1)); });
  svg.addEventListener('mousemove', e => { const tip = $('#tip'), c = e.target.closest('.chip'), g = e.target.closest('.edge');
    let t = c && c._tip; if (!t && g) { const ed = L.edges.find(x => x.el === g); t = ed.flows.map(f => `${f.label}\n${node[f.from].name} → ${node[f.to].name}`).join('\n'); }
    if (!t || moved && ptrs.size) { tip.hidden = true; return; }
    const r = stage.getBoundingClientRect(); tip.textContent = t; tip.hidden = false;
    tip.style.left = Math.min(e.clientX - r.left + 14, r.width - tip.offsetWidth - 8) + 'px'; tip.style.top = Math.min(e.clientY - r.top + 14, r.height - tip.offsetHeight - 8) + 'px'; });
  svg.addEventListener('mouseleave', () => $('#tip').hidden = true);

  function act(a) { const i = a.indexOf(':'), k = a.slice(0, i), id = a.slice(i + 1);
    if (k === 'collapse') { state.collapsed.add(id); render(); if (is3d && state.collapsed.size === M.stations.length) fit(); }
    else if (k === 'expand') { state.collapsed.delete(id); render(); fitBox(L.groups[id]); }
    else if (k === 'go') { select({ type: 'node', id }, true); }
    else if (k === 'gost') { select({ type: 'station', id }, true); }
    else if (k === 'goflow') { select({ type: 'flow', id }, true); }
    else if (k === 'close') select(null);
    else if (k === 'ref') showRef(id);
    else select({ type: k, id }); }
  document.addEventListener('click', e => { const a = e.target.closest('button[data-act]'); if (a) { act(a.dataset.act); $('#results').hidden = true; document.body.classList.remove('menu'); } });

  function select(sel, center) {
    state.sel = sel;
    if (sel && sel.type === 'node' && state.collapsed.delete(node[sel.id].st)) render();
    highlight(); detail();
    T._emit({ type: 'selection', selection: sel });
    if (!sel || !center) return;
    const bx = id => L.boxes[state.collapsed.has(node[id].st) ? '@' + node[id].st : id];
    if (sel.type === 'station') { const b = L.boxes['@' + sel.id]; return fitBox(b ? { x: b.x - 300, y: b.y - 200, w: b.w + 600, h: b.h + 400 } : L.groups[sel.id]); }
    const bs = sel.type === 'node' ? [bx(sel.id)] : [bx(flow[sel.id].from), bx(flow[sel.id].to)];
    const x = Math.min(...bs.map(b => b.x)) - 200, y = Math.min(...bs.map(b => b.y)) - 140;
    fitBox({ x, y, w: Math.max(...bs.map(b => b.x + b.w)) + 200 - x, h: Math.max(...bs.map(b => b.y + b.h)) + 140 - y }, 1.2);
  }

  // ---------- detail panel
  const sw = t => `<i class="sw" style="background:${M.flowTypes[t].color}"></i>`;
  const flist = (fs, dir) => fs.length ? `<ul class="fl">${fs.map(f => { const o = node[dir === 'in' ? f.from : f.to];
    return `<li>${sw(f.type)}<div><button class="link strong" data-act="go:${o.id}">${esc(o.name)}</button><span>${dir === 'in' ? 'Supplies' : 'Receives'} ${esc(f.label.charAt(0).toLowerCase() + f.label.slice(1)).replace(/^(ffb|efb|cpo|pome)/, m => m.toUpperCase())}${o.st !== node[dir === 'in' ? f.to : f.from].st ? ` · ${esc(stn[o.st].num + ' ' + stn[o.st].name)}` : ''}</span>${f.opt ? `<em>* ${esc(f.opt)}</em>` : ''}${f.note ? `<em>${esc(f.note)}</em>` : ''}</div></li>`; }).join('')}</ul>` : `<p class="muted">${dir === 'in' ? 'Enters at the mill boundary.' : 'Leaves the modeled process at this point.'}</p>`;
  const srcs = s => `<div class="srcs">${s.src.map(x => `<button class="tag" data-act="ref:${x}">${x}</button>`).join('')}</div>`;
  const sec = (h, b) => `<section><h3>${h}</h3>${b}</section>`;
  const ul = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const head = (kick, title, color) => `<div class="dh" style="border-color:${color}"><div><small>${kick}</small><h2>${esc(title)}</h2></div><button class="icon-btn" data-act="close:" aria-label="Close details">×</button></div>`;

  function twinBlock(n) { const st = T.status(), r = T.readings(n.id);
    let b = st.connected ? `<p class="muted">Read-only source: ${esc(st.source)}</p>` : '<p class="muted">No data source connected. The reference contains no verified operating data for this equipment.</p>';
    if (r.length) b += `<dl>${r.map(x => `<dt>${esc(x.tag)}</dt><dd>${esc(x.value)} ${esc(x.unit || '')}</dd>`).join('')}</dl>`;
    if (APP && n.twin) b += `<p>${esc(n.twin)}</p>`;
    if (APP && n.tags) b += `<p class="muted">Proposed signals (planning only): ${n.tags.map(esc).join(', ')}.</p>`;
    return sec('Digital twin interface', b + `<p class="muted">Model ID <code>${n.id}</code></p>`); }

  function detail() { const d = $('#detail'), s = state.sel; document.body.classList.toggle('has-sel', !!s);
    if (!s) { d.innerHTML = `<div class="dh"><div><small>Overview</small><h2>Typical palm oil mill</h2></div></div>
      <div class="stats"><div><b>${M.stations.length}</b>stations</div><div><b>${M.nodes.length}</b>items</div><div><b>${M.flows.length}</b>flows</div></div>
      ${sec('System boundary', `<p>${esc(REF.sections[2].blocks.find(b => b.x && b.x.startsWith('System boundary')).x)}</p>`)}
      ${sec('How to read the map', (is3d ? `<ul class="key"><li><svg width="34" height="10"><path d="M0 5h34" stroke="#475569" stroke-width="4"/></svg>Primary flow, colored by type</li><li><svg width="34" height="10"><path d="M0 5h34" stroke="#475569" stroke-width="4" opacity=".45"/></svg>Optional or site-dependent flow</li><li><svg width="34" height="10"><path d="M0 5h34" stroke="#475569" stroke-width="2"/></svg>Long-distance connection</li><li><b class="kast">*</b>Optional or site-dependent equipment</li></ul>` : `<ul class="key"><li><svg width="34" height="10"><path d="M0 5h34" stroke="#475569" stroke-width="2.5"/></svg>Primary flow</li><li><svg width="34" height="10"><path d="M0 5h34" stroke="#475569" stroke-width="2.5" stroke-dasharray="7 5"/></svg>Utility, return or optional flow</li><li><svg width="34" height="10"><path d="M0 5h34" stroke="#475569" stroke-width="2.5" stroke-dasharray="2 5"/></svg>Residue or emission</li>${is3d ? '' : '<li><span class="kchip">↗</span>Off-page connector to or from a distant station</li>'}<li><b class="kast">*</b>Optional or site-dependent</li><li><i class="kqc"></i>Quality sampling or record</li></ul>`))}
      ${sec('Controls', (is3d ? '<p>Select any machine, pipe or station. Drag to pan, right-drag or Ctrl-drag to rotate, scroll or pinch to zoom. Zoom in to see equipment names. Long-distance utility and waste lines appear for whatever you select. Use − and + on station labels to collapse or expand.</p><p class="muted small">3D models, sizes and site arrangement are illustrative and do not depict a specific mill.</p>' : '<p>Select any machine, flow or station. Drag to pan, scroll or pinch to zoom. Use − on a station to collapse it and + or double-click to expand it.</p>'))}
      ${sec('Status', `<p>${esc(REF.sections[9].blocks.at(-1).x)}</p><button class="btn" data-act="ref:">Open full reference</button>`)}`; return; }
    if (s.type === 'node') { const n = node[s.id], st = stn[n.st];
      d.innerHTML = head(`<button class="link" data-act="gost:${st.id}">${st.num} · ${esc(st.name)}</button>`, n.name, st.color)
        + (n.opt ? `<p class="flag">* Optional / site-dependent: ${esc(n.opt)}</p>` : '')
        + sec('Function', `<p>${esc(n.fn)}</p>`)
        + sec('Operating principle', `<p>${esc(n.pr)}</p>${n.kind === 'in' || n.kind === 'out' ? '' : '<p class="muted small">General engineering description, supplementary to the reference document.</p>'}`)
        + sec('Inputs · upstream', flist(T.inputs(n.id), 'in')) + sec('Outputs · downstream', flist(T.outputs(n.id), 'out'))
        + (n.notes ? sec('Configuration notes', ul(n.notes)) : '') + (n.qc ? sec('Quality & records', `<p>${esc(n.qc)}</p>`) : '')
        + twinBlock(n) + sec('Station evidence', srcs(st)); }
    else if (s.type === 'station') { const st = stn[s.id], col = state.collapsed.has(st.id);
      const inn = M.flows.filter(f => node[f.to].st === st.id && node[f.from].st !== st.id), out = M.flows.filter(f => node[f.from].st === st.id && node[f.to].st !== st.id);
      d.innerHTML = head(`Station ${st.num}`, st.name, st.color) + `<button class="btn" data-act="${col ? 'expand' : 'collapse'}:${st.id}" data-refresh>${col ? 'Expand' : 'Collapse'} station</button>`
        + sec('Function', `<p>${esc(st.summary)}</p>`) + sec('Notes', ul(st.notes))
        + sec('Equipment', `<div class="srcs">${M.nodes.filter(n => n.st === st.id).map(n => `<button class="tag" data-act="go:${n.id}">${esc(n.name)}${n.opt ? ' *' : ''}</button>`).join('')}</div>`)
        + sec('From other stations', inn.length ? flist(inn, 'in') : '<p class="muted">None.</p>') + sec('To other stations', out.length ? flist(out, 'out') : '<p class="muted">None.</p>') + sec('Evidence', srcs(st)); }
    else { const f = flow[s.id], t = M.flowTypes[f.type];
      d.innerHTML = head(`${sw(f.type)} ${esc(t.name)}`, f.label, t.color) + (f.opt ? `<p class="flag">* Optional / site-dependent: ${esc(f.opt)}</p>` : '')
        + sec('From', flist([f], 'in')) + sec('To', flist([f], 'out'))
        + (f.link ? '<p class="muted">Shown as an off-page connector to keep the map readable.</p>' : '')
        + (t.group === 'Utility' ? '<p class="muted">Utility arrows are conceptual rather than piping drawings.</p>' : '')
        + (f.type === 'recovery' ? '<p class="muted">Repeated internal recovery streams should not be counted as independent output gains.</p>' : ''); }
    d.scrollTop = 0; }
  document.addEventListener('click', e => { if (e.target.closest('[data-refresh]')) detail(); });
  T.on(e => { if (e.type === 'select-request' && node[e.nodeId]) select({ type: 'node', id: e.nodeId }, true);
    else if ((e.type === 'status' || e.type === 'sample') && state.sel && state.sel.type === 'node' && (!e.nodeId || e.nodeId === state.sel.id)) detail(); });

  // ---------- sidebar
  const groups = [...new Set(Object.values(M.flowTypes).map(t => t.group))];
  $('#legend').innerHTML = groups.map(g => `<div class="lg"><button class="link" data-grp="${g}" title="Toggle group">${g}</button>${Object.entries(M.flowTypes).filter(([, t]) => t.group === g).map(([id, t]) =>
    `<label class="check"><input type="checkbox" data-type="${id}" checked><svg width="26" height="10"><path d="M1 5h24" stroke="${t.color}" stroke-width="4" stroke-linecap="round" ${t.dot ? 'stroke-dasharray="1 6"' : t.dash ? 'stroke-dasharray="6 6"' : ''}/></svg>${esc(t.name)}</label>`).join('')}</div>`).join('');
  $('#stations').innerHTML = M.stations.map(s => `<div class="srow"><button class="sname" data-act="gost:${s.id}"><b style="background:${s.color}">${s.num}</b>${esc(s.name)}</button><button class="icon-btn sm" data-tog="${s.id}"></button></div>`).join('');
  function syncSide() { document.querySelectorAll('[data-type]').forEach(c => c.checked = state.on.has(c.dataset.type));
    document.querySelectorAll('[data-tog]').forEach(b => { const c = state.collapsed.has(b.dataset.tog); b.textContent = c ? '+' : '−'; b.setAttribute('aria-label', (c ? 'Expand ' : 'Collapse ') + stn[b.dataset.tog].name); }); }
  $('#side').addEventListener('change', e => { const t = e.target;
    if (t.dataset.type) t.checked ? state.on.add(t.dataset.type) : state.on.delete(t.dataset.type);
    if (t.id === 'opt') state.opt = t.checked; if (t.id === 'links') state.links = t.checked; render(); });
  $('#side').addEventListener('click', e => { const g = e.target.dataset.grp, t = e.target.dataset.tog;
    if (g) { const ids = Object.keys(M.flowTypes).filter(i => M.flowTypes[i].group === g), any = ids.some(i => state.on.has(i)); ids.forEach(i => any ? state.on.delete(i) : state.on.add(i)); render(); }
    if (t) { state.collapsed.has(t) ? state.collapsed.delete(t) : state.collapsed.add(t); render(); if (state.sel) detail(); } });
  $('#all-on').onclick = () => { state.on = new Set(Object.keys(M.flowTypes)); render(); };
  $('#all-off').onclick = () => { state.on.clear(); render(); };
  $('#exp-all').onclick = () => { state.collapsed.clear(); render(); detail(); fit(); };
  $('#col-all').onclick = () => { state.collapsed = new Set(M.stations.map(s => s.id)); if (state.sel && state.sel.type === 'node') state.sel = null; render(); detail(); fit(); };

  const setPlay = p => { state.playing = p; $('#play').textContent = p ? '❚❚' : '▶'; $('#play').setAttribute('aria-label', p ? 'Pause animation' : 'Play animation'); };
  setPlay(state.playing);
  $('#play').onclick = () => setPlay(!state.playing);
  $('#speed').oninput = e => { state.speed = +e.target.value; $('#speed-v').textContent = state.speed + '×'; };
  $('#zin').onclick = () => zoomAt(1.25); $('#zout').onclick = () => zoomAt(.8); $('#fit').onclick = () => fit();
  $('#menu').onclick = () => document.body.classList.toggle('menu');
  addEventListener('resize', () => { if (!$('#view-map').hidden && !state.sel) fit(true); });
  addEventListener('keydown', e => { if (/INPUT/.test(e.target.tagName) || $('#view-map').hidden) return;
    if (e.key === 'Escape') select(null); if ((e.key === 'v' || e.key === 'V') && !e.metaKey && !e.ctrlKey && !e.altKey) swap(is3d ? '2d' : '3d'); if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); setPlay(!state.playing); } });

  // ---------- search
  $('#q').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(), r = $('#results'); if (!q) { r.hidden = true; return; }
    const has = s => s.toLowerCase().includes(q);
    const res = [...M.stations.filter(s => has(s.name)).map(s => `<button data-act="gost:${s.id}"><b>${s.num} ${esc(s.name)}</b><span>Station</span></button>`),
      ...M.nodes.filter(n => has(n.name) || has(n.fn)).sort((a, b) => has(b.name) - has(a.name)).map(n => `<button data-act="go:${n.id}"><b>${esc(n.name)}</b><span>${esc(stn[n.st].name)}</span></button>`),
      ...M.flows.filter(f => has(f.label)).map(f => `<button data-act="goflow:${f.id}"><b>${sw(f.type)} ${esc(f.label)}</b><span>${esc(node[f.from].name)} → ${esc(node[f.to].name)}</span></button>`)].slice(0, 14);
    r.innerHTML = res.join('') || '<p class="muted">No matches</p>'; r.hidden = false; });
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('#results button'); if (b) b.click(); } if (e.key === 'Escape') $('#results').hidden = true; });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) $('#results').hidden = true; });
  $('#results').addEventListener('click', () => setView('map'), true);

  // ---------- reference
  const secs = [...REF.sections, ...(APP ? APP.sections : [])];
  const rich = b => { let h = esc(b.x); for (const l of b.links || []) if (l.x) h = h.replace(esc(l.x), `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.x)}</a>`); return h; };
  const body = bs => { let h = '', open = false; for (const b of bs) { if ((b.t === 'li') !== open) { h += open ? '</ul>' : '<ul>'; open = !open; }
      if (b.t === 'h') h += `<h3>${esc(b.x)}</h3>`; else if (b.t === 'fig') h += `<a href="${b.src}" target="_blank"><img loading="lazy" src="${b.src}" alt="Figure ${b.n} from the reference document"></a>`;
      else { const m = /^(S\d) —/.exec(b.x); h += `<${b.t}${m ? ` id="src-${m[1]}"` : ''}>${rich(b)}</${b.t}>`; } }
    return h + (open ? '</ul>' : ''); };
  $('#toc').innerHTML = secs.map((s, i) => `<a href="#sec-${i}">${esc(s.title)}</a>`).join('');
  $('#doc').innerHTML = `<h1>${esc(REF.title)}</h1><p class="muted">${esc(REF.subtitle)}</p>${body(REF.intro)}` + secs.map((s, i) => `<section id="sec-${i}"><h2>${esc(s.title)}</h2>${i >= REF.sections.length ? '<p class="flag">Internal planning context. Values here are illustrative and are not used in the process map.</p>' : ''}${body(s.blocks)}</section>`).join('');
  function setView(v) { $('#view-map').hidden = v !== 'map'; $('#view-ref').hidden = v !== 'ref'; document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-selected', b.dataset.view === v)); }
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => setView(b.dataset.view));
  function showRef(id) { setView('ref'); const t = id && $('#src-' + id); if (t) { t.scrollIntoView({ block: 'center' }); t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 2000); } else $('#view-ref').scrollTop = 0; }

  const linkPref = { '2d': true, '3d': false };
  function setMode(m) {
    if (m === '3d' && !v3) { try { v3 = window.MillView3D.create(M, stage, act); } catch (err) { console.warn('3D unavailable', err); m = '2d';
      const n = $('#notice'); n.textContent = '3D view could not start. Check that WebGL / hardware acceleration is enabled in your browser.'; n.hidden = false; setTimeout(() => n.hidden = true, 6000); } }
    is3d = m === '3d'; document.body.classList.toggle('is3d', is3d); if (v3) v3.show(is3d); $('#tip').hidden = true;
    state.links = $('#links').checked = linkPref[m];
    try { localStorage.setItem('millflow-mode', m); } catch (e) {}
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
    $('#links-l').textContent = is3d ? ' Always show long-distance lines' : ' Off-page connectors';
    render(); detail(); if (state.sel) select(state.sel, true); else fit(true); }
  const swap = m => { setView('map'); if ((m === '3d') !== is3d) setMode(m); };
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => swap(b.dataset.mode));
  $('#links').addEventListener('change', e => linkPref[is3d ? '3d' : '2d'] = e.target.checked);
  let saved; try { saved = localStorage.getItem('millflow-mode'); } catch (e) {}
  setMode(/^#view=[23]d$/.test(location.hash) ? location.hash.slice(6) : saved === '2d' ? '2d' : '3d'); requestAnimationFrame(frame);
  // Deep links: #node=press, #station=kernel, #view=overview, #view=ref
  const [hk, hv] = decodeURIComponent(location.hash.slice(1)).split('=');
  if (hk === 'node' && node[hv]) select({ type: 'node', id: hv }, true);
  if (hk === 'station' && stn[hv]) select({ type: 'station', id: hv }, true);
  if (hk === 'view' && hv === 'overview') $('#col-all').click();
  if (hk === 'view' && hv === 'ref') setView('ref');
})();
