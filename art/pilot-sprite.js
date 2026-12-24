// PAB-001: supplied Gemini sheet, prepared at native game pixel density.
const PilotSprite=(()=>{
 const classic=Crew.diver, sheet=new Image();
 const useClassic=new URLSearchParams(location.search).get('pilot')==='classic';
 const ready=new Promise(resolve=>{sheet.onload=()=>resolve(true);sheet.onerror=()=>resolve(false);});
 sheet.src=new URL('pilot-gemini.png',document.currentScript.src).href;
 function frame(state,step){return state==='walk'?(Math.sin(step)>=0?1:2):({idle:0,jump:3,fall:4,shoot:5,wave:6,land:7,sit:0}[state]??0);}
 function diver(kind,x,y,t,state='idle',face=1,scale=1,step=t*10){
  if(kind!=='pilot'||useClassic||!sheet.complete||sheet.naturalWidth!==224||sheet.naturalHeight!==112)return classic(kind,x,y,t,state,face,scale,step);
  const i=frame(state,step);
  Pixel.place(x,y,()=>Pixel.ctx.drawImage(sheet,(i%4)*56,Math.floor(i/4)*56,56,56,-28,-54,56,56),scale,face<0);
 }
 Crew.diver=diver;return {ready,frame,classic};
})();