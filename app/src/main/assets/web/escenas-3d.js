/* Escenas 3D: rosa modelada en 3D (pétalos con superficie y luz) que florece y gira,
   y un ramo de tres rosas 3D dibujado con letras (ASCII). */
(function(){
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return [c,c.getContext('2d')]};
const DPR=()=>Math.min(window.devicePixelRatio||1,2);
const G1=hx('#2c7a52'),G2=hx('#8fe3b0'),G3=hx('#4fae78');

/* ---------- Modelo 3D de una rosa (malla de cuadriláteros) ---------- */
function buildRose(o,bloom){const V=[],Q=[],sc=o.s||1,ox=o.x||0,oy=o.y||0,oz=o.z||0,rot=o.rot||0,cr=Math.cos(rot),sr=Math.sin(rot),lean=o.lean||0;
  const local=(x,y,z)=>{const y2=y*Math.cos(lean)-x*Math.sin(lean),x2=x*Math.cos(lean)+y*Math.sin(lean);const X=x2*cr-z*sr,Z=x2*sr+z*cr;V.push(ox+X*sc,oy+y2*sc,oz+Z*sc);return V.length/3-1};
  const world=(x,y,z)=>{V.push(x,y,z);return V.length/3-1};
  const dark=hx(o.dark),mid=hx(o.mid),light=hx(o.light),N=o.petals||24,NU=o.nu||7,NV=o.nv||6,b=bloom==null?1:bloom;
  for(let k=0;k<N;k++){const kk=k/(N-1),phi=k*2.39996,rb=.01+.13*kk,hg=.34+.24*kk,al=(.03+.5*Math.pow(kk,1.7))*(.3+.7*b),cm=.95*Math.pow(kk,2.4)*b,wd=.85+.75*kk,yb=-.16*kk*b;
    const prof=[[rb,yb]];let x=rb,y=yb;for(let i=1;i<=NU;i++){const u=i/NU,a=al+cm*u*u;x+=Math.sin(a)*hg/NU;y+=Math.cos(a)*hg/NU;prof.push([x,y])}
    const idx=[];for(let i=0;i<=NU;i++){const u=i/NU,f=Math.pow(Math.sin(Math.PI*(.12+.88*u)),.7)*(u>.86?1-(u-.86)*2.2:1),row=[];
      for(let j=0;j<=NV;j++){const v=j/NV*2-1,ang=phi+v*wd*f,rho=prof[i][0]-.045*v*v*u*(1-kk*.7)+.035*kk*v*v*u*u;row.push(local(rho*Math.cos(ang),prof[i][1]+.025*v*v*u*kk,rho*Math.sin(ang)))}idx.push(row)}
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const u=(i+.5)/NU;let c=u<.5?mixc(dark,mid,u/.5):mixc(mid,light,(u-.5)/.5);c=mixc(c,dark,(1-kk)*.12);Q.push([idx[i][j],idx[i][j+1],idx[i+1][j+1],idx[i+1][j],c,i===NU-1?1:0])}}
  for(let k=0;k<5;k++){const phi=k*1.2566+.3,idx=[];for(let i=0;i<=4;i++){const u=i/4,row=[];for(let j=0;j<=2;j++){const v=j-1,ang=phi+v*.28*(1-u*.8),rho=.04+u*.26,y=-.03-u*.2+u*u*.1;row.push(local(rho*Math.cos(ang),y,rho*Math.sin(ang)))}idx.push(row)}
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)Q.push([idx[i][j],idx[i][j+1],idx[i+1][j+1],idx[i+1][j],mixc(G1,G3,i/4),0])}
  if(o.stem!==false){const st=[ox,oy-.08*sc,oz],en=o.stemTo||[ox,oy-1.75*sc,oz],R=.032*sc,NS=12,ring=[];
    const at=t=>[st[0]+(en[0]-st[0])*t+.05*sc*Math.sin(t*4),st[1]+(en[1]-st[1])*t,st[2]+(en[2]-st[2])*t];
    for(let i=0;i<=NS;i++){const p=at(i/NS),r=[];for(let j=0;j<6;j++){const a=j/6*6.283;r.push(world(p[0]+Math.cos(a)*R,p[1],p[2]+Math.sin(a)*R))}ring.push(r)}
    for(let i=0;i<NS;i++)for(let j=0;j<6;j++)Q.push([ring[i][j],ring[i][(j+1)%6],ring[i+1][(j+1)%6],ring[i+1][j],mixc(G1,G2,.35),0]);
    for(const [lt,la,ll] of (o.leaves||[[.32,.5,.5],[.58,3.5,.44]])){const p=at(lt),idx=[];for(let i=0;i<=5;i++){const u=i/5,row=[];for(let j=0;j<=2;j++){const v=j-1,wdt=Math.sin(Math.PI*u)*.15*sc,lx=u*ll*sc,lz=v*wdt,ly=u*.12*sc-u*u*.14*sc+Math.abs(v)*.03*sc;
        row.push(world(p[0]+lx*Math.cos(la)-lz*Math.sin(la),p[1]+ly,p[2]+lx*Math.sin(la)+lz*Math.cos(la)))}idx.push(row)}
      for(let i=0;i<5;i++)for(let j=0;j<2;j++)Q.push([idx[i][j],idx[i][j+1],idx[i+1][j+1],idx[i+1][j],mixc(G1,G2,.2+i*.08),0])}}
  return {V:new Float32Array(V),Q}}
