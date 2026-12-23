/* Escenas nuevas interactivas: tocar la escena hace que pasen cosas. */
(function(){
const {mk,px,rc,line,dgrad,ridge,ridgeY,pxScale,present,blob,spr,BAY,hx,rnd,pick,clamp,cloudSpr,tick,inE}=window.KIT;
const P=window.PJ;
function setup(o,w){const L=pxScale(w),s=L/200;o.L=L;o.s=s;[o.b,o.g]=mk(L,L);if(window.HD)HD.lienzo(o);[o.gl,o.gg]=mk(L,L);o.lt=null;return [L,s]}
function moon(g,mx,my,mr,col,cr){for(let y=-mr;y<=mr;y++)for(let x=-mr;x<=mr;x++){const d=x*x+y*y;if(d>mr*mr)continue;let c=col;for(const [a,b,r] of (cr||[[-.3,-.25,.3],[.35,.2,.22],[-.05,.45,.16]]))if((x/mr-a)**2+(y/mr-b)**2<r*r)c=BAY[((y+64)&3)*4+((x+64)&3)]<10?'#e6d6bc':'#f2e4ca';px(g,mx+x,my+y,c)}}
function stars(n,L,maxY){return Array.from({length:n},()=>[rnd(0,L)|0,rnd(0,maxY)|0,rnd(0,6),Math.random()<.12])}
function drawStars(g,gg,S,t){for(const [x,y,p,big] of S){const a=.5+.5*Math.sin(t*1.6+p);if(a<.3)continue;px(g,x,y,a>.75?'#ffffff':'#c9bfff');if(big&&a>.6){gg.fillStyle='#e0d8ff';gg.fillRect(x-1,y-1,3,3)}}}
function shooting(o,g,gg,L){if(o.sh){const s=o.sh;s.k+=1;for(let i=0;i<8;i++){g.globalAlpha=1-i/8;px(g,s.x-s.k*s.d-i*s.d,s.y+(s.k+i)*.5,'#ffffff')}g.globalAlpha=1;gg.fillStyle='#fff';gg.fillRect(s.x-s.k*s.d-1,s.y+s.k*.5-1,3,3);if(s.k>34)o.sh=null}}
function heartsDraw(o,g,gg,dt){for(let i=o.hearts.length-1;i>=0;i--){const h=o.hearts[i];h.y-=dt*(h.v||7);h.x+=Math.sin(h.y*.3)*.12;h.a-=dt*.4;if(h.a<=0){o.hearts.splice(i,1);continue}g.globalAlpha=h.a;g.drawImage(P.HEART,Math.round(h.x),Math.round(h.y));g.globalAlpha=1;gg.globalAlpha=h.a*.7;gg.fillStyle='#ff7fae';gg.fillRect(h.x,h.y,7,6);gg.globalAlpha=1}}
function lerp(a,b,k){return a+(b-a)*clamp(k,0,1)}
function ease(k){k=clamp(k,0,1);return k*k*(3-2*k)}
function disc(g,cx,cy,r,c1,c2,c3){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=x*x+y*y;if(d>r*r)continue;const sh=(x+y)/(r*1.4);let c=c1;if(sh>.35)c=c2;if(sh>.7||d>(r-.8)**2&&x+y>0)c=c3;if(sh<-.55&&BAY[((y+64)&3)*4+((x+64)&3)]<6)c='#ffffff';px(g,cx+x,cy+y,c)}}
const CRAB=spr(7,4,(x,y)=>{const X=x|0,Y=y|0;if(Y===0&&(X===2||X===4))return '#2a1a20';if(Y===0&&(X===0||X===6))return '#ff7a62';if(inE(x,y,3.5,2.2,2.6,1.4))return Y===3?'#d9503e':'#ff6b55';if(Y===3&&(X===0||X===6))return '#d9503e';return 0},'#5a2028');

/* ======================= 1. Playa de noche en Chimbote ======================= */
const Playa={id:'playa',pal:{bg:'#d8daf3',ac:'#7b84d4'},
init(w,h){const [L,s]=setup(this,w);const H0=Math.round(L*.5),S0=Math.round(L*.72);this.H0=H0;this.S0=S0;
  const [st,sg]=mk(L,L);dgrad(sg,0,0,L,H0,['#0a0f2e','#141947','#232661','#373279','#55418d','#7a56a0']);
  const mx=Math.round(L*.72),my=Math.round(L*.17),mr=Math.round(L*.045);this.moon=[mx,my,mr];moon(sg,mx,my,mr,'#fbf1dc');
  for(let x=0;x<L;x++){const a=Math.max(0,1-Math.abs(x-L*.18)/(L*.16)),b=Math.max(0,1-Math.abs(x-L*.88)/(L*.1));const hh=Math.round(a*a*12*s+b*b*8*s);if(hh>0)rc(sg,x,H0-hh,1,hh,'#191a42')}
  dgrad(sg,0,H0,L,S0-H0,['#1c2358','#252d6a','#2f387c','#38428a']);
  dgrad(sg,0,S0,L,L-S0,['#bfa08a','#b39380','#a38371','#957563']);for(let i=0;i<300;i++){const x=rnd(0,L)|0,y=rnd(S0+4,L)|0;px(sg,x,y,pick(['#cbb09a','#8e705f','#d8c0aa']))}
  for(let i=0;i<10;i++){const x=rnd(0,L)|0,y=rnd(S0+12,L-3)|0;px(sg,x,y,'#ffe6ee');px(sg,x+1,y,'#f5c8d8')}
  const pe=Math.round(L*.36),py=H0+Math.round(8*s);rc(sg,0,py,pe,2,'#3a2a3a');rc(sg,0,py+2,pe,1,'#24182a');for(let x=2;x<pe;x+=7)rc(sg,x,py+3,1,Math.round(10*s)+(x/pe)*-6,'#24182a');
  this.lamps=[];for(let x=6;x<pe;x+=16){rc(sg,x,py-8,1,8,'#4a3a4a');this.lamps.push([x,py-9])}
  this.st=st;this.S=stars(70,L,H0*.85);this.crabs=[0,1].map(i=>({x:rnd(L*.1,L*.9),y:rnd(S0+14,L-6),v:0,t:rnd(0,2)}));this.kx=L*.2;this.kd=1;this.hearts=[];this.sh=null;this.splash=[]},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s,H0=this.H0,S0=this.S0;gg.clearRect(0,0,L,L);g.drawImage(this.st,0,0);drawStars(g,gg,this.S,t);
  const [mx,my,mr]=this.moon;gg.globalAlpha=.25;gg.fillStyle='#fff0d8';gg.beginPath();gg.arc(mx,my,mr,0,7);gg.fill();gg.globalAlpha=1;
  for(let y=H0+1;y<S0;y++){const k=(y-H0)/(S0-H0);for(let i=0;i<3;i++){const x=((t*(6+i*3)*s+i*67+y*37)%(L+20))-10,wd=Math.round(3+k*8);if((y+i)%3)continue;rc(g,x,y,wd,1,k<.5?'#3d4790':'#4a56a0')}
    if((y+(t*7|0))%3===0){const wd=Math.round(2+Math.abs(Math.sin(t*2+y))*3+k*5),x=mx-wd/2+Math.sin(t+y*.3);rc(g,x,y,wd,1,'#f0e2c4');gg.globalAlpha=.35;gg.fillStyle='#ffecc8';gg.fillRect(x,y,wd,1);gg.globalAlpha=1}}
  const sh1=S0+Math.round((4+Math.sin(t*.7)*4)*s),sh2=S0+Math.round((2+Math.sin(t*.7+2.2)*3)*s);
  for(let x=0;x<L;x++){const yy=sh1+Math.round(Math.sin(x*.12+t*1.5)*1.2);rc(g,x,S0,1,yy-S0,'#7e6a6e');g.globalAlpha=.9;px(g,x,yy,'#f4f2ff');if((x+(t*10|0))%5<2)px(g,x,yy-1,'#cfd6ff');const y2=sh2+Math.round(Math.sin(x*.09-t)*1);g.globalAlpha=.55;px(g,x,y2,'#dfe4ff');g.globalAlpha=1}
  for(const [x,y] of this.lamps){const a=.75+.25*Math.sin(t*3+x);px(g,x,y,'#ffe2a0');gg.globalAlpha=a;gg.fillStyle='#ffd27a';gg.fillRect(x-2,y-2,5,5);gg.globalAlpha=.25;gg.fillRect(x-1,H0+12,3,(S0-H0-12));gg.globalAlpha=1}
  {const JL=this.JL||(this.JL=P.JOHAN.map(P.flip)),cyc=26,u=t%cyc,right=u<13,k=right?u/13:(u-13)/13,x=right?lerp(L*.04,L*.74,k):lerp(L*.74,L*.04,k),y=S0+Math.round(17*s),fr=(t*6|0)%4;
    this.fp=this.fp||[];this.ft=(this.ft||0)+dt;if(this.ft>.35){this.ft=0;this.fp.push([x+5,y,t],[x+16,y,t])}this.fp=this.fp.filter(f=>t-f[2]<7);for(const f of this.fp){g.globalAlpha=.5*(1-(t-f[2])/7);px(g,f[0],f[1],'#7d6457');g.globalAlpha=1}
    if(right){g.drawImage(P.JOHAN[fr],Math.round(x),y-26);g.drawImage(P.ALE[(fr+2)%4],Math.round(x+11),y-26)}else{g.drawImage(P.ALE_L[(fr+2)%4],Math.round(x),y-26);g.drawImage(JL[fr],Math.round(x+11),y-26)}
    px(g,Math.round(x+10),y-11,'#e4ad86');px(g,Math.round(x+11),y-11,'#e4ad86');if((u%6)<.03)this.hearts.push({x:x+8,y:y-36,a:1})}
  const tgt=this.crabs[0];for(const cb of this.crabs){cb.t-=dt;if(cb.t<0){cb.v=rnd(-1,1)*14*s;cb.t=rnd(.6,2)}const near=Math.abs(this.kx-cb.x)<16*s;if(near&&cb===tgt){cb.v=(cb.x>this.kx?1:-1)*30*s}cb.x=clamp(cb.x+cb.v*dt,4,L-10);if(cb.x<=4||cb.x>=L-10)cb.v*=-1;
    const leg=(t*12|0)%2;g.drawImage(CRAB,Math.round(cb.x),Math.round(cb.y-4+(Math.abs(cb.v)>1?leg*.5:0)))}
  const dx=tgt.x-14*s-this.kx;this.kd=dx>0?1:-1;this.kx+=clamp(dx,-1,1)*Math.min(Math.abs(dx),dt*22*s);const run=Math.abs(dx)>2,hop=run?Math.abs(Math.sin(t*9))*3:0,K=(this.kd>0?P.KITTY:P.KITTY_L)[run?(t*10|0)%4:1];g.drawImage(K,Math.round(this.kx),Math.round(tgt.y-17-hop));
  for(let i=this.splash.length-1;i>=0;i--){const p=this.splash[i];p.r+=dt*10;if(p.r>10){this.splash.splice(i,1);continue}g.globalAlpha=1-p.r/10;for(let a=0;a<6.28;a+=.4)px(g,p.x+Math.cos(a)*p.r,p.y+Math.sin(a)*p.r*.35,'#dbe2ff');g.globalAlpha=1}
  if(!this.sh&&Math.random()<.003)this.sh={x:rnd(L*.3,L),y:rnd(4,H0*.5),k:0,d:1};shooting(this,g,gg,L);heartsDraw(this,g,gg,dt);
  present(c,w,h,this.b,this.gl,.85)},
tap(nx,ny){const L=this.L,x=nx*L,y=ny*L;if(y<this.H0){this.sh={x:x+20,y:Math.max(4,y-10),k:0,d:1};this.hearts.push({x:x-3,y:y-3,a:1,v:4})}else if(y<this.S0)this.splash.push({x,y,r:0});else this.hearts.push({x:x-3,y:y-6,a:1})}};

