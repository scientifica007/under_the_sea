// Mount the shipped markup and input listeners on a frame with a fixed viewport.
// No teleporting, state edits, collision bypasses, external tooling or dependencies.
(async()=>{
  if(top===self)return;
  const report=parent.document.querySelector('#report'),statusBox=parent.document.querySelector('#status');
  const $=s=>document.querySelector(s);
  const lines=[];
  const check=(v,label)=>{if(!v)throw new Error(label);lines.push('PASS '+label);};
  try{
    const markup=await (await fetch('../stage1.html')).text();
    const doc=new DOMParser().parseFromString(markup,'text/html');
    document.body.append(document.importNode(doc.querySelector('main'),true));
    const phone=location.search!=='?desk',treasure=location.search==='?phone';
    const g=new Tide.Run(),ui=mountTide(g,false);
    const codes={left:'ArrowLeft',right:'ArrowRight',jump:'Space',shoot:'KeyF',use:'KeyE'};
    const id={left:1,right:2,jump:3,shoot:4,use:5};
    function key(k,down){
      if(!phone){
        document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:codes[k],bubbles:true,cancelable:true}));
        return;
      }
      const btn=$('[data-btn="'+k+'"]');
      const box=btn.getBoundingClientRect();
      const x=box.x+box.width/2,y=box.y+box.height/2;
      if(down&&document.elementFromPoint(x,y)!==btn)throw new Error('button blocked: '+k);
      btn.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{
        pointerId:id[k],pointerType:'touch',clientX:x,clientY:y,button:0,buttons:down?1:0,bubbles:true,cancelable:true
      }));
    }
    await document.fonts.ready;
    ui.paint();
    check(!$('#title').hidden&&$('#start').offsetHeight>0,'start screen');
    if(phone)$('#start').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:1,bubbles:true}));
    $('#start').click();ui.paint();
    check(phone?!$('#pad').hidden:!$('#keys').hidden,'controls shown at '+innerWidth+'x'+innerHeight);
    if(phone){
      for(const k of ['left','right','jump','shoot','use']){
        let b=$('[data-btn="'+k+'"]').getBoundingClientRect();
        check(b.width>=44&&b.x>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,'target size '+k);
      }
    }
    key('right',true);key('jump',true);
    for(let i=0;i<44;i++)ui.step();
    ui.paint();
    check(g.p.y<190&&g.p.x>136&&(!phone||$('#pad').querySelectorAll('.down').length===2),'two simultaneous inputs');
    key('right',false);key('jump',false);
    $('#pause').click();check(!$('#sheet').hidden,'pause');$('#again').click();
    let direction=0,ticks=0;
    const result=playRoute(Tide,{
      game:g,treasure,slip:!treasure,
      step(dir){
        if(direction!==dir){
          if(direction)key('right',false);
          direction=dir;
          if(dir)key('right',true);
        }
        ui.step();
        if(++ticks%82===0){g.camera(.35,Number($('#sea').width));ui.paint();}
      },
      press(k){
        ui.paint();
        if(phone&&g.speech.length){$('#speech').click();return;}
        key(k,true);key(k,false);
      },
      replay(){
        ui.paint();
        check(!$('#win').hidden&&$('#win h2').textContent==='اكتملت المرحلة الأولى','win screen');
        check($('#reward span').textContent.includes(treasure?'عثرت':'لم تجمع'),'pearl status');
        $('#replay').click();ui.paint();
        check($('#win').hidden&&!$('#hud').hidden,'replay button');
      },
      log(text,state){lines.push('PASS '+text+' @ '+state.time+'s');}
    });
    statusBox.textContent='نجح الاختبار ✓  '+lines.length+' تحقّقًا | '+innerWidth+' × '+innerHeight+' | '+(phone?'لمس مُحاكى':'لوحة المفاتيح');
  }catch(e){
    statusBox.textContent='تعذّر اجتياز الاختبار';lines.push('FAIL '+e.stack);
  }
  report.textContent=lines.join('\n');
})();
