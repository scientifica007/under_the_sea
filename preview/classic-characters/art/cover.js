const Cover=(()=>{
  const {layer,sprite,place,alpha,rect,box,ell,dot,line,path,poly,grad,halo,rng,glint,bubble,round}=Pixel;
  const {branch,grass,sponge,star,rock,fish,jelly,sea,motes,bank,weed,bell,pearl}=Ocean;
  let front,reefs,key='';
  function paint(w,h,t){
    const narrow=w/h<1.25, tiny=w/h<.9;
    const s=tiny?1:narrow?1.5:w>445?2.5:2;
    const L=round(w*(tiny?.195:narrow?.165:.175)),R=w-L;
    const y=round(h*(narrow?.86:.784)), b=y-round(narrow?h*.02:h*.045);
    const bs=tiny?1.5:narrow?1.8:2.25;
    if(key!==w+'x'+h){
      key=w+'x'+h;
      reefs=layer(w,h,()=>{
        const r=rng(12457);
        for(const dir of [1,-1]){
          place(dir===1?0:w,0,()=>{
            const k=dir===1?L:R===0?0:w-R,Y=dir===1?y:b;
            // Side walls frame the sky and leave the light shaft open.
            const m=round(k*.41);
            poly([0,7,m,30,m+7,60,m-6,86,m*.66,123,m+10,156,m+15,h,0,h],'#174581');
            for(let i=0;i<9;i++){
              let x=m*r(.8),z=r(123)+62;
              branch(x,z,r(38)+22,1,25+i*93,'#174581');
            }
            for(let i=0;i<8;i++)grass(r(m),Y+12,30+r(85),1,.06,'#123569');
            for(let i=0;i<6;i++)rock(round(r(m)),Y,round(16+r(38)),2);
            grass(k*.66,Y+3,39,1,-.4);
            grass(k*.48,Y+7,narrow?43:92,0,.02,null,dir+24);
            branch(k*.18,Y,narrow?44:75,dir===1?0:4,dir===1?213:543,null,narrow?1:1.3);
            grass(k*.17,Y-1,narrow?30:60,1,.26);
            sponge(k*.31,Y,1,narrow?1:2);
            rock(k*.3,Y+3,12,1);
            const edge=round(k*(narrow?1.49:1.52));
            bank(-5,Y,edge+4,dir+79,1,h-Y);
            for(let i=0;i<7;i++)rock(r(edge*.66),Y+35+r(h-Y-31),9+r(12));
            grass(edge-15,Y+1,narrow?8:15,0,-.14);star(edge-12,Y+7,1,dir===1?1:0);
            if(!narrow) {
              sponge(k*.53,Y,dir===1?0:3);
              star(k*.58,Y+4,1,dir===1?0:1);
            }
          },1,dir<0);
        }
        // Bell pedestal
        if(!tiny){
          box(R-17,b-13,35,14,3,'#18204e');rect(R-14,b-13,29,12,'#3d4d93');
          for(let i=-2;i<=2;i++){rect(R+i*5-1,b-10,3,10,'#19285b');rect(R+i*5-1,b-9,1,9,'#6b86bc');}
          box(R-21,b-16,43,8,2,'#192052');rect(R-19,b-15,39,4,'#b77162');rect(R-18,b-16,37,2,'#ffe798');
          grass(R+15,b-3,20);sponge(R+23,b-3,4);star(R+12,b-5);
        }
      });
      front=layer(w,h,()=>{
        const r=rng(131);
        for(let i=0;i<w;i+=3+round(r(15))) {
          const edge=Math.abs(i-w*.5)/(w*.5);
          const height=(.15+edge**2*1.4)*(8+r(26));
          grass(i,h+5,height+6,2,r(.4)-.2,'#081333',i+3);
          rock(i,h+6,round(height*.57+5),2);
        }
        if(!narrow){
          for(const dir of [1,-1]){
            place(dir===1?0:w,h,()=>{
              branch(26,0,48,dir===1?4:0,322+dir);sponge(35,-4,dir===1?1:3,1.6);
              grass(6,2,73,2,-.1);branch(L+6,8,40,dir===1?1:4,34+dir,'#0d1740');
              rock(58,-2,15,2);star(53,-12,1,dir===1?1:0);
              grass(L-17,1,35,1,-.32);
              grass(L+47,8,24,2,.18,'#09163b');
            },1,dir<0);
          }
        }
      });
    }
    sea(w,h,t,0);motes(w,h,t,0,66);
    halo(w*.5,h*.4,w*.48,'#0e4f9366');
    if(!narrow){
      jelly(w*.89+Math.sin(t*.53)*7,h*.244+Math.sin(t*1.68)*9,t,1.16);
      jelly(w*.93+Math.sin(t*.63)*6,h*.32+Math.sin(t*1.58)*7,t+2,.72);
      fish(L+Math.sin(t*.67)*12,h*.26+Math.sin(t)*5,t,0,1.85);
      fish(L-23+Math.sin(t*.67)*11,h*.303+Math.sin(t+.47)*4,t+.3,0,1.1);
      fish(R-12+Math.sin(t*.43)*10,h*.35+Math.sin(t*1.6)*3,t,1,1.25,true);
    }else{
      fish(w*.25,h*.1+Math.sin(t)*6,t,0,1.3);
      jelly(w*.84,h*.18+Math.sin(t*2)*4,t,1.08);
    }
    sprite(reefs,0,0);
    const by=b-(tiny?21:narrow?39:54)+Math.sin(t*2.23)*3;
    halo(R,by,65,'#fff190ab');ell(R,b-(tiny?0:16),17,2,'#5e3d5f');
    bell(R,by,t,bs);
    for(let i=0;i<10;i++){
      const a=i*2.4,r=bs*(16+4*Math.sin(t+2*i));
      glint(R+Math.cos(a)*r,by+Math.sin(a)*r-5,round(Math.max(0,Math.sin(t*3+i*4))*3.6),'#fffaa0');
    }
    ell(L,y-1,10*s,1.4*s,'#682846ac');
    Crew.diver('pilot',L,y-1,t,(t%8>6.3?'wave':'idle'),1,s);
    for(let i=0;i<19;i++){
      const left=i%2===1, j=(19*i+t*(7+i%7))%151;
      const X=(left?L-s*11:R+bs*12)+(left?-1:1)*(Math.sin(t+i*3)*6+j*.14);
      alpha(Math.min(1,(151-j)/40),()=>bubble(X,(left?y-19*s:b-25)-j,1+i%5));
    }
    sprite(front,0,0);
  }
  return {paint};
})();
