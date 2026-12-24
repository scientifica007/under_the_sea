/* Vertical Slice 01 — safe resume and post-clue discovery. */
const Delivery=(()=>{
const STEP=1/120, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const bounds={home:512,street:1450,diner:640,chase:1500,fields:2400};
const grounds={chase:[[0,390,218],[475,780,218],[865,1500,218]],fields:[[0,480,218],[575,1300,218],[1370,1690,218],[1900,2400,218]]};
const ledges={chase:[[985,1070,185]],fields:[[1120,1210,171]]};
const flags=['fed','briefed','delivered','held','sticker','chased','missing','partner','recorder','secret','complete','postcard','chaseReady'];
/* HAT-001: short, actionable Arabic guidance. No changes to physics or story gates. */
function mission(g){
 const x=g.p.x,step=!g.fed?1:!g.briefed?2:!g.held&&!g.delivered?3:!g.delivered?4:!g.chased?5:!g.missing?6:!g.partner?7:!g.recorder?8:!g.complete?9:10;
 const task=(title,help,at=null,key='')=>({step,title,help,at,key});
 const exit=(title,at)=>task(title,'اذهب إلى الباب واضغط E.',at,'E');
 if(g.scene==='home'){
  if(!g.fed)return task('أطعم غاري','اقترب من غاري واضغط E.',347,'E');
  if(g.chased&&!g.missing)return task('ابحث عن غاري','اقترب من وعائه واضغط E.',347,'E');
  if(g.complete)return task('استكشف كما تحب','اخرج إلى الحي أو ابق في المنزل.',null);
  return exit('اخرج إلى الحي',443);
 }
 if(g.scene==='diner'){
  if(!g.briefed)return task('تحدث إلى مستر سلطع','اقترب منه واضغط E.',445,'E');
  if(!g.delivered&&!g.held)return task('خذ الطرد','قف على يسار الطرد واضغط F لإطلاق فقاعة.',485,'F');
  return exit(g.complete?'عد إلى الحي':!g.delivered?'خذ الطرد إلى الحي':!g.chased?'ابحث عن بسيط':!g.missing?'عد إلى المنزل':'اذهب إلى حقول القناديل',85);
 }
 if(g.scene==='street'){
  if(!g.briefed||!g.held&&!g.delivered)return task('اذهب إلى المطعم','اقترب من باب المطعم واضغط E.',1180,'E');
  if(!g.delivered)return task('سلّم الطرد','اقترب من صندوق البريد واضغط E.',865,'E');
  if(g.chaseReady&&!g.chased)return task('اتبع الصخرة خارج الحي','امشِ يمينًا إلى نهاية الحي واضغط E.',1390,'E');
  if(!g.chased)return task('ساعد بسيط','اقترب من بسيط قرب الصخرة واضغط E.',430,'E');
  if(!g.missing)return task('عد إلى المنزل','اقترب من باب منزل سبونج بوب واضغط E.',135,'E');
  if(!g.complete)return task('ابحث عن غاري في الحقول','اذهب إلى آخر الحي واضغط E.',1390,'E');
  if(!g.postcard)return task('مهمة إضافية: بطاقة بريدية','ابحث قرب المطعم واضغط E.',1010,'E');
  return task('أحسنت! استكشف كما تحب','يمكنك زيارة المنزل والمطعم والحقول.');
 }
 if(g.scene==='chase'){
  if(!g.chaseCleared&&!g.chasePassed&&x>=475&&x<674)return task('طرد في الطريق!','اضغط F لإبعاده، أو اقفز فوقه.',650,'F');
  if((x>=285&&x<475)||(x>=680&&x<865))return task('اقفز فوق الفجوة','اضغط سهم اليمين مع Space.',x<475?489:879,'Space');
  return task('الحق بصخرة بسيط','تحرك يمينًا ولا تتوقف طويلًا.',g.rock,'→');
 }
 if(g.scene==='fields'){
  if(!g.partner)return task('اطلب مساعدة بسيط','اقترب منه واضغط E ليفتح الحاجز.',270,'E');
  const back=g.complete;
  if(g.riding&&(!g.complete||!g.postcard))return task('أنت فوق الصدفة!',back?'انتظر اقترابها من اليسار ثم اقفز.':'انتظر اقترابها من اليمين ثم اقفز.',back?1655:1925,'Space');
  if((!back&&x>=1550&&x<1900)||(back&&!g.postcard&&x>1690&&x<=2020))return task('اعبر على الصدفة',back?'انتظرها ثم اقفز يسارًا نحوها.':'انتظرها ثم اقفز يمينًا نحوها.',g.ferryX,'Space');
  if((!g.complete&&((x>=390&&x<575)||(x>=1200&&x<1370)))||(back&&!g.postcard&&((x>480&&x<=650)||(x>1300&&x<=1430)))){
   const dest=x<700?(back?460:590):(back?1280:1390);
   return task('اقفز فوق الفجوة',back?'اضغط سهم اليسار مع Space.':'اضغط سهم اليمين مع Space.',dest,'Space');
  }
  if(x>=610&&x<880&&!g.distracted&&(!back?x<g.jelly.x+20:!g.postcard&&x>g.jelly.x-20))return task('أبعد القنديل','واجه القنديل واضغط F، ثم مر بسرعة.',g.jelly.x,'F');
  if(!g.recorder)return task('خذ جهاز ساندي','اقترب من الصندوق المضيء واضغط F.',1070,'F');
  if(!g.complete)return task('سلّم الجهاز إلى ساندي','تابع نحو اليمين، وعند ساندي اضغط E.',2170,'E');
  if(!g.postcard)return task('مهمة إضافية: عد إلى الحي','اتجه يسارًا إلى المخرج. ابحث قرب المطعم.',100,'E');
  return task('أحسنت! استكشف كما تحب','للعودة إلى الحي، اتجه يسارًا إلى الباب.');
 }
 return task('استكشف','تحرك بالأسهم.');
}

class Run{
constructor(sound=()=>{},save=()=>{}){this.sound=sound;this.save=save;this.reset()}
reset(){this.scene='home';this.fed=false;this.briefed=false;this.delivered=false;this.held=false;this.sticker=false;this.t=0;this.elapsed=0;this.speech=[];this.bubbles=[];this.seen={};this.cam=0;this.p={x:119,y:218,v:0,vy:0,face:1,ground:true,coyote:.1,buffer:0,fire:0,step:0,land:0};this.notice='';for(const k of flags.slice(5))this[k]=false;this.rock=210;this.rockFlight=0;this.distracted=0;this.safe=0;this.check=100;this.failures={chase:0,fields:0};this.events=[];this.shots=0;this.jumps=0;this.ferryRides=0;this.riding=false;this.ferryX=1728;this.ferryT=0;this.disturbanceAt=-1;this.activeSeconds=0;this.talkSeconds=0;this.chaseCleared=false;this.chaseDeflections=0;this.chaseBypasses=0;this.chasePassed=false;}
log(type,data={}){if(this.events.length<400)this.events.push({type,scene:this.scene,seconds:Math.round(this.elapsed*10)/10,...data})}
snapshot(){return {v:4,scene:this.scene,check:this.check,...Object.fromEntries(flags.map(k=>[k,this[k]]))}}
record(){this.save(this.snapshot())}
restore(s){if(!s||![1,2,3,4].includes(s.v)||!Object.hasOwn(bounds,s.scene))return false;let q={...s};if(s.v===1)for(const k of flags.slice(5))q[k]=false;if(s.v<3)q.postcard=false;if(s.v<4)q.chaseReady=!!(q.chased||q.scene==='chase');if(flags.some(k=>typeof q[k]!=='boolean')||(!q.fed&&q.scene!=='home')||(q.briefed&&!q.fed)||(q.held&&(!q.briefed||q.delivered))||(q.delivered&&!q.briefed)||(q.chaseReady&&!q.delivered)||(q.chased&&!q.delivered)||(q.missing&&!q.chased)||(q.partner&&!q.missing)||(q.recorder&&!q.partner)||(q.complete&&!q.recorder)||(q.postcard&&!q.complete)||(q.scene==='chase'&&(!q.delivered||!q.chaseReady||q.chased))||(q.scene==='fields'&&!q.missing))return false;this.reset();for(const k of flags)this[k]=q[k];const fallback=q.scene==='home'?119:q.scene==='diner'?90:q.scene==='chase'?100:q.scene==='fields'?130:q.delivered?850:160;const safe=q.scene==='fields'&&q.partner&&[650,1250,1610,1950].includes(q.check)?q.check:fallback;this.enter(q.scene,safe,false);return true}
enter(scene,x,record=true){this.scene=scene;if(scene==='street'&&this.chaseReady)this.rockFlight=2.4;Object.assign(this.p,{x,y:218,v:0,vy:0,ground:true,buffer:0,fire:0});this.cam=0;this.bubbles=[];this.riding=false;this.ferryT=0;this.ferryX=1728;this.check=x;this.p.coyote=.1;this.safe=.8;if(scene==='chase'){this.rock=210;this.chaseCleared=false;this.chasePassed=false;}if(scene==='fields')this.distracted=0;this.log('enter');if(record)this.save(this.snapshot())}
// Visual-only street flight: the existing chaseReady flag controls progress.
get streetRock(){if(this.scene!=='street'||!this.delivered||this.chased)return null;if(!this.chaseReady)return {x:430,y:132+Math.sin(this.t*2)*4,flying:false};if(this.rockFlight>=2.4)return null;const u=Math.min(1,this.rockFlight/2.4);return {x:430+420*u,y:132-192*u,flying:true};}
get pose(){let p=this.p;return p.fire>.15?'shoot':!p.ground?p.vy<0?'jump':'fall':p.land>0?'land':Math.abs(p.v)>8?'walk':'idle'}
get looseParcel(){return {x:650,y:192+Math.sin(this.t*3)*5}}
get jelly(){return {x:805+Math.sin(this.t*1.8)*18,y:196+Math.sin(this.t*2.1)*12-(this.distracted>0?76:0)}}
get target(){if(this.speech.length)return null;let x=this.p.x,near=(a,d=43)=>Math.abs(x-a)<d&&this.p.y>184;
if(this.scene==='home'){if(near(347,48)&&!this.fed)return ['غاري','إطعام غاري','feed',347];if(near(347,48)&&this.chased&&!this.missing)return ['غاري','تفقد وعاء غاري','missing',347];if(near(443,42))return ['الباب',this.fed?'اخرج إلى الحي':'أطعم غاري أولًا','exit',443];}
if(this.scene==='street'){if(near(135))return ['المنزل','ادخل المنزل','home',135];if(near(430))return ['بسيط',this.delivered&&!this.chased?'تحدث إلى بسيط':'تحدث إلى بسيط','patrick',430];if(near(690))return ['شفيق','تحدث إلى شفيق','squid',690];if(near(865,48)&&this.briefed&&!this.delivered)return ['صندوق التوصيل',this.held?'سلّم الطرد':'أحضر الطرد أولًا','deliver',865];if(near(1180,50))return ['المطعم','ادخل المطعم','diner',1180];if(near(1010,40)&&this.complete&&!this.postcard)return ['بطاقة بريدية','افحص البطاقة القديمة','postcard',1010];if(near(1390,48)&&this.chaseReady&&!this.chased)return ['طريق الشعاب','اتبع الصخرة','chase',1390];if(near(1390,48)&&this.missing)return ['الحقول','اتبع آثار الفقاعات','fields',1390];}
if(this.scene==='diner'){if(near(85))return ['الباب','اخرج إلى الحي','street',85];if(near(445,64)&&!this.briefed)return ['مستر سلطع','تحدث إلى مستر سلطع','brief',445];}
if(this.scene==='fields'){if(near(100,45))return ['الحي','العودة إلى الحي','back',100];if(near(270,48)&&!this.partner)return ['بسيط','اطلب مساعدة بسيط','partner',270];if(near(2170,60)&&this.recorder&&!this.complete)return ['ساندي','سلّم جهاز التسجيل','finish',2170];if(near(2170,60)&&this.complete)return ['ساندي','تحدث إلى ساندي','after',2170]}
return null}
get mission(){return mission(this)}
get tip(){return this.mission.title}
tell(lines){this.speech=lines;this.p.v=0;this.sound('speak')}
action(key){if(this.speech.length){if(key==='use'){this.speech.shift();if(this.speech.length)this.sound('speak')}return}if(key==='jump'){this.p.buffer=.15;return}if(key==='shoot'){if(this.p.fire<=0){this.shots++;this.p.fire=.31;this.bubbles.push({x:this.p.x+16*this.p.face,y:this.p.y-22,v:260*this.p.face,life:1.15});this.sound('bubble')}return}if(key!=='use')return;const id=this.target?.[2];switch(id){
case 'feed':this.fed=true;this.sound('collect');this.tell([['غاري','مياو!'],['سبونج بوب','غاري سعيد! الآن سأذهب إلى المطعم.']]);this.save(this.snapshot());break;
case 'exit':if(this.fed)this.enter('street',168);else this.notice='لا تنس غاري!';break;
case 'home':this.enter('home',410);break;
case 'patrick':this.seen.patrick=true;if(this.delivered&&!this.chased){if(!this.chaseReady){this.chaseReady=true;this.rockFlight=0;this.log('patrick_requests_help');this.log('rock_escape_started');this.tell([['بسيط','انظر! فقاعات تحمل صخرتي نحو طريق الشعاب!'],['سبونج بوب','سأتبع الفقاعات إلى آخر الحي. انتظرني هنا!']]);this.record();}else this.tell([['بسيط','اتبع الفقاعات عند آخر الحي، أرجوك!']]);break}this.tell([['بسيط','أريد أن أرسل صخرتي إلى نفسي! هدية جميلة، أليس كذلك؟'],['سبونج بوب','ها ها! أراك لاحقًا يا بسيط.']]);break;
case 'squid':this.seen.squid=true;this.tell(this.delivered?[['سبونج بوب','هل أنت بخير يا شفيق؟'],['شفيق','أين حقيبة آلتي الموسيقية؟ لقد طارت!'],['سبونج بوب','سأحاول معرفة أين ذهبت!']]:[['سبونج بوب','صباح الخير يا شفيق!'],['شفيق','أتمنى يومًا هادئًا... بعيدًا عن الفقاعات!']]);break;
case 'chase':if(this.chaseReady&&!this.chased){this.enter('chase',100);this.tell([['سبونج بوب','ها هي الصخرة على طريق الشعاب! سأقفز فوق الحفر وأبعد الطرود بفقاعاتي.']]);}break;
case 'diner':this.enter('diner',95);break;
case 'street':this.enter('street',1140);break;
case 'brief':this.briefed=true;this.sticker=true;this.tell([['مستر سلطع','لدي آلة جديدة ترسل الطرود داخل الفقاعات!'],['سبونج بوب','هل تعمل جيدًا يا مستر سلطع؟'],['مستر سلطع','كانت رخيصة! خذ الطرد بفقاعة.'],['مستر سلطع','ثم سلّمه في صندوق البريد بالحي.']]);this.save(this.snapshot());break;
case 'deliver':if(this.held){this.held=false;this.delivered=true;this.disturbanceAt=this.t;this.log('first_delivery');this.sound('collect');this.tell([['سبونج بوب','سلّمت الطرد! أوه! الآلة ترسل أشياء الناس بعيدًا!'],['شفيق','حقيبتي طارت! اذهب إلى بسيط، صخرته تطير أيضًا!']]);this.save(this.snapshot())}else this.notice='الطرد ما زال في المطعم';break;
case 'missing':this.missing=true;this.log('gary_missing');this.tell([['سبونج بوب','غاري؟ أين أنت؟ الوعاء فارغ!'],['سبونج بوب','هناك فقاعات تقود إلى حقول القناديل. سأبحث عنه هناك!']]);this.record();break;
case 'fields':this.enter('fields',130);break;
case 'back':this.enter('street',1350);break;
case 'partner':this.partner=true;this.tell([['بسيط','سأفتح لك الطريق! ساندي تنتظرك في آخر الحقول.'],['سبونج بوب','سأبعد القنديل بفقاعة، وآخذ جهاز ساندي بفقاعة أخرى.']]);this.record();break;
case 'finish':this.complete=true;this.log('complete');this.sound('collect');this.tell([['ساندي','شكرًا! على جهازي علامة محطة بريد قديمة. ربما وصل غاري إليها!'],['سبونج بوب','سأبحث عن غاري! يمكنني العودة إلى الحي للبحث عن دليل آخر.']]);this.record();break;
case 'postcard':if(!this.complete||this.postcard)break;this.postcard=true;this.log('postcard');this.sound('collect');this.tell([['سبونج بوب','بطاقة قديمة! عليها نفس علامة المحطة التي رأتها ساندي.'],['سبونج بوب','سأحتفظ بها. ربما تساعدني في العثور على غاري.']]);this.record();break;
case 'after':this.tell([['ساندي','أحسنت! يمكنك العودة إلى الحي أو البحث عن اللؤلؤة.']]);break;
default:if(this.held){this.held=false;this.notice='عاد الطرد إلى نقطة الاستلام';this.save(this.snapshot())}
}}
lose(reason){this.failures[this.scene]=(this.failures[this.scene]||0)+1;this.log('retry',{reason,x:Math.round(this.p.x)});this.sound('lose');this.notice=this.scene==='chase'&&this.failures.chase>=2?'حاول مجددًا! الصخرة أبطأ الآن.':reason;let x=this.scene==='chase'?100:this.check;if(this.scene==='chase'){this.rock=210;this.chaseCleared=false;this.chasePassed=false;}this.riding=false;Object.assign(this.p,{x,y:218,v:0,vy:0,ground:true,coyote:.1,buffer:0});this.bubbles=[];this.safe=1.2;this.distracted=0;}
tick(dt,dir=0){this.elapsed+=dt;if(this.scene==='street'&&this.chaseReady&&!this.chased&&this.rockFlight<2.4){this.rockFlight=Math.min(2.4,this.rockFlight+dt);if(this.rockFlight>=2.4)this.log('rock_escape_finished');}if(this.speech.length){this.talkSeconds+=dt;return}this.activeSeconds+=dt;this.t+=dt;let p=this.p;const wasRiding=this.riding;let ferryDelta=0;if(this.scene==='fields'){const prev=this.ferryX;this.ferryT+=dt;this.ferryX=1728+134*(1-Math.cos(this.ferryT*Math.PI*2/7))/2;ferryDelta=this.ferryX-prev;if(wasRiding&&p.ground)p.x+=ferryDelta}this.safe=Math.max(0,this.safe-dt);this.distracted=Math.max(0,this.distracted-dt);p.fire=Math.max(0,p.fire-dt);p.land=Math.max(0,p.land-dt);p.buffer=Math.max(0,p.buffer-dt);p.coyote=p.ground?.105:Math.max(0,p.coyote-dt);if(p.buffer>0&&p.coyote>0){p.vy=-285;p.ground=false;p.coyote=0;p.buffer=0;this.jumps++;this.riding=false;this.sound('jump')}if(dir)p.face=Math.sign(dir);let goal=dir*155;p.v+=(goal-p.v)*Math.min(1,dt*(dir?12:18));p.x=clamp(p.x+p.v*dt,20,bounds[this.scene]-20);if(this.scene==='fields'&&!this.partner&&p.x>350){p.x=350;p.v=0}const oldY=p.y;p.vy+=730*dt;p.y+=p.vy*dt;p.ground=false;const surfaces=[...(grounds[this.scene]||[[0,bounds[this.scene],218]]),...(ledges[this.scene]||[]),...(this.scene==='fields'?[[this.ferryX-39,this.ferryX+39,218,'ferry']]:[])];this.riding=false;if(p.vy>=0){let floor=surfaces.filter(([a,b,y])=>p.x>=a&&p.x<=b&&oldY<=y+.1&&p.y>=y).sort((a,b)=>a[2]-b[2])[0];if(floor){if(oldY<floor[2]-.5&&p.vy>55){p.land=.12;this.sound('land')}p.y=floor[2];p.vy=0;p.ground=true;if(floor[3]==='ferry'){this.riding=true;if(!wasRiding){this.ferryRides++;this.log('ferry_board')}}}}p.step+=Math.abs(p.v)*dt*.08;
if(p.y>298){this.lose('عد وحاول القفز عند الحافة');return}
if(this.scene==='chase'){const o=this.looseParcel;if(!this.chaseCleared&&!this.chasePassed){if(p.x>o.x-22&&p.x<o.x+24&&Math.abs(p.y-22-o.y)<25){p.x=o.x-23;p.v=0;this.notice='أزح الطرد بفقاعة F أو اقفز فوقه';}if(p.x>=o.x+24){this.chasePassed=true;this.chaseBypasses++;this.log('parcel_bypass')}}this.rock=Math.min(1430,this.rock+(this.failures.chase>=3?78:this.failures.chase>=2?94:112)*dt);if(this.rock-p.x>(this.failures.chase>=3?660:this.failures.chase>=2?560:430)){this.lose('ابتعدت الصخرة — حاول من جديد');return}if(p.x>=1370&&this.rock>=1390){this.chased=true;this.log('chase_complete');this.enter('street',1350);this.tell([['سبونج بوب','لم أستطع اللحاق بالصخرة. عدت إلى الحي عبر طريق الشعاب.'],['سبونج بوب','سأخبر بسيط لاحقًا. أولًا سأعود إلى منزلي لأرى غاري.']]);return}}
if(this.scene==='fields'){const j=this.jelly;if(!this.distracted&&this.safe<=0&&Math.abs(p.x-j.x)<27&&Math.abs(p.y-22-j.y)<28){this.lose('قنديل! شتّت انتباهه بفقاعة');return}let next=this.check;if(p.ground&&p.x>=600&&p.x<=735)next=650;if(p.ground&&p.x>=1220&&p.x<1290&&p.y===218)next=1250;if(p.ground&&!this.riding&&p.x>=1400&&p.x<=1670)next=1610;if(p.ground&&!this.riding&&p.x>=1930)next=1950;if(next!==this.check){this.check=next;this.log('checkpoint',{x:next});this.record()}if(!this.secret&&Math.abs(p.x-1165)<22&&Math.abs(p.y-20-151)<24){this.secret=true;this.log('secret');this.sound('collect');this.notice='اكتشفت لؤلؤة مخفية!';this.record()}}
for(const b of this.bubbles){b.x+=b.v*dt;b.life-=dt;if(this.scene==='chase'&&!this.chaseCleared&&!this.chasePassed&&Math.abs(b.x-this.looseParcel.x)<22&&Math.abs(b.y-this.looseParcel.y)<27){this.chaseCleared=true;this.chaseDeflections++;b.life=0;this.log('parcel_deflection');this.sound('collect');this.notice='انفتح الطريق!'}if(this.scene==='diner'&&this.briefed&&!this.delivered&&!this.held&&Math.abs(b.x-545)<17&&Math.abs(b.y-196)<24){b.life=0;this.held=true;this.sound('collect');this.record()}if(this.scene==='fields'&&!this.distracted&&Math.abs(b.x-this.jelly.x)<24&&Math.abs(b.y-this.jelly.y)<30){this.distracted=7;b.life=0;this.log('distract');this.sound('collect')}if(this.scene==='fields'&&this.partner&&!this.recorder&&Math.abs(b.x-1070)<19&&Math.abs(b.y-196)<25){this.recorder=true;b.life=0;this.sound('collect');this.log('recorder');this.record()}}
this.bubbles=this.bubbles.filter(b=>b.life>0)}
diagnostics(){return {version:'0.8.3',completed:this.complete,scene:this.scene,elapsed_seconds:Math.round(this.elapsed),active_seconds:Math.round(this.activeSeconds),dialogue_seconds:Math.round(this.talkSeconds),postcard:this.postcard,jumps:this.jumps,ferry_rides:this.ferryRides,chase_deflections:this.chaseDeflections,chase_bypasses:this.chaseBypasses,shots:this.shots,failures:{...this.failures},secret:this.secret,events:[...this.events]}}
camera(w){this.cam=clamp(this.p.x-w*.43,0,Math.max(0,bounds[this.scene]-w))}
}
return {Run,STEP,bounds,grounds,ledges,clamp};
})();
