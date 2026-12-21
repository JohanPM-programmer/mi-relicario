/* Escenas del reproductor de Ale.
   Cada escena es un objeto con: pal (colores de la interfaz), init(w,h) y draw(ctx,w,h,t).
   Para agregar una escena nueva basta con crear otro objeto y sumarlo a ESCENAS al final. */
(function(){
const DPR=()=>Math.min(window.devicePixelRatio||1,2);
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return [c,c.getContext('2d')]};
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const px=(g,x,y,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,1,1)};
const rc=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function line(g,x0,y0,x1,y1,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0||1;g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1)}
function dgrad(g,x0,y0,w,h,cols){x0|=0;y0|=0;w|=0;h|=0;const id=g.getImageData(x0,y0,w,h),d=id.data,C=cols.map(hx),n=C.length-1;
  for(let y=0;y<h;y++){const tt=y/Math.max(1,h-1)*n,b=Math.min(n-1,Math.floor(tt)),f=tt-b;
    for(let x=0;x<w;x++){const c=(BAY[(y&3)*4+(x&3)]+.5)/16<f?C[b+1]:C[b],k=(y*w+x)*4;d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255}}
  g.putImageData(id,x0,y0)}
function ridge(g,L,base,amp,fr,ph,col){g.fillStyle=col;for(let x=0;x<L;x++){const y=Math.round(base+amp*(Math.sin(x*fr+ph)*.6+Math.sin(x*fr*2.3+ph*1.7)*.3+Math.sin(x*fr*5.1+ph*.3)*.1));g.fillRect(x,y,1,L-y)}}
const ridgeY=(x,base,amp,fr,ph)=>Math.round(base+amp*(Math.sin(x*fr+ph)*.6+Math.sin(x*fr*2.3+ph*1.7)*.3+Math.sin(x*fr*5.1+ph*.3)*.1));
const inE=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
function inT(x,y,a,b,c){const s=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]);const P=[x,y],d1=s(P,a,b),d2=s(P,b,c),d3=s(P,c,a);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))}
function qd(x,y,p0,p1,p2,th){for(let i=0;i<=28;i++){const t=i/28,u=1-t,qx=u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],qy=u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1];if((x-qx)**2+(y-qy)**2<=th*th)return true}return false}
/* sprite con contorno automático */
function spr(w,h,fn,ol){const W2=w+2,H2=h+2,[c,g]=mk(W2,H2),id=g.createImageData(W2,H2),d=id.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const col=fn(x+.5,y+.5);if(col){const v=hx(col),k=((y+1)*W2+x+1)*4;d[k]=v[0];d[k+1]=v[1];d[k+2]=v[2];d[k+3]=255}}
  if(ol){const o=hx(ol),a=i=>d[i*4+3]===255,add=[];for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const i=y*W2+x;if(a(i))continue;if((x>0&&a(i-1))||(x<W2-1&&a(i+1))||(y>0&&a(i-W2))||(y<H2-1&&a(i+W2)))add.push(i)}
    for(const i of add){d[i*4]=o[0];d[i*4+1]=o[1];d[i*4+2]=o[2];d[i*4+3]=254}}
  g.putImageData(id,0,0);return c}
