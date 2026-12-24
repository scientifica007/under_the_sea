// A deterministic no-state-edit route through the frozen rebuilt Stage 3 engine.
// A fixed clock makes this a regression test, not a measure of human difficulty.
// Every operation is a player input or a number of ordinary physics ticks.
function playStage3(Tide,options={}){
 const g=options.game||new Tide.Run(),step=options.step||((d)=>g.tick(Tide.STEP,d)),press=options.press||((k)=>g.action(k));
 const stages=[["brief",[[201,1],[12,0],"use","use","use"]],["raft",[[512,1],[12,0],[240,0],"jump",[132,1],[12,0]]],["raft-exit",[[144,0],"jump",[139,1],[11,0],[12,0]]],["key",[[62,1],[12,0],"jump",[87,1],[13,0],[12,0]]],["station1",["jump",[154,1],[12,0],"shoot",[100,0]]],["second-bank",[[330,1],[12,0],"jump",[137,1],[23,0],[12,0],[139,1],[12,0],"shoot",[30,0],[302,1],[12,0],"jump",[137,1],[5,0],[12,0],[64,1],[12,0]]],["station2",[[3,1],[12,0],"shoot",[40,1],[75,1],[12,0],"shoot",[50,1],[235,1],[12,0],"jump",[71,1],[45,0],[12,0],"shoot",[52,0],"shoot",[90,0]]],["pearl",[[393,1],[12,0],"jump",[132,1],[28,0],[12,0],[76,1],[12,0],[392,1],[12,0]]],["trench",["jump",[136,1],[6,0],[12,0],[55,1],[12,0]]],["station3",[[127,1],[12,0],[138,1],[12,0],[150,1],[12,0],"jump",[138,1],[12,0],[49,1],[12,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0],"shoot",[60,0]]],["boss",[[901,1],"jump",[142,1],"shoot",[46,1],"shoot",[21,1],[25,0],"shoot",[46,0],"shoot",[46,0],"shoot",[46,0],"shoot",[46,0],"shoot",[37,0],"jump",[142,0],"shoot",[46,0],"shoot",[46,0],"shoot",[46,0],"shoot",[2,0],"jump",[142,0],"shoot",[46,0],"shoot",[46,0],"shoot",[46,0],"shoot",[33,0],"jump",[142,0],"shoot",[46,0],"shoot",[46,0],"shoot",[46,0],"shoot",[2,0],"jump",[142,0],"shoot",[45,0]]],["finish",[[390,1],[12,0],"use","use","use",[500,0]]]];
 let checks=0,ticks=0,actions=0,rail=0,lastBoss=0;const visited=[];
 function check(v,name){if(!v)throw Error(name+' '+JSON.stringify({x:g.p.x,y:g.p.y,time:g.time,notice:g.notice,deaths:g.deaths,powered:g.powered,boss:g.bossHits}));checks++;}
 const tests={
 brief:()=>g.briefed&&!g.speech.length,
 raft:()=>g.floor==='raft'&&g.p.ground,
 'raft-exit':()=>g.p.x>1010&&g.p.ground&&g.spawn[0]===1050,
 key:()=>g.key&&g.p.ground,
 station1:()=>g.powered[0]&&!g.powered[1]&&!g.powered[2],
 'second-bank':()=>g.p.x>2250&&g.spawn[0]===2220,
 station2:()=>g.powered[1]&&g.relay.every(Boolean)&&g.relayLeft>0,
 pearl:()=>g.pearl&&g.p.x>3500,
 trench:()=>g.p.x>3690&&g.spawn[0]===3650,
 station3:()=>g.count===3&&g.cellHits===2,
 boss:()=>g.bossHits===3&&g.shots.length===0&&g.spawn[0]===4690,
 finish:()=>g.won&&g.ending>4&&!g.speech.length
 };
 check(g.p.x===110&&!g.won&&!g.briefed&&!g.key&&g.count===0,'fresh stage 3');
 for(const [name,sequence] of stages){
  for(const op of sequence){
   if(typeof op==='string'){press(op);actions++;}
   else for(let i=0;i<op[0];i++){
    step(op[1]);ticks++;
    if(g.bossHits!==lastBoss){check(g.bossHits===lastBoss+1,'distinct boss phase '+g.bossHits);lastBoss=g.bossHits;rail++;}
   }
  }
  check(g.deaths===0,'no unintended fall at '+name);check(tests[name](),name);visited.push(name);
 }
 check(rail===3&&g.pearl&&g.key,'three boss phases and optional pearl');
 const result={checks,ticks,actions,seconds:+g.elapsed.toFixed(2),deaths:g.deaths,visited};
 if(options.replay){options.replay();check(!g.won&&g.count===0&&!g.key&&!g.pearl&&g.bossHits===0&&g.p.x===110,'replay clears only stage state');result.checks=checks;}
 return result;
}
if(typeof module!=='undefined')module.exports=playStage3;
