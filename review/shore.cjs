const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{let p=await b.newPage({viewport:{width:1100,height:720}});p.setDefaultTimeout(95000);
let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
await p.addInitScript(()=>{let r=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:r(f)});
await p.goto(require('url').pathToFileURL(require('path').resolve('app/index.html')).href+'#test');
let ready=async()=>p.waitForFunction(()=>window.HUSHWATER_TEST);await ready();
const run=await p.evaluate(()=>{
const t=HUSHWATER_TEST,ok=(c,msg)=>{if(!c)throw Error(msg)},s=t.state;t.startSolo();document.querySelector('#skipStory')?.click();t.openInventory();let slots=document.querySelectorAll('.inventorySlot');slots[0].click();document.querySelector('#beltRow button').click();ok(s.hotbar[0]&&s.hotbar.filter(Boolean).length===1,'assign');t.closeInventory();
for(const [x,z] of [[84,-68],[-60,-89],[50,95]]){const house=t.houses.find(h=>h.userData.house.worldX===x&&h.userData.house.worldZ===z);ok(house,'new cottage');let d=house.userData.house;t.teleport(x-Math.sin(d.rot)*(d.hz+.8),z+Math.cos(d.rot)*(d.hz+.8));ok(t.nearestHouseDoor()?.house===house&&!t.standingInWater()&&!t.isWaterPoint(x,z),'dry doorstep');t.enterHouse(t.nearestHouseDoor());ok(s.insideHouse,'go indoors');t.exitHouse()}
for(let i=0;i<400;i++){t.updateVillagers(.1);const moss=t.villagers.find(v=>v.id==='moss');ok(Math.hypot(moss.x-17,moss.z+13)>6.1,'Moss wet')}
console.log('dry patrol + three entrances');t.teleport(101,14);ok(!t.standingInWater(),'dry');t.updateBrineLauncher(1);ok(!t.hostiles.some(m=>m.temporary),'lurker');
t.teleport(132,14);ok(t.standingInWater(),'open sea');t.teleport(1,3);
const rand=Math.random;
for(const r of [.01,.99]){Math.random=()=>r;s.fishing=true;s.fishTimer=0;s.fishBite=false;t.updateFishing(.01);ok(r>.5?s.bite.kg>5&&s.bite.low>.36:s.bite.kg<1&&s.bite.high>.7,'fish');s.fishReelPhase=.5;t.catchFish()}Math.random=rand;
Object.assign(s.inventory,{plank:8,metal:5,wood:5,fiber:3,stone:6,scrap:4,ore:1,coal:1,glass:1});
const h=t.spawnBuildPiece('hut',12,13),d=h.userData.house;
t.enterHouse({house:h,rect:{}});t.openHomeDesigner();ok(!homeScreen.classList.contains('hidden'),'open');
for(let id of ['stairs','plant']){homeFurniturePiece.value=id;t.startHomeGhost(id);t.arrangeHomeFurniture(.45,0);t.placeHomeFurniture();ok(d.movableFurniture[id].position.x===.45,id)}
ok(Math.abs(d.stairsLocal.x-2.8)<.01,'stairs hitbox');
for(let id of ['chair','lamp','locker','kiln','kiln'])t.craftHome(id);
ok(s.inventory.ore===0&&s.inventory.coal===0&&d.interiorChest&&d.homeStyle.crafted.length===4,'workshop');
guest.selectedIndex=1;facade.value='sun';t.changeHomeStyle();ok(d.visitor&&d.homeStyle.facade==='sun','visitor');
t.useHouseStairs();const q=t.resolvePosition(12-2*d.scale,13-.9*d.scale);ok(q.blockedX||q.blockedZ,'loft bed collision');const free=t.resolvePosition(12-3.7*d.scale,13+1.8*d.scale);ok(!free.blockedX&&!free.blockedZ,'open loft floor');t.useHouseStairs();
t.saveRound();return [d.visitor.id,d.homeId,JSON.parse(localStorage.getItem('hushwater.profile')).round.builds.length,d.shell.children.filter(m=>m.isInstancedMesh).map(m=>m.userData.wallSlots?.length)]});
console.log(run);await p.reload();await ready();
assert(await p.evaluate(()=>{let t=HUSHWATER_TEST;t.startSolo();return !!t.state.hotbar[0]&&t.builds.some(b=>b.kind==='hut'&&b.homeStyle.crafted.length===4&&b.group.userData.house.visitor)}));assert.deepEqual(errors,[])
}finally{await b.close()}})()