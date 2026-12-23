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
const code=await h.evaluate(()=>HUSHWATER_TEST.state.room);
await g.evaluate(code=>{joinButton.click();roomCode.value=code;playerName.value='Riffraff';browserRoomButton.click()},code);
await g.waitForFunction(()=>HUSHWATER_TEST.state.connected&&HUSHWATER_TEST.remotes.size===1,null,{timeout:30000});
assert.equal(await g.evaluate(()=>HUSHWATER_TEST.state.host),false);
assert.equal(await h.evaluate(()=>HUSHWATER_TEST.remotes.size),1);
console.log('Live PeerJS same-name room joined, both avatars registered');
}finally{await b.close()}
})()