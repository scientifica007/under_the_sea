// Ten short illustrated bookends. A page can only open once its story gate is true.
(()=>{
const {rect,box,ell,dot,poly,line,path,place,grad,halo,glint,bubble,rng}=Pixel;
const {icon,packageAt,snailMail,van,lanternFish,skyCity,radio,sub,outlet,arm,interior,desk,arch}=VoyageArt;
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
    hull();cast('pilot',90,132,2.55);ell(199,121,42,9,ink);ell(199,116,38,9,'#fc795e');ell(199,113,34,6,'#7b3f51');
    for(let i=0;i<6;i++)bubble(202+i*16,93-i*14,3+i*2);glint(211,96,3,cream);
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
    deep();floor();radio(69,128,1,0,1.65);radio(247,128,2,1,1.65);
    halo(160,55,61,'#ffab7a80');snailMail(160,55,1.95,true);glint(194,30,4,cream);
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
    hull();radio(66,131,1,1,1.63);radio(249,131,2,0,1.72);
    poly([157,14,127,76,152,76,139,121,190,56,164,56,179,14],ink);
    poly([161,19,135,71,157,71,149,102,182,61,157,61,173,19],gold);sparkle(47,14);
  },
  signal(){
    hull(true);cast('pilot',66,133,2.4);halo(216,67,88,'#85ffdf88');
    cast('pet',216,83,2.14,-1);bubble(216,67,49);glint(251,33,5,cream);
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
    meadow();cast('anchor',70,131,2,1,'wave');cast('sound',244,131,2,-1,'wave');
    Ocean.rock(142,119,30,0);box(167,94,42,30,5,ink);rect(170,97,36,23,'#b56747');rect(180,89,16,6,ink);
    glint(151,95,4,cream);sparkle(45,19);
  },
  feast(){
    hull();cast('chef',50,133,1.91,1,'wave');cast('pilot',157,133,2.48,1,'wave');cast('pet',251,134,2.33,-1);
    sparkle(77);snailMail(239,43,1.22);glint(257,32,4,cream);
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
  mail:[page('office','مكتب تحت الأمواج','الخريطة مطفأة. تساعدك ساندي في تشغيل آلتي الختم.'),
    page('seals','لكل طرد توأم','التقط الطرد بفقاعة ودوّر الختم. حين يتشابه الرمزان أرسل فقاعة أخرى.')],
  found:[page('power','بطارية من منافس!','شغّلتَ آلتي الختم. وبطارية بلانكتون أعادت النور إلى الخريطة.'),
    page('signal','إشارة من القاعة الأخيرة','تبع غاري طردًا هاربًا فحبسته فقاعة! وجدته كارين خلف ثلاثة أقفال.')],
  zero:[page('belts','الطرد صفر','ملصق على ظهرك! الآلة تظنّك طردًا. اعبر عند الإشارة الخضراء وأوقف السير.'),
    page('codes','ثلاثة أختام','طابق الطرود والأنابيب. عندما تضيء الأقفال الثلاثة حرّر غاري بفقاعة.')],
  homecoming:[page('sailing','عدنا معًا!','أصلحتَ البريد وأنقذت غاري، وعادت بكما الغواصة إلى الحي.'),
    page('returned','كل شيء في مكانه','عادت حقيبة شفيق. وبسيط يربط صخرته كي لا تسافر في إجازة أخرى!'),
    page('feast','اكتملت المغامرة!','أعدّ مستر سلطع مفاجأة لغاري. زُر المطعم أو عُد لاستكشاف أسرار الأعماق.')],
  draw(ctx,id){
    if(!Object.hasOwn(art,id))return original(ctx,id);
    Pixel.set(ctx);art[id]();
    for(const x of [0,317])rect(x,0,3,144,cream);
    for(const y of [0,141])rect(0,y,320,3,cream);
  }
});
})();
