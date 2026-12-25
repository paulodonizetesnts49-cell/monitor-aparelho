import * as THREE from 'three';
import {M,mesh,canvasTex} from './util.js';
const inkM=t=>new THREE.ShaderMaterial({uniforms:{t:{value:t}},side:THREE.BackSide,vertexShader:'uniform float t;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*t,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.03,.025,.05,1.);}'});
const IK={};
export function ink(m,t=.012){IK[t]=IK[t]||inkM(t);const o=new THREE.Mesh(m.geometry,IK[t]);m.add(o);return m}
const R=.36,K='#15101c';
// rosto desenhado: olho redondo de desenho; a Bia ganha cilios e batom suave
export function draw(g,L,F){
  g.clearRect(0,0,512,512);g.save();g.scale(2,2);g.lineCap='round';g.lineJoin='round';
  const cx=128,ey=104,sp=42,br=F.brow||[0,0],lk=F.look||[0,0];
  [-1,1].forEach(s=>{const ex=cx+s*sp,e=F.eyes||'open';g.strokeStyle=K;
    if(e==='happy'){g.lineWidth=9;g.beginPath();g.arc(ex,ey+12,23,Math.PI*1.1,Math.PI*1.9);g.stroke()}
    else if(e==='shut'){g.lineWidth=8;g.beginPath();g.moveTo(ex+s*20,ey-13);g.lineTo(ex-s*14,ey);g.lineTo(ex+s*20,ey+13);g.stroke()}
    else if(e==='blink'){g.lineWidth=8;g.beginPath();g.moveTo(ex-24,ey+2);g.quadraticCurveTo(ex,ey+15,ex+24,ey+2);g.stroke()}
    else{const w=e==='wide',r=w?36:30;g.fillStyle='#fff';g.beginPath();g.arc(ex,ey,r,0,7);g.fill();g.lineWidth=4;g.stroke();
      const px=ex+lk[0]*13,py=ey+lk[1]*13;g.fillStyle=L.eye||'#4a2a18';g.beginPath();g.arc(px,py,w?13:18,0,7);g.fill();g.fillStyle='#0c070c';g.beginPath();g.arc(px,py,w?8:11,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(px-5,py-6,w?3.5:5,0,7);g.fill();
      if(e==='half'){g.fillStyle=L.lid;g.beginPath();g.arc(ex,ey,r+1,Math.PI,0);g.fill();g.lineWidth=6;g.beginPath();g.moveTo(ex-r,ey);g.lineTo(ex+r,ey);g.stroke()}
      if(L.fem){const y=e==='half'?ey:ey-r*.62;g.lineWidth=6;[0,1].forEach(i=>{g.beginPath();g.moveTo(ex+s*(r-4+i*3),y+i*9);g.lineTo(ex+s*(r+10+i*2),y-9+i*13);g.stroke()})}}
    g.strokeStyle=L.browC||'#1d1412';g.lineWidth=L.fem?8:12;const y=54-br[0]*13+(F.uni?s*F.uni*7:0);g.beginPath();g.moveTo(ex+s*24,y+br[1]*-8);g.quadraticCurveTo(ex,y-7,ex-s*20,y+br[1]*13);g.stroke()});
  g.strokeStyle='rgba(70,30,18,.8)';g.lineWidth=5;g.beginPath();g.moveTo(cx-9,146);g.quadraticCurveTo(cx,155,cx+9,146);g.stroke();
  if(L.fem){g.fillStyle='rgba(235,90,80,.28)';[-1,1].forEach(s=>{g.beginPath();g.ellipse(cx+s*70,158,17,11,0,0,7);g.fill()})}
  if(L.stache){g.fillStyle=L.stache;[-1,1].forEach(s=>{g.beginPath();g.moveTo(cx,160);g.bezierCurveTo(cx+s*22,150,cx+s*46,158,cx+s*54,176);g.bezierCurveTo(cx+s*30,180,cx+s*12,178,cx,172);g.fill()})}
  const my=192,m=F.mouth||'smile';g.strokeStyle=L.fem?'#7a2030':K;g.lineWidth=6.5;
  if(m==='smile'){g.beginPath();g.moveTo(cx-30,my-7);g.quadraticCurveTo(cx,my+18,cx+30,my-7);g.stroke()}
  else if(m==='smirk'){g.beginPath();g.moveTo(cx-24,my+3);g.quadraticCurveTo(cx+8,my+8,cx+32,my-12);g.stroke()}
  else if(m==='flat'){g.beginPath();g.moveTo(cx-24,my);g.lineTo(cx+24,my);g.stroke()}
  else if(m==='sad'){g.beginPath();g.moveTo(cx-26,my+9);g.quadraticCurveTo(cx,my-12,cx+26,my+9);g.stroke()}
  else{const h={talk:17,open:30,shout:44,o:25,grin:26}[m]||24,w={o:16,shout:43,grin:44}[m]||34;
    const P=()=>{g.beginPath();if(m==='grin'){g.moveTo(cx-w,my-9);g.quadraticCurveTo(cx,my-1,cx+w,my-9);g.quadraticCurveTo(cx+w*.7,my+h+4,cx,my+h+4);g.quadraticCurveTo(cx-w*.7,my+h+4,cx-w,my-9);g.closePath()}else g.ellipse(cx,my+h*.25,w,h*.75,0,0,7)};
    g.fillStyle='#4a1020';P();g.fill();g.save();P();g.clip();g.fillStyle='#e4606e';g.beginPath();g.ellipse(cx,my+h*.95,w*.7,h*.42,0,0,7);g.fill();if(m!=='o'){g.fillStyle='#fff';g.fillRect(cx-w,my-h*.5,w*2,h*(m==='grin'?.75:.32))}g.restore();P();g.stroke()}
  if(F.sweat){g.fillStyle='#7fd0ff';g.strokeStyle=K;g.lineWidth=3.5;[[226,62],[28,44]].forEach(p=>{g.beginPath();g.moveTo(p[0],p[1]-20);g.quadraticCurveTo(p[0]-17,p[1]+10,p[0],p[1]+14);g.quadraticCurveTo(p[0]+17,p[1]+10,p[0],p[1]-20);g.fill();g.stroke()})}
  g.restore();
}
function cap(){const g=new THREE.SphereGeometry(R*1.006,48,36,Math.PI/2-1,2,Math.PI/2-.9,1.8),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/(2*R*Math.sin(1)),.5+p.getY(i)/(2*R*Math.sin(.9)));return g}
const CAP=cap();
const lathe=(p,m)=>mesh(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),32),m);
export const ball=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const b=mesh(new THREE.SphereGeometry(r,24,18),m);b.position.set(x,y,z);b.scale.set(sx,sy,sz);return b};
export const limb=(r,l,m,y)=>{const c=mesh(new THREE.CapsuleGeometry(r,l,6,16),m);c.position.y=y;return ink(c,.01)};
export function makePerson(L){
  const skin=M({color:L.skin,roughness:.55}),shirt=M({color:L.shirt,roughness:.75}),pant=M({color:L.pants,roughness:.8}),shoe=M({color:L.shoe,roughness:.5}),hair=M({color:L.hair,roughness:.9}),trim=M({color:L.trim||'#fff',roughness:.7});
  const root=new THREE.Group(),hip=new THREE.Group();root.add(hip);hip.position.y=.78;
  hip.add(ink(ball(.165,pant,0,0,0,1.12,.8,.92)));
  const legs=[-1,1].map(s=>{const th=new THREE.Group();th.position.set(s*.1,-.03,0);hip.add(th);
    th.add(limb(.062,.24,L.shorts?skin:pant,-.17));
    if(L.shorts){const q=lathe([[.0,-.2],[.115,-.2],[.12,-.17],[.098,.04],[0,.05]],pant);ink(q,.01);th.add(q)}
    const kn=new THREE.Group();kn.position.y=-.34;th.add(kn);kn.add(limb(.056,.22,L.shorts?(L.bare?skin:M({color:'#ffffff'})):pant,-.16));
    if(L.shorts&&!L.bare){const b=mesh(new THREE.TorusGeometry(.06,.016,8,20),trim);b.rotation.x=Math.PI/2;b.position.y=-.03;kn.add(b)}
    kn.add(ink(L.fins?ball(.15,shoe,0,-.37,.16,.85,.28,1.9):ball(.09,shoe,0,-.355,.05,.9,.62,1.5)));return{th,kn}});
  const torso=new THREE.Group();torso.position.y=.04;hip.add(torso);
  const w=L.fem?.92:1.06;
  const t=lathe([[0,-.13],[.212,-.13],[.212,-.09],[L.fem?.15:.172,.14],[.185,.32],[.15,.43],[.07,.48],[0,.485]],shirt);t.scale.set(w,1,.9);ink(t);torso.add(t);
  const co=mesh(new THREE.TorusGeometry(.085,.02,10,24),trim);co.rotation.x=Math.PI/2;co.position.y=.46;torso.add(co);
  if(L.tie){const v=mesh(new THREE.BoxGeometry(.12,.3,.02),M({color:'#fff'}));v.position.set(0,.29,.16);v.rotation.x=-.05;torso.add(v);const ti=mesh(new THREE.ConeGeometry(.036,.27,4),M({color:L.tie}));ti.position.set(0,.29,.18);torso.add(ti)}
  if(L.whistle){const c=mesh(new THREE.TorusGeometry(.13,.008,8,32),M({color:'#ffd23f'}));c.position.set(0,.36,.11);c.rotation.x=-.35;c.scale.y=1.05;torso.add(c)}
  const sash=new THREE.Group();sash.visible=false;torso.add(sash);{const b=mesh(new THREE.TorusGeometry(.225,.032,4,40),M({color:'#ff4f9a'}));b.scale.set(.98,1.12,.95);b.rotation.set(Math.PI/2,.0,0);const g=new THREE.Group();g.rotation.z=.82;g.position.y=.17;g.add(b);sash.add(g)}
  const arms=[-1,1].map(s=>{const sh=new THREE.Group();sh.position.set(s*.185*w,.36,0);torso.add(sh);
    sh.add(limb(.046,.17,L.long?shirt:skin,-.12));if(!L.long){const q=lathe([[0,-.13],[.075,-.13],[.078,-.1],[.06,.03],[0,.045]],shirt);ink(q,.009);sh.add(q)}
    const el=new THREE.Group();el.position.y=-.24;sh.add(el);el.add(limb(.04,.15,L.long?shirt:skin,-.1));const hand=new THREE.Group();hand.position.y=-.25;el.add(hand);hand.add(ink(ball(.062,skin,0,0,0),.01));
    const fing=limb(.02,.075,skin,-.08);hand.add(fing);fing.visible=false;return{sh,el,hand,fing}});
  const head=new THREE.Group();head.position.y=.76;torso.add(head);
  const h=mesh(new THREE.SphereGeometry(R,48,32),skin);h.scale.set(1.02,.98,.96);ink(h,.014);head.add(h);
  [-1,1].forEach(s=>head.add(ink(ball(.062,skin,s*.355,-.03,0,.55,1,.8),.01)));
  const cv=document.createElement('canvas');cv.width=cv.height=512;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
  const f=new THREE.Mesh(CAP,new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));f.scale.copy(h.scale);head.add(f);
  const hc=(a,x)=>{const c=mesh(new THREE.SphereGeometry(R*1.05,40,24,0,Math.PI*2,0,a),hair);c.rotation.x=x;c.scale.set(1.03,1,1);ink(c,.012);head.add(c)};
  const tail=new THREE.Group();head.add(tail);
  if(L.style==='puff'){hc(1.42,-.62);// cabelo preso, coque cacheado e faixa
    tail.position.set(0,.3,-.2);const pts=[[0,.16,-.06,.2],[.15,.13,-.06,.13],[-.15,.13,-.06,.13],[0,.3,-.04,.13],[.11,.26,-.1,.12],[-.11,.26,-.1,.12],[.17,.02,-.12,.11],[-.17,.02,-.12,.11],[0,.12,-.22,.14],[.09,.15,.07,.11],[-.09,.15,.07,.11]];pts.forEach(p=>tail.add(ink(ball(p[3],hair,p[0],p[1],p[2]),.01)));
    const sc=mesh(new THREE.TorusGeometry(.12,.035,10,24),M({color:'#ff3d6e'}));sc.rotation.x=1.2;tail.add(sc);
    [-1,1].forEach(s=>{head.add(ball(.026,M({color:'#ffd23f',metalness:.5,roughness:.3}),s*.365,-.11,.02))})}
  else if(L.style==='quiff'){hc(1.3,-.55);[[-.16,.25,.17,.1],[-.05,.31,.19,.12],[.08,.32,.17,.12],[.19,.26,.12,.1],[0,.35,.04,.14]].forEach(p=>head.add(ink(ball(p[3],hair,p[0],p[1],p[2],1.15,.8,1),.01)));[-1,1].forEach(s=>head.add(ball(.07,hair,s*.33,.07,.0,.5,1.4,1)))}
  else if(L.style==='hat'){const hm=M({color:L.hat,roughness:.8});hc(1.5,-.4);const b=mesh(new THREE.CylinderGeometry(.5,.5,.03,40),hm);b.position.y=.2;ink(b,.01);head.add(b);const d=mesh(new THREE.CylinderGeometry(.27,.33,.26,32),hm);d.position.y=.33;ink(d,.012);head.add(d);const r=mesh(new THREE.CylinderGeometry(.335,.345,.06,32),M({color:L.band||'#111'}));r.position.y=.24;head.add(r)}
  if(L.shades){const m=M({color:'#0c0c12',roughness:.15,metalness:.4});[-1,1].forEach(s=>head.add(ball(.11,m,s*.125,.05,.32,1,.75,.3)));const b=mesh(new THREE.BoxGeometry(.12,.025,.03),m);b.position.set(0,.07,.36);head.add(b)}
  const crown=new THREE.Group();crown.visible=false;crown.position.y=.36;head.add(crown);{const gm=M({color:'#ffd23f',metalness:.5,roughness:.25});const q=mesh(new THREE.CylinderGeometry(.2,.18,.09,24,1,true),gm);gm.side=THREE.DoubleSide;crown.add(q);for(let i=0;i<8;i++){const a=i/8*6.283,k=mesh(new THREE.ConeGeometry(.045,.13,8),gm);k.position.set(Math.cos(a)*.19,.1,Math.sin(a)*.19);crown.add(k)}}
  let key='';const c={sash,crown,root,hip,torso,head,legs,arms,tail,L};
  c.face=F=>{const k=JSON.stringify(F);if(k===key)return;key=k;draw(cv.getContext('2d'),L,F);tx.needsUpdate=true};
  c.pose=(P={})=>{hip.position.y=.78+(P.y||0);hip.rotation.set(P.lx||0,P.ry||0,P.lz||0);torso.rotation.set(P.tx||0,P.ty||0,P.tz||0);head.rotation.set(...(P.head||[0,0,0]));tail.rotation.x=P.tail||0;
    const A=P.arms||[{}],G=P.legs||[{}];arms.forEach((a,i)=>{const q=A[i]||A[0];a.sh.rotation.set(-(q.f||0),0,(i?1:-1)*(q.o??.16));a.el.rotation.set(-(q.e??.15),0,(i?1:-1)*(q.eo||0));a.fing.visible=!!q.p});
    legs.forEach((l,i)=>{const q=G[i]||G[0];l.th.rotation.set(-(q.f||0),0,(i?1:-1)*(q.o||0));l.kn.rotation.set(q.k||0,0,0)})};
  c.at=(x,y,z,r=0)=>{root.visible=true;root.position.set(x,y,z);root.rotation.set(0,r,0);root.scale.setScalar(1)};
  root.traverse(o=>{if(o.isMesh&&o.material.isShaderMaterial)o.castShadow=false});
  return c;
}
export function makeBall(){const g=new THREE.Group(),w=mesh(new THREE.SphereGeometry(.15,32,24),M({color:'#fff',roughness:.4}));ink(w,.01);g.add(w);
  const k=M({color:'#15151d',roughness:.5}),p=new THREE.IcosahedronGeometry(1).attributes.position,seen=[];
  for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i).normalize();if(seen.some(s=>s.distanceTo(v)<.1))continue;seen.push(v);const c=mesh(new THREE.SphereGeometry(.1555,5,4,0,6.2832,0,.36),k,{cast:false});c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);g.add(c)}return g}
