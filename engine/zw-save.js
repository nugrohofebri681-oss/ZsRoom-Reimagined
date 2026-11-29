/* ZsRoom Reimagined · engine/zw-save.js
 * Versioned unified save: localStorage key `zila-save-v2`.
 *
 * Non-destructive legacy migration:
 *  - the nine OG keys are READ and copied into `legacy` (snapshot), never
 *    deleted or rewritten; OG features keep using their own keys;
 *  - every persist() refreshes the snapshot, so the unified save is always a
 *    complete backup of OG progress plus the new engine state;
 *  - restoreLegacy() (explicit, debug/menu only) can write the snapshot back
 *    into missing OG keys. It never overwrites an existing key.
 */
(function(){
  'use strict';
  const ZW = window.ZW;
  const KEY = 'zila-save-v2', VERSION = 2;
  const LEGACY_KEYS = ['zila-lemari-v1', 'zila-dimsum-v1', 'zila-jogja-v1', 'zila-sabang-v1', 'zila-bromo-v1',
    'zila-febri-together-v1', 'zila-dialogue-edition', 'zilas-world-bali-v1', 'bali-foto-v2'];

  const blank = () => ({
    version: VERSION, created: new Date().toISOString(), updated: null,
    legacy: {}, legacyImportedAt: null,
    world: {map: null, x: null, y: null, dir: 'down'},
    positions: {},             // per world map: {x,y,dir}
    inventory: {},             // itemId -> qty
    flags: {},                 // 'map:hotspot' -> true (collected, opened, ...)
    clock: {day: 1, minutes: 6 * 60 + 30},
    settings: {zoom: {}}
  });
  /* Ordered migrations. Each takes the previous shape and returns the next. */
  const MIGRATIONS = {
    // v1 never existed as a stored object; "v1" is the set of loose OG keys.
    1: () => blank()
  };

  const ls = {
    get(k){ try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v){ try { localStorage.setItem(k, v); return true; } catch { return false; } }
  };
  const parse = s => { if (s == null) return undefined; try { return JSON.parse(s); } catch { return s; } };

  function snapshotLegacy(target){
    let n = 0;
    for (const k of LEGACY_KEYS) { const raw = ls.get(k); if (raw != null) { target.legacy[k] = parse(raw); n++; } }
    return n;
  }
  function load(){
    let data = parse(ls.get(KEY));
    let migrated = false;
    if (!data || typeof data !== 'object' || typeof data.version !== 'number') { data = MIGRATIONS[1](); migrated = true; }
    while (data.version < VERSION) { data = MIGRATIONS[data.version + 1](data); migrated = true; }
    // Fill any fields added since the save was written.
    data = Object.assign(blank(), data);
    if (migrated || !data.legacyImportedAt) { snapshotLegacy(data); data.legacyImportedAt = new Date().toISOString(); }
    return {data, migrated};
  }
  const state = load();
  const save = {
    KEY, VERSION, LEGACY_KEYS,
    data: state.data,
    migratedThisSession: state.migrated,
    persist(reason){
      snapshotLegacy(save.data);
      save.data.updated = new Date().toISOString();
      const ok = ls.set(KEY, JSON.stringify(save.data));
      ZW.emit('save:persist', {reason, ok});
      return ok;
    },
    exportJSON(){ snapshotLegacy(save.data); return JSON.stringify(save.data, null, 2); },
    restoreLegacy(){
      const restored = [];
      for (const [k, v] of Object.entries(save.data.legacy || {})) {
        if (ls.get(k) == null && ls.set(k, typeof v === 'string' ? v : JSON.stringify(v))) restored.push(k);
      }
      return restored;
    },
    flag(k, v){ if (v === undefined) return !!save.data.flags[k]; save.data.flags[k] = v; },
    debounced: (() => { let t = 0; return (reason) => { clearTimeout(t); t = setTimeout(() => save.persist(reason), 400); }; })()
  };
  if (state.migrated) save.persist('migration');
  addEventListener('pagehide', () => save.persist('pagehide'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) save.persist('hidden'); });
  setInterval(() => save.persist('interval'), 30000);
  ZW.save = save;

  /* ---------- inventory (stored in the unified save) ---------- */
  const catalog = {};
  ZW.inventory = {
    catalog,
    define(items){ for (const it of items) catalog[it.id] = it; },
    qty: id => save.data.inventory[id] || 0,
    has: (id, n = 1) => (save.data.inventory[id] || 0) >= n,
    add(id, n = 1){ save.data.inventory[id] = (save.data.inventory[id] || 0) + n; ZW.emit('inventory', {id, n}); save.debounced('inventory'); },
    remove(id, n = 1){ if (!ZW.inventory.has(id, n)) return false; save.data.inventory[id] -= n; if (save.data.inventory[id] <= 0) delete save.data.inventory[id]; ZW.emit('inventory', {id, n: -n}); save.debounced('inventory'); return true; },
    list: () => Object.entries(save.data.inventory).map(([id, qty]) => ({...(catalog[id] || {id, name: id}), id, qty}))
  };
})();
