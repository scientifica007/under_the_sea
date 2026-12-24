// Original scenery at 512 × 288. Cast poses are delegated to the approved sheet.
const VoyageArt=(()=>{
const {place,rect,ell,box,dot,grad,halo,poly,path,line,glint,bubble,memo,sprite,rng,alpha,round,TAU}=Pixel;
const {sin,cos}=Math,ink='#101431',wine='#4a2443',gold='#ffb64a',sun='#fff1a3',foam='#b1fff0',mint='#46f5b5',red='#ff5066',sky='#51d5fa',violet='#b280fc';
const cast=SliceCast.draw;
function icon(x,y,i,s=1){
  place(x,y,()=>{
    if(i===0){poly([0,-8,2,-3,8,-3,4,1,6,7,0,4,-6,7,-4,1,-8,-3,-2,-3],gold);path([-7,-3,-2,-3,0,-7,2,-3,7,-3],sun);rect(-1,-2,3,3,sun);}
    else if(i===1){for(let j of [-2,3])path([-7,j,-4,j-3,-1,j,2,j+1,6,j-2],j===3?sky:foam,3);}
    else {ell(0,0,7,6,'#f464a4');ell(0,-1,6,5,'#fc91bd');for(let j=-2;j<=2;j++)line(j*3,-4+Math.abs(j),j,5,'#ffe2c1');rect(-4,5,9,2,'#ff7098');}
  },s);
}
function packageAt(x,y,id,s=1,air=false){
  place(x,y,()=>{
    if(air){halo(0,0,32,'#58dcff66');bubble(0,0,21);}
    box(-15,-12,31,25,3,ink);rect(-13,-10,27,21,'#bd5e39');rect(-12,-9,24,16,'#ec9551');
    rect(-12,-9,24,3,sun);rect(-3,-10,7,21,gold);rect(-13,-2,27,4,'#fbdd8a');
    box(-9,-9,19,18,3,ink);icon(0,0,id);
  },s);
}
function snailMail(x,y,s=1,cut=false){
  place(x,y,()=>{
    box(-14,-10,29,21,2,ink);rect(-12,-8,25,17,'#ffe2a3');
    path([-12,-8,0,1,12,-8],'#b97955',2);rect(-8,3,13,1,'#88544d');rect(-8,5,8,1,'#88544d');
    rect(6,-7,5,5,red);if(cut)line(-11,7,10,-6,red,2);
  },s);
}
function arrow(x,y,dir,t,col=gold){
  place(x+sin(t*3)*2,y,()=>{
    box(-13,-10,27,21,3,ink);path([-7,0,6,0],col,3);path([2,-5,7,0,2,5],col,3);
  },1,dir<0);
}
function bolt(x,y){rect(x-2,y-2,5,5,ink);rect(x-1,y-1,3,3,'#cb8d56');rect(x-1,y-1,2,1,sun)}
function tube(a,col='#ae6151',width=10){
  path(a,ink,width+4);path(a,col,width);path(a,'#f6ba79',Math.max(1,width/3));
}
function van(x,y,t,s=1,stopped=false){
  place(x,y,()=>{
    for(let i=0;i<5;i++)bubble(-62-i*6,-32+sin(3*t+i)*5,1+i%3);
    // Anglerfish ferry, the whole roof is a rideable platform.
    ell(0,45,43,11,ink);
    poly([-48,18,-63,8,-59,25,-66,42,-42,39],ink);
    poly([-48,22,-60,14,-55,27,-61,37,-44,35],'#ec5679');
    box(-55,0,111,50,12,ink);box(-53,2,107,46,11,'#924066');box(-50,2,101,40,10,'#e45166');
    rect(-47,8,92,8,'#fc8e58');box(-49,13,99,22,6,ink);
    for(let j=0;j<5;j++){const q=-46+j*19;box(q,15,17,17,3,'#236491');rect(q+1,16,14,3,sky);line(q+2,23,q+5,20,foam);dot(q+9,27,4,j%2?gold:violet);dot(q+11,26,1,ink);}
    rect(-43,37,88,3,gold);rect(-47,41,93,2,'#a52863');
    for(const k of [-32,31]){ell(k,48,12,6,ink);ell(k,48,8,3,sky);ell(k,49,5,1,foam);}
    path([46,13,53,-1,66,-12,78,-8,78,-1],ink,4);path([46,13,53,-1,66,-12,78,-8,78,-1],gold,2);
    const c=stopped?mint:gold;halo(78,1,23,c+'a1');dot(78,2,6,ink);dot(78,2,5,c);dot(76,0,2,sun);
    dot(49,24,9,ink);dot(49,24,7,foam);dot(52,24,4,ink);dot(53,22,1,'#ffffff');
    box(-55,-2,111,7,2,ink);rect(-53,-1,107,3,c);rect(-50,-1,101,1,'#f8fff5');
  },s);
}
function lanternFish(x,y,t,s=1){
  place(x,y,()=>{
    const f=sin(6*t)*4;
    halo(0,0,60,'#36e3fb55');poly([21,4,42,-11+f,39,5,43,18+f,21,10],'#2a214c');
    poly([20,6,39,-7+f,36,6,39,14+f,21,9],sky);
    ell(0,5,30,12,ink);ell(0,4,28,10,'#5961bc');ell(-5,1,20,6,'#409dc9');ell(-5,10,16,4,foam);
    ell(5,7,9,3,sky);dot(-18,4,5,ink);dot(-18,3,3,sun);dot(-19,4,1,ink);
    line(-17,-3,-23,-15,sky,2);dot(-24,-16,4,mint);glint(-24,-17,2,sun);
    for(let i=0;i<3;i++)rect(4+i*6,-1,3,2,foam);
  },s);
}
function cityTile(k,near){
  return memo('abyss-'+k+near,256,250,()=>{
    const r=rng(2701+k*33+near),d=near?'#181b4f':'#202556',m=near?'#30307a':'#323875';
    let x=5;
    while(x<244){
      let w=26+round(r(35)),h=round(56+r(near?116:162)),y=250-h;
      box(x,y,w,h+6,9,d);rect(x+3,y+9,w-6,h-4,m);
      ell(x+w/2,y+3,w/2,10,d);rect(x+4,y+5,w-8,2,near?'#3261a2':'#385282');
      if(near){line(x+14,y-6,x+18,y-24,d,3);dot(x+18,y-24,2,sky);}
      for(let j=15;j<h-4;j+=13)for(let i=7;i<w-7;i+=9)if(r()<.65)
        box(x+i,y+j,4,6,1,near?(r()<.6?'#49a8db':'#bf6fbb'):'#44609e');
      x+=w+4;
    }
  });
}
function skyCity(w,cam,t){
  rect(0,0,w,288,grad(0,288,['#060e2d','#253479','#4d3595','#11173e']));
  halo(255,0,243,'#2763ae6b');
  for(let j=0;j<2;j++){
    const u=cam*(j?.39:.16);
    for(let i=Math.floor(u/256);i<=(u+w)/256;i++)sprite(cityTile(i%5,j),i*256-u,j?23:-25);
    if(!j)rect(0,0,w,288,'#51378e38');
  }
  for(let j=0;j<5;j++){
    const x=(j*142+1040-t*(10+j)-cam*.13)%680;
    alpha(.66,()=>lanternFish((x+680)%680-80,37+j%3*28+sin(t+j)*6,t+j,.45+j%2*.14));
  }
  for(let i=0;i<10;i++){
    const x=i*67-(cam*.59%67),y=62+sin(i*72)*30;
    rect(x,0,1,y,'#11193f');dot(x,y,4,'#121637');dot(x,y,2,i%2?mint:'#fb9ff7');
    halo(x,y,12,(i%2?mint:'#f888ff')+'66');
  }
}
function pier(x,y,w,kind){
  sprite(memo('pier'+w+kind,w,72,()=>{
    const color=kind===0?'#34417b':kind===1?'#8f4741':'#312450';
    rect(0,0,w,72,ink);
    for(let i=0;i<w;i+=36){
      const b=Math.min(w-i,35);
      if(b<3)continue;
      box(i,3,b,55,3,color);box(i+3,16,b-6,32,3,ink);
      for(let j=0;j<5;j++)rect(i+6,21+5*j,b-11,2,kind===1?'#b65f46':'#234b6c');
      if(b>15)bolt(i+8,10);
    }
    rect(0,0,w,4,kind===0?sky:gold);rect(0,0,w,1,sun);rect(0,56,w,16,'#0b112d');
  }),x,y);
}
function stairs(scene){
  for(const [x,b,y] of Delivery.ledges[scene]){
    const w=b-x;
    if(scene==='bottom'){
      box(x+4,y+1,w-8,218-y,7,ink);box(x+9,y+9,w-18,211-y,6,'#35467a');
      for(let i=x+23;i<b-11;i+=21)for(let j=y+24;j<211;j+=23){
        dot(i,j,8,ink);dot(i,j,6,'#2562a1');dot(i,j,4,j%3?sky:'#fa93e4');line(i-2,j-3,i,j-3,sun);
      }
    }else{
      for(let i of [x+6,b-9]){rect(i,y,5,218-y,ink);rect(i+1,y,2,218-y,'#8f5247');}
    }
    box(x-3,y,w+6,13,3,ink);rect(x,y,w,4,scene==='bottom'?mint:gold);rect(x,y,w,1,sun);
    for(let i=7;i<w-4;i+=12)rect(x+i,y+6,6,3,scene==='bottom'?'#4b72b2':'#b16440');
  }
}
function arch(x,t,dir,c=sky,mail=false){
  place(x,218,()=>{
    box(-37,-99,75,99,24,ink);box(-34,-96,69,96,23,'#39446b');box(-30,-91,61,91,20,c);
    box(-27,-88,55,88,18,ink);box(-24,-85,49,85,17,'#253661');
    for(let j=0;j<6;j++)rect(-22,-62+j*9,45,2,'#3b5089');
    if(mail)snailMail(0,-72,.91);else dot(0,-73,7,c);
    for(let j=0;j<4;j++)dot(31,-12-14*j,2,sin(t*4+j)>0?c:ink);
    arrow(0,-38,dir,t,c);
  });
}
// Provisional remote portraits; the six approved cast assets stay untouched.
function remotePortrait(id,x,y,s=1,t=0){
  place(x,y,()=>{
    if(id==='plankton'){
      const green='#6ac37b',shade='#267c66',light='#b0e68d';
      path([-6,-11,-10,-19,-13,-24],ink,4);path([-6,-11,-10,-19,-13,-24],green,2);
      path([6,-11,10,-19,13,-23],ink,4);path([6,-11,10,-19,13,-23],green,2);
      dot(-13,-24,2,ink);dot(13,-23,2,ink);
      path([-7,8,-13,15,-17,12],ink,4);path([-7,8,-13,15,-17,12],green,2);
      path([7,8,13,12,17,7],ink,4);path([7,8,13,12,17,7],green,2);
      path([-4,18,-7,23,-12,23],ink,4);path([-4,18,-7,23,-12,23],green,2);
      path([4,18,7,23,12,23],ink,4);path([4,18,7,23,12,23],green,2);
      box(-11,-15,23,36,10,ink);box(-9,-13,19,32,8,shade);
      box(-8,-13,15,29,7,green);rect(-6,-10,3,18,light);
      ell(0,-3,9,9,ink);ell(0,-3,7,7,'#fff3b0');dot(1,-3,4,'#d95259');dot(2,-3,2,ink);dot(0,-5,1,'#ffffff');
      line(-8,-10,7,-7,ink,3);box(-5,8,11,5,2,ink);rect(-3,9,7,1,'#fff1b7');dot(5,15,1,shade);
    }else if(id==='karen'){
      box(-21,-20,43,32,5,ink);box(-19,-18,39,28,4,'#849aa8');
      rect(-16,-16,31,2,'#c9d8d1');box(-17,-15,35,22,3,'#32445f');
      box(-15,-13,31,18,3,'#0c3248');rect(-13,-11,27,1,'#427f8a');
      const blink=sin(t*1.7)>.98;
      rect(-9,-6,5,blink?1:5,foam);rect(5,-6,5,blink?1:5,foam);
      path([-5,1,-2,3,3,3,6,1],mint,2);dot(17,4,2,mint);
      box(-5,11,11,9,2,ink);rect(-3,12,7,6,'#899faf');
      box(-16,18,33,5,2,ink);rect(-13,18,27,3,'#718d9f');
      dot(-11,23,4,ink);dot(11,23,4,ink);dot(-11,23,2,sky);dot(11,23,2,sky);
    }
  },s);
}
function radio(x,y,t,signal=0,s=1,speaker=''){
  // Story cards retain waveforms; live terminals show their operator.
  place(x,y,()=>{
    const c=signal?gold:mint;
    path([-10,-39,-19,-51,-14,-57],ink,4);dot(-14,-57,4,ink);dot(-14,-57,2,c);
    box(-28,-45,56,43,6,ink);box(-25,-42,50,36,5,signal?'#8d4051':'#397c9a');
    box(-21,-39,42,24,4,ink);halo(0,-26,27,c+'38');
    if(speaker){remotePortrait(speaker,0,-27,.43,t);}else for(let j=0;j<11;j++){const h=1+Math.abs(sin(t*6+j*.54))*6;rect(-16+3*j,-27-h,2,2*h,c);}
    for(let j=0;j<3;j++)dot(-14+6*j,-10,1,gold);
    dot(16,-10,3,ink);dot(16,-10,2,c);rect(-30,-4,60,4,ink);
  },s);
}
function abyss(g,w){
  const t=g.t,a=g.a,q=g.bus;
  skyCity(w,g.cam,t);
  place(-g.cam,0,()=>{
    for(let i=0;i<16;i++){
      const x=56+i*139;if(Math.abs(x-g.cam-256)>344||x>1200&&x<1725)continue;
      sprite(memo('glow'+i%3,154,132,()=>{
        for(let j=0;j<5;j++){
          const X=22+j*23,Y=67+round(sin(j*52+i)*22),c=[sky,violet,mint][(j+i)%3];
          path([X,132,X+5,111,X-4,Y+16,X,Y],ink,4);path([X,132,X+4,111,X-3,Y+16,X,Y],'#267396',2);
          halo(X,Y,18,c+'72');ell(X,Y,11,6,ink);ell(X,Y,9,5,c);ell(X,Y+3,8,2,'#4e71c3');line(X-4,Y-2,X,Y-3,foam);
        }
      }),x-77,86);
    }
    for(const [x,b,y] of groundsFor('bottom'))pier(x,y,b-x,0);
    arch(94,t,-1);arch(2070,t,1,a.scan?mint:gold,true);stairs('bottom');
    if(!a.ticket){halo(850,65,40,'#ffb34a7f');snailMail(850,65+sin(t*3)*3,1.14,true);glint(865,52,3,sun);}
    for(let i=0;i<9;i++)bubble(990+sin(t+i)*14,208-(i*18+t*16)%128,1+i%3);
    lanternFish(990,g.lift?g.p.y+4:202+sin(t*3)*3,t);
    if(!a.lamp)glint(974,179,3+sin(t*4),sun);
    for(const [x,dir] of [[1164,1],[1770,-1]]){
      rect(x-4,117,9,101,ink);rect(x-2,120,3,97,'#5d7995');
      const ready=q.stop===(dir===1?'left':'right');
      arrow(x,125,dir,t,ready?mint:gold);halo(x,98,16,(ready?mint:gold)+'99');dot(x,98,6,ink);dot(x,98,4,ready?mint:gold);
    }
    van(q.x,q.y,t,1,!!q.stop);
    if(!a.ticket)cast('sound',320,218,t,'idle',1);
    else if(!a.scan)cast('sound',q.x-33,q.y,t,'sit',1,.9);
    rect(1889,150,22,68,ink);radio(1900,173,t,0,1.15,g.speech[0]?.[0]==='بلانكتون'?'plankton':'karen');
    if(a.scan)cast('sound',1974,218,t,'wave',-1);
    if(a.ticket&&!a.scan)snailMail(1912,88,1,true);
  });
}
function groundsFor(s){return Delivery.grounds[s]}
function shipTile(k,emergency){
  return memo('shipTile'+k+emergency,320,288,()=>{
    const c=emergency?['#211c41','#392a59','#583660','#64416a']:['#482338','#854236','#9f5142','#c97847'];
    rect(0,0,320,288,grad(0,260,emergency?['#171743','#51356d','#321d4b']:['#402137','#ad6140','#492641']));
    for(let y=0;y<218;y+=15){rect(0,y,320,2,c[0]);rect(0,y+2,320,1,c[2]);}
    for(const x of [9,301]){
      rect(x,0,15,218,ink);rect(x+2,0,10,218,c[1]);rect(x+2,0,3,218,c[3]);
      for(let j=10;j<218;j+=45)bolt(x+7,j);
    }
    tube([-6,21,71,21,92,42,251,42,275,21,326,21],c[1],8);
    if(!emergency){
      const x=160,y=106;
      dot(x,y,63,ink);dot(x,y,60,'#b25b3b');dot(x,y,57,gold);dot(x,y,54,ink);
      dot(x,y,50,grad(55,105,['#2bcdca','#166697','#0a2456']));
      for(let i=0;i<16;i++)bolt(x+57*cos(TAU*i/16),y+57*sin(TAU*i/16));
      Ocean.branch(x-18,y+40,26,1,18,'#123564');
      Ocean.grass(x+10,y+42,31,1,0,'#184070');
      path([x-43,y-9,x-36,y-26,x-20,y-39],'#9effeb',2);
      for(const v of [55,254]){Buildings.lamp(v,0,55);box(v-21,129,45,83,3,ink);Buildings.boards(v-19,132,41,72,14);for(let j=0;j<5;j++){rect(v-8,136+j*14,16,5,ink);rect(v-6,137+j*14,12,3,sun);}}
    }else{
      for(let x=45;x<=290;x+=60){
        box(x-15,65,42,132,8,ink);box(x-11,70,34,123,4,'#142e50');
        for(let y=78;y<188;y+=9)rect(x-6,y,26,4,'#255474');
      }
      rect(0,146,320,10,ink);rect(0,147,320,3,'#7e5a94');
    }
    rect(0,204,320,14,ink);rect(0,207,320,2,c[3]);
  });
}
function interior(w,cam,t,emergency){
  place(-cam,0,()=>{
    for(let i=Math.floor(cam/320);i<(cam+w)/320;i++){
      const X=i*320;sprite(shipTile(i%3,emergency),X,0);
      if(!emergency){
        const x=X+160;
        Ocean.fish(x+sin(t+i)*30,97+sin(t*2)*9,t,i%3,1.25,cos(t+i)<0);
        for(let j=0;j<5;j++)bubble(x+cos(j+t)*22,139-(j*13+12*t)%65,1+j%3);
      }
      pier(X,218,320,emergency?2:1);
    }
  });
}
function desk(x,wheel,id,t,done,selected=false,s=1){
  place(x,218,()=>{
    const c=done?mint:selected?gold:'#75b6d1';
    tube([0,-90,0,-120,19,-134,19,-165],'#9d5741',11);
    box(-47,-89,95,89,10,ink);box(-44,-86,89,82,8,'#425471');
    rect(-43,-15,87,10,'#293856');box(-42,-75,84,47,4,'#17213c');
    rect(-44,-86,89,5,c);for(const X of [-38,38])bolt(X,-10);
    for(let i=0;i<12;i++){
      const z=i*TAU/12;box(-17+20*cos(z)-3,-48+20*sin(z)-3,7,7,1,'#c77134');
    }
    dot(-17,-48,20,gold);dot(-17,-48,16,'#984642');dot(-17,-48,14,ink);
    icon(-17,-48,wheel,1.4);icon(21,-48,id,1.2);
    rect(6,-73,2,43,c);rect(-34,-23,70,4,ink);rect(-30,-22,done?64:20,2,c);
    if(selected||done){halo(1,-95,33,c+'77');glint(0,-94,3+sin(t*4),c);}
    if(done)path([11,-64,16,-60,26,-69],mint,3);
  },s);
}
function station(g,w){
  const a=g.a,t=g.t;interior(w,g.cam,t,false);
  place(-g.cam,0,()=>{
    arch(84,t,-1,gold,true);arch(1740,t,1,a.unlock?mint:gold,true);
    cast('scout',252,218,t,a.lesson?'wave':'idle',1,1.09);
    stairs('station');
    for(let i of [0,1]){
      const x=i?1140:520,y=i?114:195;
      if(!(a.sorted&(1<<i))&&a.cargo!==i){
        halo(x,y,40,'#ffe39075');packageAt(x,y+2*sin(t*2),i,1.14,true);glint(x+19,y-19,3,sun);
      }
      desk(i?1360:790,a.wheel,i,t,a.sorted&(1<<i),a.cargo===i);
    }
    if(!a.journal){snailMail(1140,194);glint(1150,176,3,sun);}
    box(1502,103,108,111,5,ink);box(1506,108,100,99,4,'#875349');rect(1511,113,90,90,'#e4b777');
    path([1520,134,1541,145,1565,133,1588,146,1589,183,1550,165,1533,181],'#b86a4e',3);
    for(let i=0;i<2;i++)dot(1522+63*i,134+10*i,4,(a.sorted&(1<<i))?mint:ink);
    radio(1555,217,t,1,.93,g.speech[0]?.[0]==='كارين'?'karen':'plankton');
    if(a.unlock&&!a.rescue){bubble(1556,141,19);cast('pet',1556,151,t,'idle',1,.82);}
    else if(a.rescue){dot(1556,141,15,mint);path([1548,141,1554,148,1565,134],ink,3);}
  });
}
function arm(x,y,c,open,warning,t,s=1){
  place(x,0,()=>{
    const yy=y-31;
    for(let q of [-12,5]){
      rect(q-2,0,12,yy,ink);rect(q,0,8,yy,'#6683a3');rect(q+1,0,3,yy,'#b5d7d4');
    }
    box(-34,-8,69,48,6,ink);box(-30,-7,61,43,5,'#664570');
    for(let i=0;i<4;i++)rect(-26,4+i*7,53,3,'#372c51');
    box(-24,yy,49,31,5,ink);rect(-21,yy+3,43,21,'#a44855');
    for(let i=-21;i<16;i+=10)poly([i,yy+20,i+5,yy+11,i+10,yy+11,i+5,yy+20],gold);
    rect(-21,yy+25,43,3,c);
    dot(0,yy,16,ink);dot(0,yy,13,c);halo(0,yy,25,c+'66');
    if(!open){line(-5,yy-5,5,yy+5,ink,3);line(5,yy-5,-5,yy+5,ink,3);}
    else if(warning){rect(-2,yy-9,4,10,ink);dot(0,yy+6,2,ink);}
    else path([-6,yy,-1,yy+5,7,yy-5],ink,3);
    if(warning||!open)alpha(.15+.09*sin(t*9),()=>rect(-23,y,46,Math.max(0,218-y),c));
  },s);
}
function sub(x,y,t,s=1){
  place(x,y+sin(t*2)*2,()=>{
    for(let j=0;j<5;j++)bubble(-63-j*3,-14-(t*21+j*11)%45,2+j%3);
    tube([-13,-42,-13,-61,4,-61],'#d27548',6);
    box(-29,-55,55,24,7,ink);box(-26,-52,49,18,6,'#c46e42');
    rect(-20,-48,36,4,gold);dot(5,-61,6,ink);dot(5,-61,4,sky);
    poly([-36,-25,-65,-40,-60,-20,-66,-6,-32,-16],ink);
    poly([-41,-25,-62,-35,-57,-20,-62,-11,-36,-17],'#e65956');
    box(-52,-44,108,44,21,ink);box(-49,-41,102,38,18,'#cf6746');
    box(-48,-40,101,29,14,gold);rect(-34,-38,66,3,sun);
    for(let j=-1;j<=1;j++){
      const a=j*29;dot(a,-24,12,ink);dot(a,-24,10,'#846066');dot(a,-24,8,'#086495');
      dot(a,-26,6,sky);line(a-4,-25,a,-30,sun,2);
    }
    rect(-31,-6,64,3,ink);glint(47,-28,3,sun);
  },s);
}
function outlet(x,y,i,done,t,s=1){
  place(x,y,()=>{
    const c=done?mint:[gold,sky,'#ff8bc6'][i];
    tube([0,-164,0,-121,i===1?0:15,-104,i===1?0:15,-78,0,-63,0,-26],done?'#348f8e':'#81508e',25);
    for(let j=0;j<4;j++)rect(-5,-125+(j*26-22*t%26),10,4,c);
    box(-33,-58,66,57,7,ink);box(-30,-55,60,51,5,'#826286');
    box(-24,-34,48,23,5,ink);rect(-19,-32,38,3,c);
    dot(0,-64,28,ink);dot(0,-64,24,c);dot(0,-64,21,ink);icon(0,-64,i,2);
    if(done){halo(21,-46,23,'#49ffb788');dot(21,-46,10,mint);path([16,-46,20,-42,26,-51],ink,3);}
    else glint(-26,-59,3,c);
  },s);
}
function hall(g,w){
  const t=g.t,a=g.a;
  interior(w,g.cam,t,true);
  place(-g.cam,0,()=>{
    arch(100,t,-1,gold,true);
    for(const x of [245,2010]){
      const active=x<300?!a.off:a.rescue&&!a.won,off=active?round(t*42)%32:0;
      rect(x,218,640,22,ink);
      for(let j=0;j<20;j++){
        const X=x+16+32*j;dot(X,230,8,'#695887');dot(X,230,5,ink);
        dot(X+3*sin(off*.2),230+3*cos(off*.2),1,sky);
        rect(X-14,218,29,4,active?gold:mint);
        if(active)path([X+5-off,214,X-off,211,X+5-off,208],sun,2);
      }
    }
    for(let i=0;i<4;i++){
      const d=g.piston(i),silent=(i<2&&a.off)||(i>1&&(!a.rescue||g.won)),warn=d.warn&&!silent;
      arm(d.x,d.up?(warn?119:89):218,!d.up?red:warn?gold:mint,d.up,warn,t);
      if(!silent){
        rect(d.x-26,245,52,7,ink);rect(d.x-25,246,50*Math.min(1,d.remain/(d.up?(d.slow?3.97:2.57):1.13)),5,d.up?mint:red);
      }
    }
    box(922,169,50,50,5,ink);box(926,174,42,38,4,'#6e5166');
    line(947,190,a.off?967:930,150,ink,8);line(947,190,a.off?967:930,150,gold,4);
    dot(a.off?967:930,150,10,ink);dot(a.off?967:930,150,7,a.off?mint:red);
    radio(1052,184,t,0,.8,g.speech[0]?.[0]==='بلانكتون'?'plankton':'karen');
    box(1075,139,70,80,6,ink);box(1079,143,62,72,5,'#5e5888');
    for(let j=0;j<8;j++)dot(1110+26*cos(j*TAU/8+t),177+26*sin(j*TAU/8+t),3,gold);
    if(g.cargoNow!==-1&&a.cargo<0&&a.off)packageAt(1110,180,g.cargoNow,1.2,true);
    for(let i=0;i<3;i++)outlet(Voyage.bays[i],218,i,a.sent&(1<<i),t);
    tube([1832,217,1832,105,1857,80,1943,80,1968,105,1968,217],'#657ca7');
    for(let i=0;i<3;i++){
      dot(1874+i*26,80,10,ink);dot(1874+i*26,80,7,a.sent&(1<<i)?mint:red);
    }
    if(!a.rescue){
      const y=170+sin(t*2)*4;
      halo(1900,y,77,a.sent===7?'#57ffb76b':'#ff67ac59');
      cast('pet',1900,y+14,t,'idle',-1,1.4);bubble(1900,y,37);
      glint(1931,y-20,4,sun);
    }else if(!g.won){
      const u=1-Math.min(1,g.rescueFx/1.25),e=u*u*(3-2*u);
      const x=1900+(g.follow-1900)*e,y=184+34*e;
      if(g.rescueFx>0){const r=24+54*u;alpha(1-u,()=>{for(let j=0;j<10;j++){
        const q=j*TAU/10,X=1900+r*cos(q),Y=170+r*sin(q);
        if(j%2)bubble(X,Y,3+j%3);else glint(X,Y,3,j%4?mint:sun);
      }});halo(x,y-14,28,'#57ffb74b');}
      cast('pet',x,y,t+u,g.rescueFx>0?'idle':g.p.ground&&Math.abs(g.p.v)>1?'walk':'idle',g.p.face,1.15);
    }
    sub(2600,216,t,1.57);arrow(2600,141,1,t,g.a.rescue?mint:gold);
  });
}
function extras(g,w){
  const {a,t,p,scene}=g;
  place(-g.cam,0,()=>{
    if(scene==='fields'&&g.complete)arch(2320,t,1,gold,true);
    if(scene==='street'){
      if(g.won)sub(1294,216,t,.81);
      if(a.sent&2){box(713,197,34,21,4,ink);rect(716,200,28,15,'#934b38');rect(724,195,10,3,ink);rect(727,203,6,4,gold);}
    }
    if(scene==='home'&&g.won){
      cast('pet',312,218,t,'idle',1,1.14);
      if(a.picnic){for(let j=0;j<4;j++)dot(295+j*5,210-j%2*2,2,gold);glint(293,189,3,sun);glint(325,180,2,sun);}
    }
    if(scene==='diner'&&g.won&&!a.supper)snailMail(385,144+sin(t*2)*2);
    if(scene==='diner'&&g.sticker&&!g.delivered)glint(p.x-16*p.face,p.y-23,2+round(2*sin(6*t)),sun);
    if(scene==='returns'&&a.cargo>=0&&g.tubeGuidance==='assisted'){
      const x=Voyage.bays[a.cargo];
      halo(x,153,55,'#7efbe590');glint(x-31,131+sin(t*5)*4,5,mint);glint(x+31,131+sin(t*5)*4,5,mint);
    }
    if(a.cargo>=0)packageAt(p.x-p.face*32,p.y-(scene==='station'?89:94)+sin(t*3)*3,a.cargo,.94,true);
    if(g.flash&&t-g.flash.t<1.3)packageAt(g.flash.x,156-130*(t-g.flash.t),g.flash.kind,1,true);
    if(g.blink>0)for(let i=0;i<12;i++){
      const angle=TAU*i/12,r=30+48*(1-g.blink);
      glint(p.x+r*cos(angle),p.y-31+.74*r*sin(angle),1+round(g.blink*2),[sun,mint,sky][i%3]);
    }
  });
  if(g.travel>0)alpha(g.travel/.6,()=>{
    rect(0,0,w,288,'#1051899c');for(let j=0;j<36;j++)bubble(j*89%w,(j*41%410)-185+g.travel*300,7+j%7*3);
  });
}
function draw(g,w){
  ({bottom:abyss,station,returns:hall})[g.scene](g,w);
  Ocean.motes(w,288,g.t,g.cam,24);
}
return {draw,extras,icon,packageAt,snailMail,van,lanternFish,skyCity,radio,remotePortrait,sub,outlet,arm,interior,desk,arch};
})();
