import * as THREE from 'three';
import {canvasTex,M,mesh,box,cyl,rng,texSoft} from './util.js';

const glow=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o});

export function skyDome(top,bot,mid){
  const t=canvasTex(8,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,top);if(mid)gr.addColorStop(.42,mid);gr.addColorStop(.52,bot);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillRect(0,0,w,h)});
  const m=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false}));
  return m;
}

// ---------- oficina (escura, neon azul) + tunel de lancamento ----------
function texFloorGrid(){
  return canvasTex(512,512,(g,w,h)=>{
    g.fillStyle='#15181f';g.fillRect(0,0,w,h);const r=rng(3);
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=r();g.fillStyle=`hsl(220,10%,${9+v*5}%)`;g.fillRect(x*128+3,y*128+3,122,122)}
    g.strokeStyle='rgba(90,190,255,.55)';g.lineWidth=3;
    for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}
  },{repeat:[12,12]});
}
function texPanel(){
  return canvasTex(256,256,(g,w,h)=>{
    g.fillStyle='#1d222c';g.fillRect(0,0,w,h);const r=rng(9);
    for(let i=0;i<10;i++){g.fillStyle=`rgba(255,255,255,${.02+r()*.04})`;g.fillRect(r()*w,r()*h,30+r()*90,10+r()*40)}
    g.strokeStyle='#0c0f15';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();
  },{repeat:[6,2]});
}
function texScreen(lines){
  return canvasTex(512,256,(g,w,h)=>{
    g.fillStyle='#061a2a';g.fillRect(0,0,w,h);g.strokeStyle='#4ad0ff';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);
    g.font='bold 34px Arial';g.fillStyle='#8fe6ff';lines.forEach((l,i)=>g.fillText(l,24,58+i*46));
    g.strokeStyle='rgba(74,208,255,.6)';g.lineWidth=3;g.beginPath();for(let x=0;x<w-60;x+=8){const y=200+Math.sin(x*.05)*18;x?g.lineTo(30+x,y):g.moveTo(30+x,y)}g.stroke();
  });
}
export function buildLab(){
  const G=new THREE.Group();
  const fl=mesh(new THREE.PlaneGeometry(60,60),M({map:texFloorGrid(),roughness:.35,metalness:.5}),{cast:false});fl.rotation.x=-Math.PI/2;G.add(fl);
  const pm=M({map:texPanel(),roughness:.6,metalness:.4});
  const back=box(24,9,.4,pm,0,4.5,-6);G.add(back);
  const L=box(.4,9,20,pm,-8,4.5,2);G.add(L);const R=box(.4,9,20,pm,8,4.5,2);G.add(R);
  const ceil=box(24,.4,20,M({color:'#0d1016'}),0,9,2);G.add(ceil);
  // faixas de neon
  for(let i=0;i<5;i++){G.add(box(.08,7,.08,glow(0x47c8ff),-6+i*3,4,-5.75,{cast:false}))}
  [-7.75,7.75].forEach(x=>{for(let k=0;k<3;k++)G.add(box(.08,.08,16,glow(0x47c8ff),x,2+k*2.2,2,{cast:false}))});
  // plataforma circular onde o boneco fica
  const pad=cyl(1.4,1.5,.16,M({color:'#2a303c',metalness:.7,roughness:.3}),48,0,.08,0);G.add(pad);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.42,.035,8,64),glow(0xff9a3c));ring.rotation.x=Math.PI/2;ring.position.y=.17;G.add(ring);
  // bracos roboticos
  [-1,1].forEach(s=>{
    const base=cyl(.25,.3,.3,M({color:'#3a4150',metalness:.7,roughness:.35}),16,s*2.6,.15,-1.2);G.add(base);
    const a1=box(.18,2.2,.18,M({color:'#ffb24a',metalness:.4,roughness:.4}),s*2.6,1.3,-1.2);a1.rotation.z=s*.35;G.add(a1);
    const a2=box(.14,1.4,.14,M({color:'#ffb24a',metalness:.4,roughness:.4}),s*2.0,2.5,-1.2);a2.rotation.z=s*1.25;G.add(a2);
    const tip=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),glow(0x9fe8ff));tip.position.set(s*1.4,2.3,-1.2);G.add(tip);
  });
  // telas holograficas
  const sc=[['TRAJE MK-1','POTENCIA 100%'],['VOO: PRONTO','FREIO: ???']];
  sc.forEach((l,i)=>{const s=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.2),new THREE.MeshBasicMaterial({map:texScreen(l),transparent:true,opacity:.9,side:THREE.DoubleSide}));s.position.set(i?3.4:-3.4,2.3,-2.2);s.rotation.y=i?-.45:.45;G.add(s)});
  // bancada
  G.add(box(3,1,1,M({color:'#2a2f3a',metalness:.5,roughness:.5}),-5.6,.5,-3.6));
  G.add(box(3,1,1,M({color:'#2a2f3a',metalness:.5,roughness:.5}),5.6,.5,-3.6));
  // luzes
  const l1=new THREE.PointLight(0x47c8ff,30,14,2);l1.position.set(0,5,2);G.add(l1);
  const l2=new THREE.PointLight(0xff9a3c,8,6,2);l2.position.set(0,.6,1.5);G.add(l2);
  return G;
}
// tunel de lancamento: aneis de luz ao longo de -z, boneco sai pela boca
export function buildTunnel(){
  const G=new THREE.Group();
  const fl=mesh(new THREE.PlaneGeometry(8,140),M({map:texFloorGrid(),roughness:.35,metalness:.5}),{cast:false});fl.rotation.x=-Math.PI/2;fl.position.z=-60;G.add(fl);
  for(let i=0;i<26;i++){
    const z=-i*5;
    const fr=new THREE.Mesh(new THREE.TorusGeometry(4,.25,6,6),M({color:'#20252f',metalness:.6,roughness:.4}));fr.position.set(0,2.6,z);fr.rotation.z=Math.PI/6;G.add(fr);
    const lt=new THREE.Mesh(new THREE.TorusGeometry(3.7,.05,6,6),glow(i%2?0x47c8ff:0x9fe8ff));lt.position.set(0,2.6,z);lt.rotation.z=Math.PI/6;G.add(lt);
  }
  const wl=M({map:texPanel(),roughness:.6,metalness:.4,side:THREE.BackSide});
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(4.1,4.1,140,6,1,true),wl);tube.rotation.x=Math.PI/2;tube.rotation.y=Math.PI/6;tube.position.set(0,2.6,-60);G.add(tube);
  const mouth=new THREE.Mesh(new THREE.CircleGeometry(3.6,6),new THREE.MeshBasicMaterial({color:0xffc08a}));mouth.position.set(0,2.6,-128);mouth.rotation.z=Math.PI/6;G.add(mouth);
  const l=new THREE.PointLight(0x47c8ff,25,20,2);l.position.set(0,4,-6);G.add(l);
  return G;
}

