// A shallow sunlit sea, three scrolling silhouettes and hand-drawn foreground props.
const Ocean=(()=>{
  const {set,round,TAU,layer,memo,sprite,place,alpha,rect,box,ell,dot,line,path,poly,grad,halo,rng,glint,bubble}=Pixel;
  const ink='#121940', white='#fffbd5', sin=Math.sin, cos=Math.cos;
  const corals=[
    ['#8d235f','#d13c68','#ff7460','#ffb574'],
    ['#303085','#6b51c2','#a878fc','#edb0fb'],
    ['#144279','#137897','#13c6ae','#98e46a'],
    ['#a73450','#e86235','#ffaf37','#fff38b'],
    ['#441b68','#932e87','#ed55a5','#ff9dc3']
  ];
  function branch(x,y,h,id=0,seed=43,solid=null,scale=1) {
    let r=rng(seed), col=corals[id], bw=Math.max(2,round(h/10));
    const branches=[];
    function arm(a,b,l,v,w,depth) {
      const m=a+v*l*.7,n=b-l*.52,X=a+v*l*.6+(r()-.5)*l*.43,Y=b-l;
      branches.push([a,b,m,n,X,Y,w]);
      if(depth>0)for(const dir of [-1,1])if(depth>1||r()>.15)
        arm(m,n+r(2),l*(.47+r(.34)),dir*(.45+r(.88)),Math.max(1,w-1),depth-1);
    }
    arm(0,0,h*.61,.04,bw,3);
    for(const k of [-1,1])arm(0,-h*.12,h*(.38+r(.15)),k*(.72+r(.94)),bw-1,2);
    place(x,y,()=>{
      for(let pass=0;pass<(solid?1:3);pass++)for(const [a,b,m,n,X,Y,w] of branches){
        const d=pass===0?w+2:pass===1?w:Math.max(1,round(w*.56));
        const color=solid||col[pass];
        path([a,b,m,n,X,Y],color,d);dot(X,Y,d>>1,color);
        if(!solid&&pass===2){line(X,Y,X+(m-X)*.3,Y+(n-Y)*.4,col[3],Math.max(1,d-1));}
      }
    },scale);
  }
  function grass(x,y,h=18,style=0,lean=0,solid=null,seed=38){
    const r=rng(seed), p=style===1?['#245786','#118f97','#35c9a1','#a9ed95']:
      style===2?['#092353','#123665','#1a527d','#206586']:
      ['#095079','#159680','#66ce67','#cdf676'];
    for(let i=-3;i<=3;i++){
      const hh=(1-Math.abs(i)*.155)*h*(.77+r(.32)),spread=i*h*.16;
      let last=x+i*1.4,ly=y;
      for(let j=1;j<=7;j++){
        const f=j/7, xx=x+i*1.4+spread*f+sin(f*6+i)*hh*.09+lean*hh*f*f*.97,yy=y-hh*f*(1-.48*Math.abs(lean));
        const w=Math.max(1,round((1.1-f)*h*.13));
        line(last,ly,xx,yy,solid||p[i%2===0?1:0],w+1);
        if(!solid)line(last-1,ly,xx-1,yy,p[f>.88?3:2],Math.max(1,w>>1));
        last=xx;ly=yy;
      }
    }
  }
  function sponge(x,y,id=1,s=1) {
    const p=corals[id];place(x,y,()=>{
      for(const [a,h,w] of [[-5,15,4],[3,20,4],[9,12,3],[-1,9,4]]){
        box(a-w,-h,w*2,h+2,2,p[0]);rect(a-w+1,-h+1,w+1,h-2,p[1]);rect(a-1,-h+3,2,h-6,p[2]);
        ell(a,-h,w,2,p[3]);ell(a,-h,w-1,1,p[0]);
      }
    },s);
  }
  function star(x,y,s=1,mode=0) {
    place(x,y,()=>{
      const a=[-6,-3,-2,-3,0,-7,2,-3,7,-3,3,0,5,5,0,2,-5,5,-3,0,-6,-3];
      path(a,mode?'#882954':'#98324b',3);poly(a,mode?'#ff76a0':'#ff8031');path(a,mode?'#ffaba0':'#ffbf52');
      rect(-1,-2,2,2,white);rect(2,-2,1,1,white);rect(0,1,1,1,'#c43942');
    },s);
  }
  function rock(x,y,r,id=0){
    const p=[['#201947','#372c69','#51447d','#88629c'],['#102353','#203973','#395597','#557db0'],['#081638','#102656','#103870','#1e5382']][id];
    const a=round(r*.35);
    box(x-r,y-r,2*r,r+a,a,p[0]);box(x-r+1,y-r,2*r-3,r,a,p[1]);box(x-r+2,y-r,r+2,a+3,2,p[2]);
    rect(x-r+a,y-r,r-a,2,p[3]);rect(x+2,y-a,3,2,p[0]);rect(x+4,y-a-2,2,1,p[2]);
  }
  function fish(x,y,t,k=0,s=1,flip=false){
    const p=[['#a73545','#ff7333','#ffc158','#fffbcb'],['#30469c','#5e91ff','#74e6ff','#c0ffff'],['#9b2862','#ec4e75','#fb986d','#fff0ad'],['#227797','#2ea0b5','#42b9ca','#7ddbd8']][k];
    place(x,y,()=>{
      const f=sin(t*7)>.3?1:0;
      poly([-5,0,-10+f,-4,-10+f,5,-5,1],p[1]);rect(-10+f,-3,1,6,p[2]);
      poly([-4,-2,-2,-5,2,-4,3,-1],p[1]);ell(0,0,6,3,p[0]);ell(0,-1,6,2,p[2]);ell(0,0,5,2,p[1]);
      rect(-3,2,7,1,p[3]);rect(-3,-3,5,1,p[3]);rect(-4,-2,2,4,p[3]);rect(0,-2,1,5,p[3]);
      line(-1,1,-3,2+f,p[2],2);rect(2,-2,3,3,white);rect(3,-2,2,2,ink);rect(5,1,1,1,p[0]);
    },s,flip);
  }
  function jelly(x,y,t,s=1) {
    const sn=sin(t*4);
    place(x,y,()=>{
      halo(0,0,23,'#ff7cdf75');
      for(let i=-2;i<=2;i++){
        const a=i*3;
        for(let j=0;j<11+3*(i%2===0);j++){
          rect(a+sin(j*.42+t*4+i)+sn*.5,3+j,2,2,j<7?'#ec60b6':'#de77d6');
        }
      }
      const b=round(sn);
      ell(0,b-1,10,9,'#832d83');box(-11,b,23,5,2,'#a63680');ell(0,b-2,9,7,'#ff70ae');
      ell(-1,b-4,8,4,'#ffa6ce');rect(-5,-7+b,6,2,'#fff4e6');rect(-7,-5+b,2,2,white);
      for(let i=-2;i<=2;i++) {dot(i*4,2+b,2,'#fc79bd');rect(i*4-1,3+b,2,1,'#ffe5ee');}
      for(const i of [-3,3]){rect(i-1,-3+b,2,4,'#481951');rect(i-1,-3+b,1,1,white);}
    },s);
  }
  let sky=null,skyKey='',layers=[];
  function drawSky(w,h,deep) {
    const r=rng(962);rect(0,0,w,h,grad(0,h,deep?
      ['#0984ac','#096899','#194888','#252456','#150e34']:
      ['#36dfdf','#16b6d8','#1085bd','#1754a4','#261f68']));
    halo(w*.43,-20,w*.67,'#83fff49f');
    for(let i=0;i<32;i++){
      let x=r(w+180)-30, w1=2+r(28),x1=x-h*(.14+r(.42));
      poly([x,0,x+w1,0,x1+w1*2,h,x1,h],grad(0,h,['#d5ffff29','#9feffd0c','#aaeefe00']));
    }
    // Caustics under the surface.
    for(let i=0;i<270;i++){
      const x=r(w+70)-40,y=r()**2*38, b=2+r(34);
      rect(x,y,b,1+r(2),i%2?'#b9ffff33':'#007ea936');
      if(i%3===0)rect(x+4,y+2,b*.56,1,'#e0ffff55');
    }
    for(let i=0;i<135;i++)rect(r(w),r(h),r(2)+1,1,'#bcffff66');
  }
  function ridge(id,h){
    const w=900,k=[.5,.33,.17][id],rand=rng(109+id*100);
    const col=['#197ab4','#2059a0','#223c85'][id],lit=['#268fc0','#216cac','#245494'][id];
    rect(0,h-h*k*.7,w,h*k,col);
    for(let i=0;i<25;i++){
      const x=rand(w),b=12+rand(54),y=h-(k*.75+rand(.2))*h;
      box(x-b,y,2*b,h-y+30,round(b*.6),col);box(x-b+1,y,b+6,14,5,lit);
      for(let j=0;j<14;j++){
        const a=x+rand(b*2)-b,l=rand(35)+6;
        if(rand()<.24)grass(a,y+8,l,0,0,col);
        else box(a,y-l,rand(8)+4,l+14,2,col);
      }
      if(i%3===0)branch(x,y+4,20+rand(40),1,i*31,col);
    }
    if(id===1){
      for(const i of [105,540]){
        const y=h*.63;
        path([i-75,h,i-64,y+23,i-42,y,i-20,y-7,i+28,y-7,i+52,y+6,i+69,y+39,i+85,h],col,26);
        for(let j=0;j<8;j++)ell(i-39+j*11,y-13+sin(j)*3,11,7,col);
        branch(i,y-18,46,0,333,col);grass(i-16,y-13,42,0,0,col);
      }
    }
  }
  function sea(w,h,t,cam=0,deep=0) {
    const key=w+'/'+h;
    if(key!==skyKey){
      skyKey=key;sky=layer(w,h,()=>drawSky(w,h,false));
      layers=[0,1,2].map(i=>layer(900,h,()=>ridge(i,h)));
    }
    sprite(sky,0,0);
    for(let i=0;i<3;i++){
      const left=-(cam*[.078,.17,.32][i]+[190,230,130][i])%900;
      alpha([.28,.52,.83][i],()=>{for(let x=left;x<w;x+=900)sprite(layers[i],x,0);});
      if(i===1) {
        // Fish in the middle distance move in schools of different sizes.
        for(let j=0;j<4;j++){
          const x=((t*(j%2?9:-11)+j*237-cam*.28+125000)%840+840)%840-80;
          const y=50+((j*69)%114)+sin(t+j)*5;
          alpha(.46,()=>{for(let k=0;k<7;k++)place(x+(k%3)*12+Math.floor(k/3)*3,y+Math.floor(k/3)*7+sin(k*2+t)*3,()=>{
            ell(0,0,3,1,'#125d92');rect(-5,-1,1,3,'#125d92');rect(-4,0,2,1,'#125d92');
          },1,j%2===0);});
        }
      }
    }
    for(let i=0;i<5;i++) {
      const x=((i*177+(i%2?-1:1)*t*(12+3*i)-cam*.49+8400)%754+754)%754-40;
      const y=48+(i*31)%118+sin(t*1.3+i*4)*7;
      alpha(.8,()=>fish(x,y,t+i,i%4,1,i%2));
    }
    if(deep>0)alpha(deep,()=>rect(0,0,w,h,grad(0,h,['#182b7377','#3a116690','#251141bb'])));
  }
  function motes(w,h,t,cam=0,n=40) {
    for(let i=0;i<n;i++){
      const x=round(((i*137.7+sin(t*.9+i)*6-cam*(.38+i%5*.11))%w+w)%w);
      const y=round(h-((i*53.5+t*(4+i%8*1.7))%(h+16)));
      if(i%4===0)alpha(.62,()=>bubble(x,y,1+i%3));
      else rect(x,y,i%2+1,1,'#aaffff84');
    }
  }
  // Warm sandstone edge above cool, faceted basalt.
  function bank(x,y,w,seed=1,id=0,depth=135){
    const r=rng(seed+853);
    const p=id===1?['#0e123e','#201747','#38205f','#563184','#8751a3']:
      ['#0a1840','#142359','#233575','#325493','#4f7fa5'];
    rect(x,y,w,depth,p[0]);
    let ix=0;
    while(ix<w){
      const b=Math.min(w-ix,12+Math.floor(r(33))),h=14+r(70),X=x+ix;
      box(X,y+4,b,h,Math.min(5,b>>2),p[1]);
      poly([X,y+7,X+b-2,y+7,X+b-2,y+h*.62,X+b*.36,y+h*.86,X,y+h*.54],p[2]);
      poly([X,y+5,X+b-3,y+5,X+b*.63,y+h*.53,X+3,y+h*.7],p[3]);
      if(b>10){rect(X+2,y+12,2,r(16)+2,p[4]);rect(X+b*.49,y+h*.61,2,3,p[1]);}
      ix+=b;
    }
    for(let i=0;i<w*.18;i++){
      const b=1+r(3);const X=x+r(w-2*b),Y=y+11+r(71);
      box(X,Y,b*1.8,b+1,1,p[i%3]);
    }
    rect(x,y,w,12,'#502949');
    for(let i=0;i<w-6;i+=5){
      const d=r(8);box(x+i,y+6,7,5+d,2,'#77364c');rect(x+i+1,y+5,5,d+4,'#d66945');
    }
    rect(x,y,w,8,'#ea8644');rect(x,y,w,5,'#ffc65d');rect(x,y,w,2,'#fff2ac');
    for(let i=0;i<w*.45;i++){
      const X=x+r(w-4),Y=y+2+r(8);rect(X,Y,1+r(3),1,i%4===0?'#aa5240':i%2?'#ffb853':'#fff097');
    }
    for(let i=3;i<w-6;i+=12+round(r(27)))rect(x+i,y-1,r(5)+1,1,'#fff5c9');
    for(let i=1;i<w-2;i+=round(16+r(61))){
      const a=round(r(4)+1);
      for(let j=0;j<a;j++){
        const b=round(r(15)+6);rect(x+i+j*3,y+7,2,b,'#136269');rect(x+i+j*3,y+6,1,b,'#5cb46f');
      }
    }
  }
  function weed(x,y,seed,id=0,s=1) {
    place(x,y,()=>{
      const r=rng(seed);
      grass(-15,1,22+r(24),1,-.18,null,seed);
      branch(2,-2,r(26)+24,id,seed);
      rock(-11,1,7,1);rock(11,1,9,0);sponge(16,0,(id+1)%5);
      grass(0,0,11,0,.28);if(seed%2)star(-9,-3,1,1);
    },s);
  }
  function bell(x,y,t,s=1,tilt=0){
    place(x,y,()=>{
      if(tilt)Pixel.ctx.rotate(tilt);
      dot(0,-13,5,'#5b2545');dot(0,-13,4,'#ec7c16');dot(-1,-14,3,'#ffdc3a');dot(0,-13,2,'#864330');
      rect(-2,-17,3,1,white);
      dot(0,7,4,'#60213b');dot(0,7,3,'#f78913');dot(-1,7,2,'#ffce28');
      const a=[-4,-11,4,-11,8,-8,9,-3,10,1,13,4,13,7,6,8,-7,8,-13,7,-13,4,-10,1,-9,-5,-7,-9,-4,-11];
      path(a,'#602238',3);poly(a,'#bd4f10');
      poly([-4,-11,4,-11,7,-8,8,-3,9,1,12,5,-12,5,-9,1,-8,-6],'#f68d0c');
      poly([-4,-11,3,-11,5,-8,6,-3,6,2,-9,2,-8,-5],'#ffcb18');
      poly([-4,-11,1,-11,-2,-7,-3,0,-8,1,-7,-6],'#ffe957');
      path([-7,-4,-6,-7,-4,-9,-2,-9],white,2);rect(-7,-3,2,2,white);
      rect(-12,4,25,3,'#ffdb29');rect(-10,3,21,1,'#ffaf20');rect(-11,4,9,1,white);
      rect(-12,6,25,1,'#ff9921');rect(5,4,3,1,'#fff97f');
      rect(-10,2,21,1,'#a24a1e');rect(-8,1,16,1,'#ffef66');
      if(!tilt)glint(4,-7,round(1+sin(t*3)),white);
    },s);
  }
  function pearl(x,y,t,s=1){
    place(x,y,()=>{
      halo(0,0,18,'#30ffff9f');dot(0,0,7,'#112057');dot(0,0,6,'#cbffff');dot(0,0,5,'#5241c8');
      dot(0,-1,4,'#2295ff');dot(-1,-2,3,'#42e7ff');rect(-3,-4,3,2,white);rect(1,3,2,1,'#f4adff');
      glint(5,round(-4+sin(t*3)),2);
    },s);
  }
  return {branch,grass,sponge,star,rock,fish,jelly,sea,motes,bank,weed,bell,pearl};
})();
