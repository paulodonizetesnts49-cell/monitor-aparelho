import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {cl,lerp,seg,ez,bk,texSoft,M,mesh,rng} from './util.js';
import {makeHero,ink} from './hero.js';
import {buildCity,makePerson} from './city.js';
const q=new URLSearchParams(location.search),PW=+q.get('w')||540,PH=Math.round(PW*16/9);
const stage=document.getElementById('stage');stage.style.width=PW+'px';stage.style.height=PH+'px';document.documentElement.style.setProperty('--u',PW/540);
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.setSize(PW,PH,false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(45,PW/PH,.05,2500);
const hemi=new THREE.HemisphereLight(0xbfe2ff,0xe8cfa8,1.5);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d2,3.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
const sc=sun.shadow.camera;sc.near=1;sc.far=260;
const fill=new THREE.DirectionalLight(0xdff2ff,.8);scene.add(fill,fill.target);
const city=buildCity();scene.add(city);const FOG=new THREE.Fog(0xa9dcf2,140,620);
const H=makeHero();scene.add(H.root);
// pedestres: calçada da avenida e perto da torre
const ppl=[];[['#ff6b6b','#2b3a67','#8a5534','#1d1412'],['#ffd23f','#3a2a5a','#f0c49a','#7a3b1a'],['#4ecdc4','#40304a','#5b3a26','#111'],['#ffffff','#3a86ff','#d79a6b','#3a2214'],['#a78bfa','#22304a','#f0c49a','#d9a441'],['#ff9f43','#2f4858','#8a5534','#111']].forEach((c,i)=>{const p=makePerson(...c,i===3?.72:1.05);p.position.set(5.4+(i%3)*.95,.1,-52+Math.floor(i/3)*1.3+(i%3)*.35);scene.add(p);ppl.push(p)});
// raio-X
const XR=new THREE.Group();scene.add(XR);
const xm=(c,p=2)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color(c)},p:{value:p}},vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 c;uniform float p;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),p);gl_FragColor=vec4(c,clamp(f*.95+.09,0.,1.));}'});
const xh=new THREE.Group();XR.add(xh);
{const m=xm('#7fe3ff',1.7),bone=M({color:'#dff6ff',transparent:true,opacity:.95});
 const s=new THREE.Mesh(new THREE.SphereGeometry(1,56,40),m);s.scale.set(1.08,1,.95);xh.add(s);
 const j=new THREE.Mesh(new THREE.SphereGeometry(.55,32,24),m);j.position.set(.42,-.78,0);j.scale.set(1,.72,.9);xh.add(j);
 const n=new THREE.Mesh(new THREE.SphereGeometry(.2,24,18),m);n.position.set(1.14,-.22,0);xh.add(n);
 const nk=new THREE.Mesh(new THREE.CylinderGeometry(.32,.42,1.1,28,1,true),m);nk.position.set(-.18,-1.4,0);xh.add(nk);
 // calota do crânio (osso)
 const sk=new THREE.Mesh(new THREE.TorusGeometry(.95,.075,16,80,Math.PI*1.18),bone);sk.rotation.z=-.3;sk.scale.set(1.08,1,1);xh.add(sk);
 const d=new THREE.Mesh(new THREE.SphereGeometry(1.42,48,32),xm('#ffb066',3.2));d.position.y=-.08;xh.add(d);}
const brain=new THREE.Group();xh.add(brain);
{const g=new THREE.SphereGeometry(.6,120,90),p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();const f=Math.abs(Math.sin(n.x*9+Math.sin(n.y*7+n.z*3)*1.9))*Math.abs(Math.cos(n.y*8+Math.sin(n.x*6)*1.6));const gr=Math.exp(-n.z*n.z*160)*.07*(n.y>0?1:0);v.multiplyScalar(.9+.16*Math.sqrt(f)-gr);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();
 const b=new THREE.Mesh(g,M({color:'#ff8fae',roughness:.45}));b.scale.set(1.12,.88,.95);ink(b,.018);brain.add(b);
 const eyes=[-.2,.22].map(x=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.155,24,18),new THREE.MeshBasicMaterial({color:0xffffff}));e.position.set(x+.12,.06,.55);ink(e,.016);const k=new THREE.Mesh(new THREE.SphereGeometry(.055,16,12),new THREE.MeshBasicMaterial({color:0x15101c}));k.position.set(.03,0,.125);e.add(k);brain.add(e);return e});brain.eyes=eyes;
 const m=new THREE.Mesh(new THREE.SphereGeometry(.09,20,14),new THREE.MeshBasicMaterial({color:0x5a1028}));m.position.set(.13,-.2,.56);m.scale.z=.4;brain.add(m);brain.mouth=m}
