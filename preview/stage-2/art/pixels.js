// Small integer-raster drawing kit. Art is painted at game resolution.
const Pixel = (() => {
  let c;
  const round = Math.round, TAU = Math.PI * 2;
  function set(ctx){ c=ctx; c.imageSmoothingEnabled=false; }
  function layer(w,h,paint) {
    const dest=document.createElement('canvas'), prev=c;
    dest.width=w; dest.height=h;
    set(dest.getContext('2d')); paint(); c=prev; return dest;
  }
  const cache=new Map();
  function memo(key,w,h,f) {
    if(!cache.has(key))cache.set(key,layer(w,h,f));
    return cache.get(key);
  }
  function sprite(canvas,x,y,s=1,flip=false) {
    x=round(x);y=round(y);
    if(flip) {c.save();c.translate(x+canvas.width*s,y);c.scale(-1,1);x=0;y=0;}
    c.drawImage(canvas,x,y,canvas.width*s,canvas.height*s);
    if(flip)c.restore();
  }
  function place(x,y,draw,s=1,flip=false) {
    c.save();c.translate(round(x),round(y));c.scale(flip?-s:s,s);draw();c.restore();
  }
  function alpha(k,fn){ if(k<=0)return;const a=c.globalAlpha;c.globalAlpha=a*Math.min(k,1);fn();c.globalAlpha=a; }
  function rect(x,y,w,h,col) {c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));}
  function box(x,y,w,h,r,col) {
    r=Math.min(r,(w/2)|0,(h/2)|0);
    rect(x+r,y,w-2*r,h,col);
    for(let i=0;i<r;i++) {rect(x+i,y+r-i,1,h-2*(r-i),col);rect(x+w-i-1,y+r-i,1,h-2*(r-i),col);}
  }
  function ell(x,y,w,h,col) {
    x=round(x);y=round(y);w=round(w);h=round(h);
    c.fillStyle=col;
    for(let i=-h;i<=h;i++){
      const j=Math.floor((w+.35)*Math.sqrt(1-(i/(h+.35))**2));
      c.fillRect(x-j,y+i,j*2+1,1);
    }
  }
  function dot(x,y,r,col) {ell(x,y,r,r,col);}
  function line(x,y,X,Y,col,w=1) {
    x=round(x);y=round(y);X=round(X);Y=round(Y);
    const dx=Math.abs(X-x),dy=-Math.abs(Y-y), sx=x<X?1:-1,sy=y<Y?1:-1;
    let err=dx+dy; c.fillStyle=col;
    for(;;){
      c.fillRect(x-(w>>1),y-(w>>1),w,w);
      if(x===X&&y===Y)break;
      let a=err*2;
      if(a>=dy){err+=dy;x+=sx;}
      if(a<=dx){err+=dx;y+=sy;}
    }
  }
  function path(points,col,w=1) {
    for(let i=2;i<points.length;i+=2)line(points[i-2],points[i-1],points[i],points[i+1],col,w);
  }
  function poly(a,col) {
    let top=Infinity,bottom=-Infinity;
    for(let i=1;i<a.length;i+=2){ top=Math.min(top,a[i]);bottom=Math.max(bottom,a[i]); }
    c.fillStyle=col;
    for(let y=Math.ceil(top);y<bottom;y++){
      const xs=[];
      for(let i=0,j=a.length-2;i<a.length;j=i,i+=2) {
        const u=a[i+1],v=a[j+1];
        if((u<=y&&v>y)||(v<=y&&u>y)) xs.push(round(a[i]+(y-u)*(a[j]-a[i])/(v-u)));
      }
      xs.sort((a,b)=>a-b);
      for(let j=0;j+1<xs.length;j+=2)c.fillRect(xs[j],y,Math.max(1,xs[j+1]-xs[j]),1);
    }
  }
  function grad(y,h,stops) {
    const g=c.createLinearGradient(0,y,0,y+h);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;
  }
  function halo(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g);
  }
  function rng(seed) {let m=seed>>>0; return (n=1)=>{m=Math.imul(m,1664525)+1013904223>>>0;return m/4294967296*n;};}
  function glint(x,y,r,col='#fffbd3') {
    rect(x-r,y,2*r+1,1,col);rect(x,y-r,1,2*r+1,col);
    if(r>=3)rect(x-1,y-1,3,3,col);
    if(r>=5){rect(x-1,y-2,3,5,col);rect(x-2,y-1,5,3,col);}
  }
  function bubble(x,y,r=3) {
    const img=memo('b'+r,r*2+3,r*2+3,()=>{
      const d=r+1;
      dot(d,d,r,'#76edfc38');
      for(let i=0;i<r*6.5;i++){
        const a=i/r;
        rect(d+Math.cos(a)*r,d+Math.sin(a)*r,1,1,a<2?'#6ff7f9':a>3&&a<5?'#b2ffff':'#79eefa98');
      }
      ell(d-r*.43,d-r*.58,Math.floor(r/4),Math.floor(r/7),'#edffff');
      if(r>3)rect(d+r*.47,d+r*.48,r/3,1,'#fff8ee');
    });
    sprite(img,x-r-1,y-r-1);
  }
  return {set,get ctx(){return c},round,TAU,layer,memo,sprite,place,alpha,rect,box,ell,dot,line,path,poly,grad,halo,rng,glint,bubble};
})();