function merge(ms){let off=0;const V=[],Q=[];for(const m of ms){for(const v of m.V)V.push(v);for(const q of m.Q)Q.push([q[0]+off,q[1]+off,q[2]+off,q[3]+off,q[4],q[5]]);off+=m.V.length/3}return {V:new Float32Array(V),Q}}

/* ---------- Lirio 3D (6 pétalos curvados hacia atrás, con pintitas y estambres) ---------- */
function buildLily(o,bloom){const V=[],Q=[],sc=o.s||1,ox=o.x||0,oy=o.y||0,oz=o.z||0,lean=o.lean||0,rot=o.rot||0,b=bloom==null?1:bloom;
  const P=(x,y,z)=>{const y2=y*Math.cos(lean)-x*Math.sin(lean),x2=x*Math.cos(lean)+y*Math.sin(lean),X=x2*Math.cos(rot)-z*Math.sin(rot),Z=x2*Math.sin(rot)+z*Math.cos(rot);V.push(ox+X*sc,oy+y2*sc,oz+Z*sc);return V.length/3-1};
  const W=hx('#fff2f7'),M=hx(o.mid||'#ff8fbf'),T=hx(o.tip||'#ffd0e2'),S=hx(o.stripe||'#e2508f'),DOT=hx('#b8306a'),NU=o.nu||9,NV=o.nv||4;
  for(let k=0;k<6;k++){const phi=k*Math.PI/3,dx=Math.cos(phi),dz=Math.sin(phi),lx=-dz,lz=dx,len=k%2?.5:.56,idx=[];let px=0,py=0;const prof=[[0,0]];
    for(let i=1;i<=NU;i++){const u=i/NU,a=(.25+2.1*u*u)*(.35+.65*b);px+=Math.sin(a)*len/NU;py+=Math.cos(a)*len/NU;prof.push([px,py])}
    for(let i=0;i<=NU;i++){const u=i/NU,hw=.12*Math.pow(Math.sin(Math.PI*(.08+.92*u)),.8)*(u>.85?1-(u-.85)*3:1),row=[];
      for(let j=0;j<=NV;j++){const v=j/NV*2-1,cup=.04*(1-v*v)*Math.sin(Math.PI*u);row.push(P(dx*(prof[i][0]-cup*.3)+lx*v*hw,prof[i][1]+cup,dz*(prof[i][0]-cup*.3)+lz*v*hw))}idx.push(row)}
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const u=(i+.5)/NU,v=(j+.5)/NV*2-1;let c=u<.35?mixc(W,M,u/.35):mixc(M,T,(u-.35)/.65);if(Math.abs(v)<.3&&u<.7)c=mixc(c,S,.5);if(u>.15&&u<.6&&((i*7+j*3+k)%(o.nu?9:6)===0))c=DOT;Q.push([idx[i][j],idx[i][j+1],idx[i+1][j+1],idx[i+1][j],c,0])}}
  const FI=hx('#f7f0c8'),AN=hx('#9a4a26');for(let k=0;k<7;k++){const phi=k/7*6.283+.2,dx=Math.cos(phi),dz=Math.sin(phi),len=k===6?.36:.42,th=.012,a=k===6?[0,0]:[dx*.16,dz*.16];
    const i0=P(-dz*th,0,dx*th),i1=P(dz*th,0,-dx*th),i2=P(a[0]+dz*th,len,a[1]-dx*th),i3=P(a[0]-dz*th,len,a[1]+dx*th);Q.push([i0,i1,i2,i3,k===6?hx('#d8f0c0'):FI,0]);
    const e=.035,j0=P(a[0]-e,len,a[1]),j1=P(a[0]+e,len,a[1]),j2=P(a[0]+e,len+.03,a[1]),j3=P(a[0]-e,len+.03,a[1]);Q.push([j0,j1,j2,j3,k===6?hx('#c8e8a0'):AN,0])}
  if(o.stemTo){const st=[ox,oy-.02*sc,oz],en=o.stemTo,R=.026*sc,NS=10,ring=[],world=(x,y,z)=>{V.push(x,y,z);return V.length/3-1};
    const at=t=>[st[0]+(en[0]-st[0])*t+.04*sc*Math.sin(t*4),st[1]+(en[1]-st[1])*t,st[2]+(en[2]-st[2])*t];
    for(let i=0;i<=NS;i++){const p=at(i/NS),r=[];for(let j=0;j<5;j++){const a=j/5*6.283;r.push(world(p[0]+Math.cos(a)*R,p[1],p[2]+Math.sin(a)*R))}ring.push(r)}
    for(let i=0;i<NS;i++)for(let j=0;j<5;j++)Q.push([ring[i][j],ring[i][(j+1)%5],ring[i+1][(j+1)%5],ring[i+1][j],mixc(G1,G2,.35),0]);
    for(const [lt,la] of [[.3,1.2],[.5,4.2]]){const p=at(lt),idx=[];for(let i=0;i<=5;i++){const u=i/5,row=[];for(let j=0;j<=2;j++){const v=j-1,wd=Math.sin(Math.PI*u)*.05*sc,lx=u*.5*sc,lz=v*wd,ly=u*.2*sc-u*u*.12*sc;row.push(world(p[0]+lx*Math.cos(la)-lz*Math.sin(la),p[1]+ly,p[2]+lx*Math.sin(la)+lz*Math.cos(la)))}idx.push(row)}
      for(let i=0;i<5;i++)for(let j=0;j<2;j++)Q.push([idx[i][j],idx[i][j+1],idx[i+1][j+1],idx[i+1][j],mixc(G1,G2,.25+i*.07),0])}}
  return {V:new Float32Array(V),Q}}
