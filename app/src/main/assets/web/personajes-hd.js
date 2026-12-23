/* Johan, Ale y Kitty en pixel art HD (el doble de detalle), basados en sus fotos.
   Johan: pelo negro abundante con flequillo desordenado, bigotito; polerón rojo, jean oscuro, zapatillas blancas.
   Ale: pelo largo castaño oscuro, ondulado en las puntas; lentes cat-eye rojos; collar con argollita;
        suéter tejido rosado, jean ancho clarito, zapatitos con adornos; lacito rosado.
   Kitty: calicó; cara atigrada con franja blanca entre los ojos, pecho y patas blancas,
          manchas grandes naranja y negra; ojos verde amarillento. */
(function(){
const {spr,pegar,voltear}=window.HD,PJ=window.PJ;
const inE=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
function inT(x,y,a,b,c){const s=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]);const P=[x,y],d1=s(P,a,b),d2=s(P,b,c),d3=s(P,c,a);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))}
function qd(x,y,p0,p1,p2,th){for(let i=0;i<=40;i++){const t=i/40,u=1-t,qx=u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],qy=u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1];if((x-qx)**2+(y-qy)**2<=th*th)return true}return false}
const seg=(x,y,x0,y0,x1,y1,th)=>{const dx=x1-x0,dy=y1-y0,t=Math.max(0,Math.min(1,((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy||1)));return (x-x0-t*dx)**2+(y-y0-t*dy)**2<=th*th};
const fr=v=>v-Math.floor(v);
/* pelo liso: base oscura, un brillo en la coronilla y pocos mechones */
function peloJ(x,y,cx){if(Math.abs(y-(2.2-.1*(x-cx)))<.38&&x>cx-2.4&&x<cx+3)return HRJ;if(seg(x,y,cx-3,3.6,cx+3.6,2.7,.13)||seg(x,y,cx-2.4,4.6,cx+3.8,3.9,.12))return HR2;return HR}
function peloA(x,y,cx){if(Math.abs(y-(2.9+.1*(x-cx)))<.4&&Math.abs(x-cx)<2.6)return HRA2;if(y>7&&(Math.abs(x-(cx-2.2))<.17||Math.abs(x-(cx-.6))<.15))return HRA;if(y>12&&fr(x*.8)<.12)return HRA;return HR2}
const OL='#24161d',SK='#efbc98',SK2='#d9a07c',SK3='#c98b69',BL='#f5a3a6';
const HR='#221418',HR2='#36232b',HRJ='#3d2c38',HRA='#4e3134',HRA2='#6a4440';
const GL='#e0306a',GLD='#a81f4c',GOLD='#e8b84a';
const C={J:{top:'#e2384e',top2:'#b5283c',top3:'#ff7484',pants:'#383d72',pants2:'#2a2e58',pants3:'#4a5090',shoe:'#f7f3f3',sole:'#c8bfc5',acc:'#e2384e'},
         S:{top:'#d8283e',top2:'#a31c30',top3:'#ff5d70',pants:'#c8243a',pants2:'#9a1a2d',pants3:'#e84a5c',shoe:'#2a2024',sole:'#141014',acc:'#2a2024'},
         A:{top:'#ffb6d0',top2:'#f08cb4',top3:'#ffd6e5',pants:'#aac6ec',pants2:'#8ca9d8',pants3:'#c4d8f4',shoe:'#fff6fa',sole:'#e8cfdc',acc:'#ff86b2'}};

/* ===================== De perfil (mirando a la derecha), 13x25 ===================== */
function lado(her,f,ang,o){o=o||{};const S=o.santa,c=S?C.S:(her?C.A:C.J),dx=[[1,-1],[0,0],[-1,1],[0,0]][f],sw=ang!=null?ang:[1,0,-1,0][f]*.42,larg=ang!=null?4.6:4.2;
  return spr(13,25,(x,y)=>{
    const enCabeza=inE(x,y,6.6,6.8,4.6,4.9)||inE(x,y,11.1,8.4,.6,.75);
    /* --- Santa con brazo en pose: el brazo va delante de la barba --- */
    if(S&&ang!=null){const ax=6.6+Math.sin(sw)*larg,ay=12.9+Math.cos(sw)*larg;
      if(inE(x,y,ax,ay,.66,.66))return SK;
      if(inE(x,y,ax-Math.sin(sw)*.95,ay-Math.cos(sw)*.95,.78,.78))return '#f6f1ea';
      if(seg(x,y,6.6,13,ax-Math.sin(sw)*.5,ay-Math.cos(sw)*.5,.72)&&y<12.4)return x<6.4?c.top2:c.top;}
    /* --- Santa: gorro, barba y bigote --- */
    if(S){
      if(inE(x,y,1.3,2.5,1.05,1.05))return inE(x,y,1.0,2.2,.4,.4)?'#ffffff':'#e8e0d8';
      if(y>=3.25&&y<4.55&&x>1.9&&x<11.3&&(enCabeza||y<4.2))return y<3.6?'#ffffff':(y>4.2?'#ddd3ca':'#f6f1ea');
      if(inT(x,y,[2.4,3.4],[10.8,3.4],[1.7,1.9])||inT(x,y,[2.4,3.4],[6.8,.6],[10.8,3.4])||qd(x,y,[2.2,3],[3.5,.5],[6.6,.9],.9))return (x<4.6||y>2.9)?'#a31c30':(x>8.6?'#ff5d70':'#d8283e');
      if(enCabeza&&x>7.4&&y>8.9&&inE(x,y,9.2,10.9,2.9,2.4))return (y>11.6||x<8.2)?'#e6ddd2':'#fbf7f1';
      if(seg(x,y,9.3,9.55,11.3,9.35,.42))return '#fbf7f1';
      if(y>11&&y<13.4&&x>6.4&&x<11&&inE(x,y,8.6,11.2,2.6,2.2))return y>12.6?'#ddd3ca':'#f6f1ea';}
    /* --- cara --- */
    if(enCabeza&&x>6.2&&y>5.2&&y<11.6){
      if(her){ /* lentes cat-eye */
        if(seg(x,y,5.95,7.55,8.25,7.35,.15))return GLD;
        const ring=inE(x,y,9.55,7.45,1.3,1.05)&&!inE(x,y,9.55,7.5,.88,.66);if(ring)return y<7.1?GL:GLD;
        if(inE(x,y,9.55,7.5,.88,.66)&&!inE(x,y,9.45,7.45,.4,.72))return inE(x,y,9.95,7.15,.25,.18)?'#ffffff':'#f7d2dc';
        if(seg(x,y,9.1,6.85,10.3,6.65,.13))return OL;}
      if(inE(x,y,9.45,7.45,.4,.72))return inE(x,y,9.35,7.05,.16,.2)?'#ffffff':'#24161d';
      if(!her&&seg(x,y,8.4,5.95,10.4,5.6,.28))return HR;
      if(her&&seg(x,y,8.6,5.85,10.2,5.65,.13))return HR2;
      if(inE(x,y,9.7,9.05,.75,.42))return BL;
      if(her&&inE(x,y,10.55,10.15,.48,.27))return '#e0607a';
      if(!her&&seg(x,y,10.15,9.6,11.15,9.5,.17))return '#6b4a40';
      if(!her&&seg(x,y,10.3,10.25,10.95,10.2,.12))return '#a8605a';}
    /* --- pelo --- */
    if(her){
      if(inE(x,y,4.6,2.6,1.15,.85)||inE(x,y,2.95,2.4,1.05,.75))return inE(x,y,3.8,2.5,.45,.45)?'#e05a8a':'#ff7fae';
      const largo=(x>.8&&x<6.3&&y>5&&y<16.4+.7*Math.sin(x*2.3)&&inE(x,y,3.6,10.4,3.4,7.4));
      const flequillo=qd(x,y,[5.6,2.4],[9.4,2.2],[11,5.4],.95);
      const arriba=enCabeza&&(y<4.7+.35*Math.sin(x*3.2)||x<5.5);
      if(largo||flequillo||arriba)return peloA(x,y,5.6);
    }else{
      const puntas=inE(x,y,7.4,2.6,4.1,1.8)||qd(x,y,[6,1.3],[10.4,.9],[11.6,4.1],.95);
      const flequillo=enCabeza&&x>6.6&&x<11.6&&y<4.7+.25*(x-6.6);
      const arriba=enCabeza&&(y<4.5||x<5.2||(x<7.2&&y<6.9)||(x>=6.3&&x<6.95&&y<8.6));
      if(S){if(enCabeza&&y>4.4&&(x<5.2||(x<7.2&&y<6.9)||(x>=6.3&&x<6.95&&y<8.6)))return peloJ(x,y,6.2)}
      else if(puntas||flequillo||arriba)return peloJ(x,y,6.2)}
    /* oreja */
    if(inE(x,y,5.75,7.9,.72,.98))return inE(x,y,5.85,7.95,.32,.5)?SK3:SK;
    if(enCabeza)return (y>10.3||x<6.4)?SK2:SK;
    /* cuello y collar */
    if(x>=6&&x<7.7&&y>=11.2&&y<12.6)return y<11.7?SK2:SK;
    if(her&&y>=12.35&&y<12.62&&x>=5.9&&x<8.2)return GOLD;
    if(her&&inE(x,y,7.7,13.35,.42,.42)&&!inE(x,y,7.7,13.35,.2,.2))return GOLD;
    /* brazo delantero que se balancea */
    const hx=6.6+Math.sin(sw)*larg,hy=12.9+Math.cos(sw)*larg;
    if(inE(x,y,hx,hy,.66,.66))return SK;
    if(S&&inE(x,y,hx-Math.sin(sw)*.95,hy-Math.cos(sw)*.95,.78,.78))return '#f6f1ea';
    if(seg(x,y,6.6,13,hx-Math.sin(sw)*.5,hy-Math.cos(sw)*.5,.72))return x<6.4?c.top2:(her&&fr((x+y)*1.4)<.25?c.top3:c.top);
    /* cuerpo */
    if(her){if(y>=12&&y<17.6){const hw=2.75+(y-12)*.24;if(Math.abs(x-6.5)<=hw){if(y>17)return c.top2;if(x<4.3)return c.top2;return (fr(x*1.1)<.16&&y>12.8?c.top3:c.top)}}}
    else if(y>=12&&y<18.7&&x>=3.2&&x<9.8){
      if(inE(x,y,4.3,12.5,1.6,1.1))return c.top2;
      if(S){if(y>=15.5&&y<16.6)return (x>7.4&&x<8.9)?(inE(x,y,8.15,16.05,.45,.32)?'#a31c30':'#e8b84a'):'#2a2024';
        if(y>=17.7)return x<4.3?'#ddd3ca':'#fbf7f1';
        if(x>7.9&&x<8.6&&y<15.5)return '#fbf7f1'}
      else{if(y>=12.7&&y<14.8&&(Math.abs(x-8.75)<.14||Math.abs(x-9.3)<.14))return '#fff1f1';
      if(y>=16.1&&y<16.36&&x>6&&x<9.4)return c.top2;}
      if(y>18.1||x<4.3)return c.top2;if(x>8.3&&y<15.2)return c.top3;return c.top}
    /* sentado de perfil: muslos hacia adelante y pantorrillas hacia abajo */
    if(o.sent){const by=her?17.6:18.7;
      if(y>=by&&y<by+2.3&&x>=3.4&&x<11.4)return (y>by+1.6||x<4.2)?c.pants2:c.pants;
      if(x>=9.2&&x<11.3&&y>=by+2.3&&y<23)return x>10.8?c.pants3:c.pants;
      if(y>=23&&y<25&&x>=9&&x<12.6){if(y>24.35)return c.sole;if(!her&&!S&&y<23.5&&x>10.8)return c.acc;if(her&&inE(x,y,11.4,23.7,.32,.32))return c.acc;return c.shoe}
      return 0}
    /* piernas */
    const by=her?17.6:18.7;
    for(let i=0;i<2;i++){if(y<by||y>=23)continue;const lx=(i?6.9:4.3)+dx[i]*(y-by)/4,wd=her?2.1+(y-by)*.12:1.85;
      if(x>=lx&&x<lx+wd){if(i===0)return c.pants2;return x>lx+wd-.5?c.pants3:c.pants}}
    for(let i=0;i<2;i++){const lx=(i?6.9:4.3)+dx[i]*1.3;if(y>=23&&y<25&&x>=lx-.3&&x<lx+2.9){if(y>24.35)return c.sole;if(her&&inE(x,y,lx+1.6,23.7,.32,.32))return c.acc;if(!her&&y<23.5&&x>lx+1.6)return c.acc;return c.shoe}}
    return 0},OL)}

/* ===================== De espaldas, 13x25 ===================== */
function espaldas(her,f,brazo){const c=her?C.A:C.J,lift=[[0,1.4],[0,0],[1.4,0],[0,0]][f],sw=[1,0,-1,0][f];
  return spr(13,25,(x,y)=>{
    if(brazo){if(inE(x,y,12.3,4.2,.7,.7))return SK;if(seg(x,y,10.4,12.6,12.2,5,.72))return x>11.4?c.top2:c.top}
    if(her&&(inE(x,y,5.4,1.9,1.15,.85)||inE(x,y,7.6,1.9,1.15,.85)))return inE(x,y,6.5,1.95,.5,.5)?'#e05a8a':'#ff7fae';
    if(her&&(seg(x,y,1.6,6.6,2.3,6.6,.2)||seg(x,y,10.7,6.6,11.4,6.6,.2)))return GL;
    const cab=inE(x,y,6.5,6.5,4.7,4.9);
    if(!her&&cab&&y>10.1&&Math.abs(x-6.5)<1.3)return SK2;
    if(!her&&(cab||inE(x,y,7.1,2.3,4.3,1.6)))return peloJ(x,y,6.5);
    if(her&&(cab||(y>6&&y<16.6+.6*Math.sin(x*2.4)&&Math.abs(x-6.5)<4-Math.max(0,y-13)*.25)))return peloA(x,y,8.6);
    if((Y=>Y)(0)===0&&(inE(x,y,1.7,7.6,.6,.9)||inE(x,y,11.3,7.6,.6,.9)))return SK;
    if(x>=5.6&&x<7.4&&y>=11&&y<12.4)return SK2;
    for(const [ax,s] of [[1.7,1],[10.1,-1]]){if(brazo&&s<0)continue;const xx=ax+s*sw*.3;if(y>=12.2&&y<17.2&&x>=xx&&x<xx+1.3)return y>=16.4?SK:(her?c.top:c.top2)}
    if(her){if(y>=11.6&&y<19.6){const hw=2.8+(y-11.6)*.4;if(Math.abs(x-6.5)<=hw)return (y>19||Math.abs(x-6.5)>hw-.7)?c.top2:((fr(x*1.1)<.16&&y>12.8?c.top3:c.top))}}
    else if(y>=11.6&&y<18.6&&x>=3.1&&x<9.9){if(inE(x,y,6.5,12.6,3,1.5))return inE(x,y,6.5,12.4,2.1,.9)?'#9a2232':c.top2;return (y>18||x<3.8||x>9.2)?c.top2:c.top}
    for(let i=0;i<2;i++){const by=her?19.6:18.6,lx=i?6.9:4.2,end=23-lift[i];if(y>=by&&y<end&&x>=lx&&x<lx+(her?2:1.85))return i?c.pants:c.pants2;
      if(y>=end&&y<end+2&&x>=lx-.3&&x<lx+2.3)return y>end+1.35?c.sole:c.shoe}
    return 0},OL)}

/* ===================== Sentados de espaldas abrazados, 27x19 ===================== */
function parejaHD(senala){return spr(27,19,(x,y)=>{
  if(senala){if(inE(x,y,13.6,1.2,.75,.75))return SK;if(seg(x,y,11.2,10.4,13.3,2.2,.75))return x>12.4?'#b5283c':'#e2384e'}
  if(inE(x,y,16.6,2,1,.75)||inE(x,y,18.6,2,1,.75))return inE(x,y,17.6,2.05,.45,.45)?'#e05a8a':'#ff7fae';
  if(seg(x,y,12.9,6.3,13.4,6.3,.2)||seg(x,y,21.4,6.3,21.9,6.3,.2))return GL;
  if(inE(x,y,7.6,5,4.4,4.6)&&y>8.7&&Math.abs(x-7.6)<1.2)return SK2;
  const jc=inE(x,y,7.6,5,4.4,4.6)||inE(x,y,8.2,1.4,4,1.5);
  if(jc)return peloJ(x,y,7.6);
  if(inE(x,y,3.2,6,.55,.8))return SK;
  if(inE(x,y,17.4,6,4.2,4.4)||(y>8&&y<15.6&&Math.abs(x-17.4)<4.2-Math.max(0,y-12)*.3))return peloA(x,y,19.4);
  if(qd(x,y,[10.4,12],[15,9.6],[20.6,11.4],1.05))return fr(x*.7)<.5?'#c9303f':'#b5283c';
  if(inE(x,y,21.2,11.6,.7,.7))return SK;
  if(inE(x,y,18,15.6,5.6,4.6)&&y<18.6)return y>=17.4?'#f08cb4':(fr(x*1.1)<.16?'#ffd6e5':'#ffb6d0');
  if(inE(x,y,7.8,14.6,6,6)&&y>9&&y<18.6){if(inE(x,y,7.8,10.8,2.8,1.4))return '#9a2232';return (y>=17.4||x<3.6)?'#b5283c':'#e2384e'}
  return 0},OL)}
const PAREJA_HD=parejaHD(false);

/* ===================== Kitty ===================== */
const W='#fbf7f1',W2='#e6ddd2',W3='#d6cabd',O='#f0a058',O2='#d4833f',O3='#f7bf86',B='#3a3035',B2='#252024',T='#a8937f',T2='#5e4d42',T3='#8a7666',T4='#c2ae98',EY='#c9d64e',EY2='#a3b63a',NO='#f2a2b0',KO='#2a1e24';
const raya=(x,y,k)=>fr(x*k)<.24;
function kWalk(f){const off=[[1.2,-1,-1.2,1],[.4,-.3,-.4,.3],[-1.2,1,1.2,-1],[-.4,.3,.4,-.3]][f],legs=[7,9.6,17.6,20],tip=[[1.6,.6],[2.4,.2],[1.6,.6],[.8,1]][f];
  return spr(29,18,(x,y)=>{
    if(inE(x,y,24.1,5.15,.6,.55))return inE(x,y,23.95,4.95,.14,.14)?'#ffffff':(inE(x,y,24.2,5.2,.38,.45)?B2:EY);
    if(inE(x,y,27.15,6.15,.42,.3))return NO;
    if(seg(x,y,26.4,7.55,27.2,7.3,.12))return T2;
    if(inT(x,y,[21.2,3.6],[21.8,.2],[23.8,2.8])||inT(x,y,[24,2.6],[25.8,.2],[26.4,3.4]))return inT(x,y,[21.9,2.9],[22.05,1.2],[23.2,2.5])?NO:T2;
    if(inE(x,y,26.2,6.9,1.5,1.1))return W;
    if(inE(x,y,23.6,5.6,3.6,3.1)){if(y>7.2)return W;if(y<4.4&&raya(x+y*.3,0,1.3))return T2;if(x<21.6&&raya(y,0,1.6))return T2;return x>25.4&&y>5.8?T4:T}
    if(inE(x,y,20.2,8.6,3,3.1)){if(x>20.5&&y>7)return W;return raya(y+x*.2,0,1.4)?T2:T3}
    if(inE(x,y,13.4,9.3,8.4,3.3)){if(y>10.6)return x>18?W:W2;
      if(inE(x,y,8.8,8.1,3.6,2.2))return y>9.2?O2:(y<7?O3:O);
      if(inE(x,y,14.6,7.4,3,1.8)||inE(x,y,5.2,9.2,1.6,1.6))return raya(x,0,.9)?B2:B;
      return y>9.8?W2:W}
    for(let i=0;i<4;i++){if(y<10.5||y>=17)continue;const lx=legs[i]+off[i]*(y-10.5)/6.5,wd=(i<2&&y<12.5)?2:1.45;if(x>=lx&&x<lx+wd)return y>=16.2?W:(i===1||i===3)?W3:W}
    if(qd(x,y,[5.6,8.6],[.6,5.6],tip,1.05))return y<2.4?B:y<4.4?(raya(x+y,0,1.3)?O2:O):(raya(x+y,0,1.1)?B2:B);
    return 0},KO,(x,y)=>(seg(x,y,27.4,7.2,29.2,6.6,.09)||seg(x,y,27.4,7.5,29.2,7.7,.09))?'#f4efe8':0)}
const K_SIT=spr(18,22,(x,y)=>{
  for(const cx of [7.1,10.9]){if(inE(x,y,cx,5.35,.9,.82)){if(inE(x,y,cx-.3,5.0,.22,.22)||inE(x,y,cx+.3,5.7,.11,.11))return '#ffffff';if(inE(x,y,cx,5.4,.62,.68))return B2;return y>5.7?EY2:EY}
    if(inE(x,y,cx+(cx<9?-.9:.9),6.9,.6,.3))return '#f6b3bf'}
  if(inT(x,y,[8.5,7],[9.5,7],[9,7.65]))return NO;if(seg(x,y,9,7.7,9,8.1,.1)||seg(x,y,9,8.1,8.5,8.35,.1)||seg(x,y,9,8.1,9.5,8.35,.1))return T2;
  if(inT(x,y,[4.4,4.4],[5,.3],[7.6,2.4])||inT(x,y,[10.4,2.4],[13,.3],[13.6,4.4]))return (inT(x,y,[5.2,3.6],[5.4,1.6],[6.9,2.6])||inT(x,y,[11.1,2.6],[12.6,1.6],[12.8,3.6]))?NO:T2;
  if(inE(x,y,9,5.6,4.6,3.9)){if(inE(x,y,9,7.7,2.5,1.5))return W;if(inE(x,y,9,4.6,.55,2.4))return W;
    if(y<4&&(seg(x,y,7.6,2.2,8.1,3.8,.18)||seg(x,y,10.4,2.2,9.9,3.8,.18)||seg(x,y,8.2,3.4,8.6,2.4,.15)||seg(x,y,9.8,3.4,9.4,2.4,.15)))return T2;
    if((x<5.6||x>12.4)&&raya(y,0,1.5))return T2;return T}
  if(qd(x,y,[13.6,20.6],[17.4,20.6],[16.4,14.2],1.05))return y<16?(raya(y,0,1.2)?B2:B):O;
  if(x>=8.4&&x<9.6&&y>=13.4&&y<20.4)return W3;
  if(x>=6.4&&x<8.4&&y>=12&&y<20.4)return W;if(x>=9.6&&x<11.6&&y>=12&&y<20.4)return W2;
  if(inE(x,y,7.4,20.6,1.5,.9)||inE(x,y,10.6,20.6,1.5,.9))return (seg(x,y,7.4,20.2,7.4,21.3,.1)||seg(x,y,10.6,20.2,10.6,21.3,.1))?W3:W;
  if(inE(x,y,9,11.2,3.6,3.6))return W;
  if(inE(x,y,9.6,16.4,6.4,5)&&y>10.4){if(inE(x,y,4.4,16,2.7,3.7))return x<3.2?O2:(y<14?O3:O);if(inE(x,y,14.2,15.2,2.3,3.1))return raya(y,0,1)?B2:B;if(y<13&&(x<4.6||x>13.4))return T3;return y>19?W2:W}
  return 0},KO,(x,y)=>(seg(x,y,6.4,7.6,4.2,7.2,.09)||seg(x,y,6.4,8,4.2,8.3,.09)||seg(x,y,11.6,7.6,13.8,7.2,.09)||seg(x,y,11.6,8,13.8,8.3,.09))?'#f4efe8':0);
const K_BACK=spr(16,20,(x,y)=>{
  if(inT(x,y,[3.4,4.8],[4.2,.4],[6.8,2.8])||inT(x,y,[9.2,2.8],[11.8,.4],[12.6,4.8]))return T2;
  if(inE(x,y,8,5.4,4.6,3.7)){if(raya(x*.9,0,1.1)&&y<7)return T2;if(raya(y,0,1.6)&&(x<5||x>11))return T2;return y>7.6?T3:T}
  if(qd(x,y,[11.6,19.2],[15.6,19.6],[15,14.6],1.1))return y<16.4?(raya(y,0,1.1)?B2:B):O;
  if(inE(x,y,8,9.4,3.2,2))return raya(x,0,1)?T2:T3;
  if(inE(x,y,8,14.6,6,5.4)&&y>8.6){if(x>=7.2&&x<=8.8&&y<12.4)return T2;if(inE(x,y,4.8,13.6,2.7,3.7))return x<3.4?O2:(y<12?O3:O);if(inE(x,y,11.2,12.6,2.2,2.8))return raya(y,0,1)?B2:B;return y>18?W2:W}
  return 0},KO);
const K_SLEEP=spr(27,13,(x,y)=>{
  if(qd(x,y,[18.9,7.1],[19.6,7.75],[20.3,7.1],.13)||qd(x,y,[22,7.1],[22.7,7.75],[23.4,7.1],.13))return T2;
  if(inT(x,y,[20.85,8.35],[21.75,8.35],[21.3,8.9]))return NO;
  if(seg(x,y,21.3,8.9,21.3,9.4,.09))return T2;
  if(inT(x,y,[17.6,5],[18.2,1.6],[20.4,3.8])||inT(x,y,[21.6,3.6],[23.6,1.6],[24.2,5.2]))return inT(x,y,[18.3,4.4],[18.5,2.8],[19.7,3.8])?NO:T2;
  if(inE(x,y,21,7.4,3.9,3.4)){if(inE(x,y,21.3,9.3,2.1,1.5))return W;if(inT(x,y,[21.3,4.9],[20.7,8.2],[21.9,8.2]))return W;if(y<5.2&&(seg(x,y,20.4,4.1,20.6,5.2,.13)||seg(x,y,22.2,4.1,22,5.2,.13)))return T2;if(x>23.6&&y>7)return T4;return T}
  if(qd(x,y,[2.6,8.4],[7,13.6],[18,11.4],1.15))return x<8?B:x<13?(y>10?O2:O):W;
  if(inE(x,y,12,7.6,10.4,4.6)){if(y>10.4)return W2;if(inE(x,y,7.6,6,4,2.5))return y>7.4?O2:(y<5?O3:O);if(inE(x,y,13.8,5.4,3,1.9)||inE(x,y,3.6,8.4,2,2.4))return raya(x,0,1)?B2:B;return y>9.4?W2:W}
  return 0},KO);

/* ---- Kitty echada como panecito (cabeza arriba, patitas recogidas) y estirándose ---- */
const K_LOAF=spr(24,14,(x,y)=>{
  if(inE(x,y,19.6,5.6,.5,.45))return inE(x,y,19.45,5.45,.13,.13)?'#ffffff':(inE(x,y,19.7,5.65,.3,.38)?B2:EY);
  if(inE(x,y,22.55,6.75,.4,.3))return NO;
  if(inT(x,y,[16.6,4.2],[17.2,.8],[19.2,3.4])||inT(x,y,[19.4,3.2],[21.2,.8],[21.8,4]))return inT(x,y,[17.3,3.5],[17.45,1.8],[18.6,3.1])?NO:T2;
  if(inE(x,y,21.6,7.5,1.5,1.1))return W;
  if(inE(x,y,19,6.2,3.6,3.1)){if(y>7.8)return W;if(y<4.6&&raya(x,0,1.3))return T2;return x>20.8&&y>6.2?T4:T}
  if(inE(x,y,20.6,12.3,2.6,1.3))return W;
  if(qd(x,y,[3,12.6],[8,14.2],[17,13.2],1.05))return x<7?B:O;
  if(inE(x,y,11,9.4,8.6,4.2)){if(y>11.6)return W2;if(inE(x,y,7.4,7.8,3.6,2.3))return y>9.2?O2:(y<7?O3:O);if(inE(x,y,12.8,7.2,2.8,1.7)||inE(x,y,4,9.4,1.6,1.9))return B;return x>16?W:W}
  return 0},KO);
const K_STRETCH=spr(30,15,(x,y)=>{
  if(inE(x,y,25.6,8.9,.5,.4))return inE(x,y,25.45,8.75,.13,.13)?'#ffffff':(inE(x,y,25.7,8.95,.3,.33)?B2:EY);
  if(inE(x,y,28.4,10.1,.4,.3))return NO;
  if(inT(x,y,[22.6,7.6],[23.4,4.4],[25.2,6.8])||inT(x,y,[25.4,6.6],[27.2,4.4],[27.8,7.4]))return T2;
  if(inE(x,y,27.6,10.8,1.4,1))return W;
  if(inE(x,y,25,9.4,3.5,2.9)){if(y>11)return W;if(y<7.8&&raya(x,0,1.3))return T2;return T}
  if(y>=12.6&&y<14.4&&x>=21&&x<29.4)return x>27.8?W:(y<13.2?W2:W);
  if(qd(x,y,[5,6.6],[1.6,1.6],[4.6,.2],1))return y<2.2?B:O;
  for(const lx of [5.2,7.4]){if(x>=lx&&x<lx+1.6&&y>=8&&y<14.4)return y>13.4?W:W2}
  if(seg(x,y,6.4,6.6,21.6,11.4,3.2)){const k=(x-6)/16;if(seg(x,y,7,6.8,11,8,2))return k<.3?B:O;if(y>9.8+k*2.6)return W2;return seg(x,y,13,8.6,17,10,1.6)?B:W}
  return 0},KO);
const KLOW=(w,h,hi)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return pegar(c,hi)};
PJ.KITTY_LOAF=KLOW(26,16,K_LOAF);PJ.KITTY_LOAF_L=KLOW(26,16,voltear(K_LOAF));PJ.KITTY_STRETCH=KLOW(32,17,K_STRETCH);PJ.KITTY_STRETCH_L=KLOW(32,17,voltear(K_STRETCH));

