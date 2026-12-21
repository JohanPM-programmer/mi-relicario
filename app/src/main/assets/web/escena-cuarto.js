/* Cuarto con lluvia (versión ilustrada).
   Ambiente: lluvia en el vidrio, lucecitas que titilan, lámpara.
   Historia: entran, se sientan en la ventana y comparten audífonos; ella se apoya
   en su hombro y él dibuja un corazón en el vidrio empañado.
   Kitty: duerme en la alfombra, se esconde entre los peluches, mira la lluvia.
   Sorpresas: relámpago lejano; a veces la lluvia para y asoma la luna.
   Toques: ventana = más gotas, lámpara = apagar/prender, Kitty = corazones. */
(function(){
const L=200;
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
const px=(g,x,y,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,1,1)};
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const inE=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
function spr(w,h,fn,ol){const W2=w+2,H2=h+2,[c,g]=mk(W2,H2),id=g.createImageData(W2,H2),d=id.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const col=fn(x+.5,y+.5);if(col){const v=hx(col),k=((y+1)*W2+x+1)*4;d[k]=v[0];d[k+1]=v[1];d[k+2]=v[2];d[k+3]=255}}
  if(ol){const o=hx(ol),a=i=>d[i*4+3]===255,add=[];for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const i=y*W2+x;if(a(i))continue;if((x>0&&a(i-1))||(x<W2-1&&a(i+1))||(y>0&&a(i-W2))||(y<H2-1&&a(i+W2)))add.push(i)}
    for(const i of add){d[i*4]=o[0];d[i*4+1]=o[1];d[i*4+2]=o[2];d[i*4+3]=254}}
  g.putImageData(id,0,0);return c}
