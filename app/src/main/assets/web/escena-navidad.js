/* Navidad (todo diciembre) y Nochebuena (solo 24 y 25 de diciembre).
   NAVIDAD — Ambiente: fuego con chispas, luces del árbol que titilan, nieve por la ventana, botas que se mecen, vapor del chocolate.
   Historia: Ale duerme en el sillón y Kitty en la alfombra; Johan entra vestido de Santa, deja los regalos, le hace "shh" a Kitty,
   le da un besito a Ale y se va; Ale despierta, ve los regalos, Johan reaparece con un "¡Jo jo jo!" y se abrazan.
   Sorpresa: el trineo de Santa cruza la luna. Toques: árbol, fuego, ventana, regalos, Kitty.
   NOCHEBUENA — Mesa con panetón y chocolate; se dan regalos (un relicario para Ale y una bufanda para Johan), Kitty se sube
   a la mesa a robar panetón, se mandan besos volados; fuegos por la ventana y, a la medianoche del 24, cuenta regresiva. */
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
/* dibuja un sprite escalado con los pies en (x,yb) */
const dz=(g,sp,x,yb,Z)=>g.drawImage(sp,Math.round(x),Math.round(yb-sp.height*Z),sp.width*Z,sp.height*Z);
/* regalo: caja con cinta y moño */
function regalo(g,x,y,w,h,caja,sombra,cinta,abierto){const k=w>=12?2:1;R(g,x,y,w,h,caja);R(g,x,y+h-k,w,k,sombra);R(g,x+w/2-k/2,y,k,h,cinta);if(k>1)R(g,x,y+h/2-1,w,2,cinta);
  if(abierto){R(g,x-1,y-4*k,w+2,2*k,caja);R(g,x-1,y-2.5*k,w+2,.5*k,sombra)}else{R(g,x-.5,y-k,w+1,1.5*k,caja);R(g,x+w/2-k/2,y-k,k,1.5*k,cinta);R(g,x+w/2-2*k,y-2.5*k,1.5*k,1.5*k,cinta);R(g,x+w/2+.5*k,y-2.5*k,1.5*k,1.5*k,cinta)}}
/* globito de diálogo (texto nítido en el canvas final) */
function globo(c,w,txt,x0,y,k){if(k<=0)return;const s=w/L;c.save();c.globalAlpha=Math.min(1,k);c.font=`800 ${(6.5*s).toFixed(1)}px Nunito,sans-serif`;const tw=c.measureText(txt).width,pw=tw+8*s,ph=10*s,bx=clamp(x0*s-pw/2,3*s,w-3*s-pw),by=y*s-ph,x=x0;
  c.fillStyle='rgba(255,255,255,.94)';c.strokeStyle='#b8467a';c.lineWidth=Math.max(1,.7*s);c.beginPath();c.roundRect?c.roundRect(bx,by,pw,ph,4*s):c.rect(bx,by,pw,ph);c.fill();c.stroke();
  c.beginPath();c.moveTo(x*s-2*s,by+ph-.3);c.lineTo(x*s,by+ph+3*s);c.lineTo(x*s+2*s,by+ph-.3);c.fill();c.fillStyle='#b8467a';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,bx+pw/2,by+ph/2+.5);c.restore()}
/* saco de Santa */
function saco(g,x,y){g.fillStyle='#8a6038';g.beginPath();g.ellipse(x,y,5.2,6.4,0,0,7);g.fill();g.fillStyle='#c59a6a';g.beginPath();g.ellipse(x-.4,y-.3,4.4,5.6,0,0,7);g.fill();
  R(g,x-1.5,y-7.5,3,2,'#8a6038');R(g,x-2,y-6,4,.8,'#e8b84a');R(g,x+1,y-2,1.5,1,'#d8b088')}

