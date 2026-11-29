const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1536,height:1024}});
const errs=[],fails=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
p.on('requestfailed',r=>fails.push(r.url()+' '+r.failure().errorText));p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(2500);
const st=()=>p.evaluate(()=>({map:currentMap,x:Math.round(P.x),y:Math.round(P.y),pose:P.pose,dialog:dialog&&dialog[di],travel:travelMenuOpen,busy:travelBusy}));
const clickGame=async(gx,gy)=>{const r=await p.evaluate(()=>{const r=C.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height}});const sc=Math.min(r.w/1536,r.h/1024);await p.mouse.click(r.l+(r.w-1536*sc)/2+gx*sc,r.t+(r.h-1024*sc)/2+gy*sc)};
const waitIdle=async(ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){const s=await st();if(!s.busy&&!s.dialog&&!s.travel)break;await p.waitForTimeout(300)}};
// interactions in room via click-to-walk
for(const [id,gx,gy] of [['cat',948,560],['wardrobe',1130,270],['vanity',800,290]]){
  await clickGame(gx,gy);await p.waitForTimeout(4500);
  const s=await st();const ui=await p.evaluate(()=>[...document.querySelectorAll('section,aside,div[id]')].filter(e=>!e.hidden&&e.offsetParent!==null&&getComputedStyle(e).position!=='static'&&/Menu|Bubble|Scene|Overlay|vMenu|lBubble/.test(e.id)).map(e=>e.id));
  console.log('click',id,JSON.stringify(s),'ui',ui);await p.screenshot({path:`${S}/shots/02-${id}.png`});
  // close things
  for(let i=0;i<6;i++){await p.keyboard.press('Escape');await p.keyboard.press('KeyE');await p.waitForTimeout(250)}
  await p.evaluate(()=>{for(const id of ['lClose','vMenuClose'])document.getElementById(id)?.offsetParent&&document.getElementById(id).click()});
  await p.waitForTimeout(500);console.log('  after close',JSON.stringify(await st()));
}
// door -> travel
await clickGame(752,790);await p.waitForTimeout(5000);
console.log('door',JSON.stringify(await st()));await p.screenshot({path:S+'/shots/03-travel-menu.png'});
const dests=await p.evaluate(()=>Object.keys(travelDestinations));console.log('destinations',dests);
console.log('errors',errs,'fails',fails);await b.close();})();