function present(c,w,h,buf,glow,amt){c.imageSmoothingEnabled=false;c.drawImage(buf,0,0,w,h);if(!glow)return;c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;
  c.globalAlpha=amt;c.filter=`blur(${(w/120).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.globalAlpha=amt*.55;c.filter=`blur(${(w/35).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.restore()}

const P=window.PJ;
const SK='#e4ad86',HR='#2a1a20',HR2='#46303a',OL='#24161d';

/* Sentados de espaldas, cada uno por separado (para variar la pose de "abrazados") */
function sentado(her,lean,brazo){return spr(13,19,(x,y)=>{const X=x|0,Y=y|0,hxc=6.5-(her?lean*1.6:0),hyc=5.4+(her?lean*.9:0);
  if(her&&inE(x,y,hxc,1.2,1.8,1.1))return '#ff7fae';
  if(inE(x,y,hxc,hyc,4.6,4.8))return (Y===2&&X>4&&X<8)?HR2:HR;
  if(her&&inE(x,y,hxc+.2,11.4,4,5.2)&&y<15.5)return (X===6&&Y>10)?HR2:HR;
  if(Y===6&&(X===Math.round(hxc-5)||X===Math.round(hxc+4.6)))return SK;
  const top=her?'#ffb3cf':'#e2384e',top2=her?'#f08cb4':'#b5283c';
  if(!her&&brazo&&x>=9.6&&x<11.2&&y>=4&&y<12)return y<5.4?SK:top2;
  if(y>=10.5&&y<18){const hw=her?2.9+(y-10.5)*.33:3.4;if(Math.abs(x-6.5)<=hw)return (Y>=17||Math.abs(x-6.5)>hw-1)?top2:top}
  if(y>=18&&y<19&&Math.abs(x-6.5)<4)return her?'#f08cb4':'#3e4068';
  return 0},OL)}
const J_SIT=sentado(false,0,false),A_SIT=sentado(true,0),A_LEAN=sentado(true,1);
if(window.PJHD){HD.pegar(J_SIT,PJHD.sentado(false,0));HD.pegar(A_SIT,PJHD.sentado(true,0));HD.pegar(A_LEAN,PJHD.sentado(true,1))}

const IMG=new Image();IMG.src='img/cuarto.png';

/* Ruta de Kitty: alfombra -> cama (entre peluches) -> ventana -> alfombra */
const KRUG=[56,171],KBED=[150,157],KSEAT=[112,121],KFLOOR_B=[132,172],KFLOOR_S=[113,152];
const KPLAN=[
  {k:'dormir',p:KRUG,d:13},{k:'sentar',p:KRUG,d:1.6},{k:'caminar',a:KRUG,b:KFLOOR_B,d:3.2},{k:'saltar',a:KFLOOR_B,b:KBED,d:.6},
  {k:'dormir',p:KBED,d:13},{k:'saltar',a:KBED,b:KFLOOR_B,d:.6},{k:'caminar',a:KFLOOR_B,b:KFLOOR_S,d:1.8},{k:'saltar',a:KFLOOR_S,b:KSEAT,d:.6},
  {k:'mirar',p:KSEAT,d:11},{k:'saltar',a:KSEAT,b:KFLOOR_S,d:.6},{k:'caminar',a:KFLOOR_S,b:KRUG,d:3.6},{k:'sentar',p:KRUG,d:1.2}];
const KTOT=KPLAN.reduce((s,f)=>s+f.d,0);

const Cuarto={id:'cuarto',pal:{bg:'#efdbe6',ac:'#c9799f'},
init(w,h){[this.b,this.g]=mk(L,L);if(window.HD)HD.lienzo(this);[this.gl,this.gg]=mk(L,L);this.lt=null;this.t0=null;this.hearts=[];this.notes=[];this.burst=[];
  this.drops=Array.from({length:34},()=>this.gota());this.rain=Array.from({length:40},()=>({x:rnd(50,152),y:rnd(33,102),v:rnd(70,110)}));
  this.flash=0;this.nextFlash=rnd(40,80);this.calma=0;this.nextCalma=rnd(70,120);this.lampOn=true;this.lampK=1;this.kHop=0;
  const go=()=>{this.ready=true;this.mask=this.luces()};if(IMG.complete&&IMG.naturalWidth)go();else IMG.addEventListener('load',go,{once:true})},
gota(top){return {x:rnd(51,151),y:top?rnd(33,45):rnd(33,102),v:0,go:Math.random()<.5?rnd(.2,2):0,len:rnd(1,3)|0,r:Math.random()}},
luces(){/* las lucecitas y la lámpara: píxeles muy claros y cálidos de la imagen */
  const [c,g]=mk(L,L);g.drawImage(IMG,0,0,L,L);const id=g.getImageData(0,0,L,L),d=id.data;
  for(let i=0;i<d.length;i+=4){const r=d[i],gr=d[i+1],b=d[i+2],l=r*.3+gr*.55+b*.15,y=(i/4/L)|0;if(l>228&&r>=b&&y<125)d[i+3]=Math.min(255,(l-228)*12);else d[i+3]=0}
  g.putImageData(id,0,0);return c},
draw(c,w,h,t){if(!this.ready){c.fillStyle=this.pal.bg;c.fillRect(0,0,w,h);return}
  const dt=this.lt==null?0:Math.min(.1,Math.max(0,t-this.lt));this.lt=t;if(this.t0==null)this.t0=t;const tc=t-this.t0;
  const g=this.g,gg=this.gg;gg.clearRect(0,0,L,L);g.imageSmoothingEnabled=false;g.drawImage(IMG,0,0,L,L);
  {const M=(...a)=>HD.mecer(g,IMG,t,...a);M(8,36,12,62,1.2,1.1,0,'colgado',.03);M(36,50,52,78,1,1.2,1.4,'colgado',.03);M(164,194,14,72,1.2,1,2.6,'colgado',.03)}

  /* ---- sorpresas: relámpago y calma con luna ---- */
  this.nextFlash-=dt;if(this.nextFlash<=0){this.flash=1;this.nextFlash=rnd(55,110)}
  this.nextCalma-=dt;if(this.nextCalma<=0){this.calma=18;this.nextCalma=rnd(110,180)}
  if(this.calma>0)this.calma-=dt;const lluvia=this.calma>0?clamp(1-Math.min(this.calma,18-this.calma)/3,0,1)*.15+.05:1;
  if(this.calma>0){const k=clamp(Math.min(this.calma,18-this.calma)/3,0,1);g.save();g.globalAlpha=.55*k;g.fillStyle='#fff6e0';g.beginPath();g.arc(138,44,5,0,7);g.fill();g.restore();
    gg.globalAlpha=.8*k;gg.fillStyle='#fff2d8';gg.beginPath();gg.arc(138,44,7,0,7);gg.fill();gg.globalAlpha=1}

  /* ---- lluvia afuera (rayitas) y gotas que bajan por el vidrio ---- */
  g.save();g.beginPath();g.rect(51,34,101,68);g.clip();
  g.globalAlpha=.22*lluvia;g.strokeStyle='#d6e2f5';g.lineWidth=.6;g.beginPath();
  for(const r of this.rain){r.y+=r.v*dt;r.x-=r.v*dt*.12;if(r.y>102){r.y=33;r.x=rnd(50,160)}g.moveTo(r.x,r.y);g.lineTo(r.x+.8,r.y-4)}g.stroke();g.globalAlpha=1;
  for(const d of this.drops){
    if(d.go>0){d.go-=dt;d.v=Math.min(d.v+dt*60,26)}else{d.v=Math.max(0,d.v-dt*80);if(Math.random()<dt*.35)d.go=rnd(.3,1.6)}
    d.y+=d.v*dt;if(d.y>102){Object.assign(d,this.gota(true));if(Math.random()>lluvia)d.y=-99}
    if(d.y<33)continue;g.globalAlpha=.55;px(g,d.x,d.y,'#d4e2fa');g.globalAlpha=.22;for(let k=1;k<=d.len+(d.v>5?4:1);k++)px(g,d.x,d.y-k,'#b6c8ea');g.globalAlpha=.5;px(g,d.x+1,d.y,'#6f82aa');g.globalAlpha=1}
  for(let i=this.burst.length-1;i>=0;i--){const b=this.burst[i];b.y+=b.v*dt;b.v+=dt*30;if(b.y>102){this.burst.splice(i,1);continue}g.globalAlpha=.8;px(g,b.x,b.y,'#f2f6ff');g.globalAlpha=.3;px(g,b.x,b.y-1,'#c9d8f2');g.globalAlpha=1}
  if(this.flash>0){g.globalAlpha=this.flash*.75;g.fillStyle='#f4f2ff';g.fillRect(51,34,101,68);g.globalAlpha=1}
  g.restore();

  /* ---- vidrio empañado y corazón ---- */
  const sentados=tc>=8.6,lp=sentados?(tc-8.6)%30:0,vuelta=sentados?Math.floor((tc-8.6)/30):0;
  const HP=[[71,96],[62,97],[78,95]][vuelta%3];
  if(sentados&&lp>=13){const k=clamp((lp-13)/1.5,0,1)*clamp((30-lp)/2.5,0,1);
    const grd=g.createRadialGradient(HP[0],HP[1],1,HP[0],HP[1],11);grd.addColorStop(0,`rgba(240,236,250,${.42*k})`);grd.addColorStop(1,'rgba(240,236,250,0)');g.fillStyle=grd;g.fillRect(HP[0]-12,HP[1]-12,24,24);
    const pr=clamp((lp-14.5)/3.5,0,1),n=Math.floor(pr*60);
    for(let i=0;i<n;i++){const a=i/60*6.283,x=HP[0]+16*Math.pow(Math.sin(a),3)*.33,y=HP[1]-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.33;
      g.globalAlpha=k;px(g,x,y,'#fff4f8');gg.globalAlpha=k*.6;gg.fillStyle='#ff9cc4';gg.fillRect(x|0,y|0,1,1)}g.globalAlpha=1;gg.globalAlpha=1}

  /* ---- lucecitas y lámpara ---- */
  this.lampK+=((this.lampOn?1:0)-this.lampK)*Math.min(1,dt*5);
  if(this.mask){gg.globalAlpha=.45+.25*Math.sin(t*1.7);gg.drawImage(this.mask,0,0);gg.globalAlpha=1;
    for(let i=0;i<5;i++){const x=[38,62,102,140,166][i],y=[30,24,22,24,40][i];gg.globalAlpha=.25+.25*Math.sin(t*2.3+i*1.9);gg.fillStyle='#ffe2a8';gg.fillRect(x-2,y-2,4,4)}gg.globalAlpha=1}
  if(this.lampK>.02){gg.globalAlpha=.32*this.lampK*(.92+.08*Math.sin(t*3));gg.fillStyle='#ffd7a0';gg.beginPath();gg.arc(180,104,9,0,7);gg.fill();gg.globalAlpha=1;
    for(let i=0;i<6;i++){const a=t*.15+i*1.3,x=176+Math.sin(a*1.7+i)*12,y=108+Math.cos(a+i*2)*10;g.globalAlpha=.35*this.lampK;px(g,x,y,'#fff1d6');g.globalAlpha=1}}

  /* ---- Johan y Ale ---- */
  if(!sentados){
    if(tc<5.4){const x=-28+(58+28)*(tc/5.4),fr=(t*6|0)%4;g.drawImage(P.JOHAN[fr],Math.round(x),172-27);g.drawImage(P.ALE[(fr+2)%4],Math.round(x+11),172-27);px(g,x+10,160,SK);px(g,x+11,160,SK)}
    else{const k=(tc-5.4)/3.2,y=172-(172-124)*k,fr=(t*5|0)%4;g.drawImage(P.JOHAN_B[fr],63,Math.round(y-25));g.drawImage(P.ALE_B[(fr+2)%4],76,Math.round(y-25))}
  }else{
    const lean=(lp>5&&lp<13)||(lp>21&&lp<28.5),dib=lp>=13.6&&lp<18.4;
    g.drawImage(J_SIT,64,102);g.drawImage(lean?A_LEAN:A_SIT,76,102);
    if(dib){/* brazo de Johan levantado, de tamaño real: hombro -> codo -> mano en el corazón */
      const k=(Math.sin(t*8)+1)/2,hx=HP[0]+1.5+Math.cos(t*6)*1.4,hy=HP[1]+3+k*1.2,sx=67.5,sy=111,ex=(sx+hx)/2-2.2,ey=(sy+hy)/2+1;
      g.lineCap='round';g.strokeStyle='#b5283c';g.lineWidth=1.7;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke();
      g.strokeStyle='#e2384e';g.lineWidth=1.4;g.beginPath();g.moveTo(ex,ey);g.lineTo(hx,hy+1.4);g.stroke();
      g.fillStyle='#efbc98';g.beginPath();g.arc(hx,hy,.95,0,7);g.fill()}
    /* audífonos compartidos: cable blanco de oreja a oreja */
    const ax=lean?77.6:79.6,ay=lean?110:109;g.strokeStyle="#f6f2f6";g.lineWidth=.7;g.beginPath();g.moveTo(76.4,109);g.quadraticCurveTo(78,118,ax,ay);g.stroke();
    if(Math.random()<dt*.8)this.notes.push({x:rnd(74,82),y:104,a:1,s:Math.random()<.5?'♪':'♫'});
    if(lean&&Math.random()<dt*.5)this.hearts.push({x:rnd(72,82),y:100,a:1})}

  /* ---- Kitty ---- */
  this.kitty(g,gg,t,tc);

  /* ---- notas y corazones ---- */
  for(let i=this.notes.length-1;i>=0;i--){const n=this.notes[i];n.y-=dt*6;n.x+=Math.sin(n.y*.4)*.08;n.a-=dt*.32;if(n.a<=0){this.notes.splice(i,1);continue}n.k=true}
  for(let i=this.hearts.length-1;i>=0;i--){const hh=this.hearts[i];hh.y-=dt*(hh.v||7);hh.x+=Math.sin(hh.y*.3)*.12;hh.a-=dt*.4;if(hh.a<=0){this.hearts.splice(i,1);continue}
    g.globalAlpha=Math.min(1,hh.a*1.4);g.drawImage(P.HEART,Math.round(hh.x-3),Math.round(hh.y-3));gg.globalAlpha=hh.a*.5;gg.fillStyle='#ff6f9f';gg.fillRect(hh.x-2,hh.y-2,5,4);g.globalAlpha=1;gg.globalAlpha=1}

  /* ---- relámpago y lámpara apagada iluminan/oscurecen todo el cuarto ---- */
  if(this.flash>0){g.globalAlpha=this.flash*.18;g.fillStyle='#eef0ff';g.fillRect(0,0,L,L);g.globalAlpha=1;this.flash-=dt*(this.flash>.6?2.5:1.4)}
  if(this.lampK<.98){const k=1-this.lampK;g.globalAlpha=k*.32;g.fillStyle='#2a2250';g.fillRect(0,0,L,L);
    const lg=g.createRadialGradient(180,104,1,180,104,16);lg.addColorStop(0,`rgba(60,48,90,${.55*k})`);lg.addColorStop(1,'rgba(60,48,90,0)');g.globalAlpha=1;g.fillStyle=lg;g.fillRect(162,86,36,36);
    gg.save();gg.globalCompositeOperation='destination-out';gg.globalAlpha=k;gg.fillStyle='#000';gg.fillRect(164,88,34,30);gg.restore()}
  present(c,w,h,this.b,this.gl,.85+(1-this.lampK)*.4);
  /* notas musicales con texto suave, encima de todo */
  if(this.notes.length){c.save();c.textAlign='center';c.font=`700 ${(w*.035).toFixed(0)}px Nunito,sans-serif`;
    for(const n of this.notes){c.globalAlpha=clamp(n.a,0,1)*.85;c.fillStyle='#fff3f8';c.shadowColor='#ff8fc8';c.shadowBlur=6;c.fillText(n.s,n.x/L*w,n.y/L*h)}c.restore()}},

kitty(g,gg,t,tc){let r=tc%KTOT,f=KPLAN[0];for(const s of KPLAN){if(r<s.d){f=s;break}r-=s.d}const k=r/f.d;
  let x,y,im;
  if(f.k==='dormir'){[x,y]=f.p;const sl=f.p===KBED;im=P.KITTY_SLEEP;g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height+1));
    if((t*.6%2)<1.2){const zx=x+8+((t*.6%2)*4),zy=y-14-((t*.6%2)*6);g.globalAlpha=.7;g.fillStyle='#fff';g.font='6px Nunito';g.fillText('z',zx,zy);g.globalAlpha=1}
    this.kpos=[x,y-6];return}
  if(f.k==='sentar'){[x,y]=f.p;im=P.KITTY_SIT;g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height+1));this.kpos=[x,y-9];return}
  if(f.k==='mirar'){[x,y]=f.p;im=P.KITTY_BACK;g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height+1));
    const tap=(r%2.4)<.5;if(tap){g.fillStyle='#fbf6ef';g.fillRect(Math.round(x+3),Math.round(y-13-(r%2.4)*6),2,3);if((r%2.4)<.05&&this.drops.length)this.burst.push({x:x+4,y:y-20,v:4})}
    this.kpos=[x,y-9];return}
  const [ax,ay]=f.a,[bx,by]=f.b;x=ax+(bx-ax)*k;y=ay+(by-ay)*k;
  if(f.k==='saltar'){y-=Math.sin(Math.PI*k)*12;im=P.KITTY[1]}else im=(bx>=ax?P.KITTY:P.KITTY_L)[(t*8|0)%4];
  if(f.k==='saltar'&&bx<ax)im=P.KITTY_L[1];
  g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height+1));this.kpos=[x,y-8]},

tap(nx,ny){const x=nx*L,y=ny*L;
  if(this.kpos&&Math.hypot(x-this.kpos[0],y-this.kpos[1])<14){for(let i=0;i<5;i++)this.hearts.push({x:this.kpos[0]+rnd(-6,6),y:this.kpos[1]-6+rnd(-3,3),a:1,v:rnd(6,12)});return}
  if(x>165&&x<196&&y>90&&y<120){this.lampOn=!this.lampOn;return}
  if(x>50&&x<152&&y>33&&y<102){for(let i=0;i<10;i++)this.burst.push({x:x+rnd(-8,8),y:y+rnd(-6,6),v:rnd(2,10)});if(Math.random()<.2)this.flash=1;return}
  for(let i=0;i<4;i++)this.hearts.push({x:x+rnd(-6,6),y:y+rnd(-4,4),a:1,v:rnd(6,12)})}};

const E=window.ESCENAS,i=E.findIndex(s=>s.id==='cuarto');if(i>=0)E[i]=Cuarto;else E.push(Cuarto);
})();
