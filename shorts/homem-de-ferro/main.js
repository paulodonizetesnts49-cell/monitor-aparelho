import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {cl,lerp,seg,ez,sm,bk,texSoft,M,box,cyl} from './util.js';
import {makeChar,pose} from './chars.js';
import {buildLab,buildTunnel,buildCity,skyDome,makeThruster} from './world.js';

const q=new URLSearchParams(location.search);
const PW=+q.get('w')||540,PH=Math.round(PW*16/9);
const stage=document.getElementById('stage');stage.style.width=PW+'px';stage.style.height=PH+'px';
document.documentElement.style.setProperty('--u',PW/540);
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(PW,PH,false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;

const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(40,PW/PH,.05,2500);
const hemi=new THREE.HemisphereLight(0xa9cdf2,0x30303a,.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd0a0,3);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;sc.near=1;sc.far=120;
sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
scene.add(sun,sun.target);

scene.add(camera);const fill=new THREE.PointLight(0xfff2e0,12,12,1.2);fill.position.set(0,.3,0);camera.add(fill);
const LAB=buildLab(),TUN=buildTunnel(),CITY=buildCity();scene.add(LAB,TUN,CITY);
const skyCity=skyDome('#3b2a6a','#ffb070','#ff7a5a');scene.add(skyCity);
// sol de fim de tarde
const sunDisc=new THREE.Sprite(new THREE.SpriteMaterial({map:texSoft(),color:0xffd9a0,fog:false,depthWrite:false}));sunDisc.scale.set(260,260,1);sunDisc.position.set(-120,90,-850);CITY.add(sunDisc);
// telhado para a cena do comentario
const ROOF=new THREE.Vector3(9,46,-262);
CITY.add(box(12,46,12,M({color:'#2b3140',roughness:.6}),ROOF.x,23,ROOF.z));
const hp=cyl(4,4,.12,M({color:'#3a3f4c',roughness:.5}),40,ROOF.x,ROOF.y+.06,ROOF.z);CITY.add(hp);
const hring=new THREE.Mesh(new THREE.TorusGeometry(3.4,.08,6,48),new THREE.MeshBasicMaterial({color:0xffb24a}));hring.rotation.x=Math.PI/2;hring.position.set(ROOF.x,ROOF.y+.14,ROOF.z);CITY.add(hring);

// ---------------- heroi ----------------
const LOOK={eyeStyle:'round',skin:'#f0c39a',hair:'short',hairCol:'#3a2416',mustache:'#4a2e1a',browCol:'#2a1a10',
  tunic:'#3c4350',trim:'#ff7a1a',belt:'#1b1f27',suit:'#1f5fc4',suitTrim:'#f5c518',helm:true,beardFace:'#4a2e1a',scale:1.0};
const hero=makeChar(LOOK);scene.add(hero.root);hero.root.rotation.order='YXZ';
const thrF=hero.feet.map(f=>{const t=makeThruster();t.position.y=-.03;f.add(t);return t});
const thrH=hero.arms.map(a=>{const t=makeThruster();t.position.y=-.05;a.hand.add(t);return t});
const heroLight=new THREE.PointLight(0xff9a3c,0,6,2);hero.root.add(heroLight);heroLight.position.set(0,.1,0);
// rastro
const trail=[];for(let i=0;i<18;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texSoft(),color:0xffe0c0,transparent:true,opacity:0,depthWrite:false}));scene.add(s);trail.push(s)}
const puffs=[];for(let i=0;i<16;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texSoft(),color:0xcfd6e0,transparent:true,opacity:0,depthWrite:false}));scene.add(s);puffs.push({s,a:i/16*6.28,v:.5+(i%4)*.25})}

