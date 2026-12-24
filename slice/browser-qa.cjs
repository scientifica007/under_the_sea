// Local/CI browser QA, Node >=22 and Chrome/Chromium. No runtime dependencies.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.UTS_QA_OUT||'qa-evidence'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'uts-browser-'));
fs.mkdirSync(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label,ms=15000){const end=Date.now()+ms;while(Date.now()<end){let r=await fn();if(r)return r;await wait(50)}throw Error('Timeout: '+label)}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.woff':'font/woff'};
const server=http.createServer((req,res)=>{try{let p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p!==root&&!p.startsWith(root+path.sep))throw Error('bad path');if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)}catch{res.writeHead(404);res.end('not found')}});
let proc,socket,seq=0,pending=new Map(),errors=[],failed=[],checks=[];
async function cmd(method,params={}){const id=++seq;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method))},method==='Runtime.evaluate'?60000:15000);pending.set(id,{resolve:r=>{clearTimeout(timer);resolve(r)},reject:e=>{clearTimeout(timer);reject(e)}});socket.send(JSON.stringify({id,method,params}))})}
async function ev(expression){const x=await cmd('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(x.exceptionDetails.exception?.description||x.exceptionDetails.text);return x.result.value}
async function assert(v,label){if(!v)throw Error(label);checks.push(label)}
async function screen(name){const r=await cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))}
async function nav(url){await cmd('Page.navigate',{url});await until(()=>ev('document.readyState==="complete" && location.href==='+JSON.stringify(url)).catch(()=>false),'navigation')}
const codes={ArrowRight:39,ArrowLeft:37,Space:32,KeyE:69,KeyF:70,Escape:27};
async function key(code,type){await cmd('Input.dispatchKeyEvent',{type,code,key:code==='Space'?' ':code.startsWith('Key')?code.slice(3).toLowerCase():code,windowsVirtualKeyCode:codes[code],nativeVirtualKeyCode:codes[code]})}
async function tap(code){await key(code,'keyDown');await wait(40);await key(code,'keyUp')}
async function walkTo(hint,dir='ArrowRight'){await key(dir,'keyDown');try{await until(()=>ev('document.getElementById("hint").textContent.includes('+JSON.stringify(hint)+')'),hint,18000)}finally{await key(dir,'keyUp')}await wait(120)}
async function dialogue(){let n=0;while(await ev('!document.getElementById("dialog").hidden')){if(++n>12)throw Error('dialogue loop');await tap('KeyE');await wait(90)}}
// No DeviceMetricsOverride here: native window manager and trusted pointer events.
async function nativeFullscreen(origin){
 await cmd('Page.bringToFront');
 const observed=[];
 const state=()=>ev('({active:!!document.fullscreenElement,enabled:document.fullscreenEnabled,pressed:document.getElementById("fullscreen")?.getAttribute("aria-pressed"),status:document.getElementById("screen-status")?.textContent,hidden:document.getElementById("screen-status")?.hidden,width:innerWidth,height:innerHeight,focus:document.hasFocus()})');
 async function click(id){
  const p=await ev('(()=>{const b=document.getElementById('+JSON.stringify(id)+');b.scrollIntoView({block:"nearest"});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,hit:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest("button")===b}})()');
  if(!p.hit)throw Error('Fullscreen control obstructed '+JSON.stringify(p));
  await cmd('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x,y:p.y});
  await cmd('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',buttons:1,clickCount:1});
  await cmd('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',buttons:0,clickCount:1});
 }
 async function roundtrip(name){
  await until(()=>ev('document.readyState==="complete"&&!!document.getElementById("fullscreen")'),'fullscreen page loaded');
  const before=await state();
  if(!before.enabled)throw Error(name+' Fullscreen API unavailable '+JSON.stringify(before));
  // A request promise and fullscreenElement can settle before the queued
  // fullscreenchange event. Await each actual event before the next gesture.
  await ev('window.__fullscreenEvents=[];for(const type of ["fullscreenchange","webkitfullscreenchange","fullscreenerror","webkitfullscreenerror"]){document.addEventListener(type,e=>window.__fullscreenEvents.push({type:e.type,active:!!(document.fullscreenElement||document.webkitFullscreenElement),error:e.type.toLowerCase().includes("error"),time:performance.now()}));}');
  const events=()=>ev('window.__fullscreenEvents');
  async function transition(active,after,label){
   try{
    await until(async()=>{
     const s=await state(),e=await events();
     if(e.some(x=>x.error)||(!s.hidden&&s.status))throw Error(label+' browser rejected request');
     return s.active===active&&s.pressed===String(active)&&e.slice(after).some(x=>!x.error&&x.active===active);
    },label,12000);
   }catch(e){throw Error(String(e)+' state='+JSON.stringify(await state())+' events='+JSON.stringify(await events()))}
   const result={state:await state(),events:await events()};
   console.log('FULLSCREEN_TRANSITION '+JSON.stringify({name,label,...result}));
   fs.writeFileSync(path.join(out,name+'-fullscreen-'+(active?'entry':'exit')+'.json'),JSON.stringify(result,null,2));
   return result;
  }
  await click('fullscreen');
  const entry=await transition(true,0,name+' actual native entry and event');
  const entered=entry.state;
  await screen(name+'-native-fullscreen');
  const count=(await events()).length;
  await click('fullscreen');
  const exit=await transition(false,count,name+' actual native exit and event');
  const exited=exit.state,recorded=exit.events;
  await assert(recorded.some(x=>x.active===true&&!x.error)&&recorded.slice(count).some(x=>x.active===false&&!x.error)&&!recorded.some(x=>x.error),name+' native fullscreen entry/exit events');
  observed.push({name,before,entered,exited,events:recorded});
 }
 await nav(origin+'/index.html');await roundtrip('campaign');
 await assert(await ev('Campaign.snapshot().completed===0'),'campaign fullscreen preserves empty progress');
 // Test-only seed grants access to the fourth page; full campaign progression is
 // separately covered by the unmodified end-to-end headless suite.
 await ev('localStorage.setItem("uts.campaign.v1",JSON.stringify({v:1,completed:3,last:4}))');
 await nav(origin+'/slice/?qa=1');
 await until(()=>ev('window.UTS_QA&&document.getElementById("view").dataset.mode==="welcome"'),'adventure ready');
 await click('start');await until(()=>ev('!document.getElementById("story").hidden'),'opening card');
 await click('story-skip');await until(()=>ev('document.getElementById("view").dataset.mode==="play"'),'adventure gameplay');
 const saved=await ev('localStorage.getItem("uts.delivery.alpha.v5")');
 await roundtrip('adventure');
 await assert(await ev('Campaign.snapshot().completed===3&&localStorage.getItem("uts.delivery.alpha.v5")==='+JSON.stringify(saved)),'adventure fullscreen preserves progression');
 await assert(await ev('document.getElementById("view").getBoundingClientRect().height>=innerHeight-2'),'adventure viewport fits window');
 await assert(errors.length===0,'native fullscreen: no uncaught exceptions');
 await assert(failed.length===0,'native fullscreen: no failed resource loads');
 const report={status:'PASS',mode:'headed native window, trusted pointer input, no emulated metrics',checks,observed,errors,failed};
 fs.writeFileSync(path.join(out,'native-fullscreen.json'),JSON.stringify(report,null,2));
 console.log('NATIVE_FULLSCREEN '+JSON.stringify(report));
}