/* ---- Guion de Kitty: pasos que se encadenan sin saltos bruscos ----
   pasos: {k:'caminar'|'correr'|'saltar', a:[x,y], b:[x,y], d}  {k:'sentar'|'espalda'|'echar'|'dormir'|'estirar', p:[x,y], d, izq}
          {k:'accion', p, d, fn:(g,k,p,t)=>pos}   (p = punto de los pies, abajo al centro) */
function kittyGuion(pasos){const total=pasos.reduce((s,f)=>s+f.d,0);
  return {total,draw(g,t,tc,o){o=o||{};let r=((tc%total)+total)%total,f=pasos[0],i=0;for(;i<pasos.length;i++){if(r<pasos[i].d){f=pasos[i];break}r-=pasos[i].d}const k=r/f.d;
    const dib=(sp,x,y,yo)=>{g.drawImage(sp,Math.round(x-sp.width/2),Math.round(y-sp.height+1+(yo||0)))};let x,y;
    if(f.k==='caminar'||f.k==='correr'||f.k==='saltar'){const [ax,ay]=f.a,[bx,by]=f.b,izq=bx<ax;x=ax+(bx-ax)*k;y=ay+(by-ay)*k;
      if(f.k==='saltar'){const yo=-Math.sin(Math.PI*k)*(f.alto||12);dib((izq?PJ.KITTY_L:PJ.KITTY)[1],x,y,yo);y+=yo}
      else dib((izq?PJ.KITTY_L:PJ.KITTY)[(t*(f.k==='correr'?14:8)|0)%4],x,y,f.k==='correr'?-Math.abs(Math.sin(t*14))*1.5:0)}
    else{[x,y]=f.p;const izq=!!f.izq;
      if(f.k==='sentar')dib(PJ.KITTY_SIT,x,y);else if(f.k==='espalda')dib(PJ.KITTY_BACK,x,y);
      else if(f.k==='echar')dib(k<.45?PJ.KITTY_SIT:(izq?PJ.KITTY_LOAF_L:PJ.KITTY_LOAF),x,y,k<.45?k*3:0);
      else if(f.k==='loaf')dib(izq?PJ.KITTY_LOAF_L:PJ.KITTY_LOAF,x,y);
      else if(f.k==='dormir'){const sp=PJ.KITTY_SLEEP;g.save();g.translate(x,y);if(izq)g.scale(-1,1);g.drawImage(sp,-sp.width/2,-sp.height+1);g.restore();
        if(!o.sinZ&&(t*.6%2)<1.2){g.globalAlpha=.7;g.fillStyle='#fff';g.font='5px Nunito';g.fillText('z',x+(izq?-12:8)+(t*.6%2)*3,y-12-(t*.6%2)*5);g.globalAlpha=1}}
      else if(f.k==='estirar'){const sp=k<.2||k>.85?(izq?PJ.KITTY_LOAF_L:PJ.KITTY_LOAF):(izq?PJ.KITTY_STRETCH_L:PJ.KITTY_STRETCH);dib(sp,x,y)}
      else if(f.k==='accion'){const r2=f.fn(g,k,f.p,t,r);if(r2){x=r2[0];y=r2[1]}}}
    this.pos=[x,y-8];this.paso=f;this.k=k;return this.pos}}}
