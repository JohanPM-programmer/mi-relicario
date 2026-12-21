/* Personajes en HD.
   Cada sprite conserva su tamaño "lógico" (así ninguna escena cambia de posiciones),
   pero lleva pegada una versión con el doble de detalle en sprite._hd.
   Las escenas dibujan en un lienzo con el doble de resolución (HD.lienzo) y, al dibujar
   un sprite que tiene _hd, se usa la versión detallada. Al voltear o teñir un sprite,
   la versión detallada se voltea o tiñe igual (se copian las operaciones). */
(function(){
const P=CanvasRenderingContext2D.prototype,drawImage=P.drawImage,fillRect=P.fillRect;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
function hiDe(canvas){/* versión detallada de un lienzo chico, creada al vuelo */
  if(canvas._hd)return canvas._hd;const [c,g]=mk(canvas.width*2,canvas.height*2);g.imageSmoothingEnabled=false;drawImage.call(g,canvas,0,0,c.width,c.height);canvas._hd=c;return c}
function copiaEstado(src,dst){const m=src.getTransform();dst.setTransform(2*m.a,2*m.b,2*m.c,2*m.d,2*m.e,2*m.f);dst.globalAlpha=src.globalAlpha;
  dst.globalCompositeOperation=src.globalCompositeOperation;dst.fillStyle=src.fillStyle;dst.imageSmoothingEnabled=false}
P.drawImage=function(img,...a){
  if(img&&img._hd&&!(this.canvas&&this.canvas._x2)){
    /* dibujando dentro de otro sprite (voltear, teñir, componer): copiar en la versión detallada */
    const cv=this.canvas;if(cv&&cv.width<=160&&cv.height<=160){const h=hiDe(cv),hg=h.getContext('2d');hg.save();copiaEstado(this,hg);
      if(a.length===2)drawImage.call(hg,img._hd,a[0],a[1],img.width,img.height);else if(a.length===4)drawImage.call(hg,img._hd,...a);
      else drawImage.call(hg,img._hd,a[0]*2,a[1]*2,a[2]*2,a[3]*2,a[4],a[5],a[6],a[7]);hg.restore()}
    return drawImage.call(this,img,...a)}
  if(img&&img._hd&&this.canvas&&this.canvas._x2){
    if(a.length===2)return drawImage.call(this,img._hd,a[0],a[1],img.width,img.height);
    if(a.length===4)return drawImage.call(this,img._hd,...a);
    return drawImage.call(this,img._hd,a[0]*2,a[1]*2,a[2]*2,a[3]*2,a[4],a[5],a[6],a[7])}
  return drawImage.call(this,img,...a)};
P.fillRect=function(x,y,w,h){const cv=this.canvas;
  if(cv&&cv._hd&&!cv._x2&&cv.width<=160){const hg=cv._hd.getContext('2d');hg.save();copiaEstado(this,hg);fillRect.call(hg,x,y,w,h);hg.restore()}
  return fillRect.call(this,x,y,w,h)};

const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
window.HD={
  /* Cambia el lienzo de una escena por uno al doble de resolución (mismas coordenadas). */
  lienzo(o,kb='b',kg='g'){const L=o[kb].width;const [c,g]=mk(L*2,L*2);c._x2=true;g.imageSmoothingEnabled=false;g.scale(2,2);o[kb]=c;o[kg]=g;return g},
  /* Dibuja un sprite detallado: fn(x,y) en coordenadas lógicas (como los sprites de siempre),
     muestreado a medio píxel. Devuelve un lienzo del doble de (w+2)x(h+2). post() pinta encima sin contorno. */
  spr(w,h,fn,ol,post){const W2=(w+2)*2,H2=(h+2)*2,[c,g]=mk(W2,H2),id=g.createImageData(W2,H2),d=id.data;
    for(let j=0;j<H2;j++)for(let i=0;i<W2;i++){const x=i/2-1+.25,y=j/2-1+.25;if(x<0||y<0||x>=w||y>=h)continue;const col=fn(x,y);if(col){const v=hx(col),k=(j*W2+i)*4;d[k]=v[0];d[k+1]=v[1];d[k+2]=v[2];d[k+3]=255}}
    if(ol){const o=hx(ol),a=i=>d[i*4+3]===255,add=[];for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const i=y*W2+x;if(a(i))continue;if((x>0&&a(i-1))||(x<W2-1&&a(i+1))||(y>0&&a(i-W2))||(y<H2-1&&a(i+W2)))add.push(i)}
      for(const i of add){d[i*4]=o[0];d[i*4+1]=o[1];d[i*4+2]=o[2];d[i*4+3]=255}}
    if(post)for(let j=0;j<H2;j++)for(let i=0;i<W2;i++){const k=(j*W2+i)*4;if(d[k+3])continue;const col=post(i/2-1+.25,j/2-1+.25);if(col){const v=hx(col);d[k]=v[0];d[k+1]=v[1];d[k+2]=v[2];d[k+3]=200}}
    g.putImageData(id,0,0);return c},
  /* Pega la versión detallada a un sprite existente */
  pegar(low,hi){low._hd=hi;return low},
  /* Mece una parte de una imagen fija dibujándola en franjas desplazadas.
     modo 'base': lo de arriba se mueve más (pasto, juncos, árboles); 'colgado': lo de abajo se mueve más (plantas colgantes);
     'plano': todo igual (nubes). onda: cuánto cambia la fase entre filas (ondas de viento). */
  mecer(g,img,t,x0,x1,y0,y1,amp,vel,fase,modo,onda,L){L=L||200;const k=img.naturalWidth/L;
    for(let y=y0;y<y1;y++){const p=(y-y0)/(y1-y0),kk=modo==='base'?1-p:modo==='colgado'?p:1,a=Math.sin(t*vel+fase+y*(onda||.05))*amp*kk;if(Math.abs(a)<.08)continue;
      drawImage.call(g,img,x0*k,y*k,(x1-x0)*k,k,x0+a,y,x1-x0,1)}},
  voltear(c){const [o,g]=mk(c.width,c.height);g.translate(c.width,0);g.scale(-1,1);drawImage.call(g,c,0,0);return o}
};
})();