/* ========================================================= NAVIDAD ========================================================= */
const IMG_N=new Image();IMG_N.src='img/navidad.png';
const T_N=47;
const REGALOS=[{x:142,y:140,w:16,h:12,c:'#ff9ec4',s:'#e0759f',r:'#ffffff',t:12},{x:160,y:136,w:14,h:16,c:'#b79be8',s:'#8f6fd0',r:'#f2c14e',t:14},{x:176,y:142,w:18,h:10,c:'#fff3e0',s:'#e2cfb4',r:'#e2384e',t:16}];
const PEZ_REG={x:94,y:156,w:12,h:9,c:'#8fd8ff',s:'#5fb6e6',r:'#ff7fae',t:17};
const Navidad={id:'navidad',fecha:'diciembre',pal:{bg:'#ecdfe6',ac:'#c2607e'},
init(w,h){[this.b,this.g]=mk(L,L);if(window.HD)HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;this.t0=null;
  this.hearts=[];this.chispas=[];this.nieve=Array.from({length:26},()=>({x:rnd(101,148),y:rnd(28,98),v:rnd(5,11),f:rnd(0,6)}));this.vapor=[];this.abiertos={};this.modo=0;this.trineo=-1;this.nextTrineo=rnd(50,90);
  const go=()=>{this.ready=true;this.mascaras()};if(IMG_N.complete&&IMG_N.naturalWidth)go();else IMG_N.addEventListener('load',go,{once:true});
  const S=window.PJ;this.kitty=window.KittyGuion?KittyGuion([
    {k:'dormir',p:[40,155],d:17,izq:true},{k:'sentar',p:[40,155],d:12},{k:'echar',p:[40,155],d:2},{k:'loaf',p:[40,155],d:4},
    {k:'caminar',a:[40,155],b:[88,166],d:3},
    {k:'accion',p:[88,166],d:6,fn:(g,k,p,t,r)=>{g.drawImage(S.KITTY_SIT,p[0]-10,p[1]-23);if(Math.sin(r*9)>.5){R(g,p[0]+7,p[1]-7,2.5,2,'#fffaf5');R(g,p[0]+9,p[1]-7,.5,2,'#3b2a2c')}return p}},
    {k:'sentar',p:[88,166],d:3}]):null},
mascaras(){/* luces del árbol: píxeles muy claros y cálidos de la imagen, en 3 grupos para titilar */
  const [c,g]=mk(L,L);g.drawImage(IMG_N,0,0,L,L);const d=g.getImageData(0,0,L,L).data;this.luz=[0,1,2].map(()=>mk(L,L));
  for(let y=26;y<154;y++)for(let x=140;x<199;x++){const i=(y*L+x)*4,r=d[i],gg=d[i+1],b=d[i+2],l=r*.3+gg*.55+b*.15;if(l>190&&r>=b){const k=((x*7+y*13)%3);const t=this.luz[k][1];t.fillStyle=`rgba(255,${200+((x+y)%3)*15},150,${clamp((l-190)/50,0,1)})`;t.fillRect(x,y,1,1)}}},
draw(c,w,h,t){if(!this.ready){c.fillStyle=this.pal.bg;c.fillRect(0,0,w,h);return}
  const dt=this.lt==null?0:Math.min(.1,Math.max(0,t-this.lt));this.lt=t;if(this.t0==null)this.t0=t;const tc=(t-this.t0)%T_N;
  const g=this.g,gg=this.gg,P=window.PJ,Q=window.PJHD&&PJHD.POSES;gg.clearRect(0,0,L,L);g.imageSmoothingEnabled=false;g.drawImage(IMG_N,0,0,L,L);
  if(window.HD)HD.mecer(g,IMG_N,t,8,52,74,97,1,1.1,0,'colgado',.04);
  /* ---- ventana: nieve y trineo ---- */
  g.save();g.beginPath();g.rect(101,28,47,70);g.clip();
  for(const f of this.nieve){f.y+=f.v*dt;f.f+=dt;if(f.y>98){f.y=28;f.x=rnd(101,148)}R(g,Math.round(f.x+Math.sin(f.f)*1.2),Math.round(f.y),1,1,'#ffffff')}
  this.nextTrineo-=dt;if(this.nextTrineo<=0&&this.trineo<0){this.trineo=0;this.nextTrineo=rnd(80,130)}
  if(this.trineo>=0){this.trineo+=dt/7;const x=lerp(152,96,this.trineo),y=40-Math.sin(this.trineo*Math.PI)*6;g.fillStyle='#4a4160';
    g.fillRect(x+9,y,6,2);g.fillRect(x+9,y+2,7,.8);g.fillRect(x+10,y-1.5,2,1.5);for(let i=0;i<2;i++){const rx=x+i*4;g.fillRect(rx,y-.5,3,1.5);g.fillRect(rx+2.5,y-1.5,1,1.2);g.fillRect(rx+.2,y+1,.6,1.2);g.fillRect(rx+2,y+1,.6,1.2)}
    g.fillRect(x+3,y+.3,6,.4);R(g,x,y-.6,.8,.8,'#ff5d70');if(this.trineo>1)this.trineo=-1}
  g.restore();
  gg.globalAlpha=.45+.1*Math.sin(t*.7);gg.fillStyle='#fff3c4';gg.beginPath();gg.arc(136,38,4,0,7);gg.fill();gg.globalAlpha=1;
  /* ---- fuego: llamitas, brillo y chispas ---- */
  const fl=.75+.25*Math.sin(t*9)*Math.sin(t*5.3+1);gg.globalAlpha=.8*fl;gg.fillStyle='#ffb050';gg.beginPath();gg.ellipse(22,121,13,7,0,0,7);gg.fill();
  gg.globalAlpha=.32*fl;gg.fillStyle='#ff9a40';gg.beginPath();gg.ellipse(34,150,26,6,0,0,7);gg.fill();gg.globalAlpha=1;
  for(let i=0;i<7;i++){const x=12+i*3.6,ht=4+3*Math.abs(Math.sin(t*6+i*1.7));R(g,x,124-ht,1.5,ht,i%2?'#ffb347':'#ffd86b');R(g,x+.25,124-ht*.5,1,ht*.5,'#fff3c4')}
  if(Math.random()<dt*3)this.chispas.push({x:rnd(14,32),y:120,vx:rnd(-3,3),vy:rnd(-14,-8),a:1});
  for(const s of this.chispas){s.x+=s.vx*dt;s.y+=s.vy*dt;s.a-=dt*.8;if(s.a>0&&s.y>100){R(g,s.x,s.y,.5,.5,'#ffd86b');gg.globalAlpha=s.a;R(gg,s.x-.5,s.y-.5,1.5,1.5,'#ffb050');gg.globalAlpha=1}}
  this.chispas=this.chispas.filter(s=>s.a>0&&s.y>100);
  /* ---- árbol: luces que titilan (3 patrones) y estrella ---- */
  for(let k=0;k<3;k++){const a=this.modo===0?.55+.45*Math.sin(t*2+k*2.1):this.modo===1?((t*2.5|0)%3===k?1:.25):.6+.4*Math.sin(t*8+k);gg.globalAlpha=a;gg.drawImage(this.luz[k][0],0,0);g.globalAlpha=a*.6;g.drawImage(this.luz[k][0],0,0);g.globalAlpha=1}
  gg.globalAlpha=1;
  const st=.6+.4*Math.sin(t*1.8);gg.globalAlpha=st;gg.fillStyle='#fff3a0';gg.beginPath();gg.arc(175,31,5,0,7);gg.fill();gg.globalAlpha=1;
  /* ---- vapor del chocolate ---- */
  if(Math.random()<dt*2)this.vapor.push({x:122+rnd(-1,1),y:108,a:.6,f:rnd(0,6)});
  for(const v of this.vapor){v.y-=dt*5;v.f+=dt*2;v.a-=dt*.25;g.globalAlpha=Math.max(0,v.a);R(g,v.x+Math.sin(v.f)*1.2,v.y,1,1,'#ffffff');g.globalAlpha=1}this.vapor=this.vapor.filter(v=>v.a>0);
  /* ---- regalos ---- */
  for(const r of REGALOS.concat([PEZ_REG])){if(tc<r.t)continue;const k=clamp((tc-r.t)/.35,0,1),hh=r.h*ease(k);if(hh<.5)continue;regalo(g,r.x,r.y+r.h-hh,r.w,hh,r.c,r.s,r.r,this.abiertos[r.t]);
    if(k<1){gg.globalAlpha=1-k;R(gg,r.x-2,r.y-3,r.w+4,r.h+4,'#fff3c4');gg.globalAlpha=1}}
  /* ---- historia ---- */
  const Z=2,FY=178,txt=[];
  /* Ale */
  if(tc<33){dz(g,P.ALE_DUERME,56,133,Z);if(tc<25||tc>27.5){const z=(tc*.6)%2;g.globalAlpha=1-z/2;g.fillStyle='#8a6fd0';g.font='bold 6px Nunito,sans-serif';g.fillText('z',70-z*2,104-z*6);g.globalAlpha=1}}
  /* Kitty va antes que los que están de pie: siempre está más al fondo (alfombra) que ellos */
  if(this.kitty)this.kpos=this.kitty.draw(g,t,tc);
  if(tc<33){}
  else if(tc<35){dz(g,P.ALE[1],108,FY,Z);txt.push(['!',125,124,1])}
  else if(tc<38){const k=(tc-35)/3;dz(g,P.ALE[(tc*6|0)%4],lerp(108,124,k),FY,Z);if(Math.random()<dt*6)this.hearts.push({x:150+rnd(0,26),y:140,a:1,v:rnd(8,14)})}
  else if(tc<41.5)dz(g,P.ALE[1],124,FY,Z);
  /* Johan de Santa */
  if(tc>=4&&tc<11){const k=(tc-4)/7,x=lerp(-30,114,k),f=(tc*6|0)%4;saco(g,x+5,FY-30);dz(g,P.SANTA[f],x,FY,Z)}
  else if(tc>=11&&tc<17.5){saco(g,112,FY-10);dz(g,Q.S_DEJA,114,FY,Z)}
  else if(tc>=17.5&&tc<21){saco(g,114+27,FY-10);dz(g,Q.S_SHH_L,114,FY,Z);txt.push(['¡Shh!',122,124,clamp((tc-17.7)*3,0,1)])}
  else if(tc>=21&&tc<25){const k=(tc-21)/4,x=lerp(114,70,k);saco(g,x+25,FY-30);dz(g,P.SANTA_L[(tc*6|0)%4],x,FY,Z)}
  else if(tc>=25&&tc<27.5){saco(g,95,FY-30);dz(g,P.SANTA_L[1],70,FY,Z);if(tc<25.1&&!this.beso){this.beso=1;for(let i=0;i<4;i++)this.hearts.push({x:68+rnd(-4,4),y:106,a:1,v:rnd(6,10)})}}
  else if(tc>=27.5&&tc<33){this.beso=0;const k=(tc-27.5)/5.5,x=lerp(70,215,k);saco(g,x+5,FY-30);dz(g,P.SANTA[(tc*6|0)%4],x,FY,Z)}
  else if(tc>=38&&tc<41.5){const k=clamp((tc-38)/2.5,0,1),x=lerp(205,154,k);dz(g,k<1?P.SANTA_L[(tc*6|0)%4]:P.SANTA_L[1],x,FY,Z);txt.push(['¡Jo jo jo!',x+14,124,clamp((tc-38.3)*3,0,1)])}
  if(tc>=41.5){dz(g,P.ABRAZO_SANTA,124,FY,Z);if(Math.random()<dt*5)this.hearts.push({x:150+rnd(-8,8),y:128,a:1,v:rnd(8,13)})}
  /* corazones */
  for(const hh of this.hearts){hh.y-=hh.v*dt;hh.a-=dt*.45;if(hh.a>0){g.globalAlpha=Math.min(1,hh.a*1.4);corazon(g,Math.round(hh.x),Math.round(hh.y),'#ff5c8a');g.globalAlpha=1}}
  this.hearts=this.hearts.filter(hh=>hh.a>0);
  /* fundido al reiniciar la historia */
  const fd=tc>45?(tc-45)/2:tc<1.2?1-tc/1.2:0;
  present(c,w,h,this.b,this.gl,.9);
  if(fd>0){c.fillStyle=`rgba(40,20,40,${(fd*.85).toFixed(3)})`;c.fillRect(0,0,w,h)}
  for(const [s,x,y,k] of txt)globo(c,w,s,x,y,k)},
tap(nx,ny){const x=nx*L,y=ny*L,tc=this.t0==null?0:((this.lt-this.t0)%T_N);
  for(const r of REGALOS.concat([PEZ_REG]))if(tc>=r.t&&x>r.x-3&&x<r.x+r.w+3&&y>r.y-5&&y<r.y+r.h+2){this.abiertos[r.t]=!this.abiertos[r.t];for(let i=0;i<6;i++)this.hearts.push({x:r.x+r.w/2+rnd(-4,4),y:r.y-4,a:1,v:rnd(8,14)});return}
  if(this.kpos&&Math.hypot(x-this.kpos[0],y-this.kpos[1]+6)<12){for(let i=0;i<5;i++)this.hearts.push({x:this.kpos[0]+rnd(-6,6),y:this.kpos[1]-10,a:1,v:rnd(6,12)});return}
  if(x>142&&y<150){this.modo=(this.modo+1)%3;return}
  if(x<42&&y>98&&y<135){for(let i=0;i<14;i++)this.chispas.push({x:rnd(14,32),y:120,vx:rnd(-6,6),vy:rnd(-22,-10),a:1});return}
  if(x>100&&x<149&&y>27&&y<99){for(let i=0;i<14;i++)this.nieve.push({x:rnd(101,148),y:rnd(28,40),v:rnd(8,14),f:rnd(0,6)});if(this.nieve.length>70)this.nieve.splice(0,this.nieve.length-70);return}
  for(let i=0;i<4;i++)this.hearts.push({x:x+rnd(-6,6),y:y+rnd(-4,4),a:1,v:rnd(6,12)})}};

