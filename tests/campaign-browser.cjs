// Cross-page QA: all three classics use complete input routes from a fresh start.
const fs=require('node:fs'),path=require('node:path');
module.exports=async({cmd,ev,nav,until,origin,assert,screen})=>{
 const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
 const waitPath=p=>until(()=>ev('location.pathname.endsWith('+JSON.stringify(p)+')&&document.readyState==="complete"').catch(()=>false),'navigate '+p);
 await nav(origin+'/index.html');await ev('localStorage.removeItem("uts.campaign.v1");localStorage.removeItem("uts.delivery.alpha.v5");localStorage.removeItem("uts.delivery.slice.v1")');await nav(origin+'/index.html?fresh=1');
 await assert(await ev('Campaign.snapshot().completed===0&&document.querySelectorAll(".stage:disabled").length===3'),'campaign fresh: only stage 1 unlocked');await until(()=>ev('document.querySelectorAll(".stage-picture").length===4'),'four illustrated cards');
 const raster=await ev('Array.from(document.querySelectorAll(".stage-picture"),c=>({url:c.toDataURL(),colors:new Set(Array.from(c.getContext("2d").getImageData(0,0,c.width,c.height).data).filter((v,i)=>i%4!==3)).size}))');
 await assert(raster.length===4&&new Set(raster.map(x=>x.url)).size===4&&raster.every(x=>x.colors>25),'four distinct illustrated stage cards');
 const freshMap=await ev('document.getElementById("map").toDataURL()');await screen('campaign-fresh');
 
 await assert(await ev('Campaign.snapshot().completed===0&&document.querySelectorAll(".stage:disabled").length===3'),'campaign map render preserves initial progress');
 for(const [url,id] of [['stage2.html',2],['stage3.html',3],['slice/',4]]){
   await cmd('Page.navigate',{url:origin+'/'+url});
   await until(()=>ev('location.search==="?locked='+id+'"&&document.querySelectorAll(".stage").length===4').catch(()=>false),'locked stage '+id);
   await assert(await ev('Campaign.snapshot().completed===0'),'direct locked stage '+id+' redirects without progress');
 }
 await ev('document.querySelectorAll(".stage")[0].click()');await waitPath('/stage1.html');
 await assert(await ev('!!document.querySelector("#start")&&Campaign.snapshot().last===1'),'campaign map launches classic stage 1');
 await nav(origin+'/tests/campaign-fixture.html?stage=1');await until(()=>ev('document.documentElement.dataset.ready==="yes"'),'classic 1 fixture');
 const route1=read('route.js').split("if(typeof module")[0];
 const result1=await ev('(async()=>{'+route1+';const t=campaignTest;t.begin();const result=playRoute(Tide,{game:t.g,treasure:false,slip:true,step:t.step,press:t.press,replay:t.replay});t.finish();return result.count;})()');
 await assert(result1>=37&&await ev('Campaign.snapshot().completed===1'),'classic 1 full UI route commits unlock and replay preserves progress');
 await nav(origin+'/index.html');await assert(await ev('document.querySelectorAll(".stage.done").length===1&&!document.querySelectorAll(".stage")[1].disabled'),'map preserves stage 1 and exposes stage 2');
 await ev('document.querySelectorAll(".stage")[1].click()');await waitPath('/stage2.html');
 await assert(await ev('Campaign.snapshot().last===2'),'map launches classic stage 2');
 await nav(origin+'/tests/campaign-fixture.html?stage=2');await until(()=>ev('document.documentElement.dataset.ready==="yes"'),'classic 2 fixture');
 const raw=read('stage2.cjs'),route2=raw.slice(raw.indexOf('const route='),raw.indexOf('const negative='));
 const result2=await ev('(()=>{'+route2+';const t=campaignTest;t.begin();const result=route(Tide,true,{game:t.g,step:t.step,press:t.press,replay:t.replay});t.finish();return result.n;})()');
 await assert(result2>20&&await ev('Campaign.snapshot().completed===2'),'classic 2 full UI route commits unlock and replay preserves progress');
 await nav(origin+'/index.html');await assert(await ev('document.querySelectorAll(".stage.done").length===2&&!document.querySelectorAll(".stage")[2].disabled'),'map exposes stage 3');
 await ev('document.querySelectorAll(".stage")[2].click()');await waitPath('/stage3.html');
 await assert(await ev('Campaign.snapshot().last===3'),'map launches classic stage 3');
 await nav(origin+'/tests/campaign-fixture.html?stage=3');await until(()=>ev('document.documentElement.dataset.ready==="yes"'),'classic 3 fixture');
 const route3=read('stage3-route.js').split("if(typeof module")[0];
 const result3=await ev('(()=>{'+route3+';const t=campaignTest;t.begin();const result=playStage3(Tide,{game:t.g,step:t.step,press:t.press});t.finish();return result;})()');
 await assert(result3.visited.length===12&&result3.deaths===0,'classic 3 complete input route through stations and three boss phases');
 console.log('STAGE3_BROWSER_ROUTE '+JSON.stringify(result3));
 await assert(await ev('Campaign.snapshot().completed===3&&!document.getElementById("win").hidden'),'classic 3 full UI route commits unlock');
 await screen('campaign-stage3-win');await ev('document.querySelector("#win button[onclick*=slice]").click()');await waitPath('/slice/');
 await assert(await ev('Campaign.snapshot().last===4&&Campaign.snapshot().completed===3'),'actual stage 3 next button opens stage 4');
 await nav(origin+'/index.html');await assert(await ev('document.querySelectorAll(".stage.done").length===3&&!document.querySelectorAll(".stage")[3].disabled'),'all previous stages accessible and fourth open');
 await assert((await ev('document.getElementById("map").toDataURL()'))!==freshMap,'map visibly reflects completed stages');await screen('campaign-three-complete');
 await cmd('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await assert(await ev('document.documentElement.scrollWidth<=innerWidth+1'),'campaign mobile width');await screen('campaign-mobile');
 await cmd('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await ev('document.querySelectorAll(".stage")[0].click()');await waitPath('/stage1.html');
 await assert(await ev('Campaign.snapshot().completed===3'),'revisiting old stage never relocks fourth');
 await nav(origin+'/index.html');await assert(await ev('Campaign.snapshot().completed===3'),'campaign persists after navigation');
};