const xb=new THREE.Group();XR.add(xb);
{const m=xm('#7fe3ff',1.5);const c=(r,l,x,y,rz=0)=>{const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,8,24),m);o.position.set(x,y,0);o.rotation.z=rz;xb.add(o)};
 const h=new THREE.Mesh(new THREE.SphereGeometry(.55,40,28),m);h.position.y=1.25;xb.add(h);c(.36,.6,0,.15);c(.13,.62,-.6,.2,-.5);c(.13,.62,.6,.2,.5);c(.17,.95,-.24,-1.15,-.06);c(.17,.95,.24,-1.15,.06)}
const NB=230,blood=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,12,9),new THREE.MeshBasicMaterial({color:0xff2f45}),NB);xb.add(blood);
const rr=rng(5),BP=[...Array(NB)].map((_,i)=>{const a=rr()*6.28,k=Math.sqrt(rr());return i<120?{a:[Math.cos(a)*.44*k,1.25+Math.sin(a)*.44*k,(rr()-.5)*.3],hd:1}:{a:[Math.cos(a)*.28*k,-.2+rr()*.8,(rr()-.5)*.3]}}).map((o,i)=>{const s=i%2?1:-1;o.b=[s*.26+(rr()-.5)*.2,-1.75+rr()*1.25,(rr()-.5)*.2];o.d=rr();return o});
// partículas
const soft=texSoft(),puffs=[...Array(26)].map((_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,transparent:true,depthWrite:false,opacity:0,color:0xffffff}));scene.add(s);return s});
const hide=()=>puffs.forEach(p=>p.material.opacity=0);

const TL=await(await fetch('./tl.json?'+Date.now())).json(),WORDS=await(await fetch('./words.json?'+Date.now())).json(),ENV=await(await fetch('./env.json?'+Date.now())).json(),L=TL.L,END=TL.end;
const W=(i,re)=>(WORDS.find(w=>w.line===i&&re.test(w.w))||{s:L[i].s}).s;
const vox=t=>ENV[Math.floor(t*24)]||0;
const talking=(i,t)=>t>=L[i].s&&t<L[i].e?vox(t):0;
// caminho em S
const A=40*Math.PI/2;
function path(s){
  if(s<200)return{x:0,z:s-200,h:0};
  if(s<200+A){const a=(s-200)/40;return{x:40-40*Math.cos(a),z:40*Math.sin(a),h:a}}
  if(s<200+2*A){const a=(s-200-A)/40;return{x:40+40*Math.sin(a),z:80-40*Math.cos(a),h:Math.PI/2-a}}
  return{x:80,z:80+s-200-2*A,h:0}}
const S2=200+A,S3=200+2*A,WALL=S3+120-1.05;
const Y0=17;
function place(s,t,{bank=0,y=Y0,prone=1,head}={}){const p=path(s);H.root.position.set(p.x,y+Math.sin(t*3)*.12,p.z);H.root.rotation.set(0,p.h,0);H.bank.rotation.set(0,0,bank);H.pit.rotation.set(prone*1.42,0,0);H.pit.position.set(0,-Math.cos(prone*1.42)*0,0);
  const j=Math.sin(t*31)*.03;H.pose({head:head||[-1.2*prone,0,0],arms:[{f:-.15+j,o:.35,e:.05}],legs:[{f:-.08+j,k:.12,o:.08},{f:.05-j,k:.05,o:.08}]});return p}
const cam=(p,l,f,roll=0)=>{camera.position.set(...p);camera.up.set(0,1,0);camera.lookAt(...l);camera.rotateZ(roll);camera.fov=f;camera.updateProjectionMatrix()};
// câmera relativa ao trilho: ds à frente, lateral, altura
const rail=(s,ds,lat,h)=>{const p=path(s+ds);return[p.x+Math.cos(p.h)*lat,h,p.z-Math.sin(p.h)*lat]};
const hud={};let FX={};
const bl=t=>(t%2.6)<.12;
const ROOF=[20,28.3,-100];
function roof(t,{y=0}={}){H.root.position.set(ROOF[0],ROOF[1]+y,ROOF[2]);H.root.rotation.set(0,0,0);H.bank.rotation.set(0,0,0);H.pit.rotation.set(0,0,0)}
const stand={arms:[{f:.05,o:.3,e:.25}],legs:[{}]};
const heroCam=u=>cam([20+lerp(.55,.25,u),28.3+lerp(1.05,1.35,u),-100+lerp(4.6,3.9,u)],[20,28.3+lerp(1.28,1.42,u),-100],lerp(46,42,u),lerp(-.03,.0,u));
function facePilot(i,t,F){const v=talking(i,t);return Object.assign({eyes:'open',mouth:v>.55?'shout':v>.25?'open':v>.08?'talk':'flat'},F)}
const ai=(i,t,mood='bored')=>H.ai({mood,blink:bl(t),talk:i<0?0:Math.round(talking(i,t)*4)/4});