window.KittyGuion=kittyGuion;

/* ===================== Pegar versiones HD a los sprites existentes ===================== */
['JOHAN','ALE'].forEach((k,her)=>PJ[k].forEach((s,f)=>pegar(s,lado(!!her,f))));
['JOHAN_B','ALE_B'].forEach((k,her)=>PJ[k].forEach((s,f)=>pegar(s,espaldas(!!her,f))));
PJ.ALE_L.forEach((s,f)=>pegar(s,voltear(PJ.ALE[f]._hd)));
pegar(PJ.PAREJA,PAREJA_HD);
PJ.KITTY.forEach((s,f)=>pegar(s,kWalk(f)));PJ.KITTY_L.forEach((s,f)=>pegar(s,voltear(PJ.KITTY[f]._hd)));
pegar(PJ.KITTY_SIT,K_SIT);pegar(PJ.KITTY_BACK,K_BACK);pegar(PJ.KITTY_SLEEP,K_SLEEP);
/* composiciones: se rearman con las piezas HD */
function comp(low,parts){const c=document.createElement('canvas');c.width=low.width*2;c.height=low.height*2;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  for(const p of parts){if(p.img)g.drawImage(p.img._hd,p.x*2,p.y*2);else{g.fillStyle=p.c;g.fillRect(p.r[0]*2,p.r[1]*2,p.r[2]*2,p.r[3]*2)}}return pegar(low,c)}
comp(PJ.PAREJA_PIE,[{img:PJ.JOHAN_B[1],x:0,y:0},{img:PJ.ALE_B[1],x:10,y:1},{c:SK,r:[11,16,3,1]}]);
PJ.BAILE.forEach((s,k)=>comp(s,[{img:PJ.JOHAN[1],x:0,y:k},{img:PJ.ALE_L[1],x:10,y:1-k},{c:SK,r:[10,13+k,4,1]},{c:'#b5283c',r:[8,13+k,2,1]},{c:'#f08cb4',r:[14,13+k,2,1]}]));
comp(PJ.ABRAZO,[{img:PJ.JOHAN[1],x:0,y:0},{img:PJ.ALE_L[1],x:8,y:0},{c:'#b5283c',r:[11,14,4,2]},{c:SK,r:[15,14,1,2]},{c:'#f08cb4',r:[9,15,3,2]}]);
/* sentado de espaldas (para ventanas, bancas): 13x19 */
function sentado(her,lean,brazo){const c=her?C.A:C.J,hcx=6.5-(her?lean*1.6:0),hcy=5.4+(her?lean*.9:0);
  return spr(13,19,(x,y)=>{
    if(her&&(inE(x,y,hcx-1.1,.9,1.05,.78)||inE(x,y,hcx+1.1,.9,1.05,.78)))return inE(x,y,hcx,.95,.45,.45)?'#e05a8a':'#ff7fae';
    if(her&&(seg(x,y,hcx-4.9,5.6,hcx-4.3,5.6,.2)||seg(x,y,hcx+4.3,5.6,hcx+4.9,5.6,.2)))return GL;
    const cab=inE(x,y,hcx,hcy,4.6,4.8);
    if(!her&&cab&&y>9.1&&Math.abs(x-6.5)<1.2)return SK2;
    if(!her&&(cab||inE(x,y,7.1,1.3,4.2,1.5)))return peloJ(x,y,6.5);
    if(her&&(cab||(y>5&&y<15.4+.5*Math.sin(x*2.4)&&Math.abs(x-hcx-.2)<4-Math.max(0,y-11)*.25)))return peloA(x,y,hcx+2);
    if(brazo){if(inE(x,y,11.2,1.6,.7,.7))return SK;if(seg(x,y,9.4,11,11.1,2.4,.75))return x>10.4?c.top2:c.top}
    if(inE(x,y,hcx-4.7,6.4,.55,.85)||inE(x,y,hcx+4.7,6.4,.55,.85))return SK;
    if(y>=10.4&&y<18){const hw=her?2.9+(y-10.4)*.3:3.4;if(Math.abs(x-6.5)<=hw){if(!her&&inE(x,y,6.5,11.2,2.8,1.4))return inE(x,y,6.5,11,1.9,.8)?'#9a2232':c.top2;return (y>=17.2||Math.abs(x-6.5)>hw-.7)?c.top2:(her&&fr(x*1.1)<.16?c.top3:c.top)}}
    if(y>=18&&Math.abs(x-6.5)<4)return her?c.pants2:c.pants2;
    return 0},OL)}