// ---------------- timeline ----------------
const TLdef={L:[0,4.3,8.2,11.6,15.2,19.2,21.9,26.6,28.5],end:33,char:[2,5,8],cd:[1,.8,1],w:{parabens:1.9,tres:4.9,dois:5.5,daconta:6.1,um:7.3,lindo:9.4,moleza:10.3,freia:12,trinta:13.8,maseu:16.6,cerebro:18}};
let TL=TLdef,WORDS=[];
try{TL=await (await fetch('./tl.json?'+Date.now())).json()}catch(e){}
try{WORDS=await (await fetch('./words.json?'+Date.now())).json()}catch(e){}
const L=TL.L,W=TL.w,END=TL.end;
const TB=W.freia;               // inicio da freada
const BRK=.5;                    // duracao da freada (meio segundo)
const ZSTOP=-282,SPEED=95,FLYH=26;
function zFly(V){ // posicao z durante o voo (cidade)
  if(V<TB)return ZSTOP+SPEED*BRK*.5+SPEED*(TB-V);
  const u=cl((V-TB)/BRK);return ZSTOP+SPEED*BRK*.5*(1-u)*(1-u);
}
function phaseOf(V){let p=0;for(let i=0;i<L.length;i++)if(V>=L[i])p=i;return p}

// ---------------- estado do heroi ----------------
const rb=(t,s)=>((t*.9+s*1.37)%2.7)<.13;
const CD=TL.cd||[1,.8,1];
const talk=(V,t0,d,m,alt='o')=>V>=t0&&V<t0+d?(Math.floor((V-t0)*8.5)%2?alt:m):m;
function heroAt(V){
  const ph=phaseOf(V),tq=Math.floor(V*12)/12;
  const S={world:'lab',pos:[0,.16,0],rx:0,ry:0,rz:0,P:{arms:[{ao:.15},{ao:.15}]},F:{eyes:'open',mouth:'smile'},tf:0,th:0,visor:1,flick:Math.sin(V*60)*.5+Math.sin(V*37)};
  const idle=(s=0)=>({bob:Math.sin(V*2.2+s)*.008,head:[Math.sin(V*1.3)*.04,Math.sin(V*.9)*.12,0]});
  if(ph===0){
    const a=ez(seg(V,W.parabens-.1,W.parabens+.3)),v=ez(seg(V,L[1]-.9,L[1]-.5));
    S.P=Object.assign(idle(),{lean:0,arms:[{ao:.25+.9*a,fw:.2,eo:.3*a,ef:.4+.8*a},{ao:.25+.9*a,fw:.2,eo:.3*a,ef:.4+.8*a}]});
    S.F=v>.5?{eyes:'wide',mouth:'o',brow:[1,0],sweat:true,look:[0,0]}:a>.5?{eyes:rb(tq,1)?'blink':'open',mouth:'grin',brow:[.6,.2],look:[0,0]}:{eyes:rb(tq,1)?'blink':'open',mouth:'smirk',brow:[.2,-.2],look:[0,0]};
  }else if(ph===1){
    S.world='tun';S.ry=Math.PI;
    const crouch=ez(seg(V,L[1],W.tres)),go=V>=W.um,u=Math.max(0,V-W.um);
    S.pos=[0,.0+(go?Math.min(2.4,u*6):0),go?-(u*u*55+u*6):0];
    S.rx=go?Math.min(1.35,u*3.5):0;
    const turn=go?0:ez(seg(V,W.dois+.1,W.daconta))*(1-ez(seg(V,W.um-.3,W.um-.05)));
    S.P={bob:-.06*crouch*(go?0:1),leanX:.25*crouch*(go?0:1)*(1-turn*.6),head:[go?-.6*Math.min(1,u*3):-.1+.1*turn,.95*turn,-.08*turn],arms:[{ao:.35,fw:go?0:-.3,ef:go?0:.3},{ao:.35+.5*turn,fw:go?0:-.3+.9*turn,ef:go?0:.3+1.2*turn}]};
    S.F=V>=W.daconta-.05&&!go?{eyes:'half',mouth:talk(V,W.daconta,CD[0],'grin','o'),brow:[.7,-.4],look:[.2,0]}:{eyes:'wide',mouth:go?'shout':'flat',brow:[go?1:-.4,go?0:-.6],look:[0,0]};
    S.tf=go?1.3:(V>W.dois?.35:0);S.th=0;S.visor=1-ez(seg(V,W.um-.28,W.um-.03));
  }else if(ph>=2&&ph<=3){
    S.world='city';S.ry=Math.PI;
    const z=zFly(V),bu=cl((V-TB)/BRK);
    S.pos=[Math.sin(V*1.7)*.4,FLYH+Math.sin(V*2.3)*.25,z];
    const br=ez(seg(V,TB-.12,TB+.25));
    S.rx=lerp(1.42,-.35,br);S.rz=Math.sin(V*1.9)*.08*(1-br);
    S.P={head:[lerp(-1.0,.25,br),0,0],arms:[{ao:lerp(.12,.4,br),fw:lerp(0,1.5,br),ef:lerp(0,.1,br)},{ao:lerp(.12,.4,br),fw:lerp(0,1.5,br),ef:lerp(0,.1,br)}]};
    if(V>=W.moleza&&V<TB-.12)S.F={eyes:'half',mouth:talk(V,W.moleza,CD[1],'smirk','grin'),brow:[.8,-.4],look:[0,0]};
    else if(V<TB-.3)S.F={eyes:ph===2&&V>L[2]+1.4?'happy':'open',mouth:ph===2?(V>L[2]+1.4?'laugh':'grin'):'smile',brow:[.6,0],look:[0,-.6]};
    else if(V<TB+BRK)S.F={eyes:'wide',mouth:'shout',brow:[1,0],sweat:true,look:[0,-.3]};
    else S.F={eyes:'dizzy',spin:V*9,mouth:'o',brow:[.3,.6],sweat:true};
    S.visor=V<L[2]+1.3?0:(V<L[2]+1.5?ez(seg(V,L[2]+1.3,L[2]+1.5)):1);
    S.tf=V<TB?1.1:(bu<1?1.6:.6);S.th=br>.5&&bu<1?1.5:br*.4;
    if(V>TB&&V<TB+.35){const k=1-seg(V,TB,TB+.35);S.pos[0]+=Math.sin(V*90)*.12*k;S.pos[1]+=Math.cos(V*77)*.12*k}
  }else if(ph===4||ph===5){
    S.world='city';S.ry=Math.PI;
    S.pos=[0,FLYH+Math.sin(V*2)*.12,ZSTOP];
    const c=V>=W.cerebro;
    const wob=c?Math.sin(V*16)*.3*Math.exp(-(V-W.cerebro)*1.2)+Math.sin(V*3)*.08:0;
    S.rx=-.12;S.P={head:[.1+wob*.3,0,wob],lean:wob*.25,arms:[{ao:.5,fw:.2,ef:.3},{ao:.5,fw:.2,ef:.3}]};
    const sc=ph===4&&V>=W.maseu&&!c,tr=sc?Math.sin(V*40)*.03:0;
    if(sc){S.P.head=[.05,0,tr];S.P.arms=[{ao:.9,fw:1.1,eo:.3,ef:1.6},{ao:.9,fw:1.1,eo:.3,ef:1.6}]}
    S.F=sc?{eyes:'wide',mouth:talk(V,W.maseu,CD[2],'shout','o'),brow:[1,.7],sweat:true,tear:true,look:[0,0]}:ph===5?{eyes:'half',mouth:'flat',brow:[.2,.5],sweat:true,look:[.3,.2]}:c?{eyes:'dizzy',spin:V*10,mouth:'o',brow:[.5,.6]}:{eyes:'open',mouth:'smile',brow:[.4,0],look:[0,0]};
    if(ph===5)S.F=V<L[5]+1?{eyes:'dizzy',spin:V*6,mouth:'flat',brow:[.3,.5],sweat:true}:{eyes:'half',mouth:'smirk',brow:[-.2,-.5],look:[.3,0]};
    S.tf=.65;S.th=0;
  }else if(ph===6){
    S.world='city';S.ry=Math.PI;
    const d=V-L[6],sput=(Math.floor(d*9)%3===0)?.15:.75,drop=d>1.6?Math.pow(d-1.6,2)*3:0;
    S.pos=[0,FLYH-Math.min(drop,6)+Math.sin(V*2)*.1,ZSTOP];
    S.rx=-.08;S.P={head:[.5,0,Math.sin(V*5)*.08],arms:[{ao:.9+Math.sin(V*12)*.25,fw:.2,ef:.4},{ao:.9-Math.sin(V*12)*.25,fw:.2,ef:.4}]};
    S.F={eyes:'wide',mouth:'o',brow:[1,.3],sweat:true,look:[0,.9]};
    S.tf=d>1.6?.05:sput;
  }else if(ph===7){
    S.world='city';S.ry=Math.PI*.95;S.pos=[ROOF.x,ROOF.y+.12,ROOF.z];
    const s=Math.sin(V*3);
    S.P={bob:Math.abs(s)*.01,head:[0,.1,s*.06],arms:[{ao:1.0,fw:.4,eo:.2,ef:1.4},{ao:1.0,fw:.4,eo:.2,ef:1.4}]};
    S.F={eyes:rb(tq,2)?'blink':'open',mouth:'smirk',brow:[.8,.5],look:[0,0]};
  }else{
    // volta para a oficina, aponta o dedo: "aprenda a frear"
    const a=ez(seg(V,L[8]+.2,L[8]+.5)),z=ez(seg(V,END-1.1,END-.6));
    S.P=Object.assign(idle(),{arms:[{ao:.15},{ao:.3+1.1*a*(1-z),fw:.9*a*(1-z),ef:.9*a*(1-z)}],head:[0,.0,.1*a*(1-z)]});
    S.F=z>.5?{eyes:'open',mouth:'smirk',brow:[.2,-.2],look:[0,0]}:{eyes:rb(tq,3)?'blink':'half',mouth:'smirk',brow:[-.3,-.6],look:[0,0]};
  }
  return S;
}

// ---------------- camera ----------------
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const shake={k:0};
function cam(p,l,fov,ap,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(l);camera.rotateZ(roll);camera.fov=fov;camera.updateProjectionMatrix();return {focus:p.distanceTo(l),ap,l}}
const LV=(a,b,k)=>V3(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));
function shotAt(V,hp){
  const ph=phaseOf(V),H=V3(...hp);
  const u=(a,b)=>{const x=cl((V-a)/(b-a));return sm(x)*.7+x*.3};
  if(ph===0){
    if(V<W.parabens){const k=u(0,W.parabens);return cam(LV([.55,1.55,1.55],[.45,1.52,1.2],k),V3(0,1.47,0),40,.0014,lerp(.05,.02,k))}
    const k=u(W.parabens,L[1]);return cam(LV([1.9,.35,3.4],[1.5,.45,2.7],k),V3(0,1.25,0),46,.0005,lerp(-.04,0,k));
  }
  if(ph===1){
    if(V<W.daconta-.05){const k=u(L[1],W.daconta);return cam(LV([1.6,1.3,2.9],[1.3,1.2,2.4],k),V3(0,1.0,-1.0),46,.0006,.03)}
    if(V<W.um){const k=u(W.daconta-.05,W.um);return cam(LV([-1.05,1.45,-.95],[-.9,1.43,-.8],k),V3(0,1.18,0),40,.0016,-.04)}
    const k=u(W.um,L[2]);return cam(LV([0,1.6,3.5],[0,1.8,4.5],k),V3(H.x,1.8,H.z-4),58,0,0);
  }
  if(ph===2){
    if(V<L[2]+1.3){const k=u(L[2],L[2]+1.3);return cam(H.clone().add(LV([3.0,1.5,-3.6],[2.5,1.3,-3.1],k)),H.clone().add(V3(0,.05,-.8)),44,.0005,.05)}
    if(V<W.moleza){const k=u(L[2]+1.3,W.moleza);return cam(H.clone().add(LV([.5,.75,-3.6],[.4,.6,-3.1],k)),H.clone().add(V3(0,.15,-1.1)),46,.0009,-.03)}
    const k=u(W.moleza,L[3]);return cam(H.clone().add(LV([.18,.42,-2.9],[.12,.36,-2.65],k)),H.clone().add(V3(0,.02,-1.25)),40,.0018,.03);
  }
  if(ph===3){
    let r;
    if(V<TB){const k=u(L[3],TB);r=cam(H.clone().add(LV([1.4,1.4,5],[1.1,1.2,4.2],k)),V3(H.x,FLYH+1,H.z-40),50,0,.0)}
    else if(V<TB+BRK+.25){const k=u(TB,TB+BRK+.25);r=cam(H.clone().add(LV([4.6,1.5,-3.6],[4.0,1.5,-3.8],k)),H.clone().add(V3(0,.5,-.1)),lerp(46,42,k),0,.04)}
    else{const k=u(TB+BRK+.25,L[4]);r=cam(H.clone().add(LV([.6,1.2,-2.6],[.5,1.15,-2.1],k)),H.clone().add(V3(0,1.15,0)),40,.001,0)}
    return r;
  }
  if(ph===4){
    if(V>=W.maseu&&V<W.cerebro){const k=u(W.maseu,W.cerebro);return cam(H.clone().add(LV([.45,.95,-1.6],[.35,1.0,-1.35],k)),H.clone().add(V3(0,1.3,0)),40,.0016,-.05)}
    if(V<W.cerebro){const k=u(L[4],W.maseu);return cam(H.clone().add(LV([-2.0,.3,-3.4],[-1.6,.35,-2.8],k)),H.clone().add(V3(0,.95,0)),46,.0005,-.03)}
    const k=u(W.cerebro,L[5]);return cam(H.clone().add(LV([.15,1.35,-1.25],[.1,1.33,-1.0],k)),H.clone().add(V3(0,1.32,0)),40,.0018,.04);
  }
  if(ph===5){const k=u(L[5],L[6]);return cam(H.clone().add(LV([4,3,-9],[3,2.6,-7.5],k)),H.clone().add(V3(0,.7,0)),40,.0016,0)}
  if(ph===6){const k=u(L[6],L[7]);return cam(V3(1.5,H.y*.7+FLYH*.3-3.2,ZSTOP-3.2),H.clone().add(V3(0,.6,0)),lerp(48,40,k),0,lerp(.06,-.02,k))}
  if(ph===7){const k=u(L[7],L[8]);return cam(LV([ROOF.x-2.2,ROOF.y+1.6,ROOF.z-4.2],[ROOF.x-1.8,ROOF.y+1.5,ROOF.z-3.4],k),V3(ROOF.x,ROOF.y+1.1,ROOF.z-.2),44,.0004,.02)}
  // fim: termina no mesmo enquadramento do quadro 0 (loop)
  const A=L[8],Z=END-1.1;
  if(V<Z){const k=u(A,Z);return cam(LV([1.6,1.1,2.8],[1.2,1.25,2.2],k),V3(0,1.3,0),44,.0006,.02)}
  const k=u(Z,END);return cam(LV([1.2,1.25,2.2],[.55,1.55,1.55],k),LV([0,1.3,0],[0,1.47,0],k),lerp(44,40,k),lerp(.0006,.0014,k),lerp(.02,.05,k));
}