(async()=>{try{
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>fs.existsSync(p));if(!chrome)throw Error('Set CHROME_BIN to Chrome/Chromium');
const nativeOnly=process.env.UTS_FULLSCREEN_ONLY==='1';
const browserLog=path.join(out,nativeOnly?'native-chrome.log':'headless-chrome.log');
const logfd=fs.openSync(browserLog,'w');
let launchError='',exitState=null;
try{
 proc=spawn(chrome,[...(nativeOnly?['--ozone-platform=x11','--disable-gpu','--no-first-run','--no-default-browser-check']:['--headless']),'--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--remote-debugging-port=0','--user-data-dir='+profile,'--window-size=1280,900','about:blank'],{stdio:['ignore',logfd,logfd]});
}finally{fs.closeSync(logfd);}
proc.on('error',e=>{launchError=String(e)});
proc.on('exit',(code,signal)=>{exitState={code,signal}});
function launchCheck(){if(launchError||exitState)throw Error('Chrome launch failed '+JSON.stringify({launchError,exitState,display:process.env.DISPLAY,log:fs.readFileSync(browserLog,'utf8').slice(-3500)}))}
let port;
try{
 port=await until(()=>{launchCheck();try{return Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0])}catch{return false}},'browser startup',45000);
}catch(e){throw Error(String(e)+' DISPLAY='+process.env.DISPLAY+' log='+fs.readFileSync(browserLog,'utf8').slice(-3500))}
const target=await until(async()=>{launchCheck();try{return (await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page'&&x.webSocketDebuggerUrl)}catch{return false}},'browser page target',20000);
socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});
socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(!p)return;pending.delete(m.id);if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);else if(m.method==='Network.loadingFailed'&&!m.params.canceled)failed.push(m.params.errorText)};
await cmd('Page.enable');await cmd('Runtime.enable');await cmd('Network.enable');
if(nativeOnly){await nativeFullscreen(origin);return;}
await cmd('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
await require('../tests/campaign-browser.cjs')({cmd,ev,nav,until,origin,assert,screen});
await nav(origin+'/slice/qa.html?autorun');await until(()=>ev('document.documentElement.dataset.result'), 'Canvas QA',20000);
await ev('localStorage.setItem("uts.campaign.v1",JSON.stringify({v:1,completed:3,last:4}))');
const qa=await ev('document.getElementById("status").textContent');fs.writeFileSync(path.join(out,'canvas-qa.txt'),qa);console.log(qa);await assert(await ev('document.documentElement.dataset.result==="PASS"'),'real Canvas QA');
const samples=await ev('window.samples');
const images=await ev('Array.from(document.querySelectorAll("#shots canvas"),c=>c.toDataURL("image/png"))');for(let i=0;i<images.length;i++)fs.writeFileSync(path.join(out,'scene-'+String(i+1).padStart(2,'0')+'.png'),Buffer.from(images[i].split(',')[1],'base64'));
await nav(origin+'/slice/practice.html');await until(()=>ev('document.documentElement.dataset.practice==="0"'),'practice starts');await key('ArrowRight','keyDown');try{await until(()=>ev('document.documentElement.dataset.practice==="1"'),'practice movement')}finally{await key('ArrowRight','keyUp')}await tap('Space');await until(()=>ev('document.documentElement.dataset.practice==="2"'),'practice jump');await tap('KeyF');await until(()=>ev('document.documentElement.dataset.practice==="3"'),'practice bubble');await key('ArrowRight','keyDown');await wait(1000);await key('ArrowRight','keyUp');await wait(250);await tap('KeyE');await until(()=>ev('document.documentElement.dataset.practice==="4"'),'practice feed');await assert(await ev('localStorage.getItem("uts.delivery.alpha.v5")===null'),'practice does not save story');await screen('practice-completed');await nav(origin+'/slice/?qa=1');await until(()=>ev('!document.getElementById("welcome").hidden'),'welcome menu');await screen('welcome');await ev('document.getElementById("start").click()');await until(()=>ev('!document.getElementById("story").hidden'),'opening story');const frozen=await ev('UTS_QA.read().x');await key('ArrowRight','keyDown');await wait(180);await key('ArrowRight','keyUp');await assert(await ev('UTS_QA.read().x')===frozen,'story freezes movement');await screen('story-opening-1');await tap('KeyE');await until(()=>ev('document.getElementById("story-count").textContent==="2 / 3"'),'opening next');await screen('story-opening-2');await ev('document.getElementById("story-prev").click()');await until(()=>ev('document.getElementById("story-count").textContent==="1 / 3"'),'opening previous');await tap('KeyE');await tap('KeyE');await until(()=>ev('document.getElementById("story-count").textContent==="3 / 3"'),'opening third');await screen('story-opening-3');await tap('KeyE');await until(()=>ev('document.getElementById("story").hidden&&!UTS_QA.read().paused'),'story start play');await assert(true,'opening comic navigation and resume');await until(()=>ev('document.getElementById("objective").textContent.length>0'),'app started');await assert(await ev('document.fonts.ready.then(()=>document.fonts.check("12px Kufi"))'),'font available');await screen('opening');

await assert(await ev('document.getElementById("view").getBoundingClientRect().height>=innerHeight-2&&document.getElementById("view").contains(document.getElementById("touch"))'),'adventure integrated viewport');

await walkTo('إطعام غاري');await tap('KeyE');await wait(140);await assert(await ev('!document.getElementById("dialog").hidden'),'keyboard interaction');await screen('dialogue');await dialogue();
await assert(await ev('JSON.parse(localStorage.getItem("uts.delivery.alpha.v5")).fed'),'real localStorage save');
await walkTo('اخرج إلى الحي');await tap('KeyE');await until(()=>ev('document.getElementById("scene-name").textContent==="قاع الهامور"'),'street');await screen('street');const preCombo=await ev('UTS_QA.read()');await key('ArrowRight','keyDown');await key('Space','keyDown');await key('KeyF','keyDown');await wait(100);await key('KeyF','keyUp');await key('Space','keyUp');await key('ArrowRight','keyUp');await wait(850);const postCombo=await ev('UTS_QA.read()');await assert(postCombo.scene==='street'&&postCombo.x>preCombo.x+3&&postCombo.jumps===preCombo.jumps+1&&postCombo.shots===preCombo.shots+1,'simultaneous keyboard motion/jump/bubble verified');
await tap('Escape');await until(()=>ev('!document.getElementById("paused").hidden'),'pause');await tap('Escape');await until(()=>ev('document.getElementById("paused").hidden'),'resume');await assert(true,'keyboard pause/resume');
await cmd('Page.reload');await until(()=>ev('document.getElementById("scene-name")?.textContent==="قاع الهامور"'),'reload street');await assert(await ev('JSON.parse(localStorage.getItem("uts.delivery.alpha.v5")).fed'),'reload preserves story');
await walkTo('ادخل المطعم');await tap('KeyE');await until(()=>ev('UTS_QA.read().scene==="diner"'),'diner entry');await walkTo('تحدث إلى مستر سلطع');await tap('KeyE');await dialogue();await assert(await ev('UTS_QA.read().briefed'),'real keyboard briefing');
const x0=await ev('UTS_QA.read().x');if(x0<480){await key('ArrowRight','keyDown');try{await until(()=>ev('UTS_QA.read().x>=480'),'approach parcel')}finally{await key('ArrowRight','keyUp')}}await wait(100);await tap('KeyF');await until(()=>ev('UTS_QA.read().held'),'capture parcel');await assert(true,'real bubble parcel capture');
await walkTo('اخرج إلى الحي','ArrowLeft');await tap('KeyE');await until(()=>ev('UTS_QA.read().scene==="street"'),'carry across scene');await walkTo('سلّم الطرد','ArrowLeft');await tap('KeyE');await dialogue();await assert(await ev('UTS_QA.read().delivered&&!UTS_QA.read().held'),'real keyboard delivery');await screen('first-delivery');await walkTo('تحدث إلى بسيط','ArrowLeft');await assert(await ev('UTS_QA.read().streetRock?.x===430'),'stone visible before Patrick');await screen('rock-before');await tap('KeyE');await until(()=>ev('UTS_QA.read().streetRock?.x>450'),'stone travels during dialogue');await assert(await ev('UTS_QA.read().streetRock.flying&&!document.getElementById("dialog").hidden'),'stone visibly departs during dialogue');await screen('rock-in-flight');await dialogue();await until(()=>ev('UTS_QA.read().streetRock===null'),'stone leaves street');await assert(true,'stone no longer hovers after dialogue');await assert(await ev('UTS_QA.read().scene==="street"&&document.getElementById("objective").textContent.includes("اتبع الصخرة")'),'Patrick dialogue remains in street');await screen('chase-route');
await cmd('Page.reload');await until(()=>ev('window.UTS_QA?.read().delivered'),'delivery restore');await assert(await ev('UTS_QA.read().streetRock===null'),'escaped rock does not reappear after reload');await assert(true,'real delivery persisted on reload');
await cmd('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await cmd('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await wait(300);await assert(await ev('document.documentElement.scrollWidth<=innerWidth+1'),'mobile viewport no horizontal overflow');await screen('mobile');const touch=await ev(`['ArrowRight','Space'].map(code=>{const b=document.querySelector('[data-key='+code+']'),r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})`);const beforeTouch=await ev('UTS_QA.read()');await cmd('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:touch.map((p,i)=>({...p,id:i+1}))});await wait(150);await cmd('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(850);const afterTouch=await ev('UTS_QA.read()');await assert(afterTouch.x>beforeTouch.x+3&&afterTouch.jumps===beforeTouch.jumps+1&&afterTouch.keys.length===0,'emulated multitouch movement/jump/release');
await cmd('Emulation.setDeviceMetricsOverride',{width:760,height:360,deviceScaleFactor:1,mobile:true});await wait(240);
const coords=await ev(`['ArrowRight','Space'].map(code=>{const b=document.querySelector('[data-key='+code+']'),r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})`);
await assert(coords.every(p=>p.x>0&&p.x<760&&p.y>0&&p.y<360)&&coords[1].x-coords[0].x>220,'landscape buttons visible and separated');
await assert(await ev('Array.from(document.querySelectorAll("#touch button")).every(b=>{const r=b.getBoundingClientRect(),v=document.getElementById("view").getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=v.left&&r.right<=v.right&&r.top>=v.top&&r.bottom<=v.bottom})'),'touch controls within game frame');
const prior=await ev('UTS_QA.read()');
await cmd('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:coords.map((p,i)=>({...p,id:i+1}))});await wait(170);await screen('landscape-touch');
await cmd('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(780);const moved=await ev('UTS_QA.read()');
await assert(moved.x>prior.x+3&&moved.jumps===prior.jumps+1&&moved.keys.length===0,'landscape simultaneous walk and jump');
await cmd('Emulation.setTouchEmulationEnabled',{enabled:false});await cmd('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});await ev('localStorage.removeItem("uts.delivery.alpha.v5");localStorage.setItem("uts.delivery.slice.v1",JSON.stringify({v:4,scene:"fields",check:1950,fed:true,briefed:true,delivered:true,held:false,sticker:true,chased:true,missing:true,partner:true,recorder:true,secret:false,complete:true,postcard:false,chaseReady:true}));localStorage.removeItem("uts.delivery.alpha.v5.endingSeen")');await nav(origin+'/slice/?qa=1');await until(()=>ev('window.UTS_QA&&document.getElementById("story")?.hidden===false&&document.getElementById("story-title")?.textContent==="أحسنت يا بطل!"'),'ending seeded completed save');await screen('story-ending-1');await tap('KeyE');await until(()=>ev('document.getElementById("story-count").textContent==="2 / 3"'),'ending reward');await screen('story-ending-2');await tap('KeyE');await until(()=>ev('document.getElementById("story-count").textContent==="3 / 3"'),'ending teaser');await screen('story-ending-3');await tap('KeyE');await until(()=>ev('document.getElementById("story").hidden&&!UTS_QA.read().paused'),'ending continue');await cmd('Page.reload');await until(()=>ev('window.UTS_QA&&document.getElementById("scene-name").textContent==="حقول القناديل"'),'completed save reload');await assert(await ev('document.getElementById("story").hidden&&UTS_QA.read().seen.includes("ending")&&JSON.parse(localStorage.getItem("uts.delivery.slice.v1")).v===4'),'ending comic and resume from seeded completion');
await assert(await ev('JSON.parse(localStorage.getItem("uts.delivery.alpha.v5")).v===5&&UTS_QA.read().chapter==="A03"'),'legacy save migrated without overwriting P01');
await walkTo('اركب مصعد الأعماق');await tap('KeyE');
await until(()=>ev('UTS_QA.read().cardMode==="deep"'),'book A03');
await screen('arrival');await ev('document.getElementById("story-skip").click()');await wait(800);
await assert(await ev('UTS_QA.read().scene==="bottom"&&UTS_QA.read().activity>0'),'real lift, comic skip and timing');
async function loadSample(id,scene){
 await ev('localStorage.setItem("uts.delivery.alpha.v5",'+JSON.stringify(JSON.stringify(samples[id]))+')');
 await nav(origin+'/slice/?qa=1&sample='+id);
 await until(()=>ev('window.UTS_QA?.read().scene==='+JSON.stringify(scene)+'&&document.getElementById("objective").textContent.length>0'),id+' reload');
 await wait(250);await screen('resume-'+id);
}
await loadSample('station','station');
await assert(await ev('UTS_QA.read().cargo===0&&!UTS_QA.read().paused'),'restore package at stamp');
await tap('KeyE');await tap('KeyF');await wait(180);
await assert(await ev('JSON.parse(localStorage.getItem("uts.delivery.alpha.v5")).alpha.sorted===1'),'keyboard stamp accepted');await dialogue();
await loadSample('tube-second','returns');await assert(await ev('UTS_QA.read().tubeGuidance==="independent"&&UTS_QA.read().missionAt===null&&document.getElementById("mission-direction").textContent===""'),'second parcel fades exact arrow');await screen('tube-independent');
await loadSample('gary','returns');await tap('KeyF');await until(()=>ev('UTS_QA.read().rescued&&UTS_QA.read().rescueFx>0'),'Gary rescue visual cue');await screen('gary-rescue-motion');await assert(await ev('UTS_QA.read().rescueFx>0'),'rescue cue in browser');await dialogue();await until(()=>ev('UTS_QA.read().rescueFx===0'),'rescue cue completes');await screen('gary-released');await assert(true,'rescue cue completes without blocking dialogue or progress');
await assert(await ev('UTS_QA.read().rescued&&!UTS_QA.read().won'),'save and rescue, finale still pending');
await loadSample('submarine','returns');await tap('KeyE');await until(()=>ev('UTS_QA.read().cardMode==="homecoming"'),'homecoming');
await assert(await ev('document.getElementById("story-label").textContent.includes("الخاتمة")'),'finale label is explicit');await screen('homecoming');await tap('KeyE');await tap('KeyE');await screen('epilogue');await tap('KeyE');await wait(790);
await assert(await ev('UTS_QA.read().won&&UTS_QA.read().scene==="street"&&!UTS_QA.read().paused'),'return after real finale');
await tap('Escape');await screen('album');await assert(await ev('document.querySelectorAll(".souvenir-tile").length===5&&document.querySelectorAll(".souvenir-tile details[open]").length===0'),'five optional souvenir cards and closed hints');
const hint=await ev('document.querySelector(".souvenir-tile details summary")!==null');await assert(hint,'postgame optional hints available');await ev('document.querySelector(".souvenir-tile details summary").click()');await assert(await ev('document.querySelector(".souvenir-tile details[open]")!==null'),'optional hint expands on request');await screen('souvenir-hint');
await ev('document.querySelector("#chapters button:last-child").click()');await wait(100);
await assert(await ev('UTS_QA.read().cardMode==="homecoming"'),'album replay');
await ev('document.getElementById("story-skip").click()');await tap('Escape');
await cmd('Page.reload');await until(()=>ev('window.UTS_QA?.read().won&&document.getElementById("scene-name").textContent==="قاع الهامور"'),'postgame reload');
await assert(await ev('UTS_QA.read().won&&!UTS_QA.read().cardMode'),'postgame save does not re-trigger final book');
await assert(await ev('JSON.parse(localStorage.getItem("uts.practice.time.v1")).completed>=1'),'training clock');
await ev('localStorage.setItem("uts.campaign.v1",JSON.stringify({v:1,completed:3,last:4}))');
await require('./input-route.cjs')({cmd,ev,nav,until,origin,assert,screen});
await assert(await ev('Campaign.snapshot().completed===4'),'full keyboard adventure unlocks final campaign completion');
await cmd('Page.setDownloadBehavior',{behavior:'allow',downloadPath:out});
await ev('document.getElementById("pause").click()');await until(()=>ev('!document.getElementById("paused").hidden&&document.getElementById("export").getBoundingClientRect().height>0'),'diagnostics reachable in pause album');
await ev('document.getElementById("export").click()');
const exportPath=path.join(out,'uts-p03-diagnostics.json');
await until(()=>fs.existsSync(exportPath),'diagnostics download');
const diagnostics=JSON.parse(fs.readFileSync(exportPath,'utf8'));
await assert(diagnostics.campaign?.completed===4,'export includes campaign completion');
await assert(diagnostics.completed&&diagnostics.chapter==='END'&&diagnostics.story_cards.length===10&&diagnostics.version==='0.10.0-beta'&&diagnostics.tube_learning.guidance===null&&diagnostics.souvenirs.total===5&&diagnostics.progress.alpha.sent===7,'JSON exported after full keyboard route');
await nav(origin+'/index.html');await assert(await ev('Campaign.snapshot().completed===4&&document.querySelectorAll(".stage.done").length===4&&document.querySelectorAll(".stage:disabled").length===0'),'all four completed stages accessible after full adventure');await screen('campaign-all-complete');
await nav(origin+'/slice/benchmark.html');await until(()=>ev('document.documentElement.dataset.result'),'36 second benchmark',165000);await assert(await ev('document.documentElement.dataset.result==="MEASURED"'),'36s benchmark completed');const performanceReport=JSON.parse(await ev('document.getElementById("status").textContent'));fs.writeFileSync(path.join(out,'performance.json'),JSON.stringify(performanceReport,null,2));console.log('BENCHMARK '+JSON.stringify(performanceReport));await assert(errors.length===0,'no uncaught browser exceptions');await assert(failed.length===0,'no failed network loads');
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({status:'PASS',checks,qa:JSON.parse(qa),performance:performanceReport,errors,failed},null,2));console.log(JSON.stringify({status:'PASS',checks,canvas:JSON.parse(qa).real_canvas_frames,cast_raster_checks:JSON.parse(qa).cast_raster_checks,guidance_checks:JSON.parse(qa).guidance_checks,story_card_frames:JSON.parse(qa).story_card_frames})); 
}catch(e){fs.writeFileSync(path.join(out,process.env.UTS_FULLSCREEN_ONLY==='1'?'native-fullscreen-failure.json':'report.json'),JSON.stringify({status:'FAIL',checks,error:String(e),errors,failed},null,2));console.error(e,checks,errors,failed);if(socket?.readyState===1)await screen('failure').catch(()=>{});process.exitCode=1}finally{socket?.close();proc?.kill();server.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}})()