function strSpr(rows,map){const h=rows.length,w=rows[0].length;return spr(w,h,(x,y)=>map[rows[y|0][x|0]]||0)}
function blob(w,h,circles,col,hi){return spr(w,h,(x,y)=>{let inside=false,top=false;for(const [cx,cy,r] of circles){if((x-cx)**2+(y-cy)**2<=r*r){inside=true;if(y<cy-r*.35)top=true}}return inside?(top&&hi?hi:col):0})}
const pxScale=w=>{const D=w*DPR(),k=Math.max(2,Math.round(D/200));return Math.round(D/k)};
function present(c,w,h,buf,glow,amt){c.imageSmoothingEnabled=false;c.drawImage(buf,0,0,w,h);if(!glow)return;
  c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;c.globalAlpha=amt||1;
  c.filter=`blur(${(w/110).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.filter=`blur(${(w/28).toFixed(1)}px)`;c.globalAlpha=(amt||1)*.6;c.drawImage(glow,0,0,w,h);c.restore()}
const tick=o=>t=>{const dt=o.lt==null?0:Math.min(.1,Math.max(0,t-o.lt));o.lt=t;return dt};

/* ---------- Sprites ---------- */
const OL='#3a2433';
function catWalk(f){const B='#f6c896',B2='#e9b27e',S='#df955a',Wt='#fff4e6',P='#ff9fb3',E='#2b1b2e',Bl='#ffc4cf';
  const dx=[[1,-1,-1,1],[0,0,0,0],[-1,1,1,-1],[0,0,0,0]][f],legs=[4,7,14,17],te=[[1.4,1],[2.2,.6],[1.4,1],[.6,1.4]][f];
  return spr(26,17,(x,y)=>{
    if((x|0)===18&&(y|0)===6||(x|0)===21&&(y|0)===6)return E;
    if((x|0)===22&&(y|0)===8)return P;
    if((x|0)===17&&(y|0)===8)return Bl;
    if(inE(x,y,21.6,8.3,2,1.4))return Wt;
    if(inT(x,y,[16.2,4.5],[17.2,.6],[19.4,3.2])||inT(x,y,[20.2,3],[22.8,.6],[23.4,4.8]))return (inT(x,y,[17,3.8],[17.4,1.8],[18.6,3.2])||inT(x,y,[21,3.2],[22.6,1.8],[22.7,4]))?P:B;
    if(inE(x,y,19.8,6.4,4.6,4.1))return (y<3.6&&(x|0)%2===0)?S:B;
    if(inE(x,y,16.8,10.2,2.3,2.8))return Wt;
    if(inE(x,y,11,9,8.4,3.9))return y>11.3?Wt:(y<8.4&&(x|0)%4===1)?S:y>10?B2:B;
    for(let i=0;i<4;i++){if(y<11||y>=16)continue;const lx=legs[i]+dx[i]*(y-11)/4;if(x>=lx&&x<lx+2)return y>=15?Wt:(i===1||i===3)?B2:B}
    if(qd(x,y,[4,8],[-1,6],te,1.15))return (y<4&&y>2.4)?S:B;
    return 0},OL)}
const CATW=[0,1,2,3].map(catWalk);
const CATSLEEP=spr(28,14,(x,y)=>{const B='#f6c896',S='#df955a',Wt='#fff4e6',P='#ff9fb3',E='#4a2c3c';
  if(((x|0)===19||(x|0)===20)&&(y|0)===8)return E;if(((x|0)===23||(x|0)===24)&&(y|0)===8)return E;
  if((x|0)===25&&(y|0)===10)return P;
  if(inE(x,y,24,12.4,2,1.1))return Wt;
  if(inT(x,y,[18,5.8],[18.6,2],[21,4.6])||inT(x,y,[22.4,4.4],[24.6,2],[25.2,6]))return (inT(x,y,[18.7,5],[18.9,3.2],[20.2,4.6])||inT(x,y,[23,4.6],[24.4,3.2],[24.7,5.4]))?P:B;
  if(inE(x,y,21.8,8.6,4.7,4))return (y<6&&(x|0)%2===1)?S:B;
  if(qd(x,y,[2.5,9],[7,15.6],[19,12.8],1.25))return ((x|0)%4<2)?S:B;
  if(inE(x,y,12.5,8.8,11,4.9))return y>12?Wt:(y<7.5&&(x|0)%4===2)?S:B;
  return 0},OL);
const BUN=spr(18,16,(x,y)=>{const B='#fffaf5',Sh='#f0dceb',P='#ffb3c8',E='#3b2433';
  if((x|0)===13&&(y|0)===6)return E;if((x|0)===16&&(y|0)===8)return P;if((x|0)===14&&(y|0)===8)return '#ffd0dc';
  if(inE(x,y,11.2,2.8,.45,2.2)||inE(x,y,13.5,2.6,.45,2.2))return P;
  if(inE(x,y,11.2,2.8,1.1,3.1)||inE(x,y,13.5,2.6,1.1,3.1))return B;
  if(inE(x,y,13,7.2,3.6,3.2))return B;
  if(inE(x,y,2.6,9.4,1.6,1.6))return '#ffffff';
  if(inE(x,y,11,14.7,2.1,.9)||inE(x,y,5,14.7,2.4,.9))return Sh;
  if(inE(x,y,8,11,5.6,4))return y>13?Sh:B;return 0},'#8a6688');
const HEART=strSpr([".aa.aa.","abaaaaa","aaaaaaa",".aaaaa.","..aaa..","...a..."],{a:'#ff7fae',b:'#ffd6e6'});
const ZZ=strSpr(["aaaa","..a.",".a..","aaaa"],{a:'#efe2ff'});

/* ======================= 1. Rosa de partículas ======================= */
function petal(g,x,y,ang,len,wid,c0,c1,edge){g.save();g.translate(x,y);g.rotate(ang);const gr=g.createRadialGradient(0,0,0,0,-len*.2,len);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(wid,-len*.15,wid*1.15,-len*.8,0,-len);g.bezierCurveTo(-wid*1.15,-len*.8,-wid,-len*.15,0,0);g.fill();
  if(edge){g.strokeStyle=edge;g.lineWidth=Math.max(1,len*.035);g.beginPath();g.moveTo(wid*.9,-len*.55);g.bezierCurveTo(wid*.8,-len*.9,-wid*.8,-len*.9,-wid*.9,-len*.55);g.stroke()}g.restore()}
function leaf(g,x,y,len,ang){g.save();g.translate(x,y);g.rotate(ang);const gr=g.createLinearGradient(0,-len*.3,0,len*.3);gr.addColorStop(0,'#9be8b8');gr.addColorStop(1,'#2f8a5c');g.fillStyle=gr;
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(len*.5,-len*.42,len,0);g.quadraticCurveTo(len*.5,len*.42,0,0);g.fill();
  g.strokeStyle='#e2ffee';g.globalAlpha=.7;g.lineWidth=Math.max(1,len*.025);g.beginPath();g.moveTo(len*.05,0);g.lineTo(len*.95,0);
  for(let i=1;i<5;i++){const q=len*i/5,k=len*.13*(1-i/6);g.moveTo(q,0);g.lineTo(q+k,-k);g.moveTo(q,0);g.lineTo(q+k,k)}g.stroke();g.restore()}
function drawRose(g,w,h){const cx=w/2,cy=h*.34,R=w*.19;
  const fillP=(path,top,bot,y0,y1,edge)=>{g.beginPath();path();const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,top);gr.addColorStop(1,bot);g.fillStyle=gr;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=Math.max(1,R*.03);g.stroke()}};
  const sg=g.createLinearGradient(cx-8,0,cx+8,0);sg.addColorStop(0,'#3c9466');sg.addColorStop(.5,'#8fe3b0');sg.addColorStop(1,'#2c7a52');
  g.strokeStyle=sg;g.lineWidth=w*.024;g.lineCap='round';g.beginPath();g.moveTo(cx,cy+R*.7);g.bezierCurveTo(cx+R*.35,h*.6,cx-R*.3,h*.8,cx+R*.08,h*1.03);g.stroke();
  g.fillStyle='#3c9466';for(const [ty,sd] of [[.6,1],[.72,-1],[.86,1]]){const yy=h*ty,xx=cx+(ty<.7?R*.12:-R*.08);g.beginPath();g.moveTo(xx,yy-4);g.lineTo(xx+sd*w*.03,yy-w*.012);g.lineTo(xx,yy+2);g.fill()}
  leaf(g,cx+R*.05,h*.62,R*1.05,Math.PI+.45);leaf(g,cx+R*.02,h*.77,R*.9,-.4);
  /* pétalos de atrás */
  const back=(s)=>fillP(()=>{g.moveTo(cx+s*R*.15,cy+R*.55);g.bezierCurveTo(cx+s*R*1.35,cy+R*.45,cx+s*R*1.45,cy-R*.55,cx+s*R*.6,cy-R*.62);g.bezierCurveTo(cx+s*R*.25,cy-R*.55,cx+s*R*.05,cy,cx+s*R*.15,cy+R*.55)},'#ff9cc2','#a52a62',cy-R*.6,cy+R*.6,'#ffc8dc');
  back(-1);back(1);
  fillP(()=>{g.moveTo(cx-R*.55,cy-R*.25);g.bezierCurveTo(cx-R*.7,cy-R*1.2,cx+R*.7,cy-R*1.2,cx+R*.55,cy-R*.25);g.closePath()},'#ffa8c8','#c23872',cy-R*1.1,cy,'#ffd0e2');
  /* apertura y centro enrollado */
  g.fillStyle='#7d1744';g.beginPath();g.ellipse(cx,cy-R*.34,R*.52,R*.2,0,0,7);g.fill();
  fillP(()=>{g.moveTo(cx-R*.38,cy-R*.3);g.bezierCurveTo(cx-R*.35,cy-R*.95,cx+R*.4,cy-R*.95,cx+R*.3,cy-R*.32);g.bezierCurveTo(cx+R*.1,cy-R*.55,cx-R*.15,cy-R*.5,cx-R*.38,cy-R*.3)},'#ffb8d2','#d0447e',cy-R*.9,cy-R*.3,'#ffe0ec');
  g.strokeStyle='#8f1f52';g.lineWidth=Math.max(1,R*.03);g.beginPath();g.moveTo(cx-R*.12,cy-R*.42);g.bezierCurveTo(cx-R*.1,cy-R*.75,cx+R*.18,cy-R*.75,cx+R*.14,cy-R*.46);g.stroke();
  g.beginPath();g.moveTo(cx-R*.02,cy-R*.5);g.quadraticCurveTo(cx+R*.05,cy-R*.66,cx+R*.06,cy-R*.52);g.stroke();
  /* copa: pétalos de adelante */
  const front=(s)=>fillP(()=>{g.moveTo(cx+s*R*.98,cy-R*.36);g.bezierCurveTo(cx+s*R*1.1,cy+R*.45,cx+s*R*.45,cy+R*.85,cx-s*R*.05,cy+R*.78);g.bezierCurveTo(cx+s*R*.05,cy+R*.2,cx+s*R*.25,cy-R*.22,cx+s*R*.98,cy-R*.36)},'#ffb3cf','#b23068',cy-R*.4,cy+R*.8,'#ffd6e6');
  front(-1);front(1);
  fillP(()=>{g.moveTo(cx-R*.6,cy-R*.14);g.bezierCurveTo(cx-R*.62,cy+R*.62,cx+R*.62,cy+R*.62,cx+R*.6,cy-R*.14);g.bezierCurveTo(cx+R*.28,cy-R*.32,cx-R*.28,cy-R*.32,cx-R*.6,cy-R*.14)},'#ffc4da','#c43a74',cy-R*.3,cy+R*.6,'#ffe4ee');
  /* bordes enrollados con luz */
  g.strokeStyle='rgba(255,236,244,.95)';g.lineWidth=Math.max(1.2,R*.045);g.lineCap='round';
  g.beginPath();g.moveTo(cx-R*.55,cy-R*.15);g.bezierCurveTo(cx-R*.25,cy-R*.31,cx+R*.25,cy-R*.31,cx+R*.55,cy-R*.15);g.stroke();
  for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*R*.95,cy-R*.36);g.quadraticCurveTo(cx+s*R*.55,cy-R*.3,cx+s*R*.3,cy-R*.2);g.stroke()}
  /* sépalos */
  g.fillStyle='#4fae78';for(const s of[-1,-.3,.4,1]){g.beginPath();g.moveTo(cx-R*.12,cy+R*.7);g.quadraticCurveTo(cx+s*R*.4,cy+R*.85,cx+s*R*.55,cy+R*1.05);g.quadraticCurveTo(cx+s*R*.2,cy+R*.8,cx+R*.12,cy+R*.72);g.fill()}
  const hl=g.createRadialGradient(cx-R*.45,cy-R*.4,0,cx-R*.45,cy-R*.4,R*1.1);hl.addColorStop(0,'rgba(255,255,255,.22)');hl.addColorStop(1,'rgba(255,255,255,0)');g.globalCompositeOperation='source-atop';g.fillStyle=hl;g.fillRect(0,0,w,h);
  const sh=g.createRadialGradient(cx+R*.7,cy+R*.6,0,cx+R*.7,cy+R*.6,R*1.1);sh.addColorStop(0,'rgba(90,10,50,.28)');sh.addColorStop(1,'rgba(90,10,50,0)');g.fillStyle=sh;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
  return {cx,cy,R}}
const Rosa={id:'rosa',pal:{bg:'#f7d6e4',ac:'#e0679b'},
init(w,h){const d=DPR(),[img,g]=mk(w*d,h*d);g.scale(d,d);this.geo=drawRose(g,w,h);this.img=img;
  const [sm,sg]=mk(w,h);sg.drawImage(img,0,0,w,h);const data=sg.getImageData(0,0,w,h).data,st=Math.max(2,Math.round(w/165));this.st=st;
  const pts=[];for(let y=0;y<h;y+=st)for(let x=0;x<w;x+=st){const k=(y*w+x)*4;if(data[k+3]>90)pts.push([x,y,`rgb(${data[k]},${data[k+1]},${data[k+2]})`])}
  const {cx,cy}=this.geo;this.p=pts.map(q=>{const a=rnd(0,6.283),r=rnd(w*.55,w*.9),dd=Math.hypot(q[0]-cx,q[1]-cy);return {x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,vx:-Math.sin(a)*rnd(2,5),vy:Math.cos(a)*rnd(2,5),tx:q[0],ty:q[1],c:q[2],d:.2+dd/w*2.4,tw:rnd(0,6)}});
  this.bok=Array.from({length:16},()=>({x:rnd(0,w),y:rnd(0,h),r:rnd(w*.03,w*.09),v:rnd(2,6),c:pick(['255,160,200','200,160,255','255,200,230'])}));
  this.dew=Array.from({length:7},()=>{const a=rnd(0,6.283),r=rnd(.3,1)*this.geo.R;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8,rnd(0,6)]});
  this.fall=[];this.lt=null;},
draw(c,w,h,t){const dt=tick(this)(t),{cx,cy,R}=this.geo;
  const g=c.createRadialGradient(cx,cy,0,cx,cy,w*.8);g.addColorStop(0,'#4d2149');g.addColorStop(.6,'#2a1230');g.addColorStop(1,'#16091c');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(const b of this.bok){b.y-=b.v*dt;if(b.y<-b.r){b.y=h+b.r;b.x=rnd(0,w)}const gr=c.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);gr.addColorStop(0,`rgba(${b.c},.16)`);gr.addColorStop(1,`rgba(${b.c},0)`);c.fillStyle=gr;c.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2)}
  const form=clamp((t-3.6)/2,0,1);
  if(form>0){c.globalAlpha=form*.55;c.drawImage(this.img,0,0,w,h);c.globalAlpha=1}
  const sz=this.st*.92;
  for(const p of this.p){if(t<p.d){p.x+=p.vx*.2;p.y+=p.vy*.2;continue}
    p.vx+=(p.tx-p.x)*.045;p.vy+=(p.ty-p.y)*.045;p.vx*=.84;p.vy*=.84;p.x+=p.vx;p.y+=p.vy;
    c.globalAlpha=.75+.25*Math.sin(t*2+p.tw);c.fillStyle=p.c;c.fillRect(p.x,p.y,sz,sz)}
  c.globalAlpha=1;
  if(form>.5){c.save();c.globalCompositeOperation='lighter';for(const [x,y,ph] of this.dew){const a=Math.max(0,Math.sin(t*1.3+ph));if(a<.05)continue;const L=4+a*6;
    c.strokeStyle=`rgba(255,240,250,${a*.9})`;c.lineWidth=1;c.beginPath();c.moveTo(x-L,y);c.lineTo(x+L,y);c.moveTo(x,y-L);c.lineTo(x,y+L);c.stroke();
    const gr=c.createRadialGradient(x,y,0,x,y,L);gr.addColorStop(0,`rgba(255,220,240,${a*.7})`);gr.addColorStop(1,'rgba(255,220,240,0)');c.fillStyle=gr;c.fillRect(x-L,y-L,L*2,L*2)}c.restore()}
  if(form>.8&&Math.random()<.02)this.fall.push({x:cx+rnd(-R,R),y:cy+rnd(-R*.2,R*.5),a:rnd(0,6),v:rnd(10,20),s:rnd(.6,1)});
  for(let i=this.fall.length-1;i>=0;i--){const f=this.fall[i];f.y+=f.v*dt;f.x+=Math.sin(f.y*.03)*12*dt;f.a+=dt*1.5;c.save();c.globalAlpha=clamp((h-f.y)/(h*.3),0,1);c.translate(f.x,f.y);c.scale(Math.cos(f.a)*f.s,f.s);
    petal(c,0,0,f.a,w*.035,w*.022,'#e0558f','#ffc2d9');c.restore();if(f.y>h+20)this.fall.splice(i,1)}
}};

/* ======================= 2. Flores ASCII ======================= */
const RAMP=" .'`^\",:;Il!i><~+_-?][}{1)(|tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@";
const Ascii={id:'ascii',pal:{bg:'#f3d9ee',ac:'#c66bb5'},
init(w,h){this.n=52;this.cell=w/this.n;[this.sc,this.sg]=mk(this.n,this.n);this.prev=new Float32Array(this.n*this.n);this.age=new Uint8Array(this.n*this.n);
  this.rain=Array.from({length:7},()=>({c:rnd(0,this.n)|0,y:rnd(-20,this.n),v:rnd(4,9)}));this.reset(0);this.lt=null},
reset(t0){this.t0=t0;const n=this.n,kinds=['rosa','tulipan','margarita'],C=[['#ff5c96','#ffd0e2'],['#b77cff','#f0d2ff'],['#ff8fb7','#fff0f6'],['#d38cff','#ffe0fb'],['#ff6fa8','#ffc9de']];
  const xs=[];const k=5+(Math.random()*3|0);for(let i=0;i<k;i++){let x,tr=0;do{x=rnd(5,n-5);tr++}while(xs.some(o=>Math.abs(o-x)<6.5)&&tr<60);xs.push(x)}
  this.f=xs.map((x,i)=>({x,hgt:rnd(n*.22,n*.6),kind:kinds[(i+(Math.random()*3|0))%3],col:pick(C),d:i*.7+rnd(0,.4),ph:rnd(0,6),sz:rnd(4.5,7)}));
  this.end=Math.max(...this.f.map(f=>f.d))+4.5;this.pol=Array.from({length:10},()=>({x:rnd(0,n),y:rnd(0,n),v:rnd(.5,1.5)}))},
flowers(g,lt,t,fade){const n=this.n;g.clearRect(0,0,n,n);g.globalAlpha=fade;
  {const mg=g.createRadialGradient(n*.8,n*.15,0,n*.8,n*.15,4.2);mg.addColorStop(0,'#fff4e0');mg.addColorStop(.7,'#ffd6ec');mg.addColorStop(1,'rgba(255,214,236,0)');g.fillStyle=mg;g.fillRect(n*.8-5,n*.15-5,10,10);g.fillStyle='rgba(60,30,80,.9)';g.beginPath();g.arc(n*.8+1.6,n*.15-.8,2.6,0,7);g.fill()}
  g.fillStyle='#3fae74';for(let x=0;x<n;x++){for(let j=0;j<2;j++){const hh=1.5+Math.abs(Math.sin(x*1.7+j*2.1))*3.2;g.globalAlpha=(.5+.25*j)*fade;g.fillRect(x+j*.5+Math.sin(t*.9+x+j)*.4,n-hh,.6,hh)}}g.globalAlpha=fade;
  for(const f of this.f){const p=clamp((lt-f.d)/2.2,0,1),q=clamp((lt-f.d-2.2)/1.8,0,1);if(p<=0)continue;
    const sway=Math.sin(t*.8+f.ph)*1.4,tx=f.x+sway*p,ty=n-1-f.hgt*p;
    g.strokeStyle='#7fe0a6';g.lineWidth=1.1;g.beginPath();g.moveTo(f.x,n);g.quadraticCurveTo(f.x+sway*.3,n-f.hgt*p*.5,tx,ty);g.stroke();
    if(p>.45){g.fillStyle='#4fc487';g.save();g.translate(f.x+sway*.15,n-f.hgt*.35);g.rotate(-.7);g.beginPath();g.ellipse(2.4,0,2.8,1,0,0,7);g.fill();g.restore()}
    if(p>.7){g.fillStyle='#5fd096';g.save();g.translate(f.x+sway*.3,n-f.hgt*.55);g.rotate(.7+Math.PI);g.beginPath();g.ellipse(2.2,0,2.5,.9,0,0,7);g.fill();g.restore()}
    if(q<=0)continue;const s=f.sz*(.2+.8*q),[c0,c1]=f.col;
    if(f.kind==='margarita'){for(let i=0;i<10;i++){const a=i/10*6.283+f.ph+t*.05;const gr=g.createRadialGradient(tx,ty,0,tx,ty,s);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.save();g.translate(tx,ty);g.rotate(a);g.beginPath();g.ellipse(s*.55,0,s*.5,s*.18,0,0,7);g.fill();g.restore()}
      g.fillStyle='#ffd27a';g.beginPath();g.arc(tx,ty,s*.22,0,7);g.fill()}
    else if(f.kind==='tulipan'){const gr=g.createLinearGradient(0,ty-s,0,ty+s*.6);gr.addColorStop(0,c1);gr.addColorStop(1,c0);g.fillStyle=gr;
      for(const o of[-.45,0,.45]){g.beginPath();g.ellipse(tx+o*s*.8,ty-s*.1,s*.38,s*.75,o*.5,0,7);g.fill()}}
    else{const gr=g.createRadialGradient(tx-s*.2,ty-s*.2,0,tx,ty,s*.9);gr.addColorStop(0,c1);gr.addColorStop(.6,c0);gr.addColorStop(1,'#7a1d4a');g.fillStyle=gr;g.beginPath();g.arc(tx,ty,s*.8,0,7);g.fill();
      g.strokeStyle='#5a1236';g.lineWidth=.7;g.beginPath();for(let i=0;i<30;i++){const a=i*.55+f.ph,r=s*.05+i*s*.022;g.lineTo(tx+Math.cos(a)*r,ty+Math.sin(a)*r)}g.stroke()}}
  g.fillStyle='#ffe6f4';for(const p of this.pol){p.y-=p.v*.04;p.x+=Math.sin(t+p.y)*.03;if(p.y<0){p.y=n;p.x=rnd(0,n)}g.globalAlpha=.8*fade;g.fillRect(p.x,p.y,.8,.8)}
  g.globalAlpha=1},
draw(c,w,h,t){tick(this)(t);const n=this.n,cell=w/n,lt=t-this.t0;let fade=1;
  if(lt>this.end+6)fade=clamp(1-(lt-this.end-6)/1.6,0,1);if(lt>this.end+7.8){this.reset(t)}
  this.flowers(this.sg,lt,t,fade);
  const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#2a1745');bg.addColorStop(.7,'#1d1033');bg.addColorStop(1,'#140b24');c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.font=`700 ${cell*1.18}px ui-monospace,Menlo,Consolas,monospace`;c.textAlign='center';c.textBaseline='middle';
  for(const r of this.rain){r.y+=r.v*.016;if(r.y>n+12){r.y=-12;r.c=rnd(0,n)|0}for(let i=0;i<10;i++){const y=(r.y-i)|0;if(y<0||y>=n)continue;c.globalAlpha=.11*(1-i/10);c.fillStyle='#c9a6ff';c.fillText(RAMP[(y*7+r.c*3+(t*4|0))%RAMP.length],(r.c+.5)*cell,(y+.5)*cell)}}
  c.globalAlpha=1;
  c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;c.filter=`blur(${(w/40).toFixed(1)}px)`;c.globalAlpha=.55;c.drawImage(this.sc,0,0,w,h);c.restore();
  const d=this.sg.getImageData(0,0,n,n).data,SCR='01<>/\\*+#@%&?';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,k=i*4,a=d[k+3]/255;if(a<.05){this.prev[i]=0;continue}
    const r=d[k],gg=d[k+1],b=d[k+2],v=a*(.35+.65*(r*.3+gg*.5+b*.2)/255);
    if(this.prev[i]<.06&&v>=.06)this.age[i]=7;this.prev[i]=v;
    let ch;if(this.age[i]>0){this.age[i]--;ch=SCR[(Math.random()*SCR.length)|0]}else ch=RAMP[Math.min(RAMP.length-1,1+(v*(RAMP.length-1))|0)];
    const A=(xx,yy)=>xx<0||yy<0||xx>=n||yy>=n?0:d[(yy*n+xx)*4+3],edge=a>.35&&(A(x-1,y)<40||A(x+1,y)<40||A(x,y-1)<40||A(x,y+1)<40);
    const boost=edge?.42:1.25;if(edge&&this.age[i]===0)ch='@#%&'[(x+y)%4];c.fillStyle=`rgb(${Math.min(255,r*boost)|0},${Math.min(255,gg*boost)|0},${Math.min(255,b*boost)|0})`;c.globalAlpha=edge?1:Math.min(1,.35+a*.75);c.fillText(ch,(x+.5)*cell,(y+.5)*cell)}
  c.globalAlpha=1}};

