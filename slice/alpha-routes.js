// Full routes driven only by ordinary actions and fixed simulation steps.
// P01's two routes feed these tests their live player state at the first clue.
function alphaRoute(g,extra=false,capture=()=>{}){
  const dt=Delivery.STEP,a=g.a;
  let checks=0;
  const check=(v,n)=>{if(!v)throw Error(n+' '+JSON.stringify([g.scene,g.p.x,g.p.y,g.target,g.mission,g.a,g.check,g.notice,g.speech]));checks++};
  function wait(t,d=0){for(let i=0;i<Math.round(t/dt);i++)g.tick(dt,d)}
  function until(f,d=0,max=19){let i=0;while(!f()&&i++<max/dt)g.tick(dt,d);check(i<max/dt,'timeout '+f)}
  function at(x){const d=x>g.p.x?1:-1;until(()=>d*(x-g.p.x)<=6,d);wait(.29);check(Math.abs(g.p.x-x)<14,'reach '+x)}
  function talk(){while(g.speech.length)g.action('use')}
  function use(id){check(g.target?.[2]===id,'expect '+id);g.action('use');talk()}
  function shoot(t=.45){wait(.32);g.action('shoot');wait(t);talk()}
  function jump(x){g.action('jump');at(x);wait(.68)}
  function card(id){check(g.comic===id,'comic '+id);g.viewCard(id,2,extra,extra?1:2)}
  function saved(){
    const h=new Delivery.Run();check(h.restore(JSON.parse(JSON.stringify(g.snapshot()))),'resume');
    check(h.scene===g.scene&&h.a.sorted===a.sorted&&h.a.cargo===a.cargo&&h.a.sent===a.sent&&h.won===g.won,'progress reload');
    wait(.1);h.tick(dt,0);check(h.p.y<=219,'stable restart');
  }
  function pass(i){
    const x=g.piston(i).x;
    at(x-79);
    until(()=>{const q=g.piston(i);return q.up&&!q.warn&&q.remain>1.5});
    until(()=>g.p.x>=x+51,1);wait(.06);
  }
  function busTrip(dir){
    const from=dir>0?'left':'right',to=dir>0?'right':'left';
    at(dir>0?1193:1747);
    until(()=>g.bus.stop===from&&g.bus.phase%5<.6,0,18);
    at(dir>0?1260:1680);check(g.aboard,'ride bus');
    until(()=>Math.abs(g.bus.x-1470)<4,0,9);check(g.aboard,'mid-air passenger');
    capture('bus',g);
    until(()=>g.bus.stop===to,0,9);at(dir>0?1780:1162);check(!g.aboard,'disembark');
  }
  check(g.scene==='fields'&&g.complete&&!g.won,'clue is not finale');
  for(const id of ['lost','meadow','ending'])if(g.comic===id)card(id);
  at(2320);use('dive');card('deep');at(320);use('friend');
  if(extra){
    at(928);shoot();check(a.lamp,'optional lamp');at(990);use('lift');wait(1.8);
    check(g.p.y<94,'fish elevator');jump(884);
  }else{
    at(457);jump(555);check(g.p.y===176,'roof1');at(619);jump(674);check(g.p.y===134,'roof2');at(766);jump(838);
  }
  check(g.p.y===92,'roof3');capture('rooftops',g);use('ticket');saved();
  if(extra){
    at(1162);
    for(let i=0;i<2;i++){
      until(()=>g.bus.phase>3.4&&g.bus.phase<4.2);
      until(()=>g.tries.bus===i+1,1,2.5);wait(.2);
    }
    check(g.assists.bus&&g.p.x<1220,'adaptive bus');
  }
  busTrip(1);at(1900);use('scan');card('wire');saved();at(2070);use('board');card('mail');
  at(252);use('lesson');at(448);shoot();check(a.cargo===0,'fetch star');saved();
  at(790);capture('station',g);
  if(extra){shoot();shoot();check(a.cargo===0&&g.assists.dial,'recover bad stamp');}
  use('rotate');shoot();check(a.sorted===1,'stamp one');saved();
  at(900);jump(983);at(1016);jump(1089);check(g.p.y===134,'upper shelf');shoot();
  check(a.cargo===1,'fetch wave');capture('shelf',g);
  at(1360);use('rotate');shoot();check(a.sorted===3,'stamp both');saved();
  if(extra){at(1140);use('journal');check(a.journal,'old mail');}
  at(1555);use('map');card('found');at(1740);use('hall');card('zero');
  if(extra){
    for(let i=1;i<=2;i++){
      at(310);until(()=>!g.piston(0).up&&g.piston(0).remain>.92);
      until(()=>g.tries.gate0===i,1,2.5);wait(.28);
    }
    check(g.assists.gate0,'adaptive arm');
  }
  capture('belts',g);pass(0);pass(1);at(948);use('stop');saved();
  for(let n=0;n<3;n++){
    at(1110);shoot();const k=a.cargo;check(k>=0,'capture rotating mail');
    if(extra&&n===0){const wrong=(k+1)%3;at(Voyage.bays[wrong]);use('tube'+wrong);check(a.cargo===k&&!a.sent,'wrong chute retains cargo');}
    at(Voyage.bays[k]);capture('tubes',g);if(n===1)capture('tube-second',g);use('tube'+k);
    check(Voyage.count(a.sent)===n+1,'restore outlet');saved();
  }
  check(a.sent===7&&!a.rescue&&!g.sticker,'sticker removed');
  at(1820);capture('gary',g);shoot(.5);check(a.rescue&&!g.won,'rescue is not the end');check(g.rescueFx>0&&g.rescueFx<=1.25,'rescue visual cue starts on success');capture('gary-rescued',g);saved();
  pass(2);capture('escape',g);pass(3);at(2600);capture('submarine',g);use('finishRide');card('homecoming');
  check(g.won&&g.scene==='street'&&g.diagnostics().completed,'true ending');saved();
  at(1180);use('diner');at(448);use('supper');at(85);use('street');at(690);use('squid');at(430);use('patrick');
  at(135);use('home');at(347);use('picnic');check(a.picnic,'bonus dinner');capture('reunion',g);
  at(443);use('exit');at(1288);use('returnRide');at(100);use('desk');at(84);use('quay');busTrip(-1);
  at(94);use('surface');check(g.scene==='fields'&&g.won&&!g.comic,'free travel after ending');saved();
  check(a.lamp===extra&&a.journal===extra,'secrets optional');
  return {checks,extra,failures:g.failures,simulation_seconds:Math.round(g.elapsed)};
}
