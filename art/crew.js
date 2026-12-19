// Replaceable actors. The origin of every pose is the midpoint below the boots.
// All designs are original diving gear. Each palette runs shadow -> highlight.
const Crew=(()=>{
  const {place,rect,box,ell,dot,poly,line,path,glint,round}=Pixel;
  const ink='#101737',boot='#263364',ice='#b9ffef',light='#fff7cd';
  const suits={
    pilot: ['#9a3d2e','#dc621e','#ffac22','#ffe474'],
    anchor:['#50377c','#8249c0','#ce7af6','#ffb3f4'],
    sound: ['#1a5065','#198c91','#31c8b8','#afffc4'],
    scout: ['#742e54','#bc3263','#ef5678','#ffb398'],
    chef:  ['#89293e','#c73c32','#f56939','#ffb155'],
    guest: ['#194680','#177fcd','#38cce8','#88ffe7']
  };
  function bootAt(x,y,col,kick){
    box(x-3,y-8,7,6,1,ink);rect(x-2,y-7,5,4,col[1]);
    box(x-4+kick,y-5,10,6,1,ink);rect(x-3+kick,y-4,7,2,boot);
    rect(x-3+kick,y-2,8,1,col[2]);rect(x+1+kick,y-4,2,1,'#7497b8');
  }
  function diver(kind,x,y,t,state='idle',face=1,scale=1,step=t*10) {
    if(kind==='pet')return snail(x,y,t,scale);
    const p=suits[kind], big=kind==='anchor', tall=kind==='sound', scarf=kind==='pilot',
      walk=state==='walk',jump=state==='jump',land=state==='land',shoot=state==='shoot',
      wave=state==='wave',sit=state==='sit',air=state==='fall'||jump,
      gait=walk?Math.sin(step):0, bob=(land?3:sit?5:air?0:walk?-round(Math.abs(gait)*(big?1:2)):Math.sin(t*(big?2:3))>.45?-1:0),
      width=big?10:tall?5:7, lift=tall?-4:big?1:0,neck=lift-15+bob;
    const blink=(t*1.07+(big?1:tall?2:0))%4.8>4.64;
    place(x,y,()=>{
      if(scarf){
        const f=round(Math.sin(t*5)*2);
        const edge=[-6,neck,-12,neck-2,-17,neck+f-2,-23,neck-4+f,-21,neck+f,-23,neck+2+f,-16,neck+4+f,-11,neck+2,-6,neck+4];
        poly(edge,ink);path(edge,ink);
        poly([-6,neck+1,-12,neck-1,-17,neck+f-1,-21,neck-2+f,-19,neck+f,-21,neck+2+f,-16,neck+3+f,-11,neck+1,-6,neck+3],'#f53f49');
        line(-17,neck+f,-13,neck,'#ff9b67');
      }
      for(const k of [-1,1]) {
        const a=sit?4:k*round((big?4:5)*gait)+(air?k*3:0);
        const h=sit?0:air?(k===1?(jump?4:1):(jump?1:3)):round(Math.max(0,k*Math.cos(step))*(walk?4:0));
        line((width-4)*k,neck+6,k*(width-4)+a,-4-h,ink,tall?5:6);
        bootAt(k*(width-4)+a,-1-h,p,air&&k>0?1:0);
      }
      place(0,neck,()=>{
        box(-width-4,0,7,12,2,ink);box(-width-3,1,5,10,1,'#457595');rect(-width-3,3,2,5,'#82d9e6');
        box(-width,-2,width*2+1,13,3,ink);box(1-width,-1,width*2-1,10,2,p[1]);
        rect(-width+4,0,width+1,7,p[2]);rect(2,2,2,4,p[3]);
        rect(1-width,7,width*2-2,2,boot);rect(0,7,4,2,light);
        if(scarf){box(-8,-1,17,5,1,ink);rect(-6,0,13,3,'#f23447');rect(-2,0,8,1,'#ff855b');}
        if(kind==='chef'){poly([-4,1,6,1,1,7],'#fff7d0');rect(0,1,3,3,'#15204e');}
        if(kind==='scout'){rect(-4,2,9,4,light);rect(0,2,3,4,p[2]);}
        for(const k of [1,-1]){
          const raised=k===1&&(wave||shoot);
          const ex=k*(width+1)+(raised?7:air?3:-round(k*gait*3)),
            ey=raised?(wave?-6+round(1.4*Math.sin(5*t)):3):air?0:big?6:7-round(Math.abs(gait)*2);
          line(k*(width-1),3,ex,ey,ink,6);line(k*(width-1),3,ex,ey,p[1],4);
          box(ex-3,ey-2,7,6,2,ink);box(ex-2,ey-1,5,4,1,boot);rect(ex-1,ey-1,3,1,'#6c94ae');
          if(raised&&wave){rect(ex-2,ey-4,4,3,ink);rect(ex-1,ey-3,2,2,boot);}
          if(raised&&shoot){box(ex,ey-3,7,6,1,ink);rect(ex+1,ey-2,4,3,'#5f93bb');rect(ex+5,ey-2,1,4,ice);}
        }
        const R=big?14:tall?10:12,H=big?10:tall?12:11;
        place(0,-H,()=>{
          // A solid metal shell, riveted rim and a dark curved faceplate.
          if(kind==='scout') {
            path([-7,1,-12,-10,-12,-14],ink,3);dot(-12,-15,3,ink);dot(-12,-15,2,'#6bffff');
          }
          if(tall){
            box(-4,-19,12,9,2,ink);rect(-2,-17,7,6,p[1]);rect(3,-16,6,2,ice);rect(7,-18,2,6,p[2]);
          }
          if(big){box(-9,-14,17,9,2,ink);box(-7,-13,13,8,1,p[2]);rect(-5,-12,6,2,p[3]);}
          if(scarf){box(-5,-14,10,5,1,ink);rect(-3,-13,6,3,p[2]);rect(-2,-13,4,1,p[3]);}
          if(big){
            box(-R,-H,2*R+1,2*H+1,5,ink);box(-R+1,-H+1,2*R-1,2*H-1,4,p[0]);
            box(-R+2,-H+1,2*R-3,2*H-3,4,p[2]);
          }else{
            ell(0,0,R,H,ink);ell(0,-1,R-1,H-1,p[0]);ell(0,-2,R-1,H-2,p[1]);
            ell(0,-3,R-2,H-3,p[2]);ell(-1,-5,R-4,H-5,p[3]);
          }
          rect(-5,-H+2,6,1,light);rect(-7,-H+3,3,1,light);
          box(-R-1,-3,5,9,1,ink);rect(-R,-2,3,7,p[1]);rect(-R,-1,2,4,p[3]);rect(-R,0,1,2,boot);
          const w=R-3;
          box(2-w,-7,w*2+1,15,5,p[0]);box(2-w,-7,w*2+1,14,4,ink);
          box(3-w,-6,w*2-1,12,4,'#274c73');box(3-w,-4,w*2-1,10,3,'#11274f');
          box(4-w,-3,w*2-3,8,3,'#0b1938');
          rect(5-w,-5,4,1,'#58acc2');rect(4-w,-4,2,1,'#88f5fd');
          rect(w-2,4,2,1,'#247aa1');
          for(const e of [-1,1]){
            const X=e*(big?5:3)+3;
            if(blink)rect(X-1,1,3,1,ice);
            else if(tall){rect(X-2,0,4,2,ice);line(X-2,-2-e,X+1,-2+e,p[2]);}
            else if(wave){path([X-1,1,X-1,0,X,-1,X+1,0,X+1,1],ice);}
            else{rect(X-1,-2,2,5,'#74f6f4');rect(X-1,-2,2,3,'#eaffed');}
          }
          if(scarf){rect(-4,2,3,1,'#de6577');rect(8,2,2,1,'#de6577');}
          if(kind==='chef'){
            box(-10,-15,20,8,3,ink);box(-8,-14,16,6,2,light);
            rect(-7,-10,18,3,ink);rect(-5,-10,12,1,p[3]);dot(1,-12,1,p[2]);
          }
          if(kind==='scout'){box(-8,-11,16,5,1,ink);rect(-6,-10,12,3,'#55e6ef');rect(-4,-10,3,2,light);}
          if(big){rect(-3,6,10,4,ink);for(let i=0;i<4;i++)rect(-2+2*i,7,1,2,'#7e799e');}
        });
      });
    },scale,face<0);
  }
  function snail(x,y,t,scale) {
    const bob=round(2*Math.max(0,Math.sin(t*6)));
    place(x,y,()=>{
      box(-13,-6,26,7,3,ink);box(-11,-5,23,5,2,'#1ea9bb');
      rect(-8,-2,17,1,ice);
      for(const k of [-1,1]){
        const h=-13-k-bob;line(8,-5,10+k*3,h,ink,3);dot(10+k*3,h,3,ink);
        dot(10+k*3,h,2,'#74ebed');rect(10+k*3,h-1,2,3,ink);
      }
      dot(-3,-9,9,ink);dot(-3,-9,8,'#5e459b');dot(-3,-10,6,'#a981e1');
      path([-8,-8,-7,-12,-3,-14,1,-11,0,-7,-4,-7,-4,-10,-2,-10],'#f8c880',2);
      rect(-7,-14,3,1,light);
    },scale);
  }
  return {diver,snail};
})();
