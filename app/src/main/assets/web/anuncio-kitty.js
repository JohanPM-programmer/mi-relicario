/* Kittys de los anuncios: 6 escenitas animadas en pixel art.
   Lienzo lógico de 100x70 dibujado al doble (HD), así los sprites usan su versión detallada. */
(function(){
const W=100,H=70,PJ=window.PJ;
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const circ=(g,cx,cy,r,c)=>{g.fillStyle=c;for(let y=-r;y<=r;y+=.5){const hw=Math.round(Math.sqrt(Math.max(0,r*r-y*y))*2)/2;g.fillRect(cx-hw,cy+y,hw*2,.5)}};
const elip=(g,cx,cy,rx,ry,c)=>{g.fillStyle=c;for(let y=-ry;y<=ry;y+=.5){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-(y/ry)**2))*2)/2;g.fillRect(cx-hw,cy+y,hw*2,.5)}};
const corazon=(g,x,y,c,s=1)=>{g.fillStyle=c;for(const [a,b,w] of [[0,0,2],[3,0,2],[-1,1,7],[-1,2,7],[0,3,5],[1,4,3],[2,5,1]])g.fillRect(x+a*s*.5,y+b*s*.5,w*s*.5,s*.5)};
const nota=(g,x,y,c)=>{R(g,x,y+3,2,1.5,c);R(g,x+1.5,y,.5,4,c);R(g,x+1.5,y,2,.5,c)};
const fondo=(g,bg,piso,linea,yPiso=58)=>{R(g,0,0,W,H,bg);R(g,0,yPiso,W,H-yPiso,piso);R(g,0,yPiso,W,.5,linea)};
const sombra=(g,x,y,rx)=>{g.globalAlpha=.16;elip(g,x,y,rx,1.5,'#5a3050');g.globalAlpha=1};
const ease=k=>k<0?0:k>1?1:1-(1-k)*(1-k);
const lerp=(a,b,k)=>a+(b-a)*k;
/* ovillo de lana lila (contrasta con el rosado y con el pelaje de Kitty) */
function ovillo(g,x,y,rot){circ(g,x,y-4,4,'#8f6fd0');circ(g,x-.5,y-4.5,3.5,'#b79be8');
  g.fillStyle='#8f6fd0';for(let i=0;i<3;i++){const a=rot+i*1.05;for(let s=-3;s<=3;s+=.5){const px=x-.5+Math.cos(a)*s*.9,py=y-4.5+Math.sin(a)*s*.9+Math.cos(a)*(Math.abs(s)>2?.5:0);g.fillRect(Math.round(px*2)/2,Math.round(py*2)/2,.5,.5)}}
  R(g,x-2,y-7,1.5,.5,'#e2d6ff');R(g,x-2.5,y-6.5,.5,1,'#e2d6ff')}
function hilo(g,x0,x1,y){g.fillStyle='#8f6fd0';const a=Math.min(x0,x1),b=Math.max(x0,x1);for(let x=a;x<=b;x+=.5)g.fillRect(x,y-.5+Math.sin(x*.7)*.5,.5,.5)}
/* mariposa lila con puntitos rosados */
function mariposa(g,x,y,t,lenta){const f=Math.abs(Math.sin(t*(lenta?3:16))),w=1+f*2.5;
  R(g,x-w,y-2,w,2,'#a888e0');R(g,x+.5,y-2,w,2,'#a888e0');R(g,x-w*.8,y,w*.8,1.5,'#ff9ec4');R(g,x+.5,y,w*.8,1.5,'#ff9ec4');
  if(w>2){R(g,x-w+.5,y-1.5,.5,.5,'#ffe6f2');R(g,x+w-.5,y-1.5,.5,.5,'#ffe6f2')}R(g,x,y-2.5,.5,4,'#4a3050');R(g,x-.5,y-3.5,.5,1,'#4a3050');R(g,x+.5,y-3.5,.5,1,'#4a3050')}
