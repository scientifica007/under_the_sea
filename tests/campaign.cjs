const assert=require('node:assert/strict'),C=require('../campaign.js');
let s=C.fresh(),n=0;const ok=(v)=>{assert.ok(v);n++};
ok(C.unlocked(s,1));for(const id of [2,3,4,0,5])ok(!C.unlocked(s,id));
ok(C.advance(s,4).completed===0);ok(C.visit(s,3).last===1);
for(let id=1;id<=4;id++){
 s=C.visit(s,id);ok(s.last===id);s=C.advance(s,id);ok(s.completed===id);
 ok(C.advance(s,id).completed===id);ok(C.unlocked(s,id));if(id<4)ok(C.unlocked(s,id+1));
}
for(let id=1;id<=4;id++){ok(C.visit(s,id).completed===4);ok(C.advance(s,id).completed===4);}
ok(C.normalize(JSON.parse(JSON.stringify(s))).completed===4);
for(const bad of [null,{}, {v:1,completed:5},{v:1,completed:-1},{v:2,completed:4},{v:1,completed:'4'}])ok(C.normalize(bad).completed===0);
ok(C.normalize({v:1,completed:1,last:4}).last===2);
ok(C.fresh().completed===0);
console.log('Campaign progression '+n+' checks PASS');