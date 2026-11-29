const {chromium}=require('playwright');
const S=process.argv[2];
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1536,height:1024}});
const errs=[],fails=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
p.on('requestfailed',r=>fails.push(r.url()+' '+r.failure().errorText));p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(3000);
const st=()=>p.evaluate(()=>({map:currentMap,x:Math.round(P.x),y:Math.round(P.y),dir:P.dir,pose:P.pose,dialog:dialog&&dialog[di]}));
console.log('start',await st());
await p.screenshot({path:S+'/shots/01-room.png'});
// overlays visible at start?
console.log('visible overlays',await p.evaluate(()=>[...document.querySelectorAll('section,[id$=Overlay],[id$=Menu]')].filter(e=>e.offsetParent&&getComputedStyle(e).display!=='none'&&!e.hidden).map(e=>e.id).slice(0,20)));
await p.keyboard.down('ArrowLeft');await p.waitForTimeout(600);await p.keyboard.up('ArrowLeft');console.log('after left',await st());
await p.keyboard.down('ArrowUp');await p.waitForTimeout(3000);await p.keyboard.up('ArrowUp');console.log('after long up (collision)',await st());
await p.keyboard.down('ArrowDown');await p.waitForTimeout(800);await p.keyboard.up('ArrowDown');
console.log('errors',errs,'fails',fails);
await b.close();})();