/* ======================= 2. Linternas flotantes ======================= */
const Linternas={id:'linternas',pal:{bg:'#f4dce4',ac:'#e48a8a'},
init(w,h){const [L,s]=setup(this,w);const H0=Math.round(L*.6),G0=Math.round(L*.8);this.H0=H0;this.G0=G0;
  const [U,ug]=mk(L,H0);dgrad(ug,0,0,L,H0,['#120c30','#22174a','#3d2468','#6a3a8a','#a95a98','#e3858c','#f5ac8c']);ridge(ug,L,H0*.86,L*.03,.04,1,'#5a3a78');ridge(ug,L,H0*.93,L*.02,.07,3,'#3e2860');this.U=U;
  const [F,fg]=mk(L,L);ridge(fg,L,G0,L*.02,.03,2,'#241a38');for(let i=0;i<260;i++){const x=rnd(0,L)|0,y=rnd(G0,L)|0;px(fg,x,y,pick(['#2f2448','#1c142c','#3a2c55']))}
  const tx=Math.round(L*.12),ty=ridgeY(tx,G0,L*.02,.03,2);rc(fg,tx,ty-40*s,3,40*s,'#140e20');for(let i=0;i<60;i++){const a=rnd(0,6.28),r=rnd(0,16*s);rc(fg,tx+Math.cos(a)*r*1.3,ty-44*s+Math.sin(a)*r*.8,3,3,pick(['#1a1228','#221834']))}
  this.F=F;this.S=stars(60,L,H0*.5);this.lan=[];this.sp=0;this.hearts=[];for(let i=0;i<10;i++)this.spawn(rnd(L*.3,L*.8),rnd(L*.1,L*.6),false)},
spawn(x,y,heart){this.lan.push({x,y,vx:rnd(-2,2),vy:-rnd(5,8),ph:rnd(0,6),heart:heart||Math.random()<.1,z:rnd(.6,1)})},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s,H0=this.H0,G0=this.G0;gg.clearRect(0,0,L,L);
  g.drawImage(this.U,0,0);for(const [x,y,p] of this.S){const a=(.5+.5*Math.sin(t*1.5+p))*clamp(t/6,0,1);if(a>.4)px(g,x,y,'#ffffff')}
  for(let i=0;i<G0-H0;i++){const sy=H0-1-i;if(sy<0)break;const off=Math.round(Math.sin(t*1.4+i*.6)*(.5+i/12));g.drawImage(this.U,0,sy,L,1,off,H0+i,L,1)}g.globalAlpha=.4;rc(g,0,H0,L,G0-H0,'#1a1238');g.globalAlpha=1;
  this.sp+=dt;if(this.sp>1.6&&this.lan.length<40){this.sp=0;this.spawn(L*.5+rnd(-8,8),G0-8,false)}
  for(let i=this.lan.length-1;i>=0;i--){const l=this.lan[i];l.y+=l.vy*dt*l.z;l.x+=(l.vx+Math.sin(t*.8+l.ph)*2)*dt;if(l.y<-6){this.lan.splice(i,1);continue}
    const f=.75+.25*Math.sin(t*9+l.ph*3),sz=l.y<H0*.4?1:l.y<H0*.7?2:3;
    if(l.heart){const x=Math.round(l.x),y=Math.round(l.y);g.drawImage(P.HEART,x-3,y-3);gg.globalAlpha=f*.55;gg.fillStyle='#ff8fb8';gg.fillRect(x-4,y-4,9,8);gg.globalAlpha=1}
    else{rc(g,l.x,l.y,sz,sz+1,'#ffc47a');if(sz>1)px(g,l.x,l.y-1,'#c86a3a');px(g,l.x+(sz>1?1:0),l.y+sz,'#fff2c0');gg.globalAlpha=f*.6;gg.fillStyle='#ffc870';gg.fillRect(l.x-sz+1,l.y-sz+1,sz*2+1,sz*2+1);gg.globalAlpha=1}
    if(l.y<H0){const ry=2*H0-l.y;if(ry<G0){g.globalAlpha=.45*f;px(g,l.x,ry,l.heart?'#ff8fb8':'#ffb35a');g.globalAlpha=1}}}
  g.drawImage(this.F,0,0);
  {const cx=Math.round(L*.42),base=G0+1,cyc=7,u=t%cyc,cyN=Math.floor(t/cyc);g.drawImage(P.JOHAN_B[1],cx,base-27);g.drawImage(P.ALE_B[1],cx+11,base-26);g.drawImage(P.KITTY_BACK,cx+30,base-16);
    if(u<3){const lx=cx+12,ly=u<1.8?base-17:lerp(base-17,base-31,(u-1.8)/1.2),f=.8+.2*Math.sin(t*9);
      line(g,cx+10,base-15,lx-2,ly+3,'#e4ad86');line(g,cx+13,base-14,lx+2,ly+3,'#e4ad86');
      rc(g,lx-2,ly-4,5,1,'#c86a3a');rc(g,lx-2,ly-3,5,4,'#ffcf8a');rc(g,lx-1,ly-3,3,4,'#ffe6b8');rc(g,lx-1,ly+1,3,1,'#f0a860');px(g,lx,ly,'#fff6d0');px(g,lx-2,ly-2,'#f0b070');px(g,lx+2,ly-2,'#f0b070');gg.globalAlpha=f*.45;gg.fillStyle='#ffc870';gg.fillRect(lx-3,ly-4,7,7);gg.globalAlpha=1}
    else{px(g,cx+10,base-12,'#e4ad86');px(g,cx+11,base-12,'#e4ad86');if(this.rel!==cyN){this.rel=cyN;this.lan.push({x:cx+12,y:base-31,vx:rnd(-1,1),vy:-6,ph:0,heart:true,z:1,big:1});this.hearts.push({x:cx+8,y:base-40,a:1})}}}
  heartsDraw(this,g,gg,dt);
  present(c,w,h,this.b,this.gl,.7)},
tap(nx,ny){const L=this.L;this.spawn(nx*L,Math.min(ny*L,this.G0-6),Math.random()<.35)}};

