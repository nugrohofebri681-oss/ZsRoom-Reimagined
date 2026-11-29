// Lazy loading: map art is not requested at boot, is requested when the destination is chosen,
// and the map renders with its real plate on arrival.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1536,height:1024}});
const req=[];let bytes=0;p.on('response',async r=>{const u=r.url().replace(/^https?:\/\/[^/]+\//,'');let n=0;try{n=(await r.body()).length}catch{};req.push({u,n,t:Date.now()});bytes+=n});
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>document.documentElement.dataset.zw==='ready');await p.waitForTimeout(3000);
const bootBytes=bytes,bootN=req.length;
const deferred=['assets/sabang/latar-sabang.webp','assets/jogja/latar-jogja.webp','assets/dimsum/latar-dmentai.webp','assets/mixue/latar-mixue.webp','assets/bersama/sprite-npc.webp','assets/bersama/sprite-febri.webp','assets/jogja/duduk-berdua.webp','assets/dimsum/npc-memesan-belakang.webp'];
const atBoot=deferred.filter(u=>req.some(r=>r.u===u));
console.log('boot: requests',bootN,'MB',(bootBytes/1e6).toFixed(2),'deferred requested at boot:',atBoot.length?atBoot:'none','held:',await p.evaluate(()=>ZWAssetGate.heldUrls()));
// hover prefetch
await p.evaluate(()=>openTravelMenu());await p.waitForTimeout(300);
await p.hover(`.travelChoice[onclick*="'mixue'"]`);await p.waitForTimeout(800);
console.log('after hovering Mixue: latar-mixue requested',req.some(r=>r.u==='assets/mixue/latar-mixue.webp'));
await p.click(`.travelChoice[onclick*="'dimsum'"]`);
for(let i=0;i<40;i++){await p.waitForTimeout(250);if(await p.evaluate(()=>currentMap==='dimsum'&&!travelBusy))break}
const ok=await p.evaluate(()=>({map:currentMap,bgLoaded:dsBG.complete&&dsBG.naturalWidth>0,npcLoaded:dsNPCSheet.complete&&dsNPCSheet.naturalWidth>0}));
console.log('chose D\'mentai →',JSON.stringify(ok),'requested:',['assets/dimsum/latar-dmentai.webp','assets/bersama/sprite-npc.webp'].map(u=>u.split('/').pop()+'='+req.some(r=>r.u===u)).join(' '));
console.log('still not requested (not visited):',deferred.filter(u=>!req.some(r=>r.u===u)).map(u=>u.split('/').pop()));
await b.close()})();