const SH=[];const shot=(a,b,f)=>SH.push({a,b,f});
// 1. gancho
const parab=W(0,/^parab/i)-.06,tres=W(0,/^tr[eê]s/i);
shot(0,parab,(u,t)=>{roof(t);const jump=ez(seg(t,.1,.5));H.pilotOn(t>.1);const o=i=>1-bk(seg(t,.55+i*.065,.72+i*.065));H.open(t<.55?1:i=>Math.max(-.08,o(i)));
  H.pose({...stand,bob:0,head:[0,Math.sin(t*3)*.1,0],arms:[{f:.05,o:.35+.5*(1-ez(seg(t,.6,1.3))),e:.25}]});
  if(t>.1&&t<.5){const k=1-jump;H.headG.position.y=.34+k*2.2;}
  H.face({eyes:t<1?'wide':'open',mouth:t<1?'o':'open',brow:[.8,0],look:[Math.round(Math.sin(t*4))*.5,.3]});ai(-1,t,t<.6?'happy':'bored');H.flame(0);
  const k=t/1.5;puffs.slice(0,12).forEach((p,i)=>{const a=i/12*6.28,r=.6+k*1.5;p.position.set(20+Math.cos(a)*r,28.6+k*.4,-100+Math.sin(a)*r);p.scale.setScalar(.6+k);p.material.opacity=t>.5&&t<1.5?.35*(1-k):0});
  heroCam(u*.45);FX.shake=t>.5&&t<1.5?.012:0;hud.timer=[3,true]});
shot(parab,L[1].s-.08,(u,t)=>{roof(t);H.pose({...stand,bob:Math.sin(t*4)*.01,lz:.05,head:[0,-.12,.08],arms:[{f:1.0,o:.25,e:1.6},{f:.9,o:.8,e:1.7,eo:-.2}]});H.face({eyes:t>tres?'wide':'open',mouth:t>tres?'wave':'smile',brow:[t>tres?1:.6,t>tres?-.6:0],look:[0,t>tres?-.8:0],sweat:t>tres+.3});ai(-1,t);
  cam([20-1.6+u*.5,28.3+.75+u*.15,-100+3.3-u*.5],[20.05,28.3+1.5,-100],44,.05-u*.05);hud.hero=bk(seg(u,.05,.18))*(1-seg(t,tres-.15,tres));hud.timer=[3,true,t>tres?1+.18*Math.abs(Math.sin((t-tres)*9)):1]});
// 2. IA x piloto
shot(L[1].s-.08,L[2].s-.05,(u,t)=>{hud.cy=82;roof(t);H.pose({...stand,head:[.45,0,0]});H.face({eyes:'half',mouth:'flat',brow:[-.3,-.6],look:[0,.9]});ai(1,t);cam([20+.35-u*.2,28.3+1.12,-100+1.75-u*.25],[20,28.3+1.38,-100+.1],44,.03);hud.name=u});
const lz=L[3].s-.08;
shot(L[2].s-.05,lz,(u,t)=>{const go=seg(t,lz-.42,lz);roof(t,{y:go*go*9});const slap=Math.abs(Math.sin(t*9))*(1-go);H.pose({bob:-.1*ez(seg(t,lz-.75,lz-.42))*(1-go),head:[-.15,-.1,0],arms:[{f:.2+go*-.2,o:.3,e:.2},{f:.75,o:-.15,e:1.35+slap*.35}],legs:[{f:.12*(1-go),k:.2*(1-go)}]});
  H.face(facePilot(2,t,{eyes:'half',brow:[.3,.5],look:[.3,.2]}));ai(-1,t);H.flame(seg(t,lz-.8,lz-.4)*1.1+go,t);
  puffs.forEach((p,i)=>{const a=i*2.4,k=(t*1.6+i*.13)%1;const on=t>lz-.75;p.position.set(20+Math.cos(a)*(.5+k*3.4),28.6+k*.8,-100+Math.sin(a)*(.5+k*3.4));p.scale.setScalar(.7+k*2.2);p.material.opacity=on?.6*(1-k):0});
  cam([20+1.1,28.3+.7+go*1.2,-100+3.9],[20,28.3+1.25+go*4.5,-100],48+go*14,-.05);FX.shake=on(t,lz-.75)*.03});