/* ======================= 3. Cumpleaños (5 de junio) ======================= */
const Cumple={id:'cumple',fecha:'06-05',pal:{bg:'#fde0ea',ac:'#f07aa6'},
init(w,h){const [L,s]=setup(this,w);this.w=w;const [st,sg]=mk(L,L);dgrad(sg,0,0,L,L*.72,['#ffd9e6','#ffcfe0','#f9c4dc']);for(let y=6;y<L*.7;y+=10)for(let x=((y/10|0)%2)*5;x<L;x+=10)px(sg,x,y,'#ffe8f0');
  const T=Math.round(L*.72);rc(sg,0,T,L,L,'#e8a4c0');rc(sg,0,T,L,2,'#fff0f6');for(let x=0;x<L;x+=8)rc(sg,x,T+2,4,L,'#efb2cb');
  for(let i=0;i<14;i++){const x0=i*L/13,y0=L*.08+Math.sin(i/13*Math.PI)*L*.06;const c=['#ff8fb8','#c9a6ff','#e2384e','#ffe08a'][i%4];for(let k=0;k<7;k++)rc(sg,x0+k*.6,y0+k,Math.max(1,7-k),1,c)}
  const cx=Math.round(L*.5),cy=T;this.cake=[cx,cy];const tier=(w2,h2,y,c1,c2)=>{rc(sg,cx-w2/2,y-h2,w2,h2,c1);rc(sg,cx-w2/2,y-h2,w2,2,'#fff7fb');for(let x=cx-w2/2;x<cx+w2/2;x+=3){const d=1+((x*7)%4);rc(sg,x,y-h2+2,2,d,'#fff7fb')}rc(sg,cx-w2/2,y-2,w2,2,c2)};
  rc(sg,cx-56*s,cy-3,112*s,3,'#ffffff');tier(96*s,28*s,cy-3,'#ffb3cf','#f08cb4');tier(72*s,24*s,cy-31*s,'#ffd0e2','#f5a8c8');tier(48*s,20*s,cy-55*s,'#ffb3cf','#f08cb4');
  for(let i=0;i<8;i++){const x=cx-40*s+i*11*s;rc(sg,x,cy-34*s,3,3,'#e2384e');px(sg,x+1,cy-35*s,'#5fbf7a')}
  this.candles=[];for(let i=0;i<5;i++){const x=Math.round(cx-16*s+i*8*s),y=Math.round(cy-86*s);rc(sg,x,y,2,11*s,i%2?'#c9a6ff':'#ffffff');px(sg,x,y,'#e2384e');this.candles.push({x,y,on:true,smoke:0})}
  this.st=st;this.bal=[['#ff8fb8',.08],['#c9a6ff',.17],['#e2384e',.86],['#ffe08a',.93],['#ffb3cf',.12]].map(([c,x],i)=>({c,x:x*L,y:L*(.42+(i%2)*.08+(i===4?.12:0)),p:rnd(0,6)}));this.conf=[];this.hearts=[];this.done=0;this.fw=[]},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s;gg.clearRect(0,0,L,L);g.drawImage(this.st,0,0);
  for(const b of this.bal){const y=b.y+Math.sin(t*1.2+b.p)*3,x=b.x+Math.sin(t*.7+b.p)*2;line(g,x,y+6,x+Math.sin(t+b.p)*2,y+30*this.s,'#b48aa0');const r=Math.round(6*this.s);disc(g,Math.round(x),Math.round(y),r,b.c,b.c,b.d||(b.d='#'+window.KIT.hx(b.c).map(v=>Math.round(v*.78).toString(16).padStart(2,'0')).join('')));px(g,x-2,y-3,'#ffffff');px(g,x,y+r+1,b.c)}
  const [cx,cy]=this.cake;
  for(const cd of this.candles){if(cd.on){const f=(t*12+cd.x)%2<1;px(g,cd.x,cd.y-2,'#ffe28a');px(g,cd.x+(f?1:0),cd.y-3,'#ff9a4a');px(g,cd.x,cd.y-1,'#ffffff');gg.fillStyle='#ffc86a';gg.globalAlpha=.9;gg.fillRect(cd.x-2,cd.y-5,5,6);gg.globalAlpha=1}
    else if(cd.smoke>0){cd.smoke-=dt*.5;for(let i=0;i<5;i++){g.globalAlpha=cd.smoke*(1-i/5);px(g,cd.x+Math.sin(t*3+i)*1.5,cd.y-3-i*2-(1-cd.smoke)*6,'#cfc2d6')}g.globalAlpha=1}}
  const lit=this.candles.filter(c=>c.on).length;
  if(lit===0){if(!this.done){this.done=t;for(let i=0;i<90;i++)this.conf.push({x:rnd(0,L),y:rnd(-L,0),v:rnd(12,24),c:pick(['#ff8fb8','#c9a6ff','#e2384e','#ffe08a','#9fe8ff']),p:rnd(0,6)});this.fw.push({x:L*.3,y:L*.25,k:0},{x:L*.7,y:L*.2,k:0})}
    if(t-this.done>9){this.candles.forEach(c=>c.on=true);this.done=0}}
  for(let i=this.conf.length-1;i>=0;i--){const p=this.conf[i];p.y+=p.v*dt;p.x+=Math.sin(t*2+p.p)*.3;if(p.y>L){this.conf.splice(i,1);continue}rc(g,p.x,p.y,(t*4+p.p)%2<1?2:1,(t*4+p.p)%2<1?1:2,p.c)}
  for(let i=this.fw.length-1;i>=0;i--){const f=this.fw[i];f.k+=dt;if(f.k>2){this.fw.splice(i,1);continue}for(let a=0;a<6.28;a+=.13){const q=a,hxp=16*Math.pow(Math.sin(q),3),hyp=-(13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q)),r=f.k*1.1*this.s;const x=f.x+hxp*r,y=f.y+hyp*r+f.k*f.k*4;g.globalAlpha=clamp(1.6-f.k,0,1);px(g,x,y,'#ff9cc8');gg.globalAlpha=g.globalAlpha;gg.fillStyle='#ff8fb8';gg.fillRect(x-1,y-1,3,3)}g.globalAlpha=1;gg.globalAlpha=1}
  g.drawImage(P.KITTY_SIT,Math.round(cx+58*s),Math.round(cy-19));const hx_=Math.round(cx+64*s),hy_=Math.round(cy-22);for(let i=0;i<4;i++)rc(g,hx_-i*.5+1,hy_-i,Math.max(1,4-i),1,i%2?'#ffe08a':'#c9a6ff');px(g,hx_+1,hy_-5,'#ff8fb8');
  heartsDraw(this,g,gg,dt);present(c,w,h,this.b,this.gl,.6);
  c.save();c.textAlign='center';c.fillStyle='#c2417a';c.shadowColor='#ffffff';c.shadowBlur=8;c.font=`${(w*.085).toFixed(0)}px 'Dancing Script',cursive`;c.fillText('Feliz cumpleaños, Ale',w*.5,h*.21);{const ed=new Date().getFullYear()-2007;c.save();c.font=`600 ${(w*.075).toFixed(0)}px 'Dancing Script',cursive`;c.shadowBlur=8;c.fillText(`¡tus ${ed} añitos! ♥`,w*.5,h*.29);c.restore()}
  c.font=`700 ${(w*.035).toFixed(0)}px Nunito,sans-serif`;c.fillStyle='rgba(120,40,80,.75)';c.shadowBlur=0;c.fillText(lit===0?'¡Pide un deseo! ♥':'Toca las velas para apagarlas',w*.5,h*.965);c.restore()},
tap(nx,ny){const L=this.L,x=nx*L;let best=null,bd=1e9;for(const cd of this.candles){if(!cd.on)continue;const d=Math.abs(cd.x-x);if(d<bd){bd=d;best=cd}}if(best){best.on=false;best.smoke=1}else this.hearts.push({x:x-3,y:ny*L,a:1})}};

/* ======================= 4. Aurora boreal ======================= */
const Aurora={id:'aurora',pal:{bg:'#d9e6f2',ac:'#7fb7d6'},
init(w,h){const [L,s]=setup(this,w);const [st,sg]=mk(L,L);dgrad(sg,0,0,L,L*.72,['#040818','#08112a','#0e1a3c','#16244c','#1e2e5a']);
  for(let x=0;x<L;x++){const y=ridgeY(x,L*.6,L*.06,.03,1);for(let yy=y;yy<L;yy++){const d=yy-y,nieve=y<L*.57&&d<(L*.57-y)*.9+1;px(sg,x,yy,nieve?(d<1?'#dfe6ff':'#b9c4ec'):(d<1?'#46528c':'#34407a'))}}
  const G=Math.round(L*.76);for(let x=0;x<L;x++){const y=ridgeY(x,G,L*.03,.025,2);for(let yy=y;yy<L;yy++)px(sg,x,yy,yy<y+2?'#ffffff':(BAY[(yy&3)*4+(x&3)]<4?'#c9cdec':'#e3e4f6'))}
  const tree=(x,b,hh)=>{for(let i=0;i<hh;i++){const ww=Math.floor(i/2.2)+1;rc(sg,x-ww/2,b-hh+i,ww,1,'#0f2a2a');if(i%4===0)rc(sg,x-ww/2,b-hh+i,ww,1,'#e8ecff')}rc(sg,x,b,1,3,'#2a1a20')};
  for(const [fx,hh] of [[.05,34],[.12,26],[.2,20],[.86,30],[.94,38],[.78,22]]){const x=Math.round(fx*L);tree(x,ridgeY(x,G,L*.03,.025,2)+1,Math.round(hh*s))}
  this.st=st;this.G=G;this.S=stars(90,L,L*.6);this.snow=Array.from({length:60},()=>({x:rnd(0,L),y:rnd(0,L),v:rnd(6,14),p:rnd(0,6)}));this.boost=0;this.hearts=[];this.sh=null},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s;gg.clearRect(0,0,L,L);g.drawImage(this.st,0,0);drawStars(g,gg,this.S,t);this.boost=Math.max(0,this.boost-dt*.5);
  const cols=[['#5ef0c0','#c08cff'],['#7affd6','#ff9ad5'],['#9ad8ff','#e6a6ff']];
  for(let k=0;k<3;k++){const [c1,c2]=cols[k];for(let x=0;x<L;x++){const yc=L*(.16+k*.06)+Math.sin(x*.028+t*.35+k*2)*L*.06+Math.sin(x*.011-t*.22+k)*L*.05,len=L*(.1+.08*(.5+.5*Math.sin(x*.17+t*1.3+k)));
    const a=(.16+.12*Math.sin(x*.05+t+k)+this.boost*.25);g.globalAlpha=a;rc(g,x,yc,1,len*.55,c1);g.globalAlpha=a*.7;rc(g,x,yc-len*.45,1,len*.45,c2);gg.globalAlpha=a*1.2;gg.fillStyle=c1;gg.fillRect(x,yc,1,len*.5);gg.fillStyle=c2;gg.fillRect(x,yc-len*.4,1,len*.4)}}
  g.globalAlpha=1;gg.globalAlpha=1;
  const G=this.G,Z=1.45,ax=Math.round(L*.38),ay=ridgeY(ax+14,G,L*.03,.025,2)+1,PO=window.PJHD&&PJHD.POSES,pt=PO&&((t*.12)%1)>.55;
  const dz=(sp,x,y)=>g.drawImage(sp,x,y-sp.height*Z,sp.width*Z,sp.height*Z);
  dz(P.JOHAN_B[1],ax,ay);dz(pt?PO.A_B_SENALA:P.ALE_B[1],ax+13*Z,ay+Z);g.fillStyle='#efbc98';g.fillRect(ax+11*Z,ay-11.4*Z,3*Z,1*Z);
  /* bufandas */
  g.fillStyle='#e2384e';g.fillRect(ax+3.6*Z,ay-16.6*Z,7.6*Z,1.6*Z);g.fillRect(ax+8.6*Z,ay-15.2*Z,1.6*Z,3.4*Z);g.fillStyle='#b5283c';g.fillRect(ax+3.6*Z,ay-15.4*Z,7.6*Z,.5*Z);
  g.fillStyle='#ffb3cf';g.fillRect(ax+16.4*Z,ay-15.8*Z,7.4*Z,1.6*Z);g.fillRect(ax+17.4*Z,ay-14.4*Z,1.6*Z,3.2*Z);g.fillStyle='#f08cb4';g.fillRect(ax+16.4*Z,ay-14.6*Z,7.4*Z,.5*Z);
  if(pt&&Math.random()<dt*2)this.boost=Math.min(1,this.boost+.3);
  {const kz=1.3,kx=Math.round(L*.66),ky=ridgeY(kx+8,G,L*.03,.025,2)+1;g.drawImage(P.KITTY_BACK,kx,ky-P.KITTY_BACK.height*kz,P.KITTY_BACK.width*kz,P.KITTY_BACK.height*kz)}
  if((t*.4|0)%2===0){const a=(t*1.6)%1;g.globalAlpha=(1-a)*.5;px(g,ax+9*Z+a*2,ay-27*Z-a*6,'#ffffff');px(g,ax+22*Z-a*2,ay-26*Z-a*6,'#ffffff');g.globalAlpha=1}
  for(const f of this.snow){f.y+=f.v*dt;f.x+=Math.sin(t+f.p)*.15;if(f.y>L){f.y=-2;f.x=rnd(0,L)}px(g,f.x,f.y,'#ffffff')}
  if(!this.sh&&Math.random()<.003)this.sh={x:rnd(L*.3,L),y:rnd(4,L*.3),k:0,d:1};shooting(this,g,gg,L);heartsDraw(this,g,gg,dt);
  present(c,w,h,this.b,this.gl,1)},
