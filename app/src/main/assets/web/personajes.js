/* Personajes: Johan (rojo), Ale (rosa pastel) y Kitty (gata tricolor). Pixel art con contorno. */
(function(){
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const inE=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
function inT(x,y,a,b,c){const s=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]);const P=[x,y],d1=s(P,a,b),d2=s(P,b,c),d3=s(P,c,a);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))}
function qd(x,y,p0,p1,p2,th){for(let i=0;i<=28;i++){const t=i/28,u=1-t,qx=u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],qy=u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1];if((x-qx)**2+(y-qy)**2<=th*th)return true}return false}
function spr(w,h,fn,ol){const W2=w+2,H2=h+2,[c,g]=mk(W2,H2),id=g.createImageData(W2,H2),d=id.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const col=fn(x+.5,y+.5);if(col){const v=hx(col),k=((y+1)*W2+x+1)*4;d[k]=v[0];d[k+1]=v[1];d[k+2]=v[2];d[k+3]=255}}
  if(ol){const o=hx(ol),a=i=>d[i*4+3]===255,add=[];for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const i=y*W2+x;if(a(i))continue;if((x>0&&a(i-1))||(x<W2-1&&a(i+1))||(y>0&&a(i-W2))||(y<H2-1&&a(i+W2)))add.push(i)}
    for(const i of add){d[i*4]=o[0];d[i*4+1]=o[1];d[i*4+2]=o[2];d[i*4+3]=254}}
  g.putImageData(id,0,0);return c}
function flip(c){const [o,g]=mk(c.width,c.height);g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return o}

/* ---- Kitty: blanca con manchas naranjas y negras, cabeza atigrada ---- */
const KW='#fbf6ef',KO='#ee9d55',KO2='#d98440',KB='#3b3036',KT='#a08c7a',KT2='#6b5a4e',KE='#b9c94a',KP='#ff9fb3',OL='#2e2229';
function kittyWalk(f){const dx=[[1,-1,-1,1],[0,0,0,0],[-1,1,1,-1],[0,0,0,0]][f],legs=[4,7,14,17],te=[[1.2,1],[2.2,.4],[1.2,1],[.4,1.5]][f];
  return spr(26,17,(x,y)=>{const X=x|0,Y=y|0;
    if((X===18||X===21)&&Y===6)return KE;
    if(X===22&&Y===8)return KP;
    if(inE(x,y,21.4,8.4,2.1,1.5))return KW;
    if(inT(x,y,[16.2,4.5],[17.2,.6],[19.4,3.2])||inT(x,y,[20.2,3],[22.8,.6],[23.4,4.8]))return (inT(x,y,[17,3.8],[17.4,1.8],[18.6,3.2])||inT(x,y,[21,3.2],[22.6,1.8],[22.7,4]))?KP:KT;
    if(inE(x,y,19.8,6.4,4.6,4.1)){if(y<4.2&&(X===19||X===21))return KT2;if(X===16&&Y>4&&Y<8)return KT2;return y>7.6?KW:KT}
    if(inE(x,y,16.8,10.2,2.4,2.9))return KW;
    if(inE(x,y,11,9,8.4,3.9)){if(y>10.4)return KW;if(inE(x,y,7,7,3.4,2.4))return (X+Y)%5===0?KO2:KO;if(inE(x,y,12.6,7.2,2.8,2.2))return KB;if(inE(x,y,4,9,2,2.2))return KB;return KW}
    for(let i=0;i<4;i++){if(y<11||y>=16)continue;const lx=legs[i]+dx[i]*(y-11)/4;if(x>=lx&&x<lx+2)return (i===1||i===3)&&y<13?'#ece4da':KW}
    if(qd(x,y,[4,8],[-1,6],te,1.15))return y<3?KB:y<5?KO:KB;
    return 0},OL)}
const KITTY=[0,1,2,3].map(kittyWalk);
const KITTY_L=KITTY.map(flip);
const KITTY_SIT=spr(16,18,(x,y)=>{const X=x|0,Y=y|0;
  if((X===6||X===9)&&Y===5)return KE;if((X===7||X===8)&&Y===7)return KP;
  if(inT(x,y,[3,4],[3.6,.4],[6,2.6])||inT(x,y,[10,2.6],[12.4,.4],[13,4]))return (inT(x,y,[3.8,3.4],[4,1.6],[5.4,2.8])||inT(x,y,[10.6,2.8],[12,1.6],[12.2,3.4]))?KP:KT;
  if(inE(x,y,8,5.6,4.8,4.2)){if(y<3.6&&(X===7||X===9))return KT2;return y>7?KW:KT}
  if(qd(x,y,[12,16.6],[15.6,16],[15,11],1.1))return KB;
  if(inE(x,y,8,13,5,5)){if(inE(x,y,11.4,11.4,2.2,2.6))return KO;if(inE(x,y,4.4,12.4,1.8,2.6))return KB;return KW}
  if(inE(x,y,6,17.3,1.6,.8)||inE(x,y,10,17.3,1.6,.8))return KW;return 0},OL);
