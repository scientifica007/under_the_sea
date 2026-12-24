/* UTS-P04 — campaign progress is independent of each game's engine and save. */
(function(root){
  'use strict';
  const KEY='uts.campaign.v1', VERSION='0.11.0-campaign-rc2';
  const STAGES=Object.freeze([
    {id:1,title:'الجرس الذي جرفه المدّ',url:'stage1.html',mark:'bell'},
    {id:2,title:'سرّ القناديل المفقودة',url:'stage2.html',mark:'jelly'},
    {id:3,title:'منارة الأعماق',url:'stage3.html',mark:'light'},
    {id:4,title:'يوم التوصيل المستحيل',url:'slice/',mark:'mail'}
  ].map(Object.freeze));
  const fresh=()=>({v:1,completed:0,last:1});
  function normalize(value){
    if(!value||value.v!==1||!Number.isInteger(value.completed)||value.completed<0||value.completed>4)return fresh();
    const last=Number.isInteger(value.last)&&value.last>=1&&value.last<=Math.min(4,value.completed+1)?value.last:Math.min(4,value.completed+1);
    return {v:1,completed:value.completed,last};
  }
  const unlocked=(s,id)=>Number.isInteger(id)&&id>=1&&id<=Math.min(4,s.completed+1);
  function advance(s,id){
    if(!unlocked(s,id))return normalize(s);
    return {v:1,completed:Math.max(s.completed,id),last:s.last};
  }
  function visit(s,id){return unlocked(s,id)?{...s,last:id}:normalize(s);}
  const model={fresh,normalize,unlocked,advance,visit,STAGES,KEY,VERSION};
  if(typeof module==='object'&&module.exports){module.exports=model;return;}
  const script=document.currentScript,base=new URL('.',script.src),id=Number(script.dataset.stage||0);
  let state=fresh(),available=true;
  function read(){
    try{const raw=localStorage.getItem(KEY);available=true;try{state=normalize(JSON.parse(raw||'null'));}catch{state=fresh();}}
    catch{available=false;state=fresh();}
    return state;
  }
  function write(next){
    state=normalize(next);
    try{localStorage.setItem(KEY,JSON.stringify(state));available=true;return true;}
    catch{available=false;return false;}
  }
  function snapshot(){return {...read()};}
  function complete(n){
    const prior=read();if(n!==id||!unlocked(prior,n))return false;
    if(prior.completed>=n)return true;
    const ok=write(advance(prior,n));
    if(!ok)alert('تعذّر حفظ فتح المرحلة التالية. تحقق من إعدادات الحفظ في المتصفح.');
    return ok;
  }
  function go(n){if(unlocked(read(),n))location.href=new URL(STAGES[n-1].url,base).href;}
  function reset(){
    try{localStorage.removeItem('uts.delivery.alpha.v5');localStorage.removeItem('uts.delivery.slice.v1');localStorage.removeItem('uts.delivery.alpha.v5.endingSeen');}
    catch{available=false;return false;}
    return write(fresh());
  }
  root.Campaign=Object.freeze({...model,snapshot,complete,go,reset,available:()=>available});
  read();
  if(id){
    if(!unlocked(state,id)){
      location.replace(new URL('index.html?locked='+id,base).href);
    }else write(visit(state,id));
  }
})(typeof window==='undefined'?globalThis:window);
