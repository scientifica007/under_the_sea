// Local/CI browser QA, Node >=22 and Chrome/Chromium. No runtime dependencies.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.UTS_QA_OUT||'qa-evidence'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'uts-browser-'));
fs.mkdirSync(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label,ms=15000){const end=Date.now()+ms;while(Date.now()<end){let r=await fn();if(r)return r;await wait(50)}throw Error('Timeout: '+label)}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.woff':'font/woff'};
const server=http.createServer((req,res)=>{try{let p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p!==root&&!p.startsWith(root+path.sep))throw Error('bad path');if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)}catch{res.writeHead(404);res.end('not found')}});
let proc,socket,seq=0,pending=new Map(),errors=[],failed=[],checks=[];
async function cmd(method,params={}){const id=++seq;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method))},15000);pending.set(id,{resolve:r=>{clearTimeout(timer);resolve(r)},reject:e=>{clearTimeout(timer);reject(e)}});socket.send(JSON.stringify({id,method,params}))})}
async function ev(expression){const x=await cmd('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(x.exceptionDetails.text);return x.result.value}
async function assert(v,label){if(!v)throw Error(label);checks.push(label)}
async function screen(name){const r=await cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))}
async function nav(url){await cmd('Page.navigate',{url});await until(()=>ev('document.readyState==="complete" && location.href==='+JSON.stringify(url)).catch(()=>false),'navigation')}
const codes={ArrowRight:39,ArrowLeft:37,Space:32,KeyE:69,KeyF:70,Escape:27};
async function key(code,type){await cmd('Input.dispatchKeyEvent',{type,code,key:code==='Space'?' ':code.startsWith('Key')?code.slice(3).toLowerCase():code,windowsVirtualKeyCode:codes[code],nativeVirtualKeyCode:codes[code]})}
async function tap(code){await key(code,'keyDown');await wait(40);await key(code,'keyUp')}
async function walkTo(hint,dir='ArrowRight'){await key(dir,'keyDown');try{await until(()=>ev('document.getElementById("hint").textContent.includes('+JSON.stringify(hint)+')'),hint,18000)}finally{await key(dir,'keyUp')}await wait(120)}
async function dialogue(){let n=0;while(await ev('!document.getElementById("dialog").hidden')){if(++n>12)throw Error('dialogue loop');await tap('KeyE');await wait(90)}}
(async()=>{try{
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>fs.existsSync(p));if(!chrome)throw Error('Set CHROME_BIN to Chrome/Chromium');
proc=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--remote-debugging-port=0','--user-data-dir='+profile,'--window-size=1280,900','about:blank'],{stdio:'ignore'});
const port=await until(()=>{try{return Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0])}catch{return false}},'browser startup');
const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json(),target=pages.find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});
socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(!p)return;pending.delete(m.id);if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);else if(m.method==='Network.loadingFailed'&&!m.params.canceled)failed.push(m.params.errorText)};
await cmd('Page.enable');await cmd('Runtime.enable');await cmd('Network.enable');await cmd('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
await nav(origin+'/slice/qa.html?autorun');await until(()=>ev('document.documentElement.dataset.result'), 'Canvas QA',20000);
const qa=await ev('document.getElementById("status").textContent');fs.writeFileSync(path.join(out,'canvas-qa.txt'),qa);await assert(await ev('document.documentElement.dataset.result==="PASS"'),'real Canvas QA');
const images=await ev('Array.from(document.querySelectorAll("#shots canvas"),c=>c.toDataURL("image/png"))');for(let i=0;i<images.length;i++)fs.writeFileSync(path.join(out,'scene-'+String(i+1).padStart(2,'0')+'.png'),Buffer.from(images[i].split(',')[1],'base64'));
await nav(origin+'/slice/');await until(()=>ev('document.getElementById("objective").textContent.length>0'),'app started');await assert(await ev('document.fonts.ready.then(()=>document.fonts.check("12px Kufi"))'),'font available');await screen('opening');
await walkTo('إطعام غاري');await tap('KeyE');await wait(140);await assert(await ev('!document.getElementById("dialog").hidden'),'keyboard interaction');await screen('dialogue');await dialogue();
await assert(await ev('JSON.parse(localStorage.getItem("uts.delivery.slice.v1")).fed'),'real localStorage save');
await walkTo('اخرج إلى الحي');await tap('KeyE');await until(()=>ev('document.getElementById("scene-name").textContent==="قاع الهامور"'),'street');await screen('street');await key('ArrowRight','keyDown');await key('Space','keyDown');await key('KeyF','keyDown');await wait(100);await key('KeyF','keyUp');await key('Space','keyUp');await key('ArrowRight','keyUp');await wait(850);await assert(await ev('document.getElementById("scene-name").textContent==="قاع الهامور"'),'combined keyboard motion/jump/bubble smoke');
await tap('Escape');await until(()=>ev('!document.getElementById("paused").hidden'),'pause');await tap('Escape');await until(()=>ev('document.getElementById("paused").hidden'),'resume');await assert(true,'keyboard pause/resume');
await cmd('Page.reload');await until(()=>ev('document.getElementById("scene-name")?.textContent==="قاع الهامور"'),'reload street');await assert(await ev('JSON.parse(localStorage.getItem("uts.delivery.slice.v1")).fed'),'reload preserves story');
await cmd('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await cmd('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await wait(300);await assert(await ev('document.documentElement.scrollWidth<=innerWidth+1'),'mobile viewport no horizontal overflow');await screen('mobile');
await assert(errors.length===0,'no uncaught browser exceptions');await assert(failed.length===0,'no failed network loads');
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({status:'PASS',checks,qa:JSON.parse(qa),errors,failed},null,2));console.log(JSON.stringify({status:'PASS',checks,canvas:JSON.parse(qa).real_canvas_frames,cast_raster_checks:JSON.parse(qa).cast_raster_checks})); 
}catch(e){fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({status:'FAIL',checks,error:String(e),errors,failed},null,2));console.error(e);if(socket?.readyState===1)await screen('failure').catch(()=>{});process.exitCode=1}finally{socket?.close();proc?.kill();server.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}})()
