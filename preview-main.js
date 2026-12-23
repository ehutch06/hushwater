const {app,BrowserWindow}=require('electron'),path=require('path');
app.setPath('userData',path.join(process.argv.includes('--fieldwork-test')?process.cwd():app.getPath('appData'),'Hushwater-Fieldwork-Preview'));
const test=process.argv.includes('--fieldwork-test');
let win;
app.whenReady().then(()=>{
 win=new BrowserWindow({title:'Hushwater - Fieldwork preview',width:1440,height:900,minWidth:960,minHeight:600,backgroundColor:'#193e48',show:false,autoHideMenuBar:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 if(!test)win.once('ready-to-show',()=>win.show());
 win.loadFile(path.join(__dirname,'app/index.html'),{hash:test?'test':''}).then(async()=>{
 if(!test)return;
 const result=await win.webContents.executeJavaScript(`(async()=>{const t=HUSHWATER_TEST;t.startSolo();t.update(.016);await new Promise(r=>setTimeout(r,1300));return [t.state.stage,t.resources.length,t.player.legs[0].children.length,t.state.style]})()`);
 require('fs').writeFileSync(path.resolve('check.json'),JSON.stringify(result));app.quit()
 }).catch(e=>{require('fs').writeFileSync(path.resolve('check.json'),String(e.message));app.exit(2)});
 if(test)setTimeout(()=>app.exit(3),60000);
});
app.on('window-all-closed',()=>app.quit());