/* poses con brazo: devuelven un sprite listo (tamaño lógico 15x27 o 15x21) con su versión HD */
function vacio(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function pose(her,ang,izq){const hi=lado(her,1,ang);return pegar(vacio(15,27),izq?voltear(hi):hi)}
const mano=(ang,izq)=>{const x=1+6.6+Math.sin(ang)*4.6,y=1+12.9+Math.cos(ang)*4.6;return [izq?15-x:x,y]};
const POSES={J_OFRECE:pose(false,1.62),J_OFRECE_MANO:mano(1.62),A_MANO_L:pose(true,1.95,true),A_MANO_L_MANO:mano(1.95,true),
  J_SENT_BRAZO:pegar(vacio(15,21),sentado(false,0,true)),J_SENT_BRAZO_MANO:[1+11.2,1+1.6],
  PAREJA_SENALA:pegar(vacio(29,21),parejaHD(true)),A_B_SENALA:pegar(vacio(15,27),espaldas(true,1,true)),A_B_SENALA_MANO:[1+12.3,1+4.2],
  J_LANZA:pose(false,3.75),J_TIRA:pose(false,1.75),A_LANZA_L:pose(true,3.75,true),A_TIRA_L:pose(true,1.75,true),
  J_LANZA_MANO:mano(3.75),J_TIRA_MANO:mano(1.75),A_LANZA_L_MANO:mano(3.75,true),A_TIRA_L_MANO:mano(1.75,true)};
/* Ale dormida, recostada de lado en un sillón, con su mantita (28x13) */
const MANTA='#e6d6f6',MANTA2='#cbb3ea',MANTA3='#a98bd6';
const ALE_DUERME=spr(28,13,(x,y)=>{
  /* lazo */
  if(inE(x,y,2.4,2.5,1.05,.8)||inE(x,y,4.4,1.7,1.05,.8))return inE(x,y,3.4,2.1,.45,.45)?'#e05a8a':'#ff7fae';
  const cab=inE(x,y,5.4,6.2,3.5,3.6);
  /* pelo: arriba, a los lados y cayendo sobre el cojín */
  if(cab&&(y<4.6+.4*Math.sin(x*2.2)||x<2.6||x>8.3))return peloA(x,y,5);
  if(!cab&&(inE(x,y,1.6,8.6,1.5,3)||inE(x,y,9.2,8.4,1.3,2.4)))return peloA(x,y,4);
  if(cab){
    /* lentes finitos */
    if((inE(x,y,4.15,6.7,1.05,.8)&&!inE(x,y,4.15,6.7,.72,.5))||(inE(x,y,6.75,6.7,1.05,.8)&&!inE(x,y,6.75,6.7,.72,.5)))return GL;
    if(seg(x,y,5.15,6.55,5.75,6.55,.12))return GLD;
    /* ojitos cerrados */
    if(qd(x,y,[3.65,6.75],[4.15,7.15],[4.65,6.75],.12)||qd(x,y,[6.25,6.75],[6.75,7.15],[7.25,6.75],.12))return '#3a2430';
    if(inE(x,y,3.4,8.1,.5,.3)||inE(x,y,7.5,8.1,.5,.3))return BL;
    if(qd(x,y,[5,8.6],[5.45,8.95],[5.9,8.6],.11))return '#c0566e';
    return (y>8.9)?SK2:SK}
  /* cojín */
  if(inE(x,y,4.6,11,4.4,1.9))return y>11.9?'#d8cfc6':'#f6f1ea';
  /* manta tejida que la cubre, con rodillas recogidas */
  const top=7.6-1.6*Math.exp(-(((x-21)/3.2)**2))-.4*Math.exp(-(((x-13)/3)**2));
  if(x>=8.2&&x<27.4&&y>=top&&y<12.8){if(y>12)return MANTA3;if(fr(x*.7)<.18)return MANTA2;return (y<top+.7)?'#f4ecfc':MANTA}
  /* hombro con su sweater rosado */
  if(inE(x,y,9.4,9.4,1.4,1.3))return C.A.top;
  return 0},OL);
const ALE_DUERME_LO=pegar(vacio(30,15),ALE_DUERME);
/* Santa: caminar, dejar regalo, shh y abrazo */
const SANTA=[0,1,2,3].map(f=>pegar(vacio(15,27),lado(false,f,null,{santa:true})));
const SANTA_L=[0,1,2,3].map(f=>pegar(vacio(15,27),voltear(lado(false,f,null,{santa:true}))));
const pS=(a,izq)=>{const hi=lado(false,1,a,{santa:true});return pegar(vacio(15,27),izq?voltear(hi):hi)};
const pSent=(her,a,izq,o)=>{const hi=lado(her,1,a,Object.assign({sent:true},o||{}));return pegar(vacio(15,27),izq?voltear(hi):hi)};
Object.assign(POSES,{S_DEJA:pS(.75),S_DEJA_L:pS(.75,true),S_SHH:pS(2.25),S_SHH_L:pS(2.25,true),
  J_SENT:pSent(false,.15),J_SENT_BRINDA:pSent(false,2.05),J_SENT_DA:pSent(false,1.55),A_SENT_L:pSent(true,.15,true),A_SENT_BRINDA_L:pSent(true,2.05,true),A_SENT_DA_L:pSent(true,1.55,true),
  J_SENT_BRINDA_MANO:mano(2.05),A_SENT_BRINDA_L_MANO:mano(2.05,true),J_SENT_DA_MANO:mano(1.55),A_SENT_DA_L_MANO:mano(1.55,true)});
const ABRAZO_SANTA=(()=>{const c=vacio(26,27);const hi=document.createElement('canvas');hi.width=52;hi.height=54;const g=hi.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(lado(false,1,null,{santa:true}),0,0);g.drawImage(voltear(lado(true,1,null)),16,0);
  g.fillStyle='#a31c30';g.fillRect(22,28,8,4);g.fillStyle=SK;g.fillRect(30,28,2,4);g.fillStyle='#f08cb4';g.fillRect(18,30,6,4);return pegar(c,hi)})();
Object.assign(PJ,{SANTA,SANTA_L,ALE_DUERME:ALE_DUERME_LO,ABRAZO_SANTA});
window.PJHD={lado,espaldas,sentado,POSES};
})();