function buildVase(o){const V=[],Q=[],NS=12,pr=[[.16,0],[.24,.1],[.27,.25],[.22,.42],[.12,.55],[.1,.62],[.14,.68],[.17,.72],[.15,.74]],c0=hx(o.c0||'#f7b8d6'),c1=hx(o.c1||'#ffe0ee'),rows=[];
  for(const [r,y] of pr){const row=[];for(let j=0;j<NS;j++){const a=j/NS*6.283;V.push((o.x||0)+Math.cos(a)*r*o.s,(o.y||0)+y*o.s,(o.z||0)+Math.sin(a)*r*o.s);row.push(V.length/3-1)}rows.push(row)}
  for(let i=0;i<pr.length-1;i++)for(let j=0;j<NS;j++){const c=(i===5||i===6)?hx('#ff7fae'):mixc(c0,c1,i/(pr.length-1));Q.push([rows[i][j],rows[i][(j+1)%NS],rows[i+1][(j+1)%NS],rows[i+1][j],c,0])}
  return {V:new Float32Array(V),Q}}

/* ---------- Render con luz y orden de profundidad ---------- */
const LV=(()=>{const v=[-.45,.7,-.55],l=Math.hypot(...v);return v.map(a=>a/l)})();
function renderMesh(g,M,rotY,tilt,cx,cy,S,lw){const V=M.V,n=V.length/3,P=M._p&&M._p.length===n*3?M._p:(M._p=new Float32Array(n*3)),R=M._r&&M._r.length===n*2?M._r:(M._r=new Float32Array(n*2));
  const a=Math.cos(rotY),b=Math.sin(rotY),ct=Math.cos(tilt),st=Math.sin(tilt);
  for(let i=0;i<n;i++){const x=V[i*3],y=V[i*3+1],z=V[i*3+2],x1=x*a+z*b,z1=-x*b+z*a,y2=y*ct-z1*st,z2=y*st+z1*ct,k=3/(3+z2);P[i*3]=x1;P[i*3+1]=y2;P[i*3+2]=z2;R[i*2]=cx+x1*S*k;R[i*2+1]=cy-y2*S*k}
  const Q=M.Q,nq=Q.length,ord=M._o&&M._o.length===nq?M._o:(M._o=Array.from({length:nq},(_,i)=>i)),dep=M._d&&M._d.length===nq?M._d:(M._d=new Float32Array(nq));
  for(let i=0;i<nq;i++){const q=Q[i];dep[i]=P[q[0]*3+2]+P[q[1]*3+2]+P[q[2]*3+2]+P[q[3]*3+2]}ord.sort((x,y)=>dep[y]-dep[x]);
  g.lineWidth=lw||.8;g.lineJoin='round';
  for(let o=0;o<nq;o++){const q=Q[ord[o]],A=q[0]*3,B=q[1]*3,D=q[3]*3;
    const e1x=P[B]-P[A],e1y=P[B+1]-P[A+1],e1z=P[B+2]-P[A+2],e2x=P[D]-P[A],e2y=P[D+1]-P[A+1],e2z=P[D+2]-P[A+2];
    let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const dot=nx*LV[0]+ny*LV[1]+nz*LV[2],back=nz>0;let sh=.52+.66*Math.abs(dot);if(back)sh*=.82;if(q[5])sh*=1.12;
    const c=q[4],col=`rgb(${Math.min(255,c[0]*sh)|0},${Math.min(255,c[1]*sh)|0},${Math.min(255,c[2]*sh)|0})`;g.fillStyle=col;g.strokeStyle=col;
    g.beginPath();g.moveTo(R[q[0]*2],R[q[0]*2+1]);g.lineTo(R[q[1]*2],R[q[1]*2+1]);g.lineTo(R[q[2]*2],R[q[2]*2+1]);g.lineTo(R[q[3]*2],R[q[3]*2+1]);g.closePath();g.fill();g.stroke()}}