const KITTY_SLEEP=spr(28,14,(x,y)=>{const X=x|0,Y=y|0;
  if((X===19||X===20||X===23||X===24)&&Y===8)return '#4a2c3c';if(X===25&&Y===10)return KP;
  if(inE(x,y,24,12.4,2,1.1))return KW;
  if(inT(x,y,[18,5.8],[18.6,2],[21,4.6])||inT(x,y,[22.4,4.4],[24.6,2],[25.2,6]))return (inT(x,y,[18.7,5],[18.9,3.2],[20.2,4.6])||inT(x,y,[23,4.6],[24.4,3.2],[24.7,5.4]))?KP:KT;
  if(inE(x,y,21.8,8.6,4.7,4)){if(y<6&&(X===21||X===23))return KT2;return y>9.4?KW:KT}
  if(qd(x,y,[2.5,9],[7,15.6],[19,12.8],1.25))return X<8?KB:X<13?KO:KW;
  if(inE(x,y,12.5,8.8,11,4.9)){if(y>11.4)return KW;if(inE(x,y,8,6.6,4,2.4))return KO;if(inE(x,y,14.5,6.4,3,2))return KB;if(inE(x,y,4,9,2.2,2.6))return KB;return KW}
  return 0},OL);

/* ---- Johan y Ale caminando (de perfil, mirando a la derecha) ---- */
const SK='#e4ad86',SK2='#cf9470',HR='#2a1a20',HR2='#46303a';
function kid(her,f){const dx=[[1,-1],[0,0],[-1,1],[0,0]][f],arm=[1,0,-1,0][f];
  const top=her?'#ffb3cf':'#e2384e',top2=her?'#f08cb4':'#b5283c',pants=her?SK:'#3e4068',shoe=her?'#c9a6ff':'#f3eeee';
  return spr(13,25,(x,y)=>{const X=x|0,Y=y|0;
    if(X===9&&Y===7)return '#2a1a20';if(X===10&&Y===9)return '#f59aa8';
    if(her&&inE(x,y,5.2,3.2,1.3,1.1))return '#ff7fae';
    if(inE(x,y,6.6,6.8,4.7,5)){if(y<4.4||x<4.6||(y<5.6&&x<9.4&&(X+Y)%3===0))return (Y===2&&X>5)?HR2:HR;return x<5.4?SK2:SK}
    if(Y===12&&X>=6&&X<=7)return SK;
    const ax=6+arm*(y-12)/3;if(y>=12.5&&y<17&&x>=ax&&x<ax+1.6)return y>16?SK:top2;
    if(her){if(y>=12&&y<20){const hw=2.7+(y-12)*.42;if(Math.abs(x-6.4)<=hw)return x<4.6||Y===19?top2:top}}
    else if(y>=12&&y<18.5&&x>=3.2&&x<9.8)return x<4.4?top2:(Y===17?top2:top);
    if(her&&inE(x,y,3.6,12,2,5.4))return HR;
    for(let i=0;i<2;i++){const by=her?19.5:18.5;if(y<by||y>=23)continue;const lx=(i?6.8:4.4)+dx[i]*(y-by)/3.5;if(x>=lx&&x<lx+1.8)return i?pants:(her?SK2:'#30325a')}
    for(let i=0;i<2;i++){const lx=(i?6.8:4.4)+dx[i]*1.1;if(y>=23&&y<25&&x>=lx-.2&&x<lx+2.6)return shoe}
    return 0},'#24161d')}
const JOHAN=[0,1,2,3].map(f=>kid(false,f)),ALE=[0,1,2,3].map(f=>kid(true,f));

/* ---- Los dos sentados de espaldas, abrazados ---- */
const PAREJA=spr(27,19,(x,y)=>{const X=x|0,Y=y|0;
  if(inE(x,y,18.2,2.4,1.3,1.1))return '#ff7fae';
  if(inE(x,y,7.6,5,4.4,4.6))return (Y===2&&X>5&&X<9)?HR2:HR;
  if(inE(x,y,17.4,6,4.2,4.4))return (Y===3&&X>15&&X<19)?HR2:HR;
  if(qd(x,y,[10.4,12],[15,9.6],[20.4,11.6],1.1))return '#c9303f';
  if(inE(x,y,17.4,11.6,4.6,6.6)&&y<15.4)return HR;
  if(inE(x,y,18,15.6,5.6,4.6)&&y<18.6)return Y>=17?'#f08cb4':'#ffb3cf';
  if(inE(x,y,7.8,14.6,6,6)&&y>9&&y<18.6)return Y>=17||X<4?'#b5283c':'#e2384e';
  return 0},'#24161d');

