import * as THREE from 'three';
import {M,mesh,texGlobe,rng} from './util.js';
import {skyDome} from './world.js';

// Diagrama 3D: Terra cortada ao meio (plano XY), raios paralelos do Sol, dois gravetos e a fatia de 7,2 graus.
export const R3=1.5, ANG=7.2*Math.PI/180, A_SYENE=Math.PI/2, A_ALEX=Math.PI/2+ANG;
export const rimPt=(a,h=0)=>new THREE.Vector3(Math.cos(a)*(R3+h),Math.sin(a)*(R3+h),0);

export function buildWorld3(){
  const g=new THREE.Group();
  const sky=skyDome('#050820','#1d2d6e');g.add(sky);
  // estrelas
  {const r=rng(5),n=500,p=new Float32Array(n*3);for(let i=0;i<n;i++){const th=r()*6.283,ph=Math.acos(2*r()-1),d=300;p[i*3]=d*Math.sin(ph)*Math.cos(th);p[i*3+1]=d*Math.cos(ph);p[i*3+2]=d*Math.sin(ph)*Math.sin(th)}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));
   g.add(new THREE.Points(geo,new THREE.PointsMaterial({color:0xffffff,size:1.4,sizeAttenuation:false,fog:false})))}
  // meia esfera atras + disco de corte
  const half=mesh(new THREE.SphereGeometry(R3,72,48,Math.PI,Math.PI),M({map:texGlobe(),roughness:.6,side:THREE.DoubleSide}),{cast:false});
  g.add(half);
  const base=new THREE.Mesh(new THREE.CircleGeometry(R3,128),new THREE.MeshBasicMaterial({color:0x16315f}));g.add(base);
  // 50 fatias
  const slices=[];const cols=[0x2f6fe0,0x1d9fb0];
  for(let k=0;k<50;k++){
    const m=new THREE.Mesh(new THREE.CircleGeometry(R3*.985,6,A_SYENE+k*ANG,ANG*.965),new THREE.MeshBasicMaterial({color:k===0?0xffd23f:cols[k%2],transparent:true,opacity:0}));
    m.position.z=.004+k*1e-5;g.add(m);slices.push(m);
  }
  // aro da superficie
  const rim=new THREE.Mesh(new THREE.TorusGeometry(R3,.022,12,160),new THREE.MeshBasicMaterial({color:0x7fd0ff}));g.add(rim);
  // anel de circunferencia (anima)
  const ring=new THREE.Mesh(new THREE.TorusGeometry(R3+.07,.03,10,200,.01),new THREE.MeshBasicMaterial({color:0xffd23f}));ring.rotation.z=A_SYENE;g.add(ring);
  // raios do Sol (paralelos, descem em -y)
  const rays=[];
  for(let i=-7;i<=7;i++){
    const x=i*.17,yTop=3.6,yBot=Math.sqrt(Math.max(R3*R3-x*x,0))+(Math.abs(x)<.05?.55:0);
    if(Math.abs(x)>R3-.1)continue;
    const len=yTop-yBot,m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1,6),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.85}));
    m.userData={x,yTop,yBot,len};m.position.set(x,yTop,0);g.add(m);rays.push(m);
  }
  // gravetos (radiais)
  const stickMat=M({color:0x8a5a34,roughness:.8,emissive:0x2a1608,emissiveIntensity:.6});
  function stick(a,L=.55){
    const gr=new THREE.Group();gr.position.copy(rimPt(a));gr.rotation.z=a-Math.PI/2;
    const s=mesh(new THREE.CylinderGeometry(.02,.026,L,10),stickMat);s.position.y=L/2;gr.add(s);
    const tip=new THREE.Mesh(new THREE.SphereGeometry(.036,12,10),new THREE.MeshBasicMaterial({color:0xff5a3c}));tip.position.y=L;gr.add(tip);
    g.add(gr);return gr;
  }
  const sS=stick(A_SYENE),sA=stick(A_ALEX);
  // sombra do graveto de Alexandria (curta, tangente a superficie)
  const shLen=.55*Math.tan(ANG);
  const sh=new THREE.Mesh(new THREE.BoxGeometry(shLen,.03,.03),new THREE.MeshBasicMaterial({color:0x050814}));
  {const p=rimPt(A_ALEX);const tdir=new THREE.Vector3(Math.sin(A_ALEX),-Math.cos(A_ALEX),0); // tangente (sentido horario)
   sh.position.copy(p).addScaledVector(tdir,shLen/2+.005);sh.position.z=.02;sh.rotation.z=Math.atan2(tdir.y,tdir.x);g.add(sh)}
  // linhas do centro aos gravetos + arco do angulo + cunha
  const lineMat=new THREE.MeshBasicMaterial({color:0xffd23f});
  const lines=[A_SYENE,A_ALEX].map(a=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,R3,8),lineMat);
    m.position.set(Math.cos(a)*R3/2,Math.sin(a)*R3/2,.01);m.rotation.z=a-Math.PI/2;g.add(m);return m});
  const arc=new THREE.Mesh(new THREE.TorusGeometry(.62,.02,8,40,ANG),lineMat);arc.rotation.z=A_SYENE;arc.position.z=.012;g.add(arc);
  const wedge=new THREE.Mesh(new THREE.CircleGeometry(R3*.985,10,A_SYENE,ANG),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:0}));wedge.position.z=.006;g.add(wedge);
  const lights=[new THREE.AmbientLight(0xffffff,1.1),new THREE.DirectionalLight(0xfff0d0,2.2)];lights[1].position.set(-2,5,4);g.add(...lights);

  // estado: ray,sticks,lines,wedge,slices(0..50),ring(0..1)
  g.userData.set=(s)=>{
    rays.forEach((m,i)=>{const k=Math.min(1,Math.max(0,s.ray*1.6-i*.03));const L=m.userData.len*k;
      m.visible=k>0;m.scale.set(1,Math.max(L,1e-4),1);m.position.y=m.userData.yTop-L/2});
    sS.visible=sA.visible=sh.visible=s.sticks>0;
    sS.scale.setScalar(Math.max(.001,s.sticks));sA.scale.setScalar(Math.max(.001,s.sticks));
    lines.forEach(m=>{m.visible=s.lines>0;m.scale.set(1,Math.max(1e-3,s.lines),1);m.position.set(Math.cos(m.rotation.z+Math.PI/2)*R3*s.lines/2,Math.sin(m.rotation.z+Math.PI/2)*R3*s.lines/2,.01)});
    arc.visible=s.lines>.95;wedge.material.opacity=.0;
    slices.forEach((m,k)=>{const on=k===0?(s.slices>0||s.lines>.95):(s.slices>k);m.material.opacity=on?(k===0?.95:.88):0});
    ring.visible=s.ring>0;if(s.ring>0){ring.geometry.dispose();ring.geometry=new THREE.TorusGeometry(R3+.07,.03,10,200,Math.max(.02,s.ring*Math.PI*2))}
    half.rotation.y=(s.spin||0);
  };
  g.userData.sticks={sS,sA};
  return g;
}
