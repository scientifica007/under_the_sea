// Ten short illustrated bookends. A page can only open once its story gate is true.
(()=>{
const {rect,box,ell,dot,poly,line,path,place,grad,halo,glint,bubble,rng,alpha}=Pixel;
const {icon,packageAt,snailMail,van,lanternFish,skyCity,radio,remotePortrait,sub,outlet,arm,interior,desk,arch}=VoyageArt;
const ink='#141933',gold='#ffcc6a',cream='#fff4b9',mint='#74ffd6',rose='#ff718a';
const original=StoryCards.draw;
const cast=(id,x,y,s=2,face=1,state='idle')=>{
  ell(x,y,16*s,2*s,'#10143770');SliceCast.draw(id,x,y,1.5,state,face,s,4);
};
function sparkle(seed=48,n=30){
  const r=rng(seed);for(let i=0;i<n;i++){
    const x=6+r(306),y=7+r(80),c=[gold,rose,mint,cream][i%4];
    if(i%4===0)glint(x,y,2,c);else rect(x,y,3,3,c);
  }
}
function deep(){place(0,-75,()=>skyCity(320,120,4));}
function meadow(){
  rect(0,0,320,144,grad(0,144,['#f698a0','#995d94','#465087']));
  halo(173,0,136,'#fff09ca0');
  for(let i=0;i<6;i++)Ocean.branch(i*60+10,145,40+i%3*18,i%5,91+i);
  for(let i=0;i<8;i++)bubble(17+i*40,22+(i*49%80),2+i%5);
  rect(0,125,320,19,'#294264');rect(0,125,320,4,'#ffa77f');
}
function hull(emergency=false){place(0,-86,()=>interior(320,0,2,emergency));}
// Narrative-specific environments: the same warm home and restaurant motifs as the playable world.
function room(kind){
  const home=kind==='home',wood=home?'#906959':'#a25a3b',trim=home?'#d4ad81':'#f0b66c';
  rect(0,0,320,144,grad(0,144,home?['#385a77','#6c9ba2','#385367']:['#604049','#bd7650','#60404c']));
  for(let x=8;x<320;x+=25){rect(x,0,2,111,'#24384d55');rect(x+2,0,1,111,'#f3dca533');}
  halo(home?225:160,20,110,home?'#b5e9e04f':'#ffce7c70');
  Buildings.windowAt(home?235:76,38,24,true);
  if(home){
    box(18,30,58,80,7,ink);box(21,33,52,74,6,wood);rect(26,39,42,62,'#b78a65');
    line(35,40,35,98,'#805448',2);dot(62,71,3,cream);
    box(125,82,62,29,4,ink);box(128,84,56,25,3,'#c08767');rect(131,87,50,4,trim);
  }else{
    for(const x of [128,192,256]){line(x,0,x,18,ink,2);box(x-13,17,26,10,4,ink);rect(x-10,19,20,5,cream);halo(x,30,35,'#ffe19c44');}
    Buildings.boards(193,53,110,35,12);box(202,57,34,15,3,ink);rect(205,60,28,9,'#62b7af');
  }
  rect(0,110,320,34,wood);rect(0,110,320,3,trim);
  for(let x=-25;x<320;x+=27)line(x,113,x+20,144,'#4c4258',1);
  for(let y=124;y<144;y+=11)rect(0,y,320,1,'#49394a77');
}
function reunionStreet(){
  rect(0,0,320,144,grad(0,144,['#58c4c6','#39899c','#285376']));
  halo(166,-5,125,'#d7ffe17a');
  for(let j=0;j<7;j++)Ocean.branch(10+j*53,113,22+j%3*9,j%5,61+j,'#438b90');
  place(39,113,()=>Buildings.building('home',0,0),.48);
  place(280,113,()=>Buildings.building('tower',0,0),.48);
  rect(0,113,320,31,'#3e657e');rect(0,113,320,4,'#e8ce96');
  for(let j=0;j<9;j++)rect(5+36*j,122,24,2,'#91a5a0');
}
function frameFocus(x,y,r,c){halo(x,y,r,c);for(let i=0;i<8;i++){const q=i*Math.PI/4;glint(x+Math.cos(q)*r*.77,y+Math.sin(q)*r*.77,2+i%2,cream);}}
function floor(){
  rect(0,126,320,18,ink);rect(0,126,320,4,gold);
  for(let i=0;i<320;i+=16)rect(i,131,10,3,'#7b4264');
}
function beams(cx,cy,c){
  for(let i=0;i<12;i++){const u=Math.PI*i/6,C=Math.cos(u),S=Math.sin(u);
    line(cx+C*47,cy+S*47,cx+C*54,cy+S*54,c,2);
  }
}
function roll(x,y,s=1){
  place(x,y,()=>{box(-17,-23,35,47,5,ink);rect(-14,-20,29,40,'#df9053');
    rect(-12,-18,25,14,ink);dot(-6,-11,4,mint);dot(7,-11,4,mint);
    rect(-11,0,23,12,'#884048');for(let i=0;i<3;i++)rect(-8,2+i*3,17,1,ink);dot(8,16,2,rose);
  },s);
}
function page(art,title,text){return {art,title,text}}
StoryCards.ending[1].title='مكافأتك أول دليل!';
StoryCards.ending[2]=page('horizon','مصعد إلى الأعماق','ماذا يفعل صوت غاري في تسجيل ساندي؟ انزل بالمصعد بعد الحقول لتتبع الصوت.');
const art={
  dispatch(){
    meadow();cast('anchor',57,129,2.1,1,'wave');cast('sound',260,130,2.1,-1);
    bubble(134,48,31);Ocean.rock(134,53,20,1);bubble(204,65,26);packageAt(204,65,1,1.2);
    glint(113,22,5,cream);glint(226,80,4,cream);
  },
  bowl(){
    room('home');cast('pilot',94,128,2.45,1,'idle');
    halo(200,103,53,'#ffdb8744');ell(203,123,42,7,'#17273e77');
    ell(203,118,36,12,ink);ell(203,115,33,10,'#e66d61');ell(203,111,29,6,'#7b3f51');
    path([180,118,187,123,219,123,226,118],'#ffab83',2);
    for(let i=0;i<6;i++){const x=220+i*16,y=98-i*13;bubble(x,y,3+i%3);if(i%2===0)glint(x-5,y-4,2,cream);}
    // Empty bowl and a rising trail toward the door are the only clues; no Gary in this scene.
    dot(138,47,10,ink);dot(138,47,8,'#fff1b9');path([135,43,138,40,142,43,142,46,138,49,138,51],ink,2);dot(138,54,1,ink);
  },
  friends(){
    meadow();cast('pilot',51,129,2.12,1,'walk');cast('anchor',158,128,2.17,-1,'wave');
    for(let j=0;j<2;j++)Ocean.jelly(235+j*53,59+j*23,1+j,1.38);
  },
  echo(){
    meadow();cast('scout',74,130,2.35,1,'wave');halo(212,70,70,'#ffcf7499');
    roll(212,69,1.75);beams(212,70,cream);bubble(267,96,10);
  },
  night(){
    deep();van(200,50,3,1.65,true);cast('pilot',63,133,2.13);
    glint(215,29,4,cream);glint(293,88,3,mint);
  },
  roof(){
    deep();floor();cast('sound',60,128,2.4);
    lanternFish(230,97,3,1.75);snailMail(162,49,1.58,true);glint(184,26,4,cream);
  },
  suspect(){
    deep();floor();radio(69,128,1,0,1.65,'karen');radio(247,128,2,1,1.65,'plankton');
    frameFocus(160,55,57,'#ffab7a60');snailMail(160,55,1.95,true);glint(194,30,4,cream);
    path([102,80,122,67,130,67],mint,2);path([218,80,198,67,190,67],gold,2);
  },
  ship(){
    deep();place(223,130,()=>Buildings.building('hull',0,0),.65);
    cast('pilot',57,135,2.28,1,'walk');snailMail(224,62,1.1);sparkle(65,9);
  },
  office(){
    hull();cast('scout',53,134,2.2,1,'wave');cast('pilot',262,133,2.2,-1);
    packageAt(134,48,0,1.22,true);packageAt(184,93,1,1.19,true);
  },
  seals(){
    hull();place(0,-88,()=>desk(218,0,0,1,false,true));packageAt(78,72,0,1.72,true);
    glint(105,44,4,cream);path([122,71,153,71,145,62,153,71,145,80],cream,4);
  },
  power(){
    hull();radio(66,131,1,1,1.63,'plankton');radio(249,131,2,0,1.72,'karen');
    halo(160,70,68,'#ffe39c55');
    box(126,34,68,76,7,ink);box(129,37,62,70,5,'#566883');rect(134,43,52,56,'#263a56');
    box(145,26,30,10,3,ink);rect(149,28,22,6,gold);
    for(let i=0;i<4;i++)rect(137,89-i*11,46,8,i%2?mint:'#54c9b1');
    poly([163,45,147,70,160,70,154,91,177,65,165,65,172,45],cream);
    path([126,89,108,89,98,100],gold,3);path([194,89,213,89,222,100],mint,3);sparkle(47,10);
  },
  signal(){
    hull(true);cast('pilot',66,133,2.35);
    box(130,12,176,111,8,ink);box(133,15,170,105,6,'#536c82');box(139,21,158,93,4,'#152d4f');
    halo(218,62,52,'#85ffdf66');cast('pet',218,77,1.72,-1);bubble(218,62,36);
    for(let i=0;i<3;i++){box(181+29*i,94,18,13,2,ink);box(185+29*i,91,10,9,2,rose);dot(190+29*i,101,2,cream);}
    for(let i=0;i<3;i++)rect(143,30+i*7,4,2,mint);glint(248,35,4,cream);
  },
  belts(){
    hull(true);floor();arm(142,124,rose,false,false,1);arm(255,66,mint,true,false,1);
    cast('pilot',52,125,1.97);box(21,76,14,18,2,ink);rect(23,78,10,14,cream);dot(28,84,4,rose);dot(28,84,2,cream);
    glint(16,75,4,cream);glint(289,42,4,mint);
  },
  codes(){
    hull(true);for(let i=0;i<3;i++){outlet(60+100*i,132,i,false,1,.86);packageAt(60+100*i,29,i,.85,true);}
  },
  sailing(){
    deep();sub(212,124,3,1.75);cast('pilot',47,132,1.96,1,'wave');cast('pet',109,130,1.62,-1);sparkle(38,12);
  },
  returned(){
    reunionStreet();cast('anchor',70,130,2,1,'wave');cast('sound',253,130,2,-1,'wave');
    Ocean.rock(144,119,29,0);
    path([132,95,136,105,141,119,150,121,155,104,157,95],ink,5);
    path([132,95,136,105,141,119,150,121,155,104,157,95],gold,2);
    box(140,104,10,8,1,ink);rect(142,106,6,4,cream);
    box(177,94,41,30,5,ink);rect(180,97,35,23,'#b56747');rect(190,89,15,6,ink);
    glint(151,92,4,cream);sparkle(45,11);
  },
  feast(){
    room('diner');cast('chef',65,131,2.05,1,'wave');cast('pilot',172,131,2.35,-1,'wave');cast('pet',273,131,1.78,-1);
    // A covered gift is offered, not yet eaten: dinner is still an optional quest.
    ell(116,86,27,5,ink);ell(116,83,24,4,cream);
    poly([95,81,99,68,106,61,126,61,133,68,137,81],ink);
    poly([98,79,102,69,108,64,124,64,130,69,134,79],gold);
    rect(112,57,8,5,ink);rect(114,57,4,3,cream);
    glint(130,64,4,cream);sparkle(77,12);
  }
};
Object.assign(StoryCards,{
  lost:[page('dispatch','بريد بلا عنوان!','أنجزت أول توصيل. لكن صخرة بسيط وحقيبة شفيق طارتا مع الفقاعات!'),
    page('bowl','غاري؟','وجدتَ أثرًا عند الوعاء الفارغ. فقاعات صغيرة تتجه نحو الحقول.')],
  meadow:[page('friends','رفيق في الحقول','بسيط يفتح الطريق. أبعد القناديل بفقاعتك واعبر إلى ساندي.'),
    page('echo','أين جهاز التسجيل؟','فقدت ساندي جهازها. أعِده إليها، لعلّه التقط صوت غاري!')],
  deep:[page('night','آخر حافلة إلى السفينة','هنا روك بوتوم. صوت الحافلة يشبه الصافرة في التسجيل!'),
    page('roof','تذكرة فوق السطوح','رآها شفيق تلمع في الأعلى. اقفز على السطوح أو اطلب المساعدة من السمكة.')],
  wire:[page('suspect','خطأ صغير جدًا!','تضارب العنوانان! أرسلت الآلة كلّ ما يحمل ملصقًا إلى سفينة البريد القديمة.'),
    page('ship','مفتاح البريد','فتحت كارين باب السفينة. في الداخل آلة قديمة تتذكّر وجهة كل طرد.')],
  mail:[page('office','مكتب تحت الأمواج','توقفت خريطة البريد الإلكترونية عن العمل. ستساعدك ساندي في تشغيل آلتي الختم لإعادتها إلى العمل.'),
    page('seals','لكل طرد توأم','التقط الطرد بفقاعة ودوّر الختم. حين يتشابه الرمزان أرسل فقاعة أخرى.')],
  found:[page('power','بطارية من منافس!','شغّلتَ آلتي الختم. وبطارية بلانكتون أعادت النور إلى الخريطة.'),
    page('signal','إشارة من القاعة الأخيرة','وجدت كارين غاري على شاشة المراقبة! تحبسه فقاعة خلف ثلاثة أقفال.')],
  zero:[page('belts','الطرد صفر','ملصق على ظهرك! الآلة تظنّك طردًا. اعبر عند الإشارة الخضراء وأوقف السير.'),
    page('codes','ثلاثة أختام','طابق الطرود والأنابيب. عندما تضيء الأقفال الثلاثة حرّر غاري بفقاعة.')],
  homecoming:[page('sailing','عدنا معًا!','أصلحتَ البريد وأنقذت غاري، وعادت بكما الغواصة إلى الحي.'),
    page('returned','كل شيء في مكانه','عادت حقيبة شفيق. وبسيط يربط صخرته كي لا تسافر في إجازة أخرى!'),
    page('feast','اكتملت المغامرة!','ينتظر غاري مفاجأة من مستر سلطع! زُر المطعم، أو عُد لاستكشاف أسرار الأعماق.')],
  draw(ctx,id){
    if(!Object.hasOwn(art,id))return original(ctx,id);
    Pixel.set(ctx);art[id]();
    for(const x of [0,317])rect(x,0,3,144,cream);
    for(const y of [0,141])rect(0,y,320,3,cream);
  }
});
})();
