// Visual parity: OG maps rendered by og-baseline (port 8766) vs this build (8765).
const {chromium}=require('playwright');const OUT=process.argv[2];const {PNG}=(()=>{try{return require('pngjs')}catch{return {}}})();
(async()=>{
const b=await chromium.launch();
async function shoot(port,map){
  const p=await b.newPage({viewport:{width:1536,height:1024},reducedMotion:'reduce'});
  await p.goto(`http://localhost:${port}/index.html`);await p.waitForTimeout(2500);
  if(map!=='room'){await p.evaluate(m=>dsSwitch(m),map);await p.waitForTimeout(4000);}
  await p.evaluate(()=>{P.x=Math.round(P.x);P.y=Math.round(P.y);P.moving=false;P.frame=0});await p.waitForTimeout(300);
  const buf=await p.locator('#game').screenshot({path:`${OUT}/parity-${map}-${port}.png`});
  const info=await p.evaluate(()=>({map:currentMap,x:P.x,y:P.y}));await p.close();return {buf,info};
}
const res=[];
for(const map of ['room','mixue','dimsum','jogja','sabang']){
  const a=await shoot(8766,map),c=await shoot(8765,map);
  // compare via a page canvas to avoid extra deps
  const p=await b.newPage();
  const diff=await p.evaluate(async([x,y])=>{const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+s});const [i1,i2]=await Promise.all([load(x),load(y)]);
    const c=document.createElement('canvas');c.width=i1.width;c.height=i1.height;const g=c.getContext('2d');g.drawImage(i1,0,0);const d1=g.getImageData(0,0,c.width,c.height).data;g.clearRect(0,0,c.width,c.height);g.drawImage(i2,0,0);const d2=g.getImageData(0,0,c.width,c.height).data;
    let n=0,max=0;for(let k=0;k<d1.length;k+=4){const m=Math.max(Math.abs(d1[k]-d2[k]),Math.abs(d1[k+1]-d2[k+1]),Math.abs(d1[k+2]-d2[k+2]));if(m>0)n++;if(m>max)max=m}return {w:i1.width,h:i1.height,same:i1.width===i2.width&&i1.height===i2.height,diffPixels:n,maxChannelDelta:max}},[a.buf.toString('base64'),c.buf.toString('base64')]);
  await p.close();
  res.push({map,baseline:a.info,build:c.info,...diff});console.log(map,JSON.stringify(a.info),JSON.stringify(c.info),JSON.stringify(diff));
}
await b.close()})();
