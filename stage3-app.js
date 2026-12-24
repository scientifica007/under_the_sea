'use strict';
function mountTide(run=new Tide.Run(Sound.play),live=true){
  const $=q=>document.querySelector(q);
  const main=$('#game'),frame=$('#frame'),sea=$('#sea'),ctx=sea.getContext('2d',{alpha:false});

  const held=new Set(), touches=new Map(), padButtons=[...document.querySelectorAll('[data-btn]')];
  let mode='title',returnMode='title',w=512,h=288,ambient=0,last=0,acc=0,paintTime=-1;
  let touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
  let speech=null,lastGoal='',lastGem=false,changed=true;
  function show(sel,visible){const el=$(sel);if(el.hidden===visible)el.hidden=!visible;}
  function label(el,v){if(el.textContent!==v)el.textContent=v;}
  function drawIcon(el,fn){
    const c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);
    Pixel.set(c);fn();Pixel.set(ctx);
  }
  for(const el of document.querySelectorAll('.spark')){
    drawIcon(el,()=>{
      Pixel.rect(12,7,36,1,'#e8ffec');Pixel.rect(26,8,25,1,'#0b85a5');
      Pixel.glint(6,7,2,'#fffbed');Ocean.star(56,8,.83);
    });
  }
  function resize(){
    const x=main.clientWidth,y=main.clientHeight,k=x/y;
    const cover=mode==='title'||(mode==='help'&&returnMode==='title');
    if(cover){
      h=k<.91?Math.min(584,Math.round(270/k)):288;w=Math.round(h*k);
      frame.style.width=frame.style.height='100%';
    }else{
      w=Tide.clamp(Math.round(288*k),354,696);h=288;
      const ratio=Math.min(x/w,y/h);
      frame.style.width=Math.floor(ratio*w)+'px';frame.style.height=Math.floor(ratio*h)+'px';
    }
    if(sea.width!==w||sea.height!==h){sea.width=w;sea.height=h;}
    Pixel.set(ctx);run.snap=true;changed=true;
  }
  function clear(){
    held.clear();touches.clear();
    for(const b of padButtons)b.classList.remove('down');
  }
  function sync(){
    main.dataset.screen=mode;
    main.classList.toggle('touch',touch);
    const play=mode==='play',talk=run.speech.length>0&&play,controls=play&&!talk&&run.ending<0;
    show('#title',mode==='title');show('#pause',play&&run.ending<0);
    show('#utilities',mode==='title'||play);show('#hud',play&&run.ending<0);
    show('#pad',controls&&touch);show('#keys',controls&&!touch);
    show('#speech',talk);show('#shade',!play&&mode!=='title');
    show('#sheet',mode==='help');show('#win',mode==='win');
    show('#prompt',false);show('#notice',false);
    if(talk){
      const [kind,text]=run.speech[0];
      label($('#speaker'),Tide.names[kind]);label($('#line'),text);
      drawIcon($('#portrait'),()=>kind==='plankton'?Stage.plankton(25,43,1,1.35):Crew.diver(kind,26,kind==='pet'?39:46,1,'idle',-1,kind==='pet'?1.42:1.1));
    }
    if(mode==='help'){
      const pause=returnMode==='play';
      label($('#panelHeading'),pause?'توقّف مؤقت':'طريقة اللعب');
      label($('#resume'),pause?'متابعة اللعب':'عودة');
      show('#again',pause);
      show('#mobileHint',touch);
      label($('#explain'),pause?run.tip:'اعبر بالمنصة المتحركة، واجمع المفتاح، ثم فعّل المرحّلين خلال 8 ثوانٍ. تجنّب النبضات الأرضية، واضرب المحطة الثالثة في دورتين مختلفتين. عند الزعيم، راقب الإنذار واقفز فوق النبضات وأصب القلب مرة واحدة في كل طور.');
    }
    if(mode==='win'){
      drawIcon($('#prize'),()=>{
        Pixel.halo(77,31,32,'#ffb948ab');Pixel.halo(77,31,25,'#ffe39388');Pixel.box(65,19,24,36,4,'#719fa1');Pixel.box(61,8,32,15,3,'#ffe28b');
        for(let i=0;i<10;i++)Pixel.glint(77+(i%2?1:-1)*(32+i*4),11+i*12%42,2+i%3,i%2?'#ffee8b':'#a5fcfa');
      });
      drawIcon($('#reward canvas'),()=>Pixel.alpha(run.pearl?1:.37,()=>Ocean.pearl(12,12,1,1.3)));
      label($('#reward span'),run.pearl?'عثرت على لؤلؤة الأعماق':'لم تجمع لؤلؤة الأعماق');
    }
    speech=run.speech[0]||null;
    changed=true;
  }
  function scene(next){
    clear();mode=next;acc=0;sync();resize();
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  function start(){Sound.ready();run.reset();scene('play');}
  function help(){
    if(mode==='help'){scene(returnMode);return;}
    if(mode==='win'||mode==='play'&&run.ending>=0)return;
    returnMode=mode;scene('help');
  }
  function muteUI(){
    const b=$('#audio');b.setAttribute('aria-pressed',String(Sound.muted));
    b.title=Sound.muted?'تشغيل الصوت':'كتم الصوت';b.setAttribute('aria-label',b.title);
  }
  $('#audio').onclick=()=>{Sound.toggle();muteUI();$('#audio').blur();};
  muteUI();
  $('#start').onclick=$('#again').onclick=$('#replay').onclick=start;
  $('#help').onclick=$('#resume').onclick=$('#pause').onclick=help;
  $('#speech').onclick=$('#prompt').onclick=()=>act('use');
  const supported=main.requestFullscreen||main.webkitRequestFullscreen;
  show('#full',!!supported);
  $('#full').onclick=async()=>{
    $('#full').blur();
    try{
      if(document.fullscreenElement||document.webkitFullscreenElement){
        await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      }else await supported.call(main);
    }catch{run.prompt('تعذّر فتح ملء الشاشة');}
  };
  function act(action){
    if(mode!=='play')return;
    run.action(action);
    if(speech!==(run.speech[0]||null)){clear();sync();}
  }
  function isHeld(k){return held.has(k)||[...touches.values()].includes(k);}
  const keys={ArrowRight:'right',ArrowLeft:'left',Space:'jump',KeyE:'use',KeyF:'shoot',Enter:'use'};
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      e.preventDefault();if(!e.repeat)help();return;
    }
    const k=keys[e.code];
    if(!k)return;
    if((e.code==='Enter'||e.code==='Space')&&e.target.matches?.('button:focus-visible')&&e.target!==$('#speech'))return;
    e.preventDefault();if(e.repeat)return;
    if(mode==='play'){
      if(k==='left'||k==='right'){if(!speech)held.add(k);}else act(k);
    }else if(e.code==='Enter'||e.code==='Space'){if(mode==='help')help();else start();}
  });
  window.addEventListener('keyup',e=>held.delete(keys[e.code]));
  main.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'&&!touch){touch=true;sync();}
  },true);
  function refreshKeys(){
    for(const b of padButtons)b.classList.toggle('down',isHeld(b.dataset.btn));
  }
  for(const b of padButtons){
    b.addEventListener('pointerdown',e=>{
      if(mode!=='play'||e.button!==0)return;
      e.preventDefault();const k=b.dataset.btn;
      try{b.setPointerCapture(e.pointerId);}catch{}
      touches.set(e.pointerId,k);refreshKeys();act(k);
    });
    b.addEventListener('pointermove',e=>{
      const k=touches.get(e.pointerId);
      if(k!=='right'&&k!=='left')return;
      const other=document.elementFromPoint(e.clientX,e.clientY)?.dataset.btn;
      if(other==='right'||other==='left'){touches.set(e.pointerId,other);refreshKeys();}
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{
      touches.delete(e.pointerId);refreshKeys();
    });
    b.addEventListener('contextmenu',e=>e.preventDefault());
  }
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{
    clear();last=0;
    if(document.hidden&&mode==='play'&&run.ending<0)help();
  });
  window.addEventListener('resize',resize);
  document.addEventListener('fullscreenchange',resize);
  function hud(){
    if(mode!=='play')return;
    if(speech!==(run.speech[0]||null)||run.ending>=0&&!$('#hud').hidden){clear();sync();}
    if(run.ending>=0)return;
    const q=run.target,talk=run.speech.length>0;
    if(q&&!talk){
      const el=$('#prompt');
      label($('#prompt span'),q[2]);
      el.style.left=Tide.clamp(100*(q[0]-run.cam)/w,22,78)+'%';
      el.style.top=100*Math.max(q[1],83)/288+'%';
    }
    show('#prompt',!!q&&!talk);
    const alert=run.noticeLeft>0&&!talk&&!q;
    if(alert)label($('#notice'),run.notice);
    show('#notice',alert);
    label($('#task'),run.tip);label($('#area'),Tide.namesOfPlaces[run.region]);
    if(touch)$('[data-btn="use"]').classList.toggle('ready',!!q);
    show('#meter',!!run.current);
    if(run.current){
      const bar=$('#meter div');bar.style.transform='scaleX('+run.tideLeft+')';
      bar.style.background={calm:'#65ffab',warn:'#ffd447',surge:'#ff605a'}[run.tide];
    }
    const goal=String(run.count);
    if(lastGoal!==goal){
      drawIcon($('#goal'),()=>{
        Pixel.halo(17,16,13,'#86ffcc55');Pixel.poly([17,3,27,16,17,28,7,16],'#83e7cb');
        for(let i=0;i<3;i++){Pixel.box(2+i*11,29,8,5,1,'#14213f');Pixel.rect(3+i*11,30,6,3,i<run.count?'#79f6b0':'#665b88');}
      });
      lastGoal=goal;
    }
    if(lastGem!==run.pearl){
      show('#gem',run.pearl);
      drawIcon($('#gem'),()=>Ocean.pearl(11,11,1,1.24));lastGem=run.pearl;
    }
  }
  function step(){
    if(mode!=='play')return;
    run.tick(Tide.STEP,Number(isHeld('right'))-Number(isHeld('left')));
    if(speech!==(run.speech[0]||null)){clear();sync();}
    if(run.won){window.Campaign?.complete(3);scene('win');}
  }
  function animate(stamp){
    const dt=last?Math.min((stamp-last)*.001,.1):0;last=stamp;
    if(mode==='play'){
      acc+=dt;
      while(acc>=Tide.STEP){
        step();
        acc-=Tide.STEP;
      }
      run.camera(dt,w);

    }
    const cover=mode==='title'||mode==='help'&&returnMode==='title';
    if(mode==='title')ambient+=dt;
    if(changed||mode==='title'&&stamp-paintTime>=32||mode==='play'&&!speech&&stamp-paintTime>=15.2){
      if(cover)Cover.paint(w,h,ambient);
      else Stage.draw(run,w);
      changed=false;paintTime=stamp;
    }
    hud();if(live)requestAnimationFrame(animate);
  }
  sync();resize();if(live)requestAnimationFrame(animate);
  // A deterministic clock for the standalone browser regression fixture.
  if(!live)return {step,paint(){last=0;changed=true;animate(run.elapsed*1000);}};
}
