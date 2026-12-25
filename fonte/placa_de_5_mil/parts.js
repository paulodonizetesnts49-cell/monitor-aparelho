import * as THREE from 'three';
import {M,mesh,box,cyl,canvasTex} from './util.js';
import {ink,draw,ball,limb} from './people.js';
const RB=(w,h,d,r=.07)=>{const s=new THREE.Shape(),x=w/2-r,y=h/2-r;s.absarc(x,y,r,0,Math.PI/2);s.absarc(-x,y,r,Math.PI/2,Math.PI);s.absarc(-x,-y,r,Math.PI,Math.PI*1.5);s.absarc(x,-y,r,Math.PI*1.5,Math.PI*2);const g=new THREE.ExtrudeGeometry(s,{depth:d-.04,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:8});g.translate(0,0,-(d-.04)/2);return g};
export function makeFan(r,col='#20242f',glow='#63e0ff'){const G=new THREE.Group(),m=M({color:col,roughness:.5}),gl=new THREE.MeshBasicMaterial({color:glow});const ring=mesh(new THREE.TorusGeometry(r,r*.07,10,48),gl,{cast:false});G.add(ring);const d=mesh(new THREE.CircleGeometry(r,40),M({color:'#0d0f16'}),{cast:false});d.position.z=-.02;G.add(d);
  const rot=new THREE.Group();for(let i=0;i<9;i++){const s=new THREE.Shape();s.moveTo(r*.2,-.0);s.quadraticCurveTo(r*.6,r*.05,r*.93,r*.02);s.quadraticCurveTo(r*.95,r*.25,r*.86,r*.36);s.quadraticCurveTo(r*.5,r*.32,r*.2,r*.12);const b=mesh(new THREE.ShapeGeometry(s),M({color:'#8f98b3',side:THREE.DoubleSide,roughness:.4}));b.rotation.z=i/9*6.283;rot.add(b)}const c=cyl(r*.24,r*.24,.05,m,24);c.rotation.x=Math.PI/2;rot.add(c);G.add(rot);G.spin=a=>rot.rotation.z=a;G.glow=gl;return G}
// personagem-peca: corpo em caixa, rosto desenhado, bracos e pernas
export function makePart(kind){
  const gpu=kind==='gpu',W=gpu?1.0:1.05,H=gpu?1.55:1.05,D=gpu?.32:.2,L=gpu?{eye:'#3a1a6a',lid:'#6a3fe0',browC:'#1b1030',fem:1}:{eye:'#5a3216',lid:'#a9b0bd',browC:'#2a2f3a'};
  const root=new THREE.Group(),hip=new THREE.Group();root.add(hip);hip.position.y=.6;const lm=M({color:gpu?'#20242f':'#e8b23a',roughness:.5,metalness:gpu?0:.3}),sk=M({color:'#ffffff',roughness:.5}),sh=M({color:gpu?'#ff4fc0':'#1e9a5a',roughness:.5});
  const legs=[-1,1].map(s=>{const th=new THREE.Group();th.position.set(s*.22,0,0);hip.add(th);th.add(limb(.06,.2,lm,-.13));const kn=new THREE.Group();kn.position.y=-.27;th.add(kn);kn.add(limb(.055,.16,lm,-.12));kn.add(ink(ball(.12,sh,0,-.27,.06,.95,.6,1.45)));return{th,kn}});
  const torso=new THREE.Group();hip.add(torso);const bd=new THREE.Group();bd.position.y=H/2;torso.add(bd);let fan;
  if(gpu){bd.add(ink(mesh(RB(W,H,D,.12),M({color:'#8f66ff',roughness:.35})),.016));
    const p=box(.07,H*.94,D*.7,M({color:'#cfd6e4',metalness:.6,roughness:.3}),-W/2-.03,0,-.02);bd.add(ink(p,.01));
    for(let i=0;i<12;i++)bd.add(box(.05,.045,.06,M({color:'#ffd23f',metalness:.6,roughness:.3}),W/2+.03,-.45+i*.062,-.04));
    fan=makeFan(.29);fan.position.set(0,-.42,D/2+.012);bd.add(fan);
    [-1,1].forEach(s=>{const q=box(.05,.5,.03,new THREE.MeshBasicMaterial({color:'#ff7be0'}),s*.42,-.42,D/2);bd.add(q)})}
  else{bd.add(ink(mesh(RB(W,H,.1,.05),M({color:'#1e9a5a',roughness:.5})),.014));const i=mesh(RB(W*.86,H*.86,.16,.09),M({color:'#dfe4ec',metalness:.15,roughness:.35}));i.position.z=.05;bd.add(ink(i,.01));
    for(let k=0;k<11;k++)[-1,1].forEach(s=>bd.add(box(.035,.07,.05,M({color:'#ffd23f',metalness:.6,roughness:.3}),-.42+k*.084,s*(H/2+.03),0)))}
  const cv=document.createElement('canvas');cv.width=cv.height=512;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
  const f=new THREE.Mesh(new THREE.PlaneGeometry(.95,.95),new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.6}));f.position.set(0,gpu?.26:-.02,gpu?D/2+.024:.155);bd.add(f);
  const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*(W/2+.03),gpu?.1:-.05,0);bd.add(a);a.scale.setScalar(1.2);a.add(limb(.045,.17,lm,-.12));const el=new THREE.Group();el.position.y=-.24;a.add(el);el.add(limb(.04,.15,lm,-.1));const hand=new THREE.Group();hand.position.y=-.25;el.add(hand);hand.add(ink(ball(.075,sk,0,0,0),.01));const fing=limb(.024,.09,sk,-.1);hand.add(fing);fing.visible=false;return{sh:a,el,hand,fing}});
  const shades=new THREE.Group();{const m=M({color:'#0b0b12',roughness:.12,metalness:.5});[-1,1].forEach(s=>{const q=mesh(RB(.32,.22,.05,.08),m);q.position.x=s*.175;shades.add(ink(q,.01));const h=new THREE.Mesh(new THREE.PlaneGeometry(.05,.16),new THREE.MeshBasicMaterial({color:'#8fd8ff'}));h.position.set(s*.175-.06,.01,.032);h.rotation.z=-.5;shades.add(h)});shades.add(box(.12,.04,.04,m,0,.03,0))}shades.visible=false;f.add(shades);shades.position.set(0,.09,.05);
  let key='';const c={root,hip,torso,arms,legs,shades,fan,bd};
  c.face=F=>{const k=JSON.stringify(F);if(k===key)return;key=k;draw(cv.getContext('2d'),L,F);tx.needsUpdate=true};
  c.pose=(P={})=>{hip.position.y=.6+(P.y||0);hip.rotation.set(P.lx||0,P.ry||0,P.lz||0);torso.rotation.set(P.tx||0,P.ty||0,P.tz||0);torso.scale.set(1/(P.sq||1),P.sq||1,1);const A=P.arms||[{}],G=P.legs||[{}];arms.forEach((a,i)=>{const q=A[i]||A[0];a.sh.rotation.set(-(q.f||0),0,(i?1:-1)*(q.o??.16));a.el.rotation.set(-(q.e??.15),0,(i?1:-1)*(q.eo||0));a.fing.visible=!!q.p});legs.forEach((l,i)=>{const q=G[i]||G[0];l.th.rotation.set(-(q.f||0),0,(i?1:-1)*(q.o||0));l.kn.rotation.set(q.k||0,0,0)})};
  c.at=(x,y,z,r=0,rz=0)=>{root.visible=true;root.position.set(x,y,z);root.rotation.set(0,r,rz);root.scale.setScalar(1)};return c}
export {RB};
