import * as THREE from 'three';

export const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const seg=(t,a,b)=>cl((t-a)/(b-a));
export const sm=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)};
export const ez=x=>{x=cl(x);return x*x*(3-2*x)};
export const bk=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}

export function canvasTex(w,h,draw,{repeat=null,srgb=true,aniso=8}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);
  if(srgb)t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1])}
  t.anisotropy=aniso;
  return t;
}
function noise(g,w,h,n,a,seed=1){const r=rng(seed);for(let i=0;i<n;i++){const v=r()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${a*r()})`;g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}}

// ---------- texturas procedurais ----------
export function texPaving(rep=[30,30]){
  const t=canvasTex(512,512,(g,w,h)=>{
    g.fillStyle='#d9c8a3';g.fillRect(0,0,w,h);
    const r=rng(7);
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){
      const v=r();g.fillStyle=`hsl(${36+v*8},${34+v*10}%,${72+v*10}%)`;g.fillRect(x*128+3,y*128+3,122,122);
      for(let k=0;k<18;k++){g.fillStyle=`rgba(120,90,50,${.05+r()*.08})`;g.beginPath();g.arc(x*128+r()*128,y*128+r()*128,2+r()*9,0,7);g.fill()}
    }
    g.strokeStyle='rgba(70,50,30,.75)';g.lineWidth=5;
    for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}
    noise(g,w,h,5000,.18);
  },{repeat:rep});return t;
}
export function texPlaster(col='#efe3c8',rep=[4,2]){
  return canvasTex(512,512,(g,w,h)=>{
    g.fillStyle=col;g.fillRect(0,0,w,h);const r=rng(11);
    for(let i=0;i<60;i++){g.fillStyle=`rgba(150,120,80,${.03+r()*.05})`;g.beginPath();g.ellipse(r()*w,r()*h,20+r()*70,10+r()*40,r()*3,0,7);g.fill()}
    for(let i=0;i<14;i++){const x=r()*w;const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(90,70,50,.0)');gr.addColorStop(1,'rgba(90,70,50,.10)');g.fillStyle=gr;g.fillRect(x,0,8+r()*20,h)}
    noise(g,w,h,6000,.2,3);
  },{repeat:rep});
}
export function texBlocks(col='#d8c49a',rep=[3,3]){
  return canvasTex(512,512,(g,w,h)=>{
    g.fillStyle=col;g.fillRect(0,0,w,h);const r=rng(5);
    for(let row=0;row<8;row++){const off=row%2?32:0;for(let x=-1;x<8;x++){const v=r();g.fillStyle=`hsla(38,30%,${64+v*14}%,1)`;g.fillRect(x*64+off+2,row*64+2,60,60)}}
    g.strokeStyle='rgba(60,45,30,.8)';g.lineWidth=3;
    for(let row=0;row<=8;row++){g.beginPath();g.moveTo(0,row*64);g.lineTo(w,row*64);g.stroke()}
    for(let row=0;row<8;row++){const off=row%2?32:0;for(let x=0;x<=8;x++){g.beginPath();g.moveTo(x*64+off,row*64);g.lineTo(x*64+off,row*64+64);g.stroke()}}
    noise(g,w,h,5000,.2,9);
  },{repeat:rep});
}
export function texMarble(rep=[1,1]){
  return canvasTex(256,512,(g,w,h)=>{
    g.fillStyle='#f4eee0';g.fillRect(0,0,w,h);
    for(let i=0;i<16;i++){const x=i*16;const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'rgba(120,100,70,.22)');gr.addColorStop(.35,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(120,100,70,.0)');g.fillStyle=gr;g.fillRect(x,0,16,h)}
    noise(g,w,h,2500,.12,4);
  },{repeat:rep});
}
export function texRoof(){
  return canvasTex(256,256,(g,w,h)=>{
    g.fillStyle='#b4553a';g.fillRect(0,0,w,h);const r=rng(2);
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=r();g.fillStyle=`hsl(${12+v*8},${55+v*10}%,${40+v*10}%)`;g.beginPath();g.ellipse(x*32+16+(y%2?16:0),y*32+16,16,18,0,0,7);g.fill();g.strokeStyle='rgba(50,20,10,.6)';g.lineWidth=2;g.stroke()}
  },{repeat:[4,2]});
}
export function texSand(rep=[40,40]){
  return canvasTex(512,512,(g,w,h)=>{
    g.fillStyle='#e0b878';g.fillRect(0,0,w,h);const r=rng(13);
    for(let i=0;i<70;i++){g.strokeStyle=`rgba(${r()<.5?'150,100,50':'255,230,170'},.10)`;g.lineWidth=2+r()*5;g.beginPath();const y=r()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+r()*30-15,w*.6,y+r()*30-15,w,y+r()*20-10);g.stroke()}
    noise(g,w,h,9000,.22,8);
  },{repeat:rep});
}
export function texStripes(a='#c4452d',b='#f4ead2',n=8){
  return canvasTex(256,64,(g,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=i%2?b:a;g.fillRect(i*w/n,0,w/n+1,h)}noise(g,w,h,600,.2,6)},{repeat:[1,1]});
}
export function texWood(col='#8a5a34'){
  return canvasTex(256,256,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);const r=rng(4);for(let i=0;i<40;i++){g.strokeStyle=`rgba(40,20,5,${.1+r()*.2})`;g.lineWidth=1+r()*2;g.beginPath();const y=r()*h;g.moveTo(0,y);g.lineTo(w,y+r()*6-3);g.stroke()}},{repeat:[1,1]});
}
export function texSoft(){
  return canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
}
export function texCloud(){
  return canvasTex(256,128,(g,w,h)=>{
    const r=rng(3);
    for(let i=0;i<26;i++){const x=40+r()*176,y=60+r()*20-(Math.abs(x-128)/128)*14,rad=18+r()*26;const gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,rad,0,7);g.fill()}
  });
}
export function texGull(up){
  return canvasTex(128,64,(g,w,h)=>{
    g.strokeStyle='#f2f2f2';g.lineWidth=7;g.lineCap='round';g.lineJoin='round';
    g.beginPath();
    if(up){g.moveTo(8,10);g.quadraticCurveTo(40,30,64,40);g.quadraticCurveTo(88,30,120,10)}
    else{g.moveTo(8,50);g.quadraticCurveTo(40,34,64,38);g.quadraticCurveTo(88,34,120,50)}
    g.stroke();g.fillStyle='#f2f2f2';g.beginPath();g.ellipse(64,40,10,6,0,0,7);g.fill();
    g.strokeStyle='#222';g.lineWidth=2;g.beginPath();if(up){g.moveTo(8,10);g.lineTo(18,14)}else{g.moveTo(8,50);g.lineTo(18,46)}g.stroke();
  });
}
export function texGlobe(){
  return canvasTex(512,256,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2b8fe0');gr.addColorStop(1,'#1a64b5');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle='#4fae4f';const r=rng(9);
    const blobs=[[120,100,60,40],[170,170,30,50],[330,90,70,45],[360,160,40,35],[260,70,28,20],[430,190,40,22]];
    blobs.forEach(b=>{for(let i=0;i<7;i++){g.beginPath();g.ellipse(b[0]+r()*30-15,b[1]+r()*24-12,b[2]*(.5+r()*.6),b[3]*(.5+r()*.6),r()*3,0,7);g.fill()}});
    g.fillStyle='#fff';g.fillRect(0,0,w,14);g.fillRect(0,h-12,w,12);
    g.fillStyle='rgba(255,255,255,.45)';for(let i=0;i<20;i++){g.beginPath();g.ellipse(r()*w,r()*h,20+r()*30,5+r()*7,0,0,7);g.fill()}
  });
}

// ---------- materiais ----------
export const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));
export function mesh(geo,mat,{cast=true,recv=true}={}){const m=new THREE.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=recv;return m}
export function box(w,h,d,mat,x=0,y=0,z=0,opt){const m=mesh(new THREE.BoxGeometry(w,h,d),mat,opt);m.position.set(x,y,z);return m}
export function cyl(rt,rb,h,mat,seg=24,x=0,y=0,z=0,open=false,opt){const m=mesh(new THREE.CylinderGeometry(rt,rb,h,seg,1,open),mat,opt);m.position.set(x,y,z);return m}
