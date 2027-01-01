/*
 * Read-only integration surface for the Astera digital twin platform.
 * No adapter is connected by default, so no values are displayed.
 *
 * MillTwin.connect({ name, subscribe(push) { ...; return unsubscribe } })
 * push([{ nodeId, tag, value, unit, ts, quality }])
 * There is deliberately no write/setpoint path.
 */
(function () {
  const M = window.MILL_MODEL;
  const nodes = new Map(M.nodes.map(n => [n.id, n]));
  const latest = new Map();
  const listeners = new Set();
  let source = null, stop = null;
  const emit = (e) => listeners.forEach(fn => fn(e));

  function push(samples) {
    for (const s of [].concat(samples)) {
      if (!s || !nodes.has(s.nodeId) || !s.tag) continue;
      if (!latest.has(s.nodeId)) latest.set(s.nodeId, new Map());
      latest.get(s.nodeId).set(s.tag, Object.freeze({ ...s }));
      emit({ type: 'sample', nodeId: s.nodeId });
    }
  }
  function disconnect() {
    if (stop) stop();
    stop = null; source = null; latest.clear();
    emit({ type: 'status' });
  }
  window.MillTwin = Object.freeze({
    model: M,
    getNode: id => nodes.get(id),
    inputs: id => M.flows.filter(f => f.to === id),
    outputs: id => M.flows.filter(f => f.from === id),
    connect(adapter) { disconnect(); source = adapter.name || 'adapter'; stop = adapter.subscribe(push) || null; emit({ type: 'status' }); },
    disconnect,
    status: () => ({ connected: !!source, source }),
    readings: id => [...(latest.get(id) || new Map()).values()],
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    _emit: emit,
    select: id => emit({ type: 'select-request', nodeId: id }),
  });
})();
