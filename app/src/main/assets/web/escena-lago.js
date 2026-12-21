/* Lago al anochecer (versión ilustrada).
   Ambiente: reflejos que tiemblan, luciérnagas, peces que saltan, ondas.
   Historia: Johan rema; paran, Ale toca el agua y una luciérnaga se le posa en el dedo; se miran; vuelven remando.
   Kitty: en la punta del bote mira los peces, mete la patita y la sacude, se duerme.
   Sorpresas: estrella fugaz reflejada, pata con patitos, un loto que se abre.
   Toques: agua = ondas (a veces salta un pez), cielo = estrella fugaz, bote = corazones. */
(function(){
const L=200,WY=100;
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
const px=(g,x,y,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,1,1)};
function present(c,w,h,buf,glow,amt){c.imageSmoothingEnabled=false;c.drawImage(buf,0,0,w,h);if(!glow)return;c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;
  c.globalAlpha=amt;c.filter=`blur(${(w/120).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.globalAlpha=amt*.55;c.filter=`blur(${(w/35).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.restore()}
const P=window.PJ,inE=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
const IMG=new Image();IMG.src='img/lago.png';
const SK='#efbc98';

/* Botecito de madera con una franja rosada (HD) */
const BOTE=HD.spr(60,9,(x,y)=>{const sube=x>53?(x-53)*.55:x<3?(3-x)*.35:0,top=-sube+1.2;
  const izq=2.2+Math.max(0,y-2)*.9,der=58.2-Math.max(0,y-2)*1.2;if(y<top||x<izq-(y<2?1.4:0)||x>der+(y<2?1.6:0)||y>8.6)return 0;
  if(y<top+1)return '#d9a06c';if(y<top+1.9)return '#f29abb';if(Math.abs(y-4.9)<.22||Math.abs(y-6.9)<.22)return '#6e4630';
  if(x>52&&Math.abs(x-53.4)<.2)return '#6e4630';return y>6.9?'#7a4c32':'#9a6440'},'#3a2418');
const BW=BOTE.width/2,BH=BOTE.height/2;
const dib=(g,hi,x,y)=>g.drawImage(hi,Math.round(x*2)/2,Math.round(y*2)/2,hi.width/2,hi.height/2);
/* corta un sprite a sus primeras n filas (lo de abajo queda dentro del bote) */
const arriba=(g,s,x,y,n)=>g.drawImage(s,0,0,s.width,n,Math.round(x),Math.round(y),s.width,n);

const Lago={id:'lago',pal:{bg:'#e6dcef',ac:'#a98bd0'},
init(w,h){[this.b,this.g]=mk(L,L);HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;this.t0=null;
  this.ond=[];this.hearts=[];this.peces=[];this.gotas=[];this.nextPez=rnd(4,8);this.sh=null;this.nextSh=rnd(50,90);
  this.patos=null;this.nextPatos=rnd(60,110);this.loto=0;this.nextLoto=rnd(80,140);
  this.luc=Array.from({length:16},()=>({x:rnd(0,200),y:rnd(70,125),p:rnd(0,6),v:rnd(.2,.5)}));this.ready=false;
  const go=()=>{this.ready=true};if(IMG.complete&&IMG.naturalWidth)go();else IMG.addEventListener('load',go,{once:true})},
onda(x,y,r){this.ond.push({x,y,r:r||1,a:1})},
draw(c,w,h,t){if(!this.ready){c.fillStyle=this.pal.bg;c.fillRect(0,0,w,h);return}
  const dt=this.lt==null?0:Math.min(.1,Math.max(0,t-this.lt));this.lt=t;if(this.t0==null)this.t0=t;const tc=t-this.t0;
  const g=this.g,gg=this.gg;gg.clearRect(0,0,L,L);g.imageSmoothingEnabled=false;
  /* fondo con reflejos que tiemblan: el agua se dibuja en franjas que se mecen */
  g.drawImage(IMG,0,0,L,L);const k=IMG.naturalWidth/L;
  for(let y=WY+1;y<157;y++){const a=Math.sin(t*1.4+y*.42)*.55*(1-(y-WY)/80);if(Math.abs(a)<.08)continue;g.drawImage(IMG,0,y*k,IMG.naturalWidth,k,a,y,L,1)}
  /* viento: juncos de adelante y pinos se mecen (más arriba, más se mueven); nubes se deslizan */
  const meca=(x0,x1,y0,y1,amp,vel,fase,arriba)=>{for(let y=y0;y<y1;y++){const kk=arriba?(y1-y)/(y1-y0):1,a=Math.sin(t*vel+fase+y*.05)*amp*kk;if(Math.abs(a)<.1)continue;
    g.drawImage(IMG,x0*k,y*k,(x1-x0)*k,k,x0+a,y,x1-x0,1)}};
  meca(0,40,140,200,1.3,1.6,0,true);meca(160,200,140,200,1.3,1.5,1.7,true);
  meca(0,52,58,100,.45,.9,.6,true);meca(150,200,58,102,.45,.85,2.1,true);
  meca(0,200,8,56,1.2,.18,0,false);
  /* brillitos en el agua */
  for(let i=0;i<14;i++){const x=(i*37+t*4)%200,y=104+(i*13)%48;g.globalAlpha=.25+.25*Math.sin(t*2+i);g.fillStyle='#fbeef6';g.fillRect(x,y,2+(i%3),.5);g.globalAlpha=1}

  /* ---- sorpresas ---- */
  this.nextSh-=dt;if(this.nextSh<=0&&!this.sh){this.sh={x:rnd(40,180),y:rnd(12,45),k:0};this.nextSh=rnd(60,110)}
  if(this.sh){const s=this.sh;s.k+=dt*1.4;const x=s.x-s.k*60,y=s.y+s.k*22;for(let i=0;i<14;i++){const a=(1-i/14)*clamp(1.2-s.k,0,1);
      g.globalAlpha=a;px(g,x+i*1.4,y-i*.5,'#fffaf0');g.globalAlpha=a*.35;px(g,x+i*1.4,2*WY-(y-i*.5)+6,'#fff2fa')}g.globalAlpha=1;
    gg.globalAlpha=clamp(1.2-s.k,0,1);gg.fillStyle='#fff6e0';gg.fillRect(x-1,y-1,3,3);gg.globalAlpha=1;if(s.k>1.3)this.sh=null}
  this.nextPatos-=dt;if(this.nextPatos<=0&&!this.patos){this.patos={x:212};this.nextPatos=rnd(90,150)}
  if(this.patos){const p=this.patos;p.x-=dt*5;const y=114;
    for(let i=0;i<4;i++){const x=p.x+i*(i?5:0)+(i?4:0),b=Math.sin(t*3+i)*.3;
      g.globalAlpha=.4;g.fillStyle='#f3e8f4';g.fillRect(x+(i?3:6),y+1.6,i?4:7,.5);g.globalAlpha=1;
      if(!i){g.fillStyle='#7a5a44';g.fillRect(x,y-1+b,6,2);g.fillStyle='#3f6b4e';g.fillRect(x-1,y-3+b,2,2);g.fillStyle='#e8a040';px(g,x-2,y-2+b,'#e8a040')}
      else{g.fillStyle='#f2d36a';g.fillRect(x,y+b,3,1.5);px(g,x-.5,y-1+b,'#f2d36a');px(g,x-1.2,y-.6+b,'#e8a040')}}
    if(p.x<-30)this.patos=null}
  this.nextLoto-=dt;if(this.nextLoto<=0){this.loto=.001;this.nextLoto=rnd(120,180)}
  if(this.loto>0){this.loto+=dt;const lk=clamp(this.loto/4,0,1)*clamp((24-this.loto)/4,0,1),x=97,y=168;
    g.fillStyle='#5f8a62';g.beginPath();g.ellipse(x,y+1.5,6,1.6,0,0,7);g.fill();
    for(let i=0;i<6;i++){const a=-Math.PI/2+(i-2.5)*.42*lk;g.fillStyle=i%2?'#ffd1e3':'#f7a9c8';g.beginPath();g.ellipse(x+Math.cos(a)*2*lk,y-1+Math.sin(a)*2*lk,1.1,2.6*(.5+.5*lk),a+Math.PI/2,0,7);g.fill()}
    px(g,x,y-1,'#ffe48a');gg.globalAlpha=.5*lk;gg.fillStyle='#ffd0e6';gg.fillRect(x-3,y-4,6,5);gg.globalAlpha=1;if(this.loto>24)this.loto=0}

  /* ---- peces que saltan ---- */
  this.nextPez-=dt;if(this.nextPez<=0){this.saltar(rnd(30,170),rnd(112,150));this.nextPez=rnd(6,12)}
  for(let i=this.peces.length-1;i>=0;i--){const f=this.peces[i];f.k+=dt*1.3;if(f.k>=1){this.onda(f.x+f.d*12,f.y,1.5);this.peces.splice(i,1);continue}
    const x=f.x+f.d*12*f.k,y=f.y-Math.sin(Math.PI*f.k)*12;g.save();g.translate(x,y);g.rotate((f.k-.5)*2.2*f.d);if(f.d<0)g.scale(-1,1);g.drawImage(P.PEZ,-P.PEZ.width/2,-P.PEZ.height/2);g.restore()}

  /* ---- historia del bote (40 s) ---- */
  const lp=tc%40;let bx,remar=false,vuelta=false;
  if(lp<12){bx=40+20*ease(lp/12);remar=true}else if(lp<30)bx=60;else{bx=60-20*ease((lp-30)/10);remar=true;vuelta=true}
  const by=WY+38+Math.sin(t*1.2)*.6,rim=by-BH+1.2,jx=bx+4,ax=bx+21,kx=bx+40;
  /* reflejo del bote */
  g.save();g.globalAlpha=.25;g.translate(0,2*(by-1.2));g.scale(1,-1);dib(g,BOTE,bx,by-BH);g.restore();
  /* ---- personajes (la parte de abajo queda dentro del bote) ---- */
  const fase=(tc*.45)%1,golpe=remar?(vuelta?1-fase:fase):.5,dentro=remar&&fase<.55;
  arriba(g,P.JOHAN[remar?((tc*4|0)%2?1:3):1],jx,rim-19,21);
  arriba(g,P.ALE_L[1],ax,rim-19,21);
  const kp=tc%36,dormida=kp>=20;
  if(!dormida)arriba(g,P.KITTY_SIT,kx,rim-15,16);
  else{arriba(g,P.KITTY_SLEEP,kx-3,rim-10,11);if((t*.6%2)<1.2){g.globalAlpha=.7;g.fillStyle='#fff';g.font='5px Nunito';g.fillText('z',kx+10+(t*.6%2)*3,rim-13-(t*.6%2)*5);g.globalAlpha=1}}
  dib(g,BOTE,bx,by-BH);
  /* ---- lo que va delante del bote: remo, mano de Ale, patita de Kitty ---- */
  const hxJ=jx+9,hyJ=rim-4,ox=jx+15-golpe*15,oy=dentro?by+3.2:by-1;
  if(remar&&dentro&&Math.random()<dt*4)this.onda(ox,by+1.5,.8);
  g.lineCap='round';g.strokeStyle='#d6ad78';g.lineWidth=1;g.beginPath();g.moveTo(hxJ,hyJ);g.lineTo(ox,oy);g.stroke();
  g.fillStyle='#b88a5a';g.beginPath();g.ellipse(ox,oy,2.3,1,Math.atan2(oy-hyJ,ox-hxJ),0,7);g.fill();
  g.fillStyle=SK;g.beginPath();g.arc(hxJ,hyJ,.9,0,7);g.fill();
  const toca=lp>=14&&lp<23,mano=toca?ease(clamp((lp-14)/1.2,0,1))*clamp((23-lp)/1,0,1):0;
  if(mano>0){const sx=ax+5,sy=rim-7,hx=ax+3.5-mano*4.2,hy=sy-mano*3.2;
    g.strokeStyle='#f08cb4';g.lineWidth=1.5;g.beginPath();g.moveTo(sx,sy);g.lineTo((sx+hx)/2,(sy+hy)/2);g.stroke();
    g.strokeStyle=SK;g.lineWidth=1.2;g.beginPath();g.moveTo((sx+hx)/2,(sy+hy)/2);g.lineTo(hx,hy);g.stroke();
    if(lp>16.5){const fk=clamp((lp-16.5)/2.5,0,1),fx=hx+(1-fk)*14+Math.sin(t*3)*(1-fk)*3,fy=hy-2.5-(1-fk)*16+Math.cos(t*2.6)*(1-fk)*2,a=.6+.4*Math.sin(t*5);
      px(g,fx,fy,'#fff7b0');gg.globalAlpha=a;gg.fillStyle='#fff08a';gg.fillRect(fx-1.5,fy-1.5,4,4);gg.globalAlpha=1}}
  if(lp>23&&lp<30&&Math.random()<dt*1.6)this.hearts.push({x:rnd(jx+10,ax+2),y:rim-20,a:1});
  if(!dormida&&kp>=14){const s2=kp-14,dip=s2<2.2?Math.sin(clamp(s2/2.2,0,1)*Math.PI):0;
    if(dip>0){g.strokeStyle='#fbf7f1';g.lineWidth=1.3;g.beginPath();g.moveTo(kx+13,rim-3);g.lineTo(kx+15+dip*2,rim-3+dip*(by+1-rim+3));g.stroke();if(dip>.9&&Math.random()<dt*3)this.onda(kx+16,by+1.4,.6)}
    else if(s2<4){if(Math.random()<dt*14)this.gotas.push({x:kx+14,y:rim-4,vx:rnd(-6,6),vy:rnd(-9,-3),a:1});g.fillStyle='#fbf7f1';g.fillRect(kx+13+Math.sin(t*40),rim-5,1.4,1.4)}}

  /* ---- ondas, gotas, corazones, luciérnagas ---- */
  for(let i=this.ond.length-1;i>=0;i--){const o=this.ond[i];o.r+=dt*7;o.a-=dt*.45;if(o.a<=0){this.ond.splice(i,1);continue}
    g.globalAlpha=o.a*.7;g.strokeStyle='#f6ecf8';g.lineWidth=.5;g.beginPath();g.ellipse(o.x,o.y,o.r,o.r*.28,0,0,7);g.stroke();g.globalAlpha=1}
  for(let i=this.gotas.length-1;i>=0;i--){const d=this.gotas[i];d.vy+=dt*30;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a-=dt*1.2;if(d.a<=0||d.y>by+1){this.gotas.splice(i,1);continue}g.globalAlpha=d.a;px(g,d.x,d.y,'#e8f2ff');g.globalAlpha=1}
  for(let i=this.hearts.length-1;i>=0;i--){const hh=this.hearts[i];hh.y-=dt*(hh.v||7);hh.x+=Math.sin(hh.y*.3)*.12;hh.a-=dt*.4;if(hh.a<=0){this.hearts.splice(i,1);continue}
    g.globalAlpha=Math.min(1,hh.a*1.4);g.drawImage(P.HEART,Math.round(hh.x-3),Math.round(hh.y-3));gg.globalAlpha=hh.a*.5;gg.fillStyle='#ff6f9f';gg.fillRect(hh.x-2,hh.y-2,5,4);g.globalAlpha=1;gg.globalAlpha=1}
  for(const f of this.luc){f.x+=Math.sin(t*f.v+f.p)*.12;f.y+=Math.cos(t*f.v*1.3+f.p)*.08;const a=clamp(Math.sin(t*1.3+f.p*2),0,1);if(a<.05)continue;
    g.globalAlpha=a;px(g,f.x,f.y,'#fff3a8');g.globalAlpha=1;gg.globalAlpha=a*.85;gg.fillStyle='#ffe98a';gg.fillRect(f.x-1,f.y-1,3,3);gg.globalAlpha=a*.25;gg.fillRect(f.x-1,2*WY-f.y+2,3,3);gg.globalAlpha=1}
  gg.globalAlpha=.12+.04*Math.sin(t);gg.fillStyle='#fff3e6';gg.beginPath();gg.arc(122,29,7,0,7);gg.fill();gg.globalAlpha=1;
  this.bote=[bx,rim,bx+BW,by+2];
  present(c,w,h,this.b,this.gl,.9)},
saltar(x,y){this.onda(x,y,1);this.peces.push({x,y,k:0,d:Math.random()<.5?1:-1})},
tap(nx,ny){const x=nx*L,y=ny*L,b=this.bote;
  if(b&&x>b[0]-4&&x<b[2]+4&&y>b[1]-20&&y<b[3]){for(let i=0;i<5;i++)this.hearts.push({x:x+rnd(-6,6),y:y-6+rnd(-3,3),a:1,v:rnd(6,12)});return}
  if(y<WY-4){this.sh={x:x+30,y:Math.max(8,y-8),k:0};return}
  this.onda(x,y,1);this.onda(x,y,.2);if(Math.random()<.45)this.saltar(x,y)}};

const E=window.ESCENAS,i=E.findIndex(s=>s.id==='lago');if(i>=0)E[i]=Lago;else E.push(Lago);
})();
