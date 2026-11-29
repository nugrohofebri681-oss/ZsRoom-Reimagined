/* ZsRoom Reimagined · engine/zw-world.js
 * World-map runtime + the bridge into the OG engine.
 *
 * The OG game keeps running exactly as before. This file installs ONE outer
 * layer over the OG function chain (render/update/blocked/nearest/interact/
 * dsSwitch/chooseTravel/runMotorTransition):
 *   - on OG maps it calls straight through (plus data-driven collision for
 *     maps whose descriptor says collision.mode = "data", and the debug view);
 *   - on world maps it runs the engine: camera, polygon collision, y-sorted
 *     actors, foreground masks, hotspots, responsive viewport.
 */
(function(){
  'use strict';
  const ZW = window.ZW;
  const G = ZW.geom;
  const cam = new ZW.Camera();
  const S = {
    active: null, route: [], pending: null, dialogThen: null, fg: [], npcs: [],
    view: {w: 1536, h: 1024, scale: 1}, dirty: true, tapFx: null, lastFrame: 0, fps: 60,
    vel: {x: 0, y: 0}
  };
  // The OG Sabang state is a global named `S`, shadowed here by the engine state.
  let ogS = null; const S_OG = () => ogS || (ogS = (0, eval)('typeof S==="object"?S:{}'));
  const isMobile = () => matchMedia('(pointer:coarse)').matches || innerWidth <= 760;
  const VIEW_H = 1024;

  /* ---------- OG chain captured once, at install time ---------- */
  const OG = {render, update, blocked, nearest, interact, dsSwitch, chooseTravel, runMotorTransition, openTravelMenu};

  /* ---------- responsive viewport (world maps only) ----------
   * The logical viewport keeps a height of 1024 units and takes its width from
   * the canvas element's real aspect ratio, so phones are filled edge to edge
   * instead of letterboxed. OG maps keep their fixed 1536×1024 canvas.
   */
  function configureCanvas(){
    const r = C.getBoundingClientRect();
    const aspect = r.width > 0 && r.height > 0 ? r.width / r.height : 1.5;
    const vw = Math.round(Math.max(560, Math.min(2600, VIEW_H * aspect)));
    const scale = Math.min(2, Math.max(1, (r.height || VIEW_H) * (devicePixelRatio || 1) / VIEW_H));
    const pw = Math.round(vw * scale), ph = Math.round(VIEW_H * scale);
    if (C.width !== pw || C.height !== ph) { C.width = pw; C.height = ph; }
    S.view = {w: vw, h: VIEW_H, scale: C.width / vw};
    cam.viewW = vw; cam.viewH = VIEW_H;
    try { zilaRenderScale = S.view.scale; zilaRenderSizeDirty = false; } catch {}
    S.dirty = false;
  }
  addEventListener('resize', () => { S.dirty = true; });

  /* ---------- foreground masks ---------- */
  function shapePath(ctx, s, ox = 0, oy = 0){
    s = G.normShape(s);
    ctx.moveTo(s.pts[0].x - ox, s.pts[0].y - oy);
    for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i].x - ox, s.pts[i].y - oy);
    ctx.closePath();
  }
  function prepareForeground(d){
    S.fg = (d.foreground || []).map(f => {
      if (f.mode === 'plate-cut') {
        const shapes = f.shapes.map(G.normShape);
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        shapes.forEach(s => { x0 = Math.min(x0, s.bbox.x); y0 = Math.min(y0, s.bbox.y); x1 = Math.max(x1, s.bbox.x + s.bbox.w); y1 = Math.max(y1, s.bbox.y + s.bbox.h); });
        const cv = document.createElement('canvas'); cv.width = Math.ceil(x1 - x0); cv.height = Math.ceil(y1 - y0);
        const c2 = cv.getContext('2d');
        c2.beginPath(); shapes.forEach(s => shapePath(c2, s, x0, y0)); c2.clip();
        for (const ch of d.plate.chunks) { const im = ZW.assets.get(ch.src); if (im && im.naturalWidth) c2.drawImage(im, ch.x - x0, ch.y - y0, ch.w, ch.h); }
        return {f, canvas: cv, x: x0, y: y0, baseline: f.baseline, shapes};
      }
      return {f, image: ZW.assets.get(f.src), x: f.x, y: f.y, w: f.w, h: f.h, baseline: f.baseline};
    });
  }

  /* ---------- collision ---------- */
  function npcBox(n){ const s = n.solid || {w: 50, h: 34}; return {x: n.x - s.w / 2, y: n.y - s.h + 8, w: s.w, h: s.h}; }
  function worldBlocked(x, y){
    const d = S.active; if (!d) return true;
    if (d.compiled.blocked(x, y)) return true;
    const f = d.compiled.feet, b = {x: x + f.ox, y: y + f.oy, w: f.w, h: f.h};
    return S.npcs.some(n => n.solid && G.boxOverlaps(b, npcBox(n)));
  }

  /* ---------- enter / exit ---------- */
  function resolveSpawn(d, key){
    const pos = key === 'resume' && ZW.save.data.positions[d.id];
    return pos || d.spawns[key] || d.spawns.default;
  }
  function closeOgUi(){
    try { dsClose(); } catch {} try { closeMixueMenu(); } catch {}
    dialog = null; di = 0; window._toMixue = false;
    try { mixueAfterDialog = null; } catch {}
    for (const id of ['mapBadge', 'dsPanel', 'mixueCarry']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  }
  function syncOgHuds(){ for (const f of ['jSync', 'sSync', 'bSync', 'syncMixueHud']) { try { typeof window[f] === 'function' && window[f](); } catch {} } }

  function enterNow(d, spawnKey){
    prepareForeground(d);
    closeOgUi();
    currentMap = d.id;
    const s = resolveSpawn(d, spawnKey);
    P.x = s.x; P.y = s.y; P.dir = s.dir || 'down'; P.pose = 'stand'; P.moving = false;
    S.npcs = (d.characters || []).map(c => Object.assign({}, c));
    S.overlays = (d.overlays || []).map(o => Object.assign({}, o, {state: o.state || Object.keys(o.states || {})[0]}));
    S.route = []; S.pending = null; S.dialogThen = null;
    S.active = d;
    cam.configure(d.camera, isMobile());
    const savedZoom = ZW.save.data.settings.zoom[d.id];
    if (savedZoom) cam.targetZoom = cam.zoom = savedZoom;
    if (!cam.bounds) cam.bounds = {x: 0, y: 0, w: d.size.w, h: d.size.h};
    S.dirty = true; configureCanvas();
    cam.snap(P.x, P.y - d.character.height * 0.4);
    document.body.classList.add('zwWorld');
    syncOgHuds();
    ZW.save.data.world = {map: d.id, x: P.x, y: P.y, dir: P.dir};
    ZW.emit('world:enter', d);
  }
  /** Enter a world map. Synchronous when its assets are already loaded. */
  function enter(id, spawnKey){
    const d = ZW.maps.get(id);
    if (!d || d.kind !== 'world') return Promise.resolve(false);
    if (ZW.assets.isReady(id)) { enterNow(d, spawnKey); return Promise.resolve(true); }
    ZW.loading(true, 'Memuat ' + d.name + '…');
    return ZW.assets.loadMap(d).then(() => { ZW.loading(false); enterNow(d, spawnKey); return true; });
  }
  function onExit(){
    const d = S.active; if (!d) return;
    if (S.lastPos) ZW.save.data.positions[d.id] = S.lastPos;
    ZW.save.data.settings.zoom[d.id] = cam.targetZoom;
    S.active = null; S.route = []; S.pending = null; S.fg = []; S.npcs = [];
    document.body.classList.remove('zwWorld');
    try { zilaRenderSizeDirty = true; } catch {}
    ZW.save.persist('world-exit');
    ZW.emit('world:exit', d);
  }

  /* ---------- dialog (engine-drawn, responsive) ---------- */
  function say(lines, then){ dialog = lines.slice(); di = 0; S.dialogThen = then || null; S.route = []; S.pending = null; }
  function advanceDialog(){
    di++;
    if (di >= dialog.length) {
      dialog = null; di = 0;
      window._standAfterMakeup = false; window._makeupDialogue = false; window._sleepDialogue = false; window._showCallAfterDialogue = false;
      const t = S.dialogThen; S.dialogThen = null; t && t();
    }
  }

  /* ---------- hotspots ---------- */
  function hotspotVisible(h){ return !(h.data && h.data.once && ZW.save.flag(S.active.id + ':' + h.id)); }
  function nearestHotspot(){
    const d = S.active; if (!d) return null;
    let best = null, bestScore = Infinity;
    const fx = P.x, fy = P.y - 10;
    const face = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]}[P.dir] || [0, 0];
    for (const h of d.hotspots) {
      if (!h.shapeN || !hotspotVisible(h)) continue;
      const dist = G.distToShape(fx, fy, h.shapeN);
      if (dist > h.reach) continue;
      const c = G.shapeCenter(h.shapeN), vx = c.x - fx, vy = c.y - fy, L = Math.hypot(vx, vy) || 1;
      const score = dist - 18 * ((vx * face[0] + vy * face[1]) / L);
      if (score < bestScore) { bestScore = score; best = h; }
    }
    return best;
  }
  const ctxFor = d => ({map: d, say, travel: (to, spawn) => travelTo(to, spawn), player: P});
  function runHotspot(h){
    if (h.stand && h.stand.dir && Math.hypot(P.x - h.stand.x, P.y - h.stand.y) < 40) P.dir = h.stand.dir;
    S.route = []; S.pending = null; P.moving = false;
    ZW.interactions.run(h, ctxFor(S.active));
  }
  function travelTo(to, spawn){
    if (ZW.maps.isWorld(to)) {
      runMotorTransition({text: 'Pindah tempat…', tiny: (S.active ? S.active.name : '') + ' → ' + ZW.maps.get(to).name, onDone: () => enter(to, spawn)});
    } else runMotorTransition({text: 'Pulang dulu…', tiny: '→ ' + to, onDone: () => dsSwitch(to)});
  }

  /* ---------- busy state shared with OG overlays ---------- */
  function ogOverlayBusy(){
    // Same conditions as OG vBusy(), minus `dialog` (the engine owns dialog on world maps).
    try { if (V.busy || J.active || S_OG().active || J.photoOpen || S_OG().photoOpen || together.modal || together.hug || together.sitting || mixueEating || mixueSelfieBusy) return true; } catch {}
    const ds = document.getElementById('dsModal'); if (ds && ds.style.display === 'flex') return true;
    if (['zilaLaptop', 'makeupScene', 'sleepMenu', 'mixueMenu', 'mixueOtw'].some(id => document.getElementById(id)?.classList.contains('on'))) return true;
    const lb = document.getElementById('lBubble'); if (lb && !lb.hidden) return true;
    return false;
  }
  function frozen(){ return travelMenuOpen || travelBusy || !!dialog || ogOverlayBusy() || (ZW.hud && ZW.hud.modalOpen()); }

  /* ---------- update ---------- */
  function worldUpdate(dt){
    const d = S.active;
    S.lastPos = {x: P.x, y: P.y, dir: P.dir};
    const old = {x: P.x, y: P.y};
    if (!frozen()) {
      let dx = 0, dy = 0;
      if (keys.ArrowLeft || keys.KeyA) dx--;
      if (keys.ArrowRight || keys.KeyD) dx++;
      if (keys.ArrowUp || keys.KeyW) dy--;
      if (keys.ArrowDown || keys.KeyS) dy++;
      const run = keys.ShiftLeft || keys.ShiftRight;
      const speed = (d.character.speed || 165) * (run ? 1.55 : 1);
      if (dx || dy) {
        S.route = []; S.pending = null;
        if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
        P.dir = dy < 0 && !dx ? 'up' : dy > 0 && !dx ? 'down' : dx < 0 ? 'left' : dx > 0 ? 'right' : P.dir;
        const nx = P.x + dx * speed * dt; if (!worldBlocked(nx, P.y)) P.x = nx;
        const ny = P.y + dy * speed * dt; if (!worldBlocked(P.x, ny)) P.y = ny;
      } else if (S.route.length) {
        let step = speed * dt;
        while (step > 0 && S.route.length) {
          const n = S.route[0], dist = Math.hypot(n.x - P.x, n.y - P.y);
          if (dist <= step) { P.x = n.x; P.y = n.y; S.route.shift(); step -= dist; }
          else { P.dir = ZW.dirFrom(n.x - P.x, n.y - P.y); P.x += (n.x - P.x) / dist * step; P.y += (n.y - P.y) / dist * step; step = 0; }
        }
        if (!S.route.length && S.pending) { const h = S.pending; S.pending = null; if (h.stand && h.stand.dir) P.dir = h.stand.dir; runHotspot(h); }
      }
    }
    P.moving = Math.hypot(P.x - old.x, P.y - old.y) > 0.01;
    if (P.moving) P.frame += dt * 8;
    try { Motion.advance(P, old); } catch {}
    const k = 1 - Math.exp(-10 * dt);
    S.vel.x += ((P.x - old.x) / Math.max(dt, 1e-3) - S.vel.x) * k;
    S.vel.y += ((P.y - old.y) / Math.max(dt, 1e-3) - S.vel.y) * k;
    cam.follow(P.x, P.y - d.character.height * 0.4, dt, S.vel.x, S.vel.y);
    if (!frozen()) ZW.save.data.clock.minutes += dt;   // 1 real second = 1 game minute
    if (ZW.save.data.clock.minutes >= 24 * 60) { ZW.save.data.clock.minutes -= 24 * 60; ZW.save.data.clock.day++; }
  }

  /* ---------- render ---------- */
  function worldRender(){
    const d = S.active;
    if (S.dirty || (typeof zilaRenderSizeDirty !== 'undefined' && zilaRenderSizeDirty)) configureCanvas();
    const now = performance.now(); if (S.lastFrame) S.fps += ((1000 / Math.max(1, now - S.lastFrame)) - S.fps) * 0.05; S.lastFrame = now;
    const {w: VW, h: VH, scale} = S.view;
    X.setTransform(scale, 0, 0, scale, 0, 0);
    X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high';
    X.fillStyle = (d.plate && d.plate.background) || '#08060d'; X.fillRect(0, 0, VW, VH);
    const z = cam.zoom, px = scale * z;
    const cx = Math.round(cam.x * px) / px, cy = Math.round(cam.y * px) / px;
    const vis = {x: cx, y: cy, w: VW / z, h: VH / z};
    X.save(); X.scale(z, z); X.translate(-cx, -cy);
    for (const ch of d.plate.chunks) {
      const im = ZW.assets.get(ch.src); if (!im || !im.naturalWidth) continue;
      const ix0 = Math.max(vis.x, ch.x), iy0 = Math.max(vis.y, ch.y), ix1 = Math.min(vis.x + vis.w, ch.x + ch.w), iy1 = Math.min(vis.y + vis.h, ch.y + ch.h);
      if (ix1 <= ix0 || iy1 <= iy0) continue;
      const sx = im.naturalWidth / ch.w, sy = im.naturalHeight / ch.h;
      X.drawImage(im, (ix0 - ch.x) * sx, (iy0 - ch.y) * sy, (ix1 - ix0) * sx, (iy1 - iy0) * sy, ix0, iy0, ix1 - ix0, iy1 - iy0);
    }
    const draws = [{y: P.y, draw: () => drawPlayer()}];
    for (const n of S.npcs) draws.push({y: n.y, draw: () => drawNpc(n)});
    for (const o of S.overlays || []) { const st = o.states && o.states[o.state]; const im = st && st.src && ZW.assets.get(st.src); if (im && im.naturalWidth) draws.push({y: o.baseline, draw: () => X.drawImage(im, st.x, st.y, st.w || im.naturalWidth, st.h || im.naturalHeight)}); }
    for (const f of S.fg) draws.push({y: f.baseline, draw: () => f.canvas ? X.drawImage(f.canvas, f.x, f.y) : (f.image && f.image.naturalWidth && X.drawImage(f.image, f.x, f.y, f.w || f.image.naturalWidth, f.h || f.image.naturalHeight))});
    draws.sort((a, b) => a.y - b.y).forEach(o => o.draw());
    if (S.tapFx && now - S.tapFx.t < 500) { const t = (now - S.tapFx.t) / 500; X.save(); X.globalAlpha = 1 - t; X.strokeStyle = '#ffd7e6'; X.lineWidth = 3 / z; X.beginPath(); X.ellipse(S.tapFx.x, S.tapFx.y, 10 + 18 * t, 4 + 7 * t, 0, 0, Math.PI * 2); X.stroke(); X.restore(); }
    if (ZW.debug && ZW.debug.on) ZW.debug.drawWorld(X, d, {cam, z, P, npcs: S.npcs, fg: S.fg, npcBox});
    X.restore();
    drawPromptScreen();
    drawDialogScreen();
    if (ZW.debug && ZW.debug.on) ZW.debug.drawWorldScreen(X, d, {cam, view: S.view, fps: S.fps, P});
  }
  function drawNpc(n){
    const im = ZW.assets.get(n.sheet); if (!im || !im.naturalWidth) return;
    const [sx, sy, sw, sh] = n.rect, h = n.height || 95, w = sw / sh * h;
    X.save(); X.globalAlpha = .2; X.fillStyle = '#1b1219'; X.beginPath(); X.ellipse(n.x, n.y, 20, 5, 0, 0, Math.PI * 2); X.fill(); X.globalAlpha = 1;
    X.drawImage(im, sx, sy, sw, sh, Math.round(n.x - w / 2), Math.round(n.y - h + 7), w, h); X.restore();
  }
  function roundRect(x, y, w, h, r){ X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
  const TYPE_LABEL = {wardrobe: 'Lemari', computer: 'Laptop', makeup: 'Meja rias', bed: 'Kasur', seat: 'Duduk', door: 'Pintu', npc: 'Ngobrol', cooking: 'Jajan', pickup: 'Ambil', minigame: 'Main', mirror: 'Cermin', inspect: 'Lihat'};
  function drawPromptScreen(){
    if (frozen()) return;
    const h = nearestHotspot(); if (!h) return;
    const b = h.shapeN.bbox, p = cam.worldToScreen(b.x + b.w / 2, b.y);
    const label = (h.data && h.data.name) || TYPE_LABEL[h.type] || h.id;
    X.save(); X.font = 'bold 20px monospace'; X.textAlign = 'center';
    const w = X.measureText(label).width + 56, x = Math.max(8, Math.min(S.view.w - w - 8, p.x - w / 2)), y = Math.max(8, p.y - 52);
    X.fillStyle = '#18101fe6'; roundRect(x, y, w, 36, 6); X.fill(); X.strokeStyle = '#d79ab3'; X.lineWidth = 2; X.stroke();
    X.fillStyle = '#d79ab3'; roundRect(x + 6, y + 6, 24, 24, 4); X.fill();
    X.fillStyle = '#18101f'; X.fillText(isMobile() ? 'A' : 'E', x + 18, y + 25);
    X.fillStyle = '#fff'; X.textAlign = 'left'; X.fillText(label, x + 38, y + 25);
    X.restore();
  }
  function wrap(text, maxW){
    const out = []; let line = '';
    for (const word of String(text).split(' ')) { const t = line ? line + ' ' + word : word; if (X.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t; }
    if (line) out.push(line); return out;
  }
  function drawDialogScreen(){
    if (!dialog) { document.body.classList.remove('zwDialog'); return; }
    const VW = S.view.w, VH = S.view.h, w = Math.min(VW - 48, 880), x = (VW - w) / 2;
    X.save(); X.font = '26px monospace';
    const ls = wrap(dialog[di] || '', w - 70).slice(0, 3), h = 70 + ls.length * 34;
    // Touch layouts keep the bottom of the screen for the joystick and A/RUN, so the box sits at the top.
    const y = isMobile() ? 24 : VH - h - 40;
    document.body.classList.add('zwDialog');
    X.fillStyle = '#120e18ee'; X.fillRect(x, y, w, h); X.fillStyle = '#6b465f'; X.fillRect(x + 4, y + 4, w - 8, h - 8); X.fillStyle = '#211624'; X.fillRect(x + 9, y + 9, w - 18, h - 18);
    X.fillStyle = '#fff'; X.textAlign = 'left'; ls.forEach((l, i) => X.fillText(l, x + 34, y + 50 + i * 34));
    X.font = '16px monospace'; X.fillStyle = '#c9adbe'; X.textAlign = 'right'; X.fillText((isMobile() ? 'A / ketuk' : 'E / klik') + '  ' + (di + 1) + '/' + dialog.length, x + w - 24, y + h - 20);
    X.restore();
  }

  /* ---------- input ---------- */
  function worldInteract(){
    if (travelMenuOpen || travelBusy || ogOverlayBusy() || (ZW.hud && ZW.hud.modalOpen())) return;
    if (dialog) { advanceDialog(); return; }
    const h = nearestHotspot(); if (h) runHotspot(h);
  }
  function screenPoint(e){
    const r = C.getBoundingClientRect();
    return {x: (e.clientX - r.left) / r.width * S.view.w, y: (e.clientY - r.top) / r.height * S.view.h};
  }
  document.addEventListener('pointerdown', e => {
    if (!S.active || e.target !== C) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.button && e.button !== 0) return;
    if (travelMenuOpen || travelBusy || ogOverlayBusy() || (ZW.hud && ZW.hud.modalOpen())) return;
    if (dialog) { advanceDialog(); return; }
    const sp = screenPoint(e), wp = cam.screenToWorld(sp.x, sp.y);
    const hit = S.active.hotspots.find(h => h.shapeN && hotspotVisible(h) && (G.pointInShape(wp.x, wp.y, h.shapeN) || G.distToShape(wp.x, wp.y, h.shapeN) < 14));
    let target = wp;
    if (hit) {
      target = hit.stand || G.shapeCenter(hit.shapeN);
      if (!hit.stand || Math.hypot(P.x - target.x, P.y - target.y) < 6) {
        if (G.distToShape(P.x, P.y - 10, hit.shapeN) <= hit.reach) { runHotspot(hit); return; }
      }
    }
    S.tapFx = {x: target.x, y: target.y, t: performance.now()};
    S.route = G.findPath(P.x, P.y, target.x, target.y, worldBlocked, {cell: 16});
    S.pending = hit && S.route.length ? hit : null;
    if (hit && !S.route.length && G.distToShape(P.x, P.y - 10, hit.shapeN) <= hit.reach) runHotspot(hit);
  }, true);
  addEventListener('keydown', e => {
    if (!S.active || !ZW.flags.debugAllowed) return;
    if (e.code === 'Equal' || e.code === 'NumpadAdd') cam.setZoom(cam.targetZoom * 1.15);
    else if (e.code === 'Minus' || e.code === 'NumpadSubtract') cam.setZoom(cam.targetZoom / 1.15);
    else if (e.code === 'Digit0') cam.configure(S.active.camera, isMobile());
  });
  C.addEventListener('wheel', e => {
    if (!S.active || !ZW.flags.debugAllowed) return;
    e.preventDefault(); cam.setZoom(cam.targetZoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
  }, {passive: false});

  /* ---------- the outer layer over the OG chain ---------- */
  const dataCollision = new URLSearchParams(location.search).get('collision') !== 'legacy';
  render = function(){
    if (S.active && currentMap === S.active.id) return worldRender();
    OG.render();
    if (ZW.debug && ZW.debug.on) ZW.debug.drawLegacy(X, ZW.maps.get(currentMap));
  };
  update = function(dt){
    if (S.active && currentMap !== S.active.id) onExit();
    if (S.active) return worldUpdate(dt);
    OG.update(dt);
  };
  blocked = function(x, y){
    if (S.active && currentMap === S.active.id) return worldBlocked(x, y);
    const d = ZW.maps.get(currentMap);
    if (dataCollision && d && d.kind === 'legacy' && d.compiled) return d.compiled.blocked(x, y);
    return OG.blocked(x, y);
  };
  nearest = function(){
    if (S.active && currentMap === S.active.id) { const h = nearestHotspot(); return h ? Object.assign({id: h.id}, h.shapeN.bbox) : null; }
    return OG.nearest();
  };
  interact = function(){
    if (S.active && currentMap === S.active.id) return worldInteract();
    OG.interact();
  };
  dsSwitch = function(where){
    if (ZW.maps.isWorld(where)) { enter(where, 'default'); return; }
    ZW.assets.prefetch(where);
    OG.dsSwitch(where);
  };
  /* Lazy loading: the destination's art is released when it is chosen, and
   * the motor transition waits for it before swapping maps. */
  let pendingDest = null;
  const waitFor = id => {
    const d = ZW.maps.get(id);
    const p = d && d.kind === 'world' ? ZW.assets.loadMap(d) : ZW.assets.releaseLegacy(id);
    return Promise.race([p, new Promise(r => setTimeout(r, 20000))]);
  };
  chooseTravel = function(dest){
    if (travelMenuOpen && !travelBusy && dest !== currentMap) {
      pendingDest = dest;
      ZW.assets.prefetch(dest);
      const d = ZW.maps.get(dest);
      if (!ZW.assets.isReady(dest) || (d && d.kind === 'legacy' && ZW.assets.gate && ZW.assets.gate.GROUPS[dest])) {
        let settled = false;
        const t = setTimeout(() => { if (!settled) ZW.loading(true, 'Menyiapkan ' + ((travelDestinations[dest] || {}).name || dest) + '…'); }, 250);
        waitFor(dest).then(() => { settled = true; clearTimeout(t); ZW.loading(false); });
      }
    }
    OG.chooseTravel(dest);
    pendingDest = null;
  };
  runMotorTransition = function(opts){
    const dest = pendingDest;
    if (!dest) return OG.runMotorTransition(opts);
    const ready = waitFor(dest);
    return OG.runMotorTransition(Object.assign({}, opts, {onDone: () => { ready.then(() => opts.onDone()); }}));
  };
  openTravelMenu = function(){
    OG.openTravelMenu();
    document.querySelectorAll('#travelOverlay .travelChoice, .travelChoice').forEach(b => {
      const m = /chooseTravel\('([^']+)'\)/.exec(b.getAttribute('onclick') || ''); if (!m) return;
      const go = () => ZW.assets.prefetch(m[1]);
      b.addEventListener('pointerenter', go, {once: true}); b.addEventListener('focus', go, {once: true}); b.addEventListener('touchstart', go, {once: true, passive: true});
    });
  };
  /* The OG laptop "close" snaps Zila back to the room desk; keep her where she is on world maps. */
  if (typeof closeLaptop === 'function') {
    const ogClose = closeLaptop;
    closeLaptop = function(){ const keep = S.active ? {x: P.x, y: P.y, dir: P.dir} : null; ogClose(); if (keep) Object.assign(P, keep, {pose: 'stand'}); };
  }

  /* ---------- register world maps as travel destinations ---------- */
  ZW.on('registry:ready', () => {
    for (const d of ZW.maps.all()) {
      if (d.kind !== 'world' || !d.travel) continue;
      if (d.devOnly && !ZW.flags.dev) continue;
      travelDestinations[d.id] = {name: d.travel.name || d.name, icon: d.travel.icon || '•', desc: d.travel.desc || '', message: d.travel.message || d.name};
    }
  });

  ZW.world = {
    enter, cam, state: S, get active(){ return S.active; },
    blocked: worldBlocked, nearestHotspot, say, configureCanvas, frozen,
    setOverlayState(id, state){ const o = (S.overlays || []).find(o => o.id === id); if (o && o.states && o.states[state]) { o.state = state; return true; } return false; },
    toWorld: (clientX, clientY) => { const sp = screenPoint({clientX, clientY}); return cam.screenToWorld(sp.x, sp.y); }
  };
})();
