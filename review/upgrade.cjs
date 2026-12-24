const { _electron }=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto'),path=require('path'),cp=require('child_process');
async function read(url){let r=await fetch(url);assert(r.ok,url+' '+r.status);return Buffer.from(await r.arrayBuffer())}
async function main(){
assert(process.env.GITHUB_ACTIONS==='true'&&process.env.RUNNER_ENVIRONMENT==='github-hosted');
const base='https://github.com/ehutch06/hushwater/releases/download/v1.4.0/';
const name='Hushwater-Setup-1.4.0.exe',old=await read(base+name),meta=(await read(base+'latest.yml')).toString();
assert(meta.includes(crypto.createHash('sha512').update(old).digest('base64')));
const target=path.join(process.env.RUNNER_TEMP,'HushwaterTest'),oldPath=target+'-old.exe';
fs.writeFileSync(oldPath,old);
for(const v of ['1.4.0','1.5.0']){
console.log('Installing',v);
cp.execFileSync(v==='1.4.0'?oldPath:path.resolve('dist/Hushwater-Setup-1.5.0.exe'),['/S','/D='+target],{timeout:120000});
const app=await _electron.launch({executablePath:path.join(target,'Hushwater.exe'),timeout:45000});
try{
assert.equal(await app.evaluate(({app})=>app.getVersion()),v);
const page=await app.firstWindow({timeout:45000});
await page.waitForSelector('#soloButton',{state:'attached',timeout:45000});
if(v==='1.4.0') await page.evaluate(()=>localStorage.setItem('upgrade-test','preserved'));
else {assert.equal(await page.evaluate(()=>localStorage.getItem('upgrade-test')),'preserved');assert.equal(await page.evaluate(()=>typeof window.Peer),'function');await page.waitForFunction(()=>document.querySelector('#loading.hidden'),null,{timeout:50000});}
console.log(v,'ready');
}finally{await app.close()}
}}
main().catch(e=>{console.error(e);process.exitCode=1});