tap(nx,ny){this.boost=1;const L=this.L;this.sh={x:nx*L+20,y:Math.max(4,ny*L-8),k:0,d:1}}};

/* ======================= 5. Muñecos de nieve ======================= */
const Nieve={id:'nieve',pal:{bg:'#dde4f6',ac:'#8aa0e0'},
init(w,h){const [L,s]=setup(this,w);const [st,sg]=mk(L,L);dgrad(sg,0,0,L,L,['#0e1636','#172350','#22306a','#2e3e80','#33448a']);
  const G=Math.round(L*.78);this.G=G;for(let x=0;x<L;x++){const y=ridgeY(x,G,L*.015,.03,1);for(let yy=y;yy<L;yy++)px(sg,x,yy,yy<y+2?'#ffffff':(BAY[(yy&3)*4+(x&3)]<4?'#c9cfee':'#e6e9f8'))}
  const lx=Math.round(L*.85);rc(sg,lx,G-60*s,2,60*s,'#2a2440');rc(sg,lx-4,G-64*s,10,4,'#3a3458');this.lamp=[lx+1,G-60*s];
  for(const [fx,hh] of [[.06,40],[.15,28],[.94,24]]){const x=Math.round(fx*L);for(let i=0;i<hh*s;i++){const ww=Math.floor(i/2)+1;rc(sg,x-ww/2,G-hh*s+i,ww,1,i%5===0?'#f0f2ff':'#16322f')}}
  this.st=st;this.snow=Array.from({length:80},()=>({x:rnd(0,L),y:rnd(0,L),v:rnd(6,14),p:rnd(0,6)}));this.t0=null;this.hearts=[];this.puff=[]},
man(g,x,G,k,her,armK,t){const s=this.s,b=Math.round(10*s),m=Math.round(8*s),hd=Math.round(6*s);
  const drop=(i,r,yb)=>{const kk=clamp((k-i)*1.5,0,1);if(kk<=0)return null;const y=lerp(-20,yb,ease(kk))-(kk<1?0:0);disc(g,x,Math.round(y),r,'#ffffff','#e1e6fa','#aeb6dc');return y};
  const y1=drop(0,b,G-b),y2=drop(.7,m,G-2*b-m+3),y3=drop(1.4,hd,G-2*b-2*m-hd+5);if(y3==null)return;
  if(k>2.2){const sy=Math.round(G-2*b-2*m+5);rc(g,x-hd,sy,hd*2,2,her?'#ffb3cf':'#e2384e');rc(g,x+(her?-hd+1:hd-3),sy+2,2,5,her?'#ffb3cf':'#e2384e');
    const hy=Math.round(y3);px(g,x-2,hy-1,'#2a1a20');px(g,x+2,hy-1,'#2a1a20');px(g,x+3,hy+1,'#ff9a4a');px(g,x+4,hy+1,'#ff9a4a');for(let i=-1;i<=1;i++)px(g,x+i,hy+3,'#2a1a20');
    if(her){rc(g,x-1,hy-hd-2,3,2,'#ff7fae');px(g,x-2,hy-hd-3,'#ff7fae');px(g,x+2,hy-hd-3,'#ff7fae');px(g,x-3,hy+1,'#ffb3cf');px(g,x+3,hy+2,'#ffb3cf')}
    else{rc(g,x-hd+1,hy-hd-1,hd*2-1,2,'#2a2238');rc(g,x-hd+3,hy-hd-6,hd*2-5,5,'#2a2238');rc(g,x-hd+3,hy-hd-2,hd*2-5,1,'#e2384e');px(g,x-3,hy+1,'#ffb3cf')}
    for(let i=0;i<3;i++)px(g,x,Math.round(y2)-3+i*3,'#2a1a20');
    const ay=Math.round(y2)-2,dir=her?-1:1,reach=lerp(6,14,armK)*s;line(g,x+dir*m,ay,x+dir*(m+reach),ay-3+armK*3,'#6a4a3a');line(g,x-dir*m,ay,x-dir*(m+7*s),ay-6,'#6a4a3a')}},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s,G=this.G;gg.clearRect(0,0,L,L);g.drawImage(this.st,0,0);if(this.t0==null)this.t0=t;const tau=(t-this.t0)%26;
  const [lx,ly]=this.lamp;const gr=gg.createRadialGradient(lx,ly,0,lx,ly,L*.18);gr.addColorStop(0,'rgba(255,210,140,.7)');gr.addColorStop(1,'rgba(255,210,140,0)');gg.fillStyle=gr;gg.fillRect(0,0,L,L);g.globalAlpha=.12;g.fillStyle='#ffd8a0';g.beginPath();g.moveTo(lx,ly);g.lineTo(lx-28*s,G);g.lineTo(lx+28*s,G);g.fill();g.globalAlpha=1;
  const fa=tau>23?clamp(1-(tau-23)/2,0,1):1;g.globalAlpha=fa;const k=Math.min(tau/1.2,3),armK=ease((tau-6)/2);
  this.man(g,Math.round(L*.38),G,k,false,armK,t);this.man(g,Math.round(L*.62),G,Math.max(0,k-.3),true,armK,t);g.globalAlpha=1;
  /* ---- guerra de bolas de nieve ---- */
  {const PO=window.PJHD&&PJHD.POSES;if(PO){const jx=Math.round(L*.02),axx=Math.round(L*.75),jy=ridgeY(jx+7,G,L*.015,.03,1)+1,ay2=ridgeY(axx+7,G,L*.015,.03,1)+1,cyc=(t-this.t0)%7,ella=cyc>=3.5,u=ella?cyc-3.5:cyc;
    const lanza=u<.7,tira=u>=.7&&u<1.4,vuela=u>=.7&&u<1.9,golpe=u>=1.9&&u<2.4;
    const js=!ella&&lanza?PO.J_LANZA:!ella&&tira?PO.J_TIRA:P.JOHAN[1],as=ella&&lanza?PO.A_LANZA_L:ella&&tira?PO.A_TIRA_L:P.ALE_L[1];
    const saltoJ=ella&&golpe?-2:0,saltoA=!ella&&golpe?-2:0;g.drawImage(js,jx,jy-27+saltoJ);g.drawImage(as,axx,ay2-27+saltoA);
    if(lanza){const [mx,my]=ella?PO.A_LANZA_L_MANO:PO.J_LANZA_MANO;disc(g,(ella?axx:jx)+mx,(ella?ay2:jy)-27+my,1.4,'#ffffff','#e1e6fa','#aeb6dc')}
    if(vuela){const q=clamp((u-.7)/1.2,0,1),[mx,my]=ella?PO.A_TIRA_L_MANO:PO.J_TIRA_MANO,x0=(ella?axx:jx)+mx,y0=(ella?ay2:jy)-27+my,x1=ella?jx+8:axx+6,y1=(ella?jy:ay2)-17,
      bx=x0+(x1-x0)*q,by=y0+(y1-y0)*q-Math.sin(q*Math.PI)*22;disc(g,bx,by,1.5,'#ffffff','#e1e6fa','#aeb6dc');if(q>=1&&!this.pegado){this.pegado=true;this.polvo=this.polvo||[];for(let i=0;i<12;i++)this.polvo.push({x:x1,y:y1,vx:rnd(-14,14),vy:rnd(-16,-2),a:1})}}
    else this.pegado=false;
    if(golpe&&Math.random()<dt*3)this.hearts.push({x:(ella?jx:axx)+6,y:(ella?jy:ay2)-34,a:1});
    for(let i=(this.polvo||[]).length-1;i>=0;i--){const q=this.polvo[i];q.vy+=dt*30;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a-=dt*1.4;if(q.a<=0){this.polvo.splice(i,1);continue}g.globalAlpha=q.a;px(g,q.x,q.y,'#ffffff');g.globalAlpha=1}}}
  if(tau>8&&tau<22&&((tau*10|0)%14===0)&&this.hearts.length<4)this.hearts.push({x:L*.5-3,y:G-48*s,a:1});
  if(tau>8&&tau<9){gg.fillStyle='#ffd6ea';gg.globalAlpha=1-(tau-8);gg.fillRect(L*.5-4,G-30*s,8,6);gg.globalAlpha=1}
  for(let i=this.puff.length-1;i>=0;i--){const p=this.puff[i];p.k+=dt;if(p.k>.8){this.puff.splice(i,1);continue}for(let a=0;a<6.28;a+=.5){g.globalAlpha=1-p.k/.8;px(g,p.x+Math.cos(a)*p.k*12,p.y+Math.sin(a)*p.k*12,'#ffffff')}g.globalAlpha=1}
  {const u=t%28,gy=x=>ridgeY(Math.round(x),G,L*.015,.03,1),mound=(x,r)=>{for(let xx=-r;xx<=r;xx++){const hh=Math.round(Math.sqrt(r*r-xx*xx)*.6);rc(g,x+xx,gy(x)-hh,1,hh+1,xx<0?'#ffffff':'#e3e7f8')}};
    const peek=(x,k,look)=>{const y0=gy(x);g.save();g.beginPath();g.rect(0,0,L,y0-2);g.clip();const K=P.KITTY_SIT;g.save();g.translate(x,0);if(look<0)g.scale(-1,1);g.drawImage(K,-8,y0-2-Math.round(k*12));g.restore();g.restore();mound(x,7)};
    if(this.peekT!=null&&t-this.peekT<2.6){const k=t-this.peekT;peek(this.peekX,k<.4?k/.4:k>2.2?(2.6-k)/.4:1,Math.sin(k*3)>0?1:-1)}
    else if(u<8){const x=Math.round(L*.18);mound(x,7);const k=u<1.5?0:u<2.2?(u-1.5)/.7:u<6.6?1:u<7.2?1-(u-6.6)/.6:0;if(k>0)peek(x,k,Math.sin(u*1.6)>0?1:-1);else if(u>1&&u<1.5&&Math.random()<.5)px(g,x+rnd(-4,4),gy(x)-6,'#ffffff');if(u>7.2&&u<7.3)this.puff.push({x,y:gy(x)-4,k:0})}
    else if(u<18){const v=u-8;if(v<2.5){const x=lerp(L+10,L*.74,v/2.5);g.drawImage(P.KITTY_L[(t*8|0)%4],Math.round(x),gy(x)-16)}
      else if(v<7){const k=(v-2.5)/4.5,x=lerp(L*.78,L*.22,ease(k)),r=Math.round(lerp(4,9,k)*s),cy=gy(x)-r,rot=-k*18;
        for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++){const d=xx*xx+yy*yy;if(d>r*r)continue;const a=Math.atan2(yy,xx)+rot,rr=Math.sqrt(d)/r;let col=(xx+yy>r*.6)?'#d6dcf2':'#ffffff';if(rr>.35&&rr<.75&&((a%6.283)+6.283)%6.283<.9&&k<.6)col='#ee9d55';if(rr>.3&&rr<.7&&(((a+2.6)%6.283)+6.283)%6.283<.7&&k<.6)col='#3b3036';px(g,x+xx,cy+yy,col)}
        if(Math.random()<.4)px(g,x+r+rnd(0,3),gy(x)-rnd(0,3),'#ffffff')}
      else{const x=Math.round(L*.22),w2=v<7.3?0:Math.sin(v*40)*(v<8.5?1:0);if(v<7.15)this.puff.push({x,y:gy(x)-6,k:0});g.drawImage(P.KITTY_SIT,Math.round(x-8+w2),gy(x)-18);if(v<8.5&&Math.random()<.6)px(g,x+rnd(-10,10),gy(x)-rnd(8,20),'#ffffff')}}
    else{const v=u-18,x=Math.round(L*.82),hop=Math.max(0,Math.sin(v*3))*10*s,fx=x+Math.sin(v*.9)*6,fy=lerp(L*.3,gy(x)-24,(v%3.3)/3.3);
      g.save();g.translate(x,0);g.drawImage(P.KITTY_SIT,-8,gy(x)-18-Math.round(hop));g.restore();px(g,fx,fy,'#ffffff');gg.globalAlpha=.8;gg.fillStyle='#ffffff';gg.fillRect(fx-1,fy-1,3,3);gg.globalAlpha=1;
      if((v%3.3)>3.1){gg.globalAlpha=.8;gg.fillStyle='#ffe6f4';gg.fillRect(x-4,gy(x)-28-hop,9,6);gg.globalAlpha=1}}}
  for(const f of this.snow){f.y+=f.v*dt;f.x+=Math.sin(t+f.p)*.15;if(f.y>L){f.y=-2;f.x=rnd(0,L)}px(g,f.x,f.y,'#ffffff');if(f.v>12){gg.globalAlpha=.3;gg.fillStyle='#fff';gg.fillRect(f.x-1,f.y-1,2,2);gg.globalAlpha=1}}
  heartsDraw(this,g,gg,dt);present(c,w,h,this.b,this.gl,.7)},
