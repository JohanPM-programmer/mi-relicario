/* Kitty rediseñada con anatomía de gata real (cabeza más pequeña, pecho, patas largas, ancas y cola).
   Reemplaza los sprites de Kitty de personajes.js. Colores de sus fotos: blanca, manchas naranja y negra, cabeza atigrada, ojos verde amarillento. */
(function(){
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const inE=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
function inT(x,y,a,b,c){const s=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]);const P=[x,y],d1=s(P,a,b),d2=s(P,b,c),d3=s(P,c,a);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))}
function qd(x,y,p0,p1,p2,th){for(let i=0;i<=32;i++){const t=i/32,u=1-t,qx=u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],qy=u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1];if((x-qx)**2+(y-qy)**2<=th*th)return true}return false}
function spr(w,h,fn,ol){const W2=w+2,H2=h+2,[c,g]=mk(W2,H2),id=g.createImageData(W2,H2),d=id.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const col=fn(x+.5,y+.5);if(col){const v=hx(col),k=((y+1)*W2+x+1)*4;d[k]=v[0];d[k+1]=v[1];d[k+2]=v[2];d[k+3]=255}}
  if(ol){const o=hx(ol),a=i=>d[i*4+3]===255,add=[];for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const i=y*W2+x;if(a(i))continue;if((x>0&&a(i-1))||(x<W2-1&&a(i+1))||(y>0&&a(i-W2))||(y<H2-1&&a(i+W2)))add.push(i)}
    for(const i of add){d[i*4]=o[0];d[i*4+1]=o[1];d[i*4+2]=o[2];d[i*4+3]=254}}
  g.putImageData(id,0,0);return c}
const flip=c=>{const [o,g]=mk(c.width,c.height);g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return o};
const W='#fbf7f1',W2='#e8dfd4',O='#ee9d55',O2='#d4833f',B='#3a3035',B2='#2a2226',T='#a59180',T2='#6b5a4e',T3='#8a7666',EY='#c3d14c',EY2='#9fb23a',NO='#f0a0ae',OL='#2a1e24';

/* ---- Caminando de perfil (mirando a la derecha), 4 cuadros ---- */
function walk(f){const off=[[1.2,-1,-1.2,1],[.4,-.3,-.4,.3],[-1.2,1,1.2,-1],[-.4,.3,.4,-.3]][f],legs=[7,9.6,17.6,20],tip=[[1.6,.6],[2.4,.2],[1.6,.6],[.8,1]][f];
  return spr(29,18,(x,y)=>{const X=x|0,Y=y|0;
    if(X===24&&Y===5)return EY;if(X===27&&Y===6)return NO;
    if(inT(x,y,[21.2,3.6],[21.8,.2],[23.8,2.8])||inT(x,y,[24,2.6],[25.8,.2],[26.4,3.4]))return (inT(x,y,[21.8,3],[22,1.4],[23.2,2.6]))?NO:T2;
    if(inE(x,y,26.2,6.9,1.5,1.1))return W;
    if(inE(x,y,23.6,5.6,3.6,3.1)){if(y<3.8&&(X===23||X===25))return T2;if(X===21&&Y>=4&&Y<=6)return T2;return y>7.2?W:T}
    if(inE(x,y,20.2,8.6,3,3.1))return x>20.5&&y>7?W:(Y===6&&X===19?T2:T3);
    if(inE(x,y,13.4,9.3,8.4,3.3)){if(y>10.6)return W2;if(inE(x,y,9,8.2,3.4,2))return (X+Y)%5===0?O2:O;if(inE(x,y,14.6,7.4,2.8,1.7))return B;return W}
    for(let i=0;i<4;i++){if(y<10.5||y>=17)continue;const lx=legs[i]+off[i]*(y-10.5)/6.5,wd=(i<2&&y<12.5)?2:1.4;if(x>=lx&&x<lx+wd)return y>=16?W:(i===1||i===3)?W2:W}
    if(qd(x,y,[5.6,8.6],[.6,5.6],tip,1.05))return y<2.4?B:y<4.4?O:B;
    return 0},OL)}