/* ======================= 3. Gatito en los tejados ======================= */
const GEM=[[.17,.12],[.25,.14],[.165,.21],[.155,.29],[.13,.37],[.245,.22],[.25,.3],[.275,.38],[.18,.245],[.235,.245],[.115,.19],[.29,.19]];
const GEML=[[0,2],[2,3],[3,4],[1,5],[5,6],[6,7],[8,9],[2,8],[5,9],[2,10],[5,11]];
function cloudSpr(s,col,hi){const w=Math.round(rnd(26,40)*s),h=Math.round(10*s),cs=[];for(let i=0;i<5;i++)cs.push([rnd(w*.2,w*.8),rnd(h*.45,h*.7),rnd(h*.3,h*.5)]);cs.push([w*.5,h*.55,h*.45]);return blob(w,h,cs,col,hi)}
const Gato={id:'gato',pal:{bg:'#ddd3f5',ac:'#9a7ad6'},
init(w,h){const L=pxScale(w),s=L/200;this.L=L;this.s=s;[this.b,this.g]=mk(L,L);if(window.HD)HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;
  const [sky,sg]=mk(L,L);dgrad(sg,0,0,L,L,['#140d2c','#1f1646','#302363','#4b3282','#774a9f','#a95fab','#d97bb4','#f2a0c2','#f7b8cb']);
  const mx=Math.round(L*.79),my=Math.round(L*.16),mr=Math.round(L*.06);this.moon=[mx,my,mr];
  for(let y=-mr;y<=mr;y++)for(let x=-mr;x<=mr;x++){const dd=x*x+y*y;if(dd>mr*mr)continue;let col='#fff3da';
    for(const [a,b,r] of [[-.3,-.25,.3],[.35,.18,.24],[-.08,.45,.18],[.2,-.45,.12]])if((x/mr-a)**2+(y/mr-b)**2<r*r)col=BAY[((y+64)&3)*4+((x+64)&3)]<10?'#ead6b4':'#f5e5c8';
    if(dd>(mr-1.2)**2&&x+y>0)col='#e8d2ae';px(sg,mx+x,my+y,col)}
  this.sky=sky;
  const [city,cg]=mk(L,L);this.wins=[];this.blink=[];
  let x=0;const fb=Math.round(L*.8);while(x<L){const bw=Math.round(rnd(6,13)*s)||6,bh=Math.round(rnd(.06,.19)*L),top=fb-bh;rc(cg,x,top,bw,L,'#47346e');
    if(Math.random()<.3){for(let i=0;i<bw/2;i++)rc(cg,x+i,top-i-1,bw-2*i,1,'#47346e')}
    for(let wy=top+3;wy<fb-1;wy+=3)for(let wx=x+2;wx<x+bw-1;wx+=3)if(Math.random()<.17)px(cg,wx,wy,Math.random()<.7?'#e8b86e':'#e88fb6');x+=bw+(Math.random()<.4?1:0)}
  x=-3;const nb=Math.round(L*.875);while(x<L){const bw=Math.round(rnd(12,22)*s),bh=Math.round(rnd(.05,.15)*L),top=nb-bh,col='#2d2047',k=Math.random();rc(cg,x,top,bw,L,col);rc(cg,x,top,bw,1,'#3d2c5c');
    if(k<.3){for(let i=0;i<bw/2;i++){rc(cg,x+i,top-i-1,bw-2*i,1,col)}line(cg,x,top-1,x+bw/2,top-bw/2-1,'#3d2c5c')}
    else if(k<.5){const tx=x+3;rc(cg,tx,top-6,7,5,col);rc(cg,tx-1,top-7,9,1,'#3d2c5c');line(cg,tx+1,top-1,tx+1,top,col);line(cg,tx+5,top-1,tx+5,top,col)}
    else if(k<.7){const ax=x+(bw/2|0);line(cg,ax,top-1,ax,top-9,col);line(cg,ax-2,top-6,ax+2,top-6,col);this.blink.push([ax,top-10])}
    for(let wy=top+3;wy<nb-3;wy+=5)for(let wx=x+2;wx<x+bw-3;wx+=4)if(Math.random()<.28){rc(cg,wx,wy,2,2,'#ffcf7a');px(cg,wx,wy+2,'#b98a4f');if(Math.random()<.5)this.wins.push([wx,wy])}
    x+=bw+1}
  const R=Math.round(L*.885);this.R=R;rc(cg,0,R,L,L,'#221635');
  for(let y=R+3;y<L;y+=3){rc(cg,0,y,L,1,'#1a102a');for(let xx=((y/3|0)%2)*4;xx<L;xx+=8)px(cg,xx,y+1,'#1a102a')}
  rc(cg,0,R,L,1,'#5a4377');rc(cg,0,R+1,L,1,'#36264f');
  const cx0=Math.round(L*.18),cw=Math.round(9*s),chh=Math.round(15*s);rc(cg,cx0,R-chh,cw,chh,'#6b4767');
  for(let y=R-chh+2,i=0;y<R;y+=3,i++){rc(cg,cx0,y,cw,1,'#553653');for(let xx=cx0+(i%2?1:3);xx<cx0+cw;xx+=4)px(cg,xx,y+1,'#553653')}
  rc(cg,cx0-1,R-chh-2,cw+2,2,'#8a6487');rc(cg,cx0,R-chh,1,chh,'#7d5a7a');this.chim=[cx0+cw/2,R-chh-3];
  const ax=Math.round(L*.86),ah=Math.round(24*s);line(cg,ax,R,ax,R-ah,'#58426f');line(cg,ax-5,R-ah+5,ax+5,R-ah+5,'#58426f');line(cg,ax-3,R-ah+9,ax+3,R-ah+9,'#58426f');
  const p0=[cx0+cw,R-chh+1],p1=[ax,R-ah+5];this.bulbs=[];const N=Math.round(14*s);
  for(let i=0;i<=40;i++){const tt=i/40,xx=p0[0]+(p1[0]-p0[0])*tt,yy=p0[1]+(p1[1]-p0[1])*tt+Math.sin(Math.PI*tt)*10*s;px(cg,xx,yy,'#160d24')}
  for(let i=1;i<N;i++){const tt=i/N;this.bulbs.push([Math.round(p0[0]+(p1[0]-p0[0])*tt),Math.round(p0[1]+(p1[1]-p0[1])*tt+Math.sin(Math.PI*tt)*10*s)+1])}
  this.city=city;
  this.st=Array.from({length:80},()=>[rnd(0,L)|0,rnd(0,L*.55)|0,rnd(0,6),Math.random()<.12]);
  this.gem=GEM.map(([a,b])=>[Math.round(a*L),Math.round(b*L)]);
  this.cl=Array.from({length:3},(_,i)=>({img:cloudSpr(s,'#6c4f95','#8467ab'),x0:rnd(0,L),v:rnd(1.5,3.5)*s,y:Math.round(L*(.38+i*.1)),a:.55}));
  this.smoke=[];this.sm=0;this.cx=-30;this.mode='walk';this.pause=0;this.stopped=false;this.hearts=[];this.ht=0},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s,R=this.R;gg.clearRect(0,0,L,L);
  g.drawImage(this.sky,0,0);
  for(const [x,y,ph,big] of this.st){const a=.5+.5*Math.sin(t*1.7+ph);if(a<.3)continue;px(g,x,y,a>.75?'#ffffff':'#c9b6ff');if(big&&a>.6){const cc='#8c76c9';px(g,x-1,y,cc);px(g,x+1,y,cc);px(g,x,y-1,cc);px(g,x,y+1,cc);gg.fillStyle='#d8c8ff';gg.fillRect(x-1,y-1,3,3)}}
  const k=clamp((t-.4)/5,0,1);g.globalAlpha=.5;for(const [a,b] of GEML){const p=this.gem[a],q=this.gem[b],n=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let i=0;i<=n*k;i+=2)px(g,p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,'#ffe1f2')}g.globalAlpha=1;
  this.gem.forEach(([x,y],i)=>{const tw=.75+.25*Math.sin(t*2.2+i);gg.globalAlpha=tw;gg.fillStyle='#ffd0ec';if(i<2){rc(g,x,y,2,2,'#fff8ec');gg.fillRect(x-1,y-1,4,4)}else{px(g,x,y,'#fff4e6');gg.fillRect(x-1,y-1,3,3)}});gg.globalAlpha=1;
  const [mx,my,mr]=this.moon;gg.globalAlpha=.22;gg.fillStyle='#fff0d4';gg.beginPath();gg.arc(mx,my,mr,0,7);gg.fill();gg.globalAlpha=1;
  for(const cl of this.cl){const W=cl.img.width,x=((cl.x0+t*cl.v)%(L+W))-W;g.globalAlpha=cl.a;g.drawImage(cl.img,Math.round(x),cl.y);g.globalAlpha=1}
  g.drawImage(this.city,0,0);
  this.wins.forEach(([x,y],i)=>{if(Math.sin(t*.4+i*2.7)<-.93){rc(g,x,y,2,2,'#2d2047');return}gg.globalAlpha=.55;gg.fillStyle='#ffb35c';gg.fillRect(x,y,2,2)});gg.globalAlpha=1;
  for(const [x,y] of this.blink){const on=(t+x*.1)%2.4<1.1;px(g,x,y,on?'#ff6b8a':'#5a2a40');if(on){gg.fillStyle='#ff6b8a';gg.fillRect(x-1,y-1,3,3)}}
  this.bulbs.forEach(([x,y],i)=>{const col=['#ff9fc8','#ffe08a','#c9a6ff','#9fe8ff'][i%4],on=Math.sin(t*2.2+i*1.4)>-.35;px(g,x,y,on?col:'#4a3a5e');if(on){gg.fillStyle=col;gg.fillRect(x-1,y-1,3,3)}});
  this.sm+=dt;if(this.sm>.35){this.sm=0;this.smoke.push({x:this.chim[0]+rnd(-1,1),y:this.chim[1],a:1,v:rnd(4,6)*s})}
  for(let i=this.smoke.length-1;i>=0;i--){const p=this.smoke[i];p.y-=p.v*dt;p.x+=Math.sin(p.y*.15)*.15+dt*2*s;p.a-=dt*.28;if(p.a<=0){this.smoke.splice(i,1);continue}g.globalAlpha=p.a*.5;const sz=p.a>.6?1:2;rc(g,p.x,p.y,sz,sz,'#b6a3d6')}g.globalAlpha=1;
  const sp=11*s;if(this.mode==='walk'){this.cx+=sp*dt;if(!this.stopped&&this.cx>L*.47){this.mode='sit';this.pause=0;this.stopped=true;this.ht=0}}
  else{this.pause+=dt;this.ht+=dt;if(this.ht>1.3&&this.pause<4.5){this.ht=0;this.hearts.push({x:this.cx+20,y:R-24,a:1})}if(this.pause>6)this.mode='walk'}
  if(this.cx>L+6){this.cx=-32;this.stopped=false}
  const fr=this.mode==='walk'?(t*6.5|0)%4:((t*1.2|0)%2?1:3);g.drawImage(CATW[fr],Math.round(this.cx),R-18);
  for(let i=this.hearts.length-1;i>=0;i--){const hh=this.hearts[i];hh.y-=dt*7*s;hh.x+=Math.sin(hh.y*.3)*.1;hh.a-=dt*.45;if(hh.a<=0){this.hearts.splice(i,1);continue}g.globalAlpha=hh.a;g.drawImage(HEART,Math.round(hh.x),Math.round(hh.y));g.globalAlpha=1;gg.globalAlpha=hh.a*.8;gg.fillStyle='#ff8fbd';gg.fillRect(hh.x,hh.y,7,6);gg.globalAlpha=1}
  present(c,w,h,this.b,this.gl)}};

