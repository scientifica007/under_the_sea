const Tide=(function makeGame(){
 const STEP=1/120,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const ground=[[0,740,218],[818,1260,218],[1260,1600,180],[1678,2100,218],[2182,2630,218],[2630,3020,180],[3100,3540,218],[3620,4070,218],[4150,4540,180],[4540,5700,218]];
 const cells=[{x:1430,y:163,gate:1550},{x:2830,y:163,gate:2970},{x:4330,y:163,gate:4490}];
 const currents=[{a:930,b:1195,offset:0},{a:2280,b:2580,offset:1.3},{a:3700,b:4020,offset:2.8}];
 const drones=[[1090,171],[1940,180],[2450,172],[3320,175],[3900,170]];
 const checkpoints=[[850,218],[2220,218],[3650,218],[4690,218]];
 const names={pilot:'سبونج بوب',chef:'مستر سلطع',scout:'ساندي',anchor:'بسيط',sound:'شفيق',plankton:'بلانكتون'};
 const namesOfPlaces=['بوابة الأعماق','وادي التيارات','حطام الغواصة','محطة الطاقة الغارقة','الخندق المظلم','قلعة بلانكتون'];
 class Run{
 constructor(sound=()=>{}){this.sound=sound;this.reset()}
 reset(){Object.assign(this,{p:{x:110,y:218,v:0,vy:0,ground:true,face:1,step:0,fire:0,land:0,buffer:0,coyote:.1},time:0,elapsed:0,cam:0,snap:true,speech:[],then:null,briefed:false,powered:[false,false,false],stuns:drones.map(()=>0),bubbles:[],sparks:[],notice:'',noticeLeft:0,safety:0,spawn:[110,218],deaths:0,fall:0,ending:-1,won:false,pearl:false,bossHits:0,bossTime:0,bossActive:false,shots:[],lastVolley:-1})}
 get count(){return this.powered.filter(Boolean).length}
 get region(){return [740,1678,2182,3100,4540].filter(x=>this.p.x>=x).length}
 get pose(){let p=this.p;return this.ending>=0?'wave':p.fire>.15?'shoot':!p.ground?p.vy>5?'fall':'jump':p.land>0?'land':Math.abs(p.v)>4?'walk':'idle'}
 phase(i){return(this.time+currents[i].offset)%6}
 get ci(){return currents.findIndex(c=>this.p.x>=c.a&&this.p.x<=c.b)}
 get current(){return this.ci>=0||this.bossActive&&this.bossHits<3}
 get bossPhase(){return this.bossTime%6}
 get open(){return this.bossActive&&this.bossPhase>=3.1&&this.bossPhase<5.7&&this.bossHits<3}
 get tide(){return this.ci>=0?(this.phase(this.ci)<1?'warn':this.phase(this.ci)<3?'surge':'calm'):this.open?'calm':this.bossPhase<1?'warn':'surge'}
 get tideLeft(){return this.ci>=0?1-this.phase(this.ci)/6:1-this.bossPhase/6}
 drone(i){let [x,y]=drones[i];return[x+Math.sin(this.time*1.4+i)*28,y+Math.sin(this.time*2+i)*23]}
 get tip(){if(!this.briefed)return'تحدّث إلى ساندي';if(this.bossHits===3)return'تحدّث إلى بسيط قرب المنارة';if(this.bossActive)return this.open?`القلب مكشوف! أصبه بفقاعة • ${this.bossHits}/3`:'الدرع مغلق • اقفز فوق نبضات الطاقة';if(this.ci>=0&&this.tide!=='calm')return'تيار معاكس • انتظر الهدوء أو تقدّم بحذر';return`أعد تشغيل محطات الطاقة ${this.count}/3 • أصب البلورات بفقاعة`}
 get target(){if(this.speech.length||this.fall>0||this.ending>=0)return null;let x=this.p.x;if(!this.briefed&&Math.abs(x-290)<65)return[290,148,'تحدّث إلى ساندي','brief'];if(this.bossHits===3&&Math.abs(x-5540)<68)return[5540,148,'أعد تشغيل المنارة مع بسيط','finish'];return null}
 tell(lines,done){this.speech=lines;this.then=done;this.p.v=0;this.p.buffer=0;this.sound('speak')}
 prompt(msg,d=2.6){this.notice=msg;this.noticeLeft=d}
 action(k){if(this.won||this.fall>0||this.ending>=0)return;if(this.speech.length){if(k==='use'||k==='jump'){this.speech.shift();if(!this.speech.length){let f=this.then;this.then=null;if(f)f()}else this.sound('speak')}return}let p=this.p;if(k==='jump'){p.buffer=.16;return}if(k==='shoot'){if(p.fire>0)return;p.fire=.38;this.bubbles.push({x:p.x+p.face*15,y:p.y-15,v:p.face*205,life:1.2});this.sound('bubble');return}if(k==='use'&&this.target){if(this.target[3]==='brief')this.tell([['scout','انطفأت منارة الأعماق! بلانكتون فصل ثلاث محطات للطاقة.'],['pilot','سأشغّل المحطات وأواجه آلته.']],()=>{this.briefed=true;this.prompt('أصب البلورات الثلاث بالفقاعات')});else this.tell([['anchor','عاد الضوء! الآن أستطيع رؤية طعامي!'],['pilot','نجحت مهمتنا يا بسيط!']],()=>{this.ending=0;this.sound('collect');this.burst(5540,150,40,'#ffe9a0')})}}
 burst(x,y,n,col){for(let i=0;i<n;i++){let a=i*Math.PI*2/n;this.sparks.push({x,y,vx:Math.cos(a)*55,vy:Math.sin(a)*55-15,life:.6+i%4*.12,col})}}
 lose(msg){if(this.fall>0)return;this.deaths++;this.fall=.65;this.sound('lose');this.prompt(msg);this.burst(this.p.x,Math.min(270,this.p.y-15),18,'#aaffff')}
 revive(){Object.assign(this.p,{x:this.spawn[0],y:this.spawn[1],v:0,vy:0,ground:true,fire:0,buffer:0,coyote:.1});this.bubbles=[];this.shots=[];this.safety=1.7;this.snap=true}
 tick(dt,dir=0){if(this.won)return;this.elapsed+=dt;if(this.speech.length)return;this.time+=dt;this.noticeLeft-=dt;this.safety-=dt;this.stuns=this.stuns.map(s=>Math.max(0,s-dt));for(let s of this.sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=45*dt;s.life-=dt}this.sparks=this.sparks.filter(s=>s.life>0);if(this.ending>=0){this.ending+=dt;if(this.ending>4)this.won=true;return}if(this.fall>0){this.fall-=dt;if(this.fall<=0)this.revive();return}
 let p=this.p;if(this.count===3&&p.x>=4770&&!this.bossActive&&this.bossHits<3){this.bossActive=true;this.bossTime=0;this.prompt('آلة بلانكتون! اقفز فوق النبضات ثم أصب القلب المكشوف')}
 if(this.bossActive&&this.bossHits<3){this.bossTime+=dt;let cycle=Math.floor(this.bossTime/6);if(this.bossPhase>=1&&this.lastVolley!==cycle){this.lastVolley=cycle;this.shots.push({x:5300,y:202,v:-145,life:4.6},{x:5300,y:165,v:-110,life:4.8})}}
 for(let s of this.shots){s.x+=s.v*dt;s.life-=dt;if(this.safety<=0&&Math.abs(p.x-s.x)<15&&Math.abs(p.y-19-s.y)<15){s.life=0;this.lose('نبضة طاقة! عد إلى آخر علم')}}this.shots=this.shots.filter(s=>s.life>0)
 for(let b of this.bubbles){b.x+=b.v*dt;b.y-=3*dt;b.life-=dt;for(let i=0;i<cells.length&&b.life>0;i++){let c=cells[i];if(!this.powered[i]&&Math.abs(b.x-c.x)<18&&Math.abs(b.y-c.y)<22){this.powered[i]=true;b.life=0;this.sound('collect');this.burst(c.x,c.y,25,'#72ffcf');this.prompt(`المحطة ${i+1} تعمل الآن`)}}
 if(b.life>0&&this.bossActive&&this.bossHits<3&&Math.abs(b.x-5300)<25&&Math.abs(b.y-200)<29){b.life=0;if(this.open){this.bossHits++;this.burst(5300,200,30,'#ffe581');this.sound('collect');this.prompt(`أصبت القلب ${this.bossHits}/3`);if(this.bossHits===3){this.shots=[];this.prompt('عُطّلت الآلة! توجّه نحو المنارة')}}else{this.burst(5300,200,12,'#8bc7ff');this.prompt('ارتدت الفقاعة عن الدرع')}}
 for(let i=0;i<drones.length&&b.life>0;i++){let [x,y]=this.drone(i);if(Math.abs(b.x-x)<19&&Math.abs(b.y-y)<20){this.stuns[i]=4;b.life=0;this.burst(x,y,12,'#8ffffa')}}}this.bubbles=this.bubbles.filter(b=>b.life>0);
 p.fire-=dt;p.land-=dt;p.buffer-=dt;p.coyote=p.ground?.115:p.coyote-dt;if(p.buffer>0&&p.coyote>0){p.vy=-217;p.coyote=0;p.buffer=0;p.ground=false;this.sound('jump')}
 let force=this.ci>=0&&this.tide==='surge'?-32:0,acc=(dir===0?1230:p.ground?975:755)*dt;p.v+=clamp(dir*105+force-p.v,-acc,acc);if(dir)p.face=dir;
 let oldX=p.x,prev=p.y,gate=!this.briefed?380:cells.find((c,i)=>!this.powered[i])?.gate||(this.bossHits<3?5325:5650);p.x=clamp(p.x+p.v*dt,20,gate-6);if(p.ground)p.step+=Math.abs(p.x-oldX)*.28;
 p.vy=Math.min(337,p.vy+366*dt);p.y+=p.vy*dt;for(let [a,z,y] of ground)if(prev>y+2&&p.y>y+2){if(oldX<=a-6&&p.x>a-6)p.x=a-6;if(oldX>=z+6&&p.x<z+6)p.x=z+6}
 let was=p.ground;p.ground=false;for(let [a,z,y] of ground)if(p.vy>=0&&p.x>=a-5&&p.x<=z+5&&prev<=y+1&&p.y>=y){p.y=y;p.vy=0;p.ground=true}if(!was&&p.ground){p.land=.105;this.sound('land')}
 for(let [x,y] of checkpoints)if(p.ground&&Math.abs(p.x-x)<25&&Math.abs(p.y-y)<2&&x>this.spawn[0]){this.spawn=[x,y];this.sound('save');this.prompt('حُفظ التقدّم عند العلم')}
 if(!this.pearl&&Math.abs(p.x-3410)<18&&Math.abs(p.y-218)<28){this.pearl=true;this.sound('collect');this.prompt('عثرت على لؤلؤة الأعماق')}
 if(p.y>294)this.lose('سقوط • عودة إلى آخر علم');else if(this.safety<=0)for(let i=0;i<drones.length;i++){let [x,y]=this.drone(i);if(!this.stuns[i]&&Math.abs(p.x-x)<17&&Math.abs(p.y-19-y)<22){this.lose('اصطدام بالحارس الآلي! استخدم الفقاعة');break}}
 }
 camera(dt,w){let goal=clamp(this.p.x-w*.4,0,5700-w);this.cam=this.snap?goal:this.cam+(goal-this.cam)*(1-Math.exp(-dt*8));this.snap=false}
 }
 return{Run,STEP,clamp,ground,cells,currents,drones,checkpoints,names,namesOfPlaces}
})();
