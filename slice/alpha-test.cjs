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