/* ======================= 4. Prado con conejito ======================= */
function tree(g,x,base,s,c1,c2,trunk){rc(g,x,base-6*s,2,6*s,trunk);const r=Math.round(6*s);for(let y=-r;y<=r;y++)for(let xx=-r;xx<=r;xx++){if(xx*xx+y*y>r*r)continue;px(g,x+1+xx,base-6*s-r+y,(y<-r*.3&&BAY[((y+32)&3)*4+((xx+32)&3)]<9)?c2:c1)}}
const Prado={id:'prado',pal:{bg:'#fde2d8',ac:'#f08aa8'},
init(w,h){const L=pxScale(w),s=L/200;this.L=L;this.s=s;[this.b,this.g]=mk(L,L);if(window.HD)HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;
  const [sky,sg]=mk(L,L);dgrad(sg,0,0,L,L*.8,['#a597e4','#bfa3ea','#dcb1e4','#f5bfd6','#ffd0c8','#ffe2c6']);
  const sx=Math.round(L*.68),sy=Math.round(L*.5),sr=Math.round(L*.085);this.sun=[sx,sy,sr];for(let y=-sr;y<=sr;y++)for(let x=-sr;x<=sr;x++){const d=x*x+y*y;if(d<=sr*sr)px(sg,sx+x,sy+y,d<(sr*.75)**2?'#fff6e6':(BAY[((y+64)&3)*4+((x+64)&3)]<8?'#fff6e6':'#ffe1c2'))}
  this.sky=sky;const [land,lg]=mk(L,L);
  ridge(lg,L,L*.6,L*.035,.035,1,'#c2a3dd');ridge(lg,L,L*.615,L*.02,.06,2,'#b598d6');
  ridge(lg,L,L*.69,L*.03,.05,3,'#a3d6c4');for(let i=0;i<7;i++){const x=Math.round(rnd(.05,.95)*L);tree(lg,x,ridgeY(x,L*.69,L*.03,.05,3)+2,s*(.7+Math.random()*.5),'#82c2a2','#a8dcbf','#8a6a7a')}
  ridge(lg,L,L*.78,L*.025,.07,5,'#8fd0a7');ridge(lg,L,L*.89,L*.015,.09,7,'#79c493');
  for(let i=0;i<220;i++){const x=rnd(0,L)|0,y=rnd(L*.72,L)|0;if(Math.random()<.5)px(lg,x,y,y>L*.89?'#68b383':'#7cc095')}
  this.land=land;this.cl=Array.from({length:4},(_,i)=>({img:cloudSpr(s*1.2,'#fff3f6','#ffffff'),x0:rnd(0,L),v:rnd(2,4)*s,y:Math.round(L*(.08+i*.09)),a:.9}));
  const cols=['#ff9ec2','#ffffff','#ffe27a','#d6b0ff','#ffb8d4'];this.fl=Array.from({length:110},()=>{const y=rnd(L*.74,L);return {x:rnd(0,L),y,c:pick(cols),big:y>L*.9,h:y>L*.9?3:y>L*.8?2:1,ph:rnd(0,6)}}).sort((a,b)=>a.y-b.y);
  this.bf=[{c:'#ff8fbf',p:0},{c:'#c79bff',p:2.5}].map(o=>({...o,cx:rnd(.2,.8)*L,cy:rnd(.6,.75)*L}));
  this.bx=-20;this.hop=0;this.nib=0;this.next=rnd(5,9);this.pol=Array.from({length:14},()=>({x:rnd(0,L),y:rnd(L*.5,L),v:rnd(1,3)*s}))},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s;gg.clearRect(0,0,L,L);
  g.drawImage(this.sky,0,0);const [sx,sy,sr]=this.sun;gg.globalAlpha=.22;gg.fillStyle='#ffe7c4';gg.beginPath();gg.arc(sx,sy,sr,0,7);gg.fill();gg.globalAlpha=1;
  for(const cl of this.cl){const W=cl.img.width,x=((cl.x0+t*cl.v)%(L+W))-W;g.globalAlpha=cl.a;g.drawImage(cl.img,Math.round(x),cl.y);g.globalAlpha=1}
  for(let i=0;i<2;i++){const bx=((t*6*s+i*70)%(L+20))-10,by=L*(.25+i*.06)+Math.sin(t+i)*2,fl=(t*4+i)%1<.5;px(g,bx,by,'#7d6a9a');px(g,bx-1,by-(fl?1:0),'#7d6a9a');px(g,bx+1,by-(fl?1:0),'#7d6a9a')}
  g.drawImage(this.land,0,0);
  for(const f of this.fl){const sw=f.big?Math.round(Math.sin(t*1.5+f.ph)*.8):0;for(let i=1;i<=f.h;i++)px(g,f.x,f.y-i,'#56a877');const hx=f.x+sw,hy=f.y-f.h-1;px(g,hx,hy,f.c);if(f.big){px(g,hx-1,hy,f.c);px(g,hx+1,hy,f.c);px(g,hx,hy-1,f.c);px(g,hx,hy+1,'#ffd36b')}}
  const base=Math.round(L*.95);this.next-=dt;if(this.nib>0){this.nib-=dt}else if(this.next<=0){this.nib=2.6;this.next=rnd(6,10)}
  let hy=0;if(this.nib<=0){this.hop+=dt/.62;const ph=this.hop%1;this.bx+=dt*19*s*(ph<.62?1.5:0);hy=ph<.62?Math.sin(ph/.62*Math.PI)*7*s:0}
  if(this.bx>L+4)this.bx=-24;const bob=this.nib>0&&(t*5|0)%2?1:0;g.drawImage(BUN,Math.round(this.bx),Math.round(base-18-hy+bob));
  for(const b of this.bf){const x=b.cx+Math.sin(t*.7+b.p)*L*.18,y=b.cy+Math.sin(t*1.3+b.p)*L*.05,op=(t*8+b.p)%1<.5;px(g,x,y,'#5a4060');px(g,x,y+1,'#5a4060');rc(g,x-(op?2:1),y-1,op?2:1,2,b.c);rc(g,x+1,y-1,op?2:1,2,b.c);gg.globalAlpha=.4;gg.fillStyle=b.c;gg.fillRect(x-2,y-1,5,3);gg.globalAlpha=1}
  for(const p of this.pol){p.y-=p.v*dt;p.x+=Math.sin(t+p.y*.1)*.1;if(p.y<L*.45){p.y=L;p.x=rnd(0,L)}const a=.5+.5*Math.sin(t*3+p.x);px(g,p.x,p.y,'#fff6d8');gg.globalAlpha=a*.7;gg.fillStyle='#fff2c4';gg.fillRect(p.x-1,p.y-1,3,3);gg.globalAlpha=1}
  present(c,w,h,this.b,this.gl,.8)}};

