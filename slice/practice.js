(()=>{const $=id=>document.getElementById(id),c=$('world'),ctx=c.getContext('2d'),keys=new Set();let g=new Delivery.Run(id=>Sound.play(id)),stage=0,startX=g.p.x,acc=0,last=performance.now();
// Training has its own clock and never writes the story slot.
let clock=performance.now(),seconds=0,attempts=1,completed=0;
function persist(){
 const now=performance.now();if(clock)seconds+=(now-clock)/1000;
 clock=document.hidden?0:now;
 try{localStorage.setItem('uts.practice.time.v1',JSON.stringify({scope:'last practice visit',seconds:+seconds.toFixed(2),attempts,completed,step:stage}))}catch{}
}
document.addEventListener('visibilitychange',persist);
window.addEventListener('pagehide',persist);
window.addEventListener('pageshow',()=>{clock=performance.now()});
const lessons=[['تحرّك نحو اليمين','اضغط سهم اليمين حتى تقترب من غاري.','→'],['جرّب القفز','اضغط Space لتقفز.','↑'],['أطلق فقاعة','اضغط F لتطلق فقاعة.','F'],['أطعم غاري','اقترب من غاري واضغط E.','E'],['أحسنت!','يمكنك بدء المغامرة أو التدرب مرة أخرى.','']];
function action(code){Sound.ready();if(code==='Space')g.action('jump');if(code==='KeyF')g.action('shoot');if(code==='KeyE'&&stage===3&&g.target?.[2]==='feed'){g.action('use');while(g.speech.length)g.action('use')}}
function clear(){keys.clear();acc=0;last=performance.now()}
window.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft','Space','KeyF','KeyE'].includes(e.code))return;if(e.target.tagName==='A')return;e.preventDefault();keys.add(e.code);if(!e.repeat)action(e.code)});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
document.querySelectorAll('[data-key]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);action(b.dataset.key)});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(b.dataset.key))});
$('again').onclick=()=>{attempts++;g=new Delivery.Run(id=>Sound.play(id));stage=0;startX=g.p.x;clear();$('again').blur()};
function frame(now){acc+=Math.max(0,Math.min(.05,(now-last)/1000));last=now;while(acc>=Delivery.STEP){g.tick(Delivery.STEP,(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0));acc-=Delivery.STEP}if(stage===0&&g.p.x>=startX+50){stage=1;g.jumps=0}else if(stage===1&&g.jumps){stage=2;g.shots=0}else if(stage===2&&g.shots)stage=3;else if(stage===3&&g.fed){stage=4;completed++;persist()}
const l=lessons[stage];$('objective').textContent=l[0];$('mission-help').textContent=l[1];$('mission-direction').textContent=l[2];$('practice-step').textContent=stage===4?'أحسنت!':'التدريب '+(stage+1)+' / 4';$('practice-meter').value=stage;$('practice-result').hidden=stage!==4;document.documentElement.dataset.practice=String(stage);
g.camera(c.width);Pixel.set(ctx);DeliveryArt.draw(g,c.width);requestAnimationFrame(frame)}
PilotSprite.ready.then(()=>{last=performance.now();requestAnimationFrame(frame)})})();