/* ===== Ramo con WebGL: la tarjeta gráfica dibuja el 3D, nítido y fluido aunque gire completo ===== */
function GLRamo(size){const cv=document.createElement('canvas');cv.width=cv.height=size;
  const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return null;
  const vs=`attribute vec3 p;attribute vec3 n;attribute vec3 c;attribute float hi;uniform float ry,tl;varying vec3 vc;varying vec3 vn;varying float vh;varying float vz;
    void main(){float a=cos(ry),b=sin(ry),ct=cos(tl),st=sin(tl);
      float x1=p.x*a+p.z*b,z1=-p.x*b+p.z*a,y2=p.y*ct-z1*st,z2=p.y*st+z1*ct;
      float nx=n.x*a+n.z*b,nz1=-n.x*b+n.z*a,ny=n.y*ct-nz1*st,nz=n.y*st+nz1*ct;
      vc=c;vn=vec3(nx,ny,nz);vh=hi;vz=z2;float w=3.0+z2;gl_Position=vec4(x1*2.04,0.24*w+y2*2.04,(z2*0.25)*w,w);}`;
  const fs=`precision mediump float;uniform vec3 lv;varying vec3 vc;varying vec3 vn;varying float vh;varying float vz;
    void main(){vec3 n=normalize(vn);float d=dot(n,lv);float sh=0.52+0.66*abs(d);if(!gl_FrontFacing)sh*=0.9;if(vh>0.5)sh*=1.12;
      vec3 col=min(vec3(1.0),vc*sh);float rim=pow(1.0-abs(n.z),3.0)*0.18;col+=vec3(1.0,0.82,0.92)*rim;
      col+=vec3(1.0,0.9,0.95)*pow(max(0.0,abs(d)),24.0)*0.18;gl_FragColor=vec4(min(col,vec3(1.0)),1.0);}`;
  const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  const loc={p:gl.getAttribLocation(pr,'p'),n:gl.getAttribLocation(pr,'n'),c:gl.getAttribLocation(pr,'c'),hi:gl.getAttribLocation(pr,'hi'),ry:gl.getUniformLocation(pr,'ry'),tl:gl.getUniformLocation(pr,'tl'),lv:gl.getUniformLocation(pr,'lv')};
  const vb=gl.createBuffer(),ib=gl.createBuffer();let count=0;
  gl.uniform3f(loc.lv,LV[0],LV[1],LV[2]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.clearColor(0,0,0,0);
  return {cv,
    subir(M){const V=M.V,Q=M.Q,nq=Q.length,D=new Float32Array(nq*4*10),I=new Uint16Array(nq*6);
      for(let i=0;i<nq;i++){const q=Q[i],A=q[0]*3,B=q[1]*3,Dd=q[3]*3;
        const e1x=V[B]-V[A],e1y=V[B+1]-V[A+1],e1z=V[B+2]-V[A+2],e2x=V[Dd]-V[A],e2y=V[Dd+1]-V[A+1],e2z=V[Dd+2]-V[A+2];
        let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
        for(let j=0;j<4;j++){const v=q[j]*3,o=(i*4+j)*10;D[o]=V[v];D[o+1]=V[v+1];D[o+2]=V[v+2];D[o+3]=nx;D[o+4]=ny;D[o+5]=nz;D[o+6]=q[4][0]/255;D[o+7]=q[4][1]/255;D[o+8]=q[4][2]/255;D[o+9]=q[5]?1:0}
        const b=i*4,k=i*6;I[k]=b;I[k+1]=b+1;I[k+2]=b+2;I[k+3]=b;I[k+4]=b+2;I[k+5]=b+3}
      gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,D,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.DYNAMIC_DRAW);count=I.length;
      const F=40;gl.enableVertexAttribArray(loc.p);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,F,0);gl.enableVertexAttribArray(loc.n);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,F,12);
      gl.enableVertexAttribArray(loc.c);gl.vertexAttribPointer(loc.c,3,gl.FLOAT,false,F,24);gl.enableVertexAttribArray(loc.hi);gl.vertexAttribPointer(loc.hi,1,gl.FLOAT,false,F,36)},
    dibujar(ry,tl){gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(loc.ry,ry);gl.uniform1f(loc.tl,tl);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)}}}

/* un solo contexto WebGL para el ramo (si se creara uno nuevo cada vez, se acumularían) */
let GL_RAMO=null;
function glRamoCompartido(size){if(GL_RAMO&&GL_RAMO.cv.width===size&&!GL_RAMO.perdido)return GL_RAMO;
  if(GL_RAMO){try{const e=GL_RAMO.cv.getContext('webgl');const x=e&&e.getExtension('WEBGL_lose_context');x&&x.loseContext()}catch(_){}}
  GL_RAMO=GLRamo(size);if(GL_RAMO)GL_RAMO.cv.addEventListener('webglcontextlost',()=>{GL_RAMO&&(GL_RAMO.perdido=true)});return GL_RAMO}