/* ======================= 5. Lago con luciérnagas ======================= */
const Lago={id:'lago',pal:{bg:'#d9daf5',ac:'#7d86d9'},
init(w,h){const L=pxScale(w),s=L/200;this.L=L;this.s=s;[this.b,this.g]=mk(L,L);if(window.HD)HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;
  const H0=Math.round(L*.57);this.H0=H0;const [U,ug]=mk(L,H0);dgrad(ug,0,0,L,H0,['#0b0e2c','#141844','#21265e','#342f76','#4f3f8c','#7a56a6']);
  const mx=Math.round(L*.27),my=Math.round(L*.17),mr=Math.round(L*.05);this.moon=[mx,my,mr];for(let y=-mr;y<=mr;y++)for(let x=-mr;x<=mr;x++){const d=x*x+y*y;if(d>mr*mr)continue;let col='#fbf1dc';if((x/mr+.25)**2+(y/mr+.2)**2<.08||(x/mr-.3)**2+(y/mr-.25)**2<.05)col='#e6d8bd';px(ug,mx+x,my+y,col)}
  for(let x=0;x<L;x++){const y=ridgeY(x,L*.4,L*.08,.028,.5);for(let yy=y;yy<H0;yy++)px(ug,x,yy,(y<L*.38&&yy<y+3)?'#b3a9ea':(y<L*.36&&yy<y+5)?'#7e76c4':yy<y+1?'#3e3c86':'#262a63')}
  for(let x=0;x<L;x++){const y=ridgeY(x,L*.49,L*.04,.05,2.2);rc(ug,x,y,1,H0-y,'#1c1d4a')}
  for(let x=0;x<L;x+=Math.round(rnd(3,7))){const hh=Math.round(rnd(8,20)*s),tip=H0-hh;for(let i=0;i<hh;i++){const ww=Math.floor(i/2.3)+1;rc(ug,x-ww/2,tip+i,ww,1,'#12132e')}}
  this.U=U;this.st=Array.from({length:70},()=>[rnd(0,L)|0,rnd(0,L*.38)|0,rnd(0,6)]);
  this.fish=[];this.rip=[];this.ff=Array.from({length:24},()=>({x:rnd(0,L),y:rnd(L*.42,L*.86),a:rnd(.4,1.2),p:rnd(0,6),r:rnd(4,10)*s}));this.cl=[{img:cloudSpr(s,'#3d3a7a','#4c4890'),x0:0,v:2*s,y:Math.round(L*.12)},{img:cloudSpr(s,'#3d3a7a','#4c4890'),x0:L*.6,v:3*s,y:Math.round(L*.26)}]},
draw(c,w,h,t){const dt=tick(this)(t);const g=this.g,gg=this.gg,L=this.L,s=this.s,H0=this.H0;gg.clearRect(0,0,L,L);
  g.drawImage(this.U,0,0);for(const [x,y,ph] of this.st){const a=.5+.5*Math.sin(t*1.5+ph);if(a>.35)px(g,x,y,a>.8?'#ffffff':'#b9b4f0')}
    const [mx,my,mr]=this.moon;gg.globalAlpha=.22;gg.fillStyle='#fff0d8';gg.beginPath();gg.arc(mx,my,mr,0,7);gg.fill();gg.globalAlpha=1;
  for(let i=0;i<L-H0;i++){const sy=H0-1-i;if(sy<0)break;const off=Math.round(Math.sin(t*1.6+i*.55)*(.6+i/16));g.drawImage(this.U,0,sy,L,1,off,H0+i,L,1)}
  g.globalAlpha=.45;rc(g,0,H0,L,L-H0,'#101540');g.globalAlpha=1;rc(g,0,H0,L,1,'#0c0d26');
  for(let y=H0+2;y<L;y++){if((y+(t*7|0))%3)continue;const wd=Math.round(2+Math.abs(Math.sin(t*2+y))*3+(y-H0)*.06),x=mx-wd/2+Math.sin(t+y*.3);rc(g,x,y,wd,1,'#efe2c4');gg.globalAlpha=.35;gg.fillStyle='#ffeccc';gg.fillRect(x,y,wd,1);gg.globalAlpha=1}
  g.globalAlpha=.16;for(let i=0;i<3;i++){const x=((t*3*s+i*90)%(L+80))-80;rc(g,x,H0-3+i*2,60*s,2,'#b9a6e8')}g.globalAlpha=1;
  {const top=Math.round(H0+22*s);for(let y=L-1;y>=top;y--){const k=(y-top)/(L-top),wd=Math.round(L*(.09+.12*k)),x0=Math.round(L/2-wd/2);rc(g,x0,y,wd,1,((y-top)>>1)%2?'#6e4c55':'#5d3f48');px(g,x0,y,'#3d2730');px(g,x0+wd-1,y,'#3d2730')}
    rc(g,L/2-L*.045-1,top-1,L*.09+2,2,'#7d5a62');for(const xx of[L/2-L*.05,L/2+L*.045])rc(g,xx,top+1,2,10,'#2e1d26');
    const P=window.PJ;g.drawImage(P.PAREJA,Math.round(L/2-14),top-19);g.drawImage(P.KITTY_BACK,Math.round(L/2-6),top+5);
    g.globalAlpha=.25;g.save();g.translate(0,2*top+6);g.scale(1,-1);g.drawImage(P.PAREJA,Math.round(L/2-14),top-19);g.restore();g.globalAlpha=1;}
  for(const f of this.ff){const x=f.x+Math.sin(t*f.a+f.p)*f.r,y=f.y+Math.cos(t*f.a*.8+f.p)*f.r*.6,a=Math.max(0,Math.sin(t*1.8+f.p*3));if(a<.1)continue;
    px(g,x,y,'#f4ffb4');gg.globalAlpha=a;gg.fillStyle='#e8ff9a';gg.fillRect(x-1,y-1,3,3);gg.globalAlpha=1;if(y<H0){const ry=2*H0-y;if(ry<L){g.globalAlpha=a*.45;px(g,x,ry,'#c7d48a');g.globalAlpha=1}}}
  if(Math.random()<.012&&this.fish.length<2){const x=rnd(L*.1,L*.85),y=rnd(H0+10,L*.82);if(Math.abs(x-L/2)>L*.12){this.fish.push({x,y,k:0,d:Math.random()<.5?-1:1});this.rip.push({x,y,r:0})}}
  for(let i=this.fish.length-1;i>=0;i--){const f=this.fish[i];f.k+=dt*.9;if(f.k>=1){this.rip.push({x:f.x+f.d*16,y:f.y,r:0});this.fish.splice(i,1);continue}
    const fx=f.x+f.d*16*f.k,fy=f.y-Math.sin(f.k*Math.PI)*14,ang=Math.atan2(-Math.cos(f.k*Math.PI)*14*Math.PI,f.d*16);g.save();g.translate(Math.round(fx),Math.round(fy));g.rotate(f.d>0?ang:ang+Math.PI);if(f.d<0)g.scale(1,-1);g.drawImage(window.PJ.PEZ,-5,-3);g.restore();
    for(let j=1;j<4;j++){g.globalAlpha=.5-j*.12;px(g,fx-f.d*j*2,fy+j,'#cfe6ff')}g.globalAlpha=1;gg.globalAlpha=.35;gg.fillStyle='#ffd2b0';gg.fillRect(fx-2,fy-2,5,4);gg.globalAlpha=1}
  for(let i=this.rip.length-1;i>=0;i--){const r=this.rip[i];r.r+=dt*9;if(r.r>9){this.rip.splice(i,1);continue}g.globalAlpha=1-r.r/9;for(let a=0;a<6.28;a+=.35)px(g,r.x+Math.cos(a)*r.r,r.y+Math.sin(a)*r.r*.35,'#d8e2ff');g.globalAlpha=1}
  for(let k=0;k<12;k++){const left=k<6,bx=left?k*3*s:L-(k-6)*3*s-2,hh=(16+((k*37)%18))*s,sw=Math.sin(t*1.1+k)*2.5*s;line(g,bx,L,bx+sw,L-hh,'#0a0c22');if(k%2)rc(g,bx+sw-1,L-hh-3,2,4,'#2a1d36')}
  present(c,w,h,this.b,this.gl)}};