/* palomita blanca */
function paloma(g,x,y,t,vuela,izq){g.save();g.translate(x,y);if(izq)g.scale(-1,1);
  elip(g,0,-3,3.5,2.2,'#6b6b7a');elip(g,0,-3,3,1.8,'#ffffff');circ(g,2.5,-5.5,1.6,'#6b6b7a');circ(g,2.5,-5.5,1.2,'#ffffff');
  R(g,4,-5.5,1,.5,'#f2a65a');R(g,3,-6,.5,.5,'#333');R(g,-4.5,-3.5,1.5,1,'#c9c9d6');
  if(vuela){const a=Math.sin(t*18);R(g,-2,-4-a*3,3,1+Math.abs(a)*1.5,'#c9c9d6');R(g,-2,-4.5-a*3,3,.5,'#6b6b7a')}else{R(g,-1.5,-3.5,3,1,'#c9c9d6');R(g,0,-1,.5,1,'#ff8fa8');R(g,1,-1,.5,1,'#ff8fa8')}
  g.restore()}
/* Navidad: gorrito para Kitty sentada (x,y = esquina del sprite KITTY_SIT) y guirnalda de luces */
const DIC=()=>new Date().getMonth()===11;
function gorrito(g,x,y){if(!DIC())return;g.fillStyle='#a31c30';g.fillRect(x+6,y+1,9,2);g.fillStyle='#d8283e';g.fillRect(x+7,y-1,7,2);g.fillRect(x+9,y-3,4,2);g.fillRect(x+12,y-4,2,1.5);
  g.fillStyle='#fbf7f1';g.fillRect(x+5.5,y+2.5,10,1.5);g.fillStyle='#ffffff';g.fillRect(x+13.5,y-5,2,2)}
function guirnalda(g,cam,t){if(!DIC())return;const x0=cam[0],x1=cam[0]+cam[2],y0=cam[1]+1.5;g.fillStyle='#3f7d4e';
  for(let x=x0;x<=x1;x+=.5)g.fillRect(x,y0+Math.sin((x-x0)/(x1-x0)*Math.PI)*3,.5,.8);
  const C=['#ffd86b','#ff7fae','#8fd8ff','#c9a8ff'];for(let i=0;i<9;i++){const x=x0+4+i*(cam[2]-8)/8,y=y0+.8+Math.sin((x-x0)/(x1-x0)*Math.PI)*3,on=Math.sin(t*2.4+i*1.3)>-.2;g.fillStyle=on?C[i%4]:'#7a6a8a';g.fillRect(x-.75,y,1.5,2)}}
