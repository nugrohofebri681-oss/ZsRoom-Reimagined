const {chromium,devices}=require('playwright');const S=process.argv[2];
(async()=>{
const b=await chromium.launch();
for(const [name,dev] of [['landscape',devices['iPhone 13 landscape']],['portrait',devices['iPhone 13']]]){
const ctx=await b.newContext({...dev});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
let bytes=0;p.on('response',async r=>{try{const h=await r.headerValue('content-length');bytes+=+h||0}catch{}});
const t0=Date.now();await p.goto('http://localhost:8765/index.html',{waitUntil:'load'});const loadMs=Date.now()-t0;await p.waitForTimeout(2500);
const st=()=>p.evaluate(()=>({x:Math.round(P.x),y:Math.round(P.y),dir:P.dir}));
const touchVis=await p.evaluate(()=>{const z=document.getElementById('joystickZone');const t=document.getElementById('touch');return {touch:t&&getComputedStyle(t).display,joy:z&&z.getBoundingClientRect().width,run:!!document.getElementById('runBtn')||!!document.querySelector('[id*=run i]'),interact:!!document.querySelector('[id*=interact i]')}});
await p.screenshot({path:`${S}/shots/40-mobile-${name}.png`});
const a=await st();
const box=await p.$eval('#joystickZone',e=>{const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
const cdp=await ctx.newCDPSession(p);
const tp=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
await tp('touchStart',box.x,box.y);for(let i=1;i<=6;i++){await tp('touchMove',box.x-8*i,box.y);await p.waitForTimeout(30)}
await p.waitForTimeout(800);await tp('touchEnd');await p.waitForTimeout(200);
const c=await st();
// tap-to-walk on canvas
const r=await p.evaluate(()=>{const r=C.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height}});const sc=Math.min(r.w/1536,r.h/1024);
const gx=948,gy=560;await p.touchscreen.tap(r.l+(r.w-1536*sc)/2+gx*sc,r.t+(r.h-1024*sc)/2+gy*sc);await p.waitForTimeout(4000);
const d=await st();const bubble=await p.evaluate(()=>!document.getElementById('lBubble').hidden);
console.log(name,{viewport:dev.viewport,loadMs,approxBytesWithLength:bytes,touchUI:touchVis,start:a,afterJoystickLeft:c,afterTapCat:d,catBubbleOpen:bubble,errs});
await p.screenshot({path:`${S}/shots/41-mobile-${name}-after.png`});
await ctx.close()}
await b.close()})();
