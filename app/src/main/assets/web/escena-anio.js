/* Año Nuevo (31 de diciembre y 1 de enero): azotea de noche frente a la bahía de Chimbote con la Isla Blanca.
   Ambiente: guirnaldas y farolitos que titilan, reflejos en el mar, confeti dorado, fuegos artificiales lejanos.
   Historia: tiran papelitos con lo malo del año al muñeco "Año Viejo" (2026), Johan lo prende y se vuelve chispas doradas;
   se abrazan, brindan, Kitty corre con su maletita (cábala de los viajes) y luego se roba una uva; besos volados.
   Medianoche del 31: cuenta regresiva, las 12 uvas y "¡Feliz Año Nuevo, mi amor!"; el 1 de enero, "¡Feliz 2027!".
   Toques: cielo (fuegos), pareja (beso volado), Kitty, mesa (uvas). */
(function(){
const L=200;
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
const lerp=(a,b,k)=>a+(b-a)*k;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
function present(c,w,h,buf,glow,amt){c.imageSmoothingEnabled=false;c.drawImage(buf,0,0,w,h);if(!glow)return;c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;
  c.globalAlpha=amt;c.filter=`blur(${(w/120).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.globalAlpha=amt*.55;c.filter=`blur(${(w/35).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.restore()}
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function corazon(g,x,y,c,s=1){g.fillStyle=c;for(const [a,b,w] of [[0,0,2],[3,0,2],[-1,1,7],[-1,2,7],[0,3,5],[1,4,3],[2,5,1]])g.fillRect(x+a*s*.5,y+b*s*.5,w*s*.5,s*.5)}
const dz=(g,sp,x,yb,Z)=>g.drawImage(sp,Math.round(x),Math.round(yb-sp.height*Z),sp.width*Z,sp.height*Z);
function globo(c,w,txt,x0,y,k){if(k<=0)return;const s=w/L;c.save();c.globalAlpha=Math.min(1,k);c.font=`800 ${(6.5*s).toFixed(1)}px Nunito,sans-serif`;const tw=c.measureText(txt).width,pw=tw+8*s,ph=10*s,bx=clamp(x0*s-pw/2,3*s,w-3*s-pw),by=y*s-ph,x=x0;
  c.fillStyle='rgba(255,255,255,.94)';c.strokeStyle='#b8467a';c.lineWidth=Math.max(1,.7*s);c.beginPath();c.roundRect?c.roundRect(bx,by,pw,ph,4*s):c.rect(bx,by,pw,ph);c.fill();c.stroke();
  c.beginPath();c.moveTo(x*s-2*s,by+ph-.3);c.lineTo(x*s,by+ph+3*s);c.lineTo(x*s+2*s,by+ph-.3);c.fill();c.fillStyle='#b8467a';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,bx+pw/2,by+ph/2+.5);c.restore()}
/* dígitos de 3x5 para el cartel del muñeco */
const DIG={0:'111101101101111',2:'111001111100111',6:'111100111101111',7:'111001001001001'};
function numero(g,txt,x,y,c){for(let k=0;k<txt.length;k++){const p=DIG[txt[k]];for(let i=0;i<15;i++)if(p[i]==='1')R(g,x+k*4+i%3,y+(i/3|0),1,1,c)}}

/* muñeco "Año Viejo": sombrero de paja, camisa parchada, cartel 2026. Pies en (x,y). corte = alto quemado desde abajo */
function muneco(g,x,y,corte){g.save();if(corte>0){g.beginPath();g.rect(x-14,y-60,28,60-corte);g.clip()}
  R(g,x-.5,y-6,1,6,'#6b4a2c');                                            // palo
  R(g,x-3.5,y-14,3,9,'#5c5470');R(g,x+.5,y-14,3,9,'#4e4762');R(g,x-3.5,y-7,3,1,'#3f3950');R(g,x+.5,y-7,3,1,'#3f3950');
  R(g,x-4,y-6,1,1,'#d9b56a');R(g,x+3,y-6,1,1,'#d9b56a');                  // paja que asoma
  R(g,x-5,y-25,10,12,'#8aa0c4');R(g,x-5,y-25,10,1,'#a9bbd8');R(g,x+2,y-22,3,3,'#d6b07a');R(g,x-4,y-17,2,2,'#c77d8e');R(g,x-5,y-14,10,1,'#6f84a8');
  R(g,x-11,y-24,6,3,'#8aa0c4');R(g,x+5,y-24,6,3,'#8aa0c4');R(g,x-13,y-24,2,3,'#d9b56a');R(g,x+11,y-24,2,3,'#d9b56a');R(g,x-14,y-23,1,1,'#e8c97e');R(g,x+13,y-23,1,1,'#e8c97e');
  R(g,x-8,y-21,16,7,'#fbf6ea');R(g,x-8,y-15,16,1,'#e2d6bc');numero(g,'2026',x-7.5,y-20,'#2e2438');   // cartel
  g.fillStyle='#ead3ae';g.beginPath();g.ellipse(x,y-30,4.6,4.4,0,0,7);g.fill();R(g,x-2.5,y-31,1,1,'#3a2a30');R(g,x+1.5,y-31,1,1,'#3a2a30');R(g,x-1.5,y-28.5,3,.8,'#9a5a4a');
  R(g,x-1,y-26,2,1.4,'#ead3ae');
  R(g,x-7,y-34,14,1.6,'#d9b56a');R(g,x-7,y-32.6,14,.6,'#b9944e');R(g,x-3.5,y-38,7,4,'#e3c27a');R(g,x-3.5,y-35,7,1,'#d8283e');
  g.restore()}

const IMG=new Image();IMG.src='img/anionuevo.jpg';
const T=44,Z=2,FY=182,DX=100,DY=150;
const Anio={id:'anio',fecha:['12-31','01-01'],forzar:['12-31','01-01'],pal:{bg:'#e6def0',ac:'#b07a2a'},
init(w,h){[this.b,this.g]=mk(L,L);if(window.HD)HD.lienzo(this);[this.gl,this.gg]=mk(L,L);[this.fw,this.fg]=mk(L,L);this.lt=null;this.t0=null;
  [this.m2,this.mg2]=mk(30,44);this.hearts=[];this.pt=[];this.rk=[];this.nextFw=.6;this.chispas=[];this.papel=[];this.confeti=[];this.humo=[];this.uvasBoca=[];this.ultFalta=null;
  const go=()=>{this.ready=true;this.mascaras()};if(IMG.complete&&IMG.naturalWidth)go();else IMG.addEventListener('load',go,{once:true})},
mascaras(){const [c,g]=mk(L,L);g.drawImage(IMG,0,0,L,L);const d=g.getImageData(0,0,L,L).data;
  /* cielo (oscuro, sin focos ni farolitos): ahí van los fuegos, detrás de las guirnaldas */
  [this.cielo,this.cg]=mk(L,L);const id=this.cg.createImageData(L,L);
  /* focos y farolitos (titilan) y reflejos del mar (brillan) */
  [this.luz,this.lg]=mk(L,L);[this.mar,this.mg]=mk(L,L);
  for(let y=0;y<L;y++)for(let x=0;x<L;x++){const i=(y*L+x)*4,r=d[i],gr=d[i+1],b=d[i+2],l=r*.3+gr*.55+b*.15;
    if(y<90&&l<150&&!(r>170&&gr>140)){id.data[i]=255;id.data[i+3]=255}
    if(y<80&&l>190&&r>=b){this.lg.fillStyle=`rgba(255,214,120,${clamp((l-190)/50,0,1)})`;this.lg.fillRect(x,y,1,1)}
    if(y>=94&&y<118&&x>95&&l>120&&r>=b-10){this.mg.fillStyle='#fff0b8';this.mg.fillRect(x,y,1,1)}}
  this.cg.putImageData(id,0,0)},
cohete(x,big){this.rk.push({x,y:92,ty:rnd(16,56),vx:rnd(-4,4),big})},
estallar(r){const C=[['#ffd54a','#fff0a8'],['#ff5c86','#ffb3c8'],['#8fd8ff','#e0f6ff'],['#c9a8ff','#efe6ff'],['#ffd54a','#ffffff']][Math.random()*5|0],n=r.big?70:42,v=r.big?42:28;
  const cor=Math.random()<.3;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;let vx=Math.cos(a)*v,vy=Math.sin(a)*v;if(cor){const hx=16*Math.sin(a)**3,hy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));vx=hx*v/16;vy=hy*v/16}
    this.pt.push({x:r.x,y:r.ty,vx:vx*rnd(.85,1.05),vy:vy*rnd(.85,1.05),a:1,c:C[i%2]})}},
estado(){const n=new Date(),mo=n.getMonth(),d=n.getDate(),h=n.getHours(),m=n.getMinutes(),s=n.getSeconds();
  if(mo===11&&d===31&&h===23&&m>=55)return {falta:(59-m)*60+(60-s)};
  if(mo===0&&d===1&&h===0&&m<30)return {fiesta:1};
  if(mo===0&&d===1)return {nuevo:1};
  return {viejo:1}},
draw(c,w,h,t){if(!this.ready){c.fillStyle=this.pal.bg;c.fillRect(0,0,w,h);return}
  const dt=this.lt==null?0:Math.min(.1,Math.max(0,t-this.lt));this.lt=t;if(this.t0==null)this.t0=t;const tc=(t-this.t0)%T;
  const g=this.g,gg=this.gg,P=window.PJ,Q=window.PJHD&&PJHD.POSES;gg.clearRect(0,0,L,L);g.imageSmoothingEnabled=false;g.drawImage(IMG,0,0,L,L);
  const est=this.estado(),fiesta=!!est.fiesta,cuenta=est.falta||0;
  /* ---- fuegos artificiales detrás de las guirnaldas ---- */
  this.nextFw-=dt;if(this.nextFw<=0){this.cohete(rnd(20,190),fiesta||Math.random()<.25);this.nextFw=fiesta?rnd(.2,.55):cuenta&&cuenta<=12?rnd(.6,1.2):rnd(1.6,3.6)}
  const fg=this.fg;fg.clearRect(0,0,L,L);
  for(const r of this.rk){r.y-=dt*60;r.x+=r.vx*dt;R(fg,r.x,r.y,1,2,'#fff3c4');if(r.y<=r.ty){r.done=1;this.estallar(r)}}this.rk=this.rk.filter(r=>!r.done);
  for(const p of this.pt){p.vx*=Math.pow(.25,dt);p.vy=p.vy*Math.pow(.25,dt)+dt*14;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt*.5;if(p.a>0){fg.globalAlpha=Math.min(1,p.a*1.5);R(fg,Math.round(p.x),Math.round(p.y),1.5,1.5,p.c)}}
  fg.globalAlpha=1;this.pt=this.pt.filter(p=>p.a>0);if(this.pt.length>600)this.pt.splice(0,this.pt.length-600);
  fg.globalCompositeOperation='destination-in';fg.drawImage(this.cielo,0,0);fg.globalCompositeOperation='source-over';g.drawImage(this.fw,0,0);gg.drawImage(this.fw,0,0);gg.drawImage(this.fw,0,0);
  /* ---- focos, farolitos y mar ---- */
  gg.globalAlpha=.5+.3*Math.sin(t*1.7)+.15*Math.sin(t*4.3);gg.drawImage(this.luz,0,0);gg.globalAlpha=1;
  g.save();g.globalAlpha=.35+.35*Math.sin(t*2.2);g.drawImage(this.mar,Math.sin(t*.8)*1.2,0);g.restore();
  /* ---- historia ---- */
  const txt=[];let xJ=58,xA=112,spJ=P.JOHAN[1],spA=P.ALE_L[1],abrazo=false,vaso=false;
  const bob=k=>(Math.sin(t*2.4+k)>.65?-1:0);
  const paso=(x0,x1,t0,t1)=>{const k=ease((tc-t0)/(t1-t0));return lerp(x0,x1,k)};
  const fr=Math.floor(t*6)%4;
  /* papelitos con lo malo del año y el fósforo */
  const tiros=[[2.4,'J'],[4.4,'A'],[6.2,'J']];
  for(const [t0,q] of tiros)if(tc>=t0&&tc<t0+.9){if(q==='J')spJ=Q.J_TIRA;else spA=Q.A_TIRA_L}
  if(tc>=8.2&&tc<9.4)spJ=Q.J_TIRA;
  if(tc>=2&&tc<3)txt.push(['¡Chau, lo malo del 2026!',xJ+15,118,1]);
  if(tc>=12&&tc<15)txt.push(['¡Que se vaya todo lo malo!',xA+15,118,1]);
  /* se acercan, se abrazan, brindan */
  if(tc>=18&&tc<19.2){xJ=paso(58,66,18,19.2);xA=paso(112,104,18,19.2);spJ=P.JOHAN[fr];spA=P.ALE_L[fr]}
  else if(tc>=19.2&&tc<42){xJ=66;xA=104}
  if(tc>=19.6&&tc<23.4){abrazo=true;if(Math.random()<dt*5)this.hearts.push({x:rnd(88,112),y:126,a:1,v:rnd(8,12)})}
  if(tc>=24.5&&tc<31){spJ=Q.J_OFRECE;spA=Q.A_MANO_L;vaso=true;if(tc>=25.5&&tc<27.5)txt.push(['¡Salud por el 2027!',100,118,1])}
  if(tc>=38&&tc<41.5){spJ=Q.J_OFRECE;spA=Q.A_MANO_L;if(Math.random()<dt*4){const de=Math.random()<.5;this.hearts.push({x:de?92:108,y:134,a:1.3,v:0,vx:de?22:-22,beso:1})}}
  if(tc>=42){xJ=paso(66,58,42,43.5);xA=paso(104,112,42,43.5)}
  /* ---- muñeco y fuego ---- */
  const quema=tc>=9.6?clamp((tc-9.6)/6.5,0,1):0,fuego=tc>=9.4&&tc<21?(tc<16?ease((tc-9.4)/2):1-ease((tc-16)/5)):0;
  const capas=[];   // dibujar de atrás hacia adelante según los pies
  if(quema<1)capas.push([DY,()=>{const o=this.mg2;o.clearRect(0,0,30,44);muneco(o,15,42,quema*40);
    if(quema>0){const cy=42-quema*40;o.save();o.globalCompositeOperation='source-atop';const gr=o.createLinearGradient(0,cy-6,0,cy);gr.addColorStop(0,'rgba(40,22,26,0)');gr.addColorStop(.6,'rgba(40,22,26,.4)');gr.addColorStop(1,'rgba(70,30,20,.9)');o.fillStyle=gr;o.fillRect(0,0,30,44);
      o.fillStyle='rgba(255,150,60,.9)';for(let i=0;i<30;i++)if(Math.sin(i*2.3+t*7)>.55)o.fillRect(i,cy-1,1,1);o.restore()}
    g.drawImage(this.m2,DX-15,DY-42)}]);
  if(fuego>0)capas.push([DY+.5,()=>{const fh=5+fuego*(quema<1?6+quema*24:6);
    for(let i=0;i<15;i++){const a=(i+.5)/15,x=DX-7.5+a*15,env=Math.pow(Math.max(0,1-Math.abs(a-.5)*2),.6),hh=fh*env*(.7+.3*Math.sin(t*10+i*2.1)*Math.sin(t*6.3+i));
      if(hh<1)continue;const sw=Math.sin(t*8+i)*.6;
      R(g,x+sw*.5,DY-hh,1,hh,'#ff6a2a');R(g,x+sw*.3,DY-hh*.72,1,hh*.72,'#ffa53a');R(g,x,DY-hh*.4,1,hh*.4,'#ffe58a');if(env>.7)R(g,x,DY-hh*.18,1,hh*.18,'#fffbe0')}
    R(g,DX-8,DY-1,16,2,'#4a2c22');R(g,DX-6,DY-1.5,3,1,'#ff9440');R(g,DX+2,DY-1.2,3,1,'#ff9440');
    gg.globalAlpha=fuego*(.32+.1*Math.sin(t*12));gg.fillStyle='#ff9a3c';gg.beginPath();gg.ellipse(DX,DY-fh*.45,9,fh*.5+2,0,0,7);gg.fill();gg.globalAlpha=1;
    if(Math.random()<dt*30*fuego)this.chispas.push({x:DX+rnd(-6,6),y:DY-rnd(4,fh),vx:rnd(-4,4),vy:rnd(-26,-14),a:1,o:Math.random()<.5});
    if(Math.random()<dt*6*fuego)this.humo.push({x:DX+rnd(-4,4),y:DY-fh,a:.16,r:rnd(1.2,2.2)})}]);
  if(tc>=16&&tc<16.1&&!this.estallo){this.estallo=1;for(let i=0;i<34;i++)this.chispas.push({x:DX+rnd(-10,10),y:DY-rnd(6,30),vx:rnd(-14,14),vy:rnd(-40,-18),a:1.3,o:true})}
  if(tc<1)this.estallo=0;
  /* ---- Kitty: sentada, luego corre con su maletita, luego se roba una uva ---- */
  let kx=86,ky=197,ksp=P.KITTY_SIT,kdir=1,male=false;
  const RUTA=[[86,197],[150,197],[126,153],[62,153],[70,197],[86,197]],TK0=26,TK1=34;
  if(tc>=TK0&&tc<TK1){const lens=[];let tot=0;for(let i=1;i<RUTA.length;i++){const l=Math.hypot(RUTA[i][0]-RUTA[i-1][0],RUTA[i][1]-RUTA[i-1][1]);lens.push(l);tot+=l}
    let s=(tc-TK0)/(TK1-TK0)*tot,i=0;while(i<lens.length-1&&s>lens[i]){s-=lens[i];i++}const k=Math.min(1,s/lens[i]),a=RUTA[i],b=RUTA[i+1];
    kx=lerp(a[0],b[0],k);ky=lerp(a[1],b[1],k);kdir=b[0]>=a[0]?1:-1;ksp=(kdir>0?P.KITTY:P.KITTY_L)[Math.floor(t*10)%4];male=true}
  /* la uva rueda de la mesa y Kitty la atrapa */
  let uva=null;
  if(tc>=34.5&&tc<35.1){const k=(tc-34.5)/.6;uva=[lerp(150,140,k),lerp(127,168,k*k)]}
  else if(tc>=35.1&&tc<35.9){const k=(tc-35.1)/.8;uva=[lerp(140,110,k),lerp(168,193,k)-Math.abs(Math.sin(k*Math.PI*2))*3]}
  else if(tc>=35.9&&tc<36.2)uva=[110,193];
  if(tc>=35.2&&tc<36.2){const k=ease((tc-35.2)/1);kx=lerp(86,112,k);ky=lerp(197,196,k)-Math.sin(k*Math.PI)*10;ksp=P.KITTY[1]}
  else if(tc>=36.2&&tc<38.6){kx=112;ky=196;ksp=P.KITTY_SIT;txt.push(['¡Kitty, mi uva! 🍇',xA+15,118,tc<38?1:0])}
  else if(tc>=38.6&&tc<39.8){const k=ease((tc-38.6)/1.2);kx=lerp(112,86,k);ky=lerp(196,197,k);ksp=P.KITTY_L[Math.floor(t*10)%4]}
  this.kpos=[kx,ky];
  const kitty=()=>{const ox=ksp===P.KITTY_SIT?ksp.width/2:15;g.drawImage(ksp,Math.round(kx-ox),Math.round(ky-ksp.height+1));
    if(male){const mx=Math.round(kx-kdir*17-3),my=Math.round(ky-7);R(g,mx,my,6,5,'#ffd54a');R(g,mx,my,6,1,'#ffe68a');R(g,mx+2.5,my-2,1,2,'#8a6a3a');R(g,mx+1,my+5,1,1,'#3a2f3a');R(g,mx+4,my+5,1,1,'#3a2f3a');R(g,mx+1,my+2,4,.6,'#e0a82a')}
    if(ksp===P.KITTY_SIT&&tc>=36.2&&tc<38.6){R(g,Math.round(kx-1),Math.round(ky-ksp.height+12),2,2,'#7ac24a')}};
  capas.push([ky,kitty]);
  /* pareja */
  capas.push([FY,()=>{
    if(abrazo){dz(g,P.ABRAZO,72,FY+bob(1),Z);return}
    const yJ=FY+(spJ===P.JOHAN[1]?bob(0):0),yA=FY+(spA===P.ALE_L[1]?bob(2):0);
    dz(g,spJ,xJ,yJ,Z);dz(g,spA,xA,yA,Z);
    /* bufanda amarilla de Johan */
    {const x=xJ,y=yJ-27*Z;R(g,x+5.2*Z,y+11.2*Z,3.4*Z,1.4*Z,'#ffd54a');R(g,x+5.2*Z,y+12.3*Z,3.4*Z,.3*Z,'#e0a82a');R(g,x+7.6*Z,y+12.4*Z,1.2*Z,3.2*Z,'#ffd54a');R(g,x+7.6*Z,y+15.3*Z,1.2*Z,.3*Z,'#e0a82a')}
    /* florcita amarilla en el pelo de Ale (al lado del lazo) */
    {const x=xA+9.6*Z,y=yA-27*Z+4.2*Z;g.fillStyle='#ffd54a';for(const [a,b] of [[0,-1.1],[1.1,0],[0,1.1],[-1.1,0]])g.fillRect(x+a*Z-.6*Z,y+b*Z-.6*Z,1.2*Z,1.2*Z);R(g,x-.5*Z,y-.5*Z,Z,Z,'#ff9a3c')}
    if(vaso){const mJ=Q.J_OFRECE_MANO,mA=Q.A_MANO_L_MANO;
      for(const [x,y] of [[xJ+mJ[0]*Z,yJ-27*Z+mJ[1]*Z],[xA+mA[0]*Z,yA-27*Z+mA[1]*Z]]){R(g,x-1.5,y-7,3,5,'#fff8e6');R(g,x-1,y-5.5,2,3.5,'#ffd54a');R(g,x-.5,y-2,1,2,'#fff8e6');R(g,x-1.5,y,3,.8,'#fff8e6');R(g,x-1,y-6.5,1,1,'#ffffff')}
      if(tc>=25.5&&tc<26.2){gg.globalAlpha=.5;R(gg,98,129,4,4,'#fff3c4');gg.globalAlpha=1;for(let i=0;i<6;i++)this.chispas.push({x:100,y:131,vx:rnd(-16,16),vy:rnd(-20,-6),a:.8,o:true})}}
  }]);
  capas.sort((a,b)=>a[0]-b[0]);for(const [,f] of capas)f();
  if(uva){R(g,Math.round(uva[0]),Math.round(uva[1]),2,2,'#7ac24a');R(g,Math.round(uva[0]),Math.round(uva[1]),1,1,'#b6e68a')}
  /* papelitos volando al muñeco */
  for(const [t0,q] of tiros){if(tc>=t0+.3&&tc<t0+1.1){const k=(tc-t0-.3)/.8,x0=q==='J'?xJ+Q.J_TIRA_MANO[0]*Z:xA+Q.A_TIRA_L_MANO[0]*Z,y0=FY-27*Z+(q==='J'?Q.J_TIRA_MANO[1]:Q.A_TIRA_L_MANO[1])*Z;
    const x=lerp(x0,DX+rnd(-1,1),k),y=lerp(y0,DY-18,k)-Math.sin(k*Math.PI)*12;R(g,x-1.5,y-1.5,3,3,'#fbf6ea');R(g,x-1,y-.5,2,.5,'#9a8fb0')}}
  if(tc>=8.6&&tc<9.5){const k=(tc-8.6)/.9,x0=xJ+Q.J_TIRA_MANO[0]*Z,y0=FY-27*Z+Q.J_TIRA_MANO[1]*Z,x=lerp(x0,DX,k),y=lerp(y0,DY-3,k)-Math.sin(k*Math.PI)*8;R(g,x,y,1.5,1.5,'#ffe08a');gg.globalAlpha=.9;R(gg,x-1.5,y-1.5,4,4,'#ffb43c');gg.globalAlpha=1}
  /* chispas doradas, humo, confeti */
  for(const s of this.chispas){s.vy+=dt*6;s.x+=s.vx*dt+Math.sin(t*5+s.y)*.08;s.y+=s.vy*dt;s.a-=dt*(s.o?.45:.8);if(s.a>0){g.globalAlpha=Math.min(1,s.a);R(g,s.x,s.y,1,1,s.o?'#ffe08a':'#ff9a3c');gg.globalAlpha=Math.min(1,s.a)*.35;R(gg,s.x-.5,s.y-.5,2,2,'#ffc860')}}
  g.globalAlpha=1;gg.globalAlpha=1;this.chispas=this.chispas.filter(s=>s.a>0&&s.y>-4);
  for(const m of this.humo){m.y-=dt*7;m.x+=Math.sin(t+m.y*.2)*.1;m.r+=dt*1.5;m.a-=dt*.12;if(m.a>0){g.globalAlpha=m.a;g.fillStyle='#d8cce6';g.beginPath();g.arc(m.x,m.y,m.r,0,7);g.fill()}}g.globalAlpha=1;this.humo=this.humo.filter(m=>m.a>0);
  if(Math.random()<dt*(fiesta?40:6))this.confeti.push({x:rnd(0,L),y:-3,vy:rnd(10,20),f:rnd(0,6),c:['#ffd54a','#ffe68a','#ff9ec4','#c9a8ff','#ffffff'][Math.random()*5|0]});
  for(const q of this.confeti){q.y+=q.vy*dt;q.f+=dt*4;const x=q.x+Math.sin(q.f)*2;R(g,x,q.y,Math.abs(Math.cos(q.f))*1.5+.3,1.2,q.c)}this.confeti=this.confeti.filter(q=>q.y<L);
  /* corazones y besos volados */
  for(const hh of this.hearts){hh.y-=hh.v*dt;if(hh.vx)hh.x+=hh.vx*dt;if(hh.beso)hh.y+=Math.sin(t*6+hh.x)*.15;hh.a-=dt*(hh.beso?.4:.45);if(hh.a>0){g.globalAlpha=Math.min(1,hh.a*1.4);corazon(g,Math.round(hh.x),Math.round(hh.y),hh.beso?'#ff3d6e':'#ff5c8a');g.globalAlpha=1}}
  this.hearts=this.hearts.filter(hh=>hh.a>0);
  /* 12 uvas: en cada uno de los últimos 12 segundos sale una uvita de la boca de cada uno */
  if(cuenta&&cuenta<=12&&cuenta!==this.ultFalta){this.ultFalta=cuenta;for(const x of [xJ+10*Z,xA+5*Z])this.uvasBoca.push({x,y:FY-27*Z+9*Z,a:1})}
  for(const u of this.uvasBoca){u.y-=dt*6;u.a-=dt*1.1;if(u.a>0){g.globalAlpha=u.a;R(g,u.x,u.y,2,2,'#7ac24a');g.globalAlpha=1}}this.uvasBoca=this.uvasBoca.filter(u=>u.a>0);
  const fd=tc>42.6?(tc-42.6)/1.4:tc<1.2?1-tc/1.2:0;
  present(c,w,h,this.b,this.gl,.9);
  if(fd>0&&!cuenta&&!fiesta){c.fillStyle=`rgba(30,20,45,${(fd*.85).toFixed(3)})`;c.fillRect(0,0,w,h)}
  for(const [s,x,y,k] of txt)globo(c,w,s,x,y,k);
  /* textos de la noche */
  const s=w/L;c.save();c.textAlign='center';c.textBaseline='middle';const dorado=(sz,f)=>{c.font=`${f||800} ${(sz*s).toFixed(0)}px ${f?"'Dancing Script',cursive":'Nunito,sans-serif'}`;c.fillStyle='#fff8e1';c.shadowColor='#c98a1e';c.shadowBlur=8*s};
  if(cuenta>12){dorado(9);const mm=Math.floor(cuenta/60),ss=cuenta%60;c.fillText(`2027 en ${mm}:${String(ss).padStart(2,'0')}`,w/2,h*.2)}
  else if(cuenta>0){dorado(28);c.fillText(String(cuenta),w/2,h*.19);dorado(8);c.fillText(`🍇 ${13-cuenta}/12`,w/2,h*.3)}
  else if(fiesta){dorado(14,600);c.fillText('¡Feliz Año Nuevo, mi amor! 💛',w/2,h*.18);dorado(16);c.fillText('2027',w/2,h*.28)}
  else if(est.nuevo){dorado(13,600);c.globalAlpha=.92;c.fillText('¡Feliz 2027! 💛',w/2,h*.2)}
  else{dorado(11,600);c.globalAlpha=.9;c.fillText('Chau 2026, hola 2027 💛',w/2,h*.2)}
  c.restore()},
tap(nx,ny){const x=nx*L,y=ny*L;
  if(y<88){this.cohete(clamp(x,10,190),true);return}
  if(this.kpos&&Math.hypot(x-this.kpos[0],y-this.kpos[1]+8)<12){for(let i=0;i<5;i++)this.hearts.push({x:this.kpos[0]+rnd(-6,6),y:this.kpos[1]-14,a:1,v:rnd(6,12)});return}
  if(x>128&&x<184&&y>118&&y<165){for(let i=0;i<6;i++)this.confeti.push({x:150+rnd(-8,8),y:126,vy:rnd(-6,4),f:rnd(0,6),c:'#7ac24a'});return}
  if(x>55&&x<140&&y>120&&y<185){for(let i=0;i<2;i++){const de=i===0;this.hearts.push({x:de?92:108,y:134,a:1.3,v:0,vx:de?22:-22,beso:1})}return}
  for(let i=0;i<4;i++)this.hearts.push({x:x+rnd(-6,6),y:y+rnd(-4,4),a:1,v:rnd(6,12)})}};

const E=window.ESCENAS;{const i=E.findIndex(s=>s.id===Anio.id);if(i>=0)E[i]=Anio;else E.push(Anio)}
})();

