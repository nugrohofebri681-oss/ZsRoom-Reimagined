const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1536,height:1024}});
const errs=[],fails=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(2500);
// Laptop: keyboard walk to desk zone then E
await p.evaluate(()=>{P.x=560;P.y=740;P.dir='left'});
for(let i=0;i<4;i++){await p.keyboard.press('KeyE');await p.waitForTimeout(400)}
const lap=await p.evaluate(()=>document.getElementById('zilaLaptop').classList.contains('on'));console.log('laptop open',lap);
await p.screenshot({path:S+'/shots/50-laptop.png'});
const apps=await p.evaluate(()=>Object.entries(ZILA_APPS));const res=[];
for(const [name,url] of apps){const r=await p.request.get('http://localhost:8765/'+url);res.push(r.status()+' '+url)}
console.log('apps',res);
await p.evaluate(()=>openZApp('DEAR ZILA'));await p.waitForTimeout(1500);
const fr=p.frames().find(f=>f.url().includes('dear-zila'));console.log('app iframe loaded',!!fr,fr&&(await fr.title()));
await p.screenshot({path:S+'/shots/51-app.png'});
await p.evaluate(()=>closeLaptop());await p.waitForTimeout(400);
// Makeup: vanity
await p.evaluate(()=>{P.x=792;P.y=450;P.dir='up';P.pose='stand';dialog=null});
for(let i=0;i<3;i++){await p.keyboard.press('KeyE');await p.waitForTimeout(400)}
const mk=await p.evaluate(()=>({bubble:!document.getElementById('lBubble').hidden,tools:document.querySelectorAll('#mTools button').length,canvas:!!document.getElementById('mCanvas')}));console.log('makeup',mk);
if(mk.tools){await p.click('#mTools button:nth-child(5)');await p.waitForTimeout(300);const t=await p.$('#mTargets *');if(t)await t.click().catch(()=>{});await p.waitForTimeout(500)}
await p.screenshot({path:S+'/shots/52-makeup.png'});
// cek-file page
const ck=await b.newPage();await ck.goto('http://localhost:8765/cek-file.html');await ck.waitForTimeout(4000);console.log('cek-file text:',(await ck.innerText('body')).replace(/\s+/g,' ').slice(0,400));
console.log('errors',errs,'fails',fails);await b.close()})();