/* ---- Corazones y destellos ---- */
const HEART=spr(7,6,(x,y)=>{const r=[".aa.aa.","abaaaaa","aaaaaaa",".aaaaa.","..aaa..","...a..."][y|0][x|0];return r==='a'?'#ff6f9f':r==='b'?'#ffd6e6':0});

/* ---- Johan y Ale caminando de espaldas (para seguir senderos) ---- */
function kidBack(her,f){const lift=[[0,1.4],[0,0],[1.4,0],[0,0]][f],sw=[1,0,-1,0][f];
  const top=her?'#ffb3cf':'#e2384e',top2=her?'#f08cb4':'#b5283c',pants=her?SK:'#3e4068',shoe=her?'#c9a6ff':'#f3eeee';
  return spr(13,25,(x,y)=>{const X=x|0,Y=y|0;
    if(her&&inE(x,y,6.5,1.9,1.8,1.1))return '#ff7fae';
    if(inE(x,y,6.5,6.6,4.7,4.9))return (Y===3&&X>4&&X<8)?HR2:HR;
    if(her&&inE(x,y,6.5,12.2,4,5.6)&&y<17)return (X===6&&Y>11)?HR2:HR;
    if((Y===7||Y===8)&&(X===1||X===11))return SK;
    for(const [ax,s] of [[1.9,1],[9.9,-1]]){const xx=ax+s*sw*.3;if(y>=12&&y<17&&x>=xx&&x<xx+1.3)return y>=16?SK:top2}
    if(her){if(y>=11.5&&y<20){const hw=2.7+(y-11.5)*.42;if(Math.abs(x-6.5)<=hw)return Y===19?top2:top}}
    else if(y>=11.5&&y<18.5&&x>=3.2&&x<9.8)return (Y<13&&x>4.4&&x<8.6)?top2:(Y===17?top2:top);
    for(let i=0;i<2;i++){const by=her?19.5:18.5,lx=i?7:4.2,end=23-lift[i];if(y>=by&&y<end&&x>=lx&&x<lx+1.8)return her?(i?SK:SK2):pants;if(y>=end&&y<end+2&&x>=lx-.3&&x<lx+2.2)return shoe}
    return 0},'#24161d')}
const JOHAN_B=[0,1,2,3].map(f=>kidBack(false,f)),ALE_B=[0,1,2,3].map(f=>kidBack(true,f));
const ALE_L=ALE.map(flip);
/* abrazo: Johan mirando a la derecha y Ale mirando a la izquierda, juntitos */
const ABRAZO=(()=>{const [c,g]=mk(26,27);g.drawImage(JOHAN[1],0,0);g.drawImage(ALE_L[1],8,0);g.fillStyle='#b5283c';g.fillRect(11,14,4,2);g.fillStyle='#e4ad86';g.fillRect(15,14,1,2);g.fillStyle='#f08cb4';g.fillRect(9,15,3,2);return c})();
/* Kitty sentada de espaldas */
const KITTY_BACK=spr(15,17,(x,y)=>{const X=x|0,Y=y|0;
  if(inT(x,y,[2.6,4],[3.4,.2],[6,2.4])||inT(x,y,[9,2.4],[11.6,.2],[12.4,4]))return KT;
  if(inE(x,y,7.5,5,4.6,4)){if((X===6||X===8)&&Y<6)return KT2;if(Y===4&&(X===4||X===10))return KT2;return KT}
  if(qd(x,y,[10,15.6],[14.4,15.4],[13.6,11],1.1))return y<13?KB:KO;
  if(inE(x,y,7.5,12,5.2,5)&&y<16.6){if(inE(x,y,5,11,2.6,3))return KO;if(inE(x,y,10,10.6,2,2.4))return KB;return KW}
  return 0},OL);
/* pez saltando */
const PEZ=spr(8,4,(x,y)=>{const X=x|0,Y=y|0;if(X===6&&Y===1)return '#2a1a20';if(inT(x,y,[0,0],[0,4],[2.2,2]))return '#ff9a5a';if(inE(x,y,5,2,3,1.7))return Y>=2?'#ffd2b0':'#ffad70';return 0},'#5a3040');

