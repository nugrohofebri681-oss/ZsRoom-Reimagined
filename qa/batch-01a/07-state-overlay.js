const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1536,height:1024}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html?dev=1');await p.waitForFunction(()=>document.documentElement.dataset.zw==='ready');
await p.evaluate(()=>ZW.world.enter('dev-world','default'));await p.waitForTimeout(400);
const r=await p.evaluate(async()=>{const src='assets/mixue/es-krim-original.webp';await ZW.assets.image(src).p;
 // test-only overlay at the player position, drawn only in the "open" state
 ZW.world.state.overlays=[{id:'t',baseline:9999,state:'closed',states:{closed:{},open:{src,x:P.x-45,y:P.y-170}}}];
 const px=()=>{const k=ZW.world.state.view.scale,s=ZW.world.cam.worldToScreen(P.x,P.y-130);return Array.from(X.getImageData(Math.round(s.x*k),Math.round(s.y*k),1,1).data).join(',')};
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const before=px();
 const set=ZW.world.setOverlayState('t','open');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const after=px();
 const bad=ZW.world.setOverlayState('t','nope');
 return {set,bad,before,after,changed:before!==after}});
console.log(JSON.stringify(r),'errors',errs);await b.close()})();
