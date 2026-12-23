import * as THREE from 'three';
import {M,mesh,lerp,cl} from './util.js';
const inkM=t=>new THREE.ShaderMaterial({uniforms:{t:{value:t}},side:THREE.BackSide,vertexShader:'uniform float t;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*t,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.03,.025,.05,1.);}'});
const IK={};
export function ink(m,t=.012){IK[t]=IK[t]||inkM(t);const o=new THREE.Mesh(m.geometry,IK[t]);m.add(o);return m}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function lathe(p,m,s=28,a=0,b=Math.PI*2){return mesh(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),s,a,b),m)}
export function faceDraw(g,F){
  g.clearRect(0,0,512,512);g.save();g.scale(2,2);g.lineCap='round';g.lineJoin='round';
  const cx=128,ey=100,sp=43,br=F.brow||[0,0],lk=F.look||[0,0];
  [-1,1].forEach(s=>{
    const ex=cx+s*sp;
    if(F.eyes==='spiral'){g.fillStyle='#fff';g.beginPath();g.arc(ex,ey,33,0,7);g.fill();g.strokeStyle='#15101c';g.lineWidth=5;g.stroke();g.lineWidth=4.5;g.beginPath();for(let i=0;i<60;i++){const a=i*.27*s+(F.ph||0),r=i*.46;g[i?'lineTo':'moveTo'](ex+Math.cos(a)*r,ey+Math.sin(a)*r)}g.stroke()}
    else if(F.eyes==='shut'){g.strokeStyle='#15101c';g.lineWidth=8;g.beginPath();g.moveTo(ex-s*20,ey-13);g.lineTo(ex+s*-0+s*14,ey);g.lineTo(ex-s*20,ey+13);g.stroke()}
    else if(F.eyes==='blink'){g.strokeStyle='#15101c';g.lineWidth=8;g.beginPath();g.moveTo(ex-24,ey+2);g.quadraticCurveTo(ex,ey+16,ex+24,ey+2);g.stroke()}
    else{const w=F.eyes==='wide',r=w?36:30;g.fillStyle='#fff';g.beginPath();g.arc(ex,ey,r,0,7);g.fill();
      g.fillStyle='#15101c';g.beginPath();g.arc(ex+lk[0]*13,ey+lk[1]*13,w?9:14,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(ex+lk[0]*13-4,ey+lk[1]*13-5,w?3:4.5,0,7);g.fill();
      if(F.eyes==='half'){g.fillStyle='#8a5534';g.beginPath();g.arc(ex,ey,r+1,Math.PI,0);g.fill();g.strokeStyle='#15101c';g.lineWidth=6;g.beginPath();g.moveTo(ex-r,ey);g.lineTo(ex+r,ey);g.stroke()}
      g.strokeStyle='#15101c';g.lineWidth=5.5;g.beginPath();g.arc(ex,ey,r,0,7);g.stroke()}
    g.strokeStyle='#17100e';g.lineWidth=13;const y=52-br[0]*13;g.beginPath();g.moveTo(ex+s*24,y+br[1]*-8);g.lineTo(ex-s*22,y+br[1]*13);g.stroke();
  });
  const my=196,m=F.mouth||'smile';g.strokeStyle='#15101c';g.lineWidth=6;
  if(m==='smile'){g.beginPath();g.moveTo(cx-28,my-6);g.quadraticCurveTo(cx,my+18,cx+30,my-10);g.stroke()}
  else if(m==='flat'){g.beginPath();g.moveTo(cx-24,my+2);g.lineTo(cx+24,my+2);g.stroke()}
  else if(m==='wave'){g.beginPath();g.moveTo(cx-32,my+4);for(let i=0;i<=16;i++)g.lineTo(cx-32+i*4,my+4+Math.sin(i*1.1)*6);g.stroke()}
  else{const h={talk:20,open:36,shout:48,o:26}[m]||24,w=m==='o'?17:m==='shout'?46:36;
    g.fillStyle='#4a1020';g.beginPath();g.ellipse(cx,my+h*.3,w,h*.75,0,0,7);g.fill();g.save();g.clip();g.fillStyle='#e4606e';g.beginPath();g.ellipse(cx,my+h*.95,w*.7,h*.4,0,0,7);g.fill();if(m!=='o'){g.fillStyle='#fff';g.fillRect(cx-w,my-h*.5,w*2,h*.32)}g.restore();g.beginPath();g.ellipse(cx,my+h*.3,w,h*.75,0,0,7);g.stroke()}
  // nariz e bigodao
  g.fillStyle='#a86a44';g.beginPath();g.ellipse(cx,140,17,14,0,0,7);g.fill();g.lineWidth=4;g.stroke();
  g.fillStyle='#1d1412';[-1,1].forEach(s=>{g.beginPath();g.moveTo(cx,152);g.bezierCurveTo(cx+s*26,142,cx+s*56,158,cx+s*74,140);g.bezierCurveTo(cx+s*72,186,cx+s*26,186,cx,170);g.fill()});
  if(F.sweat){g.fillStyle='#7fd0ff';g.strokeStyle='#15101c';g.lineWidth=3.5;[[222,60],[30,40]].forEach(p=>{g.beginPath();g.moveTo(p[0],p[1]-20);g.quadraticCurveTo(p[0]-17,p[1]+10,p[0],p[1]+14);g.quadraticCurveTo(p[0]+17,p[1]+10,p[0],p[1]-20);g.fill();g.stroke()})}
  g.restore();
}
export function aiDraw(g,A){ // tela de LED com rosto entediado
  g.fillStyle='#07141c';g.fillRect(0,0,256,176);g.fillStyle='rgba(120,255,220,.05)';for(let y=0;y<176;y+=8)g.fillRect(0,y,256,3);
  g.fillStyle='#8dffd6';g.shadowColor='#3dffc0';g.shadowBlur=14;const b=A.blink;
  [78,178].forEach(x=>{if(A.mood==='bored'){g.fillRect(x-24,64,48,b?7:20);g.fillRect(x-30,54,60,8)}else{g.beginPath();g.arc(x,68,b?4:20,0,7);g.fill()}});
  if(A.talk)g.fillRect(128-34,122-A.talk*13,68,8+A.talk*26);else if(A.mood==='bored')g.fillRect(92,122,72,8);else{g.lineWidth=9;g.strokeStyle='#8dffd6';g.beginPath();g.arc(128,100,38,.4,Math.PI-.4);g.stroke()}
  g.shadowBlur=0;
}
const R=.33;
function cap(){const g=new THREE.SphereGeometry(R*1.006,48,36,Math.PI/2-1,2,Math.PI/2-.9,1.8),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/(2*R*Math.sin(1)),.5+p.getY(i)/(2*R*Math.sin(.9)));return g}
export function makeHero(){
  const teal=M({color:'#1a45d6',metalness:.3,roughness:.32}),dark=M({color:'#0d1f73',metalness:.4,roughness:.4}),org=M({color:'#ffb81c',metalness:.35,roughness:.38}),white=M({color:'#f4efe2',roughness:.45}),blk=M({color:'#1a1a24',roughness:.6}),suit=M({color:'#e8562a',roughness:.8}),skin=M({color:'#a86a44',roughness:.55}),hairM=M({color:'#1d1412',roughness:.9});
  const root=new THREE.Group(),bank=new THREE.Group(),pit=new THREE.Group(),hip=new THREE.Group();root.add(bank);bank.add(pit);pit.add(hip);hip.position.y=.80;
  const pilot=[],plates=[];const P=m=>{pilot.push(m);return m};const plate=(m,off,rot)=>{plates.push({m,p:m.position.clone(),r:m.rotation.clone(),off,rot:rot||[0,0,0]});return m};
  // pelve
  const pel=mesh(new THREE.SphereGeometry(.17,24,16),dark);pel.scale.set(1.1,.75,.9);ink(pel);hip.add(pel);
  const legs=[-1,1].map(s=>{
    const th=new THREE.Group();th.position.set(s*.115,-.04,0);hip.add(th);
    const u=P(mesh(new THREE.CapsuleGeometry(.05,.26,4,10),suit));u.position.y=-.18;th.add(u);
    const tp=mesh(new THREE.CapsuleGeometry(.088,.15,6,16),teal);tp.position.y=-.17;ink(tp);th.add(tp);plate(tp,[s*.12,0,.0],[0,0,s*.25]);
    const st=mesh(new THREE.BoxGeometry(.05,.17,.03),org);st.position.set(0,-.01,.08);tp.add(st);
    const kn=new THREE.Group();kn.position.y=-.36;th.add(kn);
    const k=mesh(new THREE.SphereGeometry(.072,16,12),org);ink(k,.009);kn.add(k);
    const l=P(mesh(new THREE.CapsuleGeometry(.045,.2,4,10),suit));l.position.y=-.15;kn.add(l);
    const bt=lathe([[0,-.18],[.115,-.18],[.12,-.1],[.085,0],[.095,.13],[.0,.14]],white);bt.position.y=-.19;ink(bt);kn.add(bt);plate(bt,[s*.1,0,.05]);
    const ft=mesh(new THREE.SphereGeometry(.12,20,14),org);ft.scale.set(.95,.5,1.45);ft.position.set(0,-.17,.05);ink(ft);bt.add(ft);
    return {th,kn};
  });
  const tor=new THREE.Group();hip.add(tor);
  const inner=P(mesh(new THREE.CapsuleGeometry(.15,.26,6,18),suit));inner.position.y=.27;tor.add(inner);
  const back=lathe([[0,.02],[.17,.04],[.27,.2],[.3,.38],[.24,.52],[.16,.57]],teal,20,Math.PI/2,Math.PI);back.material=teal.clone();back.material.side=THREE.DoubleSide;tor.add(back);ink(back);
  const front=lathe([[0,.02],[.17,.04],[.27,.2],[.3,.38],[.24,.52],[.16,.57]],back.material,20,-Math.PI/2,Math.PI);ink(front);tor.add(front);plate(front,[-.0,-.06,.34],[.95,0,0]);
  const scr=document.createElement('canvas');scr.width=256;scr.height=176;const stx=new THREE.CanvasTexture(scr);stx.colorSpace=THREE.SRGBColorSpace;
  const bez=mesh(new THREE.BoxGeometry(.34,.25,.06),org);bez.position.set(0,.33,.29);ink(bez);front.add(bez);
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(.29,.2),new THREE.MeshBasicMaterial({map:stx,toneMapped:false}));sm.position.z=.033;bez.add(sm);
  const belt=mesh(new THREE.TorusGeometry(.19,.035,10,30),org);belt.rotation.x=Math.PI/2;belt.position.y=.07;tor.add(belt);
  const col=mesh(new THREE.TorusGeometry(.2,.045,12,32),white);col.rotation.x=Math.PI/2;col.position.y=.56;ink(col,.009);tor.add(col);
  // turbinas
  const tm=new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}),tm2=new THREE.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false});
  const turb=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*.33,.4,-.2);tor.add(g);
    const b=lathe([[.0,.26],[.09,.25],[.135,.16],[.14,-.08],[.1,-.22],[0,-.21]],org);ink(b);g.add(b);
    const r=mesh(new THREE.TorusGeometry(.125,.028,10,24),white);r.rotation.x=Math.PI/2;r.position.y=.17;g.add(r);
    const fin=mesh(new THREE.BoxGeometry(.18,.16,.025),dark);fin.position.set(s*.17,-.05,0);fin.rotation.z=s*.35;ink(fin);g.add(fin);
    const noz=mesh(new THREE.CylinderGeometry(.09,.11,.07,20),blk);noz.position.y=-.24;g.add(noz);
    const f=new THREE.Group();f.position.y=-.27;const c1=new THREE.Mesh(new THREE.ConeGeometry(.1,.9,16,1,true),tm);c1.rotation.x=Math.PI;c1.position.y=-.45;const c2=new THREE.Mesh(new THREE.ConeGeometry(.055,.55,14,1,true),tm2);c2.rotation.x=Math.PI;c2.position.y=-.27;f.add(c1,c2);g.add(f);return {g,f}});
  const arms=[-1,1].map(s=>{const sh=new THREE.Group();sh.position.set(s*.3,.45,0);tor.add(sh);
    const pd=mesh(new THREE.SphereGeometry(.125,22,14),white);pd.scale.set(1,.9,1);ink(pd);sh.add(pd);plate(pd,[s*.1,.08,0]);
    const u=P(mesh(new THREE.CapsuleGeometry(.04,.2,4,10),suit));u.position.y=-.14;sh.add(u);
    const el=new THREE.Group();el.position.y=-.26;sh.add(el);
    const j=mesh(new THREE.CapsuleGeometry(.055,.1,4,12),dark);j.position.y=-.15;sh.add(j);
    const fa=lathe([[0,-.24],[.1,-.23],[.105,-.12],[.065,.02],[0,.03]],teal);ink(fa);el.add(fa);plate(fa,[s*.1,0,.04],[0,0,s*.3]);
    const cf=mesh(new THREE.TorusGeometry(.1,.022,8,22),org);cf.rotation.x=Math.PI/2;cf.position.y=-.2;fa.add(cf);
    const h=P(mesh(new THREE.SphereGeometry(.085,18,14),blk));h.position.y=-.3;ink(h,.008);el.add(h);return {sh,el,s}});
  const neck=new THREE.Group();neck.position.y=.56;tor.add(neck);
  const headG=P(new THREE.Group());headG.position.y=.34;neck.add(headG);
  const head=mesh(new THREE.SphereGeometry(R,48,32),skin);ink(head,.013);headG.add(head);
  [-1,1].forEach(s=>{const e=mesh(new THREE.SphereGeometry(.07,14,10),skin);e.scale.set(.5,1,.8);e.position.set(s*.33,-.01,0);ink(e,.008);headG.add(e)});
  const cv=document.createElement('canvas');cv.width=cv.height=512;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
  headG.add(new THREE.Mesh(cap(),new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})));
  const hairG=new THREE.Group();headG.add(hairG);
  for(let i=0;i<30;i++){const a=i*2.4,y=.12+(i/30)*.24,r=Math.sqrt(Math.max(0,.115-y*y*.85));const x=Math.cos(a)*r,z=Math.sin(a)*r-.05;if(z>.17&&y<.24)continue;const c=mesh(new THREE.SphereGeometry(.085,12,9),hairM);c.position.set(x,y,z);c.receiveShadow=false;hairG.add(c)}
  const dome=new THREE.Group();dome.position.y=.33;neck.add(dome);
  const gl=new THREE.Mesh(new THREE.SphereGeometry(.47,40,28),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.6);float s=smoothstep(.978,.988,dot(normalize(n),normalize(vec3(-.45,.55,.7))));float s2=smoothstep(.985,.995,dot(normalize(n),normalize(vec3(.5,.35,.8))));gl_FragColor=vec4(mix(vec3(.55,.9,1.),vec3(1.),s+s2),clamp(f*.35+s*.28+s2*.25+.02,0.,1.));}'}));
  dome.add(gl);gl.renderOrder=5;
  gl.scale.setScalar(.395/.47);
  const HS=1.0,HR=.39,hsm=teal.clone();hsm.side=THREE.DoubleSide;
  const sh=mesh(new THREE.SphereGeometry(HR,56,36,0,Math.PI*2,HS,Math.PI-HS),hsm);sh.rotation.x=Math.PI/2;ink(sh,.013);dome.add(sh);
  const rim=mesh(new THREE.TorusGeometry(HR*Math.sin(HS),.022,12,56),dark);rim.position.z=HR*Math.cos(HS);dome.add(rim);
  // queixeira: arco grosso que cobre o queixo
  const chin=mesh(new THREE.TorusGeometry(.315,.05,14,36,Math.PI*.62),white);chin.rotation.set(Math.PI/2,0,Math.PI*.19);chin.position.set(0,-.3,.02);chin.scale.set(1,1,1.35);ink(chin,.011);dome.add(chin);
  [-1,0,1].forEach(q=>{const v=mesh(new THREE.BoxGeometry(.045,.055,.03),dark);const a=q*.27;v.position.set(Math.sin(a)*.395,-.3,.02+Math.cos(a)*.395);v.rotation.y=a;dome.add(v)});
  // placas de metal: bochechas e testa fecham a abertura (sem bolha)
  const rad=Math.PI/180;[[90+37,27],[90-64,27]].forEach(q=>{const c=mesh(new THREE.SphereGeometry(HR+.012,18,22,q[0]*rad,q[1]*rad,76*rad,66*rad),hsm);ink(c,.012);dome.add(c)});
  const fh=mesh(new THREE.SphereGeometry(HR+.012,36,12,28*rad,124*rad,22*rad,33*rad),hsm);ink(fh,.012);dome.add(fh);
  // testeira dourada e crista
  const brow=mesh(new THREE.TorusGeometry(.305,.045,12,36,Math.PI*.6),org);brow.rotation.set(Math.PI/2-.12,0,Math.PI*.2);brow.position.set(0,.25,.0);brow.scale.set(1,1,1.2);ink(brow,.011);dome.add(brow);
  const crest=mesh(new THREE.TorusGeometry(HR+.012,.034,10,44,1.75),org);crest.rotation.y=Math.PI/2;crest.scale.set(1,1,1.5);ink(crest,.01);dome.add(crest);
  [-1,1].forEach(s=>{const e=mesh(new THREE.CylinderGeometry(.1,.125,.09,28),white);e.rotation.z=-s*Math.PI/2;e.position.set(s*.4,-.03,-.03);ink(e,.01);dome.add(e);const c=mesh(new THREE.CylinderGeometry(.055,.055,.12,20),dark);c.rotation.z=Math.PI/2;c.position.copy(e.position);dome.add(c);
    const f=mesh(new THREE.BoxGeometry(.03,.26,.12),dark);f.position.set(s*.42,.16,-.12);f.rotation.x=-.6;ink(f,.01);dome.add(f)});
  plate(dome,[0,.55,-.25],[-.7,0,0]);
  const h={root,bank,pit,hip,tor,legs,arms,neck,headG,dome,turb,pilot,hairG,glass:gl,_f:'',_a:''};
  h.face=F=>{const k=JSON.stringify(F);if(k===h._f)return;h._f=k;faceDraw(cv.getContext('2d'),F);tx.needsUpdate=true};
  h.ai=A=>{const k=JSON.stringify(A);if(k===h._a)return;h._a=k;aiDraw(scr.getContext('2d'),A);stx.needsUpdate=true};
  h.open=k=>plates.forEach((o,i)=>{const q=typeof k==='function'?k(i):k;o.m.position.set(o.p.x+o.off[0]*q,o.p.y+o.off[1]*q,o.p.z+o.off[2]*q);o.m.rotation.set(o.r.x+o.rot[0]*q,o.r.y+o.rot[1]*q,o.r.z+o.rot[2]*q)});
  h.pilotOn=b=>pilot.forEach(m=>m.visible=b);
  h.flame=(k,t=0,rev=0)=>turb.forEach((o,i)=>{o.f.visible=k>.01;o.f.scale.set(.8+k*.3,Math.max(.01,k*(1+.18*Math.sin(t*70+i*2))),.8+k*.3);o.g.rotation.set(rev,0,(i?1:-1)*(rev?-.12:0))});
  h.pose=p=>{const d=(a,b)=>a===undefined?b:a;hip.position.y=.80+d(p.bob,0);hip.rotation.set(0,0,0);tor.rotation.set(d(p.lx,0),d(p.ly,0),d(p.lz,0));const n=p.head||[0,0,0];neck.rotation.set(n[0],n[1],n[2]);
    arms.forEach((a,i)=>{const q=(p.arms&&(p.arms[i]||p.arms[0]))||{};a.sh.rotation.set(-d(q.f,0),0,a.s*d(q.o,.22));a.el.rotation.set(-d(q.e,.2),0,a.s*d(q.eo,0))});
    legs.forEach((l,i)=>{const q=(p.legs&&(p.legs[i]||p.legs[0]))||{};l.th.rotation.set(-d(q.f,0),0,(i?1:-1)*d(q.o,.06));l.kn.rotation.x=d(q.k,0)})};
  h.pose({});h.face({eyes:'open'});h.ai({mood:'bored',talk:0});h.flame(0);
  return h;
}