tap(nx,ny){const L=this.L;this.puff.push({x:nx*L,y:ny*L,k:0});this.hearts.push({x:nx*L-3,y:ny*L-3,a:1});if(ny*L>this.G-30){this.peekX=Math.round(nx*L);this.peekT=this.lt}}};

/* ======================= 6. Fondo del mar ======================= */
const WHALE=spr(64,24,(x,y)=>{const X=x|0,Y=y|0;if(inE(x,y,50,9,1,1))return '#e8f4ff';if(inE(x,y,30,13,26,9.5)){if(y>15)return (X%5===0&&Y%2===0)?'#7fb0d8':'#9cc4e6';return (X*7+Y*3)%23===0?'#a8f0ff':'#2c4f86'}
  if(inE(x,y,6,9,6,3.4)||inE(x,y,4,15,5,2.6))return '#2c4f86';if(inE(x,y,36,20,6,2.2))return '#24467a';return 0},'#13284a');
const Mar={id:'mar',pal:{bg:'#d3e6f6',ac:'#5a9ad0'},
init(w,h){const [L,s]=setup(this,w);const [st,sg]=mk(L,L);dgrad(sg,0,0,L,L,['#3a86b8','#2a6aa0','#1d5088','#14396c','#0d2652','#081a3a']);
  const B=Math.round(L*.86);for(let x=0;x<L;x++){const y=ridgeY(x,B,L*.025,.05,1);for(let yy=y;yy<L;yy++)px(sg,x,yy,BAY[(yy&3)*4+(x&3)]<5?'#3a3a5a':'#4a4a6a')}
  for(let i=0;i<6;i++){const x=rnd(0,L)|0,y=ridgeY(x,B,L*.025,.05,1);const r=Math.round(rnd(4,9)*s);for(let yy=-r;yy<=0;yy++)for(let xx=-r;xx<=r;xx++)if(xx*xx+yy*yy<=r*r)px(sg,x+xx,y+yy+2,yy<-r*.5?'#5a5a7a':'#3e3e5c')}
  this.st=st;this.B=B;this.cor=Array.from({length:14},()=>{const x=rnd(0,L);return {x,y:ridgeY(x|0,B,L*.025,.05,1),h:rnd(8,20)*s,c:pick(['#ff7fae','#c9a6ff','#ffb36b','#7affd6']),p:rnd(0,6)}});
  this.kelp=Array.from({length:10},(_,i)=>({x:(i/9)*L+rnd(-6,6),h:rnd(30,60)*s,p:rnd(0,6)}));this.jel=Array.from({length:4},()=>({x:rnd(.1,.9)*L,y:rnd(.2,.7)*L,p:rnd(0,6),c:pick(['#ffb3d6','#d9b8ff','#9fe8ff'])}));
  this.bub=Array.from({length:30},()=>({x:rnd(0,L),y:rnd(0,L),v:rnd(8,18)}));this.fish=Array.from({length:12},(_,i)=>({x:rnd(0,L),y:L*.35+(i%4)*4+rnd(-2,2),v:rnd(10,14),o:i*3}));this.wx=L+40;this.hearts=[];this.burst=[];this.hgrp=[];this.hb=-1},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s,B=this.B;gg.clearRect(0,0,L,L);g.drawImage(this.st,0,0);
  for(let i=0;i<5;i++){const x0=L*(.1+i*.22)+Math.sin(t*.3+i)*10;g.globalAlpha=.06+.03*Math.sin(t+i);g.fillStyle='#d8f4ff';g.beginPath();g.moveTo(x0,0);g.lineTo(x0+12*s,0);g.lineTo(x0+40*s,L);g.lineTo(x0+20*s,L);g.fill()}g.globalAlpha=1;
  this.wx-=dt*9*s;if(this.wx<-80)this.wx=L+60;const wy=L*.3+Math.sin(t*.4)*4;g.save();g.translate(Math.round(this.wx),Math.round(wy));g.scale(-1,1);g.drawImage(WHALE,-66,0);g.restore();
  for(let i=0;i<14;i++){const x=this.wx+6+(i*13)%56,y=wy+6+(i*7)%12;const a=.5+.5*Math.sin(t*2+i);gg.globalAlpha=a*.8;gg.fillStyle='#a8f0ff';gg.fillRect(x-1,y-1,3,3)}gg.globalAlpha=1;
  for(const f of this.fish){f.x+=f.v*dt;if(f.x>L+6)f.x=-6;const y=f.y+Math.sin(t*2+f.o)*2;rc(g,f.x,y,3,1,'#ffd27a');px(g,f.x-1,y,'#ffb35a')}
  const hx_=L*.5+Math.sin(t*.6)*L*.2,hy_=L*.62+Math.sin(t*1.2)*L*.05;for(const [d,col] of [[0,'#e2384e'],[1,'#ffb3cf']]){const a=t*1.3+d*Math.PI,x=hx_+Math.cos(a)*8*s,y=hy_+Math.sin(a*2)*4*s,dir=-Math.sin(a)>0?1:-1;rc(g,x,y,4,2,col);px(g,x+(dir>0?-1:4),y,col);px(g,x+(dir>0?3:0),y,'#2a1a20');gg.globalAlpha=.4;gg.fillStyle=col;gg.fillRect(x-1,y-1,6,4);gg.globalAlpha=1}
  for(const j of this.jel){j.y-=(Math.sin(t*2+j.p)>0?6:-1)*dt*s;if(j.y<-10){j.y=L*.8;j.x=rnd(.1,.9)*L}const pul=Math.sin(t*2+j.p)>0?1:0,r=Math.round(5*s)+pul;
    for(let yy=-r;yy<=0;yy++)for(let xx=-r-pul;xx<=r+pul;xx++)if(xx*xx/((r+pul)*(r+pul))+yy*yy/(r*r)<=1){g.globalAlpha=yy>-2?.6:.85;px(g,j.x+xx,j.y+yy,j.c)}
    g.globalAlpha=.6;for(let k=-2;k<=2;k++)for(let i=1;i<8*s;i++)px(g,j.x+k*2+Math.sin(t*3+i*.5+k)*1,j.y+i,j.c);g.globalAlpha=1;gg.globalAlpha=.7;gg.fillStyle=j.c;gg.fillRect(j.x-r,j.y-r,r*2,r+2);gg.globalAlpha=1}
  for(const k of this.kelp){let x=k.x,y=B+2;for(let i=0;i<k.h;i+=2){const nx=k.x+Math.sin(t*1.2+k.p+i*.08)*i*.12;line(g,x,y,nx,y-2,i%6<3?'#2f8a6a':'#3aa07a');x=nx;y-=2}}
  for(const co of this.cor){for(let i=0;i<co.h;i++){const x=co.x+Math.sin(i*.4+co.p)*2,y=co.y-i;px(g,x,y,co.c);if(i%4===0){px(g,x+2,y-1,co.c);px(g,x-2,y-1,co.c)}}const a=.5+.5*Math.sin(t*1.5+co.p);gg.globalAlpha=a*.6;gg.fillStyle=co.c;gg.fillRect(co.x-2,co.y-co.h,5,co.h);gg.globalAlpha=1}
  {const u=t%30,helmet=(cx,cy)=>{g.strokeStyle='rgba(220,240,255,.9)';g.lineWidth=1;g.beginPath();g.arc(cx,cy,9,0,7);g.stroke();px(g,cx-5,cy-6,'#ffffff');px(g,cx-4,cy-7,'#ffffff')};
    if(u<10){const fx=lerp(-10,L+30,u/10),fy=L*.52+Math.sin(u*2.2)*8;rc(g,fx,fy,4,2,'#ff9a5a');px(g,fx-1,fy,'#ffc070');px(g,fx+3,fy,'#2a1a20');
      const kx=fx-30,ky=fy-8+Math.sin(u*6)*1.5;g.drawImage(P.KITTY[(t*8|0)%4],Math.round(kx),Math.round(ky));helmet(kx+21,ky+6);if(Math.random()<.15)this.bub.push({x:kx+21,y:ky-3,v:rnd(10,16)})}
    else if(u<20){const kx=Math.round(L*.72),ky=ridgeY(kx,B,L*.025,.05,1)-2;g.drawImage(P.KITTY_SIT,kx,ky-19);helmet(kx+9,ky-13);
      const v=u-10;if(Math.floor(v/2.2)!==this.hb){this.hb=Math.floor(v/2.2);const ox=kx+9,oy=ky-26;this.hgrp.push({x:ox,y:oy,k:0})}}
    else{const v=u-20,open=v<1?v:v<8?1:Math.max(0,9-v),cx=Math.round(L*.22),cy=ridgeY(cx,B,L*.025,.05,1);
      if(open>.2){g.save();g.beginPath();g.rect(0,0,L,cy-3);g.clip();g.drawImage(P.KITTY_SIT,cx-8,cy-3-Math.round(open*13));g.restore();helmet(cx+1,cy-9-Math.round(open*13))}
      for(let x=-12;x<=12;x++){const hh=Math.round(Math.sqrt(Math.max(0,144-x*x))*.4);rc(g,cx+x,cy-hh,1,hh+1,(x%3===0)?'#d79ac6':'#efb8dc')}
      g.save();g.translate(cx-12,cy-2);g.rotate(-open*.9);for(let x=0;x<=24;x++){const hh=Math.round(Math.sqrt(Math.max(0,144-(x-12)**2))*.45);rc(g,x,-hh,1,hh+1,(x%3===0)?'#c98ab8':'#f7c6e4')}g.restore();
      if(open>.5){px(g,cx+4,cy-3,'#ffffff');gg.globalAlpha=open;gg.fillStyle='#fff0fa';gg.fillRect(cx+2,cy-5,5,4);gg.globalAlpha=1}}
    this.hgrp=this.hgrp||[];for(let i=this.hgrp.length-1;i>=0;i--){const hg=this.hgrp[i];hg.k+=dt;if(hg.k>4){this.hgrp.splice(i,1);continue}const sc=Math.min(1,hg.k*1.5)*.32,yy=hg.y-hg.k*12;
      for(let a=0;a<6.28;a+=.45){const x=hg.x+16*Math.pow(Math.sin(a),3)*sc,y=yy-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*sc;g.globalAlpha=1-hg.k/4;px(g,x,y,'#e6f6ff');gg.globalAlpha=(1-hg.k/4)*.6;gg.fillStyle='#ffd0ea';gg.fillRect(x-1,y-1,2,2)}g.globalAlpha=1;gg.globalAlpha=1}}
  for(let i=this.bub.length-1;i>=0;i--){const b=this.bub[i];b.y-=b.v*dt;b.x+=Math.sin(t*3+b.y*.1)*.2;if(b.y<-2){if(this.bub.length>40)this.bub.splice(i,1);else{b.y=L+rnd(0,20);b.x=rnd(0,L)}continue}px(g,b.x,b.y,'#d8f4ff');if(b.v>14)px(g,b.x+1,b.y-1,'#ffffff')}
  heartsDraw(this,g,gg,dt);present(c,w,h,this.b,this.gl,.85)},
