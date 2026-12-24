const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const code=['game.js','voyage.js','alpha-routes.js'].map(read).join('\n')+'\n'+read('test.cjs').slice(read('test.cjs').indexOf('function run('),read('test.cjs').indexOf('function checkGuidance('));
const {run,Delivery,alphaRoute}=vm.runInNewContext(code+'\n;({run,Delivery,alphaRoute})');
for(const extra of [false,true]){
  const g=run(Delivery,extra,true);
  const r=alphaRoute(g,extra);console.log(r);
  const saved=g.snapshot();
  for(const bad of [{won:true,rescue:false},{sent:12},{cargo:7},{sorted:-1},{seen:['bad']}])
    if(new Delivery.Run().restore({...saved,alpha:{...saved.alpha,...bad}}))throw Error('invalid save accepted');
}
// Additional return and resume coverage, using a live P01 completion.
const g=run(Delivery,false,true);
const assert=require('node:assert/strict');
// Independent visual lifecycle test from a real route checkpoint.
let beforeRescue;alphaRoute(run(Delivery,false,true),false,(id,w)=>{if(id==='gary')beforeRescue=w.snapshot()});
const visual=new Delivery.Run();assert.ok(visual.restore(beforeRescue));assert.equal(visual.rescueFx,0);visual.action('shoot');
for(let i=0;i<120&&!visual.a.rescue;i++)visual.tick(Delivery.STEP,0);
assert.ok(visual.a.rescue&&visual.rescueFx>0&&visual.speech.length);const cue=visual.rescueFx;visual.tick(Delivery.STEP,0);assert.ok(visual.rescueFx<cue);
for(let i=0;i<180;i++)visual.tick(Delivery.STEP,0);assert.equal(visual.rescueFx,0);assert.ok(visual.a.rescue&&!visual.won);
const restoredRescue=new Delivery.Run();assert.ok(restoredRescue.restore(visual.snapshot()));assert.equal(restoredRescue.rescueFx,0);assert.ok(restoredRescue.a.rescue);
console.log('Rescue visual lifecycle: start, dialogue, completion, safe reload OK');
g.enter('street',1360);
g.action('use');
assert.equal(g.scene,'fields');
assert.equal(g.mission.at,2320);
const h=new Delivery.Run();
assert.ok(h.restore(g.snapshot()));assert.equal(h.mission.at,2320);
h.enter('bottom',1162,false);h.a.ticket=true;
assert.equal(h.check,1162);
h.lose('bus');assert.equal(h.p.x,1162);
assert.equal(h.restore({...g.snapshot(),alpha:{...g.snapshot().alpha,seen:['homecoming']}}),false);
g.reset();assert.equal(g.scene,'home');assert.equal(g.won,false);assert.equal(g.complete,false);
assert.equal(g.a.sent,0);assert.equal(g.a.sorted,0);assert.equal(g.a.ticket,false);assert.equal(g.a.seen.length,0);
console.log('Return guidance, resume, ending gates and clean reset OK');


// Verify exploration rewards without adding save fields or gating the main adventure.
const newRun=new Delivery.Run();assert.equal(newRun.souvenirCount,0);assert.ok(newRun.souvenirs.every(s=>s.hint===null));
const walk=run(Delivery,true,true);alphaRoute(walk,true);
assert.ok(walk.won&&walk.a.picnic&&walk.a.lamp&&walk.a.journal&&walk.secret);
assert.equal(walk.souvenirCount,4);assert.ok(walk.souvenirs.find(s=>s.id==='postcard').hint);
walk.enter('street',1010,false);walk.action('use');while(walk.speech.length)walk.action('use');
assert.equal(walk.souvenirCount,5);assert.ok(walk.souvenirs.every(s=>s.found&&s.hint===null));
assert.equal(walk.diagnostics().souvenirs.found,5);
const completeAlbum=new Delivery.Run();assert.ok(completeAlbum.restore(walk.snapshot()));assert.equal(completeAlbum.souvenirCount,5);
walk.enter('diner',448,false);const rewards=walk.tallies.supper;walk.action('use');while(walk.speech.length)walk.action('use');
assert.equal(walk.tallies.supper,rewards);
walk.enter('station',950,false);assert.equal(walk.mission.at,null);walk.enter('returns',1900,false);assert.equal(walk.mission.at,null);
walk.enter('bottom',1900,false);assert.equal(walk.mission.at,null);walk.enter('fields',2170,false);assert.equal(walk.mission.at,null);
console.log('Optional souvenir journal, completion, no spoilers, no duplicate reward, free exploration OK');
