// Cross-page QA. Classic 1/2 use full input routes; classic 3 tests the actual
// final interaction from an explicitly seeded finish checkpoint, not a full route.
const fs=require('node:fs'),path=require('node:path');
module.exports=async({cmd,ev,nav,until,origin,assert,screen})=>{
 const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
 const waitPath=p=>until(()=>ev('location.pathname.endsWith('+JSON.stringify(p)+')&&document.readyState==="complete"').catch(()=>false),'navigate '+p);
 await nav(origin+'/index.html');await ev('localStorage.removeItem("uts.campaign.v1");localStorage.removeItem("uts.delivery.alpha.v5");localStorage.removeItem("uts.delivery.slice.v1")');await nav(origin+'/index.html?fresh=1');
 await assert(await ev('Campaign.snapshot().completed===0&&document.querySelectorAll(".stage:disabled").length===3'),'campaign fresh: only stage 1 unlocked');await screen('campaign-fresh');
 for(const [url,id] of [['stage2.html',2],['stage3.html',3],['slice/',4]]){
   await cmd('Page.navigate',{url:origin+'/'+url});
   await until(()=>ev('location.search==="?locked='+id+'"&&document.querySelectorAll(".stage").length===4').catch(()=>false),'locked stage '+id);
   await assert(await ev('Campaign.snapshot().completed===0'),'direct locked stage '+id+' redirects without progress');
 }
 await ev('document.querySelector("[data-stage=\"1\"]").click()');await waitPath('/stage1.html');
 await assert(await ev('!!document.querySelector("#start")&&Campaign.snapshot().last===1'),'campaign map launches classic stage 1');
 await nav(origin+'/tests/campaign-fixture.html?stage=1');await until(()=>ev('document.documentElement.dataset.ready==="yes"'),'classic 1 fixture');
 const route1=read('route.js').split("if(typeof module")[0];
 const result1=await ev('(async()=>{'+route1+';const t=campaignTest;t.begin();const result=playRoute(Tide,{game:t.g,treasure:false,slip:true,step:t.step,press:t.press,replay:t.replay});t.finish();return result.count;})()');
 await assert(result1>=37&&await ev('Campaign.snapshot().completed===1'),'classic 1 full UI route commits unlock and replay preserves progress');
 await nav(origin+'/index.html');await assert(await ev('document.querySelectorAll(".stage.done").length===1&&!document.querySelector("[data-stage=\"2\"]").disabled'),'map preserves stage 1 and exposes stage 2');
 await ev('document.querySelector("[data-stage=\"2\"]").click()');await waitPath('/stage2.html');
 await assert(await ev('Campaign.snapshot().last===2'),'map launches classic stage 2');
 await nav(origin+'/tests/campaign-fixture.html?stage=2');await until(()=>ev('document.documentElement.dataset.ready==="yes"'),'classic 2 fixture');
 const raw=read('stage2.cjs'),route2=raw.slice(raw.indexOf('const route='),raw.indexOf('const negative='));
 const result2=await ev('(()=>{'+route2+';const t=campaignTest;t.begin();const result=route(Tide,true,{game:t.g,step:t.step,press:t.press,replay:t.replay});t.finish();return result.n;})()');
 await assert(result2>20&&await ev('Campaign.snapshot().completed===2'),'classic 2 full UI route commits unlock and replay preserves progress');
 await nav(origin+'/index.html');await assert(await ev('document.querySelectorAll(".stage.done").length===2&&!document.querySelector("[data-stage=\"3\"]").disabled'),'map exposes stage 3');
 await ev('document.querySelector("[data-stage=\"3\"]").click()');await waitPath('/stage3.html');
 await assert(await ev('Campaign.snapshot().last===3'),'map launches classic stage 3');
 await nav(origin+'/tests/campaign-fixture.html?stage=3');await until(()=>ev('document.documentElement.dataset.ready==="yes"'),'classic 3 fixture');
 await ev('(()=>{const t=campaignTest,g=t.g;t.begin();g.briefed=true;g.powered=[true,true,true];g.bossHits=3;g.p.x=5540;g.p.y=218;g.p.v=0;g.p.ground=true;t.press("use");while(g.speech.length)t.press("use");for(let i=0;i<540;i++)t.step(0);t.finish();return g.won;})()');
 await assert(await ev('Campaign.snapshot().completed===3&&!document.getElementById("win").hidden'),'classic 3 seeded finish checkpoint commits unlock');
 await screen('campaign-stage3-win');await ev('document.querySelector("#win button[onclick*=slice]").click()');await waitPath('/slice/');
 await assert(await ev('Campaign.snapshot().last===4&&Campaign.snapshot().completed===3'),'actual stage 3 next button opens stage 4');
 await nav(origin+'/index.html');await assert(await ev('document.querySelectorAll(".stage.done").length===3&&!document.querySelector("[data-stage=\"4\"]").disabled'),'all previous stages accessible and fourth open');
 await screen('campaign-three-complete');
 await cmd('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await assert(await ev('document.documentElement.scrollWidth<=innerWidth+1'),'campaign mobile width');await screen('campaign-mobile');
 await cmd('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await ev('document.querySelector("[data-stage=\"1\"]").click()');await waitPath('/stage1.html');
 await assert(await ev('Campaign.snapshot().completed===3'),'revisiting old stage never relocks fourth');
 await nav(origin+'/index.html');await assert(await ev('Campaign.snapshot().completed===3'),'campaign persists after navigation');
};
