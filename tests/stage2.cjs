const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const Tide=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','stage2-game.js'),'utf8')+'\nTide');
const route=function route(Tide,treasure=true,options={}){
 const g=options.game||new Tide.Run(),dt=Tide.STEP,state=()=>({x:Math.round(g.p.x),y:Math.round(g.p.y),floor:g.p.floor,ground:g.p.ground,t:g.time.toFixed(2),falls:g.deaths,freed:g.freed,raft:Math.round(g.raftX)});let n=0;
 const check=(v,m)=>{if(!v)throw Error(m+JSON.stringify(state()));n++;};
 const act=k=>options.press?options.press(k):g.action(k);
 const tick=(d=0)=>{if(options.step)options.step(d);else g.tick(dt,d);if(g.deaths)throw Error("fall "+g.notice+JSON.stringify(state()));};
 const wait=(s,d=0)=>{for(let i=0;i<Math.round(s/dt);i++)tick(d);};
 const until=(f,d=0,s=30)=>{for(let i=0;i<s/dt;i++){if(f())return;tick(d);}throw Error("timeout "+JSON.stringify(state()));};
 const at=x=>{until(()=>g.p.x>=x,1);wait(.1);};
 const jump=x=>{act('jump');until(()=>g.p.x>=x,1);until(()=>g.p.ground,0,2);wait(.08);};
 const gap=(edge,next)=>{at(edge-7);jump(next+12);check(g.p.x>=next&&g.p.ground,"gap "+edge);};
 const step=(edge,next)=>{at(edge-16);jump(next);check(g.p.ground,"step "+edge);};
 const talk=()=>{act('use');check(g.speech.length>0,'dialogue');while(g.speech.length)act('use');};
 const shootUntil=(f,s=20)=>{for(let k=0;k<s/.5&&!f();k++){act('shoot');wait(.5);}check(f(),'shoot target');};
 const stun=i=>shootUntil(()=>g.stuns[i]>0);
 const cage=i=>shootUntil(()=>g.freed[i],24);
 const vent=i=>{const x=Tide.vents[i].x;at(x-65);until(()=>g.vent(i).phase==='calm'&&g.vent(i).left>.55,0,6);at(x+50);};
 at(280);talk();check(g.briefed,'brief');at(535);talk();gap(780,875);at(970);stun(0);at(1160);step(1260,1300);at(1370);check(g.key,'key');at(1510);stun(1);at(1690);cage(0);gap(1880,1975);at(2105);talk();at(2307);
 until(()=>g.raftX<2364&&g.time%9<1,0,12);act('jump');until(()=>g.p.x>=2390,1);until(()=>g.p.floor==='raft',0,2);check(g.p.floor==='raft','raft');until(()=>g.p.x>=2550,0,10);jump(2630);check(g.p.ground&&g.p.y===218,'raft exit');
 at(2690);stun(2);at(2890);step(3000,3040);at(3090);stun(3);at(3300);step(3340,3380);at(3440);cage(1);at(3725);
 if(treasure){at(3805);check(g.pearl,'pearl');}else{at(3755);jump(3860);check(!g.pearl,'skip');}
 if(g.p.x<3795)at(3795);stun(4);at(3970);gap(4030,4125);at(4160);talk();vent(0);gap(4590,4685);vent(1);step(5100,5140);at(5270);stun(5);at(5530);at(5560);talk();at(5620);shootUntil(()=>g.relays[0]);gap(5920,6015);vent(2);at(6240);stun(6);at(6440);step(6500,6540);at(6620);shootUntil(()=>g.relays[1]);at(7000);cage(2);gap(7320,7415);at(7550);stun(7);gap(7950,8045);at(8280);talk();wait(4.5);check(g.won&&g.count===3,'win');check(g.pearl===treasure,'optional reward');let time=g.elapsed;if(options.replay)options.replay();else g.reset();check(!g.won&&g.count===0&&!g.key&&!g.pearl&&g.relays.every(x=>!x),'reset');return {n,time};
};
const negative=function negative(Tide){
 let n=0;const check=(v,m)=>{if(!v)throw Error(m);n++;};const dt=Tide.STEP;let g=new Tide.Run();
 const tick=(t,d=0)=>{for(let i=0;i<t/dt;i++)g.tick(dt,d);};
 tick(8,1);check(g.p.x<381,'brief gate');
 // Direct state setup for unit tests only (not full-route tests).
 g=new Tide.Run();g.briefed=true;g.p.x=1700;g.action('shoot');tick(.4);check(!g.freed[0]&&g.hits[0]===0,'key prerequisite');g.key=true;g.action('shoot');tick(.4);check(g.freed[0],'key opens');
 g.freed[0]=true;g.p.x=3500;g.p.y=122;g.p.v=0;g.time=0;g.p.fire=0;g.action('shoot');tick(.4);check(g.hits[1]===0,'closed shield');
 g.time=2.5;g.p.fire=0;g.action('shoot');tick(.4);check(g.hits[1]===1&&!g.freed[1],'two hits');g.p.fire=0;g.action('shoot');tick(.4);check(g.freed[1],'second hit');
 g.p.x=7035;g.p.y=218;g.time=2;g.p.fire=0;g.action('shoot');tick(.4);check(g.hits[2]===0,'relays required');
 g.relays=[true,true];g.p.fire=0;g.action('shoot');tick(.4);check(g.hits[2]===1,'relay unlocks shield');
 g.spawn=[5570,218];g.p.x=6205;g.p.y=218;g.safety=0;g.time=3.8; // vent offset 3.1: phase 1.5
 tick(.025);check(g.deaths===1&&g.fall>0,'vent damage');tick(1);check(g.p.x===5570&&g.key&&g.freed[1]&&g.relays.every(Boolean),'checkpoint retains progress');
 return n;
};
for(const treasure of [true,false])console.log(treasure,route(Tide,treasure));console.log('negative checks',negative(Tide));

const checkpointTests=function checkpointTests(Tide){
 let n=0;const check=(v,m)=>{if(!v)throw Error(m);n++;};
 check(Tide.checkpoints.length===6,'six flags');
 for(const [x,y] of Tide.checkpoints){
  const g=new Tide.Run();g.briefed=true;g.key=true;g.freed=[true,true,true];g.relays=[true,true];g.p.x=x;g.p.y=y;g.p.v=0;g.p.vy=0;g.p.ground=true;
  g.tick(Tide.STEP);check(g.spawn[0]===x&&g.spawn[1]===y,'activate '+x);
  g.lose('test');for(let i=0;i<120;i++)g.tick(Tide.STEP);check(g.p.x===x&&g.p.y===y&&g.count===3&&g.key&&g.relays.every(Boolean),'recover '+x);
 }
 for(const [x,y] of [[1590,218],[2680,218],[3410,122],[3780,218],[4760,218],[5160,170],[6090,218],[6560,178],[7480,218],[8110,218]]){
  const g=new Tide.Run();g.briefed=true;g.freed=[true,true,true];g.p.x=x;g.p.y=y;g.safety=2;g.tick(Tide.STEP);check(g.spawn[0]===130,'removed '+x);
 }return n;
};
console.log('checkpoint checks',checkpointTests(Tide));
