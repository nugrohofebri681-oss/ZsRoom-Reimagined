const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1536,height:1024}});
const errs=[],fails=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});p.on('requestfailed',r=>fails.push(r.url()));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(2500);
const st=()=>p.evaluate(()=>({map:currentMap,x:Math.round(P.x),y:Math.round(P.y),busy:travelBusy,bmode:B.mode}));
const vis=async sel=>{const e=await p.$(sel);return e&&await e.isVisible()?e:null};
// BROMO
await p.evaluate(()=>openTravelMenu());await p.waitForTimeout(300);await p.click(`.travelChoice[onclick*="'bromo'"]`);
for(let i=0;i<120;i++){await p.waitForTimeout(400);const s=await st();if(i%10==0)console.log("  t",i,JSON.stringify(s));if(s.map==='bromo'&&!s.bmode&&!s.busy)break;
  let e=await vis('#bSkip');if(e){await e.click({timeout:1500}).catch(()=>{});continue}
  await p.evaluate(()=>{const b=[...document.querySelectorAll('#bOverlay button:not([data-bclose])')].find(b=>!b.disabled&&b.offsetParent);b&&b.click()});}
await p.waitForTimeout(1500);console.log('bromo',JSON.stringify(await st()));await p.screenshot({path:S+'/shots/30-bromo.png'});
let a=await st();await p.keyboard.down('ArrowUp');await p.waitForTimeout(600);await p.keyboard.up('ArrowUp');let c=await st();console.log(' walk up dy=',c.y-a.y);
await p.evaluate(()=>openTravelMenu());await p.waitForTimeout(300);await p.click(`.travelChoice[onclick*="'room'"]`);
for(let i=0;i<120;i++){await p.waitForTimeout(400);const s=await st();if(s.map==='room'&&!s.busy&&!s.bmode)break;let e=await vis('#bSkip');if(e){await e.click({timeout:1500}).catch(()=>{});continue}await p.evaluate(()=>{const b=[...document.querySelectorAll('#bOverlay button:not([data-bclose])')].find(b=>!b.disabled&&b.offsetParent);b&&b.click()})}
console.log(' back',JSON.stringify(await st()));
// BALI
await p.evaluate(()=>openTravelMenu());await p.waitForTimeout(300);await p.click(`.travelChoice[onclick*="'bali'"]`);await p.waitForTimeout(3000);
const f=p.frames().find(f=>f.url().includes('bali.html'));console.log('bali iframe',!!f);
for(let i=0;i<60&&await f.evaluate(()=>modal);i++){const btns=await f.$$('#buttons button');if(btns.length)await btns[0].click({timeout:1500}).catch(()=>{});await p.waitForTimeout(200)}
await p.waitForTimeout(1500);console.log(' bali state',await f.evaluate(()=>({loc,x:Math.round(P.x),y:Math.round(P.y),modal})));await p.screenshot({path:S+'/shots/31-bali.png'});
await p.keyboard.down('ArrowLeft');await p.waitForTimeout(700);await p.keyboard.up('ArrowLeft');
console.log(' bali after walk',await f.evaluate(()=>({loc,x:Math.round(P.x),y:Math.round(P.y)})));
await f.click('#route');await p.waitForTimeout(400);await f.click('[data-route="ubud"]').catch(e=>console.log(' route err',e.message.slice(0,60)));
for(let i=0;i<30&&await f.evaluate(()=>modal);i++){const btns=await f.$$('#buttons button');if(btns.length)await btns[0].click({timeout:1500}).catch(()=>{});await p.waitForTimeout(200)}
await p.waitForTimeout(1200);console.log(' bali after route',await f.evaluate(()=>({loc,modal})));await p.screenshot({path:S+'/shots/32-bali-ubud.png'});
await f.click('#back');await p.waitForTimeout(400);await f.click('#buttons button');await p.waitForTimeout(2000);
console.log(' back from bali',JSON.stringify(await st()),'iframe gone',!p.frames().some(f=>f.url().includes('bali.html')));
console.log('errors',errs,'fails',fails);await b.close()})();