const KITTY=[0,1,2,3].map(walk),KITTY_L=KITTY.map(flip);

/* ---- Sentada de frente (pequeña) ---- */
const KITTY_SIT=spr(18,22,(x,y)=>{const X=x|0,Y=y|0;
  if((X===7||X===11)&&Y===5)return EY;if(X===9&&Y===7)return NO;
  if(inT(x,y,[4.4,4.4],[5,.3],[7.6,2.4])||inT(x,y,[10.4,2.4],[13,.3],[13.6,4.4]))return (inT(x,y,[5.2,3.6],[5.4,1.6],[6.9,2.6])||inT(x,y,[11.1,2.6],[12.6,1.6],[12.8,3.6]))?NO:T2;
  if(inE(x,y,9,5.6,4.6,3.9)){if(inE(x,y,9,7.6,2.4,1.5))return W;if(y<3.6&&(X===8||X===10))return T2;if(X===9&&y<4.4)return '#efe6da';return T}
  if(qd(x,y,[13.6,20.6],[17.4,20.6],[16.4,14.2],1.05))return y<16?B:O;
  if(x>=8.4&&x<9.6&&y>=13.4&&y<20.4)return '#d3c7b9';
  if(x>=6.4&&x<8.4&&y>=12&&y<20.4)return W;if(x>=9.6&&x<11.6&&y>=12&&y<20.4)return W2;
  if(inE(x,y,7.4,20.6,1.5,.9)||inE(x,y,10.6,20.6,1.5,.9))return W;
  if(inE(x,y,9,11.2,3.6,3.6))return W;
  if(inE(x,y,9.6,16.4,6.4,5)&&y>10.4){if(inE(x,y,4.4,16,2.6,3.6))return (X+Y)%5===0?O2:O;if(inE(x,y,14.2,15.2,2.2,3))return B;if(y<13&&(X===4||X===14))return T3;return y>19?W2:W}
  return 0},OL);

/* ---- Sentada de espaldas ---- */
const KITTY_BACK=spr(16,20,(x,y)=>{const X=x|0,Y=y|0;
  if(inT(x,y,[3.4,4.8],[4.2,.4],[6.8,2.8])||inT(x,y,[9.2,2.8],[11.8,.4],[12.6,4.8]))return T2;
  if(inE(x,y,8,5.4,4.6,3.7)){if((X===7||X===9)&&Y<6)return T2;if(Y===4&&(X===4||X===11))return T2;return T}
  if(qd(x,y,[11.6,19.2],[15.6,19.6],[15,14.6],1.1))return y<16.4?B:O;
  if(inE(x,y,8,9.4,3.2,2))return T3;
  if(inE(x,y,8,14.6,6,5.4)&&y>8.6){if(X>=7&&X<=8&&y<12.4)return T2;if(inE(x,y,4.8,13.6,2.6,3.6))return (X+Y)%5===0?O2:O;if(inE(x,y,11.2,12.6,2,2.6))return B;return y>18?W2:W}
  return 0},OL);

/* ---- Durmiendo enroscada ---- */
const KITTY_SLEEP=spr(27,13,(x,y)=>{const X=x|0,Y=y|0;
  if((X===19||X===20)&&Y===7)return '#4a2c3c';if((X===22||X===23)&&Y===7)return '#4a2c3c';if(X===24&&Y===9)return NO;
  if(inT(x,y,[17.6,5],[18.2,1.6],[20.4,3.8])||inT(x,y,[21.6,3.6],[23.6,1.6],[24.2,5.2]))return (inT(x,y,[18.3,4.4],[18.5,2.8],[19.7,3.8]))?NO:T2;
  if(inE(x,y,21,7.4,3.9,3.4)){if(y<5&&(X===20||X===22))return T2;return y>8.6?W:T}
  if(qd(x,y,[2.6,8.4],[7,13.6],[18,11.4],1.15))return X<8?B:X<13?O:W;
  if(inE(x,y,12,7.6,10.4,4.6)){if(y>10.4)return W2;if(inE(x,y,7.6,6,3.8,2.4))return O;if(inE(x,y,13.6,5.4,2.8,1.8))return B;if(inE(x,y,3.6,8.4,2,2.4))return B;return W}
  return 0},OL);

