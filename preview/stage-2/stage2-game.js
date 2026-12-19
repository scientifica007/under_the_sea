const Tide=(function makeGame(){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),STEP=1/120;
 const ground=[[0,1100,218],[1160,2050,218],[2110,2580,218],[2580,3100,140],[3100,3700,218],[3760,4530,218],[4590,5220,218]];
 const cages=[{x:970,y:202,gate:1050},{x:2330,y:202,gate:2420},{x:4420,y:202,gate:4510}], checkpoints=[[1230,218],[2180,218],[2750,140],[3200,218],[3840,218],[4670,218]];
 const names={pilot:'سبونج بوب',anchor:'بسيط',sound:'شفيق',scout:'ساندي',chef:'مستر سلطع',pet:'غاري'},namesOfPlaces=['مطعم مستر سلطع','حقول قناديل البحر','كهف البلّور','محطة بلانكتون','محمية القناديل'];
 const hazards=[[1580,157,63,4.8],[3400,158,61,5.4],[4050,160,62,4.7]];
 class Run{
 constructor(sound=()=>{}){this.sound=sound;this.reset();}
 reset(){Object.assign(this,{p:{x:130,y:218,v:0,vy:0,ground:true,face:1,step:0,fire:0,land:0,buffer:0,coyote:.1,floor:null},time:0,elapsed:0,cam:0,snap:true,speech:[],then:null,briefed:false,freed:[false,false,false],stuns:[0,0,0],bubbles:[],sparks:[],notice:'',noticeLeft:0,safety:0,spawn:[130,218],deaths:0,fall:0,ending:-1,won:false,pearl:false,current:0,out:true});}
 get count(){return this.freed.filter(Boolean).length;}
 get hasBell(){return this.count===3;}
 get region(){let x=this.p.x;return x<600?0:x<2000?1:x<3180?2:x<4700?3:4;}
 get pose(){let p=this.p;return this.ending>=0?'wave':p.fire>.15?'shoot':!p.ground?p.vy>5?'fall':'jump':p.land>0?'land':Math.abs(p.v)>4?'walk':'idle';}
 get liftY(){return 218-100*(.5-.5*Math.cos(this.time*Math.PI*2/6));}
 get jellyfish(){return hazards.map(([x,y,a,period],i)=>[x,y+Math.sin(this.time*2*Math.PI/period+i)*a]);}
 get tip(){let x=this.p.x;if(!this.briefed)return 'تحدّث إلى مستر سلطع قرب المطعم';if(x>2470&&x<2580&&this.freed[1])return 'اصعد المصعد ثم اقفز يمينًا عند القمّة';if(x>3120&&x<3330&&!this.pearl)return 'لؤلؤة بلّورية اختيارية • تابع الإنقاذ';if(x>4700&&this.count===3)return 'تحدّث إلى ساندي لإطلاق القناديل';return `القناديل المحرّرة ${this.count}/3 • أصب القفل المضيء بفقاعة`;}
 get target(){if(this.speech.length||this.fall>0||this.ending>=0)return null;let x=this.p.x;if(!this.briefed&&Math.abs(x-315)<70)return [315,148,'تحدّث إلى مستر سلطع','brief'];if(this.count===3&&Math.abs(x-5050)<70)return [5050,148,'تحدّث إلى ساندي','finish'];return null;}
 tell(lines,done){this.speech=lines;this.then=done;this.p.v=0;this.p.buffer=0;this.sound('speak');}
 prompt(msg,d=2.5){this.notice=msg;this.noticeLeft=d;}
 action(key){if(this.won||this.fall>0||this.ending>=0)return;if(this.speech.length){if(key==='use'||key==='jump'){this.speech.shift();if(!this.speech.length){const f=this.then;this.then=null;if(f)f();}else this.sound('speak');}return;}
 if(key==='jump'){this.p.buffer=.16;return;}if(key==='shoot'){if(this.p.fire>0)return;this.p.fire=.38;this.bubbles.push({x:this.p.x+this.p.face*15,y:this.p.y-15,v:this.p.face*190,life:1.25});this.sound('bubble');return;}if(key!=='use'||!this.target)return;
 if(this.target[3]==='brief')this.tell([['chef','يا سبونج بوب! اختفت القناديل من الحقول. بسيط رأى آلة غريبة خلف الكهف!'],['anchor','كانت تلمع وتصدر فقاعات... اعتقدت أنها ماكينة عصير!'],['pilot','سأفتح الأقفاص بفقاعاتي وأعيد القناديل إلى المحمية.']],()=>{this.briefed=true;this.prompt('أصب الأقفال المضيئة بفقاعاتك');});
 else this.tell([['scout','رائع! حرّرت القناديل الثلاثة وعطّلت أقفال الآلة.'],['pilot','لنستمتع برؤيتها تعود إلى الحقول!']],()=>{this.ending=0;this.sound('collect');this.burst(5050,164,32,'#f9b6ff');});}
 burst(x,y,n,col){for(let i=0;i<n;i++){let a=i*Math.PI*2/n;this.sparks.push({x,y,vx:Math.cos(a)*45,vy:Math.sin(a)*55-15,life:.6+i%3*.15,col});}}
 checkpoint(x,y){if(x<=this.spawn[0])return;this.spawn=[x,y];this.sound('save');this.prompt('حُفظ التقدّم عند العلم');}
 lose(msg){this.deaths++;this.fall=.65;this.sound('lose');this.burst(this.p.x,Math.min(this.p.y-10,270),18,'#aaffff');this.prompt(msg);}
 revive(){Object.assign(this.p,{x:this.spawn[0],y:this.spawn[1],v:0,vy:0,ground:true,floor:null,fire:0,buffer:0,coyote:.1});this.bubbles=[];this.safety=2;this.snap=true;}
 tick(dt,dir=0){if(this.won)return;this.elapsed+=dt;if(this.speech.length)return;const oldLift=this.liftY;this.time+=dt;this.noticeLeft-=dt;this.safety-=dt;
 for(let i=0;i<3;i++)this.stuns[i]=Math.max(0,this.stuns[i]-dt);
 for(const b of this.sparks){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=45*dt;b.life-=dt;}this.sparks=this.sparks.filter(b=>b.life>0);
 if(this.ending>=0){this.ending+=dt;if(this.ending>3.5)this.won=true;return;}if(this.fall>0){this.fall-=dt;if(this.fall<=0)this.revive();return;}
 let p=this.p;for(const b of this.bubbles){b.x+=b.v*dt;b.y-=5*dt;b.life-=dt;for(let i=0;i<3;i++){const c=cages[i];if(!this.freed[i]&&this.briefed&&Math.abs(b.x-c.x)<17&&Math.abs(b.y-c.y)<22){this.freed[i]=true;b.life=0;this.sound('shell');this.burst(c.x,c.y,22,'#f9a5ff');this.prompt(`تحرّر القنديل ${this.count}/3`);break;}}
 if(b.life>0)this.jellyfish.forEach(([x,y],i)=>{if(Math.abs(x-b.x)<18&&Math.abs(y-b.y)<24){this.stuns[i]=4;b.life=0;this.burst(x,y,9,'#93fbff');this.sound('bubble');}});}
 this.bubbles=this.bubbles.filter(b=>b.life>0);p.fire-=dt;p.land-=dt;p.buffer-=dt;p.coyote=p.ground?.115:p.coyote-dt;if(p.floor==='lift')p.y+=this.liftY-oldLift;
 if(p.buffer>0&&p.coyote>0){p.vy=-217;p.coyote=0;p.buffer=0;p.ground=false;p.floor=null;this.sound('jump');}
 const acc=(dir===0?1230:p.ground?975:755)*dt;p.v+=clamp(dir*100-p.v,-acc,acc);if(dir)p.face=dir;
 const oldX=p.x,prev=p.y,gate=!this.briefed?380:cages.find((c,i)=>!this.freed[i])?.gate||5185;p.x=clamp(p.x+p.v*dt,20,gate-6);if(p.ground)p.step+=Math.abs(p.x-oldX)*.28;
 p.vy=Math.min(337,p.vy+366*dt);p.y+=p.vy*dt;for(const [a,z,y] of ground)if(prev>y+2&&p.y>y+2){if(oldX<=a-6&&p.x>a-6)p.x=a-6;if(oldX>=z+6&&p.x<z+6)p.x=z+6;}
 const was=p.ground;p.ground=false;p.floor=null;const land=(a,z,y,f=null)=>{if(p.vy>=0&&p.x>=a-5&&p.x<=z+5&&prev<=y+1&&p.y>=y){p.y=y;p.vy=0;p.ground=true;p.floor=f;}};
 if(this.freed[1])land(2500,2574,this.liftY,'lift');for(const [a,z,y] of ground)land(a,z,y);
 if(!was&&p.ground){p.land=.105;this.sound('land');}
 for(const [x,y] of checkpoints)if(p.ground&&Math.abs(p.x-x)<32)this.checkpoint(x,y);
 if(!this.pearl&&Math.abs(p.x-3290)<18&&Math.abs(p.y-218)<28){this.pearl=true;this.sound('collect');this.burst(3290,194,20,'#74e8ff');this.prompt('عثرت على لؤلؤة الكهف البلّورية');}
 if(p.y>294)this.lose('عودة إلى آخر علم');else if(this.safety<=0)this.jellyfish.some(([x,y],i)=>{if(!this.stuns[i]&&Math.abs(p.x-x)<17&&Math.abs(p.y-19-y)<24){this.lose('لسعة قنديل! أبطئه بفقاعة أو انتظر');return true;}return false;});}
 camera(dt,w){let goal=clamp(this.p.x-w*.4,0,5220-w);this.cam=this.snap?goal:this.cam+(goal-this.cam)*(1-Math.exp(-dt*8));this.snap=false;}
 }
 return {Run,STEP,clamp,ground,cages,checkpoints,names,namesOfPlaces};
})();
