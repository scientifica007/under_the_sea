// Classic character pixel art, drawn at game resolution. Feet-based anchor and pose API retained.
const Crew=(function makeCrew(Pixel){
  const {place,rect,box,ell,dot,poly,line,path,round}=Pixel;
  const ink='#202039',white='#fffdf2',black='#151b2c';
  function shape(points,fill,edge=ink){poly(points,fill);path([...points,points[0],points[1]],edge);}
  function oval(x,y,w,h,col,edge=ink){ell(x,y,w,h,edge);ell(x,y,Math.max(0,w-1),Math.max(0,h-1),col);}
  function eye(x,y,w,h,col,blink=false,lid=null){
    oval(x,y,w,h,white);
    if(blink){rect(x-w+1,y-h+1,w*2-1,h*2-1,lid||white);line(x-w+1,y,x+w-1,y,ink);return;}
    const r=Math.max(1,Math.min(w-2,h-2));ell(x+1,y,r,Math.min(h-2,r+1),col);rect(x+1,y-1,2,3,black);rect(x,y-2,1,1,white);
  }
  function shoe(x,y){box(x-3,y-4,10,5,2,ink);rect(x-2,y-3,5,1,'#697082');rect(x-2,y-1,7,1,'#34364e');}
  function limb(x,y,X,Y,c,w=3){line(x,y,X,Y,ink,w+2);line(x,y,X,Y,c,w);}
  function arms(t,state,gait,fromX,fromY,col,hand=col){
    for(const k of [-1,1]){
      const raised=k===1&&(state==='wave'||state==='shoot');
      const ex=k*(fromX+5)+(raised?4:round(-k*gait*2)),ey=raised?(state==='wave'?fromY-8+round(Math.sin(t*7)*2):fromY-2):fromY+(state==='jump'?1:state==='fall'?-5:7-round(Math.abs(gait)*2));
      limb(k*fromX,fromY,ex,ey,col,2);oval(ex,ey,3,2,hand);rect(ex-1,ey-1,2,1,'#ffffff55');
      if(raised&&state==='wave'){line(ex-1,ey-2,ex-1,ey-4,hand);line(ex+1,ey-2,ex+1,ey-4,hand);}
      if(raised&&state==='shoot'){box(ex,ey-3,7,6,1,ink);rect(ex+1,ey-2,4,4,'#6ec8d9');rect(ex+5,ey-2,1,4,'#e5fff3');}
    }
  }
  function diver(kind,x,y,t,state='idle',face=1,scale=1,step=t*10){
    if(kind==='pet')return snail(x,y,t,scale);
    const gait=state==='walk'?Math.sin(step):0, air=state==='jump'||state==='fall';
    const bob=state==='land'?2:state==='sit'?3:state==='walk'?-round(Math.abs(gait)*2):state==='idle'&&Math.sin(t*2.6)>.75?-1:0;
    const blink=(t+({pilot:0,anchor:1,sound:2,scout:3,chef:4}[kind]||0))%4.7>4.54;
    const stride=k=>k*round(4*gait)+(air?k*2:0);
    const lift=k=>air?(state==='jump'?(k===1?4:1):2):state==='walk'?round(Math.max(0,k*Math.cos(step))*3):0;
    place(x,y,()=>{
      // Each actor retains the original feet-based anchor and pose API.
      if(kind==='pilot'){
        const yellow='#ffe34b',shade='#cbab34';
        for(const k of [-1,1]){
          const X=k*5+stride(k),Y=-1-lift(k);
          limb(k*5,-9+bob,X,Y-3,yellow,2);
          rect(X-1,Y-5,3,4,white);rect(X-1,Y-5,3,1,'#c4444d');rect(X-1,Y-3,3,1,'#3288bc');shoe(X,Y);
        }
        place(0,bob,()=>{
          arms(t,state,gait,10,-20,yellow);
          // Uneven porous rectangular sponge, with warmer side plane.
          shape([-12,-39,-8,-41,-4,-40,0,-42,4,-40,9,-41,13,-39,13,-35,15,-32,13,-28,14,-24,12,-20,13,-14,-12,-14,-13,-20,-12,-24,-14,-28,-13,-33,-14,-36],yellow);
          poly([-12,-38,-9,-40,-10,-33,-9,-26,-10,-20,-9,-15,-12,-15,-13,-24,-12,-28,-13,-34],shade);
          path([-10,-39,-5,-39,0,-40,5,-39,10,-39,12,-37],'#fff7a6',2);
          path([13,-34,12,-30,13,-25,11,-20,11,-16],'#e9c136');
          for(const [X,Y,R] of [[-10,-35,2],[9,-36,1],[-9,-24,1],[10,-21,2],[-6,-17,1],[4,-37,1]]){
            ell(X,Y,R,R,'#bcaa38');rect(X,Y+R,1,1,'#f8ef8a');if(R>1)rect(X-1,Y-1,2,1,'#a69132');
          }
          box(-12,-15,25,7,1,ink);rect(-11,-14,23,5,white);
          poly([-11,-14,-5,-14,-2,-11,-5,-10],'#e0e4dc');poly([3,-14,11,-14,6,-10,2,-12],'#e0e4dc');
          box(-12,-10,25,6,1,ink);rect(-11,-9,23,4,'#ae7743');rect(-11,-6,23,1,'#84512e');
          for(const X of [-8,-2,6])rect(X,-9,4,1,'#513d35');
          shape([-2,-14,3,-14,2,-12,1,-12,2,-9,0,-6,-3,-9,-1,-12],'#ed4145');rect(0,-12,1,3,'#ff8b73');
          // Large blue eyes, eyelashes, projecting nose and characteristic teeth.
          eye(-4,-30,5,7,'#37b9e8',blink,yellow);eye(5,-30,6,7,'#37b9e8',blink,yellow);
          for(const [X,D] of [[-7,-1],[-4,0],[-1,1],[2,-1],[5,0],[8,1]])line(X,-36,X+D,-39,ink);
          shape([6,-27,11,-27,14,-26,15,-24,13,-23,8,-23,6,-24],yellow);rect(8,-26,5,1,'#fff6a2');
          for(const X of [-8,8]){rect(X,-23,1,1,'#c37341');rect(X+2,-24,1,1,'#c37341');}
          if(state==='fall'){oval(2,-19,3,3,'#71384a');rect(1,-18,2,1,'#e98a91');}
          else if(state==='shoot'){oval(8,-20,3,2,'#b96b40');rect(8,-21,2,2,'#4a2c39');path([-7,-24,-4,-25,-2,-24],ink);}
          else if(state==='jump'||state==='wave'){
            shape([-7,-23,-3,-22,4,-22,9,-23,7,-18,4,-16,-2,-17],'#6b3041');rect(-2,-22,3,3,white);rect(2,-22,3,3,white);ell(2,-18,3,1,'#f58b98');
          }else{
            path([-7,-23,-5,-21,-2,-20,4,-20,8,-22,9,-23],ink);
            rect(-2,-20,3,3,white);rect(2,-20,3,3,white);line(-3,-17,5,-17,'#c58e36');rect(-7,-24,1,2,'#cc9139');
          }
        });
      }else if(kind==='anchor'){
        const pink='#fa9fa9',dark='#db7890';
        for(const k of [-1,1]){
          const X=k*6+stride(k),Y=-1-lift(k);limb(k*6,-10+bob,X,Y-2,pink,5);oval(X,Y-1,4,2,pink);
        }
        place(0,bob,()=>{
          const arm=state==='wave'?-26:-13;
          shape([-9,-25,-19,-17,-21,-12,-16,-11,-7,-16],pink);
          shape([9,-25,20,arm,19,arm+5,12,-12,7,-15],pink);
          shape([0,-44,-4,-39,-6,-33,-8,-27,-11,-22,-15,-16,-16,-11,-12,-7,12,-7,16,-11,15,-16,12,-22,8,-28,5,-36,3,-42],pink);
          path([-1,-42,-4,-36,-7,-28],'#ffd0c1',2);ell(1,-19,9,4,'#ffb4b3');
          poly([-4,-34,-9,-24,-13,-16,-13,-11,-9,-9,-7,-19],dark);
          shape([-13,-15,-6,-14,0,-15,6,-14,13,-15,14,-9,10,-6,3,-7,0,-9,-3,-7,-10,-6,-14,-9],'#a5d64e');
          for(const [X,Y] of [[-9,-12],[5,-11],[10,-13]]){for(const [dx,dy] of [[0,-1],[-2,0],[2,0],[0,1]])rect(X+dx,Y+dy,2,2,'#9056b6');rect(X,Y,1,1,'#e0a9e9');}line(-12,-15,12,-15,'#6caa44');
          rect(-1,-17,2,1,dark);for(const [X,Y] of [[-9,-23],[8,-22],[-7,-19],[7,-17]])rect(X,Y,1,1,dark);eye(-4,-29,4,5,'#24243c',blink,pink);eye(3,-29,4,5,'#24243c',blink,pink);
          line(-7,-35,-3,-36,ink);line(1,-36,5,-35,ink);
          if(state==='wave'||state==='jump'){shape([-6,-23,7,-23,5,-19,1,-18,-3,-19],'#783347');rect(-3,-22,7,1,white);rect(-3,-19,4,1,'#f36c8b');}
          else path([-6,-23,-3,-21,1,-20,5,-21,7,-23],ink);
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
          oval(0,-40,12,8,sea);ell(-3,-43,7,3,'#a7dbca');path([-5,-43,-1,-43,2,-42],shadow);path([-5,-40,1,-40,4,-39],shadow);
          oval(-1,-31,7,8,sea);
          eye(-4,-34,4,6,'#9e454b',blink,sea);eye(3,-34,4,6,'#9e454b',blink,sea);
          rect(-7,-37,7,2,sea);rect(0,-37,7,2,sea);line(-7,-35,-1,-35,shadow);line(0,-35,6,-35,shadow);
          shape([3,-34,6,-34,8,-30,9,-26,8,-22,5,-20,2,-22,2,-27],sea);path([4,-31,4,-27,5,-24],'#b1e3d1',2);
          path([-6,-25,-3,-26,0,-25],ink);rect(-4,-23,3,1,shadow);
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
          oval(-7,-40,4,4,fur);oval(7,-40,4,4,fur);ell(-7,-40,2,2,'#e3ac98');ell(7,-40,2,2,'#e3ac98');
          oval(0,-34,10,9,fur);ell(-3,-38,5,2,'#dcaa75');ell(2,-30,7,4,'#f4dbb2');
          eye(-3,-36,4,5,'#35333b',blink,fur);eye(4,-36,4,5,'#35333b',blink,fur);
          oval(7,-32,2,2,'#594039');rect(7,-33,1,1,'#d5a98d');rect(1,-28,4,3,white);line(3,-28,3,-26,ink);path([-3,-29,1,-27,5,-28],ink);
          path([-10,-43,-12,-41,-13,-37],white,2);rect(10,-26,2,1,glass);path([11,-39,12,-35,12,-31],'#b7f4ed');
          box(-11,-23,23,4,1,ink);rect(-10,-22,21,2,'#ced3d6');
          for(const [X,Y] of [[11,-44],[15,-44],[13,-47],[13,-41]])dot(X,Y,2,'#e855a5');
          dot(13,-44,2,'#ffdf57');
        });
      }else if(kind==='chef'){
        const red='#ed5145',dark='#a92f3b';
        for(const k of [-1,1]){
          const X=k*5+stride(k),Y=-1-lift(k);limb(k*5,-9+bob,X,Y-2,red,3);oval(X,Y-1,3,1,red);
        }
        place(0,bob,()=>{
          for(const k of [-1,1]){
            const X=k*15,Y=state==='wave'&&k===1?-28:-17;
            limb(k*8,-18,X,Y,red,3);
            place(X,Y,()=>{shape([-5,5,-8,1,-8,-3,-4,-8,0,-9,4,-6,2,-2,7,-5,8,0,5,5,1,8,-3,7],red);path([-5,-2,-5,-5,-2,-7],'#ffac85',2);path([1,6,5,3,6,0],dark,2);},1,k<0);
          }
          oval(0,-23,12,11,red);ell(-5,-25,4,6,'#f77d62');
          shape([-11,-23,-12,-13,-9,-9,9,-9,12,-13,11,-23,4,-22,0,-19,-4,-22],'#82c5df');
          poly([-4,-23,0,-19,4,-23,2,-25,-2,-25],'#daeff1');
          box(-10,-12,21,6,1,ink);rect(-9,-11,19,4,'#806a99');rect(-9,-10,19,1,'#443958');rect(-1,-10,4,2,'#e5c255');
          for(const k of [-1,1]){
            limb(k*4,-29,k*5,-41,red,4);
            eye(k*5,-40,4,8,'#487d56',blink,red);
            line(k*5-2,-48,k*5+2,-49,ink);
          }
          shape([2,-30,7,-29,10,-27,7,-25,2,-26],red);rect(4,-29,3,1,'#ff9478');path([-5,-26,-2,-24,2,-23,6,-26],dark,2);rect(-2,-25,5,1,white);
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
      oval(-5,-10,11,10,'#f497b0');ell(-7,-12,7,6,'#ffc1cc');path([-13,-14,-10,-18,-5,-19],'#ffe0dd',2);
      path([-11,-7,-13,-12,-10,-17,-4,-18,1,-14,1,-9,-3,-6,-7,-8,-7,-12,-4,-13,-2,-11],'#bd3d65',2);
      for(const [X,Y] of [[-9,-15],[-3,-17],[1,-8]])rect(X,Y,2,1,'#835a9e');
      for(const k of [-1,1]){
        const X=9+k*4,Y=-15-k-bob;limb(9,-5,X,Y,'#79bf86',2);oval(X,Y,4,4,'#c1e68a');dot(X+1,Y,2,'#e15443');rect(X+1,Y-1,1,3,ink);rect(X,Y-2,1,1,white);
      }
      path([9,-3,11,-2,14,-3],ink);rect(12,-5,2,1,'#d2f5bc');
    },scale);
  }
  return {diver,snail};
})(Pixel);