function on(t,a){return t>a?1:0}
// 3. 500 km/h
const c1=W(3,/^primeira/i)-.35,c2=L[4].s-.06,mid=lerp(lz,c1,.5);
shot(lz,mid,(u,t)=>{const s=150+(t-lz)*58;place(s,t);H.face({eyes:'open',mouth:'open',brow:[.9,.2],look:[0,0]});ai(-1,t);H.flame(1.5,t);ppl.forEach((p,i)=>{p.arms[1].rotation.z=2.5+Math.sin(t*13+i)*.25;p.arms[0].rotation.z=i%2?-2.3+Math.sin(t*12+i)*.3:-.3;p.head.rotation.set(-.55,0,0);p.position.y=.1+Math.abs(Math.sin(t*9+i))*.12;p.rotation.y=2.9+i*.08});
  const P=path(s);cam([3.4,1.0,-59],[3.2,8.4,-39],68,.06);hud.speed=500;FX.blur=.012;FX.shake=.02});
shot(mid,c1,(u,t)=>{const s=80+(t-mid)*75;place(s,t);H.face({eyes:'open',mouth:'open',brow:[.9,.3],look:[0,.1]});ai(-1,t);H.flame(1.6,t);cam(rail(s,3.4-u*.5,.9-u*.5,Y0-.15),rail(s,.9,0,Y0+.1),58,-.06+u*.1);hud.speed=500;FX.blur=.05;FX.shake=.02});
// 4. curva 1: cores somem
const cores=W(3,/^cores/i);
shot(c1,c2,(u,t)=>{const s=196+u*A*1.0;place(s,t,{bank:-1.05*ez(seg(u,0,.25)),head:[-1.1,.25,0]});H.face(t<cores?{eyes:'open',mouth:'open',brow:[.6,0]}:{eyes:'wide',mouth:'wave',brow:[1,-.5],look:[.6,-.2],sweat:true});ai(-1,t);H.flame(1.6,t);
  cam(rail(s,lerp(5,3.3,u),-2.6+u*1.3,Y0+1.3-u*.6),rail(s,1.5,0,Y0+.05),60,.22);hud.speed=500;FX.gray=ez(seg(t,cores-.35,cores+.55));FX.blur=.035;FX.shake=.02});
// 5. curva 2: túnel
const tun=W(4,/^vis[aã]o/i),q5=L[5].s-.1,q6=L[6].s-.12,pz=L[7].s-.1;
const S5=s0=>s0;
shot(c2,q5,(u,t)=>{const s=S2-6+u*A*1.0,p=path(s);place(s,t);H.root.visible=false;const l=rail(s,16,0,Y0-1);cam(rail(s,0,0,Y0),l,74,.32*Math.sin(Math.min(1,u*2.2)*1.57));hud.speed=500;FX.gray=1;FX.blur=.06;FX.tun=lerp(1.25,.34,ez(seg(t,c2,tun+.9)));FX.shake=.03});
shot(q5,q6,(u,t)=>{const s=S3+6+u*30;place(s,t);H.face(facePilot(5,t,{eyes:'wide',brow:[1,-.7],look:[Math.sin(t*7)*.9,0],sweat:true}));ai(-1,t);H.flame(1.3,t);cam(rail(s,4.1,.1,Y0+.3),rail(s,1.7,0,Y0+.28),36,-.08);FX.gray=1;FX.tun=.6+.03*Math.sin(t*9);FX.shake=.015});
shot(q6,pz,(u,t)=>{hud.cy=76;roof(t);H.pose({...stand,head:[.4,0,0]});H.face({eyes:'wide',mouth:'flat',brow:[1,-.7],look:[0,1]});ai(6,t);cam([20,28.3+1.13,-100+1.35-u*.12],[20,28.3+1.17,-100+.2],36);FX.gray=.0;FX.tun=.33;FX.dark=.45});
// 6. prédio
const fr=L[8].s-.08,st=L[9].s-.1,tr2=W(7,/^tr[eê]s/i);
const sP=t=>Math.max(S3+4+(t-pz)*6,WALL-6-(st-t)*32);
shot(pz,fr,(u,t)=>{const s=sP(t);place(s,t);const pv=t<tr2+.05;if(pv){H.root.visible=false;cam(rail(s,0,0,Y0),[80,Y0+6-u*4,200],lerp(66,78,u),.04*Math.sin(t*20))}else{H.face({eyes:'wide',mouth:'shout',brow:[1,-.9],sweat:true});ai(-1,t);H.flame(1.5,t);cam(rail(s,-4.2,.5,Y0+1.6),rail(s,12,0,Y0-.6),62,-.06)}
  FX.tun=lerp(.33,1.6,ez(seg(t,pz,pz+.4)));FX.gray=1-ez(seg(t,pz,pz+.4));FX.blur=.05;FX.shake=.03;hud.speed=500;hud.timer=[Math.max(1,3-Math.floor((t-pz)/((st-pz)/3))),false,1.25];hud.trig=bk(seg(t,pz+.45,pz+.7))});
