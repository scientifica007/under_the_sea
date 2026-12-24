(()=>{const $=id=>document.getElementById(id),C=Campaign;
function render(){
 const s=C.snapshot(),next=Math.min(4,s.completed+1);
 $('progress').textContent='أكملت '+s.completed+' من 4';
 $('continue').textContent=s.completed===4?'عُد إلى مغامرتك':s.last===1&&s.completed===0?'ابدأ المغامرة':'واصل المغامرة';
 $('continue').onclick=()=>C.go(s.completed===4?s.last:next);
 $('stages').replaceChildren();
 for(const stage of C.STAGES){
  const b=document.createElement('button'),done=stage.id<=s.completed,open=C.unlocked(s,stage.id);
  b.className='stage '+(done?'done':open?'open':'locked');b.disabled=!open;b.dataset.stage=stage.id;
  const mark=document.createElement('span');mark.className='mark';mark.textContent=({bell:'♟',jelly:'✿',light:'✦',mail:'✉'})[stage.mark];
  const title=document.createElement('b');title.textContent=stage.id+' · '+stage.title;
  const status=document.createElement('span');status.textContent=done?'✓ مكتملة · أعد اللعب':open?'جاهزة للعب':'مغلقة — أكمل المرحلة السابقة';
  b.append(mark,title,status);b.onclick=()=>C.go(stage.id);$('stages').append(b);
 }
 const locked=new URLSearchParams(location.search).has('locked');
 $('message').textContent=!C.available()?'الحفظ غير متاح في هذا المتصفح؛ لن يمكن فتح المراحل بصورة دائمة.':locked?'أكمل المرحلة السابقة أولًا.':'';
}
$('reset').onclick=()=>{if(confirm('حذف تقدم الحملة وحفظ المغامرة الرابعة والبدء من جديد؟')){if(C.reset())location.replace('index.html');else $('message').textContent='تعذّر إعادة الحملة؛ تحقق من إعدادات الحفظ.'}};
$('export').onclick=()=>{const data={version:C.VERSION,progress:C.snapshot(),scope:'local campaign progression'};const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=u;a.download='uts-campaign-diagnostics.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
window.addEventListener('storage',render);window.addEventListener('pageshow',render);
render();
const c=$('map'),ctx=c.getContext('2d');Pixel.set(ctx);
const {rect,grad,halo,bubble,ell,line,poly,box,glint}=Pixel;
rect(0,0,640,220,grad(0,220,['#4caeae','#226d8e','#17365d']));
halo(470,-20,240,'#d5ffe27a');
for(let i=0;i<12;i++){const x=13+i*55;Ocean.branch(x,215,30+(i%4)*10,i%5,79+i);bubble(x+10,24+(i*39%100),2+i%5);}
const pts=[[535,137],[395,80],[245,137],[99,80]];
for(let i=0;i<pts.length-1;i++){const [x,y]=pts[i],[X,Y]=pts[i+1];for(let n=0;n<10;n++){const t=n/10;ell(x+(X-x)*t,y+(Y-y)*t,3,3,'#cce8c0');}}
for(let i=0;i<4;i++){const [x,y]=pts[i];halo(x,y,45,'#ffe1a244');ell(x,y,31,31,'#122e51');ell(x,y,27,27,'#cfaa70');ell(x,y,23,23,'#315c79');ctx.fillStyle='#fff1c0';ctx.font='bold 25px monospace';ctx.textAlign='center';ctx.fillText(String(i+1),x,y+9);glint(x-22,y-24,4,'#fff1b0');}
rect(0,214,640,6,'#d8bc87');
})();