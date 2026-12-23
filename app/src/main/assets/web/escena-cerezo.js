/* Túnel de cerezos (versión ilustrada).
   Ambiente: pétalos que caen girando, copas y pasto que se mecen, rayos de sol.
   Historia: caminan hacia el túnel; se detienen; Johan le pone una flor en el pelo; ella da una vueltita; siguen hasta perderse al fondo.
   Kitty: persigue mariposas, estornuda con un pétalo en la nariz, se revuelca en pétalos.
   Sorpresas: ráfaga de pétalos, pajarito que canta en una rama, columpio que se mece más fuerte.
   Toques: árbol = se sacude y suelta pétalos, arriba = ráfaga, personajes/Kitty = corazones. */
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
const IMG=new Image();IMG.src='img/cerezo.png';
/* centro del sendero según la altura (perspectiva) y tamaño de los personajes */
const SEND=[[195,95],[165,100],[148,107],[135,101],[126,105]];
const cx=y=>{for(let i=1;i<SEND.length;i++)if(y>=SEND[i][0]){const [y0,x0]=SEND[i-1],[y1,x1]=SEND[i];return x0+(x1-x0)*(y0-y)/(y0-y1)}return 105};
const esc=y=>clamp(.3+(y-126)/69*.8,.28,1.15);
const dibE=(g,s,x,y,k,alpha)=>{if(alpha!=null)g.globalAlpha=alpha;g.drawImage(s,x-s.width*k/2,y-s.height*k,s.width*k,s.height*k);g.globalAlpha=1};

