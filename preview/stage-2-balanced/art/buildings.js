const Buildings=(()=>{
  const {round,TAU,memo,sprite,place,alpha,rect,box,ell,dot,line,path,poly,grad,halo,rng,glint,bubble}=Pixel;
  const {grass,star,rock,fish,weed,sponge,branch}=Ocean;
  const ink='#101635',blue='#243c69',sea='#1d6789',aqua='#97f5eb',wood='#9f4932',gold='#ffc342',lit='#fff1a2',red='#dc3e3e';
  const sin=Math.sin,cos=Math.cos;
  function bolt(x,y,r=2){dot(x,y,r,ink);dot(x,y,r-1,'#95abb2');rect(x-1,y-1,1,1,'#eefffd');}
  function windowAt(x,y,r,litUp=false) {
    dot(x,y,r+2,ink);dot(x,y,r,'#89442f');dot(x,y-1,r-1,gold);dot(x,y,r-3,ink);
    dot(x,y,r-5,litUp?'#ff8e27':'#09538c');dot(x,y-1,r-6,litUp?'#ffe664':'#189fc2');
    for(let i=0;i<8;i++){const a=TAU*i/8;rect(x+cos(a)*(r-2),y+sin(a)*(r-2),1,1,ink);}
    if(r>9){
      line(x-r/3,y-1,x+1,y-r/3,litUp?lit:aqua,3);line(x,y+2,x+4,y-2,litUp?lit:aqua);
      rect(x-r+5,y,r*2-9,2,wood);rect(x-1,y-r+5,2,r*2-9,wood);
    }
  }
  function boards(x,y,w,h,d=10,colors=['#79392e','#b45432','#d9743e','#f39b50']){
    const r=rng(423+w);
    rect(x,y,w,h,colors[0]);
    for(let j=0;j<h-1;j+=d){
      rect(x,y+j,w,Math.min(d-1,h-j),colors[1]);rect(x,y+j,w,2,colors[2]);
      for(let i=0;i<w*.08;i++)rect(x+1+r(w-12),y+j+2+r(d-4),r(10)+1,1,colors[i%3]);
      rect(x+2,y+j,6+r(Math.max(1,w-14)),1,colors[3]);
    }
  }
  function lamp(x,y,h) {
    rect(x-2,y,5,h,ink);rect(x-1,y,1,h,gold);box(x-6,y+h-6,13,9,2,ink);rect(x-4,y+h-4,9,4,'#c77539');
    ell(x,y+h+6,9,7,'#ff953b');ell(x,y+h+7,7,5,lit);rect(x-4,y+h+7,9,3,'#ffffd1');
    poly([x-14,y+h+5,x-6,y+h-1,x+7,y+h-1,x+15,y+h+5],ink);rect(x-14,y+h+5,29,2,'#bb5d2f');rect(x-12,y+h+6,23,1,gold);
    halo(x,y+h+11,52,'#ffcc477e');
  }
  function wheel(x,y,r) {
    for(let i=0;i<8;i++){
      let a=i*TAU/8,b=a+TAU/8;
      line(x+cos(a)*r,y+sin(a)*r,x+cos(b)*r,y+sin(b)*r,ink,5);
      line(x,y,x+cos(a)*(r+3),y+sin(a)*(r+3),ink,4);
    }
    for(let i=0;i<8;i++){
      let a=i*TAU/8,b=a+TAU/8;
      line(x+cos(a)*r,y+sin(a)*r,x+cos(b)*r,y+sin(b)*r,gold,2);
      line(x,y,x+cos(a)*(r+3),y+sin(a)*(r+3),'#e78931',2);
    }
    dot(x,y,5,ink);dot(x,y,4,gold);dot(x-1,y-1,2,lit);
  }
  function door(x,y){
    box(x-28,y-87,57,93,14,ink);box(x-25,y-84,51,88,13,wood);box(x-24,y-83,49,87,12,'#ed9140');
    box(x-20,y-79,41,83,10,ink);box(x-18,y-77,37,83,10,sea);box(x-16,y-76,33,80,10,'#328da0');
    rect(x-16,y-52,33,50,'#1e647c');rect(x-14,y-48,29,44,'#215377');
    for(const v of [-66,-43,-15]){bolt(x+22,y+v);box(x-27,y+v-2,11,7,1,ink);rect(x-26,y+v-1,9,3,'#8cb7b6');}
    windowAt(x,y-59,11);wheel(x,y-28,11);box(x-28,y-5,57,6,2,ink);rect(x-24,y-4,49,2,gold);
  }
  function cabinBackdrop() {
    const r=rng(248);
    rect(-180,0,890,290,ink);rect(-115,0,740,220,grad(0,220,['#0f254e','#255c7b','#143453']));
    for(let i=-90;i<640;i+=23){
      rect(i,0,2,219,'#09234280');rect(i+2,0,2,219,'#5591a041');
      for(let j=0;j<4;j++)rect(i+4+r(17),30+r(170),1,r(40),'#3c83ad35');
    }
    for(let y of [48,150,187]){
      rect(-135,y,800,13,ink);rect(-135,y,800,10,'#275177');rect(-135,y,800,2,'#578b93');
      for(let x=-113;x<632;x+=25)bolt(x,y+5);
    }
    // Copper conduit and beams
    const pipe=[-90,73,13,73,40,46,326,46,346,66,346,127,358,139,413,139,428,124,428,95,555,95];
    path(pipe,ink,12);path(pipe,'#903939',9);path(pipe,'#d27641',6);path(pipe,'#ffc46b',2);
    for(let i=62;i<312;i+=63){box(i,39,8,15,2,ink);rect(i+1,40,5,13,'#c67144');rect(i+1,41,5,4,gold);}
    for(let x of [-11,147,376,515]){
      const q=[x-29,0,x-8,38,x,87,x,207];path(q,ink,18);path(q,'#6e3540',14);path(q,'#a35237',8);
      for(let y of [96,141,186]){box(x-11,y,22,10,2,ink);rect(x-9,y+1,18,7,blue);bolt(x,y+4);}
    }
    boards(-160,0,840,23,11);rect(-160,22,840,4,ink);
    // Porthole
    dot(244,108,66,'#0a1f40');dot(244,105,64,ink);dot(244,105,61,'#783839');dot(244,103,59,'#d17a43');
    dot(244,103,55,'#f7a44f');dot(244,105,53,'#9a4333');dot(244,105,51,ink);
    dot(244,105,48,grad(57,96,['#67f5eb','#159fcb','#11488f']));
    for(let i=0;i<16;i++){let a=i*TAU/16;bolt(244+57*cos(a),105+57*sin(a),3);}
    for(let i=0;i<3;i++){let x=222+20*i;poly([x,68,x+12,68,x-8,134,x-20,130],'#c5fff931');}
    branch(239,144,22,2,89,'#17528f');grass(263,143,40,1,.08,'#12679a');
    ell(244,143,25,7,'#135196');
    // Framed sailing boat
    box(45,75,62,48,2,ink);rect(48,78,56,42,'#d98038');rect(51,81,50,36,ink);rect(53,83,46,32,'#449dad');
    rect(53,106,46,9,'#206896');dot(63,91,5,lit);
    poly([68,104,78,87,78,104],lit);poly([80,91,89,104,80,104],gold);poly([65,105,91,105,86,110,71,110],wood);
    // Shelves, books and coral pot
    box(294,175,72,43,3,ink);boards(297,177,66,40);
    for(let j=0;j<2;j++){box(300,180+j*17,60,15,2,'#602937');rect(301,181+j*17,58,10,'#c65a33');rect(325,186+j*17,9,3,gold);}
    for(let i=0;i<5;i++){
      const h=12+r(16);rect(301+i*5,175-h,5,h,ink);rect(301+i*5,176-h,4,h-2,[gold,sea,red,aqua,'#d27b48'][i]);rect(301+i*5,171,4,1,lit);
    }
    grass(342,166,27,0);box(333,162,19,14,4,'#712f42');rect(331,162,23,5,'#ee7241');rect(333,163,18,2,'#ffc456');
    // Bunk, stitched quilt and pillow
    box(14,156,12,64,4,ink);rect(17,159,6,58,wood);dot(20,157,5,gold);
    box(28,179,90,21,6,ink);box(29,180,88,15,4,'#e6a97c');box(29,178,43,12,4,'#ffe5a7');
    box(26,174,36,13,6,'#c2e8de');box(27,174,34,10,5,'#fffbd0');
    box(19,192,106,13,2,ink);rect(21,194,101,8,wood);rect(21,194,101,2,'#da803d');
    box(54,177,60,25,4,'#962b43');box(54,177,60,21,4,'#e84445');rect(63,177,5,22,'#ffb354');
    rect(95,177,5,22,'#ffb354');rect(57,178,54,3,'#ff8050');star(81,190,.8);
    box(115,182,11,36,2,ink);rect(117,184,7,31,wood);dot(120,182,5,gold);
    door(443,218);lamp(124,24,55);lamp(402,24,43);
    for(let x of [124,402])poly([x-10,87,x+10,87,x+71,218,x-72,218],'#ffce5a12');
    rect(-140,217,850,79,ink);boards(-116,218,790,77,14,['#311934','#71313b','#9b4638','#d87539']);
    for(let i=0;i<30;i++){rect(-76+r(700),218+14*round(r(5)),2,14,'#411e30');}
    ell(238,225,103,12,ink);ell(238,224,102,11,gold);ell(238,224,98,10,'#bd3947');ell(238,224,79,7,'#f4a454');ell(238,224,74,6,'#a12948');
    for(let i=0;i<18;i++)rect(169+i*8,223,3,2,'#e24e40');
    rect(-130,241,790,47,grad(241,47,['#110e3200','#100f32dd']));
    for(let x of [6,474]){box(x,228,37,60,4,ink);boards(x+3,229,31,50);line(x+2,232,x+30,261,'#db743b',4);}
  }
  function cabin(t,out,read){
    sprite(memo('cabin',800,288,()=>place(144,0,cabinBackdrop)),-144,0);
    fish(244+24*sin(t*.65),98+5*sin(t*1.2),t,0,1.45,cos(t*.65)<0);
    fish(240+20*sin(t*.69+.9),120+4*sin(t),t,1,1,cos(t*.69+.9)<0);
    for(let i=0;i<8;i++)bubble(254+sin(i)*18,136-(i*31+t*7)%64,1+i%2);
    rect(242,57,4,97,ink);rect(243,57,1,97,gold);rect(196,103,97,4,ink);rect(196,104,97,1,gold);
    path([205,92,211,81,224,71],'#dafffcc4',2);
    const q=read?0:round(2*Math.max(0,sin(t*6)));
    Crew.snail(347,217,t,1);
    if(!read){
      const x=369+q,y=209-q;halo(x,y,20,'#ffe587a5');box(x-10,y-6,21,13,1,ink);
      rect(x-9,y-5,19,11,'#fff1b4');path([x-9,y-5,x,y+1,x+9,y-5],'#a96145');
      dot(x,y+1,2,red);glint(x+8,y-9,1+q);
    }
  }
  function home(){
    // A round riveted bathysphere with striped canvas weather hood.
    path([-65,-72,-81,-85,-81,-130,-54,-155,-54,-174],ink,17);
    path([-65,-72,-81,-85,-81,-130,-54,-155,-54,-174],'#b45d39',12);
    path([-65,-72,-81,-85,-81,-130,-54,-155,-54,-174],'#fda24b',5);
    box(-66,-178,24,11,2,ink);rect(-64,-176,20,6,'#d6743b');rect(-64,-175,20,2,gold);
    ell(5,-60,81,78,ink);ell(5,-60,78,76,'#853437');ell(6,-67,75,68,'#cc542c');ell(4,-76,72,58,'#ef782f');
    ell(-5,-90,58,42,'#ffae32');ell(-11,-98,45,28,'#ffd057');
    for(let i=0;i<4;i++){
      const y=-21-27*i,b=round(Math.sqrt(1-((y+60)/78)**2)*76);
      rect(5-b,y,2*b,3,'#a44633');rect(5-b,y,2*b,1,'#ffc95b');
      for(let j=5-b+6;j<b;j+=19)bolt(j,y);
    }
    box(-33,-150,78,28,8,ink);box(-30,-148,72,24,6,blue);
    for(let i=0;i<5;i++)box(-22+i*12,-145,8,14,3,'#5bbac4');
    rect(-37,-130,85,8,ink);rect(-35,-129,81,4,gold);rect(-26,-153,62,6,ink);rect(-24,-153,58,2,'#ffc052');
    rect(1,-175,4,23,ink);dot(3,-174,4,red);poly([6,-174,31,-169,6,-162],'#e4403e');line(7,-171,18,-169,lit);
    windowAt(-42,-59,20);windowAt(51,-59,18,true);
    door(4,0);
    box(-29,-96,66,11,3,ink);
    for(let i=0;i<7;i++)box(-27+9*i,-95,10,12,2,i%2?lit:red);
    grass(-62,0,34);weed(64,1,13,1,.7);
  }
  function tower() {
    // A conch-shaped observatory with an opening for the neighbour.
    path([0,-146,0,-169,19,-188,61,-188],ink,12);path([0,-146,0,-169,19,-188,61,-188],gold,7);
    box(53,-200,13,25,3,ink);rect(55,-198,8,21,'#ec9441');
    box(-56,-161,113,167,36,ink);box(-53,-158,107,162,34,'#183d78');
    box(-48,-158,91,159,33,'#277e9e');box(-40,-157,68,158,32,'#37b4b2');
    for(let i=0;i<5;i++){const y=-135+28*i;rect(-50,y,100,5,'#1e567d');rect(-49,y,94,2,'#61ded0');}
    ell(0,-137,64,19,ink);ell(0,-140,60,18,'#66367f');ell(-1,-144,56,16,'#a05295');
    ell(-7,-148,43,11,'#ea799a');ell(-13,-151,26,6,'#ffa594');
    for(let i=0;i<6;i++)rect(-27+i*12,-131,7,3,'#ffbd92');
    box(-27,-110,55,63,12,ink);box(-25,-108,51,58,11,'#a15932');box(-22,-106,45,54,9,'#f8b548');box(-19,-102,39,51,8,'#101e3b');
    for(let i of [-1,1]){
      place(i*36,-78,()=>{box(-9,-26,19,49,4,ink);boards(-7,-24,15,44,7);});
    }
    windowAt(0,-25,15,true);grass(-42,0,45,1);sponge(46,0,1,1.3);
  }
  function hull(){
    const p=[-145,-102,-75,-84,118,-84,145,-107,131,-47,94,5,-100,5,-139,-39];
    path([-24,-63,-17,-178,-12,-201],ink,11);line(-24,-77,-13,-200,'#d38b4b',6);
    line(-75,-157,46,-166,ink,8);line(-75,-157,46,-166,wood,4);
    for(const i of [-1,1])line(-13,-195,128*i,-76,'#875d4c',2);
    poly([-67,-153,40,-161,30,-130,51,-92,21,-100,11,-91,-9,-103,-24,-89,-37,-106,-58,-95,-67,-112,-60,-135],'#c5af84');
    poly([-67,-153,40,-161,32,-141,-61,-133],'#ecd393');
    wheel(-15,-126,15);
    poly(p,wood);path(p,ink,5);
    for(let i=0;i<6;i++){let w=128-i*6;rect(-w,-74+14*i,2*w,10,i%2?'#b15c39':'#904937');rect(-w,-74+14*i,w*2,1,'#e48b48');}
    for(let i=-2;i<3;i++)windowAt(i*44,-49,13);
    path(p,ink,3);
    grass(-88,1,29);grass(110,-1,43,1);branch(-105,-65,37,0);branch(84,-82,27,2);
  }
  function diner(){
    // Dockside galley with canvas awning and warm portholes.
    rect(58,-181,20,61,ink);rect(61,-178,14,50,'#a43a48');rect(61,-166,14,10,lit);
    rect(55,-182,26,6,ink);rect(58,-181,21,2,'#b0674b');
    box(-117,-112,235,131,18,ink);boards(-112,-101,224,105,12);
    for(let x of [-110,-41,41,110]){rect(x-4,-97,9,100,ink);rect(x-3,-96,6,95,'#853537');rect(x-2,-94,2,94,'#e5863e');}
    box(-125,-143,251,56,23,ink);box(-121,-140,243,49,23,'#76274a');box(-117,-137,235,42,21,'#ce373c');
    for(let i=0;i<14;i++){let x=-112+i*16;line(x,-100,round(x*.81),-134,'#f05c40',9);line(x,-103,x*.81,-133,'#ff8653',2);}
    rect(-128,-103,256,14,ink);rect(-126,-102,252,6,gold);
    for(let i=0;i<17;i++){
      box(-127+i*15,-95,16,19,3,ink);box(-126+i*15,-94,14,16,2,i%2?'#fb5541':'#fff1b5');
      rect(-126+i*15,-87,14,6,i%2?'#be2b3d':'#ffbf76');
    }
    for(let i of [-1,1]){windowAt(i*73,-45,24,true);lamp(i*102,-82,18);}
    box(-33,-76,67,81,12,ink);box(-30,-74,61,75,10,'#e8863f');box(-27,-72,55,74,10,'#181832');
    for(let i=-3;i<=3;i++)rect(-25+i*2,-61+8*i,49,2,'#221737');
    rect(-30,-4,61,4,'#f6b443');
    // Bracket for the recovered bell
    path([-51,-5,-51,-70,-78,-70,-78,-62],ink,8);path([-51,-5,-51,-70,-78,-70,-78,-62],gold,4);
    weed(112,0,41,0,.9);sponge(-97,0,1);
  }
  function restaurant(x,t,g){
    const open=g.ending, u=Tide.clamp((open-.75)/1.22,0,1);
    place(x,218,()=>{
      sprite(memo('restaurant',340,212,()=>place(170,204,diner)),-170,-204);
      // Hanging shop sign with a steaming bowl
      const a=open>=0?sin(open*8)*Math.exp(-open*.47)*.29:.025*sin(t*1.9);
      place(0,-166,()=>{
        Pixel.ctx.rotate(a);
        for(let i of [-27,27]){line(i,0,i,24,ink,3);line(i,0,i,23,gold);}
        box(-56,9,113,45,8,ink);box(-53,11,107,40,7,gold);box(-50,13,101,36,6,'#6d2e38');
        box(-48,15,97,32,5,'#482147');ell(0,33,18,10,'#ed763c');rect(-21,20,43,12,'#482147');
        rect(-20,30,40,4,lit);rect(-12,35,21,3,gold);rect(-10,42,21,2,lit);
        for(let i of [-7,0,7])path([i,27,i+2,24,i,21,i+1,18],lit,2);
        star(-34,31,.86);star(34,31,.86);
        if(open>0)for(let i=-3;i<=3;i++)dot(i*13,50,2,sin(i+t*6)>0?lit:'#ff9347');
      });
      for(let k of [-1,1]){
        const w=round(26*(1-u));if(w<2)continue;
        place(0,0,()=>{
          rect(26-w,-61,w,60,'#104062');
          for(let i=0;i<w-2;i+=5)rect(26-w+i,-59,3,57,'#297b83');
          rect(26-w,-60,2,59,gold);if(w>7)dot(31-w,-27,2,gold);
        },1,k<0);
      }
      if(u>0)alpha(u,()=>{halo(0,-37,70,'#ffb63481');rect(-25,-3,50,3,lit);});
      if(g.delivered)Ocean.bell(-78,-47,t,1.08,a*1.7);
      if(open>0)for(let k=0;k<2;k++){
        const d=open-1.06-k*.79;
        if(d<=0||d>3.18)continue;
        alpha(Tide.clamp((3.18-d)*3,0,1),()=>Crew.diver(k?'scout':'guest',212-d*69,-1,t,'walk',-1,.87,d*15));
      }
    });
  }
  function building(name,x,y){
    const [w,h,draw]={home:[240,208,home],tower:[168,211,tower],hull:[310,210,hull]}[name];
    sprite(memo(name,w,h+2,()=>place(w/2,h,draw)),x-w/2,y-h);
  }
  return {cabin,building,restaurant,windowAt,boards,bolt,wheel,lamp};
})();
