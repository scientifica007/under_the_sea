// Runs with Node or in tests/check.html. Only player controls advance the simulation.
function playRoute(Tide,options={}){
  const events=[],results=[];
  const g=options.game||new Tide.Run(id=>events.push(id));
  const step=Tide.STEP;
  const {treasure=false,slip=false,log=()=>{}}=options;
  function state(){
    const p=g.p;
    return {x:Math.round(p.x),y:Math.round(p.y),ready:p.ground,tip:g.tip,time:g.time.toFixed(2),phase:g.tide,
      deaths:g.deaths,last:g.spawn,dialogue:g.speech.length};
  }
  function expect(condition,label){
    if(!condition)throw new Error(label+' '+JSON.stringify(state()));
    results.push(label);log(label,state());
  }
  function tick(d=0){
    if(options.step)options.step(d);else g.tick(step,d);
  }
  function act(k){if(options.press)options.press(k);else g.action(k);}
  function wait(t,dir=0){for(let i=0;i<Math.round(t/step);i++)tick(dir);}
  function until(f,dir=0,timeout=14){
    let time=0;
    while(!f()&&time<timeout){tick(dir);time+=step;}
    if(time>=timeout)throw new Error('timeout '+String(f)+' '+JSON.stringify(state()));
  }
  function at(x){until(()=>g.p.x>=x,1);wait(.11);}
  function talk(kind){
    if(!g.speech.length){
      expect(g.target?.[3]===kind,'action '+kind);act('use');
    }
    while(g.speech.length){wait(.15);act('use');}
    wait(.1);
  }
  function jump(x,y){
    act('jump');at(x-3);until(()=>g.p.ground,0,2);
    expect(Math.abs(g.p.y-y)<1.5,'jump to '+x+' / '+y);
  }
  function jelly(i){
    const offset=g.jellyfish[i][0]-g.p.x;
    const aim=g.p.y-70;
    let last=g.jellyfish[i][1];
    until(()=>{const now=g.jellyfish[i][1];const up=now<last;last=now;return up&&now<aim;},0,6);
    // Let it pass over the diver's head.
    at(g.p.x+offset+34);
  }
  function shell(i,landing,y){
    const s=g.shells[i];
    if(s.zone)until(()=>g.tide==='calm'&&g.tideLeft>.84,0,12);
    act('shoot');until(()=>s.rise===43,0,1.7);
    expect(s.life>0,'bubble lifts shell '+(i+1));
    jump(s.x+4,s.y-43);
    jump(landing,y);
  }
  expect(!g.out&&!g.read&&!g.speech.length,'start inside');
  act('jump');wait(.36,1);
  expect(g.p.x>136&&g.p.y<195,'walk and jump at once');
  until(()=>g.speech.length,1);talk('mail');at(433);talk('exit');
  expect(g.out,'door opens');
  at(744);talk('bridge');wait(3);
  expect(g.bridgeOpen&&g.friendX===1037,'bridge balances');
  at(1338);talk('learn');at(1505);shell(0,1650,128);
  at(2073);jelly(0);at(2254);shell(1,2402,135);
  at(2811);jump(2884,177);at(2909);jump(2985,136);
  at(3156);jump(3250,161);at(3294);jelly(1);
  at(3625);talk('warn');at(3820);
  expect(g.spawn[0]===3782,'reef flag saved');
  until(()=>g.tide==='surge',0,2);
  act('shoot');wait(.68);
  expect(!g.shells[2].life,'strong current blocks bubble');
  until(()=>g.tide==='calm',0,3);
  if(slip){
    until(()=>g.fall>0,1,2.5);until(()=>g.fall<=0,0,1.5);
    expect(g.p.x===3782&&g.p.y===218&&g.briefed&&g.bridgeOpen,'fall returns to reef with progress');
  }
  at(3885);shell(2,4040,140);
  if(treasure){
    at(4410);expect(g.pearl,'blue pearl collected');
  }else{
    at(4295);jump(4385,132);at(4480);jump(4570,145);jelly(2);
    at(4760);expect(!g.pearl,'upper path avoids pearl');
  }
  at(4870);shell(3,5001,133);at(5320);jelly(3);
  at(5700);shell(4,5850,137);jelly(4);
  at(6013);talk('take');expect(g.hasBell,'bell collected');wait(1.3);
  at(6520);talk('give');expect(g.delivered&&g.ending<0,'hand-off before ring');
  at(6611);talk('ring');wait(5.4);
  expect(g.won&&g.pearl===treasure,'complete stage');
  expect(g.deaths===(slip?1:0),'no other falls');
  const elapsed=g.elapsed,falls=g.deaths;
  if(options.replay)options.replay();else g.reset();
  expect(!g.out&&!g.read&&!g.pearl&&!g.hasBell&&!g.delivered&&g.door===0&&g.ending<0&&
    !g.won&&g.bridge<0&&!g.learnt&&!g.briefed&&g.friendX===793&&g.shells.every(s=>!s.rise&&!s.life)&&
    g.p.x===119&&g.p.y===218&&!g.deaths&&!g.bubbles.length&&!g.speech.length,'replay resets entire stage');
  return {count:results.length,treasure,falls,elapsed,events};
}
if(typeof module!=='undefined')module.exports=playRoute;
