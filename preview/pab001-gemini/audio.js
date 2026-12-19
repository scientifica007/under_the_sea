// One-shot synthesised effects only. First audio is unlocked by a user gesture.
const Sound=(()=>{
  let ac,muted=false;
  try{muted=localStorage.getItem('tideMute')==='1';}catch{}
  function ready(){
    if(muted)return;
    try{
      if(!ac){const Audio=window.AudioContext||window.webkitAudioContext;if(Audio)ac=new Audio();}
      if(ac?.state==='suspended')ac.resume().catch(()=>{});
    }catch{}
  }
  function tone(a,b,len,amp,delay=0,type='sine'){
    const now=ac.currentTime+delay,os=ac.createOscillator(),g=ac.createGain();
    os.type=type;os.frequency.setValueAtTime(a,now);os.frequency.exponentialRampToValueAtTime(b,now+len);
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(amp,now+.009);
    g.gain.exponentialRampToValueAtTime(.0001,now+len);
    os.connect(g);g.connect(ac.destination);os.start(now);os.stop(now+len+.015);
  }
  function play(id){
    if(muted||!ac||ac.state!=='running')return;
    switch(id){
      case 'bubble':tone(310,1060,.19,.13);tone(590,1220,.12,.06,.08);break;
      case 'shell':tone(300,640,.32,.12);tone(680,1230,.32,.09,.07);tone(1250,1590,.25,.06,.14);break;
      case 'jump':tone(225,482,.24,.045);break;
      case 'land':tone(135,52,.105,.08,0,'triangle');break;
      case 'page':case 'speak':tone(420,549,.12,.052,0,'triangle');break;
      case 'wood':case 'door':tone(168,61,.29,.099,0,'triangle');tone(127,62,.19,.095,.12,'triangle');break;
      case 'save':case 'collect':tone(620,740,.34,.088);tone(1040,1090,.35,.064,.09);break;
      case 'lose':tone(405,96,.39,.093);tone(252,79,.35,.046,.12);break;
      case 'ring':
        for(const [f,d,a] of [[711,2,.116],[1429,1.3,.07],[1887,.89,.052],[2781,.58,.035],[3457,.21,.018]])tone(f,f*.998,d,a);
        break;
    }
  }
  function toggle(){
    muted=!muted;
    try{localStorage.setItem('tideMute',muted?'1':'0');}catch{}
    if(!muted){ready();play('bubble');}else if(ac)ac.suspend().catch(()=>{});
  }
  return {play,ready,toggle,get muted(){return muted;}};
})();
