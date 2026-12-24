const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
async function open(){
const p=await b.newPage({viewport:{width:640,height:480}});p.on('pageerror',e=>console.log(e.message));
await p.goto(pathToFileURL(require('path').resolve('app/index.html')).href+'#test');
await p.waitForFunction(()=>window.HUSHWATER_TEST&&document.querySelector('#loading.hidden'));
return p;
}
const [h,g]=await Promise.all([open(),open()]);
await h.evaluate(()=>{hostButton.click();playerName.value='Riffraff';browserRoomButton.click()});
await h.waitForFunction(()=>HUSHWATER_TEST.state.connected,null,{timeout:30000});
await h.evaluate(()=>document.querySelector('#skipStory')?.click());const code=await h.evaluate(()=>HUSHWATER_TEST.state.room);
await g.evaluate(code=>{joinButton.click();roomCode.value=code;playerName.value='Riffraff';browserRoomButton.click()},code);
await g.waitForFunction(()=>HUSHWATER_TEST.state.connected&&HUSHWATER_TEST.remotes.size===1,null,{timeout:30000});
await g.evaluate(()=>document.querySelector('#skipStory')?.click());assert.equal(await g.evaluate(()=>HUSHWATER_TEST.state.host),false);
assert.equal(await h.evaluate(()=>HUSHWATER_TEST.remotes.size),1);
console.log('Live PeerJS same-name room joined, both avatars registered');
await h.evaluate(()=>{const t=HUSHWATER_TEST;t.spawnBuildPiece('hut',t.player.x+3,t.player.z);});
await g.waitForFunction(()=>HUSHWATER_TEST.builds.some(b=>b.kind==='hut'));
for(const p of [h,g])await p.evaluate(()=>{const t=HUSHWATER_TEST;t.enterHouse({house:t.builds.find(b=>b.kind==='hut').group,rect:{}});t.sendState(.1)});
for(const p of [h,g])await p.waitForFunction(()=>{const t=HUSHWATER_TEST,a=[...t.remotes.values()][0];return a?.roomKey===t.roomKey()&&!!a.roomKey&&a.group.visible});
console.log('Both players in the same room and visible');
assert(await g.evaluate(()=>{const t=HUSHWATER_TEST;t.openHomeDesigner();return homeScreen.classList.contains('hidden')&&!t.ownerCanEdit(t.state.houseInteriorData)}));
await h.evaluate(()=>{const t=HUSHWATER_TEST;t.openHomeDesigner();facade.value='clay';t.changeHomeStyle();homeFurniturePiece.value='plant';t.startHomeGhost('plant');t.arrangeHomeFurniture(.45,0);t.placeHomeFurniture()});
await g.waitForFunction(()=>{const d=HUSHWATER_TEST.state.houseInteriorData;return d.homeStyle.facade==='clay'&&d.movableFurniture.plant.position.x===.45});
await g.evaluate(()=>HUSHWATER_TEST.useHouseStairs());
await h.waitForFunction(()=>![...HUSHWATER_TEST.remotes.values()][0].group.visible);
await h.evaluate(()=>{const t=HUSHWATER_TEST;t.closeHomeDesigner();t.exitHouse()});
await g.evaluate(()=>{const t=HUSHWATER_TEST;t.exitHouse();t.guideHome();const d=t.state.guideLot;t.enterHouse({house:d.shell,rect:{}});t.sendState(.1);t.requestLot()});
await g.waitForFunction(()=>HUSHWATER_TEST.currentPlayerHome()?.address);
const addr=await g.evaluate(()=>HUSHWATER_TEST.currentPlayerHome().address);
await h.waitForFunction(addr=>HUSHWATER_TEST.houses.some(h=>h.userData.house.address===addr&&h.userData.house.owner),addr);
assert(await h.evaluate(addr=>{const t=HUSHWATER_TEST,d=t.houses.find(h=>h.userData.house.address===addr).userData.house;t.enterHouse({house:d.shell,rect:{}});t.requestLot();return !t.ownerCanEdit(d)},addr));
await g.evaluate(()=>{const t=HUSHWATER_TEST;t.openHomeDesigner();facade.value='sun';t.changeHomeStyle()});
await h.waitForFunction(()=>HUSHWATER_TEST.state.houseInteriorData.homeStyle.facade==='sun');
console.log('Shared cottage claim, second owner rejection and edits passed');
console.log('Cottage ownership, live edits and separate floors passed');
}finally{await b.close()}
})()