const Cerezo={id:'cerezo',pal:{bg:'#fbe0ea',ac:'#ee86ad'},
init(w,h){[this.b,this.g]=mk(L,L);HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;this.t0=null;
  this.pet=Array.from({length:46},()=>this.petalo(true));this.hearts=[];this.extra=[];this.rafaga=0;this.nextRaf=rnd(50,90);
  this.pajaro=null;this.nextPaj=rnd(60,110);this.columpio=0;this.nextCol=rnd(40,80);this.mar=[{x:50,y:170,p:0},{x:70,y:178,p:2}];this.puff=[];this.ready=false;
  const go=()=>{this.ready=true};if(IMG.complete&&IMG.naturalWidth)go();else IMG.addEventListener('load',go,{once:true})},
petalo(ini){return {x:rnd(-10,210),y:ini?rnd(0,200):rnd(-20,-4),v:rnd(7,14),p:rnd(0,6),r:rnd(0,6),c:Math.random()<.5?'#ffd0de':'#f7a9c4',w:rnd(.6,1.4)}},
draw(c,w,h,t){if(!this.ready){c.fillStyle=this.pal.bg;c.fillRect(0,0,w,h);return}
  const dt=this.lt==null?0:Math.min(.1,Math.max(0,t-this.lt));this.lt=t;this.dt=dt;if(this.t0==null)this.t0=t;const tc=t-this.t0,lp=tc%40;
  const g=this.g,gg=this.gg;gg.clearRect(0,0,L,L);g.imageSmoothingEnabled=false;g.drawImage(IMG,0,0,L,L);
  this.rafaga=Math.max(0,this.rafaga-dt);const viento=1+this.rafaga*.6;
  /* viento en copas y pasto */
  {const M=(...a)=>HD.mecer(g,IMG,t,...a);M(0,200,0,96,.7*viento,.8,0,'plano',.07);M(0,75,150,200,1.1*viento,1.5,0,'base',.08);M(130,200,148,200,1.1*viento,1.4,1.2,'base',.08)}
  /* rayos de sol que respiran */
  for(let i=0;i<4;i++){const a=.08+.05*Math.sin(t*.5+i*1.7);gg.globalAlpha=a;gg.fillStyle='#fff1d2';gg.beginPath();const x0=30+i*16;gg.moveTo(x0,0);gg.lineTo(x0+10,0);gg.lineTo(x0+70,125);gg.lineTo(x0+52,125);gg.fill()}gg.globalAlpha=1;

  /* ---- columpio colgado de la rama izquierda ---- */
  this.nextCol-=dt;if(this.nextCol<=0){this.columpio=8;this.nextCol=rnd(70,120)}this.columpio=Math.max(0,this.columpio-dt);
  {const amp=.12+(this.columpio>0?.32*Math.min(1,this.columpio/2):0),an=Math.sin(t*1.6)*amp,ax1=47,ax2=57,ay=74,len=44,sx=Math.sin(an)*len,sy=Math.cos(an)*len;
    g.strokeStyle='#8d6a52';g.lineWidth=.6;g.beginPath();g.moveTo(ax1,ay);g.lineTo(ax1+sx,ay+sy);g.moveTo(ax2,ay);g.lineTo(ax2+sx,ay+sy);g.stroke();
    g.fillStyle='#9a6a4a';g.fillRect(ax1+sx-1,ay+sy-.6,ax2-ax1+2,1.6);g.fillStyle='#c69a74';g.fillRect(ax1+sx-1,ay+sy-.6,ax2-ax1+2,.5);
    g.fillStyle='#f3a9c4';for(let i=0;i<5;i++)px(g,ax1+(ax2-ax1)*(i/4)+Math.sin(an)*(i*2),ay+2+i*.5,'#f7b8cf')}

  /* ---- pajarito que canta ---- */
  this.nextPaj-=dt;if(this.nextPaj<=0&&!this.pajaro){this.pajaro={k:0};this.nextPaj=rnd(80,130)}
  if(this.pajaro){const b=this.pajaro;b.k+=dt;let x,y;if(b.k<2){const q=b.k/2;x=215-53*q;y=30+28*q-Math.sin(q*Math.PI)*10}else if(b.k<12){x=162;y=58}else{const q=(b.k-12)/2;x=162+60*q;y=58-30*q}
    const vuela=b.k<2||b.k>12,al=vuela?((t*14|0)%2?-1.2:1):0;g.fillStyle='#f28fb0';g.beginPath();g.ellipse(x,y,2,1.4,0,0,7);g.fill();g.fillStyle='#ffd7e4';px(g,x-.5,y+.4,'#ffd7e4');
    g.fillStyle='#e0729a';g.fillRect(x-1,y-1+al,2.4,.8);px(g,x+2,y-.4,'#f2c04a');px(g,x+1.2,y-.8,'#222');
    if(!vuela&&Math.random()<dt*2.2)this.extra.push({x:x+2,y:y-3,nota:true,a:1});if(b.k>14)this.pajaro=null}

  /* ---- Johan y Ale ---- */
  let yy=null,mode='lejos',alpha=1;
  if(lp<10){yy=200-32*ease(lp/10);mode='lejos'}else if(lp<21){yy=168;mode='frente'}else if(lp<36){yy=168-40*ease((lp-21)/15);mode='lejos';alpha=clamp((36-lp)/3,0,1)}
  const flor=lp>=12.6&&lp<38;
  const kAntes=!!(yy!=null&&this.kpos&&this.kpos[1]<yy);
  if(kAntes)this.kitty(g,gg,t,tc);
  if(yy!=null){const k=esc(yy),x=cx(yy),fr=(t*5|0)%4;
    if(mode==='lejos'){dibE(g,P.JOHAN_B[fr],x-5.5*k,yy,k,alpha);dibE(g,P.ALE_B[(fr+2)%4],x+6*k,yy+1*k,k,alpha);g.globalAlpha=alpha;g.fillStyle=SK;g.fillRect(x-.4*k,yy-13*k,1.6*k,1*k);
      if(flor){this.flor(g,gg,x+6*k-1.6*k,yy+k-24.2*k,k)}g.globalAlpha=1;
      if(lp<10&&Math.random()<dt*2)this.pet.push({...this.petalo(),x:x+rnd(-10,10),y:yy-30*k,v:4})}
    else{const gira=lp>=14.2&&lp<16.6,sal=gira?Math.abs(Math.sin((lp-14.2)/2.4*Math.PI*2))*3*k:0;
      const PO=window.PJHD.POSES,ofrece=lp>=10.6&&lp<12.8,jsp=ofrece?PO.J_OFRECE:P.JOHAN[1];dibE(g,jsp,x-7*k,yy,k);
      const fA=gira?[P.ALE_L[1],P.ALE_B[1],P.ALE[1],P.ALE_B[1]][((lp-14.2)*3.4|0)%4]:P.ALE_L[1];dibE(g,fA,x+6*k,yy-sal,k);
      if(ofrece){const [mx,my]=PO.J_OFRECE_MANO,hx=x-7*k-7.5*k+mx*k,hy=yy-27*k+my*k,dest=[x+6*k-.4*k,yy-23.4*k],q=clamp((lp-12)/.6,0,1),
          fx=hx+(dest[0]-hx)*ease(q),fy=hy-1.2*k+(dest[1]-hy+1.2*k)*ease(q)-Math.sin(q*Math.PI)*4*k;this.flor(g,gg,fx,fy,k);
        if(q>0&&q<1&&Math.random()<.5)this.extra.push({x:fx+rnd(-1,1),y:fy,a:.6})}
      if(flor)this.flor(g,gg,x+6*k+(fA===P.ALE_L[1]?.4:fA===P.ALE[1]?-.4:0)*k,yy-sal-23.4*k,k);
      if(lp>14&&lp<20&&Math.random()<dt*3)this.hearts.push({x:x+rnd(-6,8)*k,y:yy-30*k,a:1})}
    this.pos=[x,yy-14*k,k]}else this.pos=null;

  /* ---- Kitty (ciclo 30 s) ---- */
  if(!kAntes)this.kitty(g,gg,t,tc);

  /* ---- pétalos que caen ---- */
  this.nextRaf-=dt;if(this.nextRaf<=0){this.rafaga=5;this.nextRaf=rnd(60,100);for(let i=0;i<40;i++)this.pet.push({...this.petalo(true),x:rnd(-60,40),y:rnd(0,150),v:rnd(8,16)})}
  for(let i=this.pet.length-1;i>=0;i--){const p=this.pet[i];p.y+=p.v*dt*.6;p.x+=(Math.sin(t*.9+p.p)*4+(this.rafaga>0?28:3))*dt;p.r+=dt*2.4;
    if(p.y>205||p.x>215){if(this.pet.length>46)this.pet.splice(i,1);else Object.assign(p,this.petalo());continue}
    g.fillStyle=p.c;const a=Math.abs(Math.sin(p.r));g.fillRect(p.x,p.y,p.w*(.4+a),p.w*.7)}
  for(let i=this.extra.length-1;i>=0;i--){const e=this.extra[i];e.a-=dt*.5;e.y-=dt*5;e.x+=Math.sin(e.y*.4)*.1;if(e.a<=0){this.extra.splice(i,1);continue}if(e.nota){g.globalAlpha=e.a;g.fillStyle='#b04a7c';g.fillRect(e.x,e.y,.6,2.4);g.fillRect(e.x-1,e.y+2,1.6,1);g.globalAlpha=1}else{g.globalAlpha=e.a;px(g,e.x,e.y,'#fffbe0');gg.globalAlpha=e.a*.6;gg.fillStyle='#fff3c8';gg.fillRect(e.x-1,e.y-1,3,3);g.globalAlpha=1;gg.globalAlpha=1}}
  for(let i=this.hearts.length-1;i>=0;i--){const hh=this.hearts[i];hh.y-=dt*(hh.v||7);hh.x+=Math.sin(hh.y*.3)*.12;hh.a-=dt*.4;if(hh.a<=0){this.hearts.splice(i,1);continue}
    g.globalAlpha=Math.min(1,hh.a*1.4);g.drawImage(P.HEART,Math.round(hh.x-3),Math.round(hh.y-3));gg.globalAlpha=hh.a*.5;gg.fillStyle='#ff6f9f';gg.fillRect(hh.x-2,hh.y-2,5,4);g.globalAlpha=1;gg.globalAlpha=1}
  present(c,w,h,this.b,this.gl,.7)},
flor(g,gg,x,y,k){const r=1.1*k;g.fillStyle='#fff0f5';for(let i=0;i<5;i++){const a=i*1.2566-1.57;g.beginPath();g.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.75,0,7);g.fill()}g.fillStyle='#f28fb0';g.beginPath();g.arc(x,y,r*.55,0,7);g.fill();
  gg.globalAlpha=.35;gg.fillStyle='#ffd6e6';gg.fillRect(x-2,y-2,4,4);gg.globalAlpha=1},