/* de pie de espaldas, de la mano y ella apoyando la cabeza en él */
const PAREJA_PIE=(()=>{const [c,g]=mk(25,27);g.drawImage(JOHAN_B[1],0,0);g.drawImage(ALE_B[1],10,1);g.fillStyle='#e4ad86';g.fillRect(11,16,3,1);return c})();
/* bailando: frente a frente tomados de las manos */
const BAILE=[0,1].map(k=>{const [c,g]=mk(26,27);g.drawImage(JOHAN[1],0,k);g.drawImage(ALE_L[1],10,1-k);g.fillStyle='#e4ad86';g.fillRect(10,13+k,4,1);g.fillStyle='#b5283c';g.fillRect(8,13+k,2,1);g.fillStyle='#f08cb4';g.fillRect(14,13+k,2,1);return c});
/* acostados cabeza con cabeza, señalando el cielo */
const ACOSTADOS=spr(42,13,(x,y)=>{const X=x|0,Y=y|0;
  if(qd(x,y,[15,8],[17,4],[20.4,1.4],.6))return '#e4ad86';if(qd(x,y,[27,8],[25,4],[21.6,1.4],.6))return '#e4ad86';
  if(X===17&&Y===6)return '#2a1a20';if(X===25&&Y===6)return '#2a1a20';if(inE(x,y,24.4,5.3,1,.7))return '#ff7fae';
  if(inE(x,y,18,8,3.7,3.6))return (x>18.6||y>9.4)?HR:SK;
  if(inE(x,y,24,8,3.7,3.6))return (x<23.4||y>9.4)?HR:SK;
  if(inE(x,y,25,10.6,5.5,1.6))return HR;
  if(x>=5&&x<14.6&&y>=6.2&&y<11)return y<7.2?'#b5283c':'#e2384e';
  if(x>=0.6&&x<5&&y>=7.2&&y<10.6)return '#3e4068';if(x<.6+1&&y>=6.4&&y<10.6&&x>=0)return '#f3eeee';
  if(x>=27.6&&x<36&&y>=6.2&&y<11)return y<7.2?'#f08cb4':'#ffb3cf';
  if(x>=36&&x<40.6&&y>=7.6&&y<10.2)return SK;if(x>=40.6&&x<42&&y>=6.8&&y<10.6)return '#c9a6ff';
  return 0},'#24161d');
/* Kitty grande y detallada (sentada de frente), con ojos abiertos y cerrados */
function kittyBig(closed){return spr(40,44,(x,y)=>{const X=x|0,Y=y|0;
  const eye=(cx)=>{if(!inE(x,y,cx,12.6,3.1,2.3))return null;if(closed)return Math.abs(y-13)<.6?'#2a1d22':KT;if(!inE(x,y,cx,12.6,2.4,1.7))return '#2a1d22';if(inE(x,y,cx,12.6,.7,1.6))return '#151014';if((X===Math.round(cx-1))&&Y===11)return '#ffffff';return y>12.8?'#a3b23a':'#cfd95a'};
  let e=eye(14.4);if(e)return e;e=eye(25.6);if(e)return e;
  if(inT(x,y,[18.6,15.8],[21.4,15.8],[20,17.4]))return '#e8899a';if((X===20&&Y===18)||(Y===19&&(X===18||X===19||X===21||X===22)))return '#5a3a40';
  if(inT(x,y,[8.4,8.6],[10.2,.4],[16.4,4.6])||inT(x,y,[23.6,4.6],[29.8,.4],[31.6,8.6]))return (inT(x,y,[10,7],[10.8,2.2],[14.6,4.8])||inT(x,y,[25.4,4.8],[29.2,2.2],[30,7]))?'#f2a7b5':KT2;
  if(inE(x,y,20,12.8,12.2,10.4)){if(inE(x,y,20,18.4,6.8,4.6))return y>20.5?'#ece4da':KW;if(inE(x,y,20,9.4,1.5,5.2))return '#efe6da';
    if((X===17||X===23)&&Y>=3&&Y<=8)return KT2;if((X===19||X===21)&&Y>=2&&Y<=5)return KT2;
    if((Y===14||Y===16)&&(X<10||X>30))return KT2;if((Y===8)&&(X===11||X===29))return KT2;return (X+Y)%7===0?'#8c7868':KT}
  if(qd(x,y,[30,41],[38.4,40],[36.8,29],1.7))return y<33?KB:KO;
  if(inE(x,y,20,33,12.4,11.6)&&y>21){if(inE(x,y,20,29,6.4,7.6))return KW;if(inE(x,y,10.4,31,4.6,6.4))return (X+Y)%6===0?KO2:KO;if(inE(x,y,30,32,4,6))return KB;if(inE(x,y,12,39,3,2.4))return KB;
    if(inE(x,y,15,41.4,3.4,2.2)||inE(x,y,25,41.4,3.4,2.2))return (X===14||X===16||X===24||X===26)&&Y===42?'#ddd4ca':KW;return y>37?'#ece4da':KW}
  return 0},'#1a0f14')}
const KITTY_BIG=[kittyBig(false),kittyBig(true)];

window.PJ={KITTY,KITTY_L,KITTY_SIT,KITTY_SLEEP,KITTY_BACK,JOHAN,ALE,ALE_L,JOHAN_B,ALE_B,ABRAZO,PAREJA,PAREJA_PIE,BAILE,ACOSTADOS,KITTY_BIG,HEART,PEZ,flip};
})();
