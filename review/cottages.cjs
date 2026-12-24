const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{let p=await b.newPage({viewport:{width:1100,height:720}});p.setDefaultTimeout(95000);
let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
await p.addInitScript(()=>{let r=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:r(f)});
await p.goto(require('url').pathToFileURL(require('path').resolve('app/index.html')).href+'#test');
let ready=async()=>p.waitForFunction(()=>window.HUSHWATER_TEST);await ready();
const run=await p.evaluate(()=>{
const t=HUSHWATER_TEST,ok=(c,msg)=>{if(!c)throw Error(msg)},s=t.state;t.startSolo();document.querySelector('#skipStory')?.click();
let count=0;for(const h of [...t.houses,t.spawnBuildPiece('hut',10,14,.7)]){
const d=h.userData.house,c=Math.cos(d.rot),v=Math.sin(d.rot),go=(x,z)=>{t.teleport(d.worldX+c*x-v*z,d.worldZ+v*x+c*z);t.updatePlayer(.016)};
go(0,d.hz+.95);ok(t.nearestHouseDoor()?.house===h,'door '+count);let yaw=s.cameraYaw;t.interact();ok(s.insideHouse&&s.houseInterior===h&&d.interior.visible,'enter '+count);
const a=t.camera.position.clone();go(-2.55*d.scale,-1.72*d.scale+1.66);ok(t.nearest?.kind==='bed','bed '+count);ok(a.distanceTo(t.camera.position)<.001,'camera drift');
if(d.interiorChest){go(d.interiorChest.localX,d.interiorChest.localZ+1.47);ok(t.canReachChest(d.interiorChest)&&t.nearest?.kind==='chest','chest '+count);t.interact();const items=s.chestData.items,key=Object.keys(items).find(k=>items[k]>0),n=items[key];ok(n>0,'starter supplies');t.chestTransfer(key,'take',1);ok(items[key]===n-1,'take');t.chestTransfer(key,'store',1);ok(items[key]===n,'store');window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));if(s.chestData)document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));ok(!s.paused&&!s.chestData,'close chest')}
go(d.stairsLocal.x+2,d.stairsLocal.z);ok(t.nearest?.kind==='stairs','stairs '+count);t.interact();ok(s.houseFloor===1&&!d.interior.visible&&d.loftInterior.visible,'ascend');ok(!t.canReachChest(d.interiorChest),'loft chest');
for(const x of [-50,50])for(const z of [-50,50]){go(x,z);const dx=t.player.x-d.worldX,dz=t.player.z-d.worldZ;ok(Math.abs(dx*c+dz*v)<d.interiorW*.41&&Math.abs(dz*c-dx*v)<d.interiorD*.38,'bounds');ok(t.player.y===.15,'floor')}
go(-2*d.scale,-.9*d.scale+1.65);ok(t.nearest?.kind==='bed','loft bed');go(d.loftStairsLocal.x+2,d.loftStairsLocal.z);t.interact();ok(!s.houseFloor&&d.interior.visible,'return');
go(0,d.interiorD/2-.88);t.interact();ok(!s.insideHouse&&s.cameraYaw===yaw&&!d.interior.visible&&!d.loftInterior.visible&&!t.canReachChest(d.interiorChest),'exit '+count);count++}
return count});console.log('cottage visits',run);assert(run>=17);assert.deepEqual(errors,[])
}finally{await b.close()}})()