kitty(g,gg,t,tc){const dt=this.dt||0,self=this;
  if(!this.guion)this.guion=KittyGuion([
    {k:'accion',p:[43,185],d:12,fn:(g,k,p,t,r)=>{/* persigue una mariposa dando saltitos */
      const mx=55+Math.sin(r*.7)*22,my=160+Math.sin(r*1.3)*6,al=(t*14|0)%2;
      g.fillStyle='#ffb3d1';g.fillRect(mx-1.5,my-(al?1:.4),1.4,al?1.4:.8);g.fillRect(mx+.3,my-(al?1:.4),1.4,al?1.4:.8);px(g,mx,my,'#6b4a5a');gg.globalAlpha=.4;gg.fillStyle='#ffd0e4';gg.fillRect(mx-1,my-1,3,2);gg.globalAlpha=1;
      const kx=55+Math.sin((r-.8)*.7)*22,ky=185,salto=Math.max(0,Math.sin(r*2.6))*6,dir=Math.cos((r-.8)*.7)>=0,sp=(dir?PJ.KITTY:PJ.KITTY_L)[(t*9|0)%4];
      g.drawImage(sp,Math.round(kx-sp.width/2),Math.round(ky-sp.height+1-salto));return [kx,ky]}},
    {k:'caminar',a:[77,185],b:[152,186],d:4},
    {k:'accion',p:[152,186],d:4.4,fn:(g,k,p,t,r)=>{/* le cae un pétalo en la nariz y estornuda */
      const [kx,ky]=p,brinco=r>2.6&&r<3?-2:0,sp=PJ.KITTY_SIT;g.drawImage(sp,Math.round(kx-sp.width/2),Math.round(ky-sp.height+1+brinco));
      if(r<2.6){const q=clamp(r/2.2,0,1),x=kx+8-8*q+Math.sin(r*3)*2*(1-q),y=ky-40+31*q;g.fillStyle='#f7a9c4';g.fillRect(x,y,1.6,1)}
      if(r>=2.6&&!self.estornudo){self.estornudo=true;for(let i=0;i<8;i++)self.puff.push({x:kx,y:ky-10,vx:rnd(-12,12),vy:rnd(-10,-2),a:1})}if(r<2.6)self.estornudo=false;
      if(r>=2.6&&r<4.2){g.globalAlpha=clamp(1-(r-2.6)/1.6,0,1);g.fillStyle='#ffffff';g.font='5px Nunito';g.fillText('¡achís!',kx-6,ky-24);g.globalAlpha=1}return p}},
    {k:'caminar',a:[152,186],b:[62,190],d:4.5},{k:'echar',p:[62,190],d:1,izq:true},
    {k:'accion',p:[62,190],d:8,fn:(g,k,p,t,r)=>{/* se revuelca en los pétalos */
      const [kx,ky]=p,giro=(r*2|0)%2;g.fillStyle='#f7b8cf';for(let i=0;i<14;i++)g.fillRect(kx-12+(i*7)%24,ky-1+(i*3)%3,1.6,1);
      g.save();g.translate(kx,ky);if(giro)g.scale(-1,1);const sp=PJ.KITTY_SLEEP;g.drawImage(sp,-sp.width/2,-sp.height+1);g.restore();
      if(Math.random()<dt*4)self.puff.push({x:kx+rnd(-8,8),y:ky-3,vx:rnd(-6,6),vy:rnd(-12,-5),a:1,p:true});return p}},
    {k:'estirar',p:[62,190],d:1.8,izq:true},{k:'caminar',a:[62,190],b:[43,185],d:1.6}]);
  this.kpos=this.guion.draw(g,t,tc);
  for(let i=this.puff.length-1;i>=0;i--){const f=this.puff[i];f.vy+=dt*20;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a-=dt*1.3;if(f.a<=0){this.puff.splice(i,1);continue}g.globalAlpha=f.a;g.fillStyle=f.p?'#f7a9c4':'#ffffff';g.fillRect(f.x,f.y,1.2,1);g.globalAlpha=1}},
tap(nx,ny){const x=nx*L,y=ny*L;
  const cerca=(p,r)=>p&&Math.hypot(x-p[0],y-p[1])<r;
  if(cerca(this.kpos,12)||(this.pos&&cerca(this.pos,14*this.pos[2]+4))){const p=cerca(this.kpos,12)?this.kpos:this.pos;for(let i=0;i<5;i++)this.hearts.push({x:p[0]+rnd(-6,6),y:p[1]-6,a:1,v:rnd(6,12)});return}
  if(y<45){this.rafaga=4;for(let i=0;i<30;i++)this.pet.push({...this.petalo(true),x:rnd(-40,60),y:rnd(0,120),v:rnd(8,14)});return}
  for(let i=0;i<14;i++)this.pet.push({...this.petalo(),x:x+rnd(-10,10),y:y+rnd(-8,4),v:rnd(5,12)})}};

const E=window.ESCENAS,i=E.findIndex(s=>s.id==='cerezo');if(i>=0)E[i]=Cerezo;else E.push(Cerezo);
})();