/* ---- Kitty grande y realista (sentada de frente, 3/4), con ojos abiertos/cerrados ---- */
function big(closed){return spr(44,58,(x,y)=>{const X=x|0,Y=y|0;
  const eye=cx=>{if(!inE(x,y,cx,12.4,2.9,2.1))return null;if(closed)return Math.abs(y-12.8)<.55?'#2a1d22':T;if(!inE(x,y,cx,12.4,2.3,1.6))return '#241a1e';if(inE(x,y,cx,12.4,.6,1.5))return '#120d10';if(X===Math.round(cx-1)&&Y===11)return '#ffffff';return y>12.6?EY2:EY};
  let e=eye(17.4);if(e)return e;e=eye(26.6);if(e)return e;
  if(inT(x,y,[20.6,15.4],[23.4,15.4],[22,16.9]))return NO;if((X===22&&Y===17)||(Y===18&&(X===20||X===21||X===23||X===24)))return '#5a3a40';
  if(inT(x,y,[12.2,8.4],[13.6,.3],[19.2,4.4])||inT(x,y,[24.8,4.4],[30.4,.3],[31.8,8.4]))return (inT(x,y,[13.6,7],[14.2,2.4],[17.8,4.6])||inT(x,y,[26.2,4.6],[29.8,2.4],[30.4,7]))?'#f2a7b5':T2;
  if(inE(x,y,22,12,10.4,8.6)){if(inE(x,y,22,16.6,5.6,3.8))return y>18.6?W2:W;if(inE(x,y,22,9.2,1.3,4.4))return '#efe6da';
    if((X===19||X===25)&&Y>=3&&Y<=7)return T2;if((X===21||X===23)&&Y>=2&&Y<=4)return T2;if((Y===13||Y===15)&&(X<14||X>30))return T2;return (X*3+Y)%9===0?T3:T}
  if(inE(x,y,22,22,5.6,3.4))return W;
  if(qd(x,y,[33,55],[42,57.6],[29,57.6],1.45)||qd(x,y,[33,55],[40,50.4],[37.4,44],1.45))return (y<50&&y>46)?O:B;
  if((x>=16.6&&x<20.4)||(x>=23.6&&x<27.4)){if(y>=30&&y<55.4)return (x>=23.6?(x>26.4?W2:W):(x<17.6?W2:W))}
  if(x>=20.4&&x<23.6&&y>=34&&y<55.4)return y>52?'#bfb2a4':'#d3c7b9';
  if(inE(x,y,18.4,55.6,2.7,1.7)||inE(x,y,25.6,55.6,2.7,1.7))return (X===17||X===19||X===25||X===27)&&Y===56?'#d8cec2':W;
  if(inE(x,y,22,27.4,8,8.6))return x>27?W2:W;
  if(inE(x,y,22.6,41,14,15)&&y>24){if(inE(x,y,11.6,42,6,10))return (X+Y)%6===0?O2:O;if(inE(x,y,33.4,40,5,9))return (X+Y)%7===0?B2:B;if(y<32&&(x<14||x>31))return T3;return y>51?W2:(x>30?W2:W)}
  return 0},OL)}
const KITTY_BIG=[big(false),big(true)];

Object.assign(window.PJ,{KITTY,KITTY_L,KITTY_SIT,KITTY_BACK,KITTY_SLEEP,KITTY_BIG});
})();