/* versión rápida para girar en tiempo real: colores cuantizados y caras seguidas del mismo color en un solo trazo */
const _colC=new Map();
function renderMeshFast(g,M,rotY,tilt,cx,cy,S,lw){const V=M.V,n=V.length/3,P=M._p&&M._p.length===n*3?M._p:(M._p=new Float32Array(n*3)),R=M._r&&M._r.length===n*2?M._r:(M._r=new Float32Array(n*2));
  const a=Math.cos(rotY),b=Math.sin(rotY),ct=Math.cos(tilt),st=Math.sin(tilt);
  for(let i=0;i<n;i++){const x=V[i*3],y=V[i*3+1],z=V[i*3+2],x1=x*a+z*b,z1=-x*b+z*a,y2=y*ct-z1*st,z2=y*st+z1*ct,k=3/(3+z2);P[i*3]=x1;P[i*3+1]=y2;P[i*3+2]=z2;R[i*2]=cx+x1*S*k;R[i*2+1]=cy-y2*S*k}
  const Q=M.Q,nq=Q.length;if(!M._qi){M._qi=new Int32Array(nq*4);M._ci=new Uint16Array(nq);M._hi=new Uint8Array(nq);const cols=[];const map=new Map();
    for(let i=0;i<nq;i++){const q=Q[i];for(let j=0;j<4;j++)M._qi[i*4+j]=q[j];const key=q[4].join(',');if(!map.has(key)){map.set(key,cols.length);cols.push(q[4])}M._ci[i]=map.get(key);M._hi[i]=q[5]?1:0}M._cols=cols}
  const QI=M._qi,dep=M._d&&M._d.length===nq?M._d:(M._d=new Float32Array(nq)),key=M._k&&M._k.length===nq?M._k:(M._k=new Float64Array(nq));
  let mn=1e9,mx=-1e9;for(let i=0;i<nq;i++){const d=P[QI[i*4]*3+2]+P[QI[i*4+1]*3+2]+P[QI[i*4+2]*3+2]+P[QI[i*4+3]*3+2];dep[i]=d;if(d<mn)mn=d;if(d>mx)mx=d}
  const sc=1e6/((mx-mn)||1);for(let i=0;i<nq;i++)key[i]=Math.max(0,Math.floor((mx-dep[i])*sc))*8192+i;key.sort();
  g.lineWidth=lw||.8;g.lineJoin='round';let cur=null,open=false;
  for(let o=0;o<nq;o++){const qi=key[o]%8192,A=QI[qi*4]*3,B=QI[qi*4+1]*3,D=QI[qi*4+3]*3;
    const e1x=P[B]-P[A],e1y=P[B+1]-P[A+1],e1z=P[B+2]-P[A+2],e2x=P[D]-P[A],e2y=P[D+1]-P[A+1],e2z=P[D+2]-P[A+2];
    let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;const l=Math.hypot(nx,ny,nz)||1;
    const dot=(nx*LV[0]+ny*LV[1]+nz*LV[2])/l;let sh=.52+.66*Math.abs(dot);if(nz>0)sh*=.82;if(M._hi[qi])sh*=1.12;
    const lv=Math.round(sh*40),ck=M._ci[qi]*256+lv;let col=_colC.get(ck);if(!col){const c=M._cols[M._ci[qi]],f=lv/40;col=`rgb(${Math.min(255,c[0]*f)|0},${Math.min(255,c[1]*f)|0},${Math.min(255,c[2]*f)|0})`;_colC.set(ck,col)}
    if(col!==cur){if(open){g.fill();g.stroke()}g.fillStyle=col;g.strokeStyle=col;g.beginPath();cur=col;open=true}
    const q0=QI[qi*4]*2,q1=QI[qi*4+1]*2,q2=QI[qi*4+2]*2,q3=QI[qi*4+3]*2;g.moveTo(R[q0],R[q0+1]);g.lineTo(R[q1],R[q1+1]);g.lineTo(R[q2],R[q2+1]);g.lineTo(R[q3],R[q3+1]);g.closePath()}
  if(open){g.fill();g.stroke()}}

