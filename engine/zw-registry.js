/* ZsRoom Reimagined · engine/zw-registry.js
 * Central map registry. Every map, OG or new, is described by a JSON
 * descriptor in maps/<id>.json (format: MAP_ASSET_CONTRACT.md).
 *
 *   kind "legacy"   OG fixed-screen map. The OG code still runs it; the
 *                   descriptor supplies data (collision for room/mixue,
 *                   hotspot types, spawns, asset groups) and debug views.
 *   kind "world"    Map run entirely by the engine: any size, follow camera,
 *                   polygon collision, y-sorting, foreground masks, hotspots.
 *   kind "external" Separate page (Bali iframe).
 */
(function(){
  'use strict';
  const ZW = window.ZW;
  const maps = new Map();
  let readyResolve; const ready = new Promise(r => readyResolve = r);

  function normalize(d){
    d.size = d.size || {w: 1536, h: 1024};
    d.camera = d.camera || {mode: 'fixed', zoom: 1};
    d.character = Object.assign({height: 95, speed: 165}, d.character);
    d.hotspots = (d.hotspots || []).map(h => Object.assign({reach: 70, data: {}}, h, {shapeN: h.shape ? ZW.geom.normShape(h.shape) : null}));
    d.spawns = d.spawns || {default: {x: d.size.w / 2, y: d.size.h / 2, dir: 'down'}};
    if (d.collision && d.collision.mode === 'data') d.compiled = ZW.geom.compileCollision(d.collision);
    return d;
  }
  function register(d){ normalize(d); maps.set(d.id, d); ZW.emit('map:registered', d); return d; }

  async function loadAll(){
    try {
      const idx = await (await fetch('maps/index.json', {cache: 'no-cache'})).json();
      const list = await Promise.all(idx.maps.map(id => fetch('maps/' + id + '.json', {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).catch(() => null)));
      list.filter(Boolean).forEach(register);
      const items = await fetch('data/items.json', {cache: 'no-cache'}).then(r => r.json()).catch(() => null);
      if (items && ZW.inventory) ZW.inventory.define(items.items);
    } catch (e) { console.warn('[ZW] registry failed to load; OG maps keep their built-in data', e); }
    readyResolve();
    ZW.emit('registry:ready');
  }
  ZW.maps = {
    get: id => maps.get(id),
    all: () => [...maps.values()],
    register, ready, loadAll,
    isWorld: id => !!(maps.get(id) && maps.get(id).kind === 'world')
  };
})();
