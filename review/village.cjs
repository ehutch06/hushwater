const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{let p=await b.newPage({viewport:{width:1100,height:720}});p.setDefaultTimeout(95000);
p.on('console',m=>console.log(m.text()));let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
await p.addInitScript(()=>{let r=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:r(f)});
await p.goto(require('url').pathToFileURL(require('path').resolve('app/index.html')).href+'#test');
let ready=async()=>p.waitForFunction(()=>window.HUSHWATER_TEST);await ready();
const run=await p.evaluate(()=>{
const t=HUSHWATER_TEST,ok=(c,msg)=>{if(!c)throw Error(msg)},s=t.state;t.startSolo();document.querySelector('#skipStory')?.click();

for(const v of t.villagers)ok(Math.hypot(v.routes.route.at(-1).x-v.homeX,v.routes.route.at(-1).z-v.homeZ)<1,'work '+v.id);
ok(new Set(t.villagers.map(v=>v.house)).size===9,'residents');
let wet=[],jump=[],today={};
for(let i=0;i<2400;i++){
 t.setClock(i/10);t.updateVillagers(.1);
 for(const v of t.villagers){
 if(!v.indoors&&t.isWaterPoint(v.x,v.z))wet.push([v.id,i]);
 if(today[v.id]?.out&&!v.indoors&&Math.hypot(v.x-today[v.id].x,v.z-today[v.id].z)>1)jump.push([v.id,i]);
 today[v.id]={x:v.x,z:v.z,out:!v.indoors};
 if(i===410&&v.id==='luma')ok(v.house.swing.rotation.y>1&&!v.house.addressPlate.visible,'door swing');if(i===2300)ok(v.indoors,'night '+v.id);if(i===990)ok(!v.indoors,'day '+v.id);
 }
}
console.log('wet',wet.slice(0,5),'jump',jump.slice(0,5));ok(!wet.length&&!jump.length,'paths');
let v=t.villagers[0];t.enterHouse({house:v.house.shell,rect:{}});t.updateVillagers(0);ok(v.avatar.group.visible,'visible at home');t.requestLot();ok(!v.house.owner,'resident protected');t.teleport(v.x,v.z);ok(t.nearest?.kind==='villager','talk');t.exitHouse();
t.guideHome();ok(s.guideLot,'vacancy');let d=s.guideLot;t.teleport(d.porch.x,d.porch.z);t.interact();ok(s.houseInteriorData===d,'enter vacant');
document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyB',key:'b',bubbles:true}));ok(d.owner==='solo'&&t.currentPlayerHome()===d,'claim');
t.openHomeDesigner();ok(!homeScreen.classList.contains('hidden'),'decorate');facade.value='clay';t.changeHomeStyle();t.closeHomeDesigner();t.exitHouse();t.saveRound();return d.address});
await p.reload();await ready();assert(await p.evaluate(id=>{const t=HUSHWATER_TEST;t.startSolo();return t.currentPlayerHome()?.address===id&&t.currentPlayerHome().homeStyle.facade==='clay'},run));assert.deepEqual(errors,[]);console.log('village pass')
}finally{await b.close()}})()