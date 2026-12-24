// The P01 Run still owns the controls, jump trajectory, bubble flight and old rooms.
// "complete" is the A02 clue in v1–4 saves. Only "won" closes the adventure.
const Voyage=(()=>{
  const {Run:Base,clamp,bounds,grounds,ledges}=Delivery;
  const names={home:'المنزل',street:'قاع الهامور',diner:'مطعم مستر سلطع',chase:'مطاردة الصخرة',fields:'حقول القناديل',bottom:'روك بوتوم',station:'البريد الغارق',returns:'قاعة المرتجعات'};
  const symbols=['النجمة','الموجة','الصدفة'];
  const books=['opening','lost','meadow','ending','deep','wire','mail','found','zero','homecoming'];
  const zones=['bottom','station','returns'];
  const milestones=['ticket','scan','lesson','unlock','off','rescue','won'];
  const optional=['lamp','journal','supper','picnic'];
  const gates=[380,720,2140,2410];
  const bays=[1330,1500,1670];
  const ledgeMap=[[505,637,176],[657,778,134],[792,920,92]];
  Object.assign(bounds,{bottom:2160,station:1840,returns:2740});
  Object.assign(grounds,{bottom:[[0,1220,218],[1720,2160,218]],station:[[0,1840,218]],returns:[[0,2740,218]]});
  Object.assign(ledges,{bottom:ledgeMap,station:[[934,1035,176],[1062,1196,134]]});
  const pads={bottom:[112,345,824,1162,1780,1900,2050],station:[95,258,518,792,950,1155,1366,1555,1720],returns:[100,545,948,1110,1330,1500,1670,1900,2250,2560]};
  const numbered=(n,limit)=>Number.isInteger(n)&&n>=0&&n<=limit;
  const count=m=>[1,2,4].filter(b=>b&m).length;
  const first=m=>[0,1,2].find(i=>!(m&(1<<i)));
  const activeZone=s=>zones.includes(s);
  function valid(s){
    const a=s.alpha;
    if(!a||[...milestones,...optional].some(k=>typeof a[k]!=='boolean'))return false;
    if(!numbered(a.sorted,3)||!numbered(a.sent,7)||!numbered(a.wheel,2)||!numbered(a.cargo+1,3))return false;
    if(!Array.isArray(a.seen)||a.seen.some(k=>!books.includes(k)))return false;
    if(!s.complete&&(activeZone(s.scene)||a.ticket||a.lamp||a.scan))return false;
    if(a.scan&&!a.ticket||a.lesson&&!a.scan||a.sorted&&!a.lesson||a.unlock&&a.sorted!==3)return false;
    if((a.journal||s.scene==='station')&&!a.scan||s.scene==='returns'&&!a.unlock)return false;
    if(a.off&&!a.unlock||a.sent&&!a.off||a.rescue&&a.sent!==7||a.won&&!a.rescue)return false;
    if(a.supper&&!a.won||a.picnic&&!a.supper||a.sent===7&&s.sticker)return false;
    const opened=[true,s.missing,s.missing,s.complete,s.complete,a.scan,a.scan,a.unlock,a.unlock,a.won];
    if(a.seen.some(id=>!opened[books.indexOf(id)]))return false;
    if(a.cargo>=0&&(s.scene==='station'?(!a.lesson||a.cargo>1||a.sorted&(1<<a.cargo)):
       s.scene!=='returns'||!a.off||a.sent&(1<<a.cargo)))return false;
    if(activeZone(s.scene)&&!pads[s.scene].includes(a.pad))return false;
    if(s.scene==='bottom'&&a.pad>1162&&!a.ticket)return false;
    if(s.scene==='returns'&&((a.pad>=1110&&!a.off)||(a.pad>=2250&&!a.rescue)))return false;
    return true;
  }
  function initial(){
    return {...Object.fromEntries([...milestones,...optional].map(k=>[k,false])),
      sorted:0,sent:0,wheel:2,cargo:-1,seen:[],pad:112};
  }
  class Adventure extends Base{
    reset(){
      super.reset();
      this.a=initial();this.visits={home:1};this.tries={};this.assists={};
      this.tallies={};this.cardTime=0;this.cardHistory=[];this.flash=null;
      this.travel=0;this.blink=0;this.relay=0;this.follow=85;this.rescueFx=0;this.tubeAge=0;this.tubeHintReason='';
      this.surge=0;this.busClock=0;this.aboard=false;this.lift=0;
      this.startZone=0;this.noticeTTL=0;this.inbound=false;
    }
    get won(){return this.a.won}
    // Derived from existing save flags; collecting all five never gates the finale.
    get souvenirs(){
      const rows=[['pearl','اللؤلؤة',this.secret,'في حقول القناديل، فوق حافة قريبة من الشعاب.'],['postcard','البطاقة البريدية',this.postcard,'فتّش الحي قرب المطعم.'],['lamp','ضوء السمكة',this.a.lamp,'اقترب من السمكة المضيئة في روك بوتوم وأطلق فقاعة نحو ضوئها.'],['journal','الختم القديم',this.a.journal,'في درج الرسائل داخل مكتب البريد الغارق.'],['picnic','عشاء غاري',this.a.picnic,this.a.supper?'قدّم الوجبة لغاري في المنزل.':'زر مستر سلطع ثم عد إلى المنزل.']];
      return rows.map(([id,label,found,hint])=>({id,label,found:!!found,hint:this.won&&!found?hint:null}));
    }
    get souvenirCount(){return this.souvenirs.filter(s=>s.found).length}
    get chapter(){return this.won?'END':this.a.unlock?'A05':this.a.scan?'A04':this.complete?'A03':this.missing?'A02':'A01'}
    get comic(){
      const a=this.a;
      if(this.speech.length)return '';
      const items=[['lost',this.missing],['meadow',this.scene==='fields'],['ending',this.complete],
        ['deep',this.scene==='bottom'],['wire',a.scan],['mail',this.scene==='station'],
        ['found',a.unlock],['zero',this.scene==='returns'],['homecoming',this.won]];
      return items.find(([id,yes])=>yes&&!a.seen.includes(id))?.[0]||'';
    }
    viewCard(id,seconds,skipped,read){
      if(!this.a.seen.includes(id))this.a.seen.push(id);
      this.cardTime+=seconds;
      const entry={id,seconds:+seconds.toFixed(2),skipped,pages:read};
      this.cardHistory.push(entry);this.log('comic',entry);this.record();
    }
    snapshot(){
      const s=super.snapshot(),a=this.a;
      const nearPad=this.nearestPad();
      return {...s,v:5,inbound:this.inbound,alpha:{...a,pad:nearPad,seen:[...a.seen]},visits:{...this.visits},tries:{...this.tries},assists:{...this.assists},failures:{...this.failures}};
    }
    nearestPad(){
      const list=pads[this.scene];if(!list)return 112;
      if(this.scene==='bottom'){
        if(this.p.x<480)return this.p.x<220?112:345;
        if(this.p.x<1050)return this.a.ticket?824:345;
        if(this.p.x<1720)return this.check===1780?1780:1162;
      }
      if(this.scene==='returns'){
        if(!this.a.off)return this.check===545?545:100;
        if(this.p.x>1940&&!this.won)return this.check>=2250?this.check:1900;
      }
      return list.reduce((v,n)=>Math.abs(n-this.p.x)<Math.abs(v-this.p.x)?n:v);
    }
    restore(s){
      if(!s||!Object.hasOwn(bounds,s.scene))return false;
      const modern=s.v===5;
      if(modern?!valid(s):activeZone(s.scene))return false;
      const old=modern?{...s,v:4,scene:activeZone(s.scene)?'fields':s.scene}:s;
      if(!super.restore(old))return false;
      if(modern){
        this.a={...initial(),...s.alpha,seen:[...s.alpha.seen]};
        for(const k of ['visits','tries','assists','failures']){
          for(const [id,n] of Object.entries(s[k]||{}))if(/^[a-z0-9_]{1,25}$/.test(id)&&numbered(n,100000))this[k][id]=n;
        }
        if(activeZone(s.scene))this.enter(s.scene,this.a.pad,false);
        this.inbound=s.inbound===true;
        if(s.scene==='bottom'&&this.a.pad===824)this.p.y=92;
      }else{
        this.inbound=this.complete&&this.scene==='fields'&&s.check!==1950;this.a.seen=['opening'];
        if(this.missing)this.a.seen.push('lost');
        if(this.partner||this.complete)this.a.seen.push('meadow');
      }
      this.events=[];this.log('resume',{from:s.v});return true;
    }
    enter(scene,x,record=true){
      if(record){
        this.log('exit',{to:scene,seconds_here:+(this.elapsed-this.startZone).toFixed(1)});
        this.visits[scene]=(this.visits[scene]||0)+1;
        this.a.cargo=-1;this.travel=.6;
      }
      if(scene==='fields'&&record)this.inbound=x<160&&this.complete;
      super.enter(scene,x,false);
      this.startZone=this.elapsed;this.aboard=false;this.lift=0;this.busClock=0;this.surge=0;
      this.blink=0;this.notice='';this.flash=null;this.follow=x-44;this.rescueFx=0;this.tubeAge=0;this.tubeHintReason='';
      if(scene==='bottom')this.check=x>1220?1780:x>1050?1162:112;
      if(scene==='returns'&&x>900)this.check=x>2200?x:x>1700?1900:948;
      if(record){if(this.visits[scene]>1)this.log('revisit');this.record();this.sound('door');}
    }
    log(type,data={}){
      if(this.tallies)this.tallies[type]=(this.tallies[type]||0)+1;
      if(this.events.length>=400)this.events.shift();
      super.log(type,{chapter:this.a?this.chapter:'A01',...data});
    }
    notify(s,d=2.6){this.notice=s;this.noticeTTL=d}
    reward(tag){
      this.log(tag);this.blink=1;this.sound('collect');this.record();
    }
    miss(id,text){
      const n=this.tries[id]=(this.tries[id]||0)+1;
      this.log('attempt',{id,attempt:n,reason:text});this.notify(text);
      if(n===2){this.assists[id]=1;this.log('assist',{id});}
    }
    get bus(){
      const t=this.busClock%10;
      const u=t<2?0:t<5?(t-2)/3:t<7?1:(10-t)/3;
      const f=.5-.5*Math.cos(Math.PI*u);
      return {x:1260+420*f,y:218-39*Math.sin(Math.PI*f),stop:t<2?'left':t>=5&&t<7?'right':'',phase:t};
    }
    // The first parcel demonstrates the procedure. Subsequent parcels require matching symbols.
    // Assistance returns on a mistake or after 14 active seconds carrying that parcel.
    get tubeGuidance(){
      if(this.scene!=='returns'||this.a.cargo<0||this.a.sent===7)return null;
      if(this.tubeHintReason)return 'assisted';
      return this.a.sent===0?'guided':'independent';
    }
    showTubeHint(reason){
      if(this.tubeHintReason||this.a.cargo<0)return;
      this.tubeHintReason=reason;this.log('tube_hint',{reason,cargo:this.a.cargo});
    }
    get cargoNow(){
      const q=[0,1,2].filter(i=>!(this.a.sent&(1<<i)));
      return q[Math.floor(this.relay/2.6)%q.length]??-1;
    }
    piston(i){
      const slow=this.assists['gate'+i],limit=slow?5.1:3.7;
      const s=(this.surge+i*1.21)%limit;
      return {x:gates[i],up:this.won||(i<2&&this.a.off)||(i>=2&&!this.a.rescue)||s>=1.13,
        warn:s>limit-.82,remain:s<1.13?1.13-s:limit-s,slow};
    }
    get target(){
      if(this.speech.length)return null;
      const p=this.p,a=this.a,x=p.x;
      const near=(n,d=45,y=218)=>Math.abs(x-n)<=d&&Math.abs(p.y-y)<31;
      const offer=(text,id,n)=>[names[this.scene],text,id,n];
      switch(this.scene){
        case 'fields':
          if(this.complete&&near(2320,57))return offer('اركب مصعد الأعماق','dive',2320);
          break;
        case 'bottom':
          if(near(94))return offer('العودة إلى الحقول','surface',94);
          if(!a.ticket&&near(320)||a.scan&&near(1974,31))return offer('اسأل شفيق','friend',a.scan?1974:320);
          if(near(850,57,92))return offer(a.ticket?'افحص التذكرة':'خذ تذكرة الحافلة','ticket',850);
          if(near(990,49)&&!this.lift)return offer('اركب السمكة المضيئة','lift',990);
          if(near(1152))return offer('اقرأ جدول الحافلة','timetable',1152);
          if(near(1900))return offer(a.scan?'اسمع كارين':'حلّل العنوان','scan',1900);
          if(near(2070))return offer(a.scan?'ادخل السفينة':'افحص هوائي كارين أولًا','board',2070);
          break;
        case 'station':
          if(near(84))return offer('إلى مدينة الأعماق','quay',84);
          if(near(252))return offer('اسأل ساندي','lesson',252);
          if(near(790,54)||near(1360,55))return offer('دوّر الختم','rotate',x<1000?790:1360);
          if(near(1140,46)&&!a.journal)return offer('افتح درج الرسائل','journal',1140);
          if(near(1555))return offer(a.unlock?'اسمع بلانكتون':'شغّل الخريطة','map',1555);
          if(near(1740))return offer(a.unlock?'ادخل قاعة الفرز':'ابحث عن غاري على الخريطة','hall',1740);
          break;
        case 'returns':
          if(near(100))return offer('العودة إلى مكتب البريد','desk',100);
          if(near(947)&&!a.off)return offer('أوقف الذراعين','stop',947);
          for(let i=0;i<3;i++)if(near(bays[i]))return offer('أنبوب '+symbols[i],'tube'+i,bays[i]);
          if(near(1900,51)&&!a.rescue)return offer('تفقّد الفقاعة','gary',1900);
          if(near(2600,64))return offer('اركب غواصة الحي','finishRide',2600);
          break;
        case 'street':
          if(this.won&&near(1288,36))return offer('غواصة إلى السفينة','returnRide',1288);
          break;
        case 'diner':
          if(this.won&&near(448,52))return offer(a.supper?'اسمع آخر الأخبار':'خذ عشاء غاري','supper',448);
          break;
        case 'home':
          if(this.won&&near(347))return offer(a.supper&&!a.picnic?'قدّم العشاء':'داعب غاري','picnic',347);
          break;
      }
      return super.target;
    }
    get mission(){
      const a=this.a,x=this.p.x,step=this.won?5:a.unlock?5:a.scan?4:this.complete?3:this.missing?2:1;
      const m=(title,help,at=null,key='E',y=111)=>({step,title,help,at,key,y});
      const t=(title,at)=>m(title,'اقترب واضغط E.',at);
      if(this.won&&['street','diner','home'].includes(this.scene)){
        if(a.picnic)return m('وقت الاستكشاف!',this.scene==='street'?'المطعم والمنزل والحقول والغواصة مفتوحة. اختر وجهتك.':'عد إلى الحي متى شئت. تذكاراتك في الألبوم.');
        if(this.scene==='home')return a.supper?t('قدّم العشاء لغاري',347):t('إلى الحي',443);
        if(this.scene==='diner')return !a.supper?t('هدية من مستر سلطع',448):t('إلى الحي',85);
        return a.supper?t('أوصل العشاء إلى بيتك',135):m('اختياري • مفاجأة لغاري','زر المطعم أو اركب الغواصة لتستكشف.',1180);
      }
      if(this.scene==='fields'&&this.complete&&this.inbound&&x<1970){
        if(this.riding)return m('أنت فوق الصدفة!','عند الرصيف اقفز يمينًا.',1925,'Space');
        if(x>=1550&&x<1900)return m('عد إلى المصعد','انتظر الصدفة ثم اقفز عليها يمينًا.',this.ferryX,'Space');
        if(x>=390&&x<575||x>=1200&&x<1370)return m('اقفز فوق الفجوة','اضغط سهم اليمين مع Space.',x<700?590:1390,'Space');
        if(x>=605&&x<855&&!this.distracted)return m('أبعد القنديل','واجهه واضغط F.',this.jelly.x,'F');
        return t('الطريق إلى المصعد',2320);
      }
      if(this.scene==='fields'&&this.complete&&x>=1970)return this.won?m('استكشاف الحقول','الحي يسارًا، ومصعد الأعماق يمينًا بعد ساندي.'):t('اتبع الدليل إلى مصعد الأعماق',2320);
      if(this.scene==='street'&&this.complete)return m('العودة إلى الدليل','آخر الحي يقود إلى الحقول. المصعد بعد ساندي.',1390);
      if(this.scene==='home'&&this.complete)return t('عُد إلى طريق الحقول',443);
      if(this.scene==='bottom'){
        if(!a.ticket){
          if(this.lift)return m('اصعد مع صديقتك','عند القمة اقفز يسارًا نحو التذكرة.',850,'Space',36);
          if(x>925)return m('طريق السمكة','قف تحت الضوء واضغط E، ثم اقفز يسارًا.',990);
          return m('تذكرة فوق السطوح','اقفز على الدرج أو جرّب المصعد الحيّ إلى اليمين.',850,'Space',34);
        }
        if(this.aboard){
          const left=this.check===1780;
          return m('أنت فوق الحافلة',left?'انتظر الرصيف الأيسر ثم انزل مشيًا.':'انتظر الرصيف الأيمن ثم انزل مشيًا.',left?1162:1780,left?'←':'→');
        }
        if(this.won&&x>=1720)return m('رصيف الأعماق','الحافلة يسارًا تعيدك إلى المصعد، والسفينة على اليمين.');
        if(this.won&&x<1080)return m('استكشاف الأعماق','المصعد يسارًا إلى الحقول، والحافلة يمينًا إلى السفينة.');
        if(x<1720){
          const ready=this.bus.stop==='left';
          return m('حافلة الأعماق',ready?'الضوء أخضر! امشِ حتى منتصف السطح وتوقّف.':this.assists.bus?'الحافلة أبطأ الآن. انتظر الضوء الأخضر.':'انتظر الضوء الأخضر عند الرصيف.',ready?1260:1186,'→');
        }
        if(!a.scan)return t('حلّل التذكرة مع كارين',1900);
        return t(this.won?'استكشف البريد':'اعبر باب السفينة',2070);
      }
      if(this.scene==='station'){
        if(this.won)return m('مكتب البريد','باب الأعماق يسارًا، وقاعة الفرز يمينًا. ابحث عن التذكارات.');
        if(!a.lesson)return t('تعرّف على آلة الأختام',252);
        if(a.sorted===3)return a.unlock?t('إلى قاعة المرتجعات',1740):t('اقرأ الخريطة مع بلانكتون',1555);
        if(a.cargo<0){
          if(!(a.sorted&1))return m('طرد النجمة','وجّه فقاعة إلى الطرد الذهبي.',520,'F');
          return m('طرد الموجة فوق الرفّ','اقفز على الدرج ثم أطلق فقاعة.',1140,'F',61);
        }
        const at=a.cargo?1360:790,match=a.wheel===a.cargo;
        return m('ختم '+symbols[a.cargo],Math.abs(x-at)>58?'اذهب إلى الآلة المضيئة.':match?'تطابق الرمزان! أطلق فقاعة لإرسال الطرد.':this.assists.dial?'اضغط E '+(((a.cargo-a.wheel+3)%3)===2?'مرّتين':'مرّة')+' ثم F.':'اضغط E لتدوير الختم حتى يتطابق الرمزان.',at,match?'F':'E');
      }
      if(this.scene==='returns'){
        if(!a.off){
          const i=x<416?0:x<756?1:-1;
          if(i===-1)return t('أوقف السيور',947);
          const d=this.piston(i);
          return m('اعبر تحت الذراع',d.up&&!d.warn?'✓ اعبر الآن.':d.warn&&d.up?'! سيغلق الذراع. انتظر الدورة التالية.':d.slow?'زادت مهلة العبور. انتظر علامة ✓.':'✕ توقّف حتى تظهر علامة ✓.',d.x+32,'→');
        }
        if(a.sent!==7){
          if(a.cargo<0)return m('التقط طردًا من البكرة','عند البكرة اضغط F. احفظ شكل ختمه.',1110,'F');
          const guidance=this.tubeGuidance;
          if(guidance==='independent')return m('أوصل طرد '+symbols[a.cargo],'ابحث بنفسك عن الأنبوب الذي يحمل الرمز نفسه، ثم اضغط E.');
          return m('أوصل طرد '+symbols[a.cargo],guidance==='assisted'?'هذا هو الأنبوب المطابق. اقترب واضغط E.':'اتبع السهم إلى الأنبوب المطابق، ثم اضغط E.',bays[a.cargo]);
        }
        if(!a.rescue)return m('حرّر غاري','من اليسار أطلق فقاعة نحو غاري.',1900,'F');
        if(this.won)return m('قاعة الفرز','مكتب البريد يسارًا، والغواصة إلى الحي يمينًا.');
        if(x<2450){
          const i=x<2180?2:3,d=this.piston(i);
          return m('رافق غاري إلى الغواصة',d.up&&!d.warn?'✓ اعبرا معًا الآن!':d.warn&&d.up?'! انتظر؛ سيغلق الذراع.':'✕ انتظر علامة ✓. غاري معك.',d.x+38,'→');
        }
        return t('عد مع غاري إلى الحي',2600);
      }
      return {...super.mission,chapter:step};
    }
    action(key){
      if(this.speech.length)return super.action(key);
      const a=this.a,p=this.p,x=p.x,id=this.target?.[2];
      if(key==='shoot'&&this.scene==='station'&&a.cargo!==-1&&id==='rotate'){
        if(p.fire>0)return;
        this.shots++;p.fire=.32;this.sound('bubble');
        const reader=a.cargo===0?790:1360;
        if(Math.abs(x-reader)>58){this.notify('اتبع ضوء الآلة التي تحمل الرمز نفسه');return;}
        if(a.wheel!==a.cargo){this.miss('dial','الختمان مختلفان. دوّر العجلة مرة أخرى.');return;}
        this.flash={x:reader,t:this.t,kind:a.cargo};
        a.sorted|=1<<a.cargo;a.cargo=-1;this.reward('parcel_stamped');
        if(a.sorted!==3)this.tell([['ساندي',a.sorted===1?'تطابق الختم! بقي طرد الموجة فوق الرفّ.':'نجحت! بقي طرد النجمة قرب المكتب الأول.']]);
        else this.tell([['كارين','وصلني التيار. الخريطة تعمل من جديد!']]);
        return;
      }
      if(key!=='use')return super.action(key);
      if(id==='postcard'&&this.won){
        this.postcard=true;this.reward('postcard');this.tell([['سبونج بوب','بطاقة من السفينة! سأضعها في ألبومنا يا غاري.']]);return;
      }
      if(this.won&&id==='after')return this.tell([['ساندي','أحسنت! سأحفظ في جهازي صوت غاري وهو يخرخر.']]);
      if((this.won||a.sent&2)&&id==='squid')return this.tell([['شفيق','عادت حقيبتي. أرجو أن تعود معها ساعة الهدوء.']]);
      if((this.won||a.sent&1)&&id==='patrick')return this.tell([['بسيط','صخرتي تحنّ إلى السفر. وضعت لها حزام الأمان!']]);
      switch(id){
        case 'dive':this.enter('bottom',112);break;
        case 'surface':this.enter('fields',2280);break;
        case 'friend':
          this.tell([['شفيق',this.won?'أعدتَ حقيبتي، والآن أحتاج إجازة من الحافلات!':a.ticket?'حقيبتي سافرت مجانًا، وأنا أدفع ثمن تذكرة!':'رأيت طردًا يتجه إلى السفينة. التذكرة فوقنا. جرّب السطوح أو السمكة!']]);break;
        case 'ticket':
          if(a.ticket){this.notify('لديك تذكرة بالفعل');break;}
          a.ticket=true;this.reward('ticket');
          this.tell([['شفيق','هذا ملصق حقيبتي! عليه رقم رصيف البريد.'],['سبونج بوب','لنستقلّ الحافلة. اعتنِ أنت بالتذاكر!']]);break;
        case 'lift':
          this.lift=4;this.p.x=990;this.p.v=0;this.sound('shell');this.log('fish_lift');break;
        case 'timetable':
          this.tell([['شفيق',a.ticket?'تصعد عندما تصل. وتصل عندما تصعد. جدول دقيق جدًا!':'نحتاج التذكرة أولًا. السمكة على يسارك ترفعك إليها.']]);break;
        case 'scan':
          if(!a.scan){a.scan=true;this.reward('scan');this.tell([['كارين','العنوان المشطوب لمختبر بلانكتون. مَن حوّل طرد المطعم؟'],['بلانكتون','ظننت أنّ فيه الوصفة السرية! والآن ضاعت معدّاتي أنا!']]);}
          else this.tell([['كارين',this.won?'كل طرد في مكانه. حتى الفاتورة.':'اتبع رمز الظرف على باب السفينة.']]);
          break;
        case 'board':if(a.scan)this.enter('station',95);else this.notify('اقرأ التذكرة عند الهوائي');break;
        case 'quay':this.enter('bottom',2020);break;
        case 'lesson':
          if(!a.lesson){a.lesson=true;this.reward('lesson');}
          this.tell(a.sorted===3?[['ساندي','تسمع هذا الخرير؟ تلك أنابيب البريد تعمل مجددًا!']]:
            [['ساندي','التقط الطرد بفقاعة. انظر إلى شكل ختمه.'],['ساندي','دوّر عجلة الآلة حتى ترى الشكل نفسه، ثم أرسل فقاعة!']]);break;
        case 'rotate':
          if(a.cargo<0){this.notify('أحضر طردًا بفقاعة أولًا');break;}
          if(Math.abs(x-(a.cargo===0?790:1360))>58){this.notify('جرّب الآلة الأخرى');break;}
          a.wheel=(a.wheel+1)%3;this.log('dial',{symbol:a.wheel});this.sound('wood');this.record();break;
        case 'journal':
          a.journal=true;this.reward('journal');
          this.tell([['سبونج بوب','رسالة من أول ساعي بريد! «كنا نعرف كل بيت من شكل شرفته».'],['ساندي','احتفظ بختمه. إنه أقدم من السفينة!']]);break;
        case 'map':
          if(a.sorted!==3){this.notify('أعد تشغيل آلتي الختم لقراءة الخريطة');break;}
          if(a.unlock){this.tell([['بلانكتون',this.won?'كل هذا من أجل فاتورة؟!':'الباب مفتوح! أسرعوا إلى غاري.']]);break;}
          a.unlock=true;this.reward('unlock');
          this.tell([['بلانكتون','سأعطيكم بطارية مختبري. أعيدوا لي طردي فقط!'],['كارين','عاد الاتصال! أرى قوقعة في قاعة المرتجعات.']]);break;
        case 'hall':if(a.unlock)this.enter('returns',100);else this.notify('شغّل الخريطة قبل فتح الباب');break;
        case 'desk':this.enter('station',1720);break;
        case 'stop':a.off=true;this.check=948;this.reward('belt_off');
          this.tell([['كارين','أوقفتَ الذراعين! التقط طردًا من البكرة بفقاعة.'],['بلانكتون','أرسله إلى الأنبوب الذي يحمل ختمه. ولا ترسلني أنا!']]);break;
        case 'tube0':case 'tube1':case 'tube2':{
          const n=Number(id[4]);
          if(a.cargo<0){this.notify((a.sent>>n)&1?'وصل هذا الطرد!':'التقط طردًا عند البكرة أولًا');break;}
          if(n!==a.cargo){this.miss('tube','ليس هذا الأنبوب. طردك ما زال معك؛ ابحث عن '+symbols[a.cargo]);this.showTubeHint('mismatch');return;}
          this.log('tube_solution',{cargo:n,guidance:this.tubeGuidance,hint:this.tubeHintReason||null});
          a.sent|=1<<n;if(a.sent===7)this.sticker=false;a.cargo=-1;this.tubeAge=0;this.tubeHintReason='';this.flash={t:this.t,kind:n,x:bays[n]};this.reward('route_'+n);
          this.notify(['عادت صخرة بسيط!','وصلت حقيبة شفيق!','أُرسل صندوق بلانكتون!'][n]);
          if(a.sent===7){
            this.check=1900;this.sticker=false;this.record();
            this.tell([['كارين','انتهى وضع الطوارئ. أزلتُ ملصق الطرد صفر من ظهرك.'],['غاري','مياااو!'],['سبونج بوب','سمعتك! سأفتح فقاعتك بفقاعة صغيرة.']]);
          }
          break;
        }
        case 'gary':this.notify(a.sent===7?'أرسل فقاعة إلى غاري':'أعِد الطرود الثلاثة ليعمل القفل');break;
        case 'finishRide':
          if(!a.rescue){this.notify('غاري ينتظرك!');break;}
          if(!this.won){a.won=true;this.log('reunion');this.sound('ring');}
          this.enter('street',1290);break;
        case 'returnRide':this.enter('returns',2560);break;
        case 'supper':
          if(!a.supper){a.supper=true;this.reward('supper');this.tell([['مستر سلطع','وجبة لغاري على حسابي! لا تخبر المحاسب.']]);}
          else this.tell([['مستر سلطع',a.picnic?'طلب جديد؟ هذه المرة أوصله سيرًا.':'لا تنس عشاء غاري. سيبرد في الطريق!']]);break;
        case 'picnic':
          if(a.supper&&!a.picnic){a.picnic=true;this.reward('picnic');this.tell([['سبونج بوب','طرد واحد، عنوان واحد، وغاري واحد!'],['غاري','مياو!']]);}
          else this.tell([['غاري','خررر… مياو!']]);break;
        case 'finish':
          super.action(key);
          this.tell([['ساندي','اسمع! مواء غاري، ثم صافرة حافلة.'],['ساندي','هذا العنوان مشطوب. وخلفه ختم بريد الأعماق!'],['سبونج بوب','المصعد آخر الحقول. أنا قادم يا غاري!']]);break;
        case 'after':this.tell([['ساندي',this.won?'أحسنت! لن أنسى صوت غاري على جهازي.':'المصعد على يمينك، والحي على يسارك.']]);break;
        default:super.action(key);
      }
    }
    lose(reason){
      const scene=this.scene;
      if(!activeZone(scene)){
        super.lose(reason);
        if(this.failures[scene]===2){this.assists[scene]=1;this.log('assist',{id:scene});}
        this.noticeTTL=2.5;this.record();return;
      }
      if(this.scene==='bottom')reason='bus';
      this.miss(reason,reason==='bus'?'الحافلة تعود. انتظرها على الرصيف.':'انتظر الضوء الأخضر قبل العبور.');
      this.failures[scene]=(this.failures[scene]||0)+1;
      this.log('retry',{reason});this.sound('lose');this.aboard=false;this.bubbles=[];
      const x=this.check;
      Object.assign(this.p,{x,y:218,v:0,vy:0,ground:true,coyote:.1,buffer:0});
      this.safe=.58;this.follow=x-37;this.surge=.2;
      if(scene==='bottom')this.busClock=x<1500?9.2:4.2;
      this.record();
    }
    projectiles(){
      const a=this.a;
      for(const b of this.bubbles){
        const hits=(x,y,w=23,h=24)=>Math.abs(b.y-y)<h&&
          (Math.abs(b.x-x)<w||b.life>1.11&&Math.abs(this.p.x-x)<w);
        if(this.scene==='bottom'&&!a.lamp&&hits(988,195,17)){
          a.lamp=true;b.life=0;this.reward('lamp');this.notify('اكتشفت ضوء السمكة الصغير!');
        }
        if(this.scene==='station'&&a.lesson&&a.cargo<0){
          for(const [i,x,y] of [[0,520,195],[1,1140,114]]){
            if(!(a.sorted&(1<<i))&&hits(x,y)){
              b.life=0;a.cargo=i;this.reward('pickup_'+i);this.notify('حملت طرد '+symbols[i]);break;
            }
          }
        }
        if(this.scene==='returns'&&a.off){
          if(a.sent!==7&&a.cargo<0&&hits(1110,193,45)){
            a.cargo=this.cargoNow;b.life=0;this.tubeAge=0;this.tubeHintReason='';this.reward('reel_'+a.cargo);this.notify('طرد '+symbols[a.cargo]);
          }else if(a.sent===7&&!a.rescue&&hits(1900,177,39,40)){
            a.rescue=true;b.life=0;this.check=1900;this.follow=1900;this.surge=0;this.rescueFx=1.25;this.reward('rescue');
            this.tell([['غاري','مياو!'],['سبونج بوب','أخيرًا! ابقَ معي. هناك بابان قبل الغواصة.']]);
          }
        }
      }
      this.bubbles=this.bubbles.filter(b=>b.life>0);
    }
    tick(dt,dir=0){
      this.rescueFx=Math.max(0,this.rescueFx-dt);
      if(this.speech.length){if(this.scene==='chase')this.travel=Math.max(0,this.travel-dt);super.tick(dt,dir);return;}
      if(this.noticeTTL>0){this.noticeTTL-=dt;if(this.noticeTTL<=0)this.notice='';}
      this.blink=Math.max(0,this.blink-dt);this.travel=Math.max(0,this.travel-dt);
      if(!activeZone(this.scene)){
        const n=this.failures.fields;
        super.tick(dt,dir);
        if(this.scene==='fields'&&n>=2&&this.distracted>0)this.distracted+=.38*dt;
        return;
      }
      const a=this.a,p=this.p,zone=this.scene;
      this.relay+=dt;this.surge+=dt;
      if(this.tubeGuidance==='independent'){
        this.tubeAge+=dt;if(this.tubeAge>=14)this.showTubeHint('active_time');
      }
      const before=this.bus,wasOn=this.aboard;
      const prevX=p.x;
      if(zone==='bottom'){
        this.busClock+=dt*(this.assists.bus?.72:1);
        const bus=this.bus;
        if(wasOn&&p.ground){p.x+=bus.x-before.x;p.y+=bus.y-before.y;}
        if(this.lift>0){
          this.lift-=dt;
          if(p.buffer>0||Math.abs(p.x-990)>40)this.lift=0;
          else{p.y=218-126*clamp((4-this.lift)/1.58,0,1);p.vy=0;p.coyote=.1;p.ground=true;}
        }
      }
      if(zone==='returns'&&!a.off&&p.x>245&&p.x<878&&p.ground)p.x-=dt*42;
      super.tick(dt,dir);
      if(zone==='bottom'){
        if(this.lift>0){p.vy=0;p.ground=true;}
        if(!a.ticket&&p.x>1180)p.x=1180;
        const bus=this.bus;
        const near=Math.abs(p.x-bus.x)<54;
        this.aboard=!!(near&&a.ticket&&p.vy>=0&&p.y>=bus.y-.35&&p.y<=bus.y+6);
        if(this.aboard){
          p.y=bus.y;p.vy=0;p.ground=true;
          if(!wasOn)this.log('board_bus');
        }
        if(!this.aboard&&p.ground){
          const newCheck=p.x>=1720?1780:p.x>=1050&&p.x<=1220?1162:this.check;
          if(newCheck!==this.check){this.check=newCheck;this.record();}
        }
      }
      if(zone==='returns'){
        if(!a.rescue&&p.x>1980)p.x=1980;
        if(!a.off&&p.x>=982)p.x=982;
        if(a.rescue&&!a.won)this.follow+=(p.x-p.face*42-this.follow)*(1-Math.exp(-8*dt));
        for(let i=0;i<4;i++){
          if((i<2&&a.off)||(i>=2&&(!a.rescue||this.won)))continue;
          const d=this.piston(i);
          if(!d.up&&this.safe<=0&&Math.abs(p.x-d.x)<24){
            if(dir<0&&prevX>d.x)this.check=[545,948,2250,2560][i];
            this.lose('gate'+i);return;
          }
        }
        const oldCheckpoint=this.check;
        if(!a.off){if(p.x>455&&p.x<659)this.check=545;else if(p.x<306)this.check=100;}
        if(a.rescue){
          if(p.x>2200&&p.x<2340)this.check=2250;
          if(p.x>2470)this.check=2560;
          if(p.x>1800&&p.x<2045)this.check=1900;
        }
        if(oldCheckpoint!==this.check){this.log('checkpoint',{x:this.check});this.record();}
      }
      this.projectiles();
    }
    diagnostics(){
      return {...super.diagnostics(),version:'0.10.0-beta',chapter:this.chapter,completed:this.won,
        clue_recovered:this.complete,progress:this.snapshot(),scene_visits:this.visits,
        event_counts:this.tallies,retries:this.tries,assistance:this.assists,story_seconds:+this.cardTime.toFixed(2),
        story_cards:this.cardHistory,tube_learning:{guidance:this.tubeGuidance,hint_reason:this.tubeHintReason||null,active_seconds:+this.tubeAge.toFixed(2)},souvenirs:{found:this.souvenirCount,total:5,items:this.souvenirs.map(({id,found})=>({id,found}))},session_scope:'current visit; progression persists locally'};
    }
  }
  Delivery.Run=Adventure;
  return {names,books,bays,symbols,activeZone,count,Adventure};
})();
