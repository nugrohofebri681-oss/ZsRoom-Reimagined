/* ZsRoom Reimagined · engine/zw-assets.js
 * Per-map lazy loading of artwork, audio and characters.
 *  - OG maps: releases the asset-gate group for the destination and lets the
 *    OG Image objects load (see asset-gate.js).
 *  - World maps: loads the plate chunks, foreground files, overlays,
 *    character sheets and audio listed in the descriptor, only on entry.
 */
(function(){
  'use strict';
  const ZW = window.ZW;
  const gate = window.ZWAssetGate;
  const images = new Map(), audio = new Map();

  function image(url){
    if (!images.has(url)) {
      const im = new Image();
      im.decoding = 'async';
      const p = new Promise(res => { im.onload = () => res(im); im.onerror = () => { console.warn('[ZW] image failed', url); res(im); }; });
      if (gate && gate.loadDirect) gate.loadDirect(im, url); else im.src = url;
      images.set(url, {im, p});
    }
    return images.get(url);
  }
  function sound(url){
    if (!audio.has(url)) {
      const a = new Audio(); a.preload = 'auto';
      const p = new Promise(res => { a.addEventListener('canplaythrough', () => res(a), {once: true}); a.addEventListener('error', () => res(a), {once: true}); });
      a.src = url; audio.set(url, {a, p});
    }
    return audio.get(url);
  }

  /** Every URL a world descriptor needs, grouped by kind. */
  function manifest(d){
    const imgs = new Set(), snd = new Set();
    (d.plate && d.plate.chunks || []).forEach(c => imgs.add(c.src));
    (d.foreground || []).forEach(f => f.src && imgs.add(f.src));
    (d.overlays || []).forEach(o => Object.values(o.states || {}).forEach(s => s.src && imgs.add(s.src)));
    (d.characters || []).forEach(c => c.sheet && imgs.add(c.sheet));
    (d.assets && d.assets.images || []).forEach(u => imgs.add(u));
    (d.assets && d.assets.audio || []).forEach(u => snd.add(u));
    return {images: [...imgs], audio: [...snd], gateGroups: (d.assets && d.assets.gateGroups) || []};
  }

  /** Load everything a map needs. onProgress(done,total). Resolves to {images:Map}. */
  async function loadMap(d, onProgress){
    if (!d) return;
    if (d.kind === 'legacy') { await releaseLegacy(d.id); return; }
    const m = manifest(d);
    const jobs = [...m.images.map(u => image(u).p), ...m.audio.map(u => sound(u).p), ...m.gateGroups.map(g => gate ? gate.ready(g) : null)].filter(Boolean);
    let done = 0; const total = jobs.length;
    onProgress && onProgress(0, total);
    await Promise.all(jobs.map(p => p.then(() => { done++; onProgress && onProgress(done, total); })));
    ZW.emit('assets:loaded', {id: d.id, total});
  }
  function releaseLegacy(id){
    if (!gate || !gate.GROUPS[id]) return Promise.resolve();
    return gate.ready(id);
  }
  function prefetch(id){
    const d = ZW.maps && ZW.maps.get(id);
    if (!d) { if (gate && gate.GROUPS[id]) gate.release(id); return; }
    if (d.kind === 'legacy') { if (gate && gate.GROUPS[id]) gate.release(id); }
    else loadMap(d);
  }
  function isReady(id){
    const d = ZW.maps && ZW.maps.get(id);
    if (d && d.kind === 'world') return manifest(d).images.every(u => images.has(u) && images.get(u).im.complete);
    return !gate || !gate.GROUPS[id] || gate.isReleased(id);
  }

  ZW.assets = {image, sound, get: url => images.has(url) ? images.get(url).im : null, manifest, loadMap, releaseLegacy, prefetch, isReady, gate};
})();
