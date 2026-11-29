#!/usr/bin/env node
/* Validates a map descriptor against MAP_ASSET_CONTRACT.md (contract 1).
 *   node tools/validate-map.js maps/<id>.json [more.json …]
 * Exit code 1 when any ERROR is found. Uses the engine's own geometry code.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');

// Load engine/zw-core.js in a minimal sandbox to reuse the exact collision rules.
const sandbox = {URLSearchParams, location: {search: ''}, console, Math, JSON, Map, Set, Promise};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'engine/zw-core.js'), 'utf8'), sandbox);
const G = sandbox.ZW.geom;

function imageSize(file){
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 1, 4) === 'PNG') return {w: b.readUInt32BE(16), h: b.readUInt32BE(20)};
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const fmt = b.toString('ascii', 12, 16);
    if (fmt === 'VP8X') return {w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3)};
    if (fmt === 'VP8L') { const bits = b.readUInt32LE(21); return {w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1}; }
    if (fmt === 'VP8 ') return {w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff};
  }
  return null;
}

let errors = 0, warnings = 0;
function validate(file){
  const E = m => { errors++; console.log('  ERROR  ' + m); }, W = m => { warnings++; console.log('  warn   ' + m); };
  console.log(file);
  let d; try { d = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { E('not valid JSON: ' + e.message); return; }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.id || '')) E('id must be lowercase kebab-case');
  if (d.contract !== 1) W('contract should be 1');
  if (d.kind !== 'world') { console.log('  (kind "' + d.kind + '": OG/external map, only basic checks)'); }
  const idx = JSON.parse(fs.readFileSync(path.join(root, 'maps/index.json'), 'utf8'));
  if (!idx.maps.includes(d.id)) W('not listed in maps/index.json');
  if (d.kind !== 'world') return;

  if (!d.size || !(d.size.w > 0 && d.size.h > 0)) E('size.w/size.h required');
  const chunks = (d.plate && d.plate.chunks) || [];
  if (!chunks.length) E('plate.chunks is empty');
  let bytes = 0, px = 0;
  for (const c of chunks) {
    const f = path.join(root, c.src || '');
    if (!c.src || !fs.existsSync(f)) { E('chunk file missing: ' + c.src); continue; }
    if (!/\.webp$/i.test(c.src)) W('chunk is not WebP: ' + c.src);
    bytes += fs.statSync(f).size;
    const s = imageSize(f);
    if (s) { px += s.w * s.h; if (s.w > 4096 || s.h > 4096) E(c.src + ' is ' + s.w + '×' + s.h + ' (max 4096×4096)'); else if (s.w > 2048 || s.h > 2048) W(c.src + ' is larger than the recommended 2048×2048');
      if (Math.abs(s.w / s.h - c.w / c.h) > 0.01) E(c.src + ' aspect ' + s.w + '×' + s.h + ' does not match declared ' + c.w + '×' + c.h); }
    if (c.x < 0 || c.y < 0 || c.x + c.w > d.size.w || c.y + c.h > d.size.h) E('chunk ' + (c.id || c.src) + ' lies outside size');
  }
  const area = chunks.reduce((a, c) => a + c.w * c.h, 0);
  if (area !== d.size.w * d.size.h) W('chunks cover ' + area + ' units² but size is ' + d.size.w * d.size.h + ' (gaps or overlap?)');
  if (px > 16.7e6) E('decoded plate is ' + (px / 1e6).toFixed(1) + ' MP (max 16.7 MP per map)');
  if (bytes > 3e6) W('plate chunks total ' + (bytes / 1e6).toFixed(2) + ' MB (recommended ≤ 3 MB)');
  if (!d.collision || d.collision.mode !== 'data') E('collision.mode must be "data"');
  for (const k of ['walkable', 'passages', 'blockers']) for (const s of (d.collision && d.collision[k]) || []) {
    const n = G.normShape(s);
    if (!n || !n.pts.every(p => Number.isFinite(p.x) && Number.isFinite(p.y))) E(k + ' has an invalid shape ' + JSON.stringify(s));
    if (n && n.kind === 'poly' && (n.pts.length < 3 || n.pts.length > 64)) E(k + ' polygon needs 3–64 vertices (' + (s.id || s.note || '') + ')');
  }
  const col = G.compileCollision(d.collision || {});
  const okDir = v => ['up', 'down', 'left', 'right'].includes(v);
  if (!d.spawns || !d.spawns.default) E('spawns.default is required');
  for (const [k, s] of Object.entries(d.spawns || {})) { if (col.blocked(s.x, s.y)) E('spawn "' + k + '" is not walkable'); if (!okDir(s.dir)) E('spawn "' + k + '" dir invalid'); }
  const ids = new Set();
  for (const h of d.hotspots || []) {
    if (ids.has(h.id)) E('duplicate hotspot id ' + h.id); ids.add(h.id);
    if (!h.type) E('hotspot ' + h.id + ' has no type');
    if (!h.shape) E('hotspot ' + h.id + ' has no shape');
    if (h.stand) { if (col.blocked(h.stand.x, h.stand.y)) E('hotspot ' + h.id + ' stand point is not walkable'); if (!okDir(h.stand.dir)) W('hotspot ' + h.id + ' stand.dir missing'); }
    else W('hotspot ' + h.id + ' has no stand point');
    if (h.shape && h.stand && G.distToShape(h.stand.x, h.stand.y - 10, h.shape) > (h.reach || 70)) W('hotspot ' + h.id + ' stand point is farther than reach from its shape');
  }
  for (const f of d.foreground || []) {
    if (typeof f.baseline !== 'number') E('foreground ' + f.id + ' needs a numeric baseline');
    if (f.mode === 'plate-cut') { if (!(f.shapes && f.shapes.length)) E('plate-cut foreground ' + f.id + ' needs shapes'); }
    else if (!f.src || !fs.existsSync(path.join(root, f.src))) E('foreground file missing: ' + f.src);
  }
  for (const c of d.characters || []) if (!c.sheet || !fs.existsSync(path.join(root, c.sheet))) E('character sheet missing: ' + c.sheet);
  const items = JSON.parse(fs.readFileSync(path.join(root, 'data/items.json'), 'utf8')).items.map(i => i.id);
  for (const h of d.hotspots || []) for (const id of [h.data && h.data.gives, ...((h.data && h.data.needs) || [])].filter(Boolean)) if (!items.includes(id)) E('hotspot ' + h.id + ' references unknown item ' + id);
  console.log('  plate ' + chunks.length + ' chunk(s), ' + (bytes / 1e6).toFixed(2) + ' MB, ' + (px / 1e6).toFixed(1) + ' MP · ' + (d.hotspots || []).length + ' hotspots · ' + Object.keys(d.spawns || {}).length + ' spawns');
}
const files = process.argv.slice(2).filter(f => path.basename(f) !== 'index.json');
if (!files.length) { console.log('usage: node tools/validate-map.js maps/<id>.json …'); process.exit(2); }
files.forEach(validate);
console.log(errors ? errors + ' error(s), ' + warnings + ' warning(s)' : 'OK · ' + warnings + ' warning(s)');
process.exit(errors ? 1 : 0);