/* ========================================================= NOCHEBUENA ========================================================= */
const IMG_B=new Image();IMG_B.src='img/nochebuena.png';
const T_B=44;
const Nochebuena={id:'nochebuena',fecha:['12-24','12-25'],forzar:['12-24','12-25'],pal:{bg:'#e9dde3',ac:'#b8607e'},
init(w,h){[this.b,this.g]=mk(L,L);if(window.HD)HD.lienzo(this);[this.gl,this.gg]=mk(L,L);[this.fw,this.fg]=mk(L,L);this.lt=null;this.t0=null;
  this.hearts=[];this.pt=[];this.rk=[];this.nextFw=1;this.vapor=[];this.miga=[];
  const go=()=>{this.ready=true;this.mascaras()};if(IMG_B.complete&&IMG_B.naturalWidth)go();else IMG_B.addEventListener('load',go,{once:true})},
mascaras(){const [c,g]=mk(L,L);g.drawImage(IMG_B,0,0,L,L);const d=g.getImageData(0,0,L,L).data;
  /* cielo de la ventana (para que los fuegos queden detrás de los marcos) */
  [this.cielo,this.cg]=mk(L,L);const id=this.cg.createImageData(L,L);for(let y=26;y<90;y++)for(let x=40;x<160;x++){const i=(y*L+x)*4;if(d[i+2]>d[i]+18&&d[i]<120){id.data[i]=255;id.data[i+3]=255}}this.cg.putImageData(id,0,0);
  /* luces de la guirnalda y del árbol */
  [this.luz,this.lg]=mk(L,L);for(let y=0;y<200;y++)for(let x=0;x<200;x++){const i=(y*L+x)*4,l=d[i]*.3+d[i+1]*.55+d[i+2]*.15;if(l>205&&d[i]>=d[i+2]&&(y<60||x>160)){this.lg.fillStyle=`rgba(255,225,150,${clamp((l-205)/40,0,1)})`;this.lg.fillRect(x,y,1,1)}}},
cohete(x,big){this.rk.push({x,y:92,ty:rnd(34,58),vx:rnd(-4,4),big})},
estallar(r){const C=[['#ffd54a','#fff0a8'],['#ff5c86','#ffb3c8'],['#8fd8ff','#e0f6ff'],['#c9a8ff','#efe6ff']][Math.random()*4|0],n=r.big?64:40,v=r.big?40:28;
  const cor=Math.random()<.35;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;let vx=Math.cos(a)*v,vy=Math.sin(a)*v;if(cor){const tt=a,hx=16*Math.sin(tt)**3,hy=-(13*Math.cos(tt)-5*Math.cos(2*tt)-2*Math.cos(3*tt)-Math.cos(4*tt));vx=hx*v/16;vy=hy*v/16}
    this.pt.push({x:r.x,y:r.ty,vx:vx*rnd(.85,1.05),vy:vy*rnd(.85,1.05),a:1,c:C[i%2]})}},
