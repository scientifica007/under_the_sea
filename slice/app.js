(()=>{
const $=id=>document.getElementById(id),c=$('world'),ctx=c.getContext('2d');
const keys=new Set(),storage='uts.delivery.alpha.v5',legacy='uts.delivery.slice.v1';
const storyLabels={opening:'الفصل الأول · بداية اليوم',lost:'الفصل الأول · ما الذي حدث؟',meadow:'الفصل الثاني · حقول القناديل',ending:'الفصل الثاني · أول دليل',deep:'الفصل الثالث · روك بوتوم',wire:'الفصل الثالث · سر العنوان',mail:'الفصل الرابع · البريد الغارق',found:'الفصل الرابع · العثور على غاري',zero:'الفصل الخامس · مهمة الإنقاذ',homecoming:'الخاتمة · عدنا معًا'};
let portraitKey='',paused=false,menuOpen=false,acc=0,last=performance.now(),frameTimes=[],maxFrame=0,saveState='';
let cardMode='',cardIndex=0,cardSeconds=0,cardClock=0,read=0,replaying=false;
const g=new Delivery.Run(id=>Sound.play(id),s=>{
  try{localStorage.setItem(storage,JSON.stringify(s));saveState='حُفظ التقدم محليًا'}
  catch{saveState='يتعذّر الحفظ في هذا المتصفح'}
});
let restored=false;
try{
  const raw=localStorage.getItem(storage),source=raw??localStorage.getItem(legacy);
  restored=g.restore(JSON.parse(source||'null'));
  if(restored){
    saveState='استُعيد التقدم';
    if(!raw)g.record();
  }else if(source&&source!=='null')saveState='تعذّرت قراءة الحفظ';
}catch{saveState='الحفظ المحلي غير متاح'}
function welcome(){
  menuOpen=paused=true;keys.clear();$('paused').hidden=true;$('welcome').hidden=false;
}
if(!restored)welcome();
$('start').onclick=()=>{Sound.ready();menuOpen=false;$('welcome').hidden=true;$('start').blur();openStory('opening')};
if(new URLSearchParams(location.search).has('qa'))Object.defineProperty(window,'UTS_QA',{value:Object.freeze({read:()=>({
  scene:g.scene,x:g.p.x,y:g.p.y,jumps:g.jumps,shots:g.shots,held:g.held,delivered:g.delivered,briefed:g.briefed,
  paused,keys:[...keys],cardMode,chapter:g.chapter,won:g.won,cargo:g.a.cargo,seen:[...g.a.seen],rescued:g.a.rescue,
  activity:g.diagnostics().story_seconds,streetRock:g.streetRock,travel:g.travel,rescueFx:g.rescueFx,tubeGuidance:g.tubeGuidance,missionAt:g.mission.at
})}),configurable:false});
function renderStory(){
  const cards=StoryCards[cardMode],card=cards[cardIndex];
  read=Math.max(read,cardIndex+1);
  $('story-label').textContent=storyLabels[cardMode];
  $('story-title').textContent=card.title;$('story-text').textContent=card.text;
  $('story-count').textContent=(cardIndex+1)+' / '+cards.length;
  $('story-prev').disabled=cardIndex===0;
  $('story-next').textContent=cardIndex===cards.length-1?(replaying?'إلى الألبوم':cardMode==='homecoming'?'واصل الاستكشاف':'هيا نلعب!'):'التالي (E)';
  $('story-skip').textContent=replaying?'إغلاق':'تخطّي';
  StoryCards.draw($('story-picture').getContext('2d'),card.art);Pixel.set(ctx);
}
function tickCard(){
  const now=performance.now();if(cardMode&&cardClock)cardSeconds+=(now-cardClock)/1000;
  cardClock=document.hidden?0:now;
}
function openStory(mode,replay=false){
  replaying=replay;cardMode=mode;cardIndex=cardSeconds=read=0;cardClock=document.hidden?0:performance.now();
  paused=true;keys.clear();acc=0;$('paused').hidden=true;$('story').hidden=false;$('dialog').hidden=true;
  g.log('story_open',{mode,replay});renderStory();$('story-next').focus({preventScroll:true});
}
function closeStory(skipped=false){
  if(!cardMode)return;
  tickCard();const mode=cardMode;cardMode='';$('story').hidden=true;$('story-next').blur();
  if(mode==='opening'&&!replaying)g.log('adventure_start');
  g.viewCard(mode,cardSeconds,skipped,read);
  pause(replaying);replaying=false;
}
function nextStory(){
  if(!cardMode)return;Sound.play('page');
  if(cardIndex+1<StoryCards[cardMode].length){cardIndex++;renderStory()}else closeStory()
}
$('story-next').onclick=nextStory;
$('story-prev').onclick=()=>{if(cardMode&&cardIndex>0){cardIndex--;renderStory()}};
$('story-skip').onclick=()=>closeStory(true);
function album(){
  $('chapters').replaceChildren();
  for(const id of Voyage.books.filter(id=>g.a.seen.includes(id))){
    const b=document.createElement('button'),i=Voyage.books.indexOf(id);
    b.textContent=String(Math.floor(i/2)+1)+' · '+StoryCards[id][0].title;
    b.onclick=()=>openStory(id,true);$('chapters').append(b);
  }
  const panel=$('souvenirs');panel.replaceChildren();
  const title=document.createElement('strong');title.textContent='تذكارات المغامرة · '+g.souvenirCount+' / 5';panel.append(title);
  const info=document.createElement('p');info.className='souvenir-info';info.textContent=g.souvenirCount===5?'اكتمل ألبوم التذكارات! مغامرة تستحق الذكرى.':g.won?'ابحث عنها في المناطق المفتوحة، أو اكتفِ بما اكتشفت.':'تذكارات اختيارية؛ لست مضطرًا لجمعها لإنقاذ غاري.';panel.append(info);
  const grid=document.createElement('div');grid.className='souvenir-grid';
  for(const item of g.souvenirs){
    const tile=document.createElement('article');tile.className='souvenir-tile'+(item.found?' found':'');tile.dataset.id=item.id;tile.dataset.found=String(item.found);
    const icon=document.createElement('span');icon.className='souvenir-stamp';icon.textContent=item.found?({pearl:'●',postcard:'✉',lamp:'✦',journal:'▣',picnic:'♥'})[item.id]:'◇';icon.setAttribute('aria-hidden','true');tile.append(icon);
    const name=document.createElement('b');name.textContent=item.label;tile.append(name);
    const status=document.createElement('small');status.textContent=item.found?'مكتشف':'لم يُكتشف بعد';tile.append(status);
    if(item.hint){const d=document.createElement('details');const summary=document.createElement('summary');summary.textContent='تلميح';const hint=document.createElement('p');hint.textContent=item.hint;d.append(summary,hint);tile.append(d);}
    grid.append(tile);
  }
  panel.append(grid);
}
function pause(v){
  if(menuOpen||cardMode)return;
  paused=v;keys.clear();$('paused').hidden=!v;
  if(v)album();
  $('pause').textContent=v?'متابعة':'إيقاف';
  acc=0;last=performance.now();
}
function act(code){
  if(cardMode){if(code==='KeyE')nextStory();return}
  if(menuOpen)return;
  Sound.ready();if(code==='Escape'||code==='KeyP'){pause(!paused);return}
  if(paused)return;
  const action={Space:'jump',KeyF:'shoot',KeyE:'use'}[code];
  if(action)g.action(action);
}
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='BUTTON'&&e.code==='Space'){if(!paused)e.target.blur();else return}
  if(['ArrowLeft','ArrowRight','Space','KeyE','KeyF','Escape','KeyP'].includes(e.code)){
    e.preventDefault();keys.add(e.code);if(!e.repeat)act(e.code);
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>pause(true));
document.addEventListener('visibilitychange',()=>{tickCard();if(document.hidden)pause(true)});
document.querySelectorAll('[data-key]').forEach(b=>{
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);act(b.dataset.key)});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys.delete(b.dataset.key));
});
$('next').onclick=()=>{if(!paused){Sound.ready();g.action('use');$('next').blur()}};
$('pause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);
$('mute').onclick=()=>{Sound.toggle();$('mute').textContent=Sound.muted?'صامت':'الصوت'};
$('reset').onclick=()=>{
  if(!confirm('هل تبدأ المغامرة من جديد؟ سيُستبدل تقدّم هذه النسخة.'))return;
  g.reset();campaignReported=false;cardMode='';$('story').hidden=true;frameTimes=[];maxFrame=0;portraitKey='';
  try{localStorage.setItem(storage,'null')}catch{}
  saveState='';$('pause').textContent='إيقاف';welcome();
};
function metrics(){
  if(!frameTimes.length)return {samples:0};
  const a=[...frameTimes].sort((x,y)=>x-y),median=a[Math.floor(a.length/2)],p95=a[Math.floor((a.length-1)*.95)];
  return {samples:a.length,window:'last 7200 active frames',median_ms:+median.toFixed(2),p95_ms:+p95.toFixed(2),median_fps:+(1000/median).toFixed(1),max_ms:+maxFrame.toFixed(2)};
}
$('export').onclick=()=>{
  let practice=null;try{practice=JSON.parse(localStorage.getItem('uts.practice.time.v1'))}catch{}
  tickCard();
  const data={...g.diagnostics(),campaign:window.Campaign?.snapshot()??null,frame_timing:metrics(),save_status:saveState,practice,open_card:cardMode?{id:cardMode,seconds:+cardSeconds.toFixed(2),pages:read}:null};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='uts-p03-diagnostics.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
const put=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v};
function portrait(name){
  if(name===portraitKey)return;
  portraitKey=name;const pc=$('portrait').getContext('2d');pc.clearRect(0,0,56,56);Pixel.set(pc);
  const id=({'غاري':'pet','بسيط':'anchor','شفيق':'sound','مستر سلطع':'chef','ساندي':'scout','سبونج بوب':'pilot'})[name];
  if(id)SliceCast.draw(id,28,54,g.t,'idle',1,.95);
  else if(name==='بلانكتون'||name==='كارين')VoyageArt.remotePortrait(name==='بلانكتون'?'plankton':'karen',28,28,.93,g.t);
  else VoyageArt.radio(28,54,g.t,1,.84);
  Pixel.set(ctx);
}
function ui(){
  const m=g.mission,idx=g.won?5:+g.chapter.slice(-1);
  put('scene-name',Voyage.names[g.scene]);put('objective',m.title);
  const help=matchMedia('(pointer:coarse)').matches?m.help.replaceAll('Space','قفز').replaceAll('F','فقاعة').replaceAll('E','تفاعل'):m.help;
  put('mission-help',help);
  put('mission-step',g.won?'★ اكتملت':'الفصل '+idx+' من 5');
  $('mission-meter').value=g.won?5:idx-.5;
  put('mission-direction',m.at===null?'':Math.abs(m.at-g.p.x)<38?'↓':m.at>g.p.x?'→':'←');
  put('save-state',saveState);
  $('view').dataset.mode=menuOpen?'welcome':cardMode?'story':paused?'paused':g.speech.length?'dialogue':'play';
  const hint=g.target?g.target[1]+(matchMedia('(pointer:coarse)').matches?' · تفاعل':' · E'):g.notice;
  if(menuOpen||cardMode||paused){put('hint','');$('toast').hidden=true;$('dialog').hidden=true;return}
  put('hint',hint);put('toast',g.noticeTTL>0?g.notice:hint);
  $('toast').hidden=menuOpen||paused||!!g.speech.length||!$('toast').textContent;
  $('dialog').hidden=!g.speech.length||!!cardMode;
  if(g.speech.length){put('speaker',g.speech[0][0]);put('line',g.speech[0][1]);portrait(g.speech[0][0])}
}
let campaignReported=false;
function frame(now){
  if(g.won&&!campaignReported){campaignReported=true;window.Campaign?.complete(4);}
  let raw=now-last,dt=Math.max(0,Math.min(.05,raw/1000));last=now;
  if(!paused){
    if(raw>0&&raw<1000){frameTimes.push(raw);if(frameTimes.length>7200)frameTimes.shift();maxFrame=Math.max(maxFrame,raw)}
    acc+=dt;while(acc>=Delivery.STEP){
      g.tick(Delivery.STEP,(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0));acc-=Delivery.STEP;
    }
    if(g.comic)openStory(g.comic);
  }
  g.camera(c.width);Pixel.set(ctx);DeliveryArt.draw(g,c.width);ui();requestAnimationFrame(frame);
}
// Resize the world at its native 288px height, as in the classic stages.
function resizeWorld(){
  const view=$('view'),w=Math.max(354,Math.min(696,Math.round(288*view.clientWidth/Math.max(1,view.clientHeight))));
  // In portrait retain the original camera width; the canvas is fitted without stretching.
  const width=view.clientWidth<view.clientHeight?512:w;
  if(c.width!==width){c.width=width;Pixel.set(ctx);g.snap=true;}
}
window.addEventListener('resize',resizeWorld);
document.addEventListener('fullscreenchange',()=>{keys.clear();resizeWorld();});
if(typeof ResizeObserver==='function')new ResizeObserver(resizeWorld).observe($('view'));
resizeWorld();
$('mute').textContent=Sound.muted?'صامت':'الصوت';
PilotSprite.ready.then(()=>{
  StoryCards.draw($('cover').getContext('2d'),'sailing');
  last=performance.now();requestAnimationFrame(frame);
});
})();
