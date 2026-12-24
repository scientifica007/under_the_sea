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
  const mark=document.createElement('canvas');mark.className='stage-picture';mark.width=144;mark.height=88;mark.setAttribute('aria-hidden','true');CampaignArt.thumbnail(mark,stage.id-1);
  const title=document.createElement('b');title.textContent=stage.id+' · '+stage.title;
  const status=document.createElement('span');status.textContent=done?'✓ مكتملة · أعد اللعب':open?'جاهزة للعب':'مغلقة — أكمل المرحلة السابقة';
  b.append(mark,title,status);b.onclick=()=>C.go(stage.id);$('stages').append(b);
 }
 const locked=new URLSearchParams(location.search).has('locked');
 CampaignArt.map($('map'),s);
 $('message').textContent=!C.available()?'الحفظ غير متاح في هذا المتصفح؛ لن يمكن فتح المراحل بصورة دائمة.':locked?'أكمل المرحلة السابقة أولًا.':'';
}
$('reset').onclick=()=>{if(confirm('حذف تقدم الحملة وحفظ المغامرة الرابعة والبدء من جديد؟')){if(C.reset())location.replace('index.html');else $('message').textContent='تعذّر إعادة الحملة؛ تحقق من إعدادات الحفظ.'}};
$('export').onclick=()=>{const data={version:C.VERSION,progress:C.snapshot(),scope:'local campaign progression'};const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=u;a.download='uts-campaign-diagnostics.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
window.addEventListener('storage',render);window.addEventListener('pageshow',render);
render();PilotSprite.ready.then(render);
})();