shot(fr,st,(u,t)=>{const s=sP(t);place(s,t,{prone:1-ez(u)*.85,head:[-1.2*(1-ez(u)*.8),0,0]});H.face({eyes:'wide',mouth:'shout',brow:[1,-1],sweat:true,look:[0,.1]});ai(-1,t);H.flame(.75,t,lerp(-2.6,-1.5,ez(u))*ez(seg(u,0,.3)));cam(rail(s,3.7-u*.5,.35,Y0+.5+u*.7),rail(s,1.1-u*.9,0,Y0+.45+u*.95),50,.08);FX.blur=.045;FX.shake=.05;hud.speed=Math.round(500*(1-ez(seg(u,.35,1))*.8));hud.timer=[1,false,1.3];hud.trig=1-seg(u,.0,.25)});
// 7. parou
const vc=W(9,/^voc/i)-.08,x1=L[10].s-.1;
const stopPose=(t,k)=>{H.root.position.set(80,Y0,198.72);H.root.rotation.set(0,0,0);H.bank.rotation.set(0,0,0);H.pit.rotation.set(.12,0,0);H.pose({head:[.05*k,0,0],arms:[{f:1.25,o:.75,e:.15}],legs:[{f:.3,k:.35,o:.15},{f:-.12,k:.4,o:.15}]})};
shot(st,vc,(u,t)=>{stopPose(t,0);H.face({eyes:'shut',mouth:'wave',brow:[.4,-1]});ai(-1,t);H.flame(.45,t,-1.5);cam([80-3.6+u*.5,Y0+1.2,197.1],[80,Y0+1.15,199.0],46,-.04);hud.speed=0;FX.shake=.05*(1-seg(u,0,.4));hud.gap=bk(seg(u,.25,.5));puffs.forEach((p,i)=>{p.position.set(80+(i%2?1:-1)*(.4+u*.6+i*.02),Y0+1.2+Math.sin(i)*.5,199.2+Math.cos(i*3)*.3);p.scale.setScalar(.5+u);p.material.opacity=.3*(1-u)})});
shot(vc,x1,(u,t)=>{stopPose(t,1);const k=bk(seg(u,.05,.4));H.headG.position.set(0,.33,.07*k);H.headG.scale.set(1+.12*k,1+.06*k,1-.2*k);H.headG.rotation.x=.12*k;H.face({eyes:u<.12?'wide':'shut',mouth:u<.12?'o':'wave',brow:[1,-1],sweat:true});ai(-1,t);H.flame(0,t,-1.5);cam([80-.42+u*.12,Y0+1.62,199.97],[80,Y0+1.62,198.9],66-u*4,.08);hud.speed=0;FX.dark=.0;FX.shake=.02*(1-u);hud.creck=bk(seg(u,.1,.25))});
// 8. raio-X
const bt=W(10,/^bate/i),x2=L[11].s-.08;
shot(x1,x2,(u,t)=>{XR.visible=true;xb.visible=false;xh.visible=true;const im=seg(t,x1+.1,bt+.08),x=lerp(-.3,.37,im*im*im);const reb=t>bt+.08?(t-bt-.08):0;const sq=reb?Math.exp(-reb*5)*Math.cos(reb*22):0;
  brain.position.set(x-(reb?.13*(1-Math.exp(-Math.max(0,reb-.25)*3)):0),.1,0);brain.scale.set(1-.24*Math.max(0,sq),1+.16*Math.max(0,sq),1);brain.rotation.z=-.1+Math.sin(t*5)*.05;brain.eyes.forEach((e,i)=>{e.scale.setScalar(reb?1.25-.2*Math.min(1,reb):1);e.children[1].position.x=reb?Math.cos(t*16+i)*.06:.06;e.children[1].position.y=reb?Math.sin(t*16+i)*.06:0});brain.mouth.scale.set(1,reb?1.6:1.1+.3*Math.sin(t*20),.4);
  cam([lerp(-.5,.2,u),-.05,lerp(7.4,6.5,u)],[.12,-.15,0],40,reb?.04*Math.exp(-reb*4):-.03);FX.shake=reb?.12*Math.exp(-reb*5):0;hud.bonk=reb?bk(seg(reb,0,.16)):0;FX.flash=reb?.7*Math.exp(-reb*12):0});