/* ======================= 6. Cuarto acogedor con lluvia ======================= */
const Cuarto={id:'cuarto',pal:{bg:'#ead3e6',ac:'#c77aa8'},
init(w,h){const L=pxScale(w),s=L/200;this.L=L;this.s=s;[this.b,this.g]=mk(L,L);if(window.HD)HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;
  const [st,sg]=mk(L,L);dgrad(sg,0,0,L,L*.8,['#553a69','#664578','#765185']);
  for(let y=6;y<L*.78;y+=8)for(let x=((y/8|0)%2)*4;x<L;x+=8)px(sg,x,y,'#82609a');
  const F=Math.round(L*.8);rc(sg,0,F,L,L,'#5a3c55');for(let y=F+4,i=0;y<L;y+=5,i++){rc(sg,0,y,L,1,'#4a3047');for(let x=(i%2)*14+6;x<L;x+=28)rc(sg,x,y-4,1,4,'#4a3047')}
  rc(sg,0,F-3,L,3,'#e8c4da');rc(sg,0,F,L,1,'#3e2840');
  const x0=Math.round(L*.1),y0=Math.round(L*.14),ww=Math.round(L*.42),wh=Math.round(L*.4);this.win=[x0+3,y0+3,ww-6,wh-6];
  rc(sg,x0,y0,ww,wh,'#f3d6e6');dgrad(sg,x0+3,y0+3,ww-6,wh-6,['#121840','#1d2556','#2f3774']);
  let bx=x0+3;while(bx<x0+ww-3){const bw=Math.round(rnd(5,10)*s),bh=Math.round(rnd(.06,.16)*L),top=y0+wh-3-bh;rc(sg,bx,top,Math.min(bw,x0+ww-3-bx),bh,'#0e1232');for(let wy=top+2;wy<y0+wh-4;wy+=3)for(let wx=bx+1;wx<bx+bw-1&&wx<x0+ww-4;wx+=2)if(Math.random()<.2)px(sg,wx,wy,'#f0c46e');bx+=bw}
  this.bars=[[x0+ww/2-1,y0,2,wh],[x0,y0+wh/2-1,ww,2]];
  rc(sg,x0-4,y0+wh,ww+8,3,'#f9e3ef');rc(sg,x0-4,y0+wh+3,ww+8,1,'#4a3358');
  rc(sg,x0-12,y0-9,ww+24,2,'#c99ab8');
  const cur=(cx,dir)=>{for(let y=y0-7;y<y0+wh+14;y++){const tie=Math.abs(y-(y0+wh*.55))<2,wd=tie?7:Math.round(11-4*Math.sin(Math.PI*clamp((y-y0+7)/(wh+21),0,1)));for(let i=0;i<wd;i++){const x=dir>0?cx+i:cx-i;px(sg,x,y,tie?'#ffd6e6':(i%3===1?'#e48ab0':'#f4a9c8'))}}};
  cur(x0-9,1);cur(x0+ww+8,-1);
  const sx=Math.round(L*.66),sy=Math.round(L*.25),sw=Math.round(L*.28);rc(sg,sx,sy,sw,2,'#c99fb8');let bk=sx+1;const bc=['#ffb3cf','#c9b3ff','#b3e6d1','#ffe0a3','#f7c6ff','#a8d8ff'];
  while(bk<sx+sw-3){const bw=Math.round(rnd(2,4)),bh=Math.round(rnd(7,11)*s),col=pick(bc);rc(sg,bk,sy-bh,bw,bh,col);px(sg,bk,sy-bh+2,'#ffffff');bk+=bw+(Math.random()<.2?2:0)}
  const s2=Math.round(L*.4);rc(sg,sx,s2,sw,2,'#c99fb8');rc(sg,sx+3,s2-6,5,6,'#e8a0b8');for(const [a,b] of [[0,-8],[2,-10],[4,-9],[-1,-7],[5,-7],[1,-12],[3,-11]])px(sg,sx+4+a,s2+b,'#7fd6a0');
  rc(sg,sx+sw-12,s2-10,9,10,'#ffe3ef');rc(sg,sx+sw-11,s2-9,7,8,'#c8a8e8');px(sg,sx+sw-9,s2-6,'#ff7fae');px(sg,sx+sw-7,s2-6,'#ff7fae');rc(sg,sx+sw-9,s2-5,3,1,'#ff7fae');px(sg,sx+sw-8,s2-4,'#ff7fae');
  const tx=Math.round(L*.72),ty=Math.round(L*.66),tw=Math.round(L*.2);rc(sg,tx,ty,tw,3,'#c48aa6');rc(sg,tx+2,ty+3,2,F-ty-3,'#9c6a86');rc(sg,tx+tw-4,ty+3,2,F-ty-3,'#9c6a86');
  const lx=tx+Math.round(tw*.5);rc(sg,lx-3,ty-3,6,3,'#e6b3c9');rc(sg,lx,ty-12*s,1,12*s-3,'#e6b3c9');const shY=Math.round(ty-12*s-9);for(let i=0;i<9;i++)rc(sg,lx-3-i*.45,shY+i,7+i*.9,1,i>6?'#ffc680':'#ffe0b0');this.lamp=[lx,shY+9];
  rc(sg,tx+tw-6,ty-4,4,4,'#ffffff');px(sg,tx+tw-2,ty-3,'#ffffff');
  const cx=Math.round(L*.4),cy=Math.round(L*.88);for(let y=-12;y<=12;y++)for(let x=-60;x<=60;x++){if(inE(x,y,0,0,L*.3,L*.065))px(sg,cx+x,cy+3+y,inE(x,y,0,0,L*.24,L*.045)?'#c9a4e3':'#b08ad0')}
  for(let y=-14;y<=14;y++)for(let x=-40;x<=40;x++){if(inE(x,y,0,0,L*.165,L*.055))px(sg,cx+x,cy+y,y<-L*.02?'#ffd0e0':y>L*.025?'#e892b5':'#f7b3cd')}
  this.cat=[cx-15,cy-16];
  const mx=x0+Math.round(ww*.72),my=y0+wh-5;rc(sg,mx,my,5,5,'#ffffff');px(sg,mx+5,my+1,'#ffffff');px(sg,mx+5,my+3,'#ffffff');px(sg,mx+2,my+2,'#ff7fae');this.mug=[mx+2,my-1];
  for(let i=1;i<6;i++)px(sg,x0+8-i%2,y0+wh-i,'#7fd6a0');rc(sg,x0+6,y0+wh-2,5,2,'#e0a0b8');
  this.fl=[];for(let i=0;i<=60;i++){const tt=i/60,x=2+(L-4)*tt,y=L*.05+Math.sin(Math.PI*tt*3)%1*0+Math.abs(Math.sin(Math.PI*tt*2))*6*s;px(sg,x,y,'#3a2648');if(i%4===2)this.fl.push([Math.round(x),Math.round(y)+1])}
  this.st=st;this.rain=Array.from({length:40},()=>({x:rnd(0,1),y:rnd(0,1),v:rnd(.9,1.4)}));this.drops=Array.from({length:7},()=>({x:rnd(0,1),y:rnd(0,1),v:rnd(.02,.06)}));
  this.z=[];this.zt=0;this.flash=0;this.mot=Array.from({length:10},()=>({x:rnd(-1,1),y:rnd(0,1),p:rnd(0,6)}))},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s;gg.clearRect(0,0,L,L);g.drawImage(this.st,0,0);
  const [wx,wy,ww,wh]=this.win;g.save();g.beginPath();g.rect(wx,wy,ww,wh);g.clip();
  for(const r of this.rain){r.y+=r.v*dt*1.2;if(r.y>1){r.y=0;r.x=rnd(0,1)}const x=wx+r.x*ww,y=wy+r.y*wh;g.globalAlpha=.6;line(g,x,y,x-1,y+3,'#8a9ae0')}
  for(const d of this.drops){d.y+=d.v*dt;if(d.y>1){d.y=0;d.x=rnd(0,1)}g.globalAlpha=.9;px(g,wx+d.x*ww,wy+d.y*wh,'#c3ceff');px(g,wx+d.x*ww,wy+d.y*wh-1,'#8f9fe0')}
  if(this.flash<=0&&Math.random()<.0012)this.flash=1;if(this.flash>0){g.globalAlpha=this.flash*.35;rc(g,wx,wy,ww,wh,'#e8ecff');this.flash-=dt*2.5}
  g.restore();g.globalAlpha=1;for(const [x,y,a,b] of this.bars)rc(g,x,y,a,b,'#f3d6e6');
  const [lx,ly]=this.lamp;const gr=gg.createRadialGradient(lx,ly+2,0,lx,ly+2,L*.13);gr.addColorStop(0,'rgba(255,200,120,.45)');gr.addColorStop(1,'rgba(255,200,120,0)');gg.fillStyle=gr;gg.fillRect(0,0,L,L);
  g.globalAlpha=.1;g.fillStyle='#ffd39a';g.beginPath();g.ellipse(lx,L*.83,L*.16,L*.04,0,0,7);g.fill();g.globalAlpha=1;
  for(const m of this.mot){const x=lx+m.x*L*.09+Math.sin(t*.4+m.p)*3,y=ly+m.y*L*.18-((t*2+m.p*5)%(L*.18));const a=.5+.5*Math.sin(t+m.p);g.globalAlpha=a*.6;px(g,x,y,'#ffe6c0');g.globalAlpha=1}
  this.fl.forEach(([x,y],i)=>{const col=['#ffb3d1','#ffe39a','#cdb2ff','#a8ecff'][i%4],a=.55+.45*Math.sin(t*1.8+i*1.7);px(g,x,y,col);gg.globalAlpha=a;gg.fillStyle=col;gg.fillRect(x-1,y-1,3,3);gg.globalAlpha=1});
  const [cx,cy]=this.cat,br=Math.sin(t*1.7)>0?1:0;const KS=window.PJ.KITTY_SLEEP;g.drawImage(KS,0,0,KS.width,KS.height,cx,cy-br,KS.width,KS.height+br);
  this.zt+=dt;if(this.zt>1.9){this.zt=0;this.z.push({x:cx+24,y:cy+2,a:1})}for(let i=this.z.length-1;i>=0;i--){const z=this.z[i];z.y-=dt*5*s;z.x+=dt*3*s;z.a-=dt*.35;if(z.a<=0){this.z.splice(i,1);continue}g.globalAlpha=z.a;g.drawImage(ZZ,Math.round(z.x),Math.round(z.y));g.globalAlpha=1}
  const [mx,my]=this.mug;for(let i=0;i<7;i++){const yy=my-i-((t*6)%2),xx=mx+Math.round(Math.sin(t*2+i*.8));g.globalAlpha=(1-i/7)*.5;px(g,xx,yy,'#ffffff')}g.globalAlpha=1;
  present(c,w,h,this.b,this.gl,.9)}};