// ---------------- pos ----------------
const rt=new THREE.WebGLRenderTarget(PW,PH,{type:THREE.HalfFloatType,samples:4});
const composer=new EffectComposer(renderer,rt);composer.setSize(PW,PH);
composer.addPass(new RenderPass(scene,camera));
const bokeh=new BokehPass(scene,camera,{focus:5,aperture:.0003,maxblur:.012});composer.addPass(bokeh);
const bloom=new UnrealBloomPass(new THREE.Vector2(PW,PH),.35,.5,.85);composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------------- legendas ----------------
const HOT=/^(ferro|tr[eê]s|segundos|vida|um|500|lindo|30|30 g|5 g|g|armadura|c[eé]rebro|capacete|5|minutos|pior|frear|voar|assim)$/i;
const DISP={'quinhentos':'500','trinta':'30','gês':'G','gês.':'G.','cinco':'5'};
function buildCaps(){
  const ws=WORDS.map(w=>{const k=w.w.toLowerCase().replace(/[.,:;!?]/g,''),p=(w.w.match(/[.,:;!?]+$/)||[''])[0];return Object.assign({},w,{w:(DISP[k]||w.w.replace(/[.,:;!?]+$/,''))+p})});
  for(let i=ws.length-2;i>=0;i--){if(/^\d+$/.test(ws[i].w)&&/^G[.,]?$/.test(ws[i+1].w)){ws[i].w=ws[i].w+' '+ws[i+1].w;ws[i].e=ws[i+1].e;ws.splice(i+1,1)}}
  const out=[];let cur=[];
  const flush=()=>{if(!cur.length)return;out.push({s:cur[0].s,e:cur[cur.length-1].e,w:cur.slice()});cur=[]};
  ws.forEach((w,i)=>{cur.push(w);const len=cur.map(x=>x.w).join(' ').length,pun=/[.,:;!?]$/.test(w.w),nx=ws[i+1];
    if(pun||cur.length>=3||len>14||(nx&&nx.s-w.e>.35)||(nx&&nx.line!==w.line))flush()});
  flush();
  return out.map((c,i)=>{
    const html=c.w.map(x=>{const t=x.w.replace(/[,:;]/g,'').toUpperCase();return HOT.test(x.w.replace(/[.,:;!?]/g,''))?`<b>${t}</b>`:t}).join(' ');
    const nx=out[i+1],say=(TL.char||[]).includes(c.w[0].line);return [c.s,nx?Math.min(c.e+.35,nx.s):c.e+.35,say?`“${html}”`:html,say];
  });
}
const CAPS=buildCaps();
const capEl=document.getElementById('cap'),ov=document.getElementById('ov'),flash=document.getElementById('flash');
const pop=(V,a,d=.22)=>bk(cl((V-a)/d));
function dom(V,ph){
  const c=CAPS.find(x=>V>=x[0]&&V<x[1]);
  if(c){const p=bk((V-c[0])/.12);capEl.innerHTML=c[2];capEl.classList.toggle('say',!!c[3]);capEl.style.opacity=1;capEl.style.transform=`translate(-50%,-50%) scale(${.78+.22*p})`}else capEl.style.opacity=0;
  let h='';
  if(ph===0&&V>W.parabens+.4){const p=pop(V,W.parabens+.4);const s=Math.max(0,3-Math.floor((V-W.parabens-.4)*1.6));
    h+=`<div class="timer" style="transform:translate(-50%,0) scale(${p})">⏱ 00:0${Math.max(1,s)}</div>`}
  if(ph===1){[['3',W.tres],['2',W.dois],['1',W.um]].forEach(([n,t],i)=>{const nx=[W.dois,W.daconta-.05,W.um+.5][i];if(V>=t&&V<nx){const p=pop(V,t,.15);h+=`<div class="count" style="transform:translate(-50%,-50%) scale(${p*(1.25-.25*cl((V-t)/.5))})">${n}</div>`}})}
  if(ph===2||(ph===3&&V<TB+BRK+.6)){
    const sp=V<TB?500:Math.round(500*(1-cl((V-TB)/BRK)));const p=pop(V,L[2]);
    h+=`<div class="hud" style="left:50%;top:12%;transform:translate(-50%,0) scale(${p})"><small>VELOCIDADE</small>${sp}<span> km/h</span></div>`;
  }
  if(ph===3&&V<TB&&V>L[3]+.2){const p=pop(V,L[3]+.2);h+=`<div class="warn" style="transform:translate(-50%,0) scale(${p});opacity:${Math.floor(V*6)%2?1:.55}">⚠ PRÉDIO À FRENTE</div>`}
  if(ph===3&&V>=W.trinta-.05){const p=pop(V,W.trinta-.05,.25);h+=`<div class="gbig" style="transform:translate(-50%,-50%) scale(${p})">28 G<small>500 → 0 em 0,5 s</small></div>`}
  if(ph===4){
    const p=pop(V,L[4]+.15);h+=`<div class="chip ok" style="left:50%;top:13%;transform:translate(-50%,0) scale(${V<W.cerebro?p:1})">ARMADURA ✔</div>`;
    if(V>=W.maseu)h+=`<div class="chip bad" style="left:50%;top:21%;transform:translate(-50%,0) scale(${pop(V,W.maseu)})">VOCÊ ✖</div>`;
    if(V>=W.cerebro){
      h+=`<div class="bonk" style="transform:translate(-50%,-50%) rotate(-10deg) scale(${pop(V,W.cerebro+.05,.18)*(1+.05*Math.sin(V*20))})">BONK!</div>`}
  }
  if(ph===5){
    const a=ez(seg(V,L[5]+.15,L[5]+.7)),b=ez(seg(V,L[5]+.6,L[5]+1.4));
    h+=`<div class="bars" style="transform:translate(-50%,0) scale(${pop(V,L[5])})">
      <div class="row"><span>DESMAIO</span><div class="bar"><i style="width:${18*a}%;background:#ffd23f"></i></div><b>~5 G</b></div>
      <div class="row"><span>FREADA</span><div class="bar"><i style="width:${100*b}%;background:#ff3b30"></i></div><b>28 G</b></div></div>`;
  }
  if(ph===6){
    const p=pop(V,L[6]+.05),bl=Math.floor(V*5)%2;
    h+=`<div class="warn fuel" style="transform:translate(-50%,0) scale(${p});opacity:${bl?1:.45}">⚠ COMBUSTÍVEL 4%</div>`;
    if(V>L[6]+1.6)h+=`<div class="chip" style="left:50%;top:22%;transform:translate(-50%,0) scale(${pop(V,L[6]+1.6)})">TRAJE A JATO REAL<br><small>VOA POUCOS MINUTOS</small></div>`;
  }
  if(ph===7){const p=pop(V,L[7]);h+=`<div class="trig" style="transform:translate(-50%,0) scale(${p})">VOCÊ VESTIRIA?<br><small>COMENTA ▼</small></div>`}
  if(ph===8&&V>END-1.6){const p=pop(V,END-1.6);h+=`<div class="timer" style="transform:translate(-50%,0) scale(${p})">⏱ 00:03</div>`}
  ov.innerHTML=h;
  let f=0;
  if(V>=W.um&&V<W.um+.2)f=.85*(1-seg(V,W.um,W.um+.2));
  if(V>=TB&&V<TB+.25)f=Math.max(f,.8*(1-seg(V,TB,TB+.25)));
  if(V>=W.cerebro&&V<W.cerebro+.15)f=Math.max(f,.5*(1-seg(V,W.cerebro,W.cerebro+.15)));
  for(const a of [L[2],L[8]])if(V>=a&&V<a+.12)f=Math.max(f,.6*(1-seg(V,a,a+.12)));
  flash.style.opacity=f;
}