/* ======================= Rosa escrita con "te amo" en muchos idiomas ======================= */
const FRASES=['te amo','I love you','je t\u2019aime','ti amo','ich liebe dich','eu te amo','saranghae','aishiteru','wo ai ni','seni seviyorum','ya tebya lyublyu','jeg elsker deg','te iubesc','kocham cie','s\u2019agapo','mahal kita','nakupenda','ik hou van jou','rakastan sinua','kuyayki','t\u2019estimo','maite zaitut','szeretlek','miluji te','aloha wau ia oe','volim te','jag alskar dig','ana bahebak','mai tumse pyar karta hoon','te dua'];
const ROSA={dark:'#7a1240',mid:'#e8478a',light:'#ffb3cf',petals:26,y:.32,s:1,stemTo:[0,-1.25,0]};
const RosaPalabras={id:'rosa',pal:{bg:'#f7d6e4',ac:'#e0679b'},
init(w,h){this.n=54;[this.sc,this.sg]=mk(this.n,this.n);this.M=buildRose(ROSA,0);this.done=false;
  let str='';const order=[];while(str.length<this.n*this.n+60){const f=FRASES[(order.length*7)%FRASES.length];order.push([str.length,f]);str+=f+' \u00b7 '}this.str=str;this.order=order;
  this.bok=Array.from({length:14},()=>({x:rnd(0,w),y:rnd(0,h),r:rnd(w*.03,w*.09),v:rnd(2,6),c:pick(['255,160,200','200,160,255','255,200,230'])}));
  this.fl=Array.from({length:9},(_,i)=>({f:FRASES[(i*5)%FRASES.length],x:rnd(0,w),y:rnd(0,h),v:rnd(4,9),a:rnd(.1,.22)}));this.lt=null;this.rev=0},
draw(c,w,h,t){const dt=this.lt==null?0:Math.min(.1,t-this.lt);this.lt=t;const n=this.n,cell=w/n,sg=this.sg,N=n*n;
  const bg=c.createRadialGradient(w/2,h*.4,0,w/2,h*.4,w*.8);bg.addColorStop(0,'#4a1f46');bg.addColorStop(.6,'#2a1230');bg.addColorStop(1,'#16091c');c.fillStyle=bg;c.fillRect(0,0,w,h);
  for(const b of this.bok){b.y-=b.v*dt;if(b.y<-b.r){b.y=h+b.r;b.x=rnd(0,w)}const gr=c.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);gr.addColorStop(0,`rgba(${b.c},.14)`);gr.addColorStop(1,`rgba(${b.c},0)`);c.fillStyle=gr;c.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2)}
  c.font=`600 ${(w*.026).toFixed(1)}px Nunito,sans-serif`;c.textAlign='center';c.textBaseline='middle';
  for(const f of this.fl){f.y-=f.v*dt;if(f.y<-20){f.y=h+20;f.x=rnd(w*.1,w*.9)}c.globalAlpha=f.a;c.fillStyle='#ffc8e0';c.fillText(f.f,f.x,f.y)}c.globalAlpha=1;
  const bl=clamp((t-1)/5,0,1);if(!this.done){this.M=buildRose(ROSA,.15+.85*(1-Math.pow(1-bl,3)));if(bl>=1)this.done=true}
  sg.clearRect(0,0,n,n);renderMesh(sg,this.M,t*.45,-.42+Math.sin(t*.35)*.06,n/2,n*.42,n*.46,.6);
  c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;c.filter=`blur(${(w/28).toFixed(1)}px)`;c.globalAlpha=.5;c.drawImage(this.sc,0,0,w,h);c.restore();
  const d=sg.getImageData(0,0,n,n).data;this.rev=Math.min(N,this.rev+dt*N/6.5);const rev=this.rev|0;
  c.font=`700 ${(cell*1.32).toFixed(1)}px ui-monospace,Menlo,Consolas,monospace`;
  let shown=0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const j=y*n+x,k=j*4,a=d[k+3]/255;if(a<.2)continue;if(j>rev)continue;const ch=this.str[j];shown++;if(ch===' ')continue;
    const m=j>rev-12?1.6:1.15;c.globalAlpha=Math.min(1,.35+a);c.fillStyle=`rgb(${Math.min(255,d[k]*m)|0},${Math.min(255,d[k+1]*m)|0},${Math.min(255,d[k+2]*m)|0})`;c.fillText(ch,(x+.5)*cell,(y+.5)*cell)}
  c.globalAlpha=1;
  let cnt=0;for(const [pos] of this.order){if(pos<rev)cnt++;else break}
  /* cuando la rosa está completa, se desprenden palabras que caen como pétalos */
  this.caen=this.caen||[];if(rev>=N-1&&this.caen.length<6&&Math.random()<dt*.4)this.caen.push({f:FRASES[rnd(0,FRASES.length)|0],x:w*(.5+rnd(-.17,.17)),y:h*rnd(.2,.36),vy:rnd(.05,.09)*h,ph:rnd(0,6),r:rnd(-.4,.4),a:0});
  c.save();c.textAlign='center';c.textBaseline='middle';for(let i=this.caen.length-1;i>=0;i--){const p=this.caen[i];p.y+=p.vy*dt;p.a=Math.min(1,p.a+dt*1.5);p.r+=Math.sin(t*1.3+p.ph)*dt*.6;
    const x=p.x+Math.sin(t*1.1+p.ph)*w*.04,fade=clamp((h*.96-p.y)/(h*.15),0,1);if(p.y>h*.98){this.caen.splice(i,1);continue}
    c.save();c.translate(x,p.y);c.rotate(p.r);c.globalAlpha=p.a*fade*.8;c.font=`700 ${(w*.028).toFixed(1)}px Nunito,sans-serif`;c.shadowColor='#ff6fa8';c.shadowBlur=w*.02;c.fillStyle='#ffd3e6';c.fillText(p.f,0,0);c.restore()}c.restore();
  const total=Math.round(cnt*1.0);c.font=`700 ${(w*.034).toFixed(1)}px Nunito,sans-serif`;c.fillStyle='rgba(255,220,236,.9)';c.fillText(`"te amo", escrito ${total.toLocaleString('es')} veces`,w/2,h*.95)}};

