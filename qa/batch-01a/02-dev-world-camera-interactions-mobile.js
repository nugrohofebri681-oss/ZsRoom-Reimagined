const {chromium,devices}=require('playwright');const OUT=process.argv[2];
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1536,height:1024}});
const errs=[],fails=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});
await p.goto('http://localhost:8765/index.html?dev=1');await p.waitForFunction(()=>document.documentElement.dataset.zw==='ready');await p.waitForTimeout(1500);
const st=()=>p.evaluate(()=>({map:currentMap,x:Math.round(P.x),y:Math.round(P.y),dir:P.dir,cx:+ZW.world.cam.cx.toFixed(1),cy:+ZW.world.cam.cy.toFixed(1),zoom:+ZW.world.cam.zoom.toFixed(2),view:ZW.world.state.view,dialog:dialog&&dialog[di]}));
// enter via the real travel menu
await p.evaluate(()=>openTravelMenu());await p.waitForTimeout(300);
const listed=await p.evaluate(()=>[...document.querySelectorAll('.travelChoice')].map(b=>b.textContent.trim().slice(0,40)));console.log('menu',listed);
await p.click(`.travelChoice[onclick*="'dev-world'"]`);
for(let i=0;i<40;i++){await p.waitForTimeout(250);if((await st()).map==='dev-world'&&!(await p.evaluate(()=>travelBusy)))break}
await p.waitForTimeout(600);console.log('entered',JSON.stringify(await st()));
await p.screenshot({path:OUT+'/w-01-enter.png'});
// camera follow smoothness: hold right 2.4s, sample every 80ms
const samples=[];await p.keyboard.down('ArrowRight');for(let i=0;i<30;i++){await p.waitForTimeout(80);samples.push(await st())}await p.keyboard.up('ArrowRight');
for(let i=0;i<12;i++){await p.waitForTimeout(80);samples.push(await st())}
const dcx=samples.slice(1).map((s,i)=>+(s.cx-samples[i].cx).toFixed(1));
console.log('player x',samples[0].x,'->',samples.at(-1).x,' cam cx',samples[0].cx,'->',samples.at(-1).cx);
console.log('cam dx per 80ms',dcx.join(' '));
console.log('max jump',Math.max(...dcx.map(Math.abs)),'monotonic',dcx.every(d=>d>=0));
await p.screenshot({path:OUT+'/w-02-after-walk.png'});
// bounds clamp: teleport near corners and let camera settle
for(const [x,y] of [[90,370],[3000,880],[100,1950],[2840,1850]]){await p.evaluate(([x,y])=>{P.x=x;P.y=y},[x,y]);await p.waitForTimeout(1600);const s=await st();const vis=await p.evaluate(()=>ZW.world.cam.visible());console.log('corner',x,y,'cam',s.cx,s.cy,'visible',Object.values(vis).map(v=>Math.round(v)).join(','),'inside bounds',vis.x>=-0.5&&vis.y>=-0.5&&vis.x+vis.w<=3072.5&&vis.y+vis.h<=2048.5)}
// zoom
await p.evaluate(()=>{P.x=770;P.y=700});await p.waitForTimeout(1200);
await p.keyboard.press('Equal');await p.keyboard.press('Equal');await p.waitForTimeout(900);console.log('zoom in',(await st()).zoom);await p.screenshot({path:OUT+'/w-03-zoom-in.png'});
await p.keyboard.press('Digit0');await p.waitForTimeout(900);console.log('zoom reset',(await st()).zoom);
// occlusion behind lamp (debug off then on)
await p.evaluate(()=>{const s=ZW.world.active.spawns['lamp-behind'];P.x=s.x;P.y=s.y;P.dir='right'});await p.waitForTimeout(1500);
const clip={x:0,y:0,width:0,height:0};const sc=await p.evaluate(()=>{const r=C.getBoundingClientRect(),c=ZW.world.cam,a=c.worldToScreen(880,250),b2=c.worldToScreen(1060,520),k=r.width/ZW.world.state.view.w;return {x:r.left+a.x*k,y:r.top+a.y*k,width:(b2.x-a.x)*k,height:(b2.y-a.y)*k}});
await p.screenshot({path:OUT+'/w-04-behind-lamp.png',clip:sc});
await p.evaluate(()=>{P.y=505});await p.waitForTimeout(700);await p.screenshot({path:OUT+'/w-05-front-of-lamp.png',clip:sc});
// debug view
await p.keyboard.press('F2');await p.evaluate(()=>{P.x=1100;P.y=640});await p.waitForTimeout(1400);await p.screenshot({path:OUT+'/w-06-debug.png'});
await p.evaluate(()=>{P.x=2300;P.y=1600});await p.waitForTimeout(1600);await p.screenshot({path:OUT+'/w-07-debug-room.png'});await p.keyboard.press('F2');
// hotspots via click-to-walk: angkringan (cooking -> inventory), lip tint (pickup), laptop (computer), wardrobe
const clickWorld=async(wx,wy)=>{const s=await p.evaluate(([wx,wy])=>{const r=C.getBoundingClientRect(),c=ZW.world.cam.worldToScreen(wx,wy),k=r.width/ZW.world.state.view.w;return {x:r.left+c.x*k,y:r.top+c.y*k}},[wx,wy]);await p.mouse.click(s.x,s.y)};
const waitIdle=async()=>{for(let i=0;i<60;i++){await p.waitForTimeout(150);const r=await p.evaluate(()=>ZW.world.state.route.length===0&&!ZW.world.state.pending);if(r)break}};
const finishDialog=async()=>{for(let i=0;i<10&&await p.evaluate(()=>!!dialog);i++){await p.keyboard.press('KeyE');await p.waitForTimeout(150)}};
await p.evaluate(()=>{P.x=700;P.y=700});await p.waitForTimeout(900);
await clickWorld(452,540);await waitIdle();console.log('angkringan dialog:',(await st()).dialog);await p.screenshot({path:OUT+'/w-08-cooking.png'});await finishDialog();
console.log('inventory',await p.evaluate(()=>ZW.inventory.list().map(i=>i.id+'x'+i.qty)));
await p.evaluate(()=>{P.x=2300;P.y=700});await p.waitForTimeout(900);
await clickWorld(2290,484);await waitIdle();console.log('pickup dialog:',(await st()).dialog);await finishDialog();
console.log('inventory',await p.evaluate(()=>ZW.inventory.list().map(i=>i.id+'x'+i.qty)),'flag',await p.evaluate(()=>ZW.save.flag('dev-world:lip-tint')));
await p.screenshot({path:OUT+'/w-09-hud-inventory.png'});
await p.evaluate(()=>{P.x=2100;P.y=1650});await p.waitForTimeout(1000);
await clickWorld(1976,1700);await waitIdle();await p.waitForTimeout(500);console.log('laptop open',await p.evaluate(()=>document.getElementById('zilaLaptop').classList.contains('on')));
await p.screenshot({path:OUT+'/w-10-laptop.png'});
const before=await st();await p.evaluate(()=>closeLaptop());await p.waitForTimeout(300);const after=await st();console.log('laptop close keeps position',before.x===after.x&&before.y===after.y,after.map);
await clickWorld(2670,1300);await waitIdle();await p.waitForTimeout(500);console.log('wardrobe open',await p.evaluate(()=>!document.getElementById('lBubble').hidden),'map still',(await st()).map);
await p.screenshot({path:OUT+'/w-11-wardrobe.png'});await p.evaluate(()=>document.getElementById('lClose').click());await p.waitForTimeout(300);
// minigame hook + npc
await p.evaluate(()=>{P.x=520;P.y=1740});await p.waitForTimeout(800);await clickWorld(240,1730);await waitIdle();console.log('minigame dialog:',(await st()).dialog);await finishDialog();
// door -> travel menu -> back to room
await p.evaluate(()=>{P.x=2291;P.y=1764;P.dir='down'});await p.waitForTimeout(500);await p.keyboard.press('KeyE');await p.waitForTimeout(400);
console.log('door opens travel menu',await p.evaluate(()=>travelMenuOpen));
await p.click(`.travelChoice[onclick*="'room'"]`);for(let i=0;i<40;i++){await p.waitForTimeout(250);const s=await st();if(s.map==='room'&&!(await p.evaluate(()=>travelBusy)))break}
await p.waitForTimeout(800);console.log('back',JSON.stringify(await st()),'hud hidden',await p.evaluate(()=>document.getElementById('zwHud').hidden),'canvas',await p.evaluate(()=>C.width+'x'+C.height));
await p.screenshot({path:OUT+'/w-12-back-room.png'});
console.log('save v2',await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('zila-save-v2'));return {version:s.version,positions:s.positions,inv:s.inventory,legacyKeys:Object.keys(s.legacy)}}));
console.log('errors',errs,'fails',fails);
// MOBILE
for(const [name,dev] of [['landscape',devices['iPhone 13 landscape']],['portrait',devices['iPhone 13']]]){
 const ctx=await b.newContext({...dev});const m=await ctx.newPage();const me=[];m.on('pageerror',e=>me.push(e.message));
 await m.goto('http://localhost:8765/index.html?dev=1');await m.waitForFunction(()=>document.documentElement.dataset.zw==='ready');await m.waitForTimeout(1200);
 await m.evaluate(()=>ZW.world.enter('dev-world','default'));await m.waitForTimeout(1500);
 const a=await m.evaluate(()=>({x:P.x,view:ZW.world.state.view,zoom:ZW.world.cam.zoom,canvas:C.width+'x'+C.height,rect:(r=>Math.round(r.width)+'x'+Math.round(r.height))(C.getBoundingClientRect())}));
 const box=await m.$eval('#joystickZone',e=>{const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
 const cdp=await ctx.newCDPSession(m);const tp=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
 await tp('touchStart',box.x,box.y);for(let i=1;i<=6;i++){await tp('touchMove',box.x+8*i,box.y);await m.waitForTimeout(30)}await m.waitForTimeout(900);await tp('touchEnd');
 const c2=await m.evaluate(()=>({x:P.x,cx:ZW.world.cam.cx}));
 const r=await m.evaluate(()=>{const r=C.getBoundingClientRect();return {x:r.left+r.width*0.62,y:r.top+r.height*0.55}});await m.touchscreen.tap(r.x,r.y);await m.waitForTimeout(1500);
 const c3=await m.evaluate(()=>({x:Math.round(P.x),y:Math.round(P.y)}));
 await m.evaluate(()=>{P.x=452;P.y=600});await m.waitForTimeout(900);await m.tap('#interactBtn');await m.waitForTimeout(300);const dlg=await m.evaluate(()=>dialog&&dialog[di]);
 await m.screenshot({path:OUT+'/w-13-mobile-'+name+'.png'});
 console.log('mobile',name,JSON.stringify(a),'joystick dx',Math.round(c2.x-a.x),'tap-walk',JSON.stringify(c3),'A-button dialog',dlg,'errors',me);
 await ctx.close()}
await b.close()})();
