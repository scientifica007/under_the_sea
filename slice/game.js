/* P01 first playable increment. No changes to Prototype 01. */
const Delivery=(()=>{
const STEP=1/120, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const bounds={home:512,street:1450,diner:640};
class Run{
constructor(sound=()=>{},save=()=>{}){this.sound=sound;this.save=save;this.reset()}
reset(){this.scene='home';this.fed=false;this.briefed=false;this.delivered=false;this.held=false;this.sticker=false;this.t=0;this.elapsed=0;this.speech=[];this.bubbles=[];this.seen={};this.cam=0;this.p={x:119,y:218,v:0,vy:0,face:1,ground:true,coyote:.1,buffer:0,fire:0,step:0,land:0};this.notice='';}
snapshot(){return {v:1,scene:this.scene,fed:this.fed,briefed:this.briefed,delivered:this.delivered,held:this.held,sticker:this.sticker}}
restore(s){if(!s||s.v!==1||!Object.hasOwn(bounds,s.scene)||[s.fed,s.briefed,s.delivered,s.held,s.sticker].some(v=>typeof v!=='boolean')||(!s.fed&&s.scene!=='home')||(s.briefed&&!s.fed)||(s.held&&(!s.briefed||s.delivered))||(s.delivered&&!s.briefed))return false;this.reset();Object.assign(this,s);this.enter(s.scene,s.scene==='home'?119:s.scene==='diner'?90:s.delivered?850:160,false);return true}
enter(scene,x,record=true){this.scene=scene;Object.assign(this.p,{x,y:218,v:0,vy:0,ground:true,buffer:0,fire:0});this.cam=0;this.bubbles=[];if(record)this.save(this.snapshot())}
get pose(){let p=this.p;return p.fire>.15?'shoot':!p.ground?p.vy<0?'jump':'fall':p.land>0?'land':Math.abs(p.v)>8?'walk':'idle'}
get target(){if(this.speech.length)return null;let x=this.p.x,near=(a,d=43)=>Math.abs(x-a)<d&&this.p.y>184;
if(this.scene==='home'){if(near(347,48)&&!this.fed)return ['غاري','إطعام غاري','feed',347];if(near(443,42))return ['الباب',this.fed?'اخرج إلى الحي':'أطعم غاري أولًا','exit',443];}
if(this.scene==='street'){if(near(135))return ['المنزل','ادخل المنزل','home',135];if(near(430))return ['بسيط','تحدث إلى بسيط','patrick',430];if(near(690))return ['شفيق','تحدث إلى شفيق','squid',690];if(near(865,48)&&this.briefed&&!this.delivered)return ['صندوق التوصيل',this.held?'سلّم الطرد':'أحضر الطرد أولًا','deliver',865];if(near(1180,50))return ['المطعم','ادخل المطعم','diner',1180];}
if(this.scene==='diner'){if(near(85))return ['الباب','اخرج إلى الحي','street',85];if(near(445,64)&&!this.briefed)return ['مستر سلطع','تحدث إلى مستر سلطع','brief',445];}
return null}
get tip(){if(this.scene==='home')return this.fed?'الباب ينتظرك — اخرج إلى الحي':'أطعم غاري قبل الذهاب إلى العمل';if(this.delivered)return 'اكتمل أول توصيل! يمكنك زيارة المنزل والحي';if(this.held)return 'أوصل الطرد إلى صندوق التوصيل قرب شفيق';if(this.briefed)return 'أصب الطرد عند آلة التوصيل بفقاعة F';if(this.scene==='diner')return 'تحدث إلى مستر سلطع';return 'اتجه إلى مطعم مستر سلطع'}
tell(lines){this.speech=lines;this.p.v=0;this.sound('speak')}
action(key){if(this.speech.length){if(key==='use'){this.speech.shift();if(this.speech.length)this.sound('speak')}return}if(key==='jump'){this.p.buffer=.15;return}if(key==='shoot'){if(this.p.fire<=0){this.p.fire=.31;this.bubbles.push({x:this.p.x+16*this.p.face,y:this.p.y-22,v:260*this.p.face,life:1.15});this.sound('bubble')}return}if(key!=='use')return;const id=this.target?.[2];switch(id){
case 'feed':this.fed=true;this.sound('collect');this.tell([['غاري','مياو!'],['سبونج بوب','فطور لذيذ، ويوم جميل للعمل!']]);this.save(this.snapshot());break;
case 'exit':if(this.fed)this.enter('street',168);else this.notice='لا تنس غاري!';break;
case 'home':this.enter('home',410);break;
case 'patrick':this.seen.patrick=true;this.tell([['بسيط','سأرسل صخرتي إلى نفسي. هكذا تصلني هدية!'],['سبونج بوب','فكرة... لا تخلو من المفاجآت!']]);break;
case 'squid':this.seen.squid=true;this.tell([['شفيق','أرجو أن يكون هذا اليوم هادئًا.'],['سبونج بوب','صباح الخير يا شفيق!']]);break;
case 'diner':this.enter('diner',95);break;
case 'street':this.enter('street',1140);break;
case 'brief':this.briefed=true;this.sticker=true;this.tell([['مستر سلطع','خدمة توصيل جديدة! لا أجرة لسائق واحد!'],['سبونج بوب','وهل جربت الجهاز؟'],['مستر سلطع','بالطبع! تأكدت من أن ثمنه مناسب. اضرب الطرد بفقاعة وأوصله إلى صندوق الحي.']]);this.save(this.snapshot());break;
case 'deliver':if(this.held){this.held=false;this.delivered=true;this.sound('collect');this.tell([['سبونج بوب','وصل الطلب! لكن... لماذا تطفو كل تلك الفقاعات؟']]);this.save(this.snapshot())}else this.notice='الطرد ما زال في المطعم';break;
default:if(this.held){this.held=false;this.notice='عاد الطرد إلى نقطة الاستلام';this.save(this.snapshot())}
}}
tick(dt,dir=0){this.elapsed+=dt;if(this.speech.length)return;this.t+=dt;let p=this.p;p.fire=Math.max(0,p.fire-dt);p.land=Math.max(0,p.land-dt);p.buffer=Math.max(0,p.buffer-dt);p.coyote=p.ground?.105:Math.max(0,p.coyote-dt);if(p.buffer>0&&p.coyote>0){p.vy=-270;p.ground=false;p.coyote=0;p.buffer=0;this.sound('jump')}if(dir)p.face=Math.sign(dir);let goal=dir*145;p.v+=(goal-p.v)*Math.min(1,dt*(dir?12:18));p.x=clamp(p.x+p.v*dt,20,bounds[this.scene]-20);p.vy+=730*dt;p.y+=p.vy*dt;if(p.y>=218){if(!p.ground){p.land=.12;this.sound('land')}p.y=218;p.vy=0;p.ground=true}p.step+=Math.abs(p.v)*dt*.08;
for(const b of this.bubbles){b.x+=b.v*dt;b.life-=dt;if(this.scene==='diner'&&this.briefed&&!this.delivered&&!this.held&&Math.abs(b.x-545)<17&&Math.abs(b.y-196)<24){b.life=0;this.held=true;this.sound('collect');this.save(this.snapshot())}}
this.bubbles=this.bubbles.filter(b=>b.life>0)}
camera(w){this.cam=clamp(this.p.x-w*.43,0,Math.max(0,bounds[this.scene]-w))}
}
return {Run,STEP,bounds,clamp};
})();
