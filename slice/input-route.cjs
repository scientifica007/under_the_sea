// Record only ticks, directions and button presses from the tested no-secrets route.
// The browser replays this input into a fresh copy of index.html. No player state,
// story flag, velocity, location or save is injected. Only frame timing is virtual.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function inputTrace(){
  const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),p01=read('test.cjs');
  const {run,Delivery,alphaRoute}=vm.runInNewContext(['game.js','voyage.js','alpha-routes.js'].map(read).join('\n')+'\n'+
    p01.slice(p01.indexOf('function run('),p01.indexOf('function checkGuidance('))+'\n;({run,Delivery,alphaRoute})');
  const trace=[];let player,done=false;
  Delivery.Run=class extends Delivery.Run{
    constructor(...args){super(...args);if(!player)player=this}
    tick(dt,d=0){
      if(this===player&&!done){
        const k=trace.at(-1);
        if(Array.isArray(k)&&k[1]===d)k[0]++;
        else trace.push([1,d]);
      }
      super.tick(dt,d);
    }
    action(button){
      if(this===player&&!done)trace.push({use:'KeyE',shoot:'KeyF',jump:'Space'}[button]);
      super.action(button);
      if(this===player&&this.won)done=true;
    }
  };
  const state=run(Delivery,false,true);alphaRoute(state,false);
  if(!done)throw Error('incomplete input trace');
  return trace;
}
function virtualDisplay(){
  if(!location.search.includes('inputReplay=1'))return;
  let now=100,callback;
  window.requestAnimationFrame=f=>{callback=f;return 1};
  Object.defineProperty(performance,'now',{value:()=>now});
  window.pump=ms=>{now+=ms;callback(now)};
  window.hasFrame=()=>!!callback;
}
async function replay(trace){
  const read=()=>window.UTS_QA.read();
  let dir=0,epsilon=true,ticks=0;
  const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  const tap=code=>{key(code,true);key(code,false)};
  const turn=d=>{
    if(d===dir)return;
    if(dir)key(dir>0?'ArrowRight':'ArrowLeft',false);
    if(d)key(d>0?'ArrowRight':'ArrowLeft',true);
    dir=d;
  };
  const books=[],scenes=new Set();
  const inspect=()=>{
    const s=read();scenes.add(s.scene);
    if(s.cardMode){
      turn(0);books.push(s.cardMode);
      for(let n=0;n<5&&read().cardMode;n++)tap('KeyE');
      if(read().cardMode)throw Error('stuck on '+s.cardMode);
      epsilon=true;
    }
  };
  document.getElementById('start').click();inspect();
  for(let idx=0;idx<trace.length;idx++){
    const ev=trace[idx];
    if(typeof ev==='string'){tap(ev);window.pump(0);inspect()}
    else{
      for(let remaining=ev[0];remaining>0;){
        const n=Math.min(5,remaining);turn(ev[1]);
        window.pump(n*1000/120+(epsilon?.01:0));epsilon=false;
        ticks+=n;remaining-=n;inspect();
      }
    }
    if(idx%40===0)await new Promise(r=>setTimeout(r,0));
  }
  turn(0);window.pump(0);
  return {ticks,scenes:[...scenes],books,state:read(),objective:document.getElementById('objective').textContent};
}
module.exports=async({cmd,ev,nav,until,origin,assert,screen})=>{
  const trace=inputTrace();
  const {identifier}=await cmd('Page.addScriptToEvaluateOnNewDocument',{source:'('+virtualDisplay.toString()+')()'});
  try{
    await ev('localStorage.removeItem("uts.delivery.alpha.v5");localStorage.removeItem("uts.delivery.slice.v1")');
    await nav(origin+'/slice/?qa=1&inputReplay=1');
    await until(()=>ev('window.hasFrame&&hasFrame()'),'fresh browser frame');
    const result=await ev('('+replay.toString()+')('+JSON.stringify(trace)+')');
    console.log('INPUT_ROUTE '+JSON.stringify(result));
    await screen('keyboard-route-finish');
    await assert(result.scenes.length===8&&result.books.join(',')==='opening,lost,meadow,ending,deep,wire,mail,found,zero,homecoming','continuous DOM input across all eight scenes and ten books');
    await assert(result.state.won&&result.state.scene==='street'&&result.state.rescued&&!result.state.paused,'clean start to submarine with keyboard events and controlled frame timing');
  }finally{await cmd('Page.removeScriptToEvaluateOnNewDocument',{identifier})}
};
module.exports.inputTrace=inputTrace;
