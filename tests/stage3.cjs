const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const Tide=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','stage3-game.js'),'utf8')+'\nTide');
const play=require('./stage3-route.js'),g=new Tide.Run();
const result=play(Tide,{game:g,replay:()=>g.reset()});
console.log('STAGE3_FULL_ROUTE '+JSON.stringify(result));