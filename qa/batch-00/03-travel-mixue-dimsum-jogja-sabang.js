const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1536,height:1024}});
const errs=[],fails=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
p.on('requestfailed',r=>fails.push(r.url()+' '+r.failure().errorText));p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(2500);
const st=()=>p.evaluate(()=>({map:currentMap,x:Math.round(P.x),y:Math.round(P.y),travel:travelMenuOpen,busy:travelBusy,dialog:!!dialog}));
const visBtns=()=>p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>0).map(e=>e.id||e.textContent.trim().slice(0,30)));
for(const dest of (process.argv[3]||"mixue,dimsum,jogja,sabang,bromo,bali").split(",")){
  await p.evaluate(()=>openTravelMenu());await p.waitForTimeout(400);
  const t0=Date.now();
  await p.click(`.travelChoice[onclick*="'${dest}'"]`);
  // wait until transition completes
  let s;for(let i=0;i<160;i++){await p.waitForTimeout(500);s=await st();if(!s.busy&&(s.map===dest||dest==='bali'))break}
  await p.waitForTimeout(1500);
  await p.screenshot({path:`${S}/shots/10-${dest}-arrive.png`});
  console.log(dest,'after',((Date.now()-t0)/1000).toFixed(1)+'s',JSON.stringify(await st()),'buttons:',(await visBtns()).slice(0,14).join(' | '));
  // try to get through story overlays
  for(const sel of ['#jPauseBtn','#jSkip','#sPauseBtn','#sSkip']){const el=await p.$(sel);if(el&&await el.isVisible()){await el.click();await p.waitForTimeout(600)}}
  if(dest==='bromo'){for(let i=0;i<80;i++){const ov=await p.evaluate(()=>B.mode);if(!ov)break;const btn=await p.$('#bOverlay button:not([data-bclose])');if(btn)await btn.click().catch(()=>{});else await p.keyboard.press('KeyE');await p.waitForTimeout(150)}}
  await p.waitForTimeout(3000);
  console.log('  settled',JSON.stringify(await st()));
  await p.screenshot({path:`${S}/shots/11-${dest}-play.png`});
  if(dest==='bali'){const f=p.frames().find(f=>f.url().includes('bali.html'));console.log('  bali frame',!!f, f&&await f.evaluate(()=>({loc,x:P.x,y:P.y,modal})));
    if(f){await f.evaluate(()=>{for(const k in keys)delete keys[k];});
      for(let i=0;i<40&&await f.evaluate(()=>modal);i++){await f.click('#buttons button').catch(()=>{});await p.waitForTimeout(150)}
      await p.screenshot({path:`${S}/shots/12-bali-play.png`});
      await f.evaluate(()=>{}).catch(()=>{});
      await p.keyboard.down('ArrowLeft');await p.waitForTimeout(700);await p.keyboard.up('ArrowLeft');
      console.log('  bali after walk',await f.evaluate(()=>({loc,x:Math.round(P.x),y:Math.round(P.y),modal})));
      await f.click('#back');await p.waitForTimeout(300);await f.click('#buttons button');await p.waitForTimeout(1500);
      console.log('  back from bali',JSON.stringify(await st()),'frame still?',p.frames().some(f=>f.url().includes('bali.html')));
    }
  } else {
    // walk test in map
    const a=await st();await p.keyboard.down('ArrowRight');await p.waitForTimeout(600);await p.keyboard.up('ArrowRight');const c=await st();console.log('  walk right dx=',c.x-a.x);
    // return home through travel overlay
    await p.evaluate(()=>openTravelMenu());await p.waitForTimeout(400);
    await p.click(`.travelChoice[onclick*="'room'"]`).catch(e=>console.log('  no room btn',e.message.slice(0,80)));
    for(let i=0;i<160;i++){await p.waitForTimeout(500);const s=await st();if(!s.busy&&s.map==='room')break;for(const sel of ['#jNext','#sNext','#bOverlay button:not([data-bclose])']){const e=await p.$(sel);if(e&&await e.isVisible())await e.click().catch(()=>{})}}
    console.log('  back',JSON.stringify(await st()));
  }
}
console.log('errors',errs,'fails',fails);await b.close();})();
