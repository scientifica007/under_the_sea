const StageBase=(function makeArt(Pixel,Ocean,Crew,Tide){
 const {place,rect,box,ell,dot,line,path,poly,halo,glint,bubble,alpha,round,memo,sprite,grad,rng}=Pixel;
 const {sea,motes,bank,grass,branch,rock,jelly,pearl,star,sponge}=Ocean,ink='#111738',colors=['#ff9cda','#83f4ed','#ffcb72'];
 function shape(a,col){poly(a,col);path([...a,a[0],a[1]],ink);}
 function sign(x,y,on){line(x,y,x,y-50,ink,5);line(x,y,x,y-50,'#ffce72',2);shape([x,y-49,x+25,y-45,x+19,y-37,x+25,y-30,x,y-34],on?'#34dca7':'#775b9f');if(on)glint(x+8,y-42,3);}
 function cage(c,i,g,t){let {x,y,gate}=c,freed=g.freed[i];place(x,y,()=>{halo(0,-22,40,freed?'#56e8c04a':'#ed65be80');box(-30,-42,61,43,5,ink);box(-28,-40,57,39,4,'#436584');box(-25,-37,51,34,3,'#13264b');if(!freed)jelly(0,-23,t,.84);for(let k=-2;k<=2;k++){rect(k*9-1,-37,3,freed?7:34,'#8099ba');rect(k*9-1,-37,1,freed?7:34,'#c0e7ef');}box(-31,-7,63,9,2,ink);rect(-28,-6,57,4,'#7967a4');box(-9,-10,19,18,3,ink);box(-7,-8,15,14,2,freed?'#28af91':colors[i]);dot(0,-2,3,freed?'#c6ffb5':'#fff8ce');if(!freed)glint(0,-2,round(2+Math.sin(t*5)));});
 if(freed)jelly(x+Math.sin(t+i)*18,y-48-((t*.55+i)%1)*75,t,.73);const h=freed?8:112,Y=c.ground;box(gate-9,Y-h,19,h,2,ink);rect(gate-6,Y-h,13,h,'#496582');rect(gate-4,Y-h,2,h,'#c0cbd8');for(let k=0;k<h;k+=16)rect(gate-9,Y-h+k,19,3,'#a56a8f');if(!freed&&!g.shield(i)){halo(x,y-18,48,'#579eff66');for(let k=0;k<24;k++){const a=k*Math.PI/12;rect(x+Math.cos(a)*35,y-19+Math.sin(a)*32,2,2,'#7acfff');}}if(!freed)for(let k=0;k<c.needed;k++){box(x-9+k*11,y+7,9,4,1,ink);rect(x-8+k*11,y+8,7,2,k<g.hits[i]?'#8cffb0':'#9b607e');}}
 function crystal(x,y,s,t){place(x,y,()=>{halo(0,-18,32,'#9a6bff70');shape([-10,0,-13,-19,-5,-34,5,-29,12,-9,6,0],'#644fa8');poly([-5,-34,0,-20,-3,0,-10,0,-13,-19],'#9c88e8');poly([-5,-34,5,-29,12,-9,0,-20],'#c1bcff');glint(-4,-27,round(1+Math.sin(t*3)*1.5),'#e5deff');},s);}
 function machine(x,y,t){place(x,y,()=>{halo(0,-55,75,'#57ffae45');box(-48,-95,97,96,8,ink);box(-44,-91,89,88,6,'#385575');box(-38,-83,77,75,5,'#1d3456');for(let k=-2;k<=2;k++){box(k*14-5,-77,11,29,3,ink);box(k*14-3,-75,7,25,2,'#439a8a');rect(k*14-2,-70+round(Math.sin(t*3+k)*4),5,2,'#b6ffac');}box(-24,-42,49,33,4,ink);box(-21,-39,43,27,3,'#5d427f');rect(-17,-35,35,4,'#9d75bc');for(let k=-1;k<=1;k++)dot(k*12,-24,4,k===0?'#d5ff78':'#ff9d75');line(-35,-95,-35,-122,ink,7);line(-35,-95,-35,-122,'#b88cb1',4);dot(-35,-124,5,'#ffb1ee');line(35,-94,35,-110,ink,7);dot(35,-112,6,'#ffb1ee');for(let k=-1;k<=1;k++)bubble(k*24,-110-(t*17+k*19+50)%52,3);});}
 function hut(x,y){place(x,y,()=>{halo(0,-55,70,'#ffcc8250');box(-77,-76,155,77,8,ink);box(-73,-72,147,70,6,'#956452');for(let k=-65;k<70;k+=12)rect(k,-68,2,64,'#663f44');shape([-90,-75,-65,-99,65,-99,90,-75],'#b24e4e');rect(-65,-94,130,4,'#ffd278');box(-19,-56,39,56,4,ink);box(-16,-53,33,52,3,'#355d79');for(let X of [-48,48]){ell(X,-41,17,19,ink);ell(X,-41,14,16,'#e1bb77');ell(X,-41,11,13,'#6bcde1');rect(X-6,-49,3,7,'#effffd');line(X,-53,X,-29,ink,2);}});}
 return {cage,crystal,machine,sign,shape};
})(Pixel,Ocean,Crew,Tide);
const Stage=(function newArt(Pixel,Ocean,Crew,Tide,Base){
 const {place,rect,box,ell,dot,line,path,poly,halo,glint,bubble,alpha,round,memo,sprite,grad,rng}=Pixel;
 const {sea,motes,bank,grass,branch,rock,jelly,pearl,star,sponge}=Ocean,ink='#101638';
 const {cage,crystal,machine,sign,shape}=Base;
 const zone=x=>Tide.sections.filter(a=>x>=a).length;
 const themes=[['#1b7892','#e1aa74'],['#1e8292','#eab786'],['#224e71','#aa7767'],['#3b286f','#9d80c9'],['#246678','#f1ad79'],['#225b60','#8cb49c'],['#286f91','#a5d6a3']];
 function arrow(x,y,up=false){box(x-16,y-34,33,20,2,ink);rect(x-14,y-32,29,16,'#ad6546');rect(x-14,y-31,29,2,'#f7c582');line(x,y-14,x,y,ink,4);line(x,y-14,x,y,'#cf9a58',2);if(up){path([x-7,y-20,x+5,y-29,x+5,y-23], '#fff7c9',2);}else{line(x-8,y-24,x+8,y-24,'#fff7c9',2);path([x+3,y-29,x+8,y-24,x+3,y-19],'#fff7c9',2);}}
 function key(x,y,t){halo(x,y,32,'#ffdc6e85');place(x,y+Math.sin(t*3)*3,()=>{ell(-7,0,7,7,ink);ell(-7,0,5,5,'#ffc849');ell(-7,0,2,2,'#3d3159');box(-2,-2,17,5,1,ink);rect(-1,-1,14,3,'#ffdc77');rect(8,1,3,5,'#ffc849');rect(12,1,3,4,'#ffc849');glint(-9,-5,2);});}
 function relay(r,on,t){place(r.x,r.y,()=>{halo(0,-13,38,on?'#54e8ba66':'#ffa8647a');box(-15,-32,31,34,3,ink);box(-13,-30,27,30,2,'#756181');rect(-10,-26,21,9,'#2c415b');for(let i=-1;i<=1;i++)dot(i*6,-22,2,on?'#a6ffbd':'#ffb66c');box(-7,-7,15,13,2,ink);box(-5,-5,11,9,1,on?'#42c897':'#e5a557');dot(0,-1,3,on?'#e0ffbb':'#fff1a0');if(!on)glint(0,-1,2+round(Math.sin(t*4)));line(-11,-31,-11,-46,ink,4);line(-11,-31,-11,-46,'#d5a67b',2);dot(-11,-47,3,'#fb9a94');});}
 function vent(g,i,t){const v=Tide.vents[i],s=g.vent(i).phase;place(v.x,v.y,()=>{halo(0,-8,38,s==='surge'?'#ff9858a0':s==='warn'?'#ffc34c80':'#64e0bb40');rock(-18,2,13,1);rock(17,1,13,1);box(-14,-12,29,14,3,ink);box(-12,-10,25,10,2,'#a46565');rect(-9,-10,19,3,'#ffbb76');ell(0,-9,9,3,'#1c2445');dot(17,-19,4,ink);dot(17,-19,3,s==='calm'?'#79ffc2':s==='warn'?'#ffce69':'#ff7068');
 if(s==='surge'){for(let k=0;k<21;k++){const z=(t*94+k*11)%110,X=Math.sin(k*4+t*5)*(8+z*.15);alpha(1-z/140,()=>{ell(X,-z-10,4+k%4,7,'#ff926e');ell(X,-z-10,2+k%3,5,'#ffe6ab');});}line(0,-10,0,-107,'#ffeab276',5);}
 else for(let k=0;k<6;k++)bubble(Math.sin(t*3+k)*7,-10-(t*(s==='warn'?25:9)+k*8)%40,1+k%3);
 });}
 function raft(g,t){let x=g.raftX,y=202;place(x,y,()=>{for(let k=-2;k<=2;k++){box(k*14-8,0,18,12,3,ink);box(k*14-6,1,14,9,2,'#9a5b45');rect(k*14-6,1,14,2,'#ffcb80');}box(-40,0,81,5,1,ink);rect(-38,1,77,2,'#f1bc69');for(let X of [-25,25]){box(X-3,-16,7,17,2,ink);rect(X-1,-14,3,14,'#b48263');}line(-25,-14,25,-14,'#d1b27c',2);for(let k=0;k<5;k++)bubble(-38+Math.sin(t+k)*5,12+(t*12+k*6)%18,1);});}
 function plankton(x,y,t,s=1){place(x,y,()=>{let bob=round(Math.sin(t*3));line(-4,-16,-10,-27+bob,ink,2);line(4,-16,10,-27+bob,ink,2);dot(-10,-27+bob,1,'#76c477');dot(10,-27+bob,1,'#76c477');ell(0,-10,6,13,ink);ell(0,-10,5,12,'#55be6a');ell(-2,-13,2,7,'#a0e58b');path([-3,-20,-4,-17,-4,-12],'#d0f2a1');ell(0,-13,4,5,'#ffedb1');ell(1,-13,2,3,'#e74c48');rect(1,-14,1,3,ink);rect(0,-15,1,1,'#fff7d0');path([-4,-19,0,-18,4,-20],ink,2);path([-3,-7,0,-6,3,-8],ink);line(-4,-5,-9,-2,ink,2);line(4,-5,9,-2,ink,2);line(-2,0,-4,0,ink,2);line(2,0,4,0,ink,2);},s);}
 function arch(x,y,t,s=1){place(x,y,()=>{halo(0,-67,70,'#61b8d055');for(let k of [-1,1]){box(k*64-15,-94,31,94,5,ink);box(k*64-12,-91,25,90,4,'#386b83');for(let i=0;i<6;i++){rect(k*64-12,-87+i*14,24,2,'#6fa4a5');rect(k*64-9,-84+i*14,3,10,'#8ebebb');}}
 path([-64,-91,-50,-119,-27,-132,0,-140,27,-132,50,-119,64,-91],ink,23);path([-64,-91,-50,-119,-27,-132,0,-140,27,-132,50,-119,64,-91],'#446f8a',18);path([-64,-96,-50,-124,-27,-137,0,-145,27,-137,50,-124,64,-96],'#80b8b8',3);dot(0,-138,8,ink);dot(0,-138,5,'#9affd7');glint(0,-138,2+round(Math.sin(t*3)));},s);}
 function pipe(x,y,h){box(x-9,y-h,19,h,3,ink);rect(x-6,y-h+3,13,h-4,'#326c75');rect(x-5,y-h+5,3,h-8,'#80b3a2');for(let k=0;k<h;k+=24){box(x-12,y-h+k,25,7,1,ink);rect(x-10,y-h+k+1,21,3,'#bd9275');}}
 function fern(x,y,t,s=1){place(x,y,()=>{let f=round(Math.sin(t*1.7)*3);for(let k=-2;k<=2;k++){let X=k*8+f;path([0,0,k*4,-15,X,-37-Math.abs(k)*4], '#18536a',5);path([0,0,k*4,-15,X,-37-Math.abs(k)*4], '#58ad99',2);for(let j=1;j<=4;j++){let q=j/5,Y=-q*(37+Math.abs(k)*4),A=X*q;line(A,Y,A-7,Y-6,'#4a9f91',2);line(A,Y,A+7,Y-6,'#8bd2a4',2);}}},s);}
 function fieldFlower(x,y,t,k){place(x,y,()=>{let h=18+k%4*8,dx=round(Math.sin(t*2+k)*3);line(0,0,dx,-h,'#2b7978',3);for(let j=0;j<5;j++){let a=j*1.256;ell(dx+Math.cos(a)*5,-h+Math.sin(a)*5,3,3,k%2?'#eb91c9':'#a9e19d');}dot(dx,-h,3,'#f9d394');});}
 function back(w,h,t,cam,z){sea(w,h,t,cam,[.02,.04,.2,.77,.2,.35,.05][z]);const theme=themes[z];alpha(.34,()=>rect(0,0,w,h,grad(0,h,[theme[0]+'70','#12224500','#321b5050'])));
 // Distant scenery scrolls at a different depth from the playable layer.
 let off=cam*.31;
 for(let j=Math.floor(off/220)-1;j<(off+w)/220+1;j++){let x=j*220-off;let r=rng(j+1781);
 if(z===3){const a=[x,-5,x+50,0,x+83,55+r(35),x+117,20,x+170,74+r(26),x+220,0,x+220,-5];poly(a,'#16163c');path(a,'#493875',3);for(let k=0;k<3;k++){let X=x+45+k*64;poly([X,0,X+13,0,X+6,48+r(26)],'#6750a066');}}
 else if(z===2){alpha(.48,()=>{path([x+18,213,x+18,44,x+90,23,x+175,80,x+204,222],'#1a3054',9);line(x+93,218,x+93,18,'#203252',8);line(x+35,70,x+172,70,'#253b5c',4);});}
 else if(z===5){alpha(.45,()=>{box(x+25,52,135,155,8,'#112a42');box(x+33,61,119,139,5,'#28606b');for(let k=0;k<4;k++)rect(x+42+k*26,80,15,78,'#163d58');line(x,44,x+220,44,'#203d56',10);dot(x+160,70,4,'#75bd98');});}
 else if(z===1||z===6){alpha(.52,()=>{for(let k=0;k<3;k++){branch(x+15+k*64,240,65+r(55),k%5,j*31+k,'#266b89');jelly(x+20+k*69+Math.sin(t+k)*10,40+k*40+Math.sin(t*.7+k)*10,t+k,.55);}});}
 }
 }
 function draw(g,w){const t=g.time,cam=round(g.cam),z=g.region;back(w,288,t,cam,z);const view=(x,p=160)=>x>cam-p&&x<cam+w+p;
 place(-cam,0,()=>{
   // Large authored silhouettes establish individual landmarks.
   if(view(220,220))Buildings.restaurant(220,t,{ending:4.5,delivered:true});
   if(view(2110,200))Buildings.building('hull',2110,218);
   if(view(2800,190))arch(2800,218,t,.95);
   if(view(3390,150))arch(3390,122,t,.74);
   if(view(4520,130))arch(4520,218,t,.85);
   if(view(5770,180))machine(5770,218,t);
   if(view(6460,170))machine(6460,218,t);
   if(view(7060,190))machine(7060,218,t);
   if(view(8270,210))arch(8270,218,t,1.26);
   for(const [a,b,y] of Tide.ground){if(b<cam-160||a>cam+w+160)continue;for(let x=a;x<b;x+=140){if(!view(x,180))continue;let width=Math.min(140,b-x),zz=zone(x);sprite(memo('s2r2bank'+x,width,288-y,()=>{bank(0,0,width,x+19,zz===3||zz===5?1:0,288-y);if(zz===5){rect(0,0,width,5,'#587b81');for(let i=0;i<width;i+=18){rect(i,0,8,2,'#c1ba88');dot(i+4,8,1,'#9ed5b8');}}}),x,y);}}
   for(let i=Math.floor(cam/62)-2;i<=(cam+w)/62+2;i++){
     let x=i*62+19,seg=Tide.ground.find(([a,b])=>x>a+10&&x<b-10);if(!seg)continue;let y=seg[2],zz=zone(x),k=(i%7+7)%7;
     if(zz===3){crystal(x,y,.55+k*.09,t+i);if(k%3===0)rock(x+17,y,12,1);}
     else if(zz===5){if(k%3===0)pipe(x,y,47+k*6);else if(k%3===1)rock(x,y,8,1);else grass(x,y,18,0,.04,'#45918b');}
     else if(zz===2){if(k%3===0){box(x-15,y-18,31,18,2,ink);rect(x-13,y-16,27,14,'#835446');path([x-12,y-15,x+12,y-3,x+12,y-15,x-12,y-3],'#c68c63',2);}else grass(x,y,18+k*3,0,Math.sin(t+i)*.15);}
     else if(zz===4){rock(x,y,9+k%4,1);if(k%2===0)grass(x+10,y,25,0,Math.sin(t+i)*.3,'#7ba99a');}
     else{if(k%3===0)fern(x,y,t+i,.7+k*.06);else if(k%3===1)fieldFlower(x,y,t,i);else branch(x,y,29+k*5,k%5,i+71);if(k%4===0)star(x+20,y+3,.8,k%2);}
   }
   for(const [x,y] of [[746,218],[1233,218],[1851,218],[2283,218],[2974,218],[3315,170],[4000,218],[4560,218],[5074,218],[5890,218],[6474,218],[7290,218],[7920,218]])if(view(x))arrow(x,y,[1233,2974,3315,5074,6474].includes(x));
   for(const [x,y] of Tide.checkpoints)if(view(x))sign(x,y,g.spawn[0]>=x);
   if(view(315)){Crew.diver('chef',315,218,t,'idle',g.p.x<315?-1:1);if(!g.briefed)glint(315,153,3);}
   if(view(560))Crew.diver('anchor',560,218,t,'wave',-1,1.05);
   if(view(2140))Crew.diver('sound',2140,218,t,'idle',g.p.x<2140?-1:1);
   if(view(4190))Crew.diver('scout',4190,218,t,'wave',-1);
   if(view(5580))plankton(5580,218,t,1.35);
   if(!g.key&&view(1370))key(1370,150,t);
   if(view(g.raftX,200)){for(let X of [2318,2611]){box(X-5,191,11,95,2,ink);rect(X-3,194,7,91,'#97644a');rect(X-2,195,2,85,'#dda16b');}raft(g,t);}
   Tide.cages.forEach((c,i)=>{if(view(c.x,220))cage(c,i,g,t);});
   Tide.relays.forEach((r,i)=>{if(view(r.x))relay(r,g.relays[i],t);});
   Tide.vents.forEach((v,i)=>{if(view(v.x))vent(g,i,t);});
   if(!g.pearl&&view(3805)){halo(3805,194,36,'#8bcbff9c');pearl(3805,194+Math.sin(t*3)*3,t,1.2);}
   if(view(8320,230)){for(let i=0;i<8;i++){let X=8110+i*46;halo(X,104,29,'#b1a4ff30');jelly(X+Math.sin(t+i)*9,80+Math.sin(t*1.3+i)*30,t+i,.78);}Crew.diver('scout',8320,218,t,g.count===3?'wave':'idle',-1);if(g.count===3)glint(8320,149,4);}
   for(let i=0;i<g.jellyfish.length;i++){let [x,y]=g.jellyfish[i];if(!view(x))continue;halo(x,y,28,'#da6dcd48');jelly(x,y,t,1.22);if(g.stuns[i]){bubble(x,y,18);glint(x,y-23,3);}}
   let p=g.p;if(g.fall<=0){if(p.ground)ell(p.x,p.y,12,2,'#26152eaa');alpha(g.safety>0&&Math.sin(t*23)>.42?.5:1,()=>Crew.diver('pilot',p.x,p.y,t,g.pose,p.face,1,p.step));}
   for(const b of g.bubbles){halo(b.x,b.y,12,'#a7ffff6b');bubble(b.x,b.y,6);}for(const s of g.sparks)alpha(s.life*2,()=>glint(s.x,s.y,round(2*s.life),s.col));
 });
 motes(w,288,t,cam,36);
 // Foreground flora at a faster parallax rate, confined to bottom edge so obstacles remain visible.
 let start=round(cam*1.16);for(let i=Math.floor(start/175)-1;i<=(start+w)/175+1;i++){let x=i*175-start,k=(i%5+5)%5;sprite(memo('s2r2fg'+z+'-'+k,190,76,()=>{rock(32,74,19,2);grass(46,76,37+k*3,2,-.26,'#0b1b3b');if(z===3)poly([85,76,78,41,92,27,106,64,105,76],'#1c1841');else branch(99,76,35+k*4,k,41+k,'#0b1b3b');rock(131,76,25,2);grass(159,78,34,2,.3,'#0b1b3b');}),x-60,224);}
 if(g.fall>0)rect(0,0,w,288,'#082c5552');
 }
 function cover(w,h,t){back(w,h,t,0,3);motes(w,h,t,0,45);let y=round(h*.84),L=round(w*.17),R=round(w*.83),s=w/h<1?.9:1.7;halo(w*.5,h*.43,w*.42,'#235ca966');for(let i=0;i<7;i++)jelly((i%2?R:L)+Math.sin(t*.5+i)*18,h*.12+i*h*.075+Math.sin(t+i)*5,t+i,.9);place(L,y,()=>{bank(-50,0,105,61,0,Math.max(15,h-y));fern(-30,0,t,1.2);branch(32,0,42,4,43);},s);place(R,y,()=>{bank(-50,0,105,33,1,Math.max(15,h-y));crystal(37,0,1.5,t);},s);Crew.diver('pilot',L,y,t,t%6>4?'wave':'idle',1,s);place(R,y,()=>machine(0,0,t),s*.7);}
 return {draw,cover,plankton};
})(Pixel,Ocean,Crew,Tide,StageBase);
const Cover={paint:Stage.cover};
