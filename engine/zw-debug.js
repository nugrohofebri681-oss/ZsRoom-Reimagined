/* ZsRoom Reimagined · engine/zw-debug.js
 * Development-only visualisation. Enabled with ?debug=1, or toggled with F2 /
 * the ` key when the page was opened with ?debug=1 or ?dev=1. Never visible
 * in the normal game.
 *
 * Colours: walkable green · blockers red · passages cyan · hotspots yellow ·
 * stand points magenta · spawns blue · foreground orange (dashed baseline) ·
 * camera bounds white dashed · dead zone pink · feet box white.
 */
(function(){
  'use strict';
  const ZW = window.ZW;
  const G = ZW.geom;
  const dbg = ZW.debug = {on: ZW.flags.debug};

  addEventListener('keydown', e => {
    if (!ZW.flags.debugAllowed) return;
    if (e.code === 'F2' || e.code === 'Backquote') { e.preventDefault(); dbg.on = !dbg.on; }
  });

  function path(ctx, s){ s = G.normShape(s); ctx.beginPath(); ctx.moveTo(s.pts[0].x, s.pts[0].y); for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i].x, s.pts[i].y); ctx.closePath(); }
  function shapes(ctx, list, fill, stroke, lw){ ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = lw; for (const s of list) { path(ctx, s); ctx.fill(); ctx.stroke(); } }
  function label(ctx, text, x, y, size, color){ ctx.font = 'bold ' + size + 'px monospace'; ctx.textAlign = 'left'; ctx.lineWidth = Math.max(2, size / 5); ctx.strokeStyle = '#000c'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y); }
  function dot(ctx, x, y, r, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function feetBox(ctx, feet, P, lw){ ctx.strokeStyle = '#fff'; ctx.lineWidth = lw; ctx.strokeRect(P.x + feet.ox, P.y + feet.oy, feet.w, feet.h); dot(ctx, P.x, P.y, 3 * lw, '#fff'); }

  dbg.drawWorld = function(ctx, d, o){
    const lw = 2 / o.z, fs = Math.round(15 / o.z);
    const c = d.compiled;
    ctx.save();
    shapes(ctx, c.walkable, '#2ecc7122', '#2ecc71cc', lw);
    shapes(ctx, c.passages, '#00e5ff22', '#00e5ffcc', lw);
    shapes(ctx, c.blockers, '#ff3b3033', '#ff3b30cc', lw);
    for (const n of o.npcs) if (n.solid) { const b = o.npcBox(n); ctx.fillStyle = '#ff950033'; ctx.strokeStyle = '#ff9500'; ctx.lineWidth = lw; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeRect(b.x, b.y, b.w, b.h); }
    for (const h of d.hotspots) {
      if (!h.shapeN) continue;
      ctx.setLineDash([6 / o.z, 4 / o.z]); path(ctx, h.shapeN); ctx.fillStyle = '#ffd60a22'; ctx.fill(); ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]);
      label(ctx, h.id + ' · ' + h.type, h.shapeN.bbox.x + 4, h.shapeN.bbox.y + fs + 2, fs, '#ffd60a');
      if (h.stand) { dot(ctx, h.stand.x, h.stand.y, 5 / o.z, '#ff2d95'); const v = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]}[h.stand.dir] || [0, 0]; ctx.strokeStyle = '#ff2d95'; ctx.beginPath(); ctx.moveTo(h.stand.x, h.stand.y); ctx.lineTo(h.stand.x + v[0] * 18 / o.z, h.stand.y + v[1] * 18 / o.z); ctx.stroke(); }
    }
    for (const [k, s] of Object.entries(d.spawns)) { dot(ctx, s.x, s.y, 6 / o.z, '#0a84ff'); label(ctx, 'spawn:' + k, s.x + 8 / o.z, s.y - 6 / o.z, fs, '#64b5ff'); }
    for (const f of o.fg) {
      ctx.setLineDash([4 / o.z, 3 / o.z]); ctx.strokeStyle = '#ff9f0a'; ctx.lineWidth = lw;
      (f.shapes || [{x: f.x, y: f.y, w: f.w || 0, h: f.h || 0}]).forEach(s => { path(ctx, s); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(f.x - 30, f.baseline); ctx.lineTo(f.x + (f.canvas ? f.canvas.width : f.w || 60) + 30, f.baseline); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'fg:' + f.f.id + ' baseline ' + f.baseline, f.x, f.baseline + fs + 2, fs, '#ff9f0a');
    }
    const b = o.cam.bounds; if (b) { ctx.setLineDash([12 / o.z, 8 / o.z]); ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 3 / o.z; ctx.strokeRect(b.x, b.y, b.w, b.h); ctx.setLineDash([]); }
    feetBox(ctx, c.feet, o.P, lw);
    ctx.restore();
  };
  dbg.drawWorldScreen = function(ctx, d, o){
    const {cam, view} = o;
    ctx.save();
    const dzw = view.w * cam.deadzone.w, dzh = view.h * cam.deadzone.h;
    const cc = cam.worldToScreen(cam.cx, cam.cy);
    ctx.strokeStyle = '#ff2d95aa'; ctx.lineWidth = 2; ctx.strokeRect(cc.x - dzw / 2, cc.y - dzh / 2, dzw, dzh);
    ctx.beginPath(); ctx.moveTo(cc.x - 10, cc.y); ctx.lineTo(cc.x + 10, cc.y); ctx.moveTo(cc.x, cc.y - 10); ctx.lineTo(cc.x, cc.y + 10); ctx.stroke();
    const lines = [
      'ZW ' + ZW.version + ' · ' + d.id + ' (' + d.size.w + '×' + d.size.h + ')',
      'player ' + Math.round(o.P.x) + ',' + Math.round(o.P.y) + ' ' + o.P.dir,
      'cam centre ' + Math.round(cam.cx) + ',' + Math.round(cam.cy) + '  zoom ' + cam.zoom.toFixed(2),
      'view ' + view.w + '×' + view.h + ' @' + view.scale.toFixed(2) + 'x  visible ' + Math.round(cam.visW) + '×' + Math.round(cam.visH),
      'fps ' + o.fps.toFixed(0) + '   held OG assets ' + (ZW.assets.gate ? ZW.assets.gate.heldCount() : 0),
      'F2 debug · +/- zoom · 0 reset'
    ];
    ctx.font = '15px monospace'; ctx.textAlign = 'left';
    const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 20, x = view.w - w - 12;
    ctx.fillStyle = '#000b'; ctx.fillRect(x, 64, w, lines.length * 20 + 14);
    ctx.fillStyle = '#9effc4'; lines.forEach((l, i) => ctx.fillText(l, x + 10, 86 + i * 20));
    ctx.restore();
  };
  /* OG maps: draw their collision and hotspots in the fixed 1536×1024 space. */
  const live = name => { try { return (0, eval)(name); } catch { return null; } };
  dbg.drawLegacy = function(ctx, d){
    if (!d) return;
    ctx.save();
    if (d.compiled) {
      shapes(ctx, d.compiled.walkable, '#2ecc7118', '#2ecc71cc', 2);
      shapes(ctx, d.compiled.passages, '#00e5ff22', '#00e5ffcc', 2);
      shapes(ctx, d.compiled.blockers, '#ff3b3033', '#ff3b30cc', 2);
      feetBox(ctx, d.compiled.feet, P, 2);
    } else if (d.collision && d.collision.source) {
      shapes(ctx, live(d.collision.source) || [], '#ff3b3033', '#ff3b30cc', 2);
      ctx.strokeStyle = '#fff'; ctx.strokeRect(P.x - 16, P.y - 14, 32, 18);
    }
    const hs = d.hotspotsSource ? (live(d.hotspotsSource) || []) : d.hotspots.map(h => Object.assign({id: h.id + ' · ' + h.type}, h.shapeN.bbox));
    for (const h of hs) {
      if (h.w) { ctx.setLineDash([6, 4]); ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2; ctx.strokeRect(h.x, h.y, h.w, h.h); ctx.setLineDash([]); label(ctx, h.id, h.x + 3, h.y + 16, 14, '#ffd60a'); }
      else { dot(ctx, h.x, h.y, 6, '#ffd60a'); label(ctx, h.id, h.x + 8, h.y - 6, 14, '#ffd60a'); }
    }
    for (const [k, s] of Object.entries(d.spawns || {})) { dot(ctx, s.x, s.y, 6, '#0a84ff'); label(ctx, 'spawn:' + k, s.x + 8, s.y - 6, 14, '#64b5ff'); }
    ctx.font = '15px monospace'; ctx.fillStyle = '#000b'; ctx.fillRect(1180, 12, 344, 54);
    ctx.fillStyle = '#9effc4'; ctx.fillText('ZW ' + ZW.version + ' · ' + d.id + ' · OG fixed camera', 1190, 34);
    ctx.fillText('collision: ' + (d.compiled ? 'data (maps/' + d.id + '.json)' : 'OG code'), 1190, 54);
    ctx.restore();
  };
})();
