/* Playa de noche con luna llena (versión ilustrada).
   Ambiente: olas que llegan y se van dejando la arena mojada, reflejo de la luna que tiembla, palmeras y nubes con viento, estrellas.
   Historia: caminan de la mano dejando huellas; Johan escribe "J ♥ A" en la arena; una ola lo borra; se ríen; siguen caminando.
   Kitty: persigue un cangrejito, huye de una ola, se sienta a mirar la luna.
   Sorpresas: estrella fugaz, tortuguita que va al mar, botella con un mensaje de Johan (al tocarla).
   Toques: mar = ola grande, arena = conchita que brilla, cielo = estrella fugaz, botella = mensaje. */
(function(){
const L=200;
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
const px=(g,x,y,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,1,1)};
function present(c,w,h,buf,glow,amt){c.imageSmoothingEnabled=false;c.drawImage(buf,0,0,w,h);if(!glow)return;c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;
  c.globalAlpha=amt;c.filter=`blur(${(w/120).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.globalAlpha=amt*.55;c.filter=`blur(${(w/35).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.restore()}
const P=window.PJ,SK='#efbc98';
const IMG=new Image();IMG.src='img/playa.png';
const FRASES=['Amor mío, ya tienes mi corazón y mi alma en tus manos.','Mi reina de invierno, mi amada en verano.',
  'Entre ser poeta y escribir poesía, agradezco al destino por hacerte mía.','Tu mirada, mi perdición, y tus abrazos, mi refugio.',
  'Solo pido un beso, un beso que dure un infinito.','Entre la estrella y la rosa, nadie como tú, mi princesa hermosa.'];
/* línea de la orilla (donde termina el agua en calma) */
const ORI=[[0,170],[60,158],[110,142],[150,126],[200,118]];
const S=x=>{for(let i=1;i<ORI.length;i++)if(x<=ORI[i][0]){const [x0,y0]=ORI[i-1],[x1,y1]=ORI[i];return y0+(y1-y0)*(x-x0)/(x1-x0)}return 118};
/* camino por la arena húmeda, paralelo a la orilla */
const camY=x=>182-.244*(x+10);
/* letras de 3x5 para escribir en la arena */
const LET={J:['..#','..#','..#','#.#','.#.'],A:['.#.','#.#','###','#.#','#.#'],C:['.#.#.','#####','#####','.###.','..#..']};

const Playa={id:'playa',pal:{bg:'#d8daf0',ac:'#8a92d8'},
init(w,h){[this.b,this.g]=mk(L,L);HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;this.t0=null;
  this.huellas=[];this.hearts=[];this.brillos=[];this.ultHuella=0;this.olaX=0;this.extra=0;this.sh=null;this.nextSh=rnd(45,90);
  this.tortuga=null;this.nextTort=rnd(70,130);this.botella=null;this.nextBot=rnd(25,55);this.msg=null;this.fi=Math.random()*FRASES.length|0;
  this.cang={x:140,y:176,dir:-1,hoyo:0};this.ready=false;
  const go=()=>{this.ready=true};if(IMG.complete&&IMG.naturalWidth)go();else IMG.addEventListener('load',go,{once:true})},
/* cuánto sube la ola sobre la arena en este momento (0 = orilla) */
ola(t,lp){let a=(Math.sin(t*1.05)*.5+.5)*4.5;if(lp>=16.4&&lp<19.6)a=Math.max(a,Math.sin((lp-16.4)/3.2*Math.PI)*13);return a+this.extra},
draw(c,w,h,t){if(!this.ready){c.fillStyle=this.pal.bg;c.fillRect(0,0,w,h);return}
  const dt=this.lt==null?0:Math.min(.1,Math.max(0,t-this.lt));this.lt=t;if(this.t0==null)this.t0=t;const tc=t-this.t0,lp=tc%40;
  const g=this.g,gg=this.gg;gg.clearRect(0,0,L,L);g.imageSmoothingEnabled=false;g.drawImage(IMG,0,0,L,L);
  this.extra=Math.max(0,this.extra-dt*3);
  /* viento y mar: palmeras, matas, nubes; el mar y el reflejo de la luna tiemblan */
  {const M=(...a)=>HD.mecer(g,IMG,t,...a);M(110,200,12,118,1.3,1.1,0,'base',.03);M(150,200,138,182,.9,1.4,1,'base',.08);M(0,108,50,96,1.2,.2,0,'plano',.02);M(0,150,101,138,.7,1.6,0,'plano',.45)}
  /* estrellas que titilan */
  for(let i=0;i<22;i++){const x=(i*53)%200,y=(i*29)%48+2;if(x>45&&x<95&&y>18)continue;const a=.3+.7*Math.max(0,Math.sin(t*1.3+i*2.1));g.globalAlpha=a*.8;px(g,x,y,'#fffbe8');g.globalAlpha=1;if(a>.9){gg.globalAlpha=.5;gg.fillStyle='#fff6d8';gg.fillRect(x-1,y-1,3,3);gg.globalAlpha=1}}
  gg.globalAlpha=.16+.04*Math.sin(t*.7);gg.fillStyle='#fff8e4';gg.beginPath();gg.arc(69,40,20,0,7);gg.fill();gg.globalAlpha=1;

  /* ---- olas: arena mojada, espuma y línea brillante ---- */
  const A=this.ola(t,lp);
  for(let x=0;x<160;x++){const s=S(x),e=s+A*(1+Math.sin(x*.13+t*.6)*.15);
    g.globalAlpha=.32;g.fillStyle='#9aa6c4';g.fillRect(x,s,1,Math.max(0,e-s+2.5));
    g.globalAlpha=.85;g.fillStyle='#f4f6ff';g.fillRect(x,e,1,1);g.globalAlpha=.45;g.fillRect(x,e-1-(x%3===0?1:0),1,1);
    if((x+(t*20|0))%9===0){g.globalAlpha=.7;px(g,x,e-2,'#ffffff');gg.globalAlpha=.25;gg.fillStyle='#e8f0ff';gg.fillRect(x,e-1,1,2)}}
  g.globalAlpha=1;gg.globalAlpha=1;
  const cubre=(x,y)=>y<S(x)+A+.5;

  /* ---- huellas ---- */
  for(let i=this.huellas.length-1;i>=0;i--){const f=this.huellas[i];f.a-=dt*.06;if(cubre(f.x,f.y))f.a-=dt*1.5;if(f.a<=0){this.huellas.splice(i,1);continue}g.globalAlpha=f.a*.55;g.fillStyle='#a38d74';g.fillRect(f.x,f.y,1.2,.8);g.globalAlpha=1}

  /* ---- "J ♥ A" escrito en la arena ---- */
  const wx=92,wy=156;
  if(lp>=9.5&&lp<19.6){const n=clamp((lp-10)/4.5,0,1)*34;let i=0;
    if(!this.borrado||lp<16){this.borrado=false}
    const dibLetra=(m,ox)=>{for(let r=0;r<m.length;r++)for(let q=0;q<m[r].length;q++){if(m[r][q]!=='#')continue;if(i++>n)continue;const x=wx+ox+q,y=wy+r;if(cubre(x,y))this.borrado=true;
      if(!this.borrado){g.globalAlpha=.9;g.fillStyle=m===LET.C?'#d0608a':'#7a5c44';g.fillRect(x,y,1,1);g.globalAlpha=.35;g.fillStyle='#fff3e6';g.fillRect(x,y+1,1,.5);g.globalAlpha=1}}};
    dibLetra(LET.J,0);dibLetra(LET.C,5);dibLetra(LET.A,12)}

  /* ---- Johan y Ale ---- */
  let jx=null,quietos=false,escribe=false;
  if(lp<9){jx=-14+92*ease(lp/9)}else if(lp<23){jx=78;quietos=true;escribe=lp>=9.5&&lp<15}else if(lp<33){jx=78+92*ease((lp-23)/10)}
  if(jx!=null){const y=camY(jx),fr=quietos?1:(t*6|0)%4;
    g.drawImage(P.ALE[(fr+2)%4],Math.round(jx-12),Math.round(camY(jx-12)-26));
    g.drawImage(P.JOHAN[fr],Math.round(jx),Math.round(y-26));
    if(!escribe){px(g,jx-1,y-13,SK);px(g,jx,y-13,SK)}
    if(!quietos&&tc-this.ultHuella>.35){this.ultHuella=tc;this.huellas.push({x:jx+5+((tc*3|0)%2)*2,y:y+.5,a:1},{x:jx-7+((tc*3|0)%2)*2,y:camY(jx-12)+.5,a:1})}
    if(escribe){const k=(Math.sin(t*7)+1)/2,ex=wx+2+((lp-9.5)/5.5)*14+k*1.5,ey=wy+3;
      g.lineCap='round';g.strokeStyle='#8a5e3c';g.lineWidth=.8;g.beginPath();g.moveTo(jx+11,y-12);g.lineTo(ex,ey);g.stroke();px(g,jx+11,y-12,SK)}
    if(lp>=19.4&&lp<23&&Math.random()<dt*3)this.hearts.push({x:rnd(jx-8,jx+10),y:y-30,a:1})}

  /* ---- Kitty (ciclo de 30 s) ---- */
  this.kitty(g,gg,t,tc,cubre);

  /* ---- sorpresas ---- */
  this.nextSh-=dt;if(this.nextSh<=0&&!this.sh){this.sh={x:rnd(110,190),y:rnd(6,30),k:0};this.nextSh=rnd(55,100)}
  if(this.sh){const s=this.sh;s.k+=dt*1.4;const x=s.x-s.k*70,y=s.y+s.k*24;for(let i=0;i<14;i++){g.globalAlpha=(1-i/14)*clamp(1.2-s.k,0,1);px(g,x+i*1.5,y-i*.5,'#fffaf0')}g.globalAlpha=1;
    gg.globalAlpha=clamp(1.2-s.k,0,1);gg.fillStyle='#fff6e0';gg.fillRect(x-1,y-1,3,3);gg.globalAlpha=1;if(s.k>1.3)this.sh=null}
  this.nextTort-=dt;if(this.nextTort<=0&&!this.tortuga){this.tortuga={k:0};this.nextTort=rnd(110,170)}
  if(this.tortuga){const tt=this.tortuga;tt.k+=dt/22;const x=160-58*tt.k,y=190-48*tt.k,pa=(t*5|0)%2;
    if(!cubre(x,y)||tt.k<.9){g.fillStyle='#5d7a56';g.beginPath();g.ellipse(x,y,2.4,1.5,-.3,0,7);g.fill();g.fillStyle='#86a070';px(g,x-.5,y-.8,'#86a070');
      g.fillStyle='#6e8f62';g.fillRect(x-3.6,y-1.4,1.3,1);g.fillRect(x-2+pa,y+1,1,.8);g.fillRect(x+1-pa,y+1,1,.8);px(g,x-4,y-1.6,'#2a2a2a')}
    if(tt.k>=1)this.tortuga=null}
  this.nextBot-=dt;if(this.nextBot<=0&&!this.botella){this.botella={k:0,life:30};this.nextBot=rnd(60,100)}
  if(this.botella){const b=this.botella;b.k=Math.min(1,b.k+dt/8);b.life-=dt;const x=34+22*b.k,y=128+(S(56)+2-128)*b.k+Math.sin(t*2)*(1-b.k)*1.2;b.x=x;b.y=y;
    g.save();g.translate(x,y);g.rotate(-.5+Math.sin(t*1.6)*.15*(1-b.k));g.fillStyle='#9fd6c4';g.globalAlpha=.85;g.fillRect(-3,-1.2,6,2.4);g.fillRect(3,-.6,1.6,1.2);g.fillStyle='#c79a62';g.fillRect(4.4,-.6,.8,1.2);
    g.fillStyle='#f5ead2';g.globalAlpha=1;g.fillRect(-2,-.6,3,1.2);g.restore();
    const pul=.5+.5*Math.sin(t*3);gg.globalAlpha=.25+.3*pul;gg.fillStyle='#ffe9b8';gg.fillRect(x-4,y-2,8,4);gg.globalAlpha=1;
    if(b.life<=0)this.botella=null}

  /* ---- conchitas que brillan, corazones ---- */
  for(let i=this.brillos.length-1;i>=0;i--){const s=this.brillos[i];s.a-=dt*.5;if(s.a<=0){this.brillos.splice(i,1);continue}
    g.fillStyle='#f6dfe8';g.beginPath();g.ellipse(s.x,s.y,1.6,1.1,0,0,7);g.fill();g.fillStyle='#e7b3c6';px(g,s.x,s.y,'#e7b3c6');
    gg.globalAlpha=s.a;gg.fillStyle='#ffd9ea';gg.fillRect(s.x-2,s.y-2,5,4);gg.globalAlpha=1;const r=(1-s.a)*6;g.globalAlpha=s.a;for(let j=0;j<4;j++){const an=j*1.57+t;px(g,s.x+Math.cos(an)*r,s.y+Math.sin(an)*r*.6,'#fff')}g.globalAlpha=1}
  for(let i=this.hearts.length-1;i>=0;i--){const hh=this.hearts[i];hh.y-=dt*(hh.v||7);hh.x+=Math.sin(hh.y*.3)*.12;hh.a-=dt*.4;if(hh.a<=0){this.hearts.splice(i,1);continue}
    g.globalAlpha=Math.min(1,hh.a*1.4);g.drawImage(P.HEART,Math.round(hh.x-3),Math.round(hh.y-3));gg.globalAlpha=hh.a*.5;gg.fillStyle='#ff6f9f';gg.fillRect(hh.x-2,hh.y-2,5,4);g.globalAlpha=1;gg.globalAlpha=1}
  present(c,w,h,this.b,this.gl,.9);

  /* ---- mensaje de la botella ---- */
  if(this.msg){const m=this.msg;m.a+=dt;const k=clamp(m.a/.6,0,1)*clamp((7-m.a)/.8,0,1);if(m.a>7)this.msg=null;else{
    c.save();c.globalAlpha=k;const fs=w*.058;c.font=`600 ${fs.toFixed(0)}px 'Dancing Script',cursive`;
    const palabras=m.txt.split(' '),lin=[];let cur='';for(const p of palabras){const prueba=cur?cur+' '+p:p;if(c.measureText(prueba).width>w*.74&&cur){lin.push(cur);cur=p}else cur=prueba}lin.push(cur);
    const bh=lin.length*fs*1.25+fs*1.1,bw=w*.82,bx=(w-bw)/2,by=h*.17;
    c.fillStyle='rgba(255,246,232,.93)';c.shadowColor='rgba(60,40,70,.25)';c.shadowBlur=w*.03;c.beginPath();c.roundRect(bx,by,bw,bh,w*.04);c.fill();c.shadowBlur=0;
    c.fillStyle='#8a3d64';c.textAlign='center';lin.forEach((l,i)=>c.fillText(l,w/2,by+fs*1.15+i*fs*1.25));
    c.font=`700 ${(w*.03).toFixed(0)}px Nunito,sans-serif`;c.fillStyle='#b77a98';c.fillText('— Johan ♥',w/2,by+bh-fs*.25);c.restore()}}},

kitty(g,gg,t,tc,cubre){const kp=tc%30,cg=this.cang;
  /* 0-12: persigue al cangrejito; 12-18: va a la orilla y huye de la ola; 18-30: mira la luna */
  if(kp<12){const k=kp/12;cg.x=172-44*k+Math.sin(t*8)*.6;cg.y=192-4*k;
    const hide=kp>10.6;if(!hide){g.fillStyle='#e26a5a';g.fillRect(cg.x-1.6,cg.y-1,3.2,1.6);px(g,cg.x-2.4,cg.y-1.6,'#e26a5a');px(g,cg.x+2,cg.y-1.6,'#e26a5a');px(g,cg.x-.6,cg.y-1.8,'#222');px(g,cg.x+.6,cg.y-1.8,'#222');
      for(let j=0;j<3;j++){px(g,cg.x-2+j*2,cg.y+.8+((t*10|0)%2),'#c75446')}}else{g.fillStyle='#8f7a62';g.beginPath();g.ellipse(129,188,2,.8,0,0,7);g.fill()}
    const kx=cg.x+16-(hide?Math.min(4,(kp-10.6)*6):0),ky=cg.y+2,sp=hide?P.KITTY_SIT:P.KITTY_L[(t*9|0)%4];
    g.drawImage(sp,Math.round(kx-sp.width/2),Math.round(ky-sp.height+1));this.kpos=[kx,ky-8];return}
  if(kp<18){const s=kp-12,x0=46,x1=18,k=s<2.5?s/2.5:s<3.6?1:1-clamp((s-3.6)/1.6,0,1);const kx=x0+(x1-x0)*k,ky=camY(kx)-4;
    if(s>2.6&&s<4)this.extra=Math.max(this.extra,5);
    const huye=s>=3.6&&s<5.2,sp=s<2.5?P.KITTY_L[(t*8|0)%4]:huye?P.KITTY[(t*14|0)%4]:P.KITTY_SIT;
    g.drawImage(sp,Math.round(kx-sp.width/2),Math.round(ky-sp.height+1-(huye?Math.abs(Math.sin(t*14))*2:0)));this.kpos=[kx,ky-8];return}
  const kx=132,ky=193;g.drawImage(P.KITTY_BACK,Math.round(kx-P.KITTY_BACK.width/2),Math.round(ky-P.KITTY_BACK.height+1));this.kpos=[kx,ky-8]},

tap(nx,ny){const x=nx*L,y=ny*L,b=this.botella;
  if(b&&Math.hypot(x-b.x,y-b.y)<10){this.msg={txt:FRASES[this.fi],a:0};this.fi=(this.fi+1)%FRASES.length;for(let i=0;i<5;i++)this.hearts.push({x:b.x+rnd(-5,5),y:b.y-4,a:1,v:rnd(6,12)});return}
  if(this.kpos&&Math.hypot(x-this.kpos[0],y-this.kpos[1])<12){for(let i=0;i<4;i++)this.hearts.push({x:this.kpos[0]+rnd(-5,5),y:this.kpos[1]-6,a:1,v:rnd(6,12)});return}
  if(y<100){this.sh={x:x+35,y:Math.max(6,y-10),k:0};return}
  if(y<S(x)+2){this.extra=8;return}
  this.brillos.push({x,y,a:1})}};

const E=window.ESCENAS,i=E.findIndex(s=>s.id==='playa');if(i>=0)E[i]=Playa;else E.push(Playa);
})();
