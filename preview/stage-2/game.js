// Fixed-step, feet-based platform physics. World geometry is shared with the renderer.
const Tide=(()=>{
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const ground=[
    [0,780,218],[1050,1640,218],[1640,1890,128],[1890,2390,218],
    [2390,2610,135],[2610,3030,218],[3030,3170,136],[3230,3410,161],
    [3410,3900,218],[4020,4310,140],[4310,4990,220],[4990,5230,133],
    [5230,5720,218],[5840,6210,137],[6210,6940,218]
  ];
  const ledges=[
    [2852,2928,177,'box'],[2960,3030,136,'box'],
    [4372,4500,132,'stone'],[4560,4685,145,'stone'],[4740,4910,134,'stone']
  ];
  const jellyPaths=[
    [2115,168,47,4.7],[3335,113,49,4.4],[4618,93,49,5.2],
    [5360,169,49,4.6],[5898,82,51,4.8]
  ];
  const names={pilot:'سبونج بوب',anchor:'بسيط',sound:'شفيق',scout:'ساندي',chef:'مستر سلطع',pet:'غاري'};
  const shells=[[1576,218],[2326,218],[3962,218,1],[4926,220],[5782,218,2]];
  const namesOfPlaces=['البيت','جسر الحيّ','ساحة الأصداف','ممرّ الشعاب','المطعم'];
  const STEP=1/120, RAISE=43;
  class Run{
    constructor(sound=()=>{}){this.sound=sound;this.reset();}
    reset(){
      this.time=0;this.out=false;this.read=false;this.bridge=-1;this.learnt=false;this.briefed=false;
      this.hasBell=false;this.delivered=false;this.ending=-1;this.won=false;this.pearl=false;this.door=0;
      this.spawn=[132,218];this.deaths=0;this.fall=0;this.safety=0;this.bubbles=[];this.sparks=[];
      this.speech=[];this.then=null;this.notice='';this.noticeLeft=0;this.current=0;
      this.shells=shells.map(([x,y,zone])=>({x,y,zone,rise:0,life:0}));
      this.p={x:119,y:218,v:0,vy:0,face:1,ground:true,floor:null,step:0,land:0,fire:0,coyote:.1,buffer:0};
      this.cam=0;this.snap=true;this.elapsed=0;this.reefTime=0;this.wasOnShell=false;
    }
    get region(){
      return !this.out?0:this.p.x<1190?1:this.p.x<3450?2:this.p.x<6210?3:4;
    }
    get pose(){
      const p=this.p;return this.ending>=0?'wave':p.fire>.16?'shoot':!p.ground?p.vy>5?'fall':'jump':p.land>0?'land':Math.abs(p.v)>4?'walk':'idle';
    }
    get tip(){
      const p=this.p,x=p.x;
      if(!this.out) return this.read?'افتح باب البيت':'اقترب من رسالة غاري';
      if(this.ending>=0)return 'حان وقت الافتتاح!';
      if(this.delivered)return 'اقترب من الجرس واقرعه';
      if(this.hasBell)return x<6320?'اسلك الممرّ إلى المطعم':'سلّم الجرس إلى مستر سلطع';
      if(this.bridge<0)return 'تحدّث إلى بسيط عند الجسر';
      if(this.bridge<2.9)return 'راقب توازن الجسر';
      if(!this.learnt)return 'تحدّث إلى شفيق عند النافذة';
      if(x<1640||x>1930&&x<2390||x>4300&&x<4990&&p.y>167){
        const shell=this.shells.find(s=>Math.abs(s.x-x)<250);
        if(shell?.life>0)return p.floor===shell?'اقفز من الصدفة إلى الحافة':'اقفز على الصدفة الطافية';
        if(shell&&p.x>shell.x+26)return 'استدر وأطلق فقاعة على الصدفة';
        if(shell)return 'أصبِ الصدفة بفقاعة';
      }
      if(x>=2680&&x<3030)return 'تسلّق صناديق الحطام';
      if(x>=3000&&x<3410)return 'اعبر الفجوة وتفادَ القنديل';
      if(!this.briefed)return x<2640?'اتبع الأسهم نحو الشعاب':'ابحث عن ساندي قرب العلم';
      if(this.current){
        return this.tide==='surge'?'تيار قويّ • انتظر':this.tide==='warn'?'انحنَت الأعشاب • احذر':
          p.floor?.zone?'اقفز إلى الحافة':this.shells.some(s=>s.zone===this.current&&s.life>0)?'اقفز على الصدفة':'هدوء • أطلق فقاعة';
      }
      if(x>4160&&x<4730&&!this.pearl)return 'لؤلؤة اختيارية في التجويف';
      if(x>5840)return 'التقط الجرس';
      return 'اعبر الشعاب نحو الجرس';
    }
    get target(){
      if(this.speech.length||this.fall>0||this.ending>=0)return null;
      const p=this.p,x=p.x,near=(a,d)=>Math.abs(x-a)<d;
      if(!this.out){
        if(!this.read&&near(360,55))return [365,182,'اقرأ الرسالة','mail'];
        if(this.read&&near(446,45))return [446,148,'افتح الباب','exit'];
      }else{
        if(this.bridge<0&&near(789,74))return [782,151,'تحدّث إلى بسيط','bridge'];
        if(!this.learnt&&near(1374,68))return [1374,106,'تحدّث إلى شفيق','learn'];
        if(!this.briefed&&near(3670,66))return [3670,151,'تحدّث إلى ساندي','warn'];
        if(!this.hasBell&&near(6040,41))return [6040,78,'خذ الجرس','take'];
        if(this.hasBell&&!this.delivered&&near(6560,62))return [6560,153,'سلّم الجرس','give'];
        if(this.delivered&&near(6636,39))return [6636,134,'اقرع الجرس','ring'];
      }
      return null;
    }
    get tide(){
      const u=this.reefTime%9.6;
      return u<1.6?'warn':u<3.9?'surge':'calm';
    }
    get tideLeft(){
      const u=this.reefTime%9.6;
      return u<1.6?1-u/1.6:u<3.9?1-(u-1.6)/2.3:1-(u-3.9)/5.7;
    }
    get jellyfish(){
      return jellyPaths.map(([x,y,h,period],i)=>[x,y+Math.sin(this.time*Math.PI*2/period+i*.7)*h]);
    }
    get balance(){return clamp((this.bridge-1.45)/1.42,0,1);}
    get bridgeOpen(){return this.bridge>=2.9;}
    get bridgeAngle(){return (1-this.balance)*(.19+Math.sin(this.time*3.4)*.045);}
    get friendX(){return 793+244*clamp(this.bridge/2.68,0,1);}
    get friendY(){return 218-(this.friendX-915)*this.bridgeAngle;}
    tell(lines,done){
      this.speech=lines;this.then=done;this.p.v=0;this.p.buffer=0;this.sound('speak');
    }
    prompt(msg,d=2.4){this.notice=msg;this.noticeLeft=d;}
    action(key){
      if(this.won||this.fall>0||this.ending>=0)return;
      if(this.speech.length){
        if(key==='use'||key==='jump'){
          this.speech.shift();
          if(!this.speech.length){let f=this.then;this.then=null;if(f)f();}
          else this.sound('speak');
        }
        return;
      }
      if(key==='jump'){this.p.buffer=.16;return;}
      if(key==='shoot'){this.fire();return;}
      if(key!=='use')return;
      const q=this.target;
      if(!q)return;
      switch(q[3]){
        case 'mail':this.message();break;
        case 'exit':{
          this.out=true;this.cam=0;this.snap=true;this.p.x=137;this.p.y=218;this.p.vy=0;this.p.v=0;
          this.p.ground=true;this.p.face=1;this.sound('door');break;
        }
        case 'bridge':this.tell([
          ['pilot','يا بسيط، كلّما اقتربتَ منّي ارتفع الطرف الآخر!'],
          ['anchor','أجلس في الطرف البعيد؟ أخيرًا، وظيفة تناسب مؤهّلاتي!']
        ],()=>{this.bridge=0;this.sound('wood');});break;
        case 'learn':this.tell([
          ['sound','فرقعة أخرى تحت نافذتي؟! وجّه فقاعتك نحو صدفة مغلقة.'],
          ['sound','حين تلمسها الفقاعة تطفو قليلًا. اقفز عليها، ودعني أنام!']
        ],()=>{this.learnt=true;this.prompt('أطلق فقاعة نحو الصدفة',3);});break;
        case 'warn':this.tell([
          ['scout','انظر إلى الأعشاب يا سبونج بوب. تنحني قبل أن يندفع الماء.'],
          ['scout','انتظر حتى تعتدل، ثم أطلق فقاعة واقفز على الصدفة. التيار يجرف الفقاعات!'],
          ['pilot','فهمت! وإن زلّت قدمي، أعود إلى العلم.']
        ],()=>{this.briefed=true;this.checkpoint(3782,218);});break;
        case 'take':
          this.hasBell=true;this.sound('collect');this.burst(6040,181,23,'#ffe164');
          this.prompt('انفتح الممرّ المختصر إلى المطعم!',3.2);break;
        case 'give':this.tell([
          ['pilot','وجدت الجرس وراء الشعاب. كاد يفتتح مطعمًا للقناديل!'],
          ['chef','وصلت في الوقت المناسب! علّقته قرب الباب. لك شرف القرعة الأولى.']
        ],()=>{this.delivered=true;this.sound('wood');});break;
        case 'ring':this.ending=0;this.p.v=0;this.p.vy=0;this.sound('ring');this.burst(6636,166,28,'#ffdf42');break;
      }
    }
    message(){
      this.tell([
        ['pet','مياو! مياو!  «ينقر غاري على الظرف عند الباب»'],
        ['chef','يا سبونج بوب، جرف المدّ جرس المطعم إلى ما وراء الشعاب. هل تُعيده قبل الافتتاح؟'],
        ['pilot','سأحضره! احرس البيت يا غاري.']
      ],()=>{this.read=true;this.sound('page');});
    }
    checkpoint(x,y) {
      if(x<=this.spawn[0])return;
      this.spawn=[x,y];this.safety=.65;this.sound('save');this.burst(x,y-40,12,'#7bffba');this.prompt('حُفظ التقدّم عند العلم',2.1);
    }
    fire(){
      const p=this.p;if(p.fire>0)return;
      p.fire=.38;this.sound('bubble');
      const close=this.out&&this.shells.find(s=>Math.abs(s.x-p.x)<28&&Math.abs(p.y-s.y)<22);
      this.bubbles.push({x:close?close.x:p.x+p.face*15,y:p.y-13,v:p.face*178,life:1.18});
    }
    burst(x,y,n,col){
      for(let i=0;i<n;i++){
        const r=2*Math.PI*i/n;this.sparks.push({x,y,vx:Math.cos(r)*(24+i%5*13),vy:Math.sin(r)*52-21,life:.48+.09*(i%4),col});
      }
    }
    updateItems(dt){
      for(const b of this.sparks){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=57*dt;b.life-=dt;}
      this.sparks=this.sparks.filter(b=>b.life>0);
      const gust=this.tide==='surge';
      for(const s of this.shells){
        s.life=Math.max(0,s.life-dt);
        const u=s.rise;
        s.rise=clamp(u+(s.life>0?1:-1)*dt*120,0,RAISE);
        if(this.p.floor===s){
          this.p.y-=s.rise-u;
          if(!s.rise){this.p.floor=null;this.p.ground=false;}
        }
      }
      for(const b of this.bubbles) {
        b.x+=dt*b.v;b.y-=dt*(6+4*(1.2-b.life));b.life-=dt;
        if(this.out)for(const s of this.shells) {
          if(s.zone&&gust&&Math.abs(s.x-b.x)<97){
            b.life=0;this.prompt('جرفها التيار! انتظر الهدوء',1.5);break;
          }
          if(this.learnt&&Math.abs(s.x-b.x)<=29&&Math.abs(b.y-(s.y-s.rise-9))<25){
            b.life=0;s.life=6.6;this.sound('shell');this.burst(s.x,s.y-s.rise-13,14,'#94fff8');break;
          }
        }
        if(!this.out&&(b.x>496||b.x<16))b.life=0;
        if(this.out&&ground.some(([a,z,y])=>b.x>a&&b.x<z&&b.y>y))b.life=0;
        if(b.life<=0)this.burst(b.x,b.y,6,'#acfcff');
      }
      this.bubbles=this.bubbles.filter(b=>b.life>0);
    }
    lose(msg){
      this.fall=.62;this.deaths++;this.sound('lose');this.burst(this.p.x,Math.min(this.p.y-9,265),25,'#b6fffe');
      this.prompt(msg,2.35);
    }
    revive(){
      const p=this.p;
      [p.x,p.y]=this.spawn;Object.assign(p,{v:0,vy:0,floor:null,ground:true,coyote:.11,face:1,buffer:0,fire:0});
      this.snap=true;this.safety=2.1;this.bubbles=[];
      this.shells.forEach(s=>{s.life=0;s.rise=0;});
    }
    move(dt,dir){
      const p=this.p;
      p.fire-=dt;p.land-=dt;
      p.buffer-=dt;p.coyote=p.ground?.115:p.coyote-dt;
      if(p.buffer>0&&p.coyote>0){
        p.vy=-217;p.coyote=0;p.buffer=0;p.ground=false;p.floor=null;this.sound('jump');
      }
      const accel=(dir===0?1230:p.ground?975:755)*dt;
      p.v+=clamp(dir*87-p.v,-accel,accel);
      if(dir)p.face=dir;
      const current=this.current&&this.tide==='surge';
      const edge=this.current===1?3900:5720;
      const push=current&&p.x>edge-38?151:0;
      const oldX=p.x;
      p.x+=(p.v-push)*dt;
      if(p.ground)p.step+=Math.abs(p.x-oldX)*.28;
      const prev=p.y;
      p.vy=Math.min(337,p.vy+366*dt);
      p.y+=p.vy*dt;
      if(!this.out)p.x=clamp(p.x,28,this.read?482:384);
      else{
        let limit=!this.bridgeOpen?768:!this.learnt?1415:!this.briefed?3710:
          this.door<.9?6157:!this.delivered?6529:6680;
        p.x=clamp(p.x,22,limit);
        for(const [a,z,y] of ground){
          if(p.y>y+2&&prev>y+2){
            if(oldX<=a-6&&p.x>a-6)p.x=a-6;
            if(oldX>=z+6&&p.x<z+6)p.x=z+6;
          }
        }
      }
      const was=p.ground;
      p.ground=false;p.floor=null;
      const land=(a,z,y,f=null)=>{
        if(p.vy>=0&&p.x>=a-5&&p.x<=z+5&&prev<=y+1&&p.y>=y){
          p.y=y;p.vy=0;p.ground=true;p.floor=f;
        }
      };
      if(this.out){
        for(const a of ground)land(...a);
        for(const [l,r,y] of ledges)land(l,r,y);
        if(this.bridgeOpen)land(778,1052,218);
        for(const s of this.shells)if(s.rise>=5)land(s.x-27,s.x+27,s.y-s.rise,s);
      }else land(0,512,218);
      if(!was&&p.ground){
        p.land=.105;this.sound('land');this.burst(p.x,p.y-2,4,p.floor?'#9fffff':'#ffe592');
        if(p.floor)this.wasOnShell=true;
      }
    }
    tick(dt,dir=0) {
      if(this.won)return;
      this.elapsed+=dt;
      if(this.speech.length)return;
      this.time+=dt;this.noticeLeft-=dt;this.safety-=dt;
      this.updateItems(dt);
      if(this.ending>=0){
        const f=this.ending;this.ending+=dt;
        if(f<.8&&this.ending>=.8)this.sound('door');
        if(f<1.6&&this.ending>=1.6)this.sound('ring');
        if(this.ending>5.1){this.won=true;this.sound('collect');}
        return;
      }
      if(this.fall>0){
        this.fall-=dt;if(this.fall<=0)this.revive();return;
      }
      if(this.bridge>=0&&this.bridge<3){
        this.bridge+=dt;if(this.bridgeOpen&&this.bridge-dt<2.9){this.sound('wood');this.burst(1050,218,9,'#ffe07e');}
      }
      if(this.hasBell)this.door=Math.min(1,this.door+dt*.82);
      this.reefTime+=dt;
      this.move(dt,dir);
      const p=this.p,x=p.x;
      if(!this.out){
        if(!this.read&&x>=326&&p.ground)this.message();
        return;
      }
      if(this.learnt&&x>=1640&&this.spawn[0]<1640&&p.ground)this.spawn=[1700,128];
      if(x>=2640&&x<2840&&p.ground&&this.spawn[0]<2640)this.spawn=[2700,218];
      if(x>=3050&&x<=3169&&p.ground)this.checkpoint(3095,136);
      if(x>=4050&&x<=4305&&p.ground)this.checkpoint(4110,140);
      if(x>5435&&x<5710&&p.ground)this.checkpoint(5520,218);
      if(x>5935&&x<6200&&p.ground)this.spawn=[5970,137];
      const zone=x>3790&&x<4020?1:x>5610&&x<5840?2:0;
      if(zone!==this.current){this.current=zone;if(zone)this.reefTime=0;}
      if(!this.pearl&&Math.abs(x-4405)<21&&Math.abs(p.y-217)<32){
        this.pearl=true;this.sound('collect');this.burst(4405,197,20,'#5ff7ff');this.prompt('عثرت على اللؤلؤة الزرقاء!',3);
      }
      if(p.y>294)this.lose('عودة إلى آخر علم');
      else if(this.safety<=0){
        for(const [jx,jy] of this.jellyfish)
          if(Math.abs(x-jx)<16&&Math.abs(p.y-17-jy)<24){this.lose('لسعة قنديل! راقب حركته');break;}
      }
    }
    camera(dt,w) {
      const span=this.out?6940:512;
      let goal=span<w?(span-w)/2:clamp(this.p.x-w*(this.out?.392:.47),0,span-w);
      if(this.ending>=0)goal=clamp(6650-w*.49,0,span-w);
      if(this.snap)this.cam=goal;
      else this.cam+=(goal-this.cam)*(1-Math.exp(-dt*(this.ending>=0?3:8.2)));
      this.snap=false;
    }
  }
  return {Run,ground,ledges,names,namesOfPlaces,STEP,clamp};
})();
