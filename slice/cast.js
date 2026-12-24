/* UTS-P01 ART-R01: restore published cast, no visual reinterpretation.
 * Crew.diver is the canonical renderer, including the PAB-001 Gemini pilot.
 */
const SliceCast=(()=>{
function draw(kind,x,y,t,state='idle',face=1,scale=1,step=t*10){
 return Crew.diver(kind,x,y,t,state,face,scale,step);
}
return {draw};
})();
