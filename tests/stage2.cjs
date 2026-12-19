const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const Tide=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','stage2-game.js'),'utf8')+'\nTide');
const route=function route(Tide,treasure){
 const g=new Tide.Run(),step=Tide.STEP;let count=0;
 const assert=(ok,label)=>{if(!ok)throw Error(label+JSON.stringify({p:g.p,time:g.time,freed:g.freed,spawn:g.spawn,falls:g.deaths}));count++;};
 const wait=(t,d=0)=>{for(let i=0;i<Math.round(t/step);i++)g.tick(step,d);};
 const until=(f,d=0,max=20)=>{for(let i=0;i<max/step;i++){if(f())return;g.tick(step,d);}throw Error("timeout "+JSON.stringify({p:g.p,time:g.time,freed:g.freed,spawn:g.spawn,falls:g.deaths}));};
 const at=x=>{until(()=>g.p.x>=x,1);wait(.1);};
 const talk=()=>{g.action('use');assert(g.speech.length>0,'dialogue');while(g.speech.length)g.action('use');};
 const jump=x=>{g.action('jump');until(()=>g.p.x>=x,1);until(()=>g.p.ground,0,3);};
 const free=i=>{g.action('shoot');until(()=>g.freed[i],0,2);assert(g.freed[i],'cage '+i);};
 const stun=i=>{g.action('shoot');let start=g.time;until(()=>g.stuns[i]>0||g.time-start>1.3,0,2);if(!g.stuns[i])for(let k=0;k<10&&!g.stuns[i];k++){g.action('shoot');wait(.55);}assert(g.stuns[i]>0,'stun '+i);};
 assert(g.count===0,'reset');at(280);talk();assert(g.briefed,'brief');at(850);free(0);at(1070);jump(1185);at(1400);stun(0);at(1640);at(2020);jump(2140);at(2220);free(1);at(2520);until(()=>g.p.floor==='lift',0,8);until(()=>g.p.y<125,0,8);jump(2630);assert(g.p.y===140,'lift ledge');at(2790);at(3170);
 if(treasure){at(3290);assert(g.pearl,'pearl');}else{at(3240);jump(3340);assert(!g.pearl,'skip pearl');}at(3260+(treasure?0:80));if(g.p.x<3350){at(3300);stun(1);}else stun(1);
 at(3500);at(3670);jump(3780);at(3900);stun(2);at(4140);at(4300);free(2);at(4500);jump(4610);at(5005);talk();wait(4);assert(g.won&&g.count===3,'win');assert(g.deaths===0,'no deaths');let elapsed=g.elapsed;g.reset();assert(!g.won&&g.count===0&&!g.pearl,'replay');return {count,elapsed};
};
for(const treasure of [true,false])console.log(treasure,route(Tide,treasure));
