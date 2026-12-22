import * as THREE from 'three';
import {canvasTex,M,mesh,lerp,cl} from './util.js';

const INK=0x0b080d;
function inkMat(t){
  return new THREE.ShaderMaterial({uniforms:{t:{value:t}},side:THREE.BackSide,
    vertexShader:'uniform float t;void main(){vec3 p=position+normalize(normal)*t;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'void main(){gl_FragColor=vec4(.043,.031,.051,1.);}'});
}
const inkCache={};
function ink(m,t=.012){const k=t.toFixed(4);inkCache[k]=inkCache[k]||inkMat(t);const o=new THREE.Mesh(m.geometry,inkCache[k]);o.castShadow=false;m.add(o);return m}
const blackM=new THREE.MeshStandardMaterial({color:0x14101a,roughness:.5,metalness:.1});

// ---------------- rosto (canvas 256 mapeado numa calota da esfera) ----------------
function drawFace(g,L,F){
  g.clearRect(0,0,256,256);
  const cx=128,ey=104,sp=54;
  g.lineCap='round';g.lineJoin='round';
  const look=F.look||[0,0];
  // sobrancelhas
  const br=F.brow||[0,0]; // [alçada,inclinação]
  g.strokeStyle=L.browCol||'#2a1a14';g.lineWidth=9;
  [-1,1].forEach(s=>{
    const lift=-br[0]*14, tilt=br[1]*s*-14;
    g.beginPath();g.moveTo(cx+s*(sp+24),66+lift+tilt*0.3);g.quadraticCurveTo(cx+s*sp,58+lift,cx+s*(sp-24),66+lift+tilt);g.stroke();
  });
  // olhos (estilo anime japones)
  const eyeCol=L.eyeCol||'#5a3a22';
  [-1,1].forEach(s=>{
    const ex=cx+s*sp,out=s; // out: lado externo do olho
    const lash=(x0,y0,x1,y1,cx1,cy1,w)=>{g.strokeStyle='#120b12';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(cx1,cy1,x1,y1);g.stroke()};
    if(L.eyeStyle==='round'&&F.eyes!=='blink'&&F.eyes!=='happy'&&F.eyes!=='dizzy'){
      const wide=F.eyes==='wide',half=F.eyes==='half',rx=wide?24:20,ry=wide?30:26;
      g.fillStyle='#fffdfa';g.strokeStyle='#120b12';g.lineWidth=5;g.beginPath();g.ellipse(ex,ey,rx,ry,0,0,7);g.fill();g.stroke();
      const ix=ex+look[0]*7,iy=ey+look[1]*7+(wide?0:3),pr=wide?8:11;
      g.save();g.beginPath();g.ellipse(ex,ey,rx-2,ry-2,0,0,7);g.clip();
      g.fillStyle='#120b12';g.beginPath();g.arc(ix,iy,pr,0,7);g.fill();
      g.fillStyle='#fff';g.beginPath();g.arc(ix-pr*.35,iy-pr*.4,pr*.33,0,7);g.fill();
      if(half){g.fillStyle=L.skin;g.fillRect(ex-rx-4,ey-ry-6,2*rx+8,ry+4)}
      g.restore();
      if(half){g.lineWidth=6;g.beginPath();g.moveTo(ex-rx,ey-2);g.lineTo(ex+rx,ey-2);g.stroke()}
      return;
    }
    if(F.eyes==='dizzy'){
      g.strokeStyle='#120b12';g.lineWidth=5;g.beginPath();
      for(let a=0;a<14;a+=.2){const r=2+a*1.5;const x=ex+Math.cos(a+(F.spin||0)*s)*r,y=ey+Math.sin(a+(F.spin||0)*s)*r;a?g.lineTo(x,y):g.moveTo(x,y)}
      g.stroke();return;
    }
    if(F.eyes==='blink'||F.eyes==='happy'){
      g.strokeStyle='#120b12';g.lineCap='round';
      if(F.eyes==='happy'){
        g.lineWidth=9;g.beginPath();g.arc(ex,ey+10,19,Math.PI*1.08,Math.PI*1.92);g.stroke();
        g.lineWidth=5;g.beginPath();g.moveTo(ex+out*19,ey+2);g.lineTo(ex+out*27,ey-3);g.stroke(); // cilio no canto externo
      }else{
        g.lineWidth=9;g.beginPath();g.moveTo(ex-20,ey+2);g.quadraticCurveTo(ex,ey+16,ex+20,ey+2);g.stroke();
        g.lineWidth=5;g.beginPath();g.moveTo(ex+out*19,ey+4);g.lineTo(ex+out*28,ey+1);g.stroke();
      }
    }else{
      const wide=F.eyes==='wide',half=F.eyes==='half';
      const rx=wide?23:20,ry=wide?31:28;
      // esclera
      g.fillStyle='#fffdfa';g.beginPath();g.ellipse(ex,ey,rx,ry,0,0,7);g.fill();
      // iris (grande, com degrade)
      const irx=wide?14:16,iry=wide?21:24,ix=ex+look[0]*5,iy=ey+look[1]*5+(wide?0:3);
      g.save();g.beginPath();g.ellipse(ex,ey,rx,ry,0,0,7);g.clip();
      const gr=g.createLinearGradient(0,iy-iry,0,iy+iry);gr.addColorStop(0,'#150c18');gr.addColorStop(.35,eyeCol);gr.addColorStop(1,'#f2e3b8');
      g.fillStyle=gr;g.beginPath();g.ellipse(ix,iy,irx,iry,0,0,7);g.fill();
      g.strokeStyle='rgba(15,8,18,.9)';g.lineWidth=2.5;g.stroke();
      // pupila
      g.fillStyle='#07040a';g.beginPath();g.ellipse(ix,iy,wide?5:8,wide?9:13,0,0,7);g.fill();
      // brilhos
      g.fillStyle='#ffffff';g.beginPath();g.ellipse(ix-6,iy-10,6.5,7.5,-.3,0,7);g.fill();
      g.beginPath();g.arc(ix+7,iy+10,3.2,0,7);g.fill();
      g.restore();
      // palpebra superior pesada (olho meio fechado)
      if(half){
        g.fillStyle=L.skin;g.beginPath();g.rect(ex-rx-6,ey-ry-8,2*rx+12,ry+8+2);g.fill();
      }
      const top=half?ey-2:ey-ry+2;
      // linha dos cilios (grossa) com ponta para fora
      g.strokeStyle='#120b12';g.lineCap='round';g.lineWidth=half?8:10;
      g.beginPath();g.moveTo(ex-out*rx-out*1,top+(half?0:12));
      g.quadraticCurveTo(ex,top-(half?2:8),ex+out*rx+out*2,top+(half?1:9));g.stroke();
      g.lineWidth=6;g.beginPath();g.moveTo(ex+out*(rx+1),top+(half?1:9));g.quadraticCurveTo(ex+out*(rx+8),top+(half?-1:5),ex+out*(rx+14),top+(half?-5:-3));g.stroke();
      if(!half){g.lineWidth=3;g.beginPath();g.moveTo(ex-out*rx*.55,top+4);g.quadraticCurveTo(ex-out*rx*.9,top+8,ex-out*(rx+5),top+16);g.stroke()}
      // pálpebra inferior fina
      g.strokeStyle='rgba(18,11,18,.7)';g.lineWidth=2.5;g.beginPath();g.ellipse(ex,ey,rx,ry,0,.25*Math.PI,.75*Math.PI);g.stroke();
    }
  });
  // nariz
  g.strokeStyle='rgba(60,30,20,.85)';g.lineWidth=5;g.beginPath();g.moveTo(cx-3,128);g.quadraticCurveTo(cx+10,142,cx-2,148);g.stroke();
  if(L.beardFace){ // cavanhaque (queixo) desenhado no rosto
    g.fillStyle=L.beardFace;g.strokeStyle='#1a1018';g.lineWidth=4;
    g.beginPath();g.moveTo(cx-36,196);g.quadraticCurveTo(cx-40,232,cx,252);g.quadraticCurveTo(cx+40,232,cx+36,196);
    g.quadraticCurveTo(cx,214,cx-36,196);g.closePath();g.fill();g.stroke();
  }
  // bigode
  if(L.mustache){
    g.fillStyle=L.mustache;g.strokeStyle='#1a1018';g.lineWidth=4;
    [-1,1].forEach(s=>{g.beginPath();g.moveTo(cx,158);g.bezierCurveTo(cx+s*22,148,cx+s*52,150,cx+s*60,172);g.bezierCurveTo(cx+s*44,166,cx+s*22,172,cx,168);g.closePath();g.fill();g.stroke()});
  }
  // boca
  const my=186,m=F.mouth||'smile';
  g.strokeStyle='#1a1018';g.lineWidth=7;
  if(m==='smile'){g.beginPath();g.moveTo(cx-26,my-4);g.quadraticCurveTo(cx,my+16,cx+26,my-4);g.stroke()}
  else if(m==='smirk'){g.beginPath();g.moveTo(cx-24,my+2);g.quadraticCurveTo(cx+4,my+6,cx+30,my-10);g.stroke()}
  else if(m==='flat'){g.beginPath();g.moveTo(cx-22,my+2);g.lineTo(cx+22,my+2);g.stroke()}
  else if(m==='o'){g.fillStyle='#4a1420';g.beginPath();g.ellipse(cx,my+6,13,18,0,0,7);g.fill();g.stroke()}
  else if(m==='laugh'||m==='shout'){
    const h=m==='shout'?34:26;
    g.fillStyle='#4a1420';g.beginPath();g.moveTo(cx-34,my-8);g.quadraticCurveTo(cx,my-2,cx+34,my-8);g.quadraticCurveTo(cx+30,my+h+8,cx,my+h+8);g.quadraticCurveTo(cx-30,my+h+8,cx-34,my-8);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fffdf8';g.beginPath();g.moveTo(cx-30,my-6);g.quadraticCurveTo(cx,my,cx+30,my-6);g.lineTo(cx+27,my+6);g.quadraticCurveTo(cx,my+10,cx-27,my+6);g.closePath();g.fill();
    g.fillStyle='#e0626f';g.beginPath();g.ellipse(cx,my+h+2,16,8,0,0,7);g.fill();
  }else if(m==='grin'){
    g.fillStyle='#fffdf8';g.beginPath();g.rect(cx-34,my-8,68,26);g.fill();g.stroke();
    g.lineWidth=3;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(cx+i*10,my-8);g.lineTo(cx+i*10,my+18);g.stroke()}
    g.beginPath();g.moveTo(cx-34,my+5);g.lineTo(cx+34,my+5);g.stroke();
  }
  if(F.tear){g.fillStyle='#7fc8ff';g.strokeStyle='#1a1018';g.lineWidth=3;g.beginPath();g.moveTo(cx-sp-18,ey+26);g.quadraticCurveTo(cx-sp-34,ey+52,cx-sp-18,ey+60);g.quadraticCurveTo(cx-sp-4,ey+52,cx-sp-18,ey+26);g.fill();g.stroke()}
  if(F.sweat){g.fillStyle='#8fd4ff';g.strokeStyle='#1a1018';g.lineWidth=3;g.beginPath();g.moveTo(cx+88,34);g.quadraticCurveTo(cx+68,64,cx+88,76);g.quadraticCurveTo(cx+108,64,cx+88,34);g.fill();g.stroke()}
}

// ---------------- boneco ----------------
const HEAD_R=0.30;
function capGeo(R){
  const g=new THREE.SphereGeometry(R*1.004,40,28,Math.PI/2-.95,1.9,Math.PI/2-.8,1.6);
  const pos=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<pos.count;i++){
    uv.setXY(i,.5+pos.getX(i)/(2*R*Math.sin(.95)),.5+pos.getY(i)/(2*R*Math.sin(.8)));
  }
  return g;
}
const CAP=capGeo(HEAD_R);