// ---------------- quadro ----------------
window.renderAt=function(V){
  V=Math.min(V,END-.001);
  const ph=phaseOf(V),S=heroAt(V);
  LAB.visible=S.world==='lab';TUN.visible=S.world==='tun';CITY.visible=skyCity.visible=S.world==='city';
  if(S.world==='city'){scene.fog=new THREE.Fog(0xff9a70,120,700);scene.background=null;hemi.color.set(0xffb48a);hemi.groundColor.set(0x3a2a50);hemi.intensity=1.1;sun.color.set(0xffb070);sun.intensity=3.2;renderer.toneMappingExposure=1.05}
  else{scene.fog=new THREE.Fog(0x0a0e16,20,S.world==='tun'?90:40);scene.background=new THREE.Color(0x07090e);hemi.color.set(0x6fb8ff);hemi.groundColor.set(0x101218);hemi.intensity=.6;sun.color.set(0xbfe6ff);sun.intensity=1.4;renderer.toneMappingExposure=1.1}
  hero.root.position.set(...S.pos);hero.root.rotation.set(S.rx,S.ry,S.rz);
  pose(hero,Object.assign({arms:[{ao:.15},{ao:.15}]},S.P));hero.setFace(S.F);
  {const vz=hero.headG.userData.visor;if(vz){const o=cl(S.visor);vz.rotation.x=-2.1*o;vz.visible=o<.97}}
  thrF.forEach(t=>t.userData.set(S.tf,S.flick));thrH.forEach(t=>t.userData.set(S.th,S.flick));
  heroLight.intensity=(S.tf+S.th)*4;
  hero.root.updateMatrixWorld(true);
  // rastro no voo
  const flying=S.world==='city'&&ph<=3;
  trail.forEach((s,i)=>{if(!flying){s.material.opacity=0;return}const back=i*1.6;s.position.set(S.pos[0],S.pos[1]+.3,S.pos[2]+.8+back);s.scale.setScalar(.4+i*.12);s.material.opacity=.32*(1-i/18)*(V<TB?1:1-cl((V-TB)/.6))});
  // poeira do lancamento
  puffs.forEach(o=>{const p=(V-W.um)/1.2;if(ph!==1||p<0||p>1){o.s.material.opacity=0;return}const e=1-Math.pow(1-p,2);o.s.position.set(Math.cos(o.a)*1.6*e*o.v,.15+e*.5*o.v,Math.sin(o.a)*1.2*e*o.v);o.s.scale.setScalar(.4+e*1.4*o.v);o.s.material.opacity=.45*(1-p)});
  const cm=shotAt(V,S.pos);
  fill.intensity=cl(Math.pow(camera.position.distanceTo(V3(...S.pos)),2)*.45,.8,12)*(S.world==='city'?1:.6);
  // tremor de camera
  let shk=0;if(V>=W.um&&V<W.um+.35)shk=1-seg(V,W.um,W.um+.35);if(V>=TB&&V<TB+.4)shk=Math.max(shk,1-seg(V,TB,TB+.4));if(V>=W.cerebro&&V<W.cerebro+.3)shk=Math.max(shk,.6*(1-seg(V,W.cerebro,W.cerebro+.3)));
  if(shk>0){camera.position.x+=Math.sin(V*83)*.06*shk;camera.position.y+=Math.cos(V*71)*.06*shk;camera.rotateZ(Math.sin(V*97)*.03*shk)}
  camera.updateMatrixWorld();
  const tg=V3(...S.pos);sun.target.position.copy(tg);
  if(S.world==='city')sun.position.set(tg.x-30,tg.y+40,tg.z-60);else sun.position.set(tg.x+3,tg.y+12,tg.z+6);
  sun.target.updateMatrixWorld();
  bokeh.uniforms.focus.value=cm.focus;bokeh.uniforms.aperture.value=cm.ap;bokeh.uniforms.maxblur.value=cm.ap>0?.012:0;bokeh.enabled=cm.ap>0;
  dom(V,ph);
  composer.render();
};
window.__TL=()=>TL;
window.READY=true;
let T=0,last=performance.now(),playing=q.get('auto')!=='0';
if(playing)(function loop(now){const dt=(now-last)/1000;last=now;T=(T+Math.min(dt,.1))%END;window.renderAt(T);requestAnimationFrame(loop)})(last);
else window.renderAt(+q.get('t')||0);