tap(nx,ny){const L=this.L;for(let i=0;i<14;i++)this.bub.push({x:nx*L+rnd(-5,5),y:ny*L+rnd(-3,3),v:rnd(14,26)});this.hearts.push({x:nx*L-3,y:ny*L-6,a:1,v:9})}};

/* ======================= 7. Fuegos artificiales ======================= */
/* J ♥ A con cada parte por separado y espacio entre ellas: [x,y,parte] */
function textPtsJA(){const [c,g]=mk(84,26);g.fillStyle='#fff';g.font='bold 18px sans-serif';g.textAlign='center';g.textBaseline='middle';const pts=[];
  [['J',16],['\u2665',42],['A',68]].forEach(([ch,cx],k)=>{g.clearRect(0,0,84,26);g.fillText(ch,cx,14);const d=g.getImageData(0,0,84,26).data;for(let y=0;y<26;y++)for(let x=0;x<84;x++)if(d[(y*84+x)*4+3]>140)pts.push([(x-42)/32,(y-13)/32,k])});return pts}
function textPts(txt,L){const [c,g]=mk(60,24);g.fillStyle='#fff';g.font='bold 18px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,30,13);const d=g.getImageData(0,0,60,24).data,pts=[];for(let y=0;y<24;y+=1)for(let x=0;x<60;x+=1)if(d[(y*60+x)*4+3]>140)pts.push([(x-30)/30,(y-12)/30]);return pts}
const Fuegos={id:'fuegos',fecha:['12-31','01-01','06-05','mes'],forzar:['12-31','01-01'],pal:{bg:'#e4dcf4',ac:'#a07ad8'},
init(w,h){const [L,s]=setup(this,w);const [st,sg]=mk(L,L);dgrad(sg,0,0,L,L*.8,['#06061a','#0c0c2a','#16143c','#211c4e','#30265e']);
  const C=Math.round(L*.74);let x=0;this.win=[];while(x<L){const bw=Math.round(rnd(5,12)*s),bh=Math.round(rnd(.04,.14)*L);rc(sg,x,C-bh,bw,L,'#14122a');for(let wy=C-bh+2;wy<C-1;wy+=3)for(let wx=x+1;wx<x+bw-1;wx+=2)if(Math.random()<.2){px(sg,wx,wy,'#e8c070');this.win.push([wx,wy])}x+=bw}
  const G=Math.round(L*.84);for(let x2=0;x2<L;x2++){const y=ridgeY(x2,G,L*.02,.03,4);rc(sg,x2,y,1,L,'#1a1430')}this.G=G;
  this.st=st;this.S=stars(50,L,L*.5);this.rk=[];this.pt=[];this.next=.5;this.flash=0;this.TXT=textPtsJA();this.hearts=[];
  const n=new Date(),md=String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');
  if(md==='06-05')this.msg='¡Feliz cumpleaños, Ale!';else if(md==='12-31')this.msg='¡Por un año más juntos!';else if(md==='01-01')this.msg='¡Feliz Año Nuevo, amor!';
  else if(n.getDate()===11){const m=(n.getFullYear()-2026)*12+n.getMonth()-11;this.msg=m>0&&m%12===0?'¡Feliz aniversario, amor!':'¡Feliz mes, amor!'}else this.msg=''},
launch(x,ty,kind){kind=kind||pick(['circulo','circulo','anillo','corazon','sauce','circulo','letras']);if(kind==='letras')x=Math.min(this.L*.66,Math.max(this.L*.34,x));this.rk.push({x,y:this.L*.74,ty,vx:kind==='letras'?0:rnd(-3,3),kind,c:pick(['#ff7fae','#ffd27a','#c9a6ff','#9fe8ff','#e2384e','#ffffff'])})},
burst(r){const n=r.kind==='letras'?0:70,L=this.L,s=this.s;this.flash=1;
  if(r.kind==='corazon'){for(let i=0;i<60;i++){const q=i/60*6.283,hx_=16*Math.pow(Math.sin(q),3),hy_=-(13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q));this.pt.push({x:r.x,y:r.y,vx:hx_*2.2*s,vy:hy_*2.2*s,l:1.8,c:'#ff7fae',g:.3})}return}
  if(r.kind==='letras'){const COL=[['#ffd54a','#ffe78a','#ffc21f'],['#ff3d6e','#ff5c86','#ff2357'],['#8fd8ff','#b8e8ff','#6cc8ff']];for(const [px_,py_,k] of this.TXT)this.pt.push({x:r.x,y:r.y,vx:px_*220*s,vy:py_*220*s,l:3.8,c:pick(COL[k]),g:.1,drag:.9});return}
  for(let i=0;i<n;i++){const a=i/n*6.283,v=(r.kind==='anillo'?40:rnd(14,42))*s;this.pt.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:r.kind==='sauce'?2.4:1.3,c:r.c,g:r.kind==='sauce'?1:.6})}},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s;gg.clearRect(0,0,L,L);g.drawImage(this.st,0,0);drawStars(g,gg,this.S,t);
  if(this.flash>0){g.globalAlpha=this.flash*.12;rc(g,0,0,L,L*.74,'#ffd6ea');g.globalAlpha=1;this.flash-=dt*2}
  this.next-=dt;if(this.next<=0){this.next=rnd(.6,1.6);this.launch(rnd(.15,.85)*L,rnd(.12,.4)*L)}
  for(let i=this.rk.length-1;i>=0;i--){const r=this.rk[i];r.y-=60*s*dt;r.x+=r.vx*dt;px(g,r.x,r.y,'#fff4d6');for(let k=1;k<5;k++){g.globalAlpha=1-k/5;px(g,r.x-r.vx*dt*k,r.y+k*2,'#ffb35a')}g.globalAlpha=1;gg.fillStyle='#ffd8a0';gg.fillRect(r.x-1,r.y-1,3,3);if(r.y<=r.ty){this.burst(r);this.rk.splice(i,1)}}
  for(let i=this.pt.length-1;i>=0;i--){const p=this.pt[i];const dr=p.drag||.97;p.vx*=Math.pow(dr,dt*60);p.vy=p.vy*Math.pow(dr,dt*60)+p.g*12*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*.55;if(p.l<=0){this.pt.splice(i,1);continue}const a=Math.min(1,p.l);g.globalAlpha=a;px(g,p.x,p.y,p.c);gg.globalAlpha=a;gg.fillStyle=p.c;gg.fillRect(p.x-1,p.y-1,3,3)}g.globalAlpha=1;gg.globalAlpha=1;
  for(const [x,y] of this.win)if(Math.sin(t*.5+x*3+y)>.97)px(g,x,y,'#3a3040');
  const G=this.G;g.drawImage(P.PAREJA_PIE,Math.round(L*.42),ridgeY(Math.round(L*.47),G,L*.02,.03,4)-25);g.drawImage(P.KITTY_BACK,Math.round(L*.57),ridgeY(Math.round(L*.6),G,L*.02,.03,4)-15);
  heartsDraw(this,g,gg,dt);present(c,w,h,this.b,this.gl,1.1);
  if(this.msg){const k=clamp((t-1)/2,0,1);c.save();c.globalAlpha=k*(.85+.15*Math.sin(t*2));c.textAlign='center';c.shadowColor='#ff8fc8';c.shadowBlur=16;c.fillStyle='#fff0f7';c.font=`600 ${(w*.095).toFixed(0)}px 'Dancing Script',cursive`;c.fillText(this.msg,w*.5,h*.2);c.restore()}},
