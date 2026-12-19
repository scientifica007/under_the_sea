const Stage=(()=>{
  const {set,round,TAU,memo,sprite,place,alpha,rect,box,ell,dot,line,path,poly,grad,halo,rng,glint,bubble}=Pixel;
  const {branch,grass,sponge,star,rock,fish,jelly,sea,motes,bank,weed,bell,pearl}=Ocean;
  const {boards,bolt,building,windowAt,wheel,lamp}=Buildings;
  const {clamp}=Tide,ink='#141439',gold='#ffb334',lit='#fff6b2',ice='#b0fff4',sin=Math.sin,cos=Math.cos;
  function point(x,y,t,d=0){
    place(x,y+sin(t*4)*2,()=>{
      const c=[-5,-4,5,-4,0,2,-5,-4];path(c,ink,3);poly(c,gold);rect(-3,-4,7,1,lit);
    });
  }
  function mark(x,y,t){
    place(x,y+sin(t*3)*2,()=>{
      box(-6,-10,13,18,4,ink);box(-5,-9,11,16,4,gold);rect(-4,-7,8,1,lit);rect(-1,-6,3,7,ink);rect(-1,3,3,2,ink);
      poly([-3,7,4,7,0,11],ink);
    });
  }
  function sign(x,y,up=false){
    rect(x-3,y-30,7,30,ink);rect(x-1,y-27,3,27,'#aa5d32');
    const a=[-18,-34,11,-34,21,-26,11,-17,-18,-17,-18,-34];
    place(x,y,()=>{path(a,ink,4);poly(a,'#b85531');line(-17,-34,10,-34,'#ffbd62',2);
      bolt(-14,-26);if(up){path([-5,-21,6,-30,6,-23],lit,3);line(5,-30,-1,-30,lit,3);}
      else {line(-5,-26,11,-26,lit,3);path([6,-31,11,-26,6,-21],lit,3);}
    });
  }
  function flag(x,y,t,on){
    box(x-5,y-57,7,57,2,ink);rect(x-3,y-55,2,54,gold);dot(x-2,y-57,4,ink);dot(x-2,y-57,3,lit);
    const offset=round(sin(t*4)*3);
    const a=[x,y-53,x+13,y-54,x+27,y-52+offset,x+21,y-44+offset,x+26,y-37+offset,x+13,y-39,x,y-37,x,y-53];
    path(a,ink,3);poly(a,on?'#1bd698':'#8b80a9');
    if(on){path([x+4,y-45,x+8,y-42,x+15,y-50],lit,2);glint(x-4,y-59,round(1+sin(t*5)*1.7));}
    else {rect(x+10,y-51,2,7,lit);rect(x+10,y-42,2,2,lit);}
    rock(x-3,y,6,1);grass(x+3,y,9);
  }
  function bridge(g,t){
    const slope=g.bridgeAngle,at=x=>round(218-(x-915)*slope);
    for(let x of [775,915,1055]){
      const y=x===915?210:191;
      rect(x-6,y,12,109,ink);rect(x-4,y,8,109,'#784137');rect(x-4,y,2,109,'#eca75e');
      if(x!==915){box(x-8,y-3,16,7,2,ink);rect(x-6,y-2,12,3,gold);}
    }
    line(915,253,864,at(864)+8,ink,8);line(915,253,966,at(966)+8,ink,8);
    line(778,at(778)+9,1052,at(1052)+9,ink,10);line(778,at(778)+8,1052,at(1052)+8,'#7b4550',6);
    for(let i=0;i<17;i++){
      let x=779+i*16,y=at(x);
      box(x,y,17,10,1,ink);rect(x+1,y,15,7,i%2?'#ae582f':'#cc6839');
      rect(x+1,y,15,2,'#ffdb83');rect(x+3,y+4,5,1,'#ec9a4c');rect(x+12,y+3,2,2,'#482038');
    }
    dot(915,227,11,ink);dot(915,227,8,'#bd663b');dot(915,227,6,gold);bolt(915,227,3);
    Crew.diver('anchor',g.friendX,g.friendY,t,g.bridge>=0&&g.bridge<2.68?'walk':'sit',g.bridge>=0&&g.bridge<2.68?1:-1,1.24,g.bridge*11);
    if(g.bridge<0)mark(791,g.friendY-57,t);
  }
  function oyster(s,t){
    const open=s.rise/43,x=s.x,y=s.y-s.rise;
    if(s.rise){
      halo(x,y,44,'#38ffff99');
      for(let i=0;i<8;i++)bubble(x+sin(2.8*i)*21,y+(t*22+i*5)%s.rise,1+i%2);
    }else halo(x,y-6,28,'#ff80e572');
    place(x,y,()=>{
      if(open>0)rect(-26,0,53,3,'#ebffff');
      const k=round(17*open);
      place(0,k,()=>{
        box(-26,-11,53,12,6,ink);box(-24,-10,49,9,4,'#803781');box(-20,-7,41,5,2,'#c964ba');
        for(let i=-2;i<=2;i++)line(i*9,-8,i*6,-3,'#ff9ed4',2);
        rect(-24,-11,49,2,'#ffe3ff');
      });
      const u=round((1-open)*12);
      if(u>0){
        ell(0,-9,23,u,ink);ell(0,-10,21,u-1,'#aa4185');ell(0,-11,19,Math.max(0,u-2),'#ff81bd');
        for(let j=-3;j<=3;j++)line(j*3,-10,j*6,-10-Math.abs(cos(j*.4))*u,'#ffe1d5',2);
        rect(-25,-11,51,3,ink);rect(-24,-11,49,1,'#fff6c1');
      }
      if(open>0){
        box(-27,0,55,7,2,'#432069');rect(-26,1,53,4,'#52efeb');rect(-25,0,51,2,'#f4ffea');
        if(open>=1){rect(-19,9,39,4,ink);rect(-18,10,round(s.life/6.6*37),2,s.life<1.5?'#ff905e':ice);}
      }
    });
    if(!s.rise){glint(x+11,y-19,round(1.7+sin(t*4)*1.6));point(x,y-31,t);}
  }
  function current(g,x,t){
    const surge=g.tide==='surge',warn=g.tide==='warn',active=g.current===(x===3900?1:2);
    let lean=active?(surge?-1:warn?-.88:-.03):0;
    for(let i=0;i<3;i++)grass(x-10-i*15,218,34+i*3,0,lean+sin(t*5+i)*.07,null,27+i);
    if(!active)return;
    if(warn||surge){
      const n=surge?24:7;
      for(let i=0;i<n;i++){
        const a=x+141-(t*(surge?205:69)+i*71)%196,y=114+(i*29)%104;
        alpha(surge?.85:.5,()=>{
          line(a,y,a+16+i%27,y,'#a8fff9',i%2+1);
          if(i%4===0){path([a+6,y-5,a,y,a+6,y+5],ice,2);bubble(a+21,y-3,2);}
        });
      }
    }else for(let i=0;i<6;i++)bubble(x+31+i*10+sin(t+i)*4,208-(t*12+i*39)%59,i%2+1);
  }
  function stones(a,b,y,id){
    if(id==='box'){
      rect(a,y,b-a,221-y,ink);boards(a+3,y+3,b-a-6,218-y);
      for(let j=y;j<212;j+=41){
        line(a+4,j+5,b-4,j+37,ink,7);line(a+4,j+5,b-4,j+37,'#ed9c55',4);
        line(b-4,j+5,a+4,j+37,ink,7);line(b-4,j+5,a+4,j+37,'#e9914e',4);
        for(let x of [a+4,b-5])bolt(x,j+5,3);
        rect(a,j,b-a,3,gold);
      }
      rect(a,y,b-a,2,lit);
    }else{
      const w=b-a;
      box(a,y,w,18,7,ink);box(a+2,y+1,w-4,13,5,'#6c4487');
      for(let j=a+10;j<b-6;j+=13){rect(j,y+4,3,6,'#ad73b5');rect(j+4,y+6,3,6,'#422663');}
      rect(a,y,w,6,'#d17151');rect(a,y,w,3,'#ffeb91');
      for(let x=a+7;x<b-6;x+=12){const d=14+8*sin(x);rect(x,y+5,3,d,'#237b87');rect(x-1,y+6,1,d,'#60cb94');}
    }
  }
  function grotto(x,y,seed) {
    const r=rng(seed);
    const a=[-124,30,-104,-57,-64,-93,-19,-115,25,-109,72,-88,105,-40,119,35];
    place(x,y,()=>{
      path(a,'#151842',34);path(a,'#24285d',25);
      for(let i=0;i<32;i++){
        const ang=i*.1,X=110*cos(ang),Y=-102*sin(ang);
        rock(X,Y,round(11+r(14)),i%2);
        if(i%4===2)grass(X,Y-12,r(26)+14,1,.18);
        if(i%8===0)branch(X,Y-13,r(36)+14,i%3,seed+i);
      }
      for(let i=0;i<15;i++){let xx=r(100)-55;line(xx,-92,xx-1,-83+r(20),'#1c8089',3);}
    });
  }
  function district(w,cam,t){
    for(let i=0;i<7;i++){
      const x=i*287+212-cam*.65;
      if(x<-95||x>w+95)continue;
      alpha(.61,()=>{
        const y=121+(i*31)%64;
        box(x-37,y,74,166,25,'#195093');box(x-28,y+3,38,142,20,'#2175aa');
        box(x+10,y-19,12,30,3,'#205f9e');box(x+6,y-18,21,6,2,'#1b518b');
        ell(x,y+13,44,12,'#195698');ell(x-2,y+11,41,9,'#277eb2');
        for(let j=0;j<3;j++){dot(x-9,y+39+24*j,9,'#173c7b');dot(x-9,y+39+24*j,6,j%2?'#59bdbc':'#308fbe');}
        if(i%2)for(let j=0;j<3;j++)bubble(x+16+sin(t+j)*4,y-21-(j*13+t*9)%44,j+1);
      });
    }
  }
  function drawWorld(g,w,t,cam) {
    const view=(x,d=75)=>x>=cam-d&&x<cam+w+d;
    const dark=clamp((cam-2700)/750,0,1)*clamp((6300-cam)/490,0,1);
    sea(w,288,t,cam,dark*.96);
    if(cam<2400)district(w,cam,t);
    place(-cam,0,()=>{
      const prop=(id,x,y,seed)=>{if(view(x,155))sprite(memo(id+seed,320,222,()=>grotto(160,182,seed)),x-160,y-182);};
      for(let i=Math.max(0,Math.floor(cam/176)-1);i<(cam+w)/176+1;i++){
        const x=176*i+51;
        if(x>3780&&x<4050||x>5600&&x<5840||x>3050&&x<3240)continue;
        const h=i>18&&i<33?2:1;
        sprite(memo('garden'+i,240,200,()=>{
          const r=rng(i*555);let y=164;
          grass(126,y,64+r(53),1,-.1,'#103965');branch(91,y-8,41+r(53),2,177*i,'#19437d');
          for(let j=0;j<6;j++)rock(43+r(146),y,round(r(26)+14),1);
          branch(131,y,30+r(32),i%5,151+i,null,h===2?1.55:1);
          grass(118,y,30+r(25),1);sponge(149,y,i%2?1:4);
        }),x-120,61);
      }
      if(view(133,115)){
        building('home',133,218);
        for(let i=0;i<3;i++)bubble(77+sin(t+i)*4,35-(i*8+t*11)%37,1+2*i);
      }
      if(view(1374,105)){
        building('tower',1374,218);
        Crew.diver('sound',1374,172,t,'idle',g.p.x<1374?-1:1);
        box(1346,166,56,10,2,ink);rect(1348,167,52,5,'#d57648');rect(1351,167,46,2,gold);
        if(!g.learnt)mark(1374,112,t);
      }
      if(view(2750,175))building('hull',2750,218);
      if(view(3690,176))prop('entrance',3690,218,352);
      if(view(4417,175))prop('cave',4417,225,621);
      if(view(5178,175))prop('cave',5178,215,473);
      if(view(6050,175))prop('arch',6050,146,57);
      if(view(6714,288))Buildings.restaurant(6714,t,g);
      for(const [x,y] of [[432,218],[650,218],[1145,218],[1702,128],[2170,218],[2520,135],[3486,218],[4200,140],[5018,133],[5500,218],[5960,137],[6260,218],[6435,218]])if(view(x))sign(x,y);
      for(const [i,x] of [23,310,520,733,1103,1220,1495,1680,1855,1981,2216,2582,2822,3051,3392,3554,3745,4067,4277,4490,4750,4850,5098,5312,5573,5992,6153,6325,6530,6861].entries()){
        if(!view(x))continue;
        const a=Tide.ground.find(([u,v])=>u<=x&&x<=v);
        if(a)sprite(memo('weed'+i,132,110,()=>weed(66,104,161+i*37,[0,2,3,1,4][i%5],.76+.2*(i%4))),x-66,a[2]-104);
      }
      for(const [a,b,y] of Tide.ground)if(a<=cam+w&&b>=cam)
        sprite(memo('bank'+a,b-a+4,294-y,()=>bank(2,2,b-a,a+124,a>3100&&a<6200?1:0,290-y)),a-2,y-2);
      for(const [a,b,y,id] of Tide.ledges)if(a<=cam+w&&b>=cam)stones(a,b,y,id);
      for(let i=Math.floor(cam/120)-1;i<=(cam+w)/120;i++){
        const x=120*i+24,y=259+22*cos(i*12.04);
        if(x>775&&x<1054||x>3890&&x<4030||x>5710&&x<5845)continue;
        if(i%2===0)star(x,y,1,i%4===0?1:0);else sponge(x,y+9,(i+5)%5);
      }
      if(view(915,169))bridge(g,t);
      if(view(3670)){
        Crew.diver('scout',3670,218,t,!g.briefed?'wave':'idle',g.p.x<3670?-1:1);
        if(!g.briefed)mark(3670,164,t);
      }
      for(const [x,y] of [[3095,136],[3782,218],[4110,140],[5520,218]])if(view(x))flag(x,y,t,g.spawn[0]>=x);
      for(const s of g.shells)if(view(s.x))oyster(s,t);
      for(const e of [3900,5720])if(view(e,200))current(g,e,t);
      if(view(4405)&&!g.pearl){pearl(4405,196+sin(t*2)*3,t,1.14);point(4405,173,t);}
      for(const [x,y] of g.jellyfish)if(view(x)){
        for(let j=0;j<4;j++)bubble(x-9+sin(t+j)*4,y-14-(j*5+t*9)%22,1);
        jelly(x,y,t,1.23);
      }
      if(view(6038)&&!g.hasBell){
        halo(6040,116,48,'#fcbe427f');bell(6040,117+sin(t*3)*2,t,1.25);
        for(let i=0;i<3;i++)glint(6022+18*i,104+sin(t*4+i)*10,2);
        point(6040,82,t);
      }
      if(view(6176)){
        // Portcullis drops into the bank to uncover the shortcut.
        const h=round((1-g.door)*110);
        if(h>2){
          for(let i=-1;i<=1;i++){rect(6176+i*9-4,137-h,8,h,ink);rect(6176+i*9-2,137-h,3,h,'#60769c');}
          for(let i=0;i<h;i+=34){box(6158,137-h+i,36,9,2,ink);rect(6160,139-h+i,32,3,gold);}
          if(!g.hasBell){dot(6176,98,13,ink);bell(6176,99,t,.61);}
        }
      }
      if(view(6560)){
        Crew.diver('chef',6560,218,t,g.delivered?'wave':'idle',g.p.x<6560?-1:1,1.17);
        if(!g.delivered)mark(6560,156,t);
      }
      if(view(6636)&&g.delivered&&g.ending<0)point(6636,144,t);
    });
    motes(w,288,t,cam,44);
  }
  function draw(g,w){
    const p=g.p,t=g.time,cam=round(g.cam);
    if(g.out)drawWorld(g,w,t,cam);
    else place(-cam,0,()=>{
      Buildings.cabin(t,g.out,g.read);
      if(!g.read)mark(371,179,t);else point(443,119,t);
    });
    place(-cam,0,()=>{
      if(!g.speech.length&&g.noticeLeft<=0&&g.out&&g.current&&!g.target&&g.tide==='calm'&&p.floor?.zone)
        point(p.floor.x+80,p.floor.y-96,t);
      if(g.fall<=0){
        if(p.ground)ell(p.x,p.y,12,2,'#43163786');
        alpha(g.safety>0&&sin(t*23)>.42?.55:1,()=>{
          Crew.diver('pilot',p.x,p.y,t,g.pose,p.face,1,p.step);
          if(g.hasBell&&!g.delivered)bell(p.x-11*p.face,p.y-11,t,.57);
        });
      }
      for(const b of g.bubbles){halo(b.x,b.y,13,'#a7ffff6b');bubble(b.x,b.y,6);}
      for(const b of g.sparks)alpha(b.life*3,()=>glint(b.x,b.y,round(1.7*b.life),b.col));
    });
    if(g.out){
      const start=round(cam*1.16);
      for(let i=Math.floor(start/155)-1;i<=(start+w)/155+1;i++){
        const x=i*155-start;
        sprite(memo('fg'+((i%6+6)%6),190,88,()=>{
          const k=(i%6+6)%6;branch(92,88,26+4*k,0,41+k,'#081432');
          grass(62,89,39,2,-.27,'#0a183e');rock(38,85,19,2);rock(105,93,22,2);grass(138,91,24+k,2,.3);
          if(k%2===0)sponge(129,90,k%5);
        }),x-70,204);
      }
    }
    if(g.fall>0)rect(0,0,w,288,'#082c5552');
  }
  return {draw};
})();