/* ======================= Ramo 3D con luz suave: lirios rosados (favoritos de Ale), rosa roja y rosa lila ======================= */
const Ramo3D={id:'ascii',pal:{bg:'#f3d9ee',ac:'#c66bb5'},
build(b){const base=[0,-.98,0];return merge([
  buildLily({x:0,y:.42,z:-.12,s:.95,lean:.12,rot:.2,stemTo:base,nu:13,nv:6},b),
  buildLily({x:.5,y:.12,z:.05,s:.8,lean:-.55,rot:1.2,mid:'#ff9cc8',stemTo:base,nu:13,nv:6},b),
  buildRose({dark:'#6e0d1e',mid:'#d8283e',light:'#ff8a96',petals:22,x:-.5,y:.08,z:.1,s:.58,rot:.3,lean:.4,stemTo:base,leaves:[[.4,.6,.45]],nu:9,nv:7},b),
  buildRose({dark:'#5e3398',mid:'#b98cf0',light:'#f2e4ff',petals:18,x:-.12,y:-.18,z:.32,s:.42,rot:2.6,lean:.1,stemTo:base,leaves:[],nu:8,nv:6},b),
  buildLily({x:-.18,y:.62,z:.2,s:.55,lean:.45,rot:2.2,mid:'#ffa6cc',stemTo:base,nu:11,nv:5},b),
  buildLily({x:.28,y:.6,z:-.3,s:.5,lean:-.3,rot:3.6,mid:'#ff8fbf',stemTo:base,nu:11,nv:5},Math.min(b,.35)),
  buildVase({x:0,y:-1.32,z:0,s:.78})])},
init(w,h){const d=DPR();this.W=Math.round(w*d);[this.cv,this.g]=mk(this.W,this.W);this.M=this.build(0);this.done=false;
  this.bok=Array.from({length:18},()=>({x:rnd(0,w),y:rnd(0,h),r:rnd(w*.03,w*.1),v:rnd(2,6),c:pick(['255,170,210','210,170,255','255,210,235'])}));
  this.sp=Array.from({length:22},()=>({x:rnd(.1,.9),y:rnd(.05,.8),p:rnd(0,6),s:rnd(.5,1)}));
  this.fall=[];this.lt=null;this.gl=undefined;this.Mv=null;this.rc=null},
draw(c,w,h,t){const dt=this.lt==null?0:Math.min(.1,t-this.lt);this.lt=t;const W=this.W,g=this.g;this.cw=w;
  const bg=c.createRadialGradient(w*.5,h*.38,0,w*.5,h*.45,w*.85);bg.addColorStop(0,'#6a3570');bg.addColorStop(.55,'#3a1a45');bg.addColorStop(1,'#1c0d26');c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const a=-.5+i*.22+Math.sin(t*.15+i)*.05;c.fillStyle=`rgba(255,215,235,${.035+.015*Math.sin(t*.5+i)})`;c.beginPath();c.moveTo(w*.15,-h*.05);c.lineTo(w*.15+Math.cos(a+1.2)*h*1.4,-h*.05+Math.sin(a+1.2)*h*1.4);c.lineTo(w*.15+Math.cos(a+1.32)*h*1.4,-h*.05+Math.sin(a+1.32)*h*1.4);c.fill()}c.restore();
  for(const b of this.bok){b.y-=b.v*dt;if(b.y<-b.r){b.y=h+b.r;b.x=rnd(0,w)}const gr=c.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);gr.addColorStop(0,`rgba(${b.c},.15)`);gr.addColorStop(1,`rgba(${b.c},0)`);c.fillStyle=gr;c.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2)}
  const tg=c.createLinearGradient(0,h*.785,0,h);tg.addColorStop(0,'#4a2550');tg.addColorStop(1,'#2a1430');c.fillStyle=tg;c.fillRect(0,h*.785,w,h*.17);c.fillStyle='rgba(255,200,230,.18)';c.fillRect(0,h*.785,w,2);
  const sh=c.createRadialGradient(w*.5,h*.79,0,w*.5,h*.79,w*.2);sh.addColorStop(0,'rgba(10,4,16,.5)');sh.addColorStop(1,'rgba(10,4,16,0)');c.fillStyle=sh;c.beginPath();c.ellipse(w*.5,h*.79,w*.18,w*.03,0,0,7);c.fill();
  const bl=clamp(t/4.5,0,1);if(!this.done){this.M=this.build(1-Math.pow(1-bl,3));if(bl>=1)this.done=true}
  /* brillo que respira detrás del ramo */
  {const gr=c.createRadialGradient(w*.5,h*.36,0,w*.5,h*.36,w*.42);gr.addColorStop(0,`rgba(255,190,225,${.1+.05*Math.sin(t*.9)})`);gr.addColorStop(1,'rgba(255,190,225,0)');c.fillStyle=gr;c.fillRect(0,0,w,h)}
  /* el ramo se pregraba en 28 ángulos (así no se recalcula el 3D en cada cuadro y va fluido) */
  /* giro 3D de verdad: da vueltas solo y Ale lo puede girar con el dedo (con inercia) */
  if(this.ang==null){this.ang=-.4;this.vel=.55;this.tilt=-.22}
  this.sway=(this.sway||0)*Math.pow(.25,dt);
  if(!this.drag){this.vel+=(.55-this.vel)*Math.min(1,dt*.9);this.ang+=this.vel*dt;this.tilt+=(-.22-this.tilt)*Math.min(1,dt*1.2)}
  const ang=this.ang+Math.sin(t*9)*this.sway;
  /* WebGL (si el celular no lo tiene, se usa el dibujo normal a 30 cuadros por segundo) */
  if(this.gl&&this.gl.perdido){this.gl=undefined;this.Mv=null}
  if(this.gl===undefined){try{this.gl=glRamoCompartido(Math.min(1100,Math.round(W)))}catch(e){this.gl=null}
    const gs=Math.round((this.gl?this.gl.cv.width:W)/8);[this.gc,this.gg]=mk(gs,gs)}
  let src;
  if(this.gl){if(this.Mv!==this.M){this.gl.subir(this.M);this.Mv=this.M}this.gl.dibujar(ang,this.tilt);src=this.gl.cv}
  else{const RW=Math.min(W,560);if(!this.rc)[this.rc,this.rg]=mk(RW,RW);
    if(this.lr==null||t-this.lr>=1/31||t<this.lr||this.drag||!this.done){this.lr=t;this.rg.clearRect(0,0,RW,RW);renderMeshFast(this.rg,this.M,ang,this.tilt,RW/2,RW*.38,RW*.34,RW/900)}src=this.rc}
  /* brillo suave: el ramo achicado y agrandado de nuevo (barato), centrado justo detrás */
  {const gg=this.gg,gw=this.gc.width;gg.clearRect(0,0,gw,gw);gg.imageSmoothingEnabled=true;gg.drawImage(src,0,0,gw,gw);
    c.save();c.imageSmoothingEnabled=true;c.globalCompositeOperation='lighter';c.globalAlpha=.22+.06*Math.sin(t*.9);c.drawImage(this.gc,0,0,w,h);c.restore()}
  c.imageSmoothingEnabled=true;c.drawImage(src,0,0,w,h);
  /* punto real de la flor de arriba, para que la mariposa se pose en ella aunque gire */
  {const x=0,y=.74,z=-.12,a=Math.cos(ang),b=Math.sin(ang),ct=Math.cos(this.tilt),st=Math.sin(this.tilt),x1=x*a+z*b,z1=-x*b+z*a,y2=y*ct-z1*st,z2=y*st+z1*ct,k=3/(3+z2);this.flor=[w*(.5+x1*.34*k),h*(.38-y2*.34*k)]}
  c.save();c.globalCompositeOperation='lighter';for(const s of this.sp){const a=Math.max(0,Math.sin(t*1.4+s.p))*clamp((t-2)/2,0,1);if(a<.05)continue;const x=s.x*w+Math.sin(t*.3+s.p)*8,y=s.y*h-((t*6+s.p*30)%40),R=w*.012*s.s*(.6+a);
    const gr=c.createRadialGradient(x,y,0,x,y,R*2.2);gr.addColorStop(0,`rgba(255,240,250,${a*.9})`);gr.addColorStop(1,'rgba(255,200,230,0)');c.fillStyle=gr;c.fillRect(x-R*2.2,y-R*2.2,R*4.4,R*4.4);
    c.strokeStyle=`rgba(255,245,252,${a*.8})`;c.lineWidth=1;c.beginPath();c.moveTo(x-R*1.6,y);c.lineTo(x+R*1.6,y);c.moveTo(x,y-R*1.6);c.lineTo(x,y+R*1.6);c.stroke()}c.restore();
  if(t>4&&Math.random()<dt*1.1)this.fall.push({x:w*rnd(.3,.7),y:h*rnd(.15,.35),a:rnd(0,6),v:rnd(12,22),c:pick(['#ffb3cf','#ff9cc8','#ffd6e6','#e2384e'])});
  for(let i=this.fall.length-1;i>=0;i--){const f=this.fall[i];f.y+=f.v*dt;f.x+=Math.sin(f.y*.03)*14*dt;f.a+=dt*2;c.save();c.globalAlpha=clamp((h*.86-f.y)/(h*.2),0,1);c.translate(f.x,f.y);c.scale(Math.cos(f.a),1);c.fillStyle=f.c;c.beginPath();c.ellipse(0,0,w*.014,w*.008,f.a*.5,0,7);c.fill();c.restore();if(f.y>h*.88)this.fall.splice(i,1)}
  /* mariposa que llega, se posa en un lirio y se va */
  if(this.done){this.nextMar=(this.nextMar==null?rnd(8,14):this.nextMar)-dt;if(this.nextMar<=0&&!this.mar){this.mar={k:0};this.nextMar=rnd(22,36)}}
  if(this.mar){const m=this.mar;m.k+=dt;let x,y,fl;const L1=this.flor||[w*.5,h*.12];
    if(m.k<4){const q=m.k/4;x=-w*.1+(L1[0]+w*.1)*q;y=h*.55+(L1[1]-h*.55)*q-Math.sin(q*Math.PI)*h*.12+Math.sin(m.k*5)*h*.015;fl=Math.abs(Math.sin(t*16))}
    else if(m.k<10){x=L1[0];y=L1[1]-h*.01;fl=.35+.65*Math.abs(Math.sin(t*2.2))}
    else{const q=(m.k-10)/4;x=L1[0]+w*.5*q;y=L1[1]-h*.25*q+Math.sin(m.k*5)*h*.015;fl=Math.abs(Math.sin(t*16))}
    c.save();c.translate(x,y);const ws=w*.028;for(const sd of [-1,1]){c.save();c.scale(sd*(.25+.75*fl),1);c.fillStyle='rgba(214,170,255,.92)';c.beginPath();c.ellipse(ws*.7,-ws*.35,ws*.75,ws*.55,-.5,0,7);c.fill();
      c.fillStyle='rgba(255,182,220,.92)';c.beginPath();c.ellipse(ws*.55,ws*.35,ws*.5,ws*.38,.4,0,7);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(ws*.75,-ws*.4,ws*.14,0,7);c.fill();c.restore()}
    c.fillStyle='#3a2340';c.fillRect(-ws*.08,-ws*.55,ws*.16,ws*1.1);c.restore();if(m.k>14)this.mar=null}
  const k2=clamp((t-4.5)/2,0,1);if(k2>0){c.save();c.globalAlpha=k2;c.textAlign='center';c.shadowColor='#ff9ad5';c.shadowBlur=12;c.fillStyle='#ffe8f5';c.font=`${(w*.075).toFixed(0)}px 'Dancing Script',cursive`;c.fillText('para Ale',w*.5,h*.955);c.restore()}
},
arrastrar(dx,dy){this.drag=true;this.td=performance.now();this.usado=true;this.ang-=dx*5;this.vel=this.vel*.5-dx*5*30*.5;this.tilt=clamp(this.tilt-dy*2,-.7,.25)},
soltar(){this.drag=false;this.vel=performance.now()-(this.td||0)>120?0:clamp(this.vel,-6,6)},
tap(nx,ny){this.sway=.22;this.W2=this.W2||1;for(let i=0;i<7;i++)this.fall.push({x:(nx+rnd(-.08,.08))*(this.cw||300),y:(ny+rnd(-.05,.05))*(this.cw||300),a:rnd(0,6),v:rnd(14,24),c:pick(['#ffb3cf','#ff9cc8','#ffd6e6','#e2384e'])})}};

const E=window.ESCENAS;const rep=(id,s)=>{const i=E.findIndex(e=>e.id===id);if(i>=0)E[i]=s;else E.push(s)};
rep('rosa',RosaPalabras);rep('ascii',Ramo3D);
})();