tap(nx,ny){const L=this.L;this.launch(nx*L,Math.min(ny*L,L*.6),pick(['corazon','letras','circulo','anillo']))}};

/* ======================= 8. Escena del mes (cada 11) ======================= */
function tiempoJuntos(){const d0=new Date(2026,11,11),n=new Date();let m=(n.getFullYear()-d0.getFullYear())*12+(n.getMonth()-d0.getMonth());if(n.getDate()<11)m--;if(m>=1)return [m,m===1?'mes juntos':'meses juntos'];const d=Math.floor((new Date(n.getFullYear(),n.getMonth(),n.getDate())-d0)/864e5);return [Math.max(d,0),d===1?'día juntos':'días juntos']}
const Mes={id:'mes',fecha:'mes',pal:{bg:'#f6dbe8',ac:'#d9709e'},
init(w,h){const [L,s]=setup(this,w);const [st,sg]=mk(L,L);dgrad(sg,0,0,L,L,['#1a0f2c','#2a1840','#3d2254','#55306a','#5e3672']);const G=Math.round(L*.78);this.G=G;dgrad(sg,0,G,L,L-G,['#2f2244','#241a36','#1a1228']);
  for(let i=0;i<180;i++){const x=rnd(0,L)|0,y=rnd(G,L)|0;px(sg,x,y,pick(['#3a2c55','#4a3868']))}
  for(const fx of [.08,.92]){const x=Math.round(fx*L);rc(sg,x,L*.2,2,G-L*.2,'#4a3a5a')}
  this.bulbs=[];for(let i=0;i<=40;i++){const k=i/40,x=L*.08+L*.84*k,y=L*.2+Math.sin(Math.PI*k)*L*.08;px(sg,x,y,'#20162e');if(i%3===1)this.bulbs.push([Math.round(x),Math.round(y)+1])}
  this.st=st;{/* una vela por cada día juntos (desde el 11 de diciembre de 2026), hasta 48 */
    const d0=new Date(2026,11,11),hoy=new Date(),dias=Math.max(1,Math.floor((new Date(hoy.getFullYear(),hoy.getMonth(),hoy.getDate())-d0)/864e5)),n=Math.min(48,dias),fila=16;
    this.cand=[];for(let i=0;i<n;i++){const r=i/fila|0,c=i%fila,enFila=Math.min(fila,n-r*fila),x0=L*.5-(enFila-1)*L*.052/2;
      this.cand.push({x:x0+c*L*.052+(r%2)*L*.012+rnd(-.6,.6),y:G+(5+r*5.5)*s,p:rnd(0,6)})}}this.pet=Array.from({length:30},()=>({x:rnd(0,L),y:rnd(-L,L),v:rnd(6,12),p:rnd(0,6),c:pick(['#ffb3cf','#ff8fb8','#e2384e'])}));this.hearts=[];this.S=stars(40,L,L*.18)},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s,G=this.G;gg.clearRect(0,0,L,L);g.drawImage(this.st,0,0);drawStars(g,gg,this.S,t);
  this.bulbs.forEach(([x,y],i)=>{const col=['#ffb3d1','#ffe39a','#cdb2ff','#ff7f9a'][i%4],a=.6+.4*Math.sin(t*2+i*1.3);px(g,x,y,col);gg.globalAlpha=a;gg.fillStyle=col;gg.fillRect(x-1,y-1,3,3);gg.globalAlpha=1});
  for(const cd of this.cand){rc(g,cd.x,cd.y-4,2,4,'#fff2e0');const f=(t*10+cd.p)%2<1;px(g,cd.x+(f?1:0),cd.y-6,'#ffd27a');px(g,cd.x,cd.y-5,'#ffffff');gg.globalAlpha=.8+.2*Math.sin(t*9+cd.p);gg.fillStyle='#ffc070';gg.fillRect(cd.x-2,cd.y-8,5,5);gg.globalAlpha=1}
  {const sw=Math.sin(t*1.6),fr=sw>0?0:1;g.drawImage(P.BAILE[fr],Math.round(L*.44+sw*2),G-25);g.drawImage(P.KITTY_SIT,Math.round(L*.64),G-16);if(Math.random()<.015)this.hearts.push({x:L*.49,y:G-36,a:1})}
  for(const p of this.pet){p.y+=p.v*dt;p.x+=Math.sin(t+p.p)*.25;if(p.y>L){p.y=-3;p.x=rnd(0,L)}rc(g,p.x,p.y,(t*3+p.p)%2<1?2:1,(t*3+p.p)%2<1?1:2,p.c)}
  if(Math.random()<.02)this.hearts.push({x:rnd(L*.3,L*.7),y:G-20,a:1});heartsDraw(this,g,gg,dt);present(c,w,h,this.b,this.gl,.9);
  const [n,txt]=tiempoJuntos(),k=clamp((t-.5)/2,0,1);c.save();c.globalAlpha=k;c.textAlign='center';c.shadowColor='#ff8fc8';c.shadowBlur=18;c.fillStyle='#ffe6f2';c.font=`800 ${(w*.2).toFixed(0)}px Nunito,sans-serif`;c.fillText(String(n),w*.5,h*.5);
  c.font=`${(w*.08).toFixed(0)}px 'Dancing Script',cursive`;c.shadowBlur=10;c.fillText(txt,w*.5,h*.6);c.restore()},
