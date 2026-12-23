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
