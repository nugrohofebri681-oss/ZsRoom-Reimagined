/* ZsRoom Reimagined · engine/asset-gate.js
 * Loaded first, in <head>, before any OG script.
 *
 * The OG scripts start downloading every map's artwork the moment they are
 * parsed (`const jBG=new Image(); jBG.src=...`). The gate holds back image
 * URLs that belong to a map group until that group is released, which
 * normally happens when the player chooses that destination. Nothing about
 * the OG code paths changes: the same Image objects receive the same URLs,
 * just later.
 *
 * While an image is held:
 *   - `complete` reports false and `naturalWidth` stays 0, so OG readiness
 *     checks (`im.complete && im.naturalWidth`) wait as they would on a slow
 *     network;
 *   - `decode()` waits for the release.
 * The engine (zw-assets.js) releases groups and can await them.
 */
(function(){
  'use strict';
  const GROUPS = {
    mixue:  ['assets/mixue/latar-mixue.webp'],
    dimsum: ['assets/dimsum/latar-dmentai.webp','assets/dimsum/npc-memesan-belakang.webp','assets/bersama/sprite-npc.webp'],
    jogja:  ['assets/jogja/latar-jogja.webp','assets/jogja/duduk-berdua.webp','assets/bersama/sprite-febri.webp','assets/bersama/sprite-npc.webp'],
    sabang: ['assets/sabang/latar-sabang.webp','assets/jogja/duduk-berdua.webp','assets/bersama/sprite-febri.webp','assets/bersama/sprite-npc.webp']
  };
  const released = new Set();
  const held = new Map();         // HTMLImageElement -> url
  const waiters = new Map();      // group -> [resolve]
  const log = [];                 // {t, group|url, event}
  const params = new URLSearchParams(location.search);
  const disabled = params.get('lazy') === '0';

  const norm = url => {
    try { const u = new URL(url, location.href); return u.origin === location.origin ? u.pathname.replace(/^.*?(assets\/)/, '$1') : null; }
    catch { return null; }
  };
  const groupsOf = path => Object.keys(GROUPS).filter(g => GROUPS[g].includes(path));
  const isHeld = path => {
    if (disabled || !path) return false;
    const gs = groupsOf(path);
    return gs.length > 0 && !gs.some(g => released.has(g));
  };

  const proto = HTMLImageElement.prototype;
  const srcDesc = Object.getOwnPropertyDescriptor(proto, 'src');
  const completeDesc = Object.getOwnPropertyDescriptor(proto, 'complete');
  const decodeOrig = proto.decode;

  Object.defineProperty(proto, 'src', {
    configurable: true, enumerable: srcDesc.enumerable,
    get(){ return held.has(this) ? new URL(held.get(this), location.href).href : srcDesc.get.call(this); },
    set(v){
      const path = norm(String(v));
      if (isHeld(path)) { held.set(this, String(v)); log.push({t: performance.now(), url: path, event: 'held'}); return; }
      held.delete(this);
      srcDesc.set.call(this, v);
    }
  });
  Object.defineProperty(proto, 'complete', {
    configurable: true, enumerable: completeDesc.enumerable,
    get(){ return held.has(this) ? false : completeDesc.get.call(this); }
  });
  if (decodeOrig) proto.decode = function(){
    if (!held.has(this)) return decodeOrig.call(this);
    return new Promise((res, rej) => {
      const im = this;
      const tick = () => held.has(im) ? setTimeout(tick, 50) : decodeOrig.call(im).then(res, rej);
      tick();
    });
  };

  function release(group){
    if (!GROUPS[group] || released.has(group)) return;
    released.add(group);
    log.push({t: performance.now(), group, event: 'released'});
    for (const [im, url] of [...held]) {
      if (!isHeld(norm(url))) { held.delete(im); srcDesc.set.call(im, url); }
    }
    (waiters.get(group) || []).forEach(r => r());
    waiters.delete(group);
  }
  /** Resolves when every image of the group that was requested has loaded (or failed). */
  function ready(group){
    release(group);
    const urls = new Set(GROUPS[group] || []);
    const imgs = [];
    // Images the OG code created for this group are found through the DOM-less registry below.
    for (const im of tracked) if (urls.has(norm(srcDesc.get.call(im)))) imgs.push(im);
    return Promise.all(imgs.map(im => (completeDesc.get.call(im) ? Promise.resolve() :
      new Promise(r => { im.addEventListener('load', r, {once: true}); im.addEventListener('error', r, {once: true}); }))));
  }
  // Track Image objects whose src is a gated URL (held or released) so ready() can await them.
  const tracked = new Set();
  const trackSet = Object.getOwnPropertyDescriptor(proto, 'src').set;
  Object.defineProperty(proto, 'src', {
    configurable: true, enumerable: srcDesc.enumerable,
    get: Object.getOwnPropertyDescriptor(proto, 'src').get,
    set(v){ const p = norm(String(v)); if (p && groupsOf(p).length) tracked.add(this); trackSet.call(this, v); }
  });

  window.ZWAssetGate = {
    GROUPS, release, ready, disabled,
    isReleased: g => released.has(g) || disabled,
    /** Engine-owned loads (world-map plates) are never held. */
    loadDirect: (im, url) => { held.delete(im); srcDesc.set.call(im, url); },
    heldCount: () => held.size,
    heldUrls: () => [...new Set(held.values())].map(norm),
    log
  };
})();