// 9. força G
const nas=W(11,/^nas/i)-.06,pux=W(11,/^puxou/i),na=W(11,/^freada/i)-.32,v28=W(11,/^(vinte|28)/i)-.05,z=L[12].s-.08;
shot(x2,nas,(u,t)=>{const s=214+u*22;place(s,t,{bank:-1.05,head:[-1.1,.2,0]});H.face({eyes:'spiral',mouth:'wave',brow:[1,-.6],ph:Math.round(t*10)});ai(-1,t);H.flame(1.5,t);cam(rail(s,4.9,-2.2,Y0+1.2),rail(s,1.4,0,Y0),54,.2);FX.blur=.03;hud.g=bk(seg(u,.1,.35))});
shot(nas,na,(u,t)=>{XR.visible=true;xh.visible=false;xb.visible=true;xb.rotation.set(0,Math.sin(t*1.2)*.25,-.16*ez(seg(u,0,.2)));const o=new THREE.Object3D();BP.forEach((b,i)=>{const k=ez(seg(t,pux-.15+b.d*.7,pux+.55+b.d*.9))*(b.hd&&i%9===0?0:1);o.position.set(lerp(b.a[0],b.b[0],k)*(1-.0*k)+Math.sin(t*4+i)*.012,lerp(b.a[1],b.b[1],k)+Math.cos(t*5+i)*.012,lerp(b.a[2],b.b[2],k));if(k>0&&k<1){const m=Math.sin(k*3.14);o.position.x*=1-m*.55}o.updateMatrix();blood.setMatrixAt(i,o.matrix)});blood.instanceMatrix.needsUpdate=true;
  cam([lerp(.5,-.3,u),.1,lerp(8,7.1,u)],[0,-.18,0],40,0);hud.blood=seg(t,pux-.1,pux+.2)});
shot(na,z,(u,t)=>{const k=seg(t,na,v28);const go=t<v28;const s=WALL-lerp(9,0,1-(1-k)*(1-k));if(go){place(s,t,{prone:1-ez(k)*.9,head:[-1.2*(1-ez(k)*.85),0,0]});H.flame(.8,t,lerp(-2.6,-1.5,ez(k))*ez(seg(k,0,.3)))}else{stopPose(t,1);H.flame(.3,t,-1.5);H.headG.position.set(0,.33,.05);H.headG.scale.set(1.04,1.02,.9)}
  H.face({eyes:go?'wide':'spiral',mouth:go?'shout':'wave',brow:[1,-1],sweat:true,ph:Math.round(t*10)});ai(-1,t);const zc=go?H.root.position.z:198.72;cam([80-4.4+u*.7,Y0+1.4,go?zc-1.4:197.1],[80,Y0+(go?lerp(.5,1.3,k):1.35),zc+(go?lerp(1.3,.2,k):.2)],50,-.04);hud.speed=Math.round(500*(1-k)*(1-k*.3));hud.g28=go?0:bk(seg(t,v28,v28+.18));FX.shake=go?.02:.12*Math.exp(-(t-v28)*6);FX.blur=go?.02:0});
// 10. próximo piloto (loop)
const px=W(12,/^pr[oó]x/i)-.05;
shot(z,px,(u,t)=>{hud.cy=82;roof(t);H.pose({...stand,lz:Math.sin(t*3)*.04,head:[.1,Math.sin(t*5)*.15,Math.cos(t*5)*.12]});H.face({eyes:'spiral',mouth:'wave',brow:[1,-.6],ph:Math.round(t*8)});ai(12,t,t>L[12].s+.9?'happy':'bored');cam([20+.5-u*.2,28.3+1.15,-100+2.3-u*.3],[20,28.3+1.42,-100],46,.03);hud.ok=bk(seg(u,.15,.35))});
shot(px,END+.01,(u,t)=>{roof(t);const k=seg(t,px,px+.22),fly=seg(t,px+.12,px+.8);H.open(bk(k));H.pose({...stand,arms:[{f:.05,o:.35+.5*ez(k),e:.25}]});H.face({eyes:'spiral',mouth:'shout',brow:[1,-1]});H.pilotOn(fly<=0);if(fly>0&&fly<1){H.headG.visible=true;H.headG.position.set(fly*2.6,.34+fly*5-fly*fly*1.2,fly*.8);H.headG.rotation.set(fly*9,0,-fly*6)}ai(12,t,'happy');H.flame(0);
  puffs.slice(0,12).forEach((p,i)=>{const a=i/12*6.28,q2=seg(t,px,px+.8);p.position.set(20+Math.cos(a)*(.4+q2*1.6),29.3+Math.sin(a)*.5+q2,-99.8);p.scale.setScalar(.5+q2);p.material.opacity=.4*(1-q2)});
  heroCam(0);const e=ez(seg(t,END-.7,END));camera.position.x+=(1-e)*-.35;camera.position.z+=(1-e)*.5;camera.lookAt(20,28.3+1.28,-100);camera.rotateZ(-.03);const pop=seg(t,END-.8,END-.6);if(pop>0)hud.timer=[3,true,bk(pop)];hud.next=bk(seg(t,px+.1,px+.3))*(1-seg(t,END-.95,END-.82))});

// pós
const rt=new THREE.WebGLRenderTarget(PW,PH,{type:THREE.HalfFloatType,samples:4}),comp=new EffectComposer(renderer,rt);comp.setSize(PW,PH);comp.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(PW/2,PH/2),.16,.5,.96);comp.addPass(bloom);
const fx=new ShaderPass({uniforms:{tDiffuse:{value:null},blur:{value:0},gray:{value:0},tun:{value:2},dark:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float blur,gray,tun,dark;varying vec2 u;void main(){vec2 d=u-vec2(.5,.52);vec2 a=vec2(d.x*.75,d.y);float r=length(a);vec3 c=vec3(0.);if(blur>.001){for(int i=0;i<12;i++){float k=float(i)/11.;c+=texture2D(tDiffuse,u-d*k*blur*smoothstep(.2,.62,r)*2.4).rgb;}c/=12.;}else c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*.95,gray);float v=1.-smoothstep(tun*.62,tun,r*1.9);c*=v;gl_FragColor=vec4(c,1.);}'});comp.addPass(fx);comp.addPass(new OutputPass());

// legendas
const HOT=/^(tr[eê]s|vida|500|cores|t[uú]nel|luz|segundos|freia|c[eé]rebro|cr[aâ]nio|g|28|sangue|intacta|piloto|jato|lata|ningu[eé]m|pr[eé]dio)$/i,cln=w=>w.replace(/[.,:;!?]/g,'');
const CAPS=(()=>{const o=[];let c=[];const fl=()=>{if(c.length)o.push({s:c[0].s,e:c[c.length-1].e,line:c[0].line,w:c});c=[]};WORDS.forEach((w,i)=>{const n=WORDS[i+1];if(c.length&&c[0].line!==w.line)fl();c.push(w);if(/[.,:;!?]$/.test(w.w)||c.length>=3||c.map(x=>x.w).join(' ').length>11||(n&&n.s-w.e>.35))fl()});fl();
 return o.map((c,i)=>({s:c.s,e:o[i+1]?Math.min(c.e+.3,o[i+1].s):c.e+.25,line:c.line,h:c.w.map(x=>{const t=cln(x.w).toUpperCase()+(/[!?]$/.test(x.w)?x.w.slice(-1):'');return HOT.test(cln(x.w))?`<b>${t}</b>`:t}).join(' ')}))})();
const cap=document.getElementById('cap'),ov=document.getElementById('ov'),fl=document.getElementById('flash');
const D=(cls,st,h,sc=1)=>`<div class="${cls}" style="${st};transform:translate(-50%,0) scale(${sc})">${h}</div>`;
const T0cy=()=>hud.cy;
function dom(t){const c=CAPS.find(x=>t>=x.s&&t<x.e),kind=c?TL.who[c.line]+c.line:'';
  cap.style.top=(T0cy()||65)+'%';if(c){cap.innerHTML=c.h;cap.style.opacity=1;cap.className=TL.who[c.line]==='ia'?'ia':[2,5,8].includes(c.line)?'fala':'';cap.style.transform=`translate(-50%,-50%) scale(${.8+.2*bk((t-c.s)/.12)})`}else cap.style.opacity=0;
  let h='';const T=hud;
  if(T.timer)h+=D('timer'+(T.timer[1]?'':' run'),'left:50%;top:9%','<i></i>00:0'+T.timer[0],T.timer[2]||1);
  if(T.speed!==undefined&&!T.g28)h+=D('spd',`left:50%;top:${T.timer?17.5:10}%`,`${T.speed}<small>km/h</small>`);
  if(T.hero>0)h+=D('chip','left:50%;top:18%','CAPITÃO ROJÃO',T.hero);
  if(T.trig>0)h+=D('trig','left:50%;top:25%','VOCÊ FREIA OU DESVIA?',T.trig);
  if(T.name>0)h+=D('chip','left:50%;top:12%','IA DO TRAJE<br><small>modelo L.A.T.A.</small>',bk(seg(T.name,.05,.25)));
  if(T.gap>0)h+=D('chip','left:68%;top:19%','1 PALMO DO VIDRO',T.gap);
  if(T.creck>0)h+=D('pow','left:30%;top:14%','SPLAF!',T.creck);
  if(T.bonk>0)h+=D('pow','left:70%;top:15%','BONC!',T.bonk);
  if(T.g>0)h+=D('big','left:50%;top:13%','FORÇA G',T.g);
  if(T.blood>0)h+=`<div class="arrow" style="left:84%;top:${30+6*Math.sin(t*7)}%;opacity:${T.blood}">G<br>▼</div>`+D('chip','left:50%;top:10%','SANGUE DESCE<br><small>a visão apaga</small>',bk(T.blood));
  if(T.g28>0)h+=D('g28','left:50%;top:9%','28 G',T.g28)+D('chip','left:50%;top:25%','500 → 0 km/h em 0,5 s',T.g28);
  if(T.ok>0)h+=D('chip ok','left:50%;top:12%','ARMADURA ✔',T.ok)+D('chip no','left:50%;top:19%','PILOTO ✖',T.ok);
  if(T.next>0)h+=D('trig','left:50%;top:12%','PRÓXIMO!',T.next);
  ov.innerHTML=h;fl.style.opacity=FX.flash||0}
window.renderAt=function(t){t=Math.min(t,END-.001);const s=SH.find(x=>t>=x.a&&t<x.b)||SH[SH.length-1];
  for(const k in hud)delete hud[k];FX={};hide();XR.visible=false;H.root.visible=true;H.pilotOn(true);H.open(0);H.headG.position.set(0,.34,0);H.headG.scale.setScalar(1);H.headG.rotation.set(0,0,0);H.flame(0);H.glass.visible=t>=st&&t<x1;H.hairG.scale.setScalar(t<.75||t>px?1:.85);
  s.f(cl((t-s.a)/(s.b-s.a)),t);
  const x=XR.visible;city.visible=!x;ppl.forEach(p=>p.visible=!x);if(x)H.root.visible=false;scene.fog=x?null:FOG;scene.background=x?new THREE.Color(0x0b1f4d):null;renderer.toneMappingExposure=x?1:1.12;
  if(FX.shake){const k=FX.shake;camera.position.x+=Math.sin(t*97)*k;camera.position.y+=Math.cos(t*83)*k}
  camera.updateMatrixWorld();const c=x?new THREE.Vector3():H.root.position;const near=Math.abs(c.y-28.3)<12&&c.z<-90;const ex=near?14:55;sc.left=sc.bottom=-ex;sc.right=sc.top=ex;sc.updateProjectionMatrix();
  // sol do lado da câmera
  sun.target.position.copy(c);sun.position.set(c.x-50,c.y+95,c.z+(camera.position.z>=c.z?70:-70));if(x)sun.position.set(-3,5,8);sun.target.updateMatrixWorld();fill.target.position.copy(c);fill.position.copy(camera.position);fill.target.updateMatrixWorld();
  fx.uniforms.blur.value=FX.blur||0;fx.uniforms.gray.value=FX.gray||0;fx.uniforms.tun.value=FX.tun||4;
  dom(t);comp.render()};
window.__TL=()=>TL;window.SHOTS=SH.map(s=>[+s.a.toFixed(2),+s.b.toFixed(2)]);window.READY=true;