const ESC=[
 {id:'ovillo',txt:'Kitty juega con su ovillo mientras vuelve tu música',bg:['#ffe6f0','#f7cadc','#efb6cc'],
  init(){this.k=KittyGuion([
    {k:'caminar',a:[26,60],b:[44,60],d:2},
    {k:'accion',p:[44,60],d:2.5,fn:(g,k,p,t)=>{const tap=Math.sin(k*Math.PI*5)>.6;g.drawImage(PJ.KITTY_SIT,p[0]-10,p[1]-23);gorrito(g,p[0]-10,p[1]-23);if(tap){R(g,p[0]+7,p[1]-7,2.5,2,'#fffaf5');R(g,p[0]+9,p[1]-7,.5,2,'#3b2a2c')}return p}},
    {k:'correr',a:[44,60],b:[64,60],d:1.1},
    {k:'echar',p:[64,60],d:2.2},
    {k:'correr',a:[64,60],b:[26,60],d:2.2}])},
  yarn(t){const r=t%10;if(r<4.5)return [57+(r>2?Math.sin(r*15)*.7*(Math.sin((r-2)/2.5*Math.PI*5)>.6?1:0):0),0];if(r<5.5)return [lerp(57,76,ease(r-4.5)),r];if(r<9)return [76,0];return [lerp(76,57,ease((r-9))),r]},
  cam:[12,22,72,50.4],
  draw(g,t){R(g,0,52,W,6,'#ffd9e8');R(g,0,52,W,.5,'#f3bfd3');/* cuadrito con corazón */R(g,68,28,11,9,'#b79be8');R(g,69,29,9,7,'#fff6fa');corazon(g,71.5,30.5,'#e2384e');
    /* maceta con planta */R(g,14,49,7,9,'#9a7fd4');R(g,13,48,9,1.5,'#b79be8');for(const [x,y,h] of [[15,40,9],[17.5,37,12],[20,41,8]]){R(g,x,y,1,h,'#5fae74');R(g,x-1.5,y+1,2,1.2,'#7fc493');R(g,x+.5,y+3,2,1.2,'#7fc493')}
    elip(g,50,61,30,2.6,'#fff3f8');elip(g,50,61,26,1.8,'#ffd2e4');
    const [yx,ro]=this.yarn(t);sombra(g,yx,60,4);hilo(g,yx-14,yx-3,60);sombra(g,this.k.pos?this.k.pos[0]:30,60.5,9);this.k.draw(g,t,t%10);ovillo(g,yx,60.5,ro*4+yx*.4)}},
 {id:'mariposa',txt:'Kitty persigue una mariposa mientras esperas',bg:['#e6f5ea','#c9ebd2','#b4dfc0'],
  init(){this.bx=50;this.by=20;this.k=KittyGuion([
    {k:'correr',a:[26,60],b:[60,60],d:1.8},{k:'sentar',p:[60,60],d:1.4},{k:'saltar',a:[60,60],b:[66,60],d:.8,alto:12},
    {k:'correr',a:[66,60],b:[34,60],d:1.7},{k:'sentar',p:[34,60],d:1.2},{k:'saltar',a:[34,60],b:[28,60],d:.8,alto:12},
    {k:'caminar',a:[28,60],b:[26,60],d:.8},{k:'sentar',p:[26,60],d:3.2}])},
  cam:[10,22,72,50.4],
  draw(g,t){R(g,0,0,W,58,'#e6f5ea');for(let y=0;y<30;y+=.5){g.globalAlpha=.5*(1-y/30);R(g,0,y,W,.5,'#d4ecff')}g.globalAlpha=1;
    const nx=(t*2)%120-20;elip(g,nx,30,6,1.8,'#ffffff');elip(g,nx+4,28.8,3.5,1.8,'#ffffff');elip(g,78-((t*1.3)%120),36,5,1.5,'#ffffff');
    elip(g,16,57,10,5,'#9fd6ad');elip(g,84,56.5,12,6,'#9fd6ad');elip(g,16,56,8,3.6,'#b6e2c1');elip(g,84,55,10,4.4,'#b6e2c1');
    for(const [x,c] of [[14,'#ff9ec4'],[21,'#ffd86b'],[44,'#ff9ec4'],[50,'#ffffff'],[72,'#ffd86b'],[79,'#ff9ec4']]){R(g,x,61,.5,3,'#5fae74');R(g,x-1,59.5,2.5,2,c);R(g,x-.25,60.25,1,.5,'#ffd86b')}
    const k=this.k,p=k.pos||[26,52];sombra(g,p[0],60.5,8);k.draw(g,t,t%11.7);const f=k.paso||{},r=t%11.7;
    let tx,ty,lenta=false;const dir=f.b?(f.b[0]>f.a[0]?1:-1):0;
    if(r>8.7){tx=p[0]+1;ty=p[1]-9;lenta=true}else if(f.k==='sentar'){tx=p[0]+Math.sin(t*1.3)*9;ty=p[1]-14+Math.sin(t*2.1)*3}else{tx=p[0]+dir*13;ty=p[1]-(f.k==='saltar'?18:12)+Math.sin(t*3)*3}
    const dt=Math.min(.1,t-(this.lt||t));this.lt=t;const a=Math.min(1,dt*(lenta?2.5:4));this.bx+=(tx-this.bx)*a;this.by+=(ty-this.by)*a;
    mariposa(g,Math.round(this.bx*2)/2,Math.round(this.by*2)/2,t,lenta)}},
 {id:'siesta',txt:'Kitty toma una siesta, tu música ya vuelve',bg:['#e6defc','#d4c8f6','#c2b4ee'],
  init(){this.k=KittyGuion([{k:'dormir',p:[54,59],d:7,izq:true},{k:'estirar',p:[54,59],d:1.8,izq:true},{k:'sentar',p:[54,59],d:1.4},{k:'echar',p:[54,59],d:1.3,izq:true},{k:'loaf',p:[54,59],d:.7,izq:true}])},
  cam:[14,18,72,50.4],
  draw(g,t){R(g,18,24,20,16,'#fffaf5');R(g,19.5,25.5,17,13,'#7f76c0');R(g,27.5,25.5,1,13,'#fffaf5');R(g,19.5,31.5,17,1,'#fffaf5');circ(g,33,28.5,2.2,'#fff3c4');
    for(const [x,y,s] of [[21,27,0],[23,36,1.3],[31,37,2.1],[22,30,.7]]){if(Math.sin(t*2+s*3)>-.2)R(g,x,y,.5,.5,'#fff3c4')}
    /* guirnalda de lucecitas */g.fillStyle='#a996dc';for(let x=14;x<=86;x+=.5)g.fillRect(x,19+Math.sin((x-14)/72*Math.PI)*4,.5,.5);
    for(let i=0;i<10;i++){const x=17+i*7.4,y=19.5+Math.sin((x-14)/72*Math.PI)*4,on=Math.sin(t*2.2+i*1.7)>-.3;R(g,x,y,1.5,1.5,on?['#fff3a0','#ffb3d1','#c6f0ff'][i%3]:'#d8cef6')}
    /* lamparita */R(g,76,44,1,14,'#9a86d6');elip(g,76.5,43,4,2.5,'#ffd6ea');R(g,72.5,43,8,.5,'#e9a8c8');g.globalAlpha=.18;circ(g,76.5,46,8,'#fff3c4');g.globalAlpha=1;
    elip(g,54,60,22,3.6,'#e66a9a');elip(g,54,59.5,21.5,3,'#ff9dbf');for(let x=36;x<=72;x+=4)R(g,x,58,1.5,3,'#ff86b0');
    const k=this.k;k.draw(g,t,t%12.2,{sinZ:true});if(k.paso&&k.paso.k==='dormir'){const z=(t*.7)%2;g.globalAlpha=1-z/2;g.fillStyle='#7a5cc8';g.font='bold 5px Nunito,sans-serif';g.fillText('z',42-z*3,48-z*5);g.font='bold 4px Nunito,sans-serif';g.fillText('z',38-z*2,42-z*4);g.globalAlpha=1}}},
 {id:'paloma',txt:'Kitty mira una palomita por la ventana',bg:['#ffeadf','#f6cdbd','#ecb9a6'],
  init(){this.k=KittyGuion([{k:'espalda',p:[50,61],d:8.6},{k:'sentar',p:[50,61],d:2.4}])},
  cam:[14,18,72,50.4],
  draw(g,t){R(g,31,21,38,24,'#d9b8a8');R(g,32,22,36,22,'#fffaf5');R(g,33.5,23.5,33,19.5,'#cde8ff');R(g,49.5,23.5,1,19.5,'#fffaf5');elip(g,40,28,4,1.4,'#ffffff');elip(g,43,27.2,2.5,1.3,'#ffffff');
    R(g,29,43,42,2.5,'#fffaf5');R(g,29,45.5,42,.5,'#d9b8a8');
    for(const [x,d] of [[27,1],[73,-1]]){for(let y=20;y<46;y+=.5){const w=4+Math.sin(y*.5+t*1.5)*.4+(y-20)*.06;R(g,d>0?x-1:x-w+1,y,w,.5,(Math.floor(y)%3===0)?'#ff9ec4':'#ffb3cf')}}R(g,24,19.5,52,1,'#c99aa8');
    R(g,74,50,6,8,'#e8a07a');R(g,73.5,49,7,1.5,'#f2b897');for(const [x,y,h] of [[75.5,43,7],[77,41,9],[78.5,44,6]]){R(g,x,y,1,h,'#5fae74');R(g,x-1.5,y+1,2,1,'#7fc493')}
    const r=t%11;let x,y,v=false,izq=true,vis=true;
    if(r<1.5){const k=ease(r/1.5);x=lerp(80,62,k);y=lerp(22,43,k);v=true}
    else if(r<7){const s=r-1.5;x=66-Math.min(1,s/2)*22+Math.max(0,s-3.5)/2*22*(s>3.5?1:0);x=s<2?lerp(62,40,s/2):s<3.5?40:lerp(40,58,Math.min(1,(s-3.5)/2));izq=!(s>3.5&&s<5.5);y=43-(Math.sin(s*9)>.7&&s<2?1:0)+(Math.abs(Math.sin(s*3))>.95?.5:0)}
    else if(r<8.5){const k=(r-7)/1.5;x=lerp(58,22,k);y=lerp(43,14,k);v=true;izq=true}else vis=false;
    if(vis)paloma(g,x,y,t,v,izq);
    sombra(g,50,61.5,8);this.k.draw(g,t,r);if(r>1.6&&r<2.4){R(g,56.5,32,1,3,'#e0559a');R(g,56.5,36,1,1,'#e0559a')}if(r>9){g.fillStyle='#e0559a';g.font='bold 5px Nunito,sans-serif';g.fillText('?',57,38)}}},
 {id:'caja',txt:'Kitty juega a las escondidas en su caja',bg:['#fde9ef','#f5cfdc','#ecb9cb'],
  init(){},
  cam:[14,20,72,50.4],
  draw(g,t){elip(g,50,61,30,2.6,'#fff3f8');elip(g,50,61,26,1.8,'#cfe7ff');R(g,20,30,9,9,'#9fc7ea');R(g,21,31,7,7,'#fffaf5');circ(g,24.5,34.5,2,'#ffd86b');
    const r=t%10;let peek=0,fuera=null;circ(g,22,58.5,1.8,'#e2384e');R(g,21,57.5,.5,.5,'#ffb3c0');
    if(r<1)peek=0;else if(r<1.6)peek=(r-1)/.6*.45;else if(r<2.4)peek=.45+Math.sin((r-1.6)*14)*.04;else if(r<3)peek=lerp(.45,1,(r-2.4)/.6);else if(r<5)peek=1;else if(r<5.4)peek=lerp(1,0,(r-5)/.4);
    else if(r>=6&&r<7){const k=r-6;fuera=[lerp(50,74,k),lerp(46,60,k)-Math.sin(Math.PI*k)*10,'s']}else if(r>=7&&r<8)fuera=[74,60,'sit'];else if(r>=8&&r<9){const k=r-8;fuera=[lerp(74,50,k),lerp(60,46,k)-Math.sin(Math.PI*k)*10,'j']}
    const wob=(r>=9&&r<9.6)?Math.sin((r-9)*30)*.6:0,bx=34+wob;
    R(g,bx+2,36,28,5,'#8a5a30');/* interior */
    if(peek>0){const sp=PJ.KITTY_SIT,top=46-peek*16;g.save();g.beginPath();g.rect(0,0,W,40);g.clip();g.drawImage(sp,Math.round(bx+16-10),Math.round(top));gorrito(g,Math.round(bx+16-10),Math.round(top));g.restore()}
    R(g,bx,40,32,20,'#dba66d');R(g,bx,40,32,1,'#b9824a');R(g,bx,59,32,1,'#b9824a');R(g,bx+15.5,40,1,6,'#c89356');R(g,bx+4,46,7,3,'#f3d7a8');
    R(g,bx-5,36,6,1,'#c89356');R(g,bx-5,37,6,3,'#dba66d');R(g,bx+31,36,6,1,'#c89356');R(g,bx+31,37,6,3,'#dba66d');sombra(g,bx+16,60.5,17);
    if(fuera){if(fuera[2]==='sit'){sombra(g,74,60.5,8);g.drawImage(PJ.KITTY_SIT,64,37);gorrito(g,64,37)}else{const sp=fuera[2]==='s'?PJ.KITTY[1]:PJ.KITTY_L[1];g.drawImage(sp,Math.round(fuera[0]-15),Math.round(fuera[1]-19))}}
    if(r>=3&&r<5){corazon(g,bx+22,26-(r-3)*3,'#e0559a')}}},
 {id:'cojin',txt:'Kitty escucha música en su cojín',bg:['#ece3ff','#dccff9','#cbbcf2'],
  init(){},
  cam:[14,14,72,50.4],
  draw(g,t){elip(g,50,61.5,28,2.4,'#fff6fb');elip(g,50,61.5,24,1.6,'#ffc9de');
    g.fillStyle='#a996dc';for(let x=14;x<=86;x+=.5)g.fillRect(x,16+Math.sin((x-14)/72*Math.PI)*3.5,.5,.5);
    for(let i=0;i<10;i++){const x=17+i*7.4,y=16.5+Math.sin((x-14)/72*Math.PI)*3.5;corazon(g,x-1,y,Math.sin(t*2+i*1.9)>-.3?(i%2?'#ff7fae':'#e2384e'):'#d8cef6',.8)}
    const cx=50,cy=50;g.fillStyle='#b8467a';
    const forma=(c,d)=>{elip(g,cx-7,cy-3,9.5-d,7.5-d,c);elip(g,cx+7,cy-3,9.5-d,7.5-d,c);g.fillStyle=c;for(let y=0;y<=12-d;y+=.5){const hw=Math.max(0,(15.5-d)*(1-y/(12.5-d)));g.fillRect(cx-hw,cy-2+y,hw*2,.5)}};
    sombra(g,cx,61,15);forma('#b8467a',0);forma('#ff8fb8',1);elip(g,cx-9,cy-6,3,1.5,'#ffc3da');
    const beat=Math.sin(t*Math.PI*2*1.1)>0?0:.5,sp=PJ.KITTY_LOAF;g.drawImage(sp,cx-13,cy-12+beat);
    const hx=cx-13,hy=cy-12+beat;/* audífonos lila sobre la cabeza (mira a la derecha) */R(g,hx+18.5,hy+2.5,2.5,.5,'#7a5cc8');R(g,hx+18,hy+3,.5,1.5,'#7a5cc8');R(g,hx+17,hy+4.5,2.5,3,'#7a5cc8');R(g,hx+17.5,hy+5,1.5,2,'#c9b3f0');R(g,hx+18,hy+5.5,.5,.5,'#e2384e');
    for(let i=0;i<3;i++){const s=(t*.6+i/3)%1;g.globalAlpha=s<.8?1:(1-s)*5;nota(g,cx+6+i*4+Math.sin((s+i)*6)*2,cy-12-s*22,i%2?'#e0559a':'#8f6fd0');g.globalAlpha=1}}}
];
const st={on:false,i:-1,raf:0,t0:0};
function elegir(){let last=-1;try{last=+localStorage.getItem('anuncioKitty')}catch(_){}let i;do{i=Math.random()*ESC.length|0}while(ESC.length>1&&i===last);try{localStorage.setItem('anuncioKitty',i)}catch(_){}return i}
window.AnuncioKitty={ESC,
  empezar(cv,txt,forzar){if(st.on)return;st.on=true;st.i=forzar!=null?forzar:elegir();const e=ESC[st.i];e.init&&e.init();e.lt=null;if(txt)txt.textContent=e.txt;
    const cam=e.cam||[0,0,W,H];cv.width=Math.round(cam[2]*4);cv.height=Math.round(cam[3]*4);cv._x2=true;const g=cv.getContext('2d');const tf=()=>g.setTransform(4,0,0,4,-4*cam[0],-4*cam[1]);tf();g.imageSmoothingEnabled=false;st.t0=performance.now();
    const loop=()=>{if(!st.on)return;const t=(performance.now()-st.t0)/1000;tf();g.clearRect(0,0,W,H);fondo(g,...e.bg);try{e.draw(g,t);guirnalda(g,cam,t)}catch(err){}st.raf=requestAnimationFrame(loop)};loop()},
  dibujar(cv,i,t){const e=ESC[i];cv.width=W*2;cv.height=H*2;cv._x2=true;const g=cv.getContext('2d');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;fondo(g,...e.bg);e.draw(g,t)},
  parar(){st.on=false;cancelAnimationFrame(st.raf)}};
})();
