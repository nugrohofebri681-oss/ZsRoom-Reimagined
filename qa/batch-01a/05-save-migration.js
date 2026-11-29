// Save migration: an existing OG player (legacy keys only) opens the new build.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();const p=await ctx.newPage();
await p.goto('http://localhost:8765/cek-file.html');
const legacy={'zila-lemari-v1':'maroon','zila-dimsum-v1':'{"done":7,"revenue":245000}','zila-bromo-v1':'{"visited":true,"outfit":"cocoa","packed":true,"drink":"Teh manis","marks":{"sunrise":true},"photos":[],"choice":""}','zila-febri-together-v1':'{"hand":true,"sunset":false,"unlocked":["a"],"quizBest":2}','bali-foto-v2':'{"sanur-0":true}','zilas-world-bali-v1':'{"seen":true,"loc":"ubud","marks":{"sanur":true,"ubud":false,"uluwatu":false}}'};
await p.evaluate(l=>{localStorage.clear();for(const[k,v]of Object.entries(l))localStorage.setItem(k,v)},legacy);
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>document.documentElement.dataset.zw==='ready');await p.waitForTimeout(1500);
const r=await p.evaluate(l=>{const s=JSON.parse(localStorage.getItem('zila-save-v2'));const untouched=Object.entries(l).every(([k,v])=>localStorage.getItem(k)===v);
  return {exists:!!s,version:s.version,migratedThisSession:ZW.save.migratedThisSession,snapshotKeys:Object.keys(s.legacy).sort(),lemari:s.legacy['zila-lemari-v1'],dimsum:s.legacy['zila-dimsum-v1'],legacyUntouched:untouched,ogStillReads:{outfit:L.outfit,dsDone:dsDone,bromoOutfit:bData.outfit}}},legacy);
console.log('first open',JSON.stringify(r,null,1));
// OG feature writes its own key; the unified save mirrors it on persist
await p.evaluate(()=>{localStorage.setItem('zila-dimsum-v1',JSON.stringify({done:8,revenue:260000}));ZW.save.persist('test')});
console.log('mirror after OG write',await p.evaluate(()=>JSON.parse(localStorage.getItem('zila-save-v2')).legacy['zila-dimsum-v1']));
// a legacy key lost (e.g. cleared): restoreLegacy writes it back, never overwrites existing ones
await p.evaluate(()=>localStorage.removeItem('zila-bromo-v1'));
console.log('restoreLegacy →',await p.evaluate(()=>ZW.save.restoreLegacy()),'bromo back',await p.evaluate(()=>!!localStorage.getItem('zila-bromo-v1')));
// second open: not re-migrated
await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.zw==='ready');
console.log('second open migratedThisSession',await p.evaluate(()=>ZW.save.migratedThisSession));
await b.close()})();
