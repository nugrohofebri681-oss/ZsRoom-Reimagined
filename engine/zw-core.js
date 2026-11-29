/* ZsRoom Reimagined · engine/zw-core.js
 * Namespace, flags, events, geometry (rects + polygons), feet-box collision
 * and A* pathfinding. No dependency on OG globals.
 */
(function(){
  'use strict';
  const params = new URLSearchParams(location.search);
  const ZW = window.ZW = window.ZW || {};
  ZW.version = '01A';
  ZW.flags = {
    dev: params.get('dev') === '1',
    debug: params.get('debug') === '1',
    lazy: params.get('lazy') !== '0'
  };
  ZW.flags.debugAllowed = ZW.flags.dev || ZW.flags.debug;

  /* ---------- tiny event bus ---------- */
  const handlers = {};
  ZW.on = (ev, fn) => ((handlers[ev] = handlers[ev] || []).push(fn), () => ZW.off(ev, fn));
  ZW.off = (ev, fn) => { handlers[ev] = (handlers[ev] || []).filter(f => f !== fn); };
  ZW.emit = (ev, data) => (handlers[ev] || []).slice().forEach(fn => { try { fn(data); } catch (e) { console.error('[ZW]', ev, e); } });

  /* ---------- geometry ----------
   * A shape is either a rect {x,y,w,h} or a polygon given as
   * {poly:[[x,y],[x,y],...]} (clockwise or counter-clockwise, not self-intersecting).
   * A bare array of points is accepted as a polygon too.
   */
  function normShape(s){
    if (!s) return null;
    if (s.kind) return s;
    if (Array.isArray(s)) s = {poly: s};
    if (s.poly) {
      const pts = s.poly.map(p => Array.isArray(p) ? {x: +p[0], y: +p[1]} : {x: +p.x, y: +p.y});
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
      return {kind: 'poly', pts, bbox: {x: x0, y: y0, w: x1 - x0, h: y1 - y0}, id: s.id, note: s.note};
    }
    const r = {x: +s.x, y: +s.y, w: +s.w, h: +s.h};
    return {kind: 'rect', ...r, bbox: r, id: s.id, note: s.note,
      pts: [{x: r.x, y: r.y}, {x: r.x + r.w, y: r.y}, {x: r.x + r.w, y: r.y + r.h}, {x: r.x, y: r.y + r.h}]};
  }
  function pointInPoly(x, y, pts){
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  }
  function pointInShape(x, y, s){
    s = normShape(s);
    if (s.kind === 'rect') return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
    const b = s.bbox; if (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h) return false;
    return pointInPoly(x, y, s.pts);
  }
  function segIntersect(p1, p2, p3, p4){
    const d = (p2.x - p1.x) * (p4.y - p3.y) - (p2.y - p1.y) * (p4.x - p3.x);
    if (d === 0) return false;
    const u = ((p3.x - p1.x) * (p4.y - p3.y) - (p3.y - p1.y) * (p4.x - p3.x)) / d;
    const v = ((p3.x - p1.x) * (p2.y - p1.y) - (p3.y - p1.y) * (p2.x - p1.x)) / d;
    return u > 0 && u < 1 && v > 0 && v < 1;
  }
  const boxPts = b => [{x: b.x, y: b.y}, {x: b.x + b.w, y: b.y}, {x: b.x + b.w, y: b.y + b.h}, {x: b.x, y: b.y + b.h}];
  function edgesCross(aPts, bPts){
    for (let i = 0; i < aPts.length; i++) {
      const a1 = aPts[i], a2 = aPts[(i + 1) % aPts.length];
      for (let j = 0; j < bPts.length; j++) if (segIntersect(a1, a2, bPts[j], bPts[(j + 1) % bPts.length])) return true;
    }
    return false;
  }
  /** Box overlaps shape (open intervals, identical to the OG rect test for rects). */
  function boxOverlaps(b, s){
    s = normShape(s);
    if (s.kind === 'rect') return b.x < s.x + s.w && b.x + b.w > s.x && b.y < s.y + s.h && b.y + b.h > s.y;
    const bb = s.bbox;
    if (!(b.x < bb.x + bb.w && b.x + b.w > bb.x && b.y < bb.y + bb.h && b.y + b.h > bb.y)) return false;
    const bp = boxPts(b);
    if (bp.some(p => pointInPoly(p.x, p.y, s.pts))) return true;
    if (s.pts.some(p => p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h)) return true;
    return edgesCross(bp, s.pts);
  }
  /** Box fully inside shape (closed for rects, identical to the OG bounds test). */
  function boxInside(b, s, strict){
    s = normShape(s);
    if (s.kind === 'rect') return strict
      ? b.x > s.x && b.x + b.w < s.x + s.w && b.y > s.y && b.y + b.h < s.y + s.h
      : b.x >= s.x && b.x + b.w <= s.x + s.w && b.y >= s.y && b.y + b.h <= s.y + s.h;
    const bp = boxPts(b);
    return bp.every(p => pointInPoly(p.x, p.y, s.pts)) && !edgesCross(bp, s.pts);
  }
  function distToShape(x, y, s){
    s = normShape(s);
    if (pointInShape(x, y, s)) return 0;
    let best = Infinity;
    for (let i = 0; i < s.pts.length; i++) {
      const a = s.pts[i], b = s.pts[(i + 1) % s.pts.length];
      const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / L));
      best = Math.min(best, Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy)));
    }
    return best;
  }
  function shapeCenter(s){ s = normShape(s); return {x: s.bbox.x + s.bbox.w / 2, y: s.bbox.y + s.bbox.h / 2}; }

  /* ---------- collision model ----------
   * collision = {feet:{ox,oy,w,h}, walkable:[shape], passages:[shape], blockers:[shape]}
   * blocked(x,y): the feet box at anchor (x,y)
   *   1. must be fully inside at least one walkable shape, else blocked;
   *   2. if strictly inside a passage it is free (blockers ignored);
   *   3. blocked if it overlaps any blocker.
   * This reproduces the OG room/Mixue rules exactly (see qa/batch-01a).
   */
  function compileCollision(c){
    const feet = Object.assign({ox: -17, oy: -19, w: 34, h: 22}, c && c.feet);
    const walkable = ((c && c.walkable) || []).map(normShape);
    const passages = ((c && c.passages) || []).map(normShape);
    const blockers = ((c && c.blockers) || []).map(normShape);
    const extra = [];   // dynamic blockers (NPCs) as functions (x,y)=>bool
    function blocked(x, y){
      const b = {x: x + feet.ox, y: y + feet.oy, w: feet.w, h: feet.h};
      if (walkable.length && !walkable.some(s => boxInside(b, s))) return true;
      if (passages.some(s => boxInside(b, s, true))) return false;
      if (blockers.some(s => boxOverlaps(b, s))) return true;
      return extra.some(f => f(x, y));
    }
    return {feet, walkable, passages, blockers, extra, blocked};
  }

  /* ---------- A* on a grid with line-of-sight smoothing ---------- */
  function findPath(sx, sy, tx, ty, blocked, opts){
    const size = (opts && opts.cell) || 16, cap = (opts && opts.cap) || 60000;
    const key = (i, j) => i * 100003 + j;
    const si = Math.round(sx / size), sj = Math.round(sy / size), ti = Math.round(tx / size), tj = Math.round(ty / size);
    const open = [], g = new Map(), from = new Map(), closed = new Set();
    const h = (i, j) => Math.hypot(i - ti, j - tj);
    const push = n => { open.push(n); let k = open.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (open[p].f <= open[k].f) break; [open[p], open[k]] = [open[k], open[p]]; k = p; } };
    const pop = () => { const top = open[0], last = open.pop(); if (open.length) { open[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < open.length && open[l].f < open[m].f) m = l; if (r < open.length && open[r].f < open[m].f) m = r; if (m === k) break; [open[m], open[k]] = [open[k], open[m]]; k = m; } } return top; };
    g.set(key(si, sj), 0); push({i: si, j: sj, f: h(si, sj)});
    let best = {i: si, j: sj}, bestH = h(si, sj), n = 0;
    const dirs = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
    while (open.length && n++ < cap) {
      const c = pop(), ck = key(c.i, c.j);
      if (closed.has(ck)) continue; closed.add(ck);
      const hc = h(c.i, c.j); if (hc < bestH) { bestH = hc; best = c; }
      if (c.i === ti && c.j === tj) { best = c; break; }
      for (const [di, dj, cost] of dirs) {
        const ni = c.i + di, nj = c.j + dj, nk = key(ni, nj);
        if (closed.has(nk) || blocked(ni * size, nj * size)) continue;
        if (di && dj && (blocked((c.i + di) * size, c.j * size) || blocked(c.i * size, (c.j + dj) * size))) continue;
        const ng = g.get(ck) + cost;
        if (ng < (g.has(nk) ? g.get(nk) : Infinity)) { g.set(nk, ng); from.set(nk, ck); push({i: ni, j: nj, f: ng + h(ni, nj)}); }
      }
    }
    const pts = [];
    for (let k = key(best.i, best.j); k !== undefined && k !== key(si, sj); k = from.get(k)) {
      const i = Math.floor(k / 100003), j = k - i * 100003; pts.unshift({x: i * size, y: j * size});
    }
    if (best.i === ti && best.j === tj && !blocked(tx, ty) && pts.length) pts[pts.length - 1] = {x: tx, y: ty};
    return smoothPath({x: sx, y: sy}, pts, blocked);
  }
  function clearLine(a, b, blocked){
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6);
    for (let s = 1; s <= steps; s++) { const t = s / steps; if (blocked(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false; }
    return true;
  }
  function smoothPath(start, pts, blocked){
    if (pts.length < 2) return pts;
    const out = []; let anchor = start, i = 0;
    while (i < pts.length) {
      let j = pts.length - 1;
      while (j > i && !clearLine(anchor, pts[j], blocked)) j--;
      out.push(pts[j]); anchor = pts[j]; i = j + 1;
    }
    return out;
  }

  ZW.geom = {normShape, pointInShape, pointInPoly, boxOverlaps, boxInside, distToShape, shapeCenter, compileCollision, findPath, clearLine};
  ZW.dirFrom = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');

  /* ---------- small UI helpers (toast + loading pill) ---------- */
  function el(){
    let t = document.getElementById('zwToast');
    if (!t) { t = document.createElement('div'); t.id = 'zwToast'; t.setAttribute('role', 'status'); (document.getElementById('shell') || document.body).append(t); }
    return t;
  }
  let toastTimer = 0;
  ZW.toast = (text, ms = 2600) => { const t = el(); t.textContent = text; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), ms); };
  ZW.loading = (on, text) => {
    let l = document.getElementById('zwLoading');
    if (!l) { l = document.createElement('div'); l.id = 'zwLoading'; l.setAttribute('role', 'status'); (document.getElementById('shell') || document.body).append(l); }
    l.textContent = text || 'Menyiapkan perjalanan…'; l.classList.toggle('on', !!on);
  };
})();
