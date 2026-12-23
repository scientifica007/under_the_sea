// Render benchmark, 3 × 12 s after a 3 s warmup. Test routes measure play separately.
(async()=>{
 const out=document.getElementById('status'),canvas=document.getElementById('bench'),ctx=canvas.getContext('2d');
 try{
  if(!await PilotSprite.ready)throw Error('pilot load failed');
  const g=new Delivery.Run(),samples=[],draws=[],scenes=['bottom','station','returns'],byScene=[[],[],[]];
  Object.assign(g,{partner:true,recorder:true,fed:true,missing:true,delivered:true,briefed:true,chased:true,complete:true,sticker:true});
  Object.assign(g.a,{ticket:true,scan:true,lesson:true});
  let start=0,previous=0,frames=0;
  await new Promise((resolve,reject)=>{
   function frame(now){
    try{
     if(!start){start=previous=now;requestAnimationFrame(frame);return}
     const dt=now-previous;previous=now;
     const elapsed=now-start,idx=Math.max(0,Math.min(2,Math.floor((elapsed-3000)/12000))),scene=scenes[idx];
     if(g.scene!==scene)g.enter(scene,190,false);
     if(elapsed>3000){samples.push(dt);byScene[idx].push(dt)}
     g.t+=Math.min(dt,50)/1000;g.busClock=g.surge=g.t;
     g.p.x=220+(Delivery.bounds[scene]-435)*(.5-.5*Math.cos(Math.max(0,elapsed-3000)*Math.PI/12000));
     g.p.step+=dt*.012;g.camera(512);
     const drawStart=performance.now();Pixel.set(ctx);DeliveryArt.draw(g,512);
     if(elapsed>3000)draws.push(performance.now()-drawStart);
     frames++;if(frames%120===0)out.textContent=scene+' '+Math.round(elapsed/1000)+' / 39 s';
     if(elapsed>=39000)resolve();else requestAnimationFrame(frame)
    }catch(e){reject(e)}
   }requestAnimationFrame(frame);
  });
  function stat(a){
   a.sort((x,y)=>x-y);
   return {samples:a.length,median_ms:+a[Math.floor(a.length/2)].toFixed(2),p95_ms:+a[Math.floor((a.length-1)*.95)].toFixed(2),max_ms:+a[a.length-1].toFixed(2)};
  }
  const frameTiming=stat(samples),drawTiming=stat(draws);
  const result={status:'MEASURED',scenes:Object.fromEntries(scenes.map((s,i)=>[s,stat(byScene[i])])),sample_duration_seconds:36,warmup_seconds:3,
    frame_timing:frameTiming,draw_timing:drawTiming,median_fps:+(1000/frameTiming.median_ms).toFixed(1),frames,viewport:[innerWidth,innerHeight],
    browser:navigator.userAgent,hardware:'CI runner',scope:'Canvas loop with moving camera. Device refresh and real input latency are not measured.'};
  out.textContent=JSON.stringify(result,null,2);document.documentElement.dataset.result='MEASURED'
 }catch(e){out.textContent=String(e.stack||e);document.documentElement.dataset.result='FAIL'}
})();