export function makeChar(L){
  const s=L.scale||1;
  const root=new THREE.Group();
  const body=new THREE.Group();root.add(body);
  const skinM=M({color:L.skin,roughness:.45});
  const clothM=M({color:L.tunic,roughness:.75});
  const trimM=M({color:L.trim||L.belt||'#7a4a22',roughness:.7});
  const hemH=L.long?0.12:0.44;

  // pernas (pivô no quadril)
  const legs=[];const feet=[];
  [-1,1].forEach(sd=>{
    const g=new THREE.Group();g.position.set(sd*.085,hemH+.06,0);
    const leg=mesh(new THREE.CylinderGeometry(.021,.021,hemH+.02,10),blackM);leg.position.y=-(hemH+.02)/2;g.add(leg);
    if(L.suit){const bt=mesh(new THREE.CylinderGeometry(.045,.06,.2,8),M({color:L.suit,metalness:.75,roughness:.32}));bt.position.y=-(hemH)+.1;ink(bt,.006);g.add(bt)}
    const shoe=mesh(new THREE.SphereGeometry(L.suit?.07:.06,16,12),L.suit?M({color:L.suitTrim||'#ff7a1a',metalness:.5,roughness:.35}):L.shoeCol?M({color:L.shoeCol,roughness:.6}):blackM);shoe.scale.set(1,.6,1.6);shoe.position.set(0,-(hemH+.02)+.0,.03);g.add(shoe);
    if(L.greaves){const gr=mesh(new THREE.CylinderGeometry(.034,.03,.2,12),M({color:'#b98a3c',metalness:.6,roughness:.35}));gr.position.y=-(hemH)+.14;g.add(gr)}
    body.add(g);legs.push(g);feet.push(shoe);
  });

  // tronco (pivô no quadril)
  const torso=new THREE.Group();torso.position.y=hemH;body.add(torso);
  const prof=L.long
    ?[[0,-.02],[.30,0],[.31,.05],[.24,.28],[.18,.5],[.18,.62],[.15,.74],[.08,.8],[0,.82]]
    :[[0,-.02],[.26,0],[.27,.04],[.20,.2],[.17,.34],[.18,.46],[.15,.58],[.08,.64],[0,.66]];
  const tg=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),32);
  const tunic=mesh(tg,clothM);ink(tunic,.011);torso.add(tunic);
  const topY=L.long?.82:.66;
  // barra e gola
  const hem=mesh(new THREE.TorusGeometry(L.long?.305:.265,.014,8,32),trimM);hem.rotation.x=Math.PI/2;hem.position.y=.03;torso.add(hem);
  const collar=mesh(new THREE.TorusGeometry(.13,.014,8,24),trimM);collar.rotation.x=Math.PI/2;collar.position.y=topY-.07;torso.add(collar);
  // cinto
  const beltY=L.long?.5:.36;
  const belt=mesh(new THREE.TorusGeometry(.185,.022,8,28),M({color:L.belt||'#6a3c18',roughness:.6}));belt.rotation.x=Math.PI/2;belt.position.y=beltY;torso.add(belt);
  const buckle=mesh(new THREE.BoxGeometry(.05,.045,.02),M({color:'#d9b24a',metalness:.7,roughness:.3}));buckle.position.set(0,beltY,.205);torso.add(buckle);
  // manto
  if(L.cloak){
    const cm=new THREE.MeshStandardMaterial({color:L.cloak,roughness:.8,side:THREE.DoubleSide});
    const cape=new THREE.Mesh(new THREE.CylinderGeometry(.20,.30,.62,28,1,true,Math.PI*.15,Math.PI*1.55),cm);
    cape.position.y=.36;cape.rotation.y=Math.PI*1.1;cape.castShadow=true;torso.add(cape);
    const sash=new THREE.Mesh(new THREE.CylinderGeometry(.19,.205,.22,28,1,true,-.2,2.4),cm);sash.position.set(0,.52,0);sash.rotation.z=.5;sash.rotation.y=-.9;sash.castShadow=true;torso.add(sash);
  }
  if(L.armor){
    const ar=mesh(new THREE.LatheGeometry([[0,.30],[.19,.31],[.21,.5],[.17,.64],[.1,.7],[0,.71]].map(p=>new THREE.Vector2(p[0],p[1])),28),M({color:'#b98a3c',metalness:.65,roughness:.35}));torso.add(ar);
  }
  if(L.suit){
    const sm=M({color:L.suit,metalness:.75,roughness:.32}),om=M({color:L.suitTrim||'#ff7a1a',metalness:.5,roughness:.35});
    const chest=mesh(new THREE.LatheGeometry([[0,.02],[.27,.03],[.28,.12],[.22,.3],[.21,.46],[.24,.56],[.16,.64],[0,.66]].map(p=>new THREE.Vector2(p[0],p[1])),6),sm);
    chest.rotation.y=Math.PI/6;ink(chest,.01);torso.add(chest);
    const band=mesh(new THREE.TorusGeometry(.215,.022,8,6),om);band.rotation.x=Math.PI/2;band.rotation.z=Math.PI/6;band.position.y=.34;torso.add(band);
    const core=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.03,6),new THREE.MeshBasicMaterial({color:0xffb050}));core.rotation.x=Math.PI/2;core.position.set(0,.5,.225);torso.add(core);
    const coreR=mesh(new THREE.TorusGeometry(.075,.014,6,6),om);coreR.position.set(0,.5,.228);torso.add(coreR);
    const pad=[-1,1].map(sd=>{const p=mesh(new THREE.SphereGeometry(.09,14,10,0,Math.PI*2,0,Math.PI/2),om);p.position.set(sd*.2,.56,0);ink(p,.008);torso.add(p);return p});
  }
  if(L.apron){const ap=mesh(new THREE.BoxGeometry(.3,.38,.02),M({color:L.apron,roughness:.8}));ap.position.set(0,.3,.235);ap.rotation.x=-.18;torso.add(ap)}
  if(L.scrollBelt){
    const sc=mesh(new THREE.CylinderGeometry(.028,.028,.28,12),M({color:'#e8d9b0'}));sc.rotation.z=1.2;sc.position.set(-.16,beltY+.02,.16);torso.add(sc);
  }

  // braços
  const arms=[];
  [-1,1].forEach(sd=>{
    const sh=new THREE.Group();sh.position.set(sd*.185,topY-.1,0);torso.add(sh);
    const slv=mesh(new THREE.CylinderGeometry(.04,.036,.1,10),clothM);slv.position.y=-.03;sh.add(slv);
    const up=mesh(new THREE.CylinderGeometry(.017,.017,.27,8),blackM);up.position.y=-.14;sh.add(up);
    const el=new THREE.Group();el.position.y=-.27;sh.add(el);
    const lo=mesh(new THREE.CylinderGeometry(.017,.017,.27,8),blackM);lo.position.y=-.135;el.add(lo);
    const hand=mesh(new THREE.SphereGeometry(L.suit?.064:.052,16,12),L.suit?M({color:L.suit,metalness:.75,roughness:.3}):blackM);hand.position.y=-.29;el.add(hand);
    if(L.suit){const gl=mesh(new THREE.CylinderGeometry(.05,.04,.12,8),M({color:L.suitTrim||'#ff7a1a',metalness:.5,roughness:.35}));gl.position.y=-.2;ink(gl,.006);el.add(gl);
      const up2=mesh(new THREE.CylinderGeometry(.034,.03,.2,8),M({color:L.suit,metalness:.75,roughness:.32}));up2.position.y=-.13;sh.add(up2)}
    arms.push({sh,el,hand,sd});
  });

  // cabeça
  const headG=new THREE.Group();headG.position.set(0,topY+.17,0);torso.add(headG);
  const head=mesh(new THREE.SphereGeometry(HEAD_R,48,32),skinM);head.scale.set(1.02,.97,.96);ink(head,.014);headG.add(head);
  [-1,1].forEach(sd=>{const e=mesh(new THREE.SphereGeometry(.05,12,10),skinM);e.scale.set(.5,1,.8);e.position.set(sd*.3,-.01,-.01);headG.add(e)});
  const faceCv=document.createElement('canvas');faceCv.width=faceCv.height=256;
  const faceTex=new THREE.CanvasTexture(faceCv);faceTex.colorSpace=THREE.SRGBColorSpace;faceTex.anisotropy=8;
  const face=new THREE.Mesh(CAP,new THREE.MeshStandardMaterial({map:faceTex,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
  face.scale.copy(head.scale);headG.add(face);
  // cabelo
  const hairM=M({color:L.hairCol||'#4a2c1a',roughness:.7});
  const hs=L.hair||'none';
  if(hs==='short'||hs==='bun'||hs==='scarf'){
    const cap=mesh(new THREE.SphereGeometry(HEAD_R*1.035,36,20,0,Math.PI*2,0,hs==='scarf'?1.5:1.18),hairM);cap.rotation.x=-.25;cap.scale.set(1.02,.99,1);ink(cap,.01);headG.add(cap);
    if(hs==='bun'){const b=mesh(new THREE.SphereGeometry(.1,16,12),hairM);b.position.set(0,.3,-.12);ink(b,.008);headG.add(b)}
  }else if(hs==='balding'){
    [-1,1].forEach(sd=>{const t=mesh(new THREE.SphereGeometry(.09,14,10),hairM);t.scale.set(.7,1.2,.9);t.position.set(sd*.275,.07,-.04);ink(t,.008);headG.add(t);
      const t2=mesh(new THREE.SphereGeometry(.07,12,10),hairM);t2.scale.set(.7,1,.8);t2.position.set(sd*.25,.17,-.07);headG.add(t2)});
  }else if(hs==='curly'){
    for(let i=0;i<13;i++){const a=i/13*Math.PI*2,r=HEAD_R*.82;const c=mesh(new THREE.SphereGeometry(.085,10,8),hairM);c.position.set(Math.cos(a)*r*.95,.16+Math.sin(a*2)*.02+Math.abs(Math.sin(a))*.1,Math.sin(a)*r*.75-.04);headG.add(c)}
    const c=mesh(new THREE.SphereGeometry(.2,14,10),hairM);c.position.set(0,.2,-.05);headG.add(c);
  }else if(hs==='tuft'){
    for(let i=0;i<3;i++){const c=mesh(new THREE.ConeGeometry(.03,.14,8),hairM);c.position.set((i-1)*.05,.3,0);c.rotation.z=(i-1)*.4;headG.add(c)}
  }
  if(L.helm){
    const hm=M({color:L.suit,metalness:.75,roughness:.3}),om=M({color:L.suitTrim||'#ff7a1a',metalness:.5,roughness:.35});
    const back=mesh(new THREE.SphereGeometry(HEAD_R*1.12,32,20,Math.PI*.8,Math.PI*1.4,0,Math.PI*.62),hm);back.rotation.y=0;ink(back,.01);headG.add(back);
    const visor=new THREE.Group();visor.position.set(0,.22,.05);headG.add(visor);
    const MR=HEAD_R*1.1;
    const vp=mesh(new THREE.SphereGeometry(MR,36,20,Math.PI*.2,Math.PI*.6,Math.PI*.1,Math.PI*.72),om);vp.position.set(0,-.22,-.05);ink(vp,.008);visor.add(vp);
    // queixo e testa em grafite (desenho de mascara heroica)
    const chin=mesh(new THREE.SphereGeometry(MR*1.005,24,8,Math.PI*.36,Math.PI*.28,Math.PI*.74,Math.PI*.08),hm);chin.position.copy(vp.position);visor.add(chin);
    const eyeM=new THREE.MeshBasicMaterial({color:0xe8fbff});
    [-1,1].forEach(sd=>{
      const x=sd*.1,y=.055,z=Math.sqrt(MR*MR-x*x-y*y)+.004;
      const e=new THREE.Mesh(new THREE.BoxGeometry(.11,.032,.01),eyeM);e.position.set(x,y-.22,z-.05);e.rotation.set(0,Math.atan2(x,z),sd*-.28);visor.add(e);
      const glow=new THREE.Mesh(new THREE.PlaneGeometry(.2,.09),new THREE.MeshBasicMaterial({color:0x7fe6ff,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));glow.position.set(x,y-.22,z-.04);glow.rotation.y=Math.atan2(x,z);visor.add(glow);
    });
    const mouthL=new THREE.Mesh(new THREE.BoxGeometry(.16,.014,.01),new THREE.MeshBasicMaterial({color:0x1a1018}));mouthL.position.set(0,-.16-.22,Math.sqrt(MR*MR-.16*.16)-.05+.004);mouthL.rotation.x=-.52;visor.add(mouthL);
    headG.userData.visor=visor;
    const fin=mesh(new THREE.BoxGeometry(.05,.06,.42),om);fin.position.set(0,.34,-.04);ink(fin,.006);headG.add(fin);
  }
  // barba
  if(L.beard){
    const bm=M({color:L.beard,roughness:.85});
    const b=mesh(new THREE.SphereGeometry(.24,24,16,0,Math.PI*2,Math.PI*.48,Math.PI*.52),bm);b.scale.set(1.0,1.5,.92);b.position.set(0,-.05,.015);ink(b,.009);headG.add(b);
  }
  // chapéu
  if(L.hat==='petasos'){
    const brim=mesh(new THREE.CylinderGeometry(.44,.44,.025,32),M({color:L.hatCol||'#d8c07a',roughness:.8}));brim.position.set(0,.2,0);ink(brim,.008);headG.add(brim);
    const dome=mesh(new THREE.SphereGeometry(.24,24,14,0,Math.PI*2,0,Math.PI/2),M({color:L.hatCol||'#d8c07a',roughness:.8}));dome.position.set(0,.2,0);ink(dome,.01);headG.add(dome);
  }else if(L.hat==='helmet'){
    const hm=M({color:'#b98a3c',metalness:.65,roughness:.3});
    const dome=mesh(new THREE.SphereGeometry(.325,28,16,0,Math.PI*2,0,Math.PI*.52),hm);dome.position.y=.0;ink(dome,.011);headG.add(dome);
    const crest=mesh(new THREE.BoxGeometry(.05,.14,.46),M({color:'#b3221d',roughness:.8}));crest.position.set(0,.34,-.02);ink(crest,.008);headG.add(crest);
  }else if(L.hat==='cap'){
    const cm=M({color:L.hatCol||'#2d5da8',roughness:.7});
    const dome=mesh(new THREE.SphereGeometry(.318,24,14,0,Math.PI*2,0,Math.PI*.46),cm);ink(dome,.01);headG.add(dome);
    const vis=mesh(new THREE.CylinderGeometry(.2,.2,.02,20,1,false,0,Math.PI),cm);vis.position.set(0,.06,.26);vis.rotation.x=.1;headG.add(vis);
  }
  // adereços
  const props={};
  if(L.item){
    const hand=arms[1].hand;
    const g=new THREE.Group();g.position.y=(L.item==='stick'?-.29:0);arms[1].el.add(g);props.item=g;
    if(L.item==='scroll'){const sc=mesh(new THREE.CylinderGeometry(.04,.04,.3,14),M({color:'#efe0b4'}));sc.position.set(0,-.29,0);sc.rotation.z=Math.PI/2;g.add(sc);[-1,1].forEach(sd=>{const e=mesh(new THREE.CylinderGeometry(.05,.05,.02,14),M({color:'#7a4a22'}));e.rotation.z=Math.PI/2;e.position.set(sd*.15,-.29,0);g.add(e)})}
    if(L.item==='amphora'){const pts=[[0,0],[.07,.01],[.13,.1],[.14,.22],[.1,.33],[.05,.4],[.07,.46],[.06,.48]].map(p=>new THREE.Vector2(p[0],p[1]));const a=mesh(new THREE.LatheGeometry(pts,20),M({color:'#b9552f',roughness:.7}));a.position.set(.02,-.62,.1);ink(a,.008);g.add(a)}
    if(L.item==='basket'){const b=mesh(new THREE.CylinderGeometry(.16,.11,.16,16),M({color:'#b58a4c',roughness:.9}));b.position.set(0,-.36,.08);g.add(b);for(let i=0;i<4;i++){const f=mesh(new THREE.SphereGeometry(.06,10,8),M({color:['#d83b2a','#e8a22a','#7ab53a','#e8a22a'][i]}));f.position.set((i%2-.5)*.1,-.27,.08+(i>>1)*.03-.02);g.add(f)}}
    if(L.item==='spear'){const sp=mesh(new THREE.CylinderGeometry(.014,.014,1.9,8),M({color:'#6a4a26'}));sp.position.set(0,-.2,0);g.add(sp);const tip=mesh(new THREE.ConeGeometry(.04,.16,8),M({color:'#c9c9d0',metalness:.8,roughness:.25}));tip.position.set(0,.8,0);g.add(tip)}
    if(L.item==='loaf'){const b=mesh(new THREE.SphereGeometry(.09,14,10),M({color:'#c98b46',roughness:.8}));b.scale.set(1.5,.8,.9);b.position.set(0,-.38,.06);g.add(b)}
    if(L.item==='stick'){const st=mesh(new THREE.CylinderGeometry(.016,.024,1.35,8),M({color:'#6b4420',roughness:.9}));st.position.set(0,.225,0);ink(st,.008);g.add(st);props.stick=st}
  }

  root.scale.setScalar(s);
  const c={root,body,legs,feet,torso,arms,headG,face:faceCv,faceTex,L,s,props,_fk:''};
  c.setFace=(F)=>{
    const k=JSON.stringify(F);if(k===c._fk)return;c._fk=k;
    drawFace(faceCv.getContext('2d'),L,F);faceTex.needsUpdate=true;
  };
  c.setFace({eyes:'open',mouth:'smile'});
  return c;
}

// aplica uma pose  P={bob,lean,leanX,legPh,stride,head:[rx,ry,rz],arms:[{ao,fw,eo,ef},{...}]}
export function pose(c,P){
  const d=(a,b)=>a===undefined?b:a;
  c.body.position.y=d(P.bob,0);
  c.torso.rotation.z=d(P.lean,0);c.torso.rotation.x=d(P.leanX,0);
  const ph=P.legPh,st=d(P.stride,0);
  c.legs.forEach((g,i)=>{
    if(ph===undefined||ph===null){g.rotation.x=0;g.position.z=0;return}
    const a=Math.sin(ph+(i?Math.PI:0));g.rotation.x=-a*.75*st;g.position.y=g.position.y;
  });
  const h=P.head||[0,0,0];c.headG.rotation.set(h[0],h[1],h[2]);
  P.arms.forEach((a,i)=>{
    const A=c.arms[i];if(!a)return;
    A.sh.rotation.set(-d(a.fw,0),0,A.sd*d(a.ao,.15));
    A.el.rotation.set(-d(a.ef,0),0,A.sd*d(a.eo,.1));
  });
}
