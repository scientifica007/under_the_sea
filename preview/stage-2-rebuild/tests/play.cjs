const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const game=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','game.js'),'utf8')+'\nTide');
const play=require('./route.js');
for(const goal of [false,true]){
  const result=play(game,{treasure:goal,slip:!goal,log:process.env.VERBOSE?console.log:undefined});
  console.log(result.count,'assertions passed | pearl:',result.treasure,'falls:',result.falls,'simulation:',Math.round(result.elapsed),'s');
}
