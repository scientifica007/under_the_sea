// Campaign-only pixel artwork. The four original game renderers are untouched.
const CampaignArt=(()=>{
 const {rect,box,ell,dot,poly,path,line,place,grad,halo,glint,bubble,alpha,rng}=Pixel;
 const ink='#14243e',gold='#ffce75',mint='#82f0cf',cream='#fff1c1';
 const themes=[['#67cfc8','#367e9d','#284b71'],['#7999c7','#625a96','#342b68'],['#263c66','#283b67','#171f43'],['#479eac','#336b8e','#233c65']];
 function terrain(w,h,i){
  rect(0,0,w,h,grad(0,h,themes[i]));halo(w*.7,-12,h*.85,i===2?'#7d9eff50':'#d7ffdf68');
  const random=rng(53+i*7);
  for(let n=0;n<16;n++){const x=random(w),y=random(h*.75);rect(x,y,1+(n%2),1,'#b7eed15c');}
  for(let n=0;n<4;n++)poly([n*w/3-18,h,n*w/3+8,h*.58,n*w/3+40,h*.72,n*w/3+68,h],i===2?'#34466d':'#3d6e89');
  poly([0,h-13,w*.22,h-18,w*.45,h-12,w*.7,h-17,w,h-10,w,h,0,h],i===2?'#414568':'#b39574');
  for(let n=0;n<5;n++)Ocean.branch(5+n*w/4,h-8,12+n%3*6,(n+i)%5,40+n+i*9,i===2?'#52668e':null,.7);
  for(let n=0;n<5;n++)bubble(9+n*w/5,9+(n*19)%Math.max(1,h-35),2+n%3);
 }
 function lighthouse(x,y){place(x,y,()=>{halo(0,-40,44,'#ffe59b66');poly([-12,-42,-25,0,25,0,12,-42],ink);poly([-9,-40,-21,-2,21,-2,9,-40],'#658794');for(let k=0;k<3;k++)rect(-10-k*3,-33+k*11,20+k*6,5,'#d78c66');box(-18,-52,37,16,3,ink);rect(-14,-49,29,10,'#ffdc82');rect(-2,-49,3,10,'#567c91');poly([-22,-52,0,-66,22,-52],ink);poly([-17,-53,0,-62,17,-53],'#c67d65');rect(-6,-10,12,10,ink);glint(0,-45,5,cream);});}
 function station(x,y){place(x,y,()=>{halo(0,-20,32,'#86f2cd55');box(-34,-38,68,39,5,ink);box(-30,-34,60,33,3,'#647d8d');box(-26,-30,52,15,3,'#253d58');rect(-21,-26,42,3,mint);for(let i=0;i<3;i++){box(-25+i*19,-9,13,9,2,ink);rect(-23+i*19,-7,9,5,i===1?gold:mint);}for(let i=0;i<2;i++)path([-24+i*48,-39,-24+i*48,-48,-10+i*20,-48],ink,4);});}
 function mail(x,y){place(x,y,()=>{halo(0,-22,35,'#f9e7a550');box(-22,-34,45,29,4,ink);box(-19,-31,39,23,3,cream);path([-18,-29,0,-16,18,-29],'#ac6b55',2);path([-18,-10,-8,-20,0,-16,8,-20,18,-10],'#ac6b55',1);dot(0,-16,4,'#d95663');glint(22,-36,3,cream);});}
 function landmark(i,x,y,s=1){
 place(x,y,()=>{
  if(i===0){place(-25,3,()=>Buildings.building('home',0,0),.27);place(27,-1,()=>place(0,-218,()=>Buildings.restaurant(0,0,{delivered:false,ending:-1})),.23);Ocean.bell(8,-16,1,.75);}
  else if(i===1){for(let j=0;j<4;j++)Ocean.jelly(-30+j*20,-24+(j%2)*14,j,.68);for(let j=0;j<3;j++)Ocean.sponge(-22+j*24,0,j,.6);}
  else if(i===2){lighthouse(12,0);place(-38,1,()=>station(0,0),.63);}
  else{station(5,0);mail(-34,-2);Crew.snail(32,0,0,.65);}
 },s);
 }
 function thumbnail(canvas,i){
  Pixel.set(canvas.getContext('2d'));terrain(144,88,i);landmark(i,72,76,.92);
  if(i===0)Crew.diver('pilot',17,77,0,'wave',1,.62);
  if(i===1)Crew.diver('anchor',116,78,0,'wave',-1,.53);
  if(i===2)glint(120,20,4,cream);
  if(i===3)Crew.diver('pilot',115,79,0,'wave',-1,.59);
 }
 const pts=[[545,158],[393,130],[246,167],[94,132]];
 function map(canvas,state){
  const w=canvas.width,h=canvas.height,c=canvas.getContext('2d');Pixel.set(c);
  rect(0,0,w,h,grad(0,h,['#57b9bf','#326d91','#1d315a']));halo(490,-6,200,'#d4ffe08a');
  for(let i=0;i<8;i++)poly([i*88-60,0,i*88-30,0,i*88+48,h*.65,i*88+14,h*.65],'#c9ffde0b');
  for(let i=0;i<12;i++){let x=i*57-18;poly([x-20,h,x+12,88+i%3*14,x+42,132,x+86,h],'#254b6c');Ocean.branch(x+15,h-8,26+i%4*8,i%5,70+i,'#3e7487');bubble(x+20,24+i*31%68,2+i%4);}
  poly([0,211,84,205,166,218,249,207,331,216,414,204,518,217,640,205,640,h,0,h],'#496580');
  for(let i=0;i<4;i++){
   const [x,y]=pts[i];ell(x,y+5,64,15,'#182e52');ell(x,y,61,13,i===2?'#6a728c':'#c3a47d');ell(x,y-4,56,9,i===2?'#8796a2':'#e2c294');
  }
  for(let i=0;i<3;i++){
   const [x,y]=pts[i],[X,Y]=pts[i+1];
   for(let j=1;j<13;j++){const t=j/13,xx=x+(X-x)*t,yy=y+(Y-y)*t+17*Math.sin(Math.PI*t);dot(xx,yy,2,i<state.completed?gold:'#829aa7');}
  }
  for(let i=0;i<4;i++){
   const [x,y]=pts[i],done=i<state.completed,open=i<=state.completed;
   alpha(open?1:.78,()=>landmark(i,x,y-7,.86));
   const yy=y+22;ell(x,yy,13,13,ink);ell(x,yy,11,11,done?gold:open?mint:'#607c96');
   c.font='bold 13px monospace';c.textAlign='center';c.fillStyle=ink;c.fillText(String(i+1),x,yy+4);
   if(done){glint(x+23,yy-1,4,gold);path([x+15,yy-10,x+18,yy-7,x+24,yy-15],mint,2);}
   else if(!open){box(x+15,yy-9,13,10,2,ink);rect(x+17,yy-7,9,6,'#91a5b2');path([x+18,yy-9,x+18,yy-13,x+24,yy-13,x+24,yy-9],ink,2);}
   else halo(x,yy,24,'#82ffca55');
  }
  Crew.diver('pilot',578,202,0,'wave',-1,.92);Crew.diver('anchor',616,203,0,'idle',-1,.7);
  rect(0,h-4,w,4,'#233f60');
 }
 return {map,thumbnail};
})();