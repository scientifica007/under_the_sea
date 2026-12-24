/* Illustrated chapter bookends, using canonical game sprites. No external assets. */
const StoryCards=(()=>{
const {rect,box,ell,dot,poly,line,path,place,grad,halo,glint,bubble,rng}=Pixel;
const ink='#20324e',gold='#ffe3a0';
const opening=[
 {art:'home',title:'صباح جميل تحت البحر',text:'استيقظ سبونج بوب في منزله. غاري جائع، واليوم ينتظره عمل جديد!'},
 {art:'job',title:'طلب مستر سلطع',text:'اشترى مستر سلطع آلة توصيل عجيبة. يحتاج إلى سبونج بوب ليساعده في إرسال الطرود.'},
 {art:'mission',title:'مهمتك الأولى',text:'أطعم غاري، ثم اذهب إلى المطعم وساعد مستر سلطع. هيا نبدأ!'}
];
const ending=[
 {art:'happy',title:'أحسنت يا بطل!',text:'تجاوزت العقبات، وساعدت بسيطًا، وأعدت جهاز ساندي.'},
 {art:'clue',title:'مكافأتك: أول دليل!',text:'فرحت ساندي بعودة جهازها. اكتشفتما علامة محطة بريد قديمة. ربما تقودك إلى غاري!'},
 {art:'horizon',title:'مغامرة جديدة تنتظرك',text:'أين ذهب غاري؟ ستقودك المغامرة القادمة نحو محطة البريد القديمة. يمكنك الآن العودة إلى الحي واستكشافه.'}
];
function actor(kind,x,y,scale=2,state='idle',face=1){ell(x,y,20*scale,3*scale,'#14314e66');SliceCast.draw(kind,x,y,1.4,state,face,scale,4)}
function mail(x,y,s=1){place(x,y,()=>{box(-17,-12,34,24,3,ink);rect(-15,-10,30,20,'#f9d49a');path([-15,-10,0,1,15,-10],'#a16f4e',2);path([-15,10,-2,0,15,10],'#bc8b59',1);box(6,-7,6,6,1,'#d16a65')},s)}
function token(x,y){halo(x,y,42,'#ffe38b88');ell(x,y,31,31,'#6d4b4c');ell(x,y,28,28,'#d09b43');ell(x,y,24,24,'#ffe6a0');ell(x,y,21,21,'#e7ba64');mail(x,y,1.1);glint(x-27,y-20,5,gold);glint(x+30,y+19,4,gold)}
function back(kind){const indoor=kind==='home'||kind==='job',horizon=kind==='horizon';rect(0,0,320,144,grad(0,144,indoor?['#365a79','#5f8793','#244b67']:horizon?['#345b84','#263e68','#172947']:['#4bbfc1','#2e8a9c','#244c75']));halo(160,8,115,indoor?'#ffe7b36a':'#c4fff672');if(indoor){for(let i=0;i<320;i+=20)rect(i,0,2,112,'#20365133');rect(0,111,320,33,'#5d606b');rect(0,111,320,4,'#d6b487');for(let i=0;i<320;i+=31)line(i,115,i-12,144,'#354a5b',1);box(137,14,46,46,8,'#1c3651');ell(160,37,19,19,'#c99e6a');ell(160,37,15,15,'#77cbd5');line(150,26,169,47,'#d9f4e8',2)}else{for(let i=0;i<6;i++){let x=12+i*62;Ocean.branch(x,127,34+(i%3)*13,i%5,97+i);bubble(x+14,23+i%3*18,3+i%3)}rect(0,126,320,18,'#305e79');rect(0,126,320,3,'#9fd2bd')}}
function draw(ctx,id){Pixel.set(ctx);back(id);
 if(id==='home'){box(18,82,55,28,5,'#283b53');box(22,77,48,22,5,'#e29d72');rect(23,91,46,7,'#ffddae');actor('pilot',117,120,2.2,'idle',1);actor('pet',238,120,2.2,'idle',-1);ell(211,119,12,5,ink);ell(211,117,10,3,'#e1a271');dot(211,116,3,gold);glint(202,92,4,gold)}
 else if(id==='job'){actor('chef',69,120,2.2,'wave',1);actor('pilot',242,120,2.0,'idle',-1);box(128,52,64,69,8,ink);box(132,56,56,62,6,'#7bb7b7');box(140,63,40,23,4,'#284c6b');mail(160,75,.9);for(let i=0;i<3;i++)dot(145+i*15,96,4,['#d87670','#f1d484','#88e0b8'][i]);bubble(194,35,16);mail(194,35,.65);glint(184,23,3,gold)}
 else if(id==='mission'){actor('pilot',77,127,2.7,'wave',1);bubble(225,62,43);mail(225,62,1.7);glint(196,25,6,gold);glint(270,76,4,gold);for(let i=0;i<5;i++)bubble(142+i*12,103-i*9,3+i%3);poly([146,87,166,87,166,80,181,94,166,108,166,101,146,101],gold)}
 else if(id==='happy'){actor('anchor',58,130,2.0,'wave',1);actor('pilot',158,130,2.4,'wave',1);actor('scout',258,130,2.0,'wave',-1);const r=rng(314);for(let i=0;i<28;i++){let x=12+r(296),y=7+r(36);rect(x,y,3,3,['#ffdc87','#f6a8b3','#a6edca'][i%3])}glint(160,17,8,gold)}
 else if(id==='clue'){actor('pilot',73,130,2.2,'idle',1);actor('scout',253,130,2.2,'wave',-1);token(160,63)}
 else if(id==='horizon'){poly([0,126,0,86,45,54,88,98,125,73,159,112,201,53,250,71,320,40,320,144,0,144],'#293b60');halo(229,63,38,'#f4d49560');box(200,48,60,70,6,'#28374f');box(205,55,50,58,4,'#516481');box(215,76,30,38,4,'#23364f');mail(230,62,.65);actor('pilot',71,130,2.1,'idle',1);for(let i=0;i<6;i++)bubble(109+i*14,111-i*10,3+i%3);glint(259,34,5,gold)}
 else throw Error('unknown story art '+id);
 rect(0,0,320,3,'#f8dca0');rect(0,141,320,3,'#f8dca0');rect(0,0,3,144,'#f8dca0');rect(317,0,3,144,'#f8dca0');
}
return {opening,ending,draw};
})();
