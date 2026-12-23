import * as THREE from 'three';
import {M,mesh,box,cyl,canvasTex,rng,texCloud} from './util.js';
import {ink} from './people.js';
const F='"Inter","Arial Black",Impact,sans-serif';
export function buildField(){
  const G=new THREE.Group();
  const gt=canvasTex(1024,2048,(g,w,h)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#3fae4a':'#57c558';g.fillRect(0,i*h/16,w,h/16+1)}const r=rng(4);for(let i=0;i<26000;i++){g.fillStyle=r()<.5?'rgba(20,90,30,.16)':'rgba(190,255,150,.13)';g.fillRect(r()*w,r()*h,2,5)}
    g.strokeStyle='#fff';g.lineWidth=7;g.strokeRect(60,60,w-120,h-120);g.beginPath();g.moveTo(60,h/2);g.lineTo(w-60,h/2);g.stroke();g.beginPath();g.arc(w/2,h/2,130,0,7);g.stroke();g.strokeRect(w/2-230,60,460,250);g.strokeRect(w/2-120,60,240,100);g.strokeRect(w/2-230,h-310,460,250)});
  const gr=mesh(new THREE.PlaneGeometry(34,68),M({map:gt,roughness:.95}));gr.rotation.x=-Math.PI/2;G.add(gr);
  const out=mesh(new THREE.PlaneGeometry(400,400),M({color:'#c96f4a',roughness:1}));out.rotation.x=-Math.PI/2;out.position.y=-.03;G.add(out);
  // arquibancada com torcida (instanciada)
  const cols=['#ffd23f','#ffffff','#2f8f4e','#3a7bff','#ff6b6b','#ff9f43','#a78bfa','#4ecdc4'],sk=['#8a5534','#f0c49a','#5b3a26','#d79a6b'],r=rng(21),seats=[];
  const conc=M({color:'#dfe3ea',roughness:.9}),conc2=M({color:'#b8c0cc',roughness:.9});
  const side=(cx,cz,rot,len)=>{const s=new THREE.Group();s.position.set(cx,0,cz);s.rotation.y=rot;G.add(s);
    for(let k=0;k<11;k++){s.add(box(len,.9+k*.8,1.3,k%2?conc:conc2,0,(.9+k*.8)/2,-k*1.3));for(let x=-len/2+.5;x<len/2-.3;x+=.82)if(r()<.88)seats.push([new THREE.Vector3(x+(r()-.5)*.2,.9+k*.8,-k*1.3).applyEuler(new THREE.Euler(0,rot,0)).add(new THREE.Vector3(cx,0,cz)),r()])}
    const cv=canvasTex(2048,64,(g,w,h)=>{g.fillStyle='#0f3d8a';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){g.fillStyle=['#ffd23f','#1fa15a','#ff5a4e','#ffffff'][i%4];g.beginPath();const x=i*128;g.moveTo(x,0);g.lineTo(x+70,0);g.lineTo(x+40,h);g.lineTo(x-30,h);g.fill()}});
    s.add(box(len,.95,.12,M({map:cv}),0,.47,.95));s.add(box(len,.25,8,M({color:'#f4f6fa'}),0,14.5,-11));for(let x=-len/2+2;x<=len/2;x+=9)s.add(cyl(.16,.16,14.5,conc2,10,x,7.2,-14))};
  side(0,-38,0,46);side(0,38,Math.PI,46);side(-21,0,Math.PI/2,64);side(21,0,-Math.PI/2,64);
  const n=seats.length,b=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.24,.42,3,8),M({roughness:.9}),n),h=new THREE.InstancedMesh(new THREE.SphereGeometry(.23,10,8),M({roughness:.8}),n),m=new THREE.Matrix4(),c=new THREE.Color();
  seats.forEach((s,i)=>{b.setColorAt(i,c.set(cols[Math.floor(r()*cols.length)]));h.setColorAt(i,c.set(sk[Math.floor(r()*4)]))});b.frustumCulled=h.frustumCulled=false;G.add(b,h);
  G.crowd=(t,j)=>{seats.forEach(([p,q],i)=>{const y=p.y+Math.max(0,Math.sin(t*7+q*6.28))*.32*j;b.setMatrixAt(i,m.makeTranslation(p.x,y+.42,p.z));h.setMatrixAt(i,m.makeTranslation(p.x,y+1.05,p.z))});b.instanceMatrix.needsUpdate=h.instanceMatrix.needsUpdate=true};
  // gol
  const wh=M({color:'#fff',roughness:.35}),goal=new THREE.Group();goal.position.set(0,0,-31.8);G.add(goal);
  goal.add(ink(cyl(.08,.08,3,wh,14,-3.6,1.5,0)),ink(cyl(.08,.08,3,wh,14,3.6,1.5,0)));const tr=cyl(.08,.08,7.3,wh,14,0,3,0);tr.rotation.z=Math.PI/2;goal.add(ink(tr));
  const nt=canvasTex(64,64,(g)=>{g.clearRect(0,0,64,64);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=5;g.strokeRect(0,0,64,64)},{repeat:[24,10]});const nm=new THREE.MeshBasicMaterial({map:nt,transparent:true,side:THREE.DoubleSide,depthWrite:false});
  const bk=new THREE.Mesh(new THREE.PlaneGeometry(7.2,3.5),nm);bk.position.set(0,1.5,-.9);bk.rotation.x=.5;goal.add(bk);
  // ceu
  const sky=new THREE.Mesh(new THREE.SphereGeometry(300,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(mix(vec3(.62,.88,1.),vec3(.10,.42,.92),smoothstep(0.,.65,y)),1.);}'}));G.add(sky);
  const ct=texCloud();for(let i=0;i<16;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,opacity:.95,depthWrite:false,fog:false})),a=i/16*6.28+.2;s.position.set(Math.cos(a)*170,38+r()*45,Math.sin(a)*170);s.scale.set(60+r()*40,26+r()*14,1);G.add(s)}
  return G;
}
const fit=(g,t,x,y,s,c)=>{g.fillStyle=c;g.font=`900 ${s}px ${F}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
export function makePaper(){ // decreto gigante deitado no gramado
  const G=new THREE.Group(),w=1024,h=1400;
  const base=(g,st)=>{g.fillStyle='#fff6dc';g.fillRect(0,0,w,h);g.strokeStyle='#b99a5a';g.lineWidth=14;g.strokeRect(46,46,w-92,h-92);fit(g,'DECRETO-LEI',w/2,190,112,'#2a2018');fit(g,'Nº 3.199',w/2,310,92,'#2a2018');g.fillStyle='#8f8368';for(let i=0;i<13;i++)g.fillRect(120,430+i*62,i%4===3?520:784,17);
    if(st){g.save();g.translate(w/2,840);g.rotate(-.13);g.strokeStyle='#d3172a';g.lineWidth=30;g.fillStyle='rgba(255,246,220,.9)';g.fillRect(-420,-190,840,380);g.strokeRect(-420,-190,840,380);fit(g,'1941',0,12,310,'#d3172a');g.restore()}};
  const a=canvasTex(w,h,g=>base(g,0)),b=canvasTex(w,h,g=>base(g,1)),m=M({map:a,roughness:.9}),e=M({color:'#efe2bd'});
  const p=mesh(new THREE.BoxGeometry(3.4,.06,4.65),[e,e,m,e,e,e]);p.position.y=.04;G.add(p);G.stamped=v=>{m.map=v?b:a};return G}
export function makeStamp(){const G=new THREE.Group(),wd=M({color:'#a4552a',roughness:.5}),rd=M({color:'#d3172a',roughness:.6});
  G.add(ink(box(2.9,.3,1.45,rd,0,.15,0),.03),ink(box(3.05,.45,1.6,wd,0,.52,0),.03));
  const h=mesh(new THREE.LatheGeometry([[0,0],[.5,0],[.32,.3],[.24,.9],[.42,1.25],[.55,1.6],[.42,2],[0,2.12]].map(q=>new THREE.Vector2(...q)),32),wd);h.position.y=.74;G.add(ink(h,.03));return G}
export function makeCalendar(){const G=new THREE.Group();G.add(ink(box(2.5,2.7,.14,M({color:'#c22335',roughness:.6}),0,1.75,0),.025));
  const mk=()=>{const c=document.createElement('canvas');c.width=1024;c.height=900;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;let k;return{t,set:(y,hot)=>{if(k===y+'|'+hot)return;k=y+'|'+hot;const g=c.getContext('2d');g.fillStyle='#fffdf5';g.fillRect(0,0,1024,900);g.fillStyle='#c22335';g.fillRect(0,0,1024,150);fit(g,'ANO',512,80,100,'#fff');fit(g,y,512,540,400,hot?'#128a3e':'#1c1a24');t.needsUpdate=true}}};
  const A=mk(),pg=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.05),M({map:A.t,roughness:.9}));pg.position.set(0,1.58,.08);G.add(pg);
  [-.75,0,.75].forEach(x=>{const r=mesh(new THREE.TorusGeometry(.13,.035,10,24),M({color:'#e8edf5',metalness:.7,roughness:.25}));r.rotation.y=Math.PI/2;r.position.set(x,3.05,.02);G.add(r)});
  G.add(cyl(.07,.07,1,M({color:'#8a5a34'}),12,-.8,.1,-.1),cyl(.07,.07,1,M({color:'#8a5a34'}),12,.8,.1,-.1));
  const fly=[...Array(10)].map((_,i)=>{const q=mk();q.set(String(1942+i*3),0);const m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.05,8,1),M({map:q.t,roughness:.9,side:THREE.DoubleSide}));m.castShadow=true;G.add(m);return m});
  G.year=(y,hot)=>A.set(y,hot);G.pages=(t,v)=>fly.forEach((m,i)=>{const u=(t*1.5+i/10)%1;m.visible=v;m.position.set((i%2?1:-1)*u*.9,1.58+u*3.6,.12+u*1.6);m.rotation.set(-u*2.6,(i%2?1:-1)*u*.7,u*(i%3-1)*1.2);m.scale.setScalar(1-u*.55)});return G}
export function makePodium(){const G=new THREE.Group(),w=M({color:'#7d4526',roughness:.6});G.add(ink(box(1.1,1.0,.55,w,0,.5,0),.015),ink(box(1.25,.09,.7,M({color:'#5d3019'}),0,1.03,0),.015));const m=cyl(.018,.018,.4,M({color:'#222'}),8,.2,1.25,.1);m.rotation.x=.3;G.add(m);const b=mesh(new THREE.SphereGeometry(.055,16,12),M({color:'#222'}));b.position.set(.2,1.45,.17);G.add(b);G.add(ink(box(.62,.4,.02,M({color:'#ffd23f'}),0,.55,.29),.01));return G}
export function makeBoots(){const G=new THREE.Group(),k=M({color:'#17171f',roughness:.45}),w=M({color:'#fff'});[-1,1].forEach(s=>{const b=new THREE.Group();b.position.set(s*.26,-.72-(s+1)*.13,0);const f=mesh(new THREE.CapsuleGeometry(.11,.26,8,18),k);f.rotation.z=Math.PI/2;f.position.x=.1;b.add(ink(f,.012));const a=mesh(new THREE.CylinderGeometry(.115,.12,.22,20),k);a.position.set(-.05,.14,0);b.add(ink(a,.012));[0,1,2].forEach(i=>{const q=box(.025,.17,.235,w,.03+i*.07,.03,0);q.rotation.z=-.3;b.add(q)});for(let i=0;i<4;i++)b.add(cyl(.022,.016,.06,w,8,-.08+i*.12,-.13,0));const l=cyl(.01,.01,.68,w,6,-s*.1,.52,0);l.rotation.z=s*.36;b.add(l);G.add(b)});return G}
export function makeChair(){const G=new THREE.Group(),t=canvasTex(256,64,(g)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#fff':'#ff8a1f';g.fillRect(i*32,0,33,64)}}),c=M({map:t,side:THREE.DoubleSide}),w=M({color:'#b9804a'});const s=box(.8,.05,.75,c,0,.42,.1);s.rotation.x=-.12;const b=box(.8,1.05,.05,c,0,.9,-.4);b.rotation.x=-.42;G.add(s,b);[-1,1].forEach(q=>{const a=box(.06,.06,1.1,w,q*.44,.66,0);G.add(a);G.add(box(.06,.66,.06,w,q*.44,.33,.45),box(.06,.66,.06,w,q*.44,.33,-.4))});return G}
