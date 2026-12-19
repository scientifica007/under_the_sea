const Tide=(function makeGame(){
 const STEP=1/120,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),sin=Math.sin,cos=Math.cos;
 const ground=[[0,780,218],[875,1260,218],[1260,1500,178],[1500,1880,218],[1975,2320,218],[2610,3000,218],[3000,3340,170],[3340,3700,122],[3700,4030,218],[4125,4590,218],[4685,5100,218],[5100,5500,170],[5500,5920,218],[6015,6500,218],[6500,6900,178],[6900,7320,218],[7415,7950,218],[8045,8550,218]];
 const cages=[{x:1750,y:202,gate:1835,ground:218,needed:1},{x:3540,y:106,gate:3650,ground:122,needed:2},{x:7080,y:202,gate:7250,ground:218,needed:2}];
 const relays=[{x:5740,y:202},{x:6730,y:162}];
 const checkpoints=[[940,218],[1590,218],[2030,218],[2680,218],[3060,170],[3410,122],[3780,218],[4200,218],[4760,218],[5160,170],[5570,218],[6090,218],[6560,178],[6970,218],[7480,218],[8110,218]];
 const hazards=[[1100,153,64,5.2,16],[1635,153,63,4.6,10],[2820,153,64,5.5,18],[3220,107,56,4.8,12],[3890,153,62,5,16],[5410,108,61,4.7,12],[6340,153,63,5.1,21],[7700,153,63,4.9,18]];
 const vents=[{x:4350,y:218,offset:0},{x:4900,y:218,offset:1.7},{x:6205,y:218,offset:3.1}];
 const names={pilot:'سبونج بوب',anchor:'بسيط',sound:'شفيق',scout:'ساندي',chef:'مستر سلطع',pet:'غاري',plankton:'بلانكتون'};
 const namesOfPlaces=['مطعم مستر سلطع','حقول القناديل','حطام السفينة','كهف البلّور','مضائق الينابيع','مختبر بلانكتون','محمية القناديل'];
 const sections=[600,1900,2660,4050,5510,7330];
 class Run{
  constructor(sound=()=>{}){this.sound=sound;this.reset();}
  reset(){Object.assign(this,{p:{x:130,y:218,v:0,vy:0,ground:true,face:1,step:0,fire:0,land:0,buffer:0,coyote:.1,floor:null},time:0,elapsed:0,cam:0,snap:true,speech:[],then:null,briefed:false,freed:[false,false,false],hits:[0,0,0],relays:[false,false],key:false,stuns:hazards.map(()=>0),bubbles:[],sparks:[],notice:'',noticeLeft:0,safety:0,spawn:[130,218],deaths:0,fall:0,ending:-1,won:false,pearl:false,out:true,lockFlash:[0,0,0],met:[]});}
  get count(){return this.freed.filter(Boolean).length;}
  get region(){return sections.filter(x=>this.p.x>=x).length;}
  get pose(){let p=this.p;return this.ending>=0?'wave':p.fire>.15?'shoot':!p.ground?p.vy>5?'fall':'jump':p.land>0?'land':Math.abs(p.v)>4?'walk':'idle';}
  get raftX(){return 2350+230*(.5-.5*cos(this.time*Math.PI*2/9));}
  get jellyfish(){return hazards.map(([x,y,a,period,dx],i)=>[x+dx*sin(this.time*.7+i),y+sin(this.time*2*Math.PI/period+i)*a]);}
  vent(i){let u=(this.time+vents[i].offset)%5.4;return {phase:u<1?'warn':u<2.45?'surge':'calm',left:u<1?1-u:u<2.45?(2.45-u)/1.45:(5.4-u)/2.95};}
  shield(i){if(i===0)return this.key;if(i===2&&!this.relays.every(Boolean))return false;return (this.time+(i===2?1.1:0))%4.8>=2.35;}
  get nearestVent(){return vents.findIndex(v=>Math.abs(v.x-this.p.x)<140);}
  get nearestShield(){return cages.findIndex((c,i)=>i>0&&!this.freed[i]&&Math.abs(c.x-this.p.x)<215);}
  get current(){return this.nearestVent>=0||this.nearestShield>=0?1:0;}
  get tide(){let i=this.nearestVent;if(i>=0)return this.vent(i).phase;return this.shield(this.nearestShield)?'calm':'surge';}
  get tideLeft(){let i=this.nearestVent;if(i>=0)return this.vent(i).left;let u=(this.time+(this.nearestShield===2?1.1:0))%4.8;return u<2.35?1-u/2.35:(4.8-u)/2.45;}
  get tip(){let x=this.p.x;
   if(!this.briefed)return 'تحدّث إلى مستر سلطع';
   if(x<1835){if(!this.key)return 'اقفز إلى الحافة واجمع مفتاح القفص الذهبي';return 'أصب قفل القفص الأول بفقاعة';}
   if(x>2230&&x<2620)return 'انتظر الطوّافة الخشبية، اقفز إليها ثم اعبر الهوّة';
   if(x>2950&&x<3650&&!this.freed[1])return this.shield(1)?`القفل مكشوف الآن! ${this.hits[1]}/2`:'درع القفص مضاء • انتظر حتى ينطفئ';
   if(x>4070&&x<5050){let i=this.nearestVent;return i>=0?this.vent(i).phase==='calm'?'الينبوع هادئ • اعبر الآن':'الينبوع ساخن • انتظر الإشارة الخضراء':'اقفز فوق الفجوات وانتبه للينابيع';}
   if(x>5510&&x<7250){if(!this.relays[0])return 'أصب المرحّل النحاسي الأول بفقاعة';if(!this.relays[1])return 'اصعد إلى المرحّل الثاني وعطّله';return this.shield(2)?`الدرع مفتوح • القفل الأخير ${this.hits[2]}/2`:'انتظر انطفاء الدرع الأزرق';}
   if(x>8100&&this.count===3)return 'تحدّث إلى ساندي عند المحمية';
   return `القناديل المحرّرة ${this.count}/3 • اقفز وتجنّب اللسعات`;
  }
  get target(){if(this.speech.length||this.fall>0||this.ending>=0)return null;const x=this.p.x;
   if(!this.briefed&&Math.abs(x-315)<70)return [315,148,'تحدّث إلى مستر سلطع','brief'];
   for(const [id,X,Y,txt] of [['anchor',560,150,'تحدّث إلى بسيط'],['sound',2140,150,'تحدّث إلى شفيق'],['scout',4190,150,'تحدّث إلى ساندي'],['plankton',5580,150,'استمع إلى بلانكتون']])if(!this.met.includes(id)&&Math.abs(x-X)<46)return [X,Y,txt,id];
   if(this.count===3&&Math.abs(x-8320)<70)return [8320,148,'أطلق القناديل مع ساندي','finish'];return null;}
  tell(lines,done){this.speech=lines;this.then=done;this.p.v=0;this.p.buffer=0;this.sound('speak');}
  prompt(msg,d=2.7){this.notice=msg;this.noticeLeft=d;}
  action(k){if(this.won||this.fall>0||this.ending>=0)return;if(this.speech.length){if(k==='use'||k==='jump'){this.speech.shift();if(!this.speech.length){let f=this.then;this.then=null;if(f)f();}else this.sound('speak');}return;}
   let p=this.p;if(k==='jump'){p.buffer=.16;return;}if(k==='shoot'){if(p.fire>0)return;p.fire=.38;this.bubbles.push({x:p.x+p.face*15,y:p.y-15,v:p.face*190,life:1.2});this.sound('bubble');return;}if(k!=='use'||!this.target)return;
   const id=this.target[3];
   if(id==='brief')this.tell([['chef','بلانكتون نصب أقفاصًا لسرقة قناديل البحر! لقد فرغت الحقول.'],['pilot','سأحرّرها، مهما حاول إيقافي.']],()=>{this.briefed=true;this.prompt('اعبر الحقول وابحث عن المفتاح الذهبي');});
   else if(id==='finish')this.tell([['scout','نجحت! المفتاح والدرع والمرحّلان... تفوقت على آلة بلانكتون.'],['pilot','أهلًا بعودتكم إلى الحقول يا أصدقائي!']],()=>{this.ending=0;this.sound('collect');this.burst(8320,164,36,'#f9b6ff');});
   else {const lines={anchor:[['anchor','وجدت مفتاحًا فوق الصخرة! حاولت أكله لكنه قاسٍ جدًا.']],sound:[['sound','الطوّافة تتحرك ذهابًا وإيابًا. انتظرها ولا تقفز قبل أن تقترب.']],scout:[['scout','الينابيع تضيء برتقاليًا قبل الاندفاع. الأخضر يعني أن الطريق آمن.']],plankton:[['plankton','لن تهزم درعي! المرحّلان يمدّانه بالطاقة... مهلاً، لماذا أخبرتك؟']]};this.tell(lines[id],()=>this.met.push(id));}}
  burst(x,y,n,col){for(let i=0;i<n;i++){let a=i*Math.PI*2/n;this.sparks.push({x,y,vx:cos(a)*(35+i%4*12),vy:sin(a)*58-16,life:.5+i%4*.15,col});}}
  checkpoint(x,y){if(x<=this.spawn[0])return;this.spawn=[x,y];this.sound('save');this.prompt('حُفظ التقدّم عند العلم');}
  lose(msg){if(this.fall>0)return;this.deaths++;this.fall=.65;this.sound('lose');this.burst(this.p.x,Math.min(this.p.y-10,270),20,'#aaffff');this.prompt(msg);}
  revive(){Object.assign(this.p,{x:this.spawn[0],y:this.spawn[1],v:0,vy:0,ground:true,floor:null,fire:0,buffer:0,coyote:.1});this.bubbles=[];this.safety=1.6;this.snap=true;}
  tick(dt,dir=0){if(this.won)return;this.elapsed+=dt;if(this.speech.length)return;
   const prevRaft=this.raftX;this.time+=dt;this.noticeLeft-=dt;this.safety-=dt;
   this.stuns=this.stuns.map(s=>Math.max(0,s-dt));this.lockFlash=this.lockFlash.map(s=>Math.max(0,s-dt));
   for(const b of this.sparks){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=45*dt;b.life-=dt;}this.sparks=this.sparks.filter(b=>b.life>0);
   if(this.ending>=0){this.ending+=dt;if(this.ending>4.2)this.won=true;return;}if(this.fall>0){this.fall-=dt;if(this.fall<=0)this.revive();return;}
   let p=this.p;
   for(const b of this.bubbles){b.x+=b.v*dt;b.y-=5*dt;b.life-=dt;
    for(let i=0;i<relays.length&&b.life>0;i++){let r=relays[i];if(!this.relays[i]&&Math.abs(b.x-r.x)<16&&Math.abs(b.y-r.y)<20){this.relays[i]=true;b.life=0;this.sound('shell');this.burst(r.x,r.y,24,'#91ffd1');this.prompt('عُطّل المرحّل '+(i+1));}}
    for(let i=0;i<cages.length&&b.life>0;i++){let c=cages[i];if(this.freed[i]||Math.abs(b.x-c.x)>18||Math.abs(b.y-c.y)>22)continue;b.life=0;this.lockFlash[i]=.45;
     if(!this.shield(i)){this.sound('wood');this.burst(c.x,c.y,12,'#78bfff');this.prompt(i===0?'تحتاج إلى المفتاح الذهبي':i===2&&!this.relays.every(Boolean)?'عطّل المرحّلين أولًا':'ارتدت الفقاعة! انتظر انطفاء الدرع');break;}
     this.hits[i]++;this.sound('shell');this.burst(c.x,c.y,22,'#f9a5ff');
     if(this.hits[i]>=c.needed){this.freed[i]=true;this.sound('collect');this.prompt(`تحرّر القنديل ${this.count}/3`);}else this.prompt(`أصبت القفل ${this.hits[i]}/${c.needed}`);}
    if(b.life>0)this.jellyfish.some(([x,y],i)=>{if(Math.abs(x-b.x)<19&&Math.abs(y-b.y)<24){this.stuns[i]=4;b.life=0;this.burst(x,y,10,'#93fbff');this.sound('bubble');return true;}return false;});
   }this.bubbles=this.bubbles.filter(b=>b.life>0);
   p.fire-=dt;p.land-=dt;p.buffer-=dt;p.coyote=p.ground?.115:p.coyote-dt;
   if(p.floor==='raft')p.x+=this.raftX-prevRaft;
   if(p.buffer>0&&p.coyote>0){p.vy=-217;p.coyote=0;p.buffer=0;p.ground=false;p.floor=null;this.sound('jump');}
   const acc=(dir===0?1230:p.ground?975:755)*dt;p.v+=clamp(dir*100-p.v,-acc,acc);if(dir)p.face=dir;
   const oldX=p.x,prev=p.y,gate=!this.briefed?380:cages.find((c,i)=>!this.freed[i])?.gate||8490;
   p.x=clamp(p.x+p.v*dt,20,gate-6);if(p.ground)p.step+=Math.abs(p.x-oldX)*.28;
   p.vy=Math.min(337,p.vy+366*dt);p.y+=p.vy*dt;
   for(const [a,z,y] of ground)if(prev>y+2&&p.y>y+2){if(oldX<=a-6&&p.x>a-6)p.x=a-6;if(oldX>=z+6&&p.x<z+6)p.x=z+6;}
   let was=p.ground;p.ground=false;p.floor=null;
   const land=(a,z,y,f=null)=>{if(p.vy>=0&&p.x>=a-5&&p.x<=z+5&&prev<=y+1&&p.y>=y){p.y=y;p.vy=0;p.ground=true;p.floor=f;}};
   land(this.raftX-38,this.raftX+38,202,'raft');for(const [a,z,y] of ground)land(a,z,y);
   if(!was&&p.ground){p.land=.105;this.sound('land');}
   for(const [x,y] of checkpoints)if(p.ground&&Math.abs(p.x-x)<25&&Math.abs(p.y-y)<2)this.checkpoint(x,y);
   if(!this.key&&Math.abs(p.x-1370)<23&&Math.abs(p.y-178)<35){this.key=true;this.sound('collect');this.burst(1370,150,24,'#ffe78a');this.prompt('حصلت على المفتاح الذهبي!');}
   if(!this.pearl&&Math.abs(p.x-3805)<15&&Math.abs(p.y-218)<24){this.pearl=true;this.sound('collect');this.burst(3805,194,20,'#74e8ff');this.prompt('عثرت على لؤلؤة البلور');}
   if(p.y>294)this.lose('سقوط • عودة إلى آخر علم');
   else if(this.safety<=0){if(vents.some((v,i)=>Math.abs(p.x-v.x)<18&&this.vent(i).phase==='surge'&&p.y>v.y-112))this.lose('اندفاع الينبوع! انتظر الهدوء');else this.jellyfish.some(([x,y],i)=>{if(!this.stuns[i]&&Math.abs(p.x-x)<17&&Math.abs(p.y-19-y)<24){this.lose('لسعة قنديل! انتظر أو استخدم الفقاعة');return true;}return false;});}
  }
  camera(dt,w){const goal=clamp(this.p.x-w*.4,0,8550-w);this.cam=this.snap?goal:this.cam+(goal-this.cam)*(1-Math.exp(-dt*8));this.snap=false;}
 }
 return {Run,STEP,clamp,ground,cages,relays,checkpoints,vents,names,namesOfPlaces,sections};
})();
