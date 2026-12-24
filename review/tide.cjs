const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{let p=await b.newPage({viewport:{width:1100,height:720}});p.setDefaultTimeout(95000);
let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
await p.addInitScript(()=>{let r=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:r(f)});
await p.goto(require('url').pathToFileURL(require('path').resolve('app/index.html')).href+'#test');
let ready=async()=>p.waitForFunction(()=>window.HUSHWATER_TEST);await ready();
p.on('console',m=>{if(m.type()==='log')console.log(m.text())});
await p.evaluate(()=>{
const t=HUSHWATER_TEST,s=t.state,ok=(v,k)=>{if(!v)throw Error(k)};
t.startSolo();ok(document.querySelector('#skipStory'),'story');document.querySelector('#nextStory').click();document.querySelector('#skipStory').click();
for(let h of t.houses){let d=h.userData.house,x=d.worldX,z=d.worldZ;t.teleport(x-Math.sin(d.rot)*(d.hz+.8),z+Math.cos(d.rot)*(d.hz+.8));ok(t.nearestHouseDoor()?.house===h&&!t.standingInWater(),'door');console.log([x,z,t.nearestHouseDoor()?.house===h,t.standingInWater(),t.allResources.filter(r=>Math.hypot(x-r.x,z-r.z)<5).map(r=>r.kind)].join('/'))}
let q=t.resolvePosition(12,8);ok(Math.hypot(q.x-12,q.z-8)>.5,'rock');let n=0;t.scene.traverse(o=>{if(o.name==='Folded ridge')n++});ok(n===8,'ridges');
t.updateWildlife(.016);let m=t.wildlife.find(w=>w.game),dog=t.wildlife.find(w=>w.kind==='dog');Object.assign(s.inventory,{stoneAxe:1,fishingRod:1,bone:0});t.teleport(dog.x,dog.z);t.interact();ok(!dog.claimed,'free dog');
let f=s.inventory.food;t.teleport(m.x,m.z);t.interact();ok(s.inventory.food===f+2&&s.inventory.bone===1,'hunt '+t.nearest?.kind);t.teleport(dog.x,dog.z);t.interact();ok(dog.claimed&&!s.inventory.bone,'claim '+t.nearest?.kind);
for(let [x,z] of [[18,-110],[17,-6],[-106,0]]){t.teleport(x,z);let count=s.inventory.fish;t.castLine();ok(s.fishing,'cast '+x);s.fishTimer=0;t.updateFishing(.01);t.updateFishing(s.bite.duration*.5-.01);t.interact();ok(s.inventory.fish===count+1&&s.streak,'catch')}
t.saveRound();for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(localStorage.getItem(k).includes('"prologueSeen"')){const data=JSON.parse(localStorage.getItem(k));delete data.prologueSeen;localStorage.setItem(k,JSON.stringify(data))}}
});await p.reload();await ready();await p.evaluate(()=>{HUSHWATER_TEST.startSolo();if(!HUSHWATER_TEST.wildlife.some(w=>w.claimed)||document.querySelector('#skipStory'))throw Error('repeat')});assert.deepEqual(errors,[]);console.log('pass')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})