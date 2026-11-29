/* ZsRoom Reimagined · engine/zw-interactions.js
 * Reusable interaction handlers, keyed by hotspot `type`.
 *
 * A hotspot is invisible data: {id, type, shape, stand:{x,y,dir}, data:{...}}.
 * The engine walks the player to `stand`, faces `stand.dir`, then calls
 * ZW.interactions.run(hotspot, ctx). New gameplay registers a new type
 * (or overrides one) with ZW.interactions.register(type, handler).
 *
 * Handlers for OG content bridge to the existing OG UI (wardrobe, makeup,
 * laptop, travel menu) instead of re-implementing it.
 */
(function(){
  'use strict';
  const ZW = window.ZW;
  const types = {};
  const minigames = {};

  function register(type, handler){ types[type] = typeof handler === 'function' ? {run: handler} : handler; }
  function run(h, ctx){
    const t = types[h.type] || types.inspect;
    ZW.emit('interact', {map: ctx.map.id, hotspot: h.id, type: h.type});
    return t.run(h, ctx);
  }
  /** Run an OG function that only works while currentMap==='room' (wardrobe etc.). */
  // `currentMap` is a script-level `let` in index.html; classic scripts share
  // that global lexical scope, so it can be read and assigned directly.
  function asRoom(fn){
    const was = currentMap;
    try { currentMap = 'room'; return fn(); }
    finally { currentMap = was; }
  }

  const lines = (h, fallback) => (h.data && h.data.lines) || fallback || ['...'];

  register('inspect', (h, c) => c.say(lines(h)));
  register('npc', (h, c) => c.say(lines(h, [(h.data.name || 'Seseorang') + ': Halo, Zila!'])));
  register('seat', (h, c) => { ZW.emit('rest', {kind: 'seat', id: h.id}); c.say(lines(h, ['Duduk sebentar..'])); });
  register('bed', (h, c) => { ZW.emit('rest', {kind: 'bed', id: h.id}); c.say(lines(h, ['Istirahat sebentar..'])); });
  register('door', (h, c) => {
    const d = h.data || {};
    const go = () => {
      if (d.travelMenu) { if (typeof openTravelMenu === 'function') openTravelMenu(); }
      else if (d.to) c.travel(d.to, d.spawn);
      if (d.overlay) setTimeout(() => ZW.world.setOverlayState(d.overlay, d.closedState || 'closed'), 900);
    };
    // Optional state overlay: show the open door briefly before the transition.
    if (d.overlay && ZW.world.setOverlayState(d.overlay, d.openState || 'open')) setTimeout(go, 350); else go();
  });
  register('computer', (h, c) => { if (typeof openLaptop === 'function') openLaptop(); });
  register('makeup', (h, c) => {
    // The room makeup studio is room-bound; elsewhere the OG quick makeup scene runs.
    if (typeof startMakeup === 'function') startMakeup();
  });
  register('wardrobe', (h, c) => { if (typeof lOpen === 'function') asRoom(() => lOpen('wardrobe')); });
  register('mirror', (h, c) => { if (typeof lOpen === 'function') asRoom(() => lOpen('mirror')); });
  register('pickup', (h, c) => {
    const d = h.data || {}, key = c.map.id + ':' + h.id;
    if (d.once && ZW.save.flag(key)) { c.say(['Sudah diambil.']); return; }
    if (d.gives) ZW.inventory.add(d.gives, d.qty || 1);
    if (d.once) ZW.save.flag(key, true);
    c.say(lines(h, ['Dapat sesuatu!']), () => ZW.toast('+1 ' + ((ZW.inventory.catalog[d.gives] || {}).name || d.gives)));
  });
  register('cooking', (h, c) => {
    const d = h.data || {};
    const needs = d.needs || [];
    if (!needs.every(id => ZW.inventory.has(id))) { c.say(d.missingLines || ['Bahannya belum lengkap.']); return; }
    needs.forEach(id => ZW.inventory.remove(id));
    if (d.gives) ZW.inventory.add(d.gives, d.qty || 1);
    c.say(lines(h, ['Selesai!']), () => d.gives && ZW.toast('+1 ' + ((ZW.inventory.catalog[d.gives] || {}).name || d.gives)));
  });
  register('minigame', (h, c) => {
    const id = h.data && h.data.minigame, mg = minigames[id];
    if (!mg) { c.say(['(Minigame "' + id + '" belum dipasang.)']); return; }
    mg.start(Object.assign({hotspot: h}, c));
  });

  ZW.interactions = {
    register, run, types,
    registerMinigame: (id, def) => { minigames[id] = def; },
    minigames, asRoom
  };
})();