// ---------- cidade ao por do sol ----------
function texWindows(seed,lit=.35){
  return canvasTex(256,512,(g,w,h)=>{
    const r=rng(seed);g.fillStyle='#2b3140';g.fillRect(0,0,w,h);
    for(let y=0;y<32;y++)for(let x=0;x<8;x++){
      const on=r()<lit;g.fillStyle=on?`hsl(${35+r()*15},90%,${60+r()*20}%)`:`hsl(215,${20+r()*10}%,${22+r()*12}%)`;
      g.fillRect(x*32+5,y*16+3,22,10);
    }
  },{repeat:[1,1]});
}
export function buildCity(){
  const G=new THREE.Group();const r=rng(21);
  const gr=mesh(new THREE.PlaneGeometry(2000,2000),M({color:'#3c3a44',roughness:.95}),{cast:false});gr.rotation.x=-Math.PI/2;G.add(gr);
  // rio
  const rv=mesh(new THREE.PlaneGeometry(40,2000),M({color:'#5a5b8a',roughness:.15,metalness:.6}),{cast:false});rv.rotation.x=-Math.PI/2;rv.position.set(-70,.05,0);G.add(rv);
  const texs=[1,2,3,4,5].map(s=>texWindows(s,.3+s*.05));
  const mats=texs.map((t,i)=>new THREE.MeshStandardMaterial({map:t,roughness:.4,metalness:.3,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.35}));
  const roofM=M({color:'#22252e'});
  for(let gx=-12;gx<=12;gx++)for(let gz=-30;gz<=6;gz++){
    if(Math.abs(gx)<=1)continue; // avenida central = corredor de voo
    if(gx===-7)continue;
    const x=gx*14+(r()-.5)*3,z=gz*14+(r()-.5)*3;
    const hgt=12+Math.pow(r(),2)*70*(1-Math.min(1,Math.abs(gx)/14))+r()*10;
    const w=7+r()*4,d=7+r()*4;
    const m=mats[(r()*5)|0];
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,hgt,d),m);b.position.set(x,hgt/2,z);b.castShadow=true;b.receiveShadow=true;
    m.map.repeat.set(1,Math.max(1,hgt/40));
    G.add(b);
    const rf=box(w*.6,1.5,d*.6,roofM,x,hgt+.75,z);G.add(rf);
    if(r()<.3){const ant=cyl(.12,.12,6,M({color:'#888'}),6,x,hgt+3,z);G.add(ant);const bl=new THREE.Mesh(new THREE.SphereGeometry(.4,8,6),glow(0xff3030));bl.position.set(x,hgt+6,z);G.add(bl)}
  }
  // torre de vidro no fim da avenida: a "parede" da freada
  const tw=new THREE.MeshStandardMaterial({map:texWindows(77,.55),roughness:.15,metalness:.8,color:0xbfd4ff,emissiveMap:texWindows(77,.55),emissive:0xffffff,emissiveIntensity:.25});
  tw.map.repeat.set(3,6);
  const tower=new THREE.Mesh(new THREE.BoxGeometry(40,140,16),tw);tower.position.set(0,70,-300);tower.castShadow=true;G.add(tower);
  G.userData.towerZ=-292;
  // nuvens/sprites de nevoa
  const cl=texSoft();
  for(let i=0;i<30;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cl,color:0xffc6a0,transparent:true,opacity:.25,depthWrite:false}));s.position.set((r()-.5)*600,90+r()*80,-200-r()*500);s.scale.set(120+r()*100,30+r()*20,1);G.add(s)}
  return G;
}
// fumaca/rastro e chama dos propulsores
export function makeThruster(){
  const g=new THREE.Group();
  const cone=new THREE.Mesh(new THREE.ConeGeometry(.07,.45,12,1,true),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
  cone.rotation.x=Math.PI;cone.position.y=-.22;g.add(cone);
  const core=new THREE.Mesh(new THREE.ConeGeometry(.035,.3,10,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));
  core.rotation.x=Math.PI;core.position.y=-.15;g.add(core);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:texSoft(),color:0xff9a3c,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(.5,.5,1);g.add(sp);
  g.userData.set=(k,flick=0)=>{g.visible=k>.01;const s=k*(1+flick*.15);g.scale.set(1,s,1);cone.material.opacity=.85*Math.min(1,k);sp.scale.setScalar(.35+.4*k)};
  return g;
}