/* ======================= 7. Túnel de cerezos ======================= */
const Cerezo={id:'cerezo',pal:{bg:'#fbe0ea',ac:'#ee86ad'},
init(w,h){const L=pxScale(w),s=L/200;this.L=L;this.s=s;[this.b,this.g]=mk(L,L);if(window.HD)HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;
  const [st,sg]=mk(L,L);const vx=L*.5,vy=Math.round(L*.47);this.vp=[vx,vy];
  dgrad(sg,0,0,L,vy+4,['#9fc0ef','#c2c4f2','#e6c8ec','#ffd8e4']);
  for(let x=0;x<L;x++){const y=Math.round(vy-6+Math.sin(x*.05)*2+Math.abs(x-vx)*.02);rc(sg,x,y,1,vy+6-y,'#c9b8e6')}
  dgrad(sg,0,vy,L,L-vy,['#b7e2c4','#9fd6b0','#86cb9c']);
  for(let y=vy;y<L;y++){const d=(y-vy)/(L-vy),hw=2+d*L*.2;for(let x=Math.round(vx-hw);x<vx+hw;x++){const b=BAY[(y&3)*4+(x&3)];px(sg,x,y,b<5?'#c99f9e':b<12?'#d8b0ab':'#e4c2bb')}}
  for(let i=0;i<500;i++){const y=rnd(vy,L),d=(y-vy)/(L-vy);if(Math.random()>d)continue;px(sg,rnd(0,L),y,pick(['#ffb7cf','#ffd0df','#ff9ec0']))}
  const PC=['#ffb7cf','#ff9ec0','#ffcadb','#f58fb4'],haze=hx('#e6d6f0');
  const mix=(c,k)=>{const v=hx(c);return '#'+v.map((q,i)=>Math.round(q+(haze[i]-q)*k).toString(16).padStart(2,'0')).join('')};
  for(let i=0;i<9;i++){const d=Math.pow((i+1)/9,1.35),yb=vy+(L-vy)*d*1.08,hz=(1-d)*.65;
    for(const side of[-1,1]){const x=vx+side*(L*.05+L*.5*d),th=L*.06+L*.5*d,tw=Math.max(1,Math.round(1+7*d)),tc=mix('#7d5160',hz),tc2=mix('#5e3a4a',hz);
      rc(sg,x-tw/2,yb-th,tw,th,tc);rc(sg,side>0?x-tw/2:x+tw/2-1,yb-th,Math.max(1,tw/3),th,tc2);
      const r0=L*.02+L*.1*d;for(let k=0;k<16;k++){const cx=x-side*rnd(-.6,2.6)*r0,cy=yb-th-rnd(-1.4,1.3)*r0,r=Math.max(2,Math.round(r0*rnd(.5,1))),base=mix(pick(PC),hz);
        for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++){if(xx*xx+yy*yy>r*r)continue;const b=BAY[((yy+64)&3)*4+((xx+64)&3)];const q=Math.random(),dd=(yy+xx*.4)/r;let c=base;if(dd<-.35&&q<.6)c=mix('#ffe2ec',hz);else if(dd>.35&&q<.55)c=mix('#e07aa6',hz);else if(q<.12)c=mix(pick(PC),hz);px(sg,cx+xx,cy+yy,c)}}}}
  this.st=st;this.p=Array.from({length:70},()=>({x:rnd(0,L),y:rnd(-L,L),v:rnd(8,16)*s,ph:rnd(0,6),c:pick(PC),z:rnd(.4,1.3)}));
  this.bf=[0,1].map(i=>({p:i*3,c:i?'#ffffff':'#d9b8ff'}));this.t0=null},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s,[vx,vy]=this.vp;gg.clearRect(0,0,L,L);g.imageSmoothingEnabled=false;
  if(this.t0==null)this.t0=t;g.drawImage(this.st,0,0);
  const gr=gg.createRadialGradient(vx,vy-6,0,vx,vy-6,L*.25);gr.addColorStop(0,'rgba(255,240,230,.22)');gr.addColorStop(1,'rgba(255,240,230,0)');gg.fillStyle=gr;gg.fillRect(0,0,L,L);
  const P=window.PJ,cyc=18,pp=((t-this.t0)%cyc)/cyc,d=1-pp*.78,sc=.38+.62*d,yf=vy+(L-vy)*d*.95,fa=pp>.88?1-(pp-.88)/.12:pp<.04?pp/.04:1;
  g.globalAlpha=fa;const fr=(t*5|0)%4,cw=P.JOHAN_B[0].width,ch=P.JOHAN_B[0].height;
  const kxo=(Math.sin(t*.9)*18+14)*sc,hop=Math.max(0,Math.sin(t*5))*9*sc,kd=Math.cos(t*.9)>0?1:-1,kf=(t*7|0)%4,K=kd>0?P.KITTY[kf]:P.KITTY_L[kf];
  g.drawImage(K,Math.round(vx+kxo-13*sc),Math.round(yf-18*sc-hop),Math.round(K.width*sc),Math.round(K.height*sc));
  g.globalAlpha=fa*.25;g.fillStyle='#4a6a50';g.beginPath();g.ellipse(vx,yf,13*sc,2.5*sc,0,0,7);g.fill();g.globalAlpha=fa;
  g.drawImage(P.JOHAN_B[fr],Math.round(vx-12*sc),Math.round(yf-ch*sc),Math.round(cw*sc),Math.round(ch*sc));
  g.drawImage(P.ALE_B[(fr+2)%4],Math.round(vx-1*sc),Math.round(yf-ch*sc),Math.round(cw*sc),Math.round(ch*sc));
  g.globalAlpha=1;
  for(const b of this.bf){const x=vx+kxo+Math.sin(t*1.7+b.p)*14*sc,y=yf-24*sc+Math.sin(t*2.3+b.p)*7*sc,op=(t*9+b.p)%1<.5;g.globalAlpha=fa;px(g,x,y,'#5a4060');g.fillStyle=b.c;g.fillRect(x-(op?2:1),y-1,op?2:1,2);g.fillRect(x+1,y-1,op?2:1,2);g.globalAlpha=1;gg.globalAlpha=.4*fa;gg.fillStyle=b.c;gg.fillRect(x-2,y-2,5,4);gg.globalAlpha=1}
  const wind=Math.sin(t*.35)*6*s;
  for(const p of this.p){p.y+=p.v*p.z*dt;p.x+=(wind+Math.sin(t*1.3+p.ph)*6*s)*dt;if(p.y>L+3){p.y=-3;p.x=rnd(0,L)}if(p.x>L+3)p.x=-3;if(p.x<-3)p.x=L+3;const r=(t*3+p.ph)%2<1,sz=p.z>1?2:1;rc(g,p.x,p.y,r?sz+1:sz,r?sz:sz+1,p.c)}
  present(c,w,h,this.b,this.gl,.6)}};

