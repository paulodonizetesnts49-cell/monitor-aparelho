import * as THREE from 'three';
import {canvasTex,M,mesh,rng,texSoft} from './util.js';
import {ink} from './hero.js';
function facade(wall,win,trim,kind){return canvasTex(256,256,(g,w,h)=>{const r=rng(wall.length*7+kind*13+3);g.fillStyle=wall;g.fillRect(0,0,w,h);
  for(let y=0;y<2;y++)for(let x=0;x<2;x++){const X=x*128,Y=y*128;g.fillStyle='rgba(0,0,0,.12)';g.fillRect(X,Y+120,128,8);
    if(kind===2){g.fillStyle=win;g.fillRect(X+4,Y+24,120,72);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(X+20,Y+96);g.lineTo(X+50,Y+24);g.lineTo(X+72,Y+24);g.lineTo(X+42,Y+96);g.fill();g.fillStyle=trim;g.fillRect(X+62,Y+24,5,72)}
    else{g.fillStyle=trim;g.fillRect(X+26,Y+20,76,88);g.fillStyle=win;g.fillRect(X+34,Y+28,60,72);g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.moveTo(X+38,Y+76);g.lineTo(X+72,Y+28);g.lineTo(X+88,Y+28);g.lineTo(X+38,Y+98);g.fill();g.fillStyle=trim;g.fillRect(X+61,Y+28,5,72);
      if(kind===1){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(X+14,Y+104,100,16);g.fillStyle=trim;for(let i=0;i<9;i++)g.fillRect(X+16+i*11,Y+88,4,28);g.fillRect(X+14,Y+84,100,6)}
      if(r()<.35){g.fillStyle='#e9edf0';g.fillRect(X+100,Y+82,22,18);g.fillStyle='#8b98a3';g.fillRect(X+103,Y+86,16,10)}}}
  },{repeat:[1,1]})}
