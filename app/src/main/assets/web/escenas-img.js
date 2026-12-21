/* Escenas con fondo ilustrado (convertido a pixel art) + animación encima. */
(function(){
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
const px=(g,x,y,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,1,1)};
const {KITTY,KITTY_L,KITTY_SIT,KITTY_SLEEP,KITTY_BACK,JOHAN,ALE,ALE_L,JOHAN_B,ALE_B,ABRAZO,PAREJA,HEART,flip}=window.PJ;
function tint(c,col){const [o,g]=mk(c.width,c.height);g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return o}
const JB_T=JOHAN_B.map(c=>tint(c,'rgba(60,50,150,.3)')),AB_T=ALE_B.map(c=>tint(c,'rgba(60,50,150,.3)')),KB_T=tint(KITTY_BACK,'rgba(60,50,150,.3)');
const KITTY_SLEEP_L=flip(KITTY_SLEEP);
const L=200;
function load(src){const im=new Image();im.src=src;return im}
const IMG={hongos:load('img/hongos.png'),tejados:load('img/tejados.png'),prado:load('img/prado.png')};
function glowMask(img,thr,boost){const [c,g]=mk(L,L);g.drawImage(img,0,0,L,L);const id=g.getImageData(0,0,L,L),d=id.data;
  for(let i=0;i<d.length;i+=4){const l=d[i]*.3+d[i+1]*.55+d[i+2]*.15;if(l<thr)d[i+3]=0;else{const k=Math.min(1,(l-thr)/(255-thr)*boost);d[i+3]=255*k}}g.putImageData(id,0,0);return c}
function present(c,w,h,buf,glow,amt){c.imageSmoothingEnabled=false;c.drawImage(buf,0,0,w,h);if(!glow)return;c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;
  c.globalAlpha=amt;c.filter=`blur(${(w/120).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.globalAlpha=amt*.55;c.filter=`blur(${(w/35).toFixed(1)}px)`;c.drawImage(glow,0,0,w,h);c.restore()}
function base(o,key){[o.b,o.g]=mk(L,L);if(window.HD)HD.lienzo(o);[o.gl,o.gg]=mk(L,L);o.lt=null;o.ready=false;const go=()=>{o.img=IMG[key];o.ready=true;o.onready&&o.onready()};if(IMG[key].complete&&IMG[key].naturalWidth)go();else IMG[key].onload=go}
const dtOf=(o,t)=>{const d=o.lt==null?0:Math.min(.1,Math.max(0,t-o.lt));o.lt=t;return d};
function couple(o,g,x,y,t,walking){const fr=walking?(t*6|0)%4:1;g.drawImage(JOHAN[fr],Math.round(x),Math.round(y-27));g.drawImage(ALE[(fr+2)%4],Math.round(x+11),Math.round(y-27));
  const hx=Math.round(x+10),hy=Math.round(y-12);px(g,hx,hy,'#e4ad86');px(g,hx+1,hy,'#e4ad86')}
function hearts(o,g,gg,dt){for(let i=o.hearts.length-1;i>=0;i--){const h=o.hearts[i];h.y-=dt*7;h.x+=Math.sin(h.y*.3)*.12;h.a-=dt*.4;if(h.a<=0){o.hearts.splice(i,1);continue}
  g.globalAlpha=h.a;g.drawImage(HEART,Math.round(h.x),Math.round(h.y));g.globalAlpha=1;gg.globalAlpha=h.a*.7;gg.fillStyle='#ff7fae';gg.fillRect(h.x,h.y,7,6);gg.globalAlpha=1}}

/* ================= Bosque de hongos luminosos ================= */
const Hongos={id:'hongos',pal:{bg:'#ddd2f2',ac:'#9a78d0'},
init(){base(this,'hongos');this.onready=()=>{this.mask=glowMask(this.img,150,1.6)};if(this.ready)this.onready();
  this.ff=Array.from({length:30},()=>({x:rnd(0,L),y:rnd(40,190),p:rnd(0,6),a:rnd(.3,.9),r:rnd(3,9),c:pick(['#ffd6f0','#cfe6ff','#e8ffb0'])}));
  this.sp=Array.from({length:26},()=>({x:rnd(0,L),y:rnd(0,L),v:rnd(3,8),c:pick(['#ff9ad0','#c8a8ff','#9fd8ff'])}));
  this.mist=[0,1].map(i=>({y:100+i*28,v:(i?-3:4),x:rnd(0,L)}));
  this.t0=null;this.hearts=[];this.ht=0;},
draw(c,w,h,t){const dt=dtOf(this,t),g=this.g,gg=this.gg;gg.clearRect(0,0,L,L);
  if(!this.ready){c.fillStyle='#120c22';c.fillRect(0,0,w,h);return}
  g.drawImage(this.img,0,0,L,L);
  {const M=(...a)=>HD.mecer(g,this.img,t,...a);M(0,44,118,200,1.1,1.5,0,'base',.06);M(140,200,128,200,1.1,1.4,1.3,'base',.06)}
  for(const m of this.mist){m.x+=m.v*dt;const gr=g.createLinearGradient(0,m.y-8,0,m.y+8);gr.addColorStop(0,'rgba(190,170,255,0)');gr.addColorStop(.5,'rgba(190,170,255,.16)');gr.addColorStop(1,'rgba(190,170,255,0)');g.fillStyle=gr;
    for(let k=-1;k<2;k++){const x=((m.x%L)+L)%L+k*L;g.fillRect(x,m.y-8,L*.7,16)}}
  gg.globalAlpha=.55+.25*Math.sin(t*1.1);gg.drawImage(this.mask,0,0);gg.globalAlpha=1;
  {if(this.t0==null)this.t0=t;const tau=(t-this.t0)%32,T='rgba(60,50,150,.28)';g.imageSmoothingEnabled=false;
    const S=this.S||(this.S={J:JOHAN.map(c=>tint(c,T)),A:ALE.map(c=>tint(c,T)),AL:ALE_L.map(c=>tint(c,T)),K:KITTY.map(c=>tint(c,T)),KS:tint(KITTY_SIT,T)});
    const lerp=(a,b,k)=>a+(b-a)*clamp(k,0,1),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},fa=tau<1.2?tau/1.2:tau>28?clamp(1-(tau-28)/2,0,1):1;
    const shadow=(x,y,r)=>{g.save();g.globalAlpha=.35*fa;g.fillStyle='#0e0818';g.beginPath();g.ellipse(x,y,r,r*.22,0,0,7);g.fill();g.restore()};
    const LL=[[86,57],[95,170]],LR=[[140,79],[124,170]];
    const ladder=(L2,k)=>{const [p,q]=L2,len=Math.hypot(q[0]-p[0],q[1]-p[1]),e=[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],nx=(q[1]-p[1])/len,ny=-(q[0]-p[0])/len,hw=3.2;
      const rail=(o,col)=>{const a=[p[0]+nx*o,p[1]+ny*o],b=[e[0]+nx*o,e[1]+ny*o],m=Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])|0);g.fillStyle=col;for(let i=0;i<=m;i++)g.fillRect(Math.round(a[0]+(b[0]-a[0])*i/m),Math.round(a[1]+(b[1]-a[1])*i/m),1,1)};
      g.globalAlpha=fa;rail(-hw-1,'#3a2229');rail(hw+1,'#3a2229');rail(-hw,'#c48d6c');rail(hw,'#c48d6c');
      for(let d=4;d<len*k;d+=6){const c0=[p[0]+(q[0]-p[0])*d/len,p[1]+(q[1]-p[1])*d/len];for(let o=-hw;o<=hw;o++){g.fillStyle='#e0ad88';g.fillRect(Math.round(c0[0]+nx*o),Math.round(c0[1]+ny*o),1,1)}}g.globalAlpha=1};
    const lk=tau<1.5?0:tau<3.5?ease((tau-1.5)/2):tau<26?1:tau<28?1-ease((tau-26)/2):0;if(lk>0){ladder(LL,lk);ladder(LR,lk)}
    const onL=(L2,k)=>[L2[0][0]+(L2[1][0]-L2[0][0])*k,L2[0][1]+(L2[1][1]-L2[0][1])*k];
    g.globalAlpha=fa;const fr=(t*6|0)%4;let hug=false;
    if(tau<13.5){
      let J,A,jm=0,am=0,climb=false;
      if(tau<1.5){J=[44,33];A=[164,60]}
      else if(tau<4){const k=(tau-1.5)/2.5;J=[lerp(44,LL[0][0]-6,k),lerp(33,LL[0][1]-1,k)];A=[lerp(164,LR[0][0]+4,k),lerp(60,LR[0][1]-1,k)];jm=am=1}
      else if(tau<7.5){const k=ease((tau-4)/3.5);J=onL(LL,k);A=onL(LR,k);climb=true}
      else if(tau<10){const k=(tau-7.5)/2.5;J=[lerp(LL[1][0],100,k),lerp(170,172,k)];A=[lerp(LR[1][0],112,k),lerp(170,172,k)];jm=am=1}
      else{hug=true}
      if(!hug){if(climb){const cw=JB_T[0].width,wig=((t*6|0)%2)?1:-1;g.drawImage(JB_T[(t*6|0)%4],Math.round(J[0]-6+wig*.5),Math.round(J[1]-25));g.drawImage(AB_T[(t*6|0)%4],Math.round(A[0]-6-wig*.5),Math.round(A[1]-25))}
        else{shadow(J[0],J[1],6);shadow(A[0],A[1],6);g.drawImage(S.J[jm?fr:1],Math.round(J[0]-7),Math.round(J[1]-27));g.drawImage(S.AL[am?(fr+2)%4:1],Math.round(A[0]-7),Math.round(A[1]-27))}
        if(tau>.6&&tau<.7&&this.hearts.length<2){this.hearts.push({x:J[0]-3,y:J[1]-36,a:1});this.hearts.push({x:A[0]-3,y:A[1]-36,a:1})}}
      else{const k=tau-10,lift=k<.6?k/.6:k<2.6?1:1-(k-2.6)/.9,up=Math.round(clamp(lift,0,1)*9),spin=((k*4)|0)%2;shadow(106,172,12);
        g.drawImage(S.J[1],93,145);g.drawImage(spin?S.A[1]:S.AL[1],101,145-up);this.ht+=dt;if(this.ht>.45){this.ht=0;this.hearts.push({x:rnd(96,112),y:134-up,a:1})}}
    }else if(tau<26){const k=(tau-13.5)/10,x=lerp(96,232,k),hop=Math.abs(Math.sin((tau-13.5)*Math.PI*1.6))*7,y=172+k*8;shadow(x+12,y,11);
      g.drawImage(S.J[(t*8|0)%4],Math.round(x),Math.round(y-27-hop));g.drawImage(S.A[((t*8|0)+2)%4],Math.round(x+11),Math.round(y-27-hop));px(g,Math.round(x+10),Math.round(y-12-hop),'#e4ad86');px(g,Math.round(x+11),Math.round(y-12-hop),'#e4ad86');
      this.ht+=dt;if(this.ht>1.3&&x<180){this.ht=0;this.hearts.push({x:x+8,y:y-40-hop,a:1})}}
    const KA=[50,128],KB=[154,88],KC=[128,172];let kp=null,ks=S.KS,flip=false;
    if(tau<1.5)kp=[KA[0],KA[1]+(1-tau/1.5)*8];
    else if(tau<3){const k=(tau-1.5)/1.5;kp=[lerp(KA[0],KB[0],ease(k)),lerp(KA[1],KB[1],ease(k))-Math.sin(k*Math.PI)*26];ks=S.K[(t*8|0)%4]}
    else if(tau<6.5)kp=KB;
    else if(tau<7.6){const k=(tau-6.5)/1.1;kp=[lerp(KB[0],KC[0],ease(k)),lerp(KB[1],KC[1],ease(k))-Math.sin(k*Math.PI)*14];ks=S.K[(t*8|0)%4];flip=true}
    else if(tau<13.5)kp=KC;
    else if(tau<26){const k=(tau-13.5)/10,x=lerp(70,206,k),y=176+k*8;kp=[x,y-Math.abs(Math.sin((tau-13.5)*Math.PI*1.9))*8];ks=S.K[(t*9|0)%4]}
    if(kp){if(ks===S.KS){shadow(kp[0]+8,kp[1],6);g.drawImage(S.KS,Math.round(kp[0]),Math.round(kp[1]-19))}else{g.save();g.translate(Math.round(kp[0]+13),Math.round(kp[1]-17));if(flip)g.scale(-1,1);g.drawImage(ks,-13,0);g.restore()}}
    g.globalAlpha=1;}
  hearts(this,g,gg,dt);
  for(const f of this.ff){const x=f.x+Math.sin(t*f.a+f.p)*f.r,y=f.y+Math.cos(t*f.a*.7+f.p)*f.r*.6,a=Math.max(0,Math.sin(t*1.6+f.p*2));if(a<.1)continue;px(g,x,y,f.c);gg.globalAlpha=a;gg.fillStyle=f.c;gg.fillRect(x-1,y-1,3,3);gg.globalAlpha=1}
  for(const s of this.sp){s.y-=s.v*dt;s.x+=Math.sin(t+s.y*.05)*.1;if(s.y<-2){s.y=L+2;s.x=rnd(0,L)}g.globalAlpha=.7;px(g,s.x,s.y,s.c);g.globalAlpha=1;gg.globalAlpha=.4;gg.fillStyle=s.c;gg.fillRect(s.x-1,s.y-1,2,2);gg.globalAlpha=1}
  present(c,w,h,this.b,this.gl,.9)}};

/* ================= Tejados de noche ================= */
const BULBS=[[5,138],[19,146],[37,153],[55,157],[72,160]];
const GEM=[[30,14],[38,16],[29,22],[28,30],[26,38],[37,23],[38,31],[41,39],[31,25],[36,25]],GEML=[[0,2],[2,3],[3,4],[1,5],[5,6],[6,7],[8,9],[0,1]];
const Tejados={id:'tejados',pal:{bg:'#e6d6f3',ac:'#a77bd0'},
init(){base(this,'tejados');this.onready=()=>{this.mask=glowMask(this.img,175,1.4)};if(this.ready)this.onready();
  this.st=Array.from({length:40},()=>[rnd(0,L)|0,rnd(0,70)|0,rnd(0,6)]);this.t0=null;this.hearts=[];this.ht=0;this.sh=null;this.smoke=[];this.sm=0},
draw(c,w,h,t){const dt=dtOf(this,t),g=this.g,gg=this.gg;gg.clearRect(0,0,L,L);
  if(!this.ready){c.fillStyle='#1a1230';c.fillRect(0,0,w,h);return}
  g.drawImage(this.img,0,0,L,L);
  HD.mecer(g,this.img,t,0,200,0,70,1.3,.2,0,'plano',.02);
  for(const [x,y,p] of this.st){const a=Math.sin(t*1.8+p);if(a>.6){px(g,x,y,'#ffffff');gg.fillStyle='#e6dcff';gg.fillRect(x-1,y-1,3,3)}}
  const k=clamp((t-.5)/5,0,1);g.globalAlpha=.55;for(const [a,b] of GEML){const p=GEM[a],q=GEM[b],n=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let i=0;i<=n*k;i+=2)px(g,p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,'#fff0f8')}g.globalAlpha=1;
  GEM.forEach(([x,y],i)=>{px(g,x,y,'#fffaf0');gg.globalAlpha=.7+.3*Math.sin(t*2+i);gg.fillStyle='#ffd6f2';gg.fillRect(x-1,y-1,3,3)});gg.globalAlpha=1;
  gg.globalAlpha=.5+.2*Math.sin(t*.8);gg.drawImage(this.mask,0,0);gg.globalAlpha=1;
  BULBS.forEach(([x,y],i)=>{const a=.6+.4*Math.sin(t*2.2+i*1.3);gg.globalAlpha=a;gg.fillStyle=['#ffd27a','#ffb0d0','#ffe6a0'][i%3];gg.fillRect(x-2,y-2,5,5)});gg.globalAlpha=1;
  this.sm+=dt;if(this.sm>.4){this.sm=0;this.smoke.push({x:24+rnd(-3,3),y:80,a:1})}for(let i=this.smoke.length-1;i>=0;i--){const s=this.smoke[i];s.y-=dt*5;s.x+=dt*2+Math.sin(s.y*.2)*.1;s.a-=dt*.3;if(s.a<=0){this.smoke.splice(i,1);continue}g.globalAlpha=s.a*.4;g.fillStyle='#d9c8ec';g.fillRect(s.x,s.y,s.a>.6?1:2,s.a>.6?1:2)}g.globalAlpha=1;
  const R=163;if(this.t0==null)this.t0=t;
  {const cy=(t-this.t0)%18,PO=window.PJHD&&PJHD.POSES,senala=PO&&cy>=4&&cy<7.5;g.drawImage(senala?PO.PAREJA_SENALA:PAREJA,112,R-20);
    if(cy>=3.6&&cy<5.4){const q=(cy-3.6)/1.8,x=196-150*q,y=8+40*q;for(let i=0;i<18;i++){g.globalAlpha=(1-i/18)*clamp((5.4-cy)*2,0,1);px(g,x+i*1.6,y-i*.43,'#fffaf0')}g.globalAlpha=1;gg.fillStyle='#fff6e0';gg.fillRect(x-1,y-1,3,3)}
    if(cy>=5.6&&cy<9.5){if(Math.random()<dt*7){this.chis=this.chis||[];this.chis.push({x:131+rnd(-4,4),y:R-22,a:1,v:rnd(5,10)})}}
    if(cy>=7&&cy<9&&Math.random()<dt*1.5)this.hearts.push({x:124,y:R-28,a:1});
    for(let i=(this.chis||[]).length-1;i>=0;i--){const c2=this.chis[i];c2.y-=dt*c2.v;c2.x+=Math.sin(c2.y*.5)*.15;c2.a-=dt*.5;if(c2.a<=0){this.chis.splice(i,1);continue}
      g.globalAlpha=c2.a;px(g,c2.x,c2.y,'#fff3b0');px(g,c2.x-1,c2.y,'#ffe98a');px(g,c2.x+1,c2.y,'#ffe98a');px(g,c2.x,c2.y-1,'#ffe98a');px(g,c2.x,c2.y+1,'#ffe98a');gg.globalAlpha=c2.a;gg.fillStyle='#fff0a0';gg.fillRect(c2.x-1,c2.y-1,3,3);g.globalAlpha=1;gg.globalAlpha=1}}const tau=(t-this.t0)%30,ph=tau/10|0,u=tau%10;
  if(ph===0){/* persigue una polilla */const mx=Math.min(100,-10+u*16),my=148+Math.sin(u*5)*4-(u>6?(u-6)*25:0);px(g,mx,my,'#fff4d6');px(g,mx-1,my-((t*10|0)%2),'#e8dcc8');px(g,mx+1,my-((t*10|0)%2),'#e8dcc8');gg.fillStyle='#fff0c8';gg.fillRect(mx-1,my-1,3,3);
    if(u<6){const kx=Math.min(84,-34+u*20);g.drawImage(KITTY[(t*10|0)%4],Math.round(kx),R-18)}
    else if(u<7){const k=u-6,kx=84+k*8,ky=R-18-Math.sin(k*Math.PI)*16;g.save();g.translate(kx+13,ky+9);g.rotate(-.5+k);g.drawImage(KITTY[0],-13,-9);g.restore()}
    else{const kx=92-(u-7)*42;g.drawImage(KITTY_L[(t*8|0)%4],Math.round(kx),R-18)}}
  else if(ph===1){/* se asoma por la chimenea */const up=u<1.2?u/1.2:u<6?1:u<7?1-(u-6):0,hh=Math.round(up*11);
    if(hh>0){g.save();g.beginPath();g.rect(0,0,L,82);g.clip();g.drawImage(KITTY_SIT,16,82-hh);g.restore();if(u>2&&u<5.5&&(u*10|0)%30===0)this.hearts.push({x:26,y:62,a:1})}}
  else{/* cae del cielo y se acurruca junto a Ale */const land=1.6;if(u<land){const y=-20+(R-19+20)*(u/land)**2;g.drawImage(KITTY_SIT,146,Math.round(y))}
    else if(u<land+.25){g.drawImage(KITTY_SIT,0,0,KITTY_SIT.width,KITTY_SIT.height,145,R-15,KITTY_SIT.width+2,15)}
    else if(u<4){g.drawImage(KITTY_SIT,146,R-19)}
    else{const fx=156,fy=R+4,P2=window.PJ,dib=sp=>g.drawImage(sp,Math.round(fx-sp.width/2),Math.round(fy-sp.height+1));
      if(u<4.5)dib(KITTY_SIT);else if(u<5.2)dib(P2.KITTY_LOAF_L);
      else if(u<7.6){const br=Math.sin(t*1.7)>0?1:0;g.drawImage(KITTY_SLEEP_L,0,0,KITTY_SLEEP_L.width,KITTY_SLEEP_L.height,140,R-15-br,KITTY_SLEEP_L.width,KITTY_SLEEP_L.height+br)}
      else if(u<7.9)dib(P2.KITTY_LOAF);else if(u<8.8)dib(P2.KITTY_STRETCH);
      else{const x=fx+(u-8.8)*48,sp=KITTY[(t*9|0)%4];g.drawImage(sp,Math.round(x-sp.width/2),Math.round(fy-sp.height+1))}}
    this.ht+=dt;if(u>2&&u<7.6&&this.ht>1.5){this.ht=0;this.hearts.push({x:136,y:R-32,a:1})}}
  hearts(this,g,gg,dt);
  if(!this.sh&&Math.random()<.004)this.sh={x:rnd(80,200),y:rnd(5,40),k:0};if(this.sh){const s=this.sh;s.k+=1;for(let i=0;i<7;i++){g.globalAlpha=1-i/7;px(g,s.x-s.k-i,s.y+(s.k+i)*.5,'#ffffff')}g.globalAlpha=1;if(s.k>30)this.sh=null}
  present(c,w,h,this.b,this.gl,.85)}};

/* ================= Prado al atardecer ================= */
const PradoImg={id:'prado-img',pal:{bg:'#fde2d6',ac:'#ee8aa6'},
init(){base(this,'prado');this.onready=()=>{this.mask=glowMask(this.img,215,1.2)};if(this.ready)this.onready();
  this.bf=[0,1,2].map(i=>({p:i*2.1,c:pick(['#ffffff','#ffc2dc','#d9b8ff']),cx:rnd(40,160),cy:rnd(110,150)}));
  this.pol=Array.from({length:18},()=>({x:rnd(0,L),y:rnd(90,200),v:rnd(1,3)}));
  this.fl=Array.from({length:22},()=>({x:rnd(0,L),y:rnd(186,200),c:pick(['#ffc6dc','#ffffff','#e6c8ff','#ffe08a']),p:rnd(0,6)}));
  this.t0=null;this.hearts=[];this.ht=0;this.birds=[0,1,2].map(i=>({x:rnd(-40,200),y:rnd(20,60),v:rnd(5,9)}))},
draw(c,w,h,t){const dt=dtOf(this,t),g=this.g,gg=this.gg;gg.clearRect(0,0,L,L);
  if(!this.ready){c.fillStyle='#f6d6c8';c.fillRect(0,0,w,h);return}
  g.drawImage(this.img,0,0,L,L);
  {const M=(...a)=>HD.mecer(g,this.img,t,...a);M(0,200,108,200,1.3,1.7,0,'base',.16);M(0,200,0,72,1.2,.2,1,'plano',.02)}
  gg.globalAlpha=.45;gg.drawImage(this.mask,0,0);gg.globalAlpha=1;
  for(const b of this.birds){b.x+=b.v*dt;if(b.x>L+10)b.x=-10;const up=(t*4+b.y)%1<.5;px(g,b.x,b.y,'#7a5a7a');px(g,b.x-1,b.y-(up?1:0),'#7a5a7a');px(g,b.x+1,b.y-(up?1:0),'#7a5a7a')}
  if(this.t0==null)this.t0=t;const tau=(t-this.t0)%24,Y=x=>145+x*.02;
  let jx,ax,aDir=1,mode='walk';
  if(tau<5){jx=-30+tau*14;ax=jx+11}
  else if(tau<7.5){jx=40+(tau-5)*8;ax=51+(tau-5)*30;mode='run'}
  else if(tau<8.6){jx=60+(tau-7.5)*4;ax=126;mode='turn'}
  else if(tau<10.4){jx=64;ax=126-(tau-8.6)*(126-72)/1.8;aDir=-1;mode='runback'}
  else if(tau<13.4){jx=64;ax=72;mode='hug'}
  else{jx=64+(tau-13.4)*16;ax=jx+11}
  const kx=jx-34+Math.sin(t*1.3)*6,khop=Math.max(0,Math.sin(t*4.2))*6;g.drawImage(KITTY[(t*7|0)%4],Math.round(kx),Math.round(Y(kx)-17-khop));
  if(mode==='hug'){g.drawImage(ABRAZO,Math.round(jx),Math.round(Y(jx)-27));this.ht+=dt;if(this.ht>.7){this.ht=0;this.hearts.push({x:jx+9,y:Y(jx)-36,a:1})}}
  else{const wf=(t*6|0)%4;g.drawImage(JOHAN[mode==='walk'?wf:wf],Math.round(jx),Math.round(Y(jx)-27));
    const fast=mode==='run'||mode==='runback',af=fast?(t*11|0)%4:mode==='turn'?1:(wf+2)%4,bob=fast?Math.abs(Math.sin(t*11))*2:0,spr=(mode==='runback'||mode==='turn')?ALE_L:ALE;
    g.drawImage(spr[af],Math.round(ax),Math.round(Y(ax)-27-bob));
    if(mode==='turn'&&tau>7.8&&this.hearts.length<1)this.hearts.push({x:ax+3,y:Y(ax)-36,a:1});
    if(mode==='walk'){const hx=Math.round(jx+10),hy=Math.round(Y(jx)-12);px(g,hx,hy,'#e4ad86');px(g,hx+1,hy,'#e4ad86')}}
  hearts(this,g,gg,dt);
  for(const b of this.bf){const x=b.cx+Math.sin(t*.6+b.p)*40,y=b.cy+Math.sin(t*1.4+b.p)*10,op=(t*8+b.p)%1<.5;px(g,x,y,'#5a4060');g.fillStyle=b.c;g.fillRect(x-(op?2:1),y-1,op?2:1,2);g.fillRect(x+1,y-1,op?2:1,2)}
  for(const p of this.pol){p.y-=p.v*dt;p.x+=Math.sin(t+p.y*.1)*.08;if(p.y<80){p.y=L;p.x=rnd(0,L)}const a=.5+.5*Math.sin(t*3+p.x);gg.globalAlpha=a*.6;gg.fillStyle='#fff0c0';gg.fillRect(p.x-1,p.y-1,2,2);gg.globalAlpha=1;px(g,p.x,p.y,'#fff6dc')}
  for(const f of this.fl){const sw=Math.round(Math.sin(t*1.6+f.p));g.fillStyle='#4f7a3e';g.fillRect(f.x,f.y-3,1,4);g.fillStyle=f.c;g.fillRect(f.x-1+sw,f.y-5,3,2);g.fillRect(f.x+sw,f.y-6,1,4)}
  present(c,w,h,this.b,this.gl,.7)}};

const E=window.ESCENAS;const rep=(id,s)=>{const i=E.findIndex(e=>e.id===id);if(i>=0)E[i]=s;else E.push(s)};
rep('gato',Tejados);rep('prado',PradoImg);E.push(Hongos);
})();