/* ======================= 8. Constelación de Géminis ======================= */
const GP=[[.30,.14],[.52,.18],[.31,.32],[.28,.49],[.25,.63],[.21,.74],[.17,.29],[.52,.34],[.56,.49],[.59,.61],[.63,.73],[.67,.29],[.415,.33]].map(([x,y])=>[.05+x*.66,.1+y*.66]);
const GPL=[[0,2],[2,3],[3,4],[4,5],[2,6],[1,7],[7,8],[8,9],[9,10],[7,11],[2,12],[12,7]];
const Geminis={id:'geminis',pal:{bg:'#ddd4f7',ac:'#9b7fe0'},
init(w,h){const d=DPR(),[n,g]=mk(w*d,h*d);g.scale(d,d);const bg=g.createRadialGradient(w*.5,h*.45,0,w*.5,h*.5,w*.8);bg.addColorStop(0,'#1d1238');bg.addColorStop(1,'#07050f');g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='lighter';for(let i=0;i<80;i++){const tt=Math.random(),x=w*(.05+.9*tt)+rnd(-.15,.15)*w,y=h*(.92-.8*tt)+rnd(-.15,.15)*h,r=rnd(.06,.26)*w,col=pick(['255,130,200','180,130,255','130,160,255','255,180,225']);
    const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${col},${rnd(.04,.11)})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  g.globalCompositeOperation='source-over';for(let i=0;i<14;i++){const x=rnd(0,w),y=rnd(0,h),r=rnd(.05,.12)*w,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(5,3,12,.35)');gr.addColorStop(1,'rgba(5,3,12,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  for(let i=0;i<1100;i++){g.globalAlpha=rnd(.2,.85);g.fillStyle=pick(['#ffffff','#ffe6f4','#e0d4ff']);const r=rnd(.3,.9);g.beginPath();g.arc(rnd(0,w),rnd(0,h),r,0,7);g.fill()}g.globalAlpha=1;
  this.ast=[[.12,.78,.042],[.9,.12,.03],[.66,.6,.022],[.06,.4,.02],[.42,.7,.015],[.8,.9,.025]].map(([x,y,r])=>({x:x*w,y:y*h,r:r*w,vx:rnd(-3,3),vy:rnd(-2,2),a:rnd(0,6),va:rnd(-.25,.25),sh:Array.from({length:11},()=>rnd(.72,1.08)),cr:Array.from({length:3},()=>[rnd(-.4,.4),rnd(-.4,.4),rnd(.14,.26)])}));
  this.neb=n;this.st=Array.from({length:80},()=>({x:rnd(0,w),y:rnd(0,h),r:rnd(.6,1.5),p:rnd(0,6),f:rnd(1,3)}));this.sh=null;this.lt=null},
draw(c,w,h,t){tick(this)(t);const dx=Math.sin(t*.05)*w*.012,dy=Math.cos(t*.04)*h*.01;c.drawImage(this.neb,-w*.03+dx,-h*.03+dy,w*1.06,h*1.06);
  for(const s of this.st){c.globalAlpha=.3+.7*(.5+.5*Math.sin(t*s.f+s.p));c.fillStyle='#fff';c.beginPath();c.arc(s.x,s.y,s.r,0,7);c.fill()}c.globalAlpha=1;
  {const dt=this.lt2==null?0:Math.min(.1,t-this.lt2);this.lt2=t;for(const A of this.ast){A.x+=A.vx*dt;A.y+=A.vy*dt;A.a+=A.va*dt;if(A.x<-A.r*2)A.x=w+A.r*2;if(A.x>w+A.r*2)A.x=-A.r*2;if(A.y<-A.r*2)A.y=h+A.r*2;if(A.y>h+A.r*2)A.y=-A.r*2;
    c.save();c.translate(A.x,A.y);c.rotate(A.a);c.beginPath();A.sh.forEach((k,i)=>{const an=i/A.sh.length*6.283,x=Math.cos(an)*A.r*k,y=Math.sin(an)*A.r*k;i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();
    c.save();c.rotate(-A.a);const gr=c.createRadialGradient(-A.r*.45,-A.r*.45,0,0,0,A.r*1.2);gr.addColorStop(0,'#b9a9cf');gr.addColorStop(.55,'#6e5d88');gr.addColorStop(1,'#2a2238');c.fillStyle=gr;c.fill();c.restore();
    c.save();c.clip();for(const [cx,cy,cr] of A.cr){c.fillStyle='rgba(30,22,45,.45)';c.beginPath();c.ellipse(cx*A.r,cy*A.r,cr*A.r,cr*A.r*.8,0,0,7);c.fill();c.fillStyle='rgba(220,200,240,.18)';c.beginPath();c.ellipse(cx*A.r-cr*A.r*.25,cy*A.r-cr*A.r*.25,cr*A.r*.6,cr*A.r*.45,0,0,7);c.fill()}c.restore();
    c.strokeStyle='rgba(255,190,230,.35)';c.lineWidth=1;c.stroke();c.restore()}}
  const T=i=>.8+i*.42,P=GP.map(([a,b])=>[a*w,b*h]);
  c.save();c.lineCap='round';c.shadowColor='#ff9ad5';c.shadowBlur=10;c.strokeStyle='rgba(255,226,242,.8)';c.lineWidth=Math.max(1.2,w*.004);
  for(const [a,b] of GPL){const t0=Math.max(T(a),T(b))+.2,k=clamp((t-t0)/.8,0,1);if(k<=0)continue;const p=P[a],q=P[b];c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k);c.stroke()}c.restore();
  c.save();c.globalCompositeOperation='lighter';P.forEach(([x,y],i)=>{const k=clamp((t-T(i))/.6,0,1);if(k<=0)return;const big=i<2?1.6:1,pulse=.85+.15*Math.sin(t*2+i),fl=k<1?Math.sin(k*Math.PI)*2:0;
    const R=w*.032*big*(pulse+fl*.6),gr=c.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'rgba(255,240,250,.95)');gr.addColorStop(.25,'rgba(255,170,220,.45)');gr.addColorStop(1,'rgba(200,150,255,0)');c.fillStyle=gr;c.fillRect(x-R,y-R,R*2,R*2);
    const ray=w*.026*big*(pulse+fl);c.strokeStyle=`rgba(255,235,248,${.6*k})`;c.lineWidth=1;c.beginPath();c.moveTo(x-ray,y);c.lineTo(x+ray,y);c.moveTo(x,y-ray);c.lineTo(x,y+ray);c.stroke();
    c.fillStyle='#fff';c.beginPath();c.arc(x,y,w*.005*big,0,7);c.fill()});c.restore();
  const tt=clamp((t-T(GP.length)-1.2)/1.5,0,1);if(tt>0){c.save();c.globalAlpha=tt;c.textAlign='center';c.shadowColor='#ff9ad5';c.shadowBlur=14;c.fillStyle='#ffe8f5';c.font=`${(w*.095).toFixed(0)}px 'Dancing Script',cursive`;c.fillText('Géminis',w*.5,h*.88);
    c.shadowBlur=6;c.font=`700 ${(w*.034).toFixed(0)}px Nunito,sans-serif`;c.fillStyle='rgba(255,232,245,.85)';c.fillText('5 de junio',w*.5,h*.94);c.restore()}
  {const px_=w*.84,py_=h*.72,pr_=w*.038;c.save();c.strokeStyle='rgba(255,214,240,.55)';c.lineWidth=w*.008;c.beginPath();c.ellipse(px_,py_,pr_*1.9,pr_*.5,-.35,Math.PI,2*Math.PI);c.stroke();
    const pg=c.createRadialGradient(px_-pr_*.4,py_-pr_*.4,0,px_,py_,pr_);pg.addColorStop(0,'#ffd6ec');pg.addColorStop(.6,'#c48ae8');pg.addColorStop(1,'#5b3a8f');c.fillStyle=pg;c.beginPath();c.arc(px_,py_,pr_,0,7);c.fill();
    c.strokeStyle='rgba(255,226,246,.8)';c.beginPath();c.ellipse(px_,py_,pr_*1.9,pr_*.5,-.35,0,Math.PI);c.stroke();c.restore();
  }
  {const T0=T(GP.length)+3,cyc=16,u=t<T0?-1:((t-T0)%cyc);if(this.trail==null)this.trail=[];if(u>=0&&u<.05)this.trail.length=0;
    const hc=(q)=>{const a=q*6.283+Math.PI;return [w*.76+16*Math.pow(Math.sin(a),3)*w*.0055,h*.36-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*w*.0055]};
    let rx=null,ry=null,ang=0;
    if(u>=0&&u<1.5){const k=u/1.5;rx=w*1.1-(w*1.1-w*.8)*k;ry=h*.05+(h*.26-h*.05-w*.09)*k+w*.0;const e=hc(0);rx=w*1.1+(e[0]-w*1.1)*k;ry=-h*.05+(e[1]+h*.05)*k;ang=Math.atan2(e[1]+h*.05,e[0]-w*1.1)}
    else if(u>=1.5&&u<7.5){const q=(u-1.5)/6,p=hc(q),p2=hc(Math.min(1,q+.01));rx=p[0];ry=p[1];ang=Math.atan2(p2[1]-p[1],p2[0]-p[0]);if(this.trail.length===0||Math.hypot(this.trail[this.trail.length-1][0]-rx,this.trail[this.trail.length-1][1]-ry)>w*.006)this.trail.push([rx,ry])}
    else if(u>=7.5&&u<9.5){const k=(u-7.5)/2,e=hc(1);rx=e[0]-k*w*.9;ry=e[1]-k*h*.4;ang=Math.atan2(-h*.4,-w*.9)}
    const fade=u<0?0:u<11?1:clamp(1-(u-11)/3,0,1);
    if(this.trail.length&&fade>0){c.save();c.globalCompositeOperation='lighter';c.shadowColor='#ff8fc8';c.shadowBlur=12;c.strokeStyle=`rgba(255,190,226,${.85*fade})`;c.lineWidth=w*.007;c.lineCap='round';c.lineJoin='round';c.beginPath();
      this.trail.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore()}
    if(rx!=null){c.save();c.translate(rx,ry);c.rotate(ang);const s=w*.017;
      const fl=c.createRadialGradient(-s*1.6,0,0,-s*1.6,0,s*1.4);fl.addColorStop(0,'rgba(255,240,180,1)');fl.addColorStop(.4,'rgba(255,140,90,.8)');fl.addColorStop(1,'rgba(255,90,120,0)');c.fillStyle=fl;c.beginPath();c.ellipse(-s*1.6,0,s*(1.2+Math.random()*.4),s*.55,0,0,7);c.fill();
      c.fillStyle='#e2384e';c.beginPath();c.moveTo(-s*.6,-s*.45);c.lineTo(-s*1.2,-s*1);c.lineTo(-s*.2,-s*.45);c.fill();c.beginPath();c.moveTo(-s*.6,s*.45);c.lineTo(-s*1.2,s*1);c.lineTo(-s*.2,s*.45);c.fill();
      const bg=c.createLinearGradient(0,-s*.5,0,s*.5);bg.addColorStop(0,'#ffffff');bg.addColorStop(1,'#ffc6dc');c.fillStyle=bg;c.beginPath();c.ellipse(0,0,s*1.1,s*.5,0,0,7);c.fill();
      c.fillStyle='#e2384e';c.beginPath();c.ellipse(s*.85,0,s*.32,s*.42,0,-Math.PI/2,Math.PI/2);c.fill();c.fillStyle='#8fd0ff';c.beginPath();c.arc(s*.1,0,s*.22,0,7);c.fill();c.strokeStyle='#ffffff';c.lineWidth=1;c.stroke();c.restore()}}
  if(!this.sh&&Math.random()<.004)this.sh={x:rnd(w*.2,w),y:rnd(0,h*.4),k:0};if(this.sh){const s=this.sh;s.k+=.02;const x=s.x-s.k*w*.5,y=s.y+s.k*w*.25,gr=c.createLinearGradient(x,y,x+w*.12,y-w*.06);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=gr;c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.12,y-w*.06);c.stroke();if(s.k>1)this.sh=null}
}};

window.ESCENAS=[Rosa,Ascii,Gato,Prado,Lago,Cuarto,Cerezo,Geminis];
window.KIT={mk,px,rc,line,dgrad,ridge,ridgeY,pxScale,present,blob,spr,strSpr,BAY,hx,rnd,pick,clamp,cloudSpr,tick,inE,DPR};
})();