medianoche(){const n=new Date();if(n.getMonth()!==11)return null;const d=n.getDate(),h=n.getHours(),m=n.getMinutes(),s=n.getSeconds();
  if(d===24&&h===23&&m>=55)return {falta:(59-m)*60+(60-s)};if(d===25&&h===0&&m<30)return {falta:0};return null},
draw(c,w,h,t){if(!this.ready){c.fillStyle=this.pal.bg;c.fillRect(0,0,w,h);return}
  const dt=this.lt==null?0:Math.min(.1,Math.max(0,t-this.lt));this.lt=t;if(this.t0==null)this.t0=t;const tc=(t-this.t0)%T_B;
  const g=this.g,gg=this.gg,P=window.PJ,Q=window.PJHD&&PJHD.POSES;gg.clearRect(0,0,L,L);g.imageSmoothingEnabled=false;g.drawImage(IMG_B,0,0,L,L);
  if(window.HD){HD.mecer(g,IMG_B,t,18,182,8,30,.6,.9,0,'colgado',.03)}
  const mn=this.medianoche(),fiesta=mn&&mn.falta===0;
  /* ---- fuegos artificiales en el cielo de la ventana ---- */
  this.nextFw-=dt;if(this.nextFw<=0){this.cohete(rnd(50,150),tc>34&&tc<40||fiesta);this.nextFw=fiesta?rnd(.3,.8):(tc>34&&tc<40?rnd(.5,1):rnd(2.5,5))}
  const fg=this.fg;fg.clearRect(0,0,L,L);
  for(const r of this.rk){r.y-=dt*60;r.x+=r.vx*dt;R(fg,r.x,r.y,1,2,'#fff3c4');if(r.y<=r.ty){r.done=1;this.estallar(r)}}this.rk=this.rk.filter(r=>!r.done);
  for(const p of this.pt){p.vx*=Math.pow(.25,dt);p.vy=p.vy*Math.pow(.25,dt)+dt*14;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt*.5;if(p.a>0){fg.globalAlpha=Math.min(1,p.a*1.5);R(fg,Math.round(p.x),Math.round(p.y),1.5,1.5,p.c)}}
  fg.globalAlpha=1;this.pt=this.pt.filter(p=>p.a>0);if(this.pt.length>500)this.pt.splice(0,this.pt.length-500);
  fg.globalCompositeOperation='destination-in';fg.drawImage(this.cielo,0,0);fg.globalCompositeOperation='source-over';g.drawImage(this.fw,0,0);gg.globalAlpha=1;gg.drawImage(this.fw,0,0);gg.drawImage(this.fw,0,0);
  /* ---- velas, luces y vapor ---- */
  const fl=.7+.3*Math.sin(t*11)*Math.sin(t*6.7);for(const [x,y] of [[82,104],[116,103]]){gg.globalAlpha=fl;gg.fillStyle='#ffc060';gg.beginPath();gg.arc(x,y,3.5,0,7);gg.fill();R(g,x-.5,y-1+(Math.sin(t*13+x)>0?0:.5),1,1.5,'#fff3c4')}
  gg.globalAlpha=.55+.35*Math.sin(t*1.6);gg.drawImage(this.luz,0,0);gg.globalAlpha=1;
  if(Math.random()<dt*3)this.vapor.push({x:Math.random()<.5?68:132,y:120,a:.6,f:rnd(0,6)});
  for(const v of this.vapor){v.y-=dt*5;v.f+=dt*2;v.a-=dt*.25;g.globalAlpha=Math.max(0,v.a);R(g,v.x+Math.sin(v.f)*1.2,v.y,1,1,'#ffffff');g.globalAlpha=1}this.vapor=this.vapor.filter(v=>v.a>0);
  /* ---- historia ---- */
  const Z=2,BY=169,XJ=20,XA=148,txt=[];
  const bob=k=>(Math.sin(t*2.4+k)>.6?-1:0);
  let poseJ=Q.J_SENT,poseA=Q.A_SENT_L,cajaJ=null,cajaA=null;
  if(tc>=6&&tc<9){poseJ=Q.J_SENT_DA;cajaJ='mano'}
  else if(tc>=9&&tc<10.5){poseA=Q.A_SENT_DA_L;cajaJ=(tc-9)/1.5}
  else if(tc>=10.5&&tc<12)poseA=Q.A_SENT_DA_L;
  if(tc>=14&&tc<17){poseA=Q.A_SENT_DA_L;cajaA='mano'}
  else if(tc>=17&&tc<18.5){poseJ=Q.J_SENT_DA;cajaA=(tc-17)/1.5}
  else if(tc>=18.5&&tc<20)poseJ=Q.J_SENT_DA;
  if(tc>=34&&tc<40){poseJ=Q.J_SENT_BRINDA;poseA=Q.A_SENT_BRINDA_L;if(Math.random()<dt*4){const de=Math.random()<.5;this.hearts.push({x:de?52:146,y:132,a:1.4,v:0,vx:de?24:-24,beso:1})}}
  const yJ=BY+(poseJ===Q.J_SENT?bob(0):0),yA=BY+(poseA===Q.A_SENT_L?bob(2):0);
  dz(g,poseJ,XJ,yJ,Z);dz(g,poseA,XA,yA,Z);
  /* bufanda de Johan (crema con rayas rosadas) desde que la recibe */
  if(tc>=20){const x=XJ,y=yJ-27*Z;R(g,x+5.2*Z,y+11.2*Z,3.4*Z,1.4*Z,'#fbf2e4');for(let i=0;i<3;i++)R(g,x+(5.6+i*1.1)*Z,y+11.2*Z,.4*Z,1.4*Z,'#ff9ec4');R(g,x+7.6*Z,y+12.4*Z,1.2*Z,3.2*Z,'#fbf2e4');R(g,x+7.6*Z,y+13.6*Z,1.2*Z,.4*Z,'#ff9ec4');R(g,x+7.6*Z,y+15.6*Z,1.2*Z,.3*Z,'#e8d8c0')}
  /* relicario de Ale (corazón dorado que brilla) desde que lo recibe */
  if(tc>=14){const x=XA+(15-7.7)*Z-1.6,y=yA-27*Z+12.6*Z;corazon(g,x,y,'#f2c14e',1.6);R(g,x+.4,y+.4,.8,.8,'#fff3c4');gg.globalAlpha=.6+.3*Math.sin(t*3);R(gg,x-1,y-1,6,5,'#ffd86b');gg.globalAlpha=1}
  /* cajas de regalo en movimiento */
  const caja=(x,y,col,cin,ab)=>regalo(g,x-3,y+4,13,11,col,'#00000033',cin,ab);
  const mJ=Q.J_SENT_DA_MANO,mA=Q.A_SENT_DA_L_MANO,pJ=[XJ+mJ[0]*Z-3.5,yJ-27*Z+mJ[1]*Z-6],pA=[XA+mA[0]*Z-3.5,yA-27*Z+mA[1]*Z-6];
  if(cajaJ==='mano')caja(pJ[0],pJ[1],'#ff9ec4','#ffffff');else if(typeof cajaJ==='number'){const k=ease(cajaJ);caja(lerp(pJ[0],pA[0],k),lerp(pJ[1],pA[1],k)-Math.sin(k*Math.PI)*14,'#ff9ec4','#ffffff')}
  if(tc>=10.5&&tc<12.2){const k=(tc-10.5)/1.7;caja(pA[0],pA[1],'#ff9ec4','#ffffff',true);if(k<.3&&!this.ab1){this.ab1=1;for(let i=0;i<8;i++)this.hearts.push({x:pA[0]+3,y:pA[1]-2,a:1,v:rnd(8,14),vx:rnd(-6,6)})}
    corazon(g,pA[0]+1,pA[1]-4-k*10,'#f2c14e',1.4)}
  if(tc>=12.2&&tc<14){const k=ease((tc-12.2)/1.8);corazon(g,lerp(pA[0]+1,XA+(15-7.7)*Z-1.6,k),lerp(pA[1]-14,yA-27*Z+12.6*Z,k),'#f2c14e',1.6)}
  if(cajaA==='mano')caja(pA[0],pA[1],'#b79be8','#f2c14e');else if(typeof cajaA==='number'){const k=ease(cajaA);caja(lerp(pA[0],pJ[0],k),lerp(pA[1],pJ[1],k)-Math.sin(k*Math.PI)*14,'#b79be8','#f2c14e')}
  if(tc>=18.5&&tc<20){caja(pJ[0],pJ[1],'#b79be8','#f2c14e',true);if(!this.ab2){this.ab2=1;for(let i=0;i<8;i++)this.hearts.push({x:pJ[0]+3,y:pJ[1]-2,a:1,v:rnd(8,14),vx:rnd(-6,6)})}}
  if(tc<1){this.ab1=0;this.ab2=0}
  if(tc>=20&&tc<23&&Math.random()<dt*4)this.hearts.push({x:rnd(40,160),y:120,a:1,v:rnd(8,12)});
  /* Kitty con gorrito: abajo, se sube a la mesa a robar panetón y se baja */
  let kp=[96,188],ksp=P.KITTY_SIT,gor=true;
  if(tc>=24&&tc<25){const k=ease(tc-24);kp=[lerp(96,90,k),lerp(188,141,k)-Math.sin(k*Math.PI)*10];ksp=P.KITTY[1];gor=false}
  else if(tc>=25&&tc<30){kp=[90,141];if(tc>26.5&&tc<27){if(!this.mordida){this.mordida=1;for(let i=0;i<4;i++)this.miga.push({x:97,y:132,vx:rnd(-6,6),vy:rnd(-12,-4),a:1})}txt.push(['¡Kitty!',XJ+14,116,1])}}
  else if(tc>=30&&tc<31){const k=ease(tc-30);kp=[lerp(90,96,k),lerp(141,188,k)-Math.sin(k*Math.PI)*8];ksp=P.KITTY_L[1];gor=false}
  if(tc<24)this.mordida=0;
  g.drawImage(ksp,Math.round(kp[0]-(ksp===P.KITTY_SIT?10:15)),Math.round(kp[1]-ksp.height+1));
  if(gor&&ksp===P.KITTY_SIT){const x=Math.round(kp[0]-10),y=Math.round(kp[1]-ksp.height+1);R(g,x+6,y+1,9,2,'#a31c30');R(g,x+7,y-1,7,2,'#d8283e');R(g,x+9,y-3,4,2,'#d8283e');R(g,x+12,y-4,2,1.5,'#d8283e');R(g,x+5.5,y+2.5,10,1.5,'#fbf7f1');R(g,x+13.5,y-5,2,2,'#ffffff')}
  this.kpos=kp;
  for(const m of this.miga){m.vy+=dt*30;m.x+=m.vx*dt;m.y+=m.vy*dt;m.a-=dt*.6;if(m.a>0&&m.y<170)R(g,m.x,m.y,1,1,'#c8904a')}this.miga=this.miga.filter(m=>m.a>0&&m.y<170);
  /* corazones (y besos volados que cruzan la mesa) */
  for(const hh of this.hearts){hh.y-=hh.v*dt;if(hh.vx)hh.x+=hh.vx*dt;if(hh.beso)hh.y+=Math.sin(t*6+hh.x)*.15;hh.a-=dt*(hh.beso?.35:.45);if(hh.a>0){g.globalAlpha=Math.min(1,hh.a*1.4);corazon(g,Math.round(hh.x),Math.round(hh.y),hh.beso?'#ff3d6e':'#ff5c8a');g.globalAlpha=1}}
  this.hearts=this.hearts.filter(hh=>hh.a>0);
  const fd=tc>42?(tc-42)/2:tc<1.2?1-tc/1.2:0;
  present(c,w,h,this.b,this.gl,.9);
  if(fd>0&&!mn){c.fillStyle=`rgba(40,20,40,${(fd*.85).toFixed(3)})`;c.fillRect(0,0,w,h)}
  for(const [s,x,y,k] of txt)globo(c,w,s,x,y,k);
  /* medianoche del 24: cuenta regresiva y saludo */
  if(mn){const s=w/L;c.save();c.textAlign='center';c.textBaseline='middle';
    if(mn.falta>0&&mn.falta<=60){c.font=`800 ${(28*s).toFixed(0)}px Nunito,sans-serif`;c.fillStyle='#fff6fb';c.shadowColor='#b8467a';c.shadowBlur=8*s;c.fillText(String(mn.falta),w/2,h*.2)}
    else if(mn.falta>60){c.font=`800 ${(9*s).toFixed(0)}px Nunito,sans-serif`;c.fillStyle='#fff6fb';c.shadowColor='#b8467a';c.shadowBlur=6*s;const mm=Math.floor(mn.falta/60),ss=mn.falta%60;c.fillText(`Navidad en ${mm}:${String(ss).padStart(2,'0')}`,w/2,h*.2)}
    else{c.font=`600 ${(16*s).toFixed(0)}px 'Dancing Script',cursive`;c.fillStyle='#fff6fb';c.shadowColor='#e0559a';c.shadowBlur=10*s;c.font=`600 ${(14*s).toFixed(0)}px 'Dancing Script',cursive`;c.fillText('¡Feliz Navidad, mi amor! 💗',w/2,h*.2)}
    c.restore()}},
tap(nx,ny){const x=nx*L,y=ny*L;
  if(x>40&&x<160&&y>26&&y<90){this.cohete(x,true);return}
  if(this.kpos&&Math.hypot(x-this.kpos[0],y-this.kpos[1]+8)<12){for(let i=0;i<5;i++)this.hearts.push({x:this.kpos[0]+rnd(-6,6),y:this.kpos[1]-14,a:1,v:rnd(6,12)});return}
  for(let i=0;i<4;i++)this.hearts.push({x:x+rnd(-6,6),y:y+rnd(-4,4),a:1,v:rnd(6,12)})}};

const E=window.ESCENAS;for(const S of [Navidad,Nochebuena]){const i=E.findIndex(s=>s.id===S.id);if(i>=0)E[i]=S;else E.push(S)}
})();