const PAL=[['#ff8f6b','#3f7fa8','#fff3df',0],['#ffd166','#3b88a6','#ffffff',1],['#f4ead6','#4a93b5','#e07a5f',0],['#7ed0c0','#2f6f95','#ffffff',1],['#f28fa8','#417fa6','#fff3df',1],['#e9e2f5','#5a8fd0','#8d7fc7',2],['#c96a4a','#3c7899','#ffe9cc',0],['#bfe3f2','#2b7fb8','#ffffff',2]];
export function buildCity(){
  const G=new THREE.Group(),r=rng(77);
  const mats=PAL.map(p=>M({map:facade(...p),roughness:.75})),roof=M({color:'#cfc7b8',roughness:.95}),par=M({color:'#efe8da'}),blue=M({color:'#2f7fd6',roughness:.5}),grey=M({color:'#8d96a0'});
  const boxG=(w,h,d)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv;for(let i=0;i<24;i++){const f=i>>2,W=(f<2)?d:w;uv.setXY(i,uv.getX(i)*Math.round(W/8),uv.getY(i)*Math.round(h/7))}return g};
  const add=(x,z,w,h,d,k)=>{const b=new THREE.Mesh(boxG(w,h,d),[mats[k],mats[k],roof,roof,mats[k],mats[k]]);b.position.set(x,h/2,z);b.castShadow=b.receiveShadow=true;G.add(b);
    [[0,d/2,w+.6,.5],[0,-d/2,w+.6,.5],[w/2,0,.5,d],[-w/2,0,.5,d]].forEach(q=>{const p=mesh(new THREE.BoxGeometry(q[2],1.1,q[3]),par);p.position.set(x+q[0],h+.5,z+q[1]);G.add(p)});
    if(r()<.8){const t=mesh(new THREE.CylinderGeometry(1.5,1.25,2,18),blue);t.position.set(x+(r()-.5)*w*.5,h+2.2,z+(r()-.5)*d*.5);G.add(t)}
    if(r()<.6){const t=mesh(new THREE.BoxGeometry(5,3.2,4),mats[k].clone());t.material.map=null;t.material.color.set(PAL[k][0]);t.position.set(x+(r()-.5)*w*.4,h+1.6,z-(r())*d*.25);G.add(t)}
    if(r()<.5){const t=mesh(new THREE.CylinderGeometry(.08,.12,7),grey);t.position.set(x+(r()-.5)*w*.6,h+3.5,z+(r()-.5)*d*.6);G.add(t)}};
  const parks=[];
  for(let i=-5;i<=5;i++)for(let j=-8;j<=7;j++){const x=20+40*i,z=20+40*j;
    if((x===20&&z===20)||(x===60&&z===60)){parks.push([x,z]);continue}
    if((x===60||x===100)&&z===220)continue; // torre
    if(x===20&&z===-100)continue; // predio de lancamento
    const split=r()<.45,k=Math.floor(r()*8);
    const h=18+Math.floor(r()*6)*7;
    if(split){add(x-6.2,z,11.6,h,24,k);add(x+6.2,z,11.6,14+Math.floor(r()*5)*7,24,(k+3)%8)}else add(x,z,24,h,24,k)}
  // terraço de lançamento
  const LB=new THREE.Mesh(boxG(24,28,24),[mats[3],mats[3],roof,roof,mats[3],mats[3]]);LB.position.set(20,14,-100);LB.castShadow=LB.receiveShadow=true;G.add(LB);
  const pad=mesh(new THREE.CylinderGeometry(3.1,3.3,.3,48),M({map:canvasTex(512,512,(g,w)=>{g.fillStyle='#38424f';g.fillRect(0,0,w,w);g.strokeStyle='#ffd23f';g.lineWidth=26;g.beginPath();g.arc(256,256,205,0,7);g.stroke();g.strokeStyle='#fff';g.lineWidth=10;g.setLineDash([40,26]);g.beginPath();g.arc(256,256,150,0,7);g.stroke()}),roughness:.8}));pad.position.set(20,28.15,-100);G.add(pad);
  [[0,-11.8,24,.5],[11.8,0,.5,24],[-11.8,0,.5,24]].forEach(q=>{const p=mesh(new THREE.BoxGeometry(q[2],1,q[3]),par);p.position.set(20+q[0],28.5,-100+q[1]);G.add(p)});
  const wt=mesh(new THREE.CylinderGeometry(1.5,1.25,2.2,24),blue);wt.position.set(13.5,29.1,-107);ink(wt,.03);G.add(wt);
  const tb=mesh(new THREE.BoxGeometry(2.2,1.3,1),M({color:'#e85d3a'}));tb.position.set(24.5,28.65,-104);ink(tb,.025);G.add(tb);
  // varal com roupas
  [16,25.5].forEach(x=>{const p=mesh(new THREE.CylinderGeometry(.05,.05,3),grey);p.position.set(x,29.5,-108);G.add(p)});
  ['#ff6b6b','#ffd23f','#fff','#4ecdc4','#a78bfa','#ff9f43'].forEach((c,i)=>{const s=mesh(new THREE.BoxGeometry(.9,1.15,.04),M({color:c}));s.position.set(17.3+i*1.4,30.3,-108);G.add(s)});
  const ln=mesh(new THREE.CylinderGeometry(.02,.02,9.5),grey);ln.rotation.z=Math.PI/2;ln.position.set(20.75,30.9,-108);G.add(ln);
  // chão
  const road=canvasTex(512,512,(g,w)=>{g.fillStyle='#5b6472';g.fillRect(0,0,w,w);
    g.fillStyle='#e9dfcb';g.fillRect(102,102,410,410);g.fillStyle='#d6c9b0';for(let i=102;i<512;i+=18){g.fillRect(i,102,2,410);g.fillRect(102,i,410,2)}
    g.fillStyle='#ffe27a';for(let i=120;i<512;i+=56){g.fillRect(49,i,5,30);g.fillRect(i,49,30,5)}
    g.fillStyle='#fff';for(let i=6;i<98;i+=16){g.fillRect(i,104,9,24);g.fillRect(104,i,24,9)}},{repeat:[14,18]});
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(560,720),M({map:road,roughness:.95}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;
  // alinhar: canto da textura (rua 0..102px=8m*2?) -> desloca para ruas centradas
  road.offset.set(0,0);gr.position.set(-8+280-280,0,8);G.add(gr);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),M({color:'#2fa8d8',roughness:.35}));sea.rotation.x=-Math.PI/2;sea.position.y=-.6;G.add(sea);
  const hm=[M({color:'#3f9a5a',roughness:1}),M({color:'#55ad63',roughness:1})];
  for(let i=0;i<16;i++){const a=i/16*6.28+.2,R=430+r()*130;const m=new THREE.Mesh(new THREE.SphereGeometry(60+r()*60,24,16),hm[i%2]);m.scale.y=.9+r()*.9;m.position.set(Math.cos(a)*R,-12,Math.sin(a)*R);G.add(m)}
  // árvores (instanciadas)
  const N=260,tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.25,3),M({color:'#8a5a34'}),N),lf=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.7,2),M({color:'#ffffff'}),N),o=new THREE.Object3D(),c=new THREE.Color();lf.castShadow=tr.castShadow=true;
  for(let i=0;i<N;i++){let x,z;if(i<44){const p=parks[i%2];x=p[0]+(r()-.5)*24;z=p[1]+(r()-.5)*24;if(Math.hypot(x-p[0],z-p[1])<7)x=p[0]+11}else{x=40*Math.floor(r()*8-3)+(r()<.5?-7.1:7.1);z=40*Math.floor(r()*15-7)+10+r()*20}
    o.position.set(x,1.5,z);o.scale.setScalar(1);o.updateMatrix();tr.setMatrixAt(i,o.matrix);o.position.y=3.9;o.scale.setScalar(.8+r()*.5);o.updateMatrix();lf.setMatrixAt(i,o.matrix);lf.setColorAt(i,c.set(['#4fb84a','#6cc94f','#3aa45a','#ff9ac1'][Math.floor(r()*3.35)]))}
  G.add(tr,lf);
  parks.forEach(p=>{const g=mesh(new THREE.BoxGeometry(27,.3,27),M({color:'#7bcf5b'}));g.position.set(p[0],.1,p[1]);G.add(g);const f=mesh(new THREE.CylinderGeometry(5,5.4,.9,36),par);f.position.set(p[0],.5,p[1]);G.add(f);const w=mesh(new THREE.CylinderGeometry(4.4,4.4,.2,36),M({color:'#4fc3f0',roughness:.1}));w.position.set(p[0],.95,p[1]);G.add(w)});
  // carros
  for(let i=0;i<60;i++){const g=new THREE.Group(),al=r()<.6;const cm=M({color:['#e63946','#ffd23f','#ffffff','#3a86ff','#2a9d8f','#ff7ab6'][i%6],roughness:.35});const a=mesh(new THREE.BoxGeometry(1.9,.8,4.1),cm);a.position.y=.75;const b=mesh(new THREE.BoxGeometry(1.65,.7,2.1),M({color:'#27405c',roughness:.2}));b.position.y=1.45;g.add(a,b);[[-.9,1.3],[.9,1.3],[-.9,-1.3],[.9,-1.3]].forEach(q=>{const w=mesh(new THREE.CylinderGeometry(.38,.38,.25,14),M({color:'#15151b'}));w.rotation.z=Math.PI/2;w.position.set(q[0],.38,q[1]);g.add(w)});
    const s=40*Math.floor(r()*6-2),t=(r()-.5)*420;if(al)g.position.set(s+(r()<.5?-3:3),0,t);else{g.position.set(t*.6,0,s+(r()<.5?-3:3));g.rotation.y=Math.PI/2}G.add(g)}
  // torre de vidro no fim da rua
  const gt=canvasTex(512,512,(g,w)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){const gg=g.createLinearGradient(x*128,y*128,x*128+128,y*128+128);gg.addColorStop(0,['#5cc8f2','#49b4e6','#74d6f5','#3fa5dc'][(x*3+y*5)%4]);gg.addColorStop(1,'#1f6fae');g.fillStyle=gg;g.fillRect(x*128,y*128,128,128);g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.moveTo(x*128+20,y*128+118);g.lineTo(x*128+70,y*128+10);g.lineTo(x*128+94,y*128+10);g.lineTo(x*128+44,y*128+118);g.fill()}g.fillStyle='#f3f6f8';for(let i=0;i<=4;i++){g.fillRect(i*128-5,0,10,512);g.fillRect(0,i*128-5,512,10)}},{repeat:[4,7]});
  const T=mesh(new THREE.BoxGeometry(44,84,24),M({map:gt,roughness:.12,metalness:.25}));T.position.set(80,42,212);G.add(T);
  const crown=mesh(new THREE.BoxGeometry(47,4,27),M({color:'#ff5d5d'}));crown.position.set(80,85,212);G.add(crown);
  // nuvens
  const cl=M({color:'#ffffff',roughness:1,emissive:'#9fc4e6',emissiveIntensity:.35});for(let i=0;i<16;i++){const g=new THREE.Group();for(let k=0;k<6;k++){const s=new THREE.Mesh(new THREE.SphereGeometry(10+r()*10,16,12),cl);s.scale.y=.6;s.position.set((k-2.5)*13,r()*6,r()*10);g.add(s)}const a=i/16*6.28;g.position.set(Math.cos(a)*(330+r()*90),110+r()*70,Math.sin(a)*(330+r()*90));g.rotation.y=-a+1.57;G.add(g)}
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1100,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float k=smoothstep(-.02,.55,p.y);gl_FragColor=vec4(mix(vec3(.62,.86,.97),vec3(.05,.33,.78),k),1.);}'}));G.add(sky);
  return G;
}
// pedestres modernos
export function makePerson(shirt,pants,skin,hair,s=1){const g=new THREE.Group(),b=M({color:'#15131c'});
  const t=mesh(new THREE.CapsuleGeometry(.2,.32,6,16),M({color:shirt}));t.position.y=.85;ink(t);g.add(t);const p=mesh(new THREE.CapsuleGeometry(.19,.1,6,16),M({color:pants}));p.position.y=.6;ink(p);g.add(p);
  [-1,1].forEach(k=>{const l=mesh(new THREE.CylinderGeometry(.035,.035,.5),b);l.position.set(k*.09,.27,0);g.add(l);const f=mesh(new THREE.SphereGeometry(.08,12,8),b);f.scale.set(1,.6,1.5);f.position.set(k*.09,.05,.04);g.add(f)});
  g.arms=[-1,1].map(k=>{const a=new THREE.Group();a.position.set(k*.2,1.05,0);const c=mesh(new THREE.CylinderGeometry(.028,.028,.5),b);c.position.y=-.25;const h=mesh(new THREE.SphereGeometry(.065,12,8),b);h.position.y=-.52;a.add(c,h);g.add(a);return a});
  const H=new THREE.Group();H.position.y=1.5;const h=mesh(new THREE.SphereGeometry(.32,28,20),M({color:skin}));ink(h,.014);H.add(h);const hr=mesh(new THREE.SphereGeometry(.335,28,16,0,6.3,0,1.35),M({color:hair}));hr.rotation.x=-.3;ink(hr,.01);H.add(hr);
  [-1,1].forEach(k=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.07,14,10),new THREE.MeshBasicMaterial({color:0xffffff}));e.position.set(k*.12,.04,.275);const q=new THREE.Mesh(new THREE.SphereGeometry(.032,10,8),new THREE.MeshBasicMaterial({color:0x111111}));q.position.set(0,.03,.052);e.add(q);H.add(e)});
  const m=new THREE.Mesh(new THREE.SphereGeometry(.06,14,10),new THREE.MeshBasicMaterial({color:0x4a1020}));m.scale.set(1,1.3,.4);m.position.set(0,-.13,.285);H.add(m);g.add(H);g.head=H;g.scale.setScalar(s);return g}
