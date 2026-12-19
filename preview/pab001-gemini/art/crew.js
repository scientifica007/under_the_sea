// Classic character pixel art, drawn at game resolution. Feet-based anchor and pose API retained.
const Crew=(function makeCrew(Pixel){
  const {place,rect,box,ell,dot,poly,line,path,round}=Pixel;
  const ink='#172440',white='#fffbe8',black='#10192b';
  function shape(points,fill,edge=ink){poly(points,fill);path([...points,points[0],points[1]],edge);}
  function oval(x,y,w,h,col,edge=ink){ell(x,y,w,h,edge);ell(x,y,Math.max(0,w-1),Math.max(0,h-1),col);}
  function eye(x,y,w,h,col,blink=false,lid=null){
    oval(x,y,w,h,white);
    if(blink){rect(x-w+1,y-h+1,w*2-1,h*2-1,lid||white);line(x-w+1,y,x+w-1,y,ink);return;}
    dot(x+1,y,Math.max(1,Math.min(w-2,h-2)),col);rect(x+1,y-1,1,3,black);rect(x,y-2,1,1,white);
  }
  function shoe(x,y){box(x-3,y-3,9,4,1,ink);rect(x-2,y-3,5,1,'#58617b');}
  function limb(x,y,X,Y,c,w=3){line(x,y,X,Y,ink,w+2);line(x,y,X,Y,c,w);}
  function arms(t,state,gait,fromX,fromY,col,hand=col){
    for(const k of [-1,1]){
      const raised=k===1&&(state==='wave'||state==='shoot');
      const ex=k*(fromX+5)+(raised?4:round(-k*gait*2)),ey=raised?(state==='wave'?fromY-8+round(Math.sin(t*7)*2):fromY-2):fromY+7;
      limb(k*fromX,fromY,ex,ey,col,2);oval(ex,ey,2,2,hand);
      if(raised&&state==='wave'){line(ex-1,ey-2,ex-1,ey-4,hand);line(ex+1,ey-2,ex+1,ey-4,hand);}
      if(raised&&state==='shoot'){box(ex,ey-3,7,6,1,ink);rect(ex+1,ey-2,4,4,'#6ec8d9');rect(ex+5,ey-2,1,4,'#e5fff3');}
    }
  }
  function diver(kind,x,y,t,state='idle',face=1,scale=1,step=t*10){
    if(kind==='pet')return snail(x,y,t,scale);
    const gait=state==='walk'?Math.sin(step):0, air=state==='jump'||state==='fall';
    const bob=state==='land'?2:state==='sit'?3:state==='walk'?-round(Math.abs(gait)*2):0;
    const blink=(t+({pilot:0,anchor:1,sound:2,scout:3,chef:4}[kind]||0))%4.7>4.54;
    const stride=k=>k*round(4*gait)+(air?k*2:0);
    const lift=k=>air?(state==='jump'?(k===1?4:1):2):state==='walk'?round(Math.max(0,k*Math.cos(step))*3):0;
    place(x,y,()=>{
      // Each actor retains the original feet-based anchor and pose API.
      if(kind==='pilot'){
        const yellow='#ffdd42',shade='#d9a82e';
        for(const k of [-1,1]){
          const X=k*5+stride(k),Y=-1-lift(k);
          limb(k*5,-9+bob,X,Y-3,yellow,2);
          rect(X-1,Y-5,3,4,white);rect(X-1,Y-5,3,1,'#c4444d');rect(X-1,Y-3,3,1,'#3288bc');shoe(X,Y);
        }
        place(0,bob,()=>{
          arms(t,state,gait,10,-20,yellow);
          // Uneven porous rectangular sponge, with warmer side plane.
          shape([-12,-39,-7,-41,-3,-39,2,-41,7,-39,12,-40,14,-35,13,-30,14,-25,12,-20,13,-14,-12,-14,-13,-20,-12,-25,-14,-30,-12,-34],yellow);
          poly([-12,-38,-9,-39,-9,-17,-12,-15,-13,-25],shade);
          rect(-8,-38,10,1,'#fff59a');
          for(const [X,Y,R] of [[-10,-35,2],[9,-36,1],[-9,-24,1],[10,-21,2],[-6,-17,1],[4,-37,1]]){
            ell(X,Y,R,R,'#bda32f');rect(X-1,Y-1,1,1,'#f8eb74');
          }
          box(-12,-15,25,6,1,ink);rect(-11,-14,23,4,white);
          box(-12,-10,25,5,1,ink);rect(-11,-9,23,3,'#a5663a');
          for(const X of [-8,-2,6])rect(X,-9,4,1,'#513d35');
          shape([-4,-14,1,-14,0,-12,-1,-12,-1,-10,-4,-7,-6,-10,-4,-12],'#e43845');
          // Large blue eyes, eyelashes, projecting nose and characteristic teeth.
          eye(-4,-30,5,6,'#39bde9',blink,yellow);eye(5,-30,5,6,'#39bde9',blink,yellow);
          for(const X of [-7,-4,-1,2,5,8])line(X,-36,X,-38,ink);
          oval(10,-25,4,2,yellow);rect(9,-26,3,1,'#fff28a');
          for(const X of [-8,8]){rect(X,-23,1,1,'#c37341');rect(X+2,-24,1,1,'#c37341');}
          if(state==='fall'){oval(2,-19,3,3,'#71384a');}
          else{
            shape([-6,-23,-2,-21,4,-21,9,-23,7,-18,3,-16,-2,-17],'#673044');
            rect(-2,-21,3,3,white);rect(2,-21,3,3,white);rect(1,-18,4,1,'#ef8191');
          }
        });
      }else if(kind==='anchor'){
        const pink='#f99ba5',dark='#d86c87';
        for(const k of [-1,1]){
          const X=k*6+stride(k),Y=-1-lift(k);limb(k*6,-10+bob,X,Y-2,pink,5);oval(X,Y-1,4,2,pink);
        }
        place(0,bob,()=>{
          const arm=state==='wave'?-26:-13;
          shape([-9,-25,-19,-17,-21,-12,-16,-11,-7,-16],pink);
          shape([9,-25,20,arm,19,arm+5,12,-12,7,-15],pink);
          shape([0,-42,-4,-36,-8,-25,-13,-17,-14,-11,-10,-7,10,-7,15,-11,12,-20,7,-31,3,-40],pink);
          poly([-4,-34,-9,-24,-13,-16,-13,-11,-9,-9,-7,-19],dark);
          shape([-13,-15,-6,-14,0,-15,6,-14,13,-15,14,-9,10,-6,3,-7,0,-9,-3,-7,-10,-6,-14,-9],'#a5d64e');
          for(const [X,Y] of [[-9,-12],[5,-11],[10,-13]]){rect(X-1,Y,3,1,'#8c50b1');rect(X,Y-1,1,3,'#8c50b1');}
          rect(-1,-17,2,1,dark);eye(-4,-29,4,5,'#24243c',blink,pink);eye(3,-29,4,5,'#24243c',blink,pink);
          line(-7,-35,-3,-36,ink);line(1,-36,5,-35,ink);
          shape([-6,-23,7,-23,5,-19,1,-18,-3,-19],'#783347');rect(-3,-22,7,1,white);
          rect(-3,-18,4,1,'#f36c8b');
        });
      }else if(kind==='sound'){
        const sea='#81c5b8',shadow='#499c99';
        for(const k of [-1,1]){
          for(const j of [-1,1]){
            const X=k*4+j*3+stride(k),Y=-1-lift(k);
            limb(k*3,-15+bob,X,Y-3,sea,2);oval(X+(j>0?1:-1),Y-1,3,1,sea);
          }
        }
        place(0,bob,()=>{
          arms(t,state,gait,5,-20,sea);
          shape([-6,-25,6,-25,8,-14,4,-12,-4,-12,-8,-15],'#a98255');
          poly([-5,-24,0,-20,5,-24,4,-26,-4,-26],'#e0b27d');rect(-1,-19,2,5,'#72573f');
          limb(0,-26,0,-32,sea,4);
          oval(0,-39,10,8,sea);rect(-5,-44,8,1,'#bde4c8');
          oval(-1,-31,7,8,sea);
          // Draw two distinct eyes; no straight eyelid stripe crosses the sclera.
          for(const X of [-4,4]){
            if(blink){
              path([X-2,-34,X,-33,X+2,-34],ink);
            }else{
              oval(X,-34,3,6,'#fff8ce');
              // A rounded upper eyelid follows the eye's own contour.
              ell(X,-38,2,1,sea);
              rect(X,-36,2,5,'#9e454b');
              rect(X+1,-35,1,3,black);
              rect(X,-36,1,1,'#fff8ce');
            }
          }
          oval(5,-27,4,7,sea);rect(5,-29,1,4,'#a8dcc6');
          path([-5,-25,-2,-26,0,-25],ink);
        });
      }else if(kind==='scout'){
        const fur='#bf8654',suit='#f0eee1',glass='#8bdce5';
        for(const k of [-1,1]){
          const X=k*5+stride(k),Y=-1-lift(k);limb(k*5,-11+bob,X,Y-3,suit,4);shoe(X,Y);rect(X-2,Y-4,6,2,'#9e9cb0');
        }
        place(0,bob,()=>{
          path([-8,-13,-17,-17,-19,-25,-14,-29,-10,-25,-13,-20,-8,-20],ink,5);
          path([-8,-13,-17,-17,-19,-25,-14,-29,-10,-25,-13,-20,-8,-20],fur,3);
          arms(t,state,gait,7,-19,suit,'#a2b1c3');
          box(-9,-24,19,16,3,ink);box(-8,-23,17,14,2,suit);
          rect(-6,-16,12,2,'#b0bcc8');rect(2,-21,4,4,'#e64b5e');rect(3,-20,2,2,'#ffd65a');
          oval(0,-34,15,14,'#b8e6e8','#245270');
          oval(0,-34,13,12,'#6fa7b7');
          oval(-7,-40,4,4,fur);oval(7,-40,4,4,fur);
          oval(0,-34,10,9,fur);ell(2,-30,7,4,'#ead1a2');
          eye(-3,-36,4,5,'#35333b',blink,fur);eye(4,-36,4,5,'#35333b',blink,fur);
          oval(7,-32,2,2,'#594039');rect(1,-28,4,2,white);path([-3,-29,1,-27,5,-28],ink);
          rect(-10,-43,3,1,white);rect(-12,-41,1,4,white);rect(10,-26,2,1,glass);
          box(-11,-23,23,4,1,ink);rect(-10,-22,21,2,'#ced3d6');
          for(const [X,Y] of [[11,-44],[15,-44],[13,-47],[13,-41]])dot(X,Y,2,'#e855a5');
          dot(13,-44,2,'#ffdf57');
        });
      }else if(kind==='chef'){
        const red='#e65146',dark='#a22e3d';
        for(const k of [-1,1]){
          const X=k*5+stride(k),Y=-1-lift(k);limb(k*5,-9+bob,X,Y-2,red,3);oval(X,Y-1,3,1,red);
        }
        place(0,bob,()=>{
          for(const k of [-1,1]){
            const X=k*15,Y=state==='wave'&&k===1?-28:-17;
            limb(k*8,-18,X,Y,red,3);oval(X,Y,7,7,red);
            // The dark triangular gap defines the crab's open claw.
            shape([X+k*1,Y-2,X+k*7,Y-5,X+k*7,Y+2],ink,ink);
            rect(X-3,Y-5,3,1,'#ff9c75');
          }
          oval(0,-23,12,11,red);ell(-5,-25,4,6,'#f77d62');
          shape([-11,-23,-12,-13,-9,-9,9,-9,12,-13,11,-23,4,-22,0,-19,-4,-22],'#82c5df');
          poly([-4,-23,0,-19,4,-23,2,-25,-2,-25],'#daeff1');
          box(-10,-12,21,6,1,ink);rect(-9,-11,19,4,'#806a99');rect(-9,-10,19,1,'#443958');rect(-1,-10,4,2,'#e5c255');
          for(const k of [-1,1]){
            limb(k*4,-29,k*5,-41,red,4);
            eye(k*5,-40,4,8,'#4c8f5e',blink,red);
            line(k*5-2,-48,k*5+2,-49,ink);
          }
          oval(3,-28,3,2,red);path([-5,-26,0,-24,6,-26],dark,2);rect(-2,-25,5,1,white);
        });
      }else{
        const fish='#63c8df';
        for(const k of [-1,1]){const X=k*4+stride(k),Y=-1-lift(k);limb(k*4,-10+bob,X,Y-2,fish,3);shoe(X,Y);}
        place(0,bob,()=>{
          arms(t,state,gait,6,-17,fish);
          shape([-9,-23,-15,-28,-15,-17,-9,-19],fish);
          oval(0,-25,11,15,fish);ell(-3,-27,4,9,'#b1e8dc');
          box(-7,-18,15,10,2,ink);box(-6,-17,13,8,1,'#e2a450');
          eye(5,-30,4,5,'#2a5063',blink,fish);path([4,-23,7,-22,9,-24],ink);
        });
      }
    },scale,face<0);
  }
  function snail(x,y,t,scale=1){
    const bob=round(Math.max(0,Math.sin(t*6))*2);
    place(x,y,()=>{
      box(-15,-7,31,8,3,ink);box(-14,-6,29,6,2,'#64bcd3');rect(-11,-1,22,1,'#278ea9');
      oval(-5,-10,10,10,'#f29aaf');ell(-7,-12,6,6,'#ffc2c4');
      path([-11,-7,-13,-12,-10,-17,-4,-18,1,-14,1,-9,-3,-6,-7,-8,-7,-12,-4,-13,-2,-11],'#bd3d65',2);
      for(const [X,Y] of [[-9,-15],[-3,-17],[1,-8]])rect(X,Y,2,1,'#835a9e');
      for(const k of [-1,1]){
        const X=9+k*4,Y=-15-k-bob;limb(9,-5,X,Y,'#79bf86',2);oval(X,Y,4,4,'#c1e68a');dot(X+1,Y,2,'#e15443');rect(X+1,Y-1,1,3,ink);rect(X,Y-2,1,1,white);
      }
      path([9,-3,11,-2,14,-3],ink);
    },scale);
  }
  return {diver,snail};
})(Pixel);
