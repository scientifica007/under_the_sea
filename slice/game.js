/* P01 first playable increment. No changes to Prototype 01. */
const Delivery=(()=>{
const STEP=1/120, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const bounds={home:512,street:1450,diner:640,chase:1500,fields:1800};
const grounds={chase:[[0,390,218],[475,780,218],[865,1500,218]],fields:[[0,480,218],[575,1300,218],[1370,1800,218]]};
const ledges={chase:[[985,1070,185]],fields:[[1120,1210,171]]};
const flags=['fed','briefed','delivered','held','sticker','chased','missing','partner','recorder','secret','complete'];
class Run{
constructor(sound=()=>{},save=()=>{}){this.sound=sound;this.save=save;this.reset()}
reset(){this.scene='home';this.fed=false;this.briefed=false;this.delivered=false;this.held=false;this.sticker=false;this.t=0;this.elapsed=0;this.speech=[];this.bubbles=[];this.seen={};this.cam=0;this.p={x:119,y:218,v:0,vy:0,face:1,ground:true,coyote:.1,buffer:0,fire:0,step:0,land:0};this.notice='';for(const k of flags.slice(5))this[k]=false;this.rock=210;this.distracted=0;this.safe=0;this.check=100;this.failures={chase:0,fields:0};this.events=[];this.shots=0;this.jumps=0;}
log(type,data={}){if(this.events.length<400)this.events.push({type,scene:this.scene,seconds:Math.round(this.elapsed*10)/10,...data})}
snapshot(){return {v:2,scene:this.scene,...Object.fromEntries(flags.map(k=>[k,this[k]]))}}
record(){this.save(this.snapshot())}
restore(s){if(!s||![1,2].includes(s.v)||!Object.hasOwn(bounds,s.scene))return false;let q={...s};if(s.v===1)for(const k of flags.slice(5))q[k]=false;if(flags.some(k=>typeof q[k]!=='boolean')||(!q.fed&&q.scene!=='home')||(q.briefed&&!q.fed)||(q.held&&(!q.briefed||q.delivered))||(q.delivered&&!q.briefed)||(q.chased&&!q.delivered)||(q.missing&&!q.chased)||(q.partner&&!q.missing)||(q.recorder&&!q.partner)||(q.complete&&!q.recorder)||(q.scene==='chase'&&(!q.delivered||q.chased))||(q.scene==='fields'&&!q.missing))return false;this.reset();for(const k of flags)this[k]=q[k];this.enter(q.scene,q.scene==='home'?119:q.scene==='diner'?90:q.scene==='chase'?100:q.scene==='fields'?130:q.delivered?850:160,false);return true}
enter(scene,x,record=true){this.scene=scene;Object.assign(this.p,{x,y:218,v:0,vy:0,ground:true,buffer:0,fire:0});this.cam=0;this.bubbles=[];this.check=x;this.safe=.8;if(scene==='chase')this.rock=210;if(scene==='fields')this.distracted=0;this.log('enter');if(record)this.save(this.snapshot())}
get pose(){let p=this.p;return p.fire>.15?'shoot':!p.ground?p.vy<0?'jump':'fall':p.land>0?'land':Math.abs(p.v)>8?'walk':'idle'}
get jelly(){return {x:805+Math.sin(this.t*1.8)*18,y:196+Math.sin(this.t*2.1)*12-(this.distracted>0?76:0)}}
get target(){if(this.speech.length)return null;let x=this.p.x,near=(a,d=43)=>Math.abs(x-a)<d&&this.p.y>184;
if(this.scene==='home'){if(near(347,48)&&!this.fed)return ['غاري','إطعام غاري','feed',347];if(near(347,48)&&this.chased&&!this.missing)return ['غاري','تفقد وعاء غاري','missing',347];if(near(443,42))return ['الباب',this.fed?'اخرج إلى الحي':'أطعم غاري أولًا','exit',443];}
if(this.scene==='street'){if(near(135))return ['المنزل','ادخل المنزل','home',135];if(near(430))return ['بسيط',this.delivered&&!this.chased?'الحق بصخرة بسيط':'تحدث إلى بسيط','patrick',430];if(near(690))return ['شفيق','تحدث إلى شفيق','squid',690];if(near(865,48)&&this.briefed&&!this.delivered)return ['صندوق التوصيل',this.held?'سلّم الطرد':'أحضر الطرد أولًا','deliver',865];if(near(1180,50))return ['المطعم','ادخل المطعم','diner',1180];if(near(1390,48)&&this.missing)return ['الحقول','اتبع آثار الفقاعات','fields',1390];}
if(this.scene==='diner'){if(near(85))return ['الباب','اخرج إلى الحي','street',85];if(near(445,64)&&!this.briefed)return ['مستر سلطع','تحدث إلى مستر سلطع','brief',445];}
if(this.scene==='fields'){if(near(100,45))return ['الحي','العودة إلى الحي','back',100];if(near(270,48)&&!this.partner)return ['بسيط','اطلب مساعدة بسيط','partner',270];if(near(1570,60)&&this.recorder&&!this.complete)return ['ساندي','سلّم جهاز التسجيل','finish',1570];if(near(1570,60)&&this.complete)return ['ساندي','تحدث إلى ساندي','after',1570]}
return null}
get tip(){if(this.scene==='home')return !this.fed?'أطعم غاري قبل الذهاب إلى العمل':this.chased&&!this.missing?'أين غاري؟ تفقد وعاءه':this.missing?'اتبع أثر الفقاعات خارج المدينة':'الباب ينتظرك — اخرج إلى الحي';if(this.scene==='chase')return 'الحق بالصخرة! اقفز فوق الفجوات قبل أن تبتعد';if(this.scene==='fields')return this.complete?'اكتشفت أول دليل — يمكنك العودة أو البحث عن اللؤلؤة':!this.partner?'تعاون مع بسيط لفتح الطريق':!this.recorder?'شتّت القنديل بفقاعة ثم أصب جهاز التسجيل':'اعبر الفجوة وسلّم الجهاز إلى ساندي';if(this.missing)return 'اتجه إلى مدخل حقول القناديل بعد المطعم';if(this.chased)return 'عد إلى المنزل للاطمئنان على غاري';if(this.delivered)return 'خلل في الجهاز! تحدث إلى بسيط';if(this.held)return 'أوصل الطرد إلى صندوق التوصيل قرب شفيق';if(this.briefed)return 'أصب الطرد عند آلة التوصيل بفقاعة F';if(this.scene==='diner')return 'تحدث إلى مستر سلطع';return 'اتجه إلى مطعم مستر سلطع'}
tell(lines){this.speech=lines;this.p.v=0;this.sound('speak')}
action(key){if(this.speech.length){if(key==='use'){this.speech.shift();if(this.speech.length)this.sound('speak')}return}if(key==='jump'){this.p.buffer=.15;return}if(key==='shoot'){if(this.p.fire<=0){this.shots++;this.p.fire=.31;this.bubbles.push({x:this.p.x+16*this.p.face,y:this.p.y-22,v:260*this.p.face,life:1.15});this.sound('bubble')}return}if(key!=='use')return;const id=this.target?.[2];switch(id){
case 'feed':this.fed=true;this.sound('collect');this.tell([['غاري','مياو!'],['سبونج بوب','فطور لذيذ، ويوم جميل للعمل!']]);this.save(this.snapshot());break;
case 'exit':if(this.fed)this.enter('street',168);else this.notice='لا تنس غاري!';break;
case 'home':this.enter('home',410);break;
case 'patrick':this.seen.patrick=true;if(this.delivered&&!this.chased){this.enter('chase',100);this.tell([['بسيط','صخرتي! لقد أرسلتها إلى نفسي لكنها تهرب مني!'],['سبونج بوب','سألحق بها!']]);break}this.tell([['بسيط','سأرسل صخرتي إلى نفسي. هكذا تصلني هدية!'],['سبونج بوب','فكرة... لا تخلو من المفاجآت!']]);break;
case 'squid':this.seen.squid=true;this.tell([['شفيق',this.delivered?'أين حقيبة الكلارينيت؟ هذا الجهاز كارثة!':'أرجو أن يكون هذا اليوم هادئًا.'],['سبونج بوب','صباح الخير يا شفيق!']]);break;
case 'diner':this.enter('diner',95);break;
case 'street':this.enter('street',1140);break;
case 'brief':this.briefed=true;this.sticker=true;this.tell([['مستر سلطع','خدمة توصيل جديدة! لا أجرة لسائق واحد!'],['سبونج بوب','وهل جربت الجهاز؟'],['مستر سلطع','بالطبع! تأكدت من أن ثمنه مناسب. اضرب الطرد بفقاعة وأوصله إلى صندوق الحي.']]);this.save(this.snapshot());break;
case 'deliver':if(this.held){this.held=false;this.delivered=true;this.log('first_delivery');this.sound('collect');this.tell([['سبونج بوب','وصل الطلب! لكن... لماذا تطفو كل تلك الفقاعات؟']]);this.save(this.snapshot())}else this.notice='الطرد ما زال في المطعم';break;
case 'missing':this.missing=true;this.log('gary_missing');this.tell([['سبونج بوب','غاري؟ غاري! لم يبق إلا وعاؤه...'],['سبونج بوب','آثار فقاعات! سأبحث عنه خارج المدينة.']]);this.record();break;
case 'fields':this.enter('fields',130);break;
case 'back':this.enter('street',1350);break;
case 'partner':this.partner=true;this.tell([['بسيط','سأرفع الحاجز. اعبر بسرعة!'],['سبونج بوب','سأشتت القناديل بفقاعاتي!']]);this.record();break;
case 'finish':this.complete=true;this.log('complete');this.sound('collect');this.tell([['ساندي','هذا جهاز التسجيل! عنوان دلو الصداقة مشطوب، وهناك رمز محطة قديمة.'],['سبونج بوب','ربما وصل غاري إلى تلك المحطة! هذه بداية المغامرة الحقيقية.']]);this.record();break;
case 'after':this.tell([['ساندي','احتفظ بهذا الدليل. لا يزال في الحقول ما يستحق الاكتشاف.']]);break;
default:if(this.held){this.held=false;this.notice='عاد الطرد إلى نقطة الاستلام';this.save(this.snapshot())}
}}
lose(reason){this.failures[this.scene]=(this.failures[this.scene]||0)+1;this.log('retry',{reason,x:Math.round(this.p.x)});this.sound('lose');this.notice=reason;let x=this.scene==='chase'?100:this.check;if(this.scene==='chase')this.rock=210;Object.assign(this.p,{x,y:218,v:0,vy:0,ground:true,coyote:.1,buffer:0});this.bubbles=[];this.safe=1.2;this.distracted=0;}
tick(dt,dir=0){this.elapsed+=dt;if(this.speech.length)return;this.t+=dt;let p=this.p;this.safe=Math.max(0,this.safe-dt);this.distracted=Math.max(0,this.distracted-dt);p.fire=Math.max(0,p.fire-dt);p.land=Math.max(0,p.land-dt);p.buffer=Math.max(0,p.buffer-dt);p.coyote=p.ground?.105:Math.max(0,p.coyote-dt);if(p.buffer>0&&p.coyote>0){p.vy=-285;p.ground=false;p.coyote=0;p.buffer=0;this.jumps++;this.sound('jump')}if(dir)p.face=Math.sign(dir);let goal=dir*155;p.v+=(goal-p.v)*Math.min(1,dt*(dir?12:18));p.x=clamp(p.x+p.v*dt,20,bounds[this.scene]-20);if(this.scene==='fields'&&!this.partner&&p.x>350){p.x=350;p.v=0}const oldY=p.y;p.vy+=730*dt;p.y+=p.vy*dt;p.ground=false;const surfaces=[...(grounds[this.scene]||[[0,bounds[this.scene],218]]),...(ledges[this.scene]||[])];if(p.vy>=0){let floor=surfaces.filter(([a,b,y])=>p.x>=a&&p.x<=b&&oldY<=y+.1&&p.y>=y).sort((a,b)=>a[2]-b[2])[0];if(floor){if(oldY<floor[2]-.5&&p.vy>55){p.land=.12;this.sound('land')}p.y=floor[2];p.vy=0;p.ground=true}}p.step+=Math.abs(p.v)*dt*.08;
if(p.y>298){this.lose('عد وحاول القفز عند الحافة');return}
if(this.scene==='chase'){this.rock=Math.min(1430,this.rock+112*dt);if(this.rock-p.x>430){this.lose('ابتعدت الصخرة — حاول من جديد');return}if(p.x>=1370&&this.rock>=1390){this.chased=true;this.log('chase_complete');this.enter('street',430);this.tell([['بسيط','صخرتي طارت بعيدًا مع الفقاعات!'],['سبونج بوب','سأطمئن على غاري أولًا.']]);return}}
if(this.scene==='fields'){const j=this.jelly;if(!this.distracted&&this.safe<=0&&Math.abs(p.x-j.x)<27&&Math.abs(p.y-22-j.y)<28){this.lose('قنديل! شتّت انتباهه بفقاعة');return}if(p.ground&&p.x>=600&&p.x<=735)this.check=650;if(p.ground&&p.x>=1220&&p.x<1290&&p.y===218)this.check=1250;if(p.ground&&p.x>=1400)this.check=1410;if(!this.secret&&Math.abs(p.x-1165)<22&&Math.abs(p.y-20-151)<24){this.secret=true;this.log('secret');this.sound('collect');this.notice='اكتشفت لؤلؤة مخفية!';this.record()}}
for(const b of this.bubbles){b.x+=b.v*dt;b.life-=dt;if(this.scene==='diner'&&this.briefed&&!this.delivered&&!this.held&&Math.abs(b.x-545)<17&&Math.abs(b.y-196)<24){b.life=0;this.held=true;this.sound('collect');this.record()}if(this.scene==='fields'&&!this.distracted&&Math.abs(b.x-this.jelly.x)<24&&Math.abs(b.y-this.jelly.y)<30){this.distracted=7;b.life=0;this.log('distract');this.sound('collect')}if(this.scene==='fields'&&this.partner&&!this.recorder&&Math.abs(b.x-1070)<19&&Math.abs(b.y-196)<25){this.recorder=true;b.life=0;this.sound('collect');this.log('recorder');this.record()}}
this.bubbles=this.bubbles.filter(b=>b.life>0)}
diagnostics(){return {version:'0.2.0',completed:this.complete,scene:this.scene,elapsed_seconds:Math.round(this.elapsed),jumps:this.jumps,shots:this.shots,failures:{...this.failures},secret:this.secret,events:[...this.events]}}
camera(w){this.cam=clamp(this.p.x-w*.43,0,Math.max(0,bounds[this.scene]-w))}
}
return {Run,STEP,bounds,grounds,ledges,clamp};
})();