tap(nx,ny){const L=this.L;for(let i=0;i<5;i++)this.hearts.push({x:nx*L+rnd(-8,8),y:ny*L+rnd(-4,4),a:1,v:rnd(6,12)})}};

/* ======================= 9. Ciudad neón (rojo y rosa) ======================= */
const Neon={id:'neon',pal:{bg:'#f4d6de',ac:'#e2384e'},
init(w,h){const [L,s]=setup(this,w);const [st,sg]=mk(L,L);dgrad(sg,0,0,L,L*.75,['#080006','#140210','#22041a','#3a0826','#5a0c34']);
  const mx=Math.round(L*.66),my=Math.round(L*.16),mr=Math.round(L*.06);for(let y=-mr;y<=mr;y++)for(let x=-mr;x<=mr;x++){const d=x*x+y*y,d2=(x-mr*.45)**2+(y+mr*.2)**2;if(d<=mr*mr&&d2>(mr*.85)**2)px(sg,mx+x,my+y,'#ff3d6e')}this.moon=[mx,my,mr];
  for(let i=0;i<7;i++){const cy=L*(.28+i*.055),cs=[];for(let k=0;k<5;k++)cs.push([rnd(-.1,1.1)*L,cy+rnd(-4,4),rnd(14,30)*s,rnd(2.5,5)*s]);for(const [x,y,rx,ry] of cs)for(let yy=-ry;yy<=ry;yy++)for(let xx=-rx;xx<=rx;xx++)if((xx/rx)**2+(yy/ry)**2<=1)px(sg,x+xx,y+yy,yy<-ry*.4?'#ff5a86':(BAY[((yy+64)&3)*4+((xx+64)&3)]<7?'#8a1240':'#560a2c'))}
  const C=Math.round(L*.78);let x=0;this.win=[];while(x<L){const bw=Math.round(rnd(5,13)*s),bh=Math.round(rnd(.06,.3)*L);rc(sg,x,C-bh,bw,L,'#12020c');if(Math.random()<.15)line(sg,x+bw/2,C-bh,x+bw/2,C-bh-10*s,'#12020c');for(let wy=C-bh+2;wy<C;wy+=3)for(let wx=x+1;wx<x+bw-1;wx+=2)if(Math.random()<.3){px(sg,wx,wy,pick(['#ff2e63','#ff6f9f','#ffb3cf']));if(Math.random()<.3)this.win.push([wx,wy])}x+=bw}
  rc(sg,0,C,L,L,'#0a0006');const W0=Math.round(L*.84);rc(sg,0,W0,L,L,'#1a0410');rc(sg,0,W0,L,2,'#ff2e63');rc(sg,0,0,6,L,'#0f0208');rc(sg,L-6,0,6,L,'#0f0208');
  for(let i=0;i<30;i++){const y=rnd(0,L)|0;px(sg,2+rnd(0,3),y,'#2a0618');px(sg,L-4+rnd(0,2),y,'#2a0618')}
  this.st=st;this.W0=W0;this.S=stars(60,L,L*.3);this.rain=Array.from({length:30},()=>({x:rnd(6,L-6),y:rnd(0,L),v:rnd(.4,1)}));this.flick=0;this.hearts=[];this.sh=null},
draw(c,w,h,t){const dt=tick(this)(t),g=this.g,gg=this.gg,L=this.L,s=this.s,W0=this.W0;gg.clearRect(0,0,L,L);g.drawImage(this.st,0,0);
  for(const [x,y,p] of this.S){const a=.5+.5*Math.sin(t*1.4+p);if(a>.5)px(g,x,y,'#ffd0dc')}
  const [mx,my,mr]=this.moon;gg.globalAlpha=.6;gg.strokeStyle='#ff3d6e';gg.lineWidth=2;gg.beginPath();gg.arc(mx,my,mr,0,7);gg.stroke();gg.globalAlpha=1;
  for(const [x,y] of this.win){const a=.5+.5*Math.sin(t*.8+x+y);gg.globalAlpha=a*.6;gg.fillStyle='#ff2e63';gg.fillRect(x-1,y-1,3,3)}gg.globalAlpha=1;
  gg.globalAlpha=.6;gg.fillStyle='#ff2e63';gg.fillRect(0,W0-1,L,3);gg.globalAlpha=1;
  /* carritos con luces por la calle y un avión en el cielo */
  {const C=Math.round(L*.78);this.autos=this.autos||[];if(Math.random()<dt*.7)this.autos.push({x:Math.random()<.5?-12:L+12,d:0,v:rnd(14,26),c:pick(['#2a1424','#1e1630','#301018'])});
    for(let i=this.autos.length-1;i>=0;i--){const a=this.autos[i];if(!a.d)a.d=a.x<0?1:-1;a.x+=a.d*a.v*dt;if(a.x<-20||a.x>L+20){this.autos.splice(i,1);continue}
      const y=C+(a.d>0?3:5.5);g.fillStyle=a.c;g.fillRect(a.x-6,y-2.2,12,3);g.fillRect(a.x-3,y-3.8,6,1.8);g.fillStyle='#6a3a5a';g.fillRect(a.x-2.4,y-3.4,4.8,1);
      const fx=a.d>0?a.x+6:a.x-6,bx=a.d>0?a.x-6:a.x+6;g.fillStyle='#fff4d0';g.fillRect(fx-.5,y-1.4,1,1);g.fillStyle='#ff3d5e';g.fillRect(bx-.5,y-1.4,1,1);
      gg.globalAlpha=.85;gg.fillStyle='#fff0c0';gg.fillRect(fx+(a.d>0?0:-12),y-2,12,2.4);gg.fillStyle='#ff3d6e';gg.fillRect(bx-1,y-1.4,2,1.6);gg.globalAlpha=1}
    this.avion=this.avion==null?rnd(-60,0):this.avion+dt*6;if(this.avion>L+40)this.avion=rnd(-160,-60);const ax=this.avion,ay=L*.09+ax*.02;
    if(ax>-5&&ax<L+5){px(g,ax,ay,'#3a2030');if((t*2.4|0)%2===0){gg.fillStyle='#ff4a6a';gg.fillRect(ax-1,ay-1,3,3);px(g,ax,ay,'#ff8aa0')}else if((t*2.4%1)<.15){gg.fillStyle='#ffffff';gg.fillRect(ax+1,ay-1,2,2)}}}
  this.flick=Math.max(0,this.flick-dt);const on=this.flick>0?((t*20|0)%2===0):Math.sin(t*3)>-.95,hx_=Math.round(L*.12),hy_=Math.round(L*.32);
  for(let a=0;a<6.28;a+=.08){const x=hx_+16*Math.pow(Math.sin(a),3)*.55*s,y=hy_-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.55*s;px(g,x,y,on?'#ffd0dc':'#5a1028');if(on){gg.fillStyle='#ff4a7a';gg.fillRect(x-1,y-1,3,3)}}
  {const kx=Math.round(L*.05),K0=P.KITTY_BIG[0],ky=W0-K0.height+3,blink=(t%4.2)<.16,K=P.KITTY_BIG[blink?1:0];
    g.globalAlpha=.35;g.fillStyle='#000';g.beginPath();g.ellipse(kx+23,W0+1,16,2,0,0,7);g.fill();g.globalAlpha=1;g.drawImage(K,kx,ky);
    g.globalAlpha=.75;for(const [y0,dy] of [[16,-1],[17,0],[18,1]]){line(g,kx+16,ky+y0,kx+6,ky+y0+dy*2,'#f4eef0');line(g,kx+29,ky+y0,kx+39,ky+y0+dy*2,'#f4eef0')}g.globalAlpha=1;
    if(!blink){gg.globalAlpha=.55;gg.fillStyle='#d8f070';gg.fillRect(kx+17,ky+12,3,3);gg.fillRect(kx+26,ky+12,3,3);gg.globalAlpha=1}}
  for(const r of this.rain){r.y+=r.v*dt*90*s;if(r.y>W0){r.y=0;r.x=rnd(6,L-6)}g.globalAlpha=.35;line(g,r.x,r.y,r.x,r.y+3,'#ff9ab8');g.globalAlpha=1}
  if(!this.sh&&Math.random()<.004)this.sh={x:rnd(L*.3,L),y:rnd(4,L*.25),k:0,d:1};shooting(this,g,gg,L);heartsDraw(this,g,gg,dt);
  present(c,w,h,this.b,this.gl,1.1)},
tap(nx,ny){this.flick=1.2;const L=this.L;this.hearts.push({x:nx*L-3,y:ny*L-3,a:1});this.sh={x:nx*L+20,y:Math.max(4,ny*L-10),k:0,d:1}}};

const E=window.ESCENAS;E.push(Playa,Linternas,Cumple,Aurora,Nieve,Mar,Fuegos,Mes,Neon);
})();
