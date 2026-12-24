// Local-only test harness: actual classic markup and app, deterministic UI clock.
(async()=>{
 const n=Number(new URLSearchParams(location.search).get('stage'));
 if(![1,2,3].includes(n))throw Error('Invalid fixture stage');
 const stageUrl=new URL('../stage'+n+'.html',location.href);
 const html=await (await fetch(stageUrl)).text(),doc=new DOMParser().parseFromString(html,'text/html');
 const base=document.createElement('base');base.href=stageUrl.href;document.head.append(base);
 for(const link of doc.querySelectorAll('link[rel=stylesheet]'))document.head.append(document.importNode(link,true));
 document.body.append(document.importNode(doc.querySelector('main'),true));
 for(const old of doc.querySelectorAll('script[src]')){
   const script=document.createElement('script');script.src=new URL(old.getAttribute('src'),stageUrl).href;
   for(const attr of old.attributes)if(attr.name.startsWith('data-'))script.setAttribute(attr.name,attr.value);
   await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=reject;document.head.append(script)});
 }
 await PilotSprite.ready;await document.fonts.ready;
 const g=new Tide.Run(),ui=mountTide(g,false);
 const codes={left:'ArrowLeft',right:'ArrowRight',jump:'Space',shoot:'KeyF',use:'KeyE'};
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 let direction=0,ticks=0;
 function turn(d){if(d===direction)return;if(direction)key(direction>0?'ArrowRight':'ArrowLeft',false);direction=d;if(d)key(d>0?'ArrowRight':'ArrowLeft',true);}
 const press=k=>{key(codes[k],true);key(codes[k],false);};
 function step(d=0){turn(d);ui.step();if(++ticks%240===0){g.camera(.35,Number(document.getElementById('sea').width));ui.paint();}}
 function replay(){turn(0);ui.paint();if(document.getElementById('win').hidden||Campaign.snapshot().completed<n)throw Error('win hook did not commit');document.getElementById('replay').click();ui.paint();}
 window.campaignTest={g,ui,press,step,replay,begin(){document.getElementById('start').click();ui.paint();},finish(){turn(0);ui.paint();}};
 document.documentElement.dataset.ready='yes';
})().catch(e=>{document.documentElement.dataset.ready='error';document.body.textContent=e.stack;throw e});
