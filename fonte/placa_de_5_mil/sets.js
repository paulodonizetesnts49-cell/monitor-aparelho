import * as THREE from 'three';
import {M,mesh,box,cyl,canvasTex,rng} from './util.js';
import {ink} from './people.js';
import {makeFan,RB} from './parts.js';
const F='"Inter","Arial Black",Impact,sans-serif',Bm=c=>new THREE.MeshBasicMaterial({color:c});
const T=(g,t,x,y,s,c,al='center')=>{g.fillStyle=c;g.font=`900 ${s}px ${F}`;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)};
// jogo de corrida ficticio
export function makeGame(){const c=document.createElement('canvas');c.width=800;c.height=450;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const mat=new THREE.MeshBasicMaterial({map:t,toneMapped:false});let key;
  const car=(g,x,y,s,col)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,46,88,14,0,0,7);g.fill();g.fillStyle='#14141c';g.fillRect(-78,14,34,34);g.fillRect(44,14,34,34);g.fillStyle=col;g.beginPath();g.moveTo(-80,28);g.lineTo(-74,-8);g.lineTo(-48,-16);g.lineTo(-34,-50);g.lineTo(34,-50);g.lineTo(48,-16);g.lineTo(74,-8);g.lineTo(80,28);g.closePath();g.fill();g.fillStyle='#bfeaff';g.beginPath();g.moveTo(-38,-16);g.lineTo(-27,-42);g.lineTo(27,-42);g.lineTo(38,-16);g.fill();g.fillStyle='#ff3040';g.fillRect(-70,0,26,12);g.fillRect(44,0,26,12);g.fillStyle='#111';g.fillRect(-26,6,52,14);g.restore()};
  const dr=(time,fast)=>{const q=fast?time:Math.floor(time*3.5)/3.5,k=q.toFixed(3)+fast;if(k===key)return;key=k;const g=c.getContext('2d'),W=800,H=450,hz=190;let s=g.createLinearGradient(0,0,0,hz);s.addColorStop(0,'#3b1d8f');s.addColorStop(1,'#ff7a59');g.fillStyle=s;g.fillRect(0,0,W,hz);g.fillStyle='#ffe27a';g.beginPath();g.arc(400,hz-20,62,0,7);g.fill();
    g.fillStyle='#27125c';for(let i=0;i<22;i++){const h=30+((i*37)%70);g.fillRect(i*40-((q*14)%40),hz-h,34,h)}g.fillStyle='#1f9d58';g.fillRect(0,hz,W,H-hz);
    for(let i=0;i<14;i++){const a=((i/14+q*.9)%1),z=a*a,y=hz+z*(H-hz);g.fillStyle='#27b567';g.fillRect(0,y,W,3+z*17)}
    g.fillStyle='#3b3f4f';g.beginPath();g.moveTo(370,hz);g.lineTo(430,hz);g.lineTo(790,H);g.lineTo(10,H);g.fill();
    for(let i=0;i<9;i++){const a=((i/9+q*1.3)%1),z=a*a,y=hz+z*(H-hz);g.fillStyle='#fff';const w=3+z*20;g.fillRect(400-w/2,y,w,4+z*40);[-1,1].forEach(d=>{g.fillStyle=i%2?'#ff3b4e':'#fff';g.fillRect(400+d*(30+z*360)-w/2,y,w,5+z*36)})}
    const o=(q*.45)%1;car(g,400+Math.sin(q*2)*70*(.4+o),hz+30+o*90,.22+o*.45,'#ffd23f');car(g,400+Math.sin(q*2.6+1)*110,H-62,1.15,'#e5203a');
    if(!fast){const d=Math.floor(time*3.5);g.drawImage(c,0,150+(d%3)*40,W,46,(d%2?34:-34),150+(d%3)*40,W,46);g.drawImage(c,0,300,W,30,(d%2?-26:26),300,W,30)}
    g.fillStyle='rgba(8,8,20,.8)';g.fillRect(16,14,fast?270:240,78);T(g,(fast?'144':'15')+' FPS',32,55,62,fast?'#4dff9a':'#ff4a5c','left');t.needsUpdate=true};
  return{mat,draw:dr}}
export function buildRoom(game){const G=new THREE.Group();
  const wt=canvasTex(1024,1024,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#3a2a8c');q.addColorStop(1,'#5b3fc4');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=5;for(let y=0;y<7;y++)for(let x=0;x<7;x++){g.beginPath();for(let k=0;k<7;k++){const a=k/6*6.283;g[k?'lineTo':'moveTo'](x*170+(y%2)*85+92*Math.cos(a),y*150+92*Math.sin(a))}g.stroke()}});
  const wall=mesh(new THREE.PlaneGeometry(16,8),M({map:wt}));wall.position.set(0,4,-2.6);G.add(wall);const fl=mesh(new THREE.PlaneGeometry(16,14),M({color:'#c98a55',roughness:.7}));fl.rotation.x=-Math.PI/2;fl.position.z=3;G.add(fl);
  const rug=mesh(new THREE.CircleGeometry(2.1,48),M({color:'#2fb7c9'}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.01,.6);G.add(rug);const rg=mesh(new THREE.RingGeometry(1.7,1.85,48),M({color:'#fff'}));rg.rotation.x=-Math.PI/2;rg.position.set(0,.015,.6);G.add(rg);
  G.add(ink(box(5.4,.12,1.3,M({color:'#f2f3f8',roughness:.5}),0,.95,-1.7),.014));[-2.5,2.5].forEach(x=>G.add(ink(box(.14,.92,1.1,M({color:'#2a2d3d'}),x,.46,-1.7),.012)));
  const led=box(5.3,.04,.04,Bm('#ff5fe0'),0,.88,-1.04);G.add(led);G.add(box(12,.06,.05,Bm('#63e0ff'),0,4.6,-2.55));
  // monitor
  const mo=new THREE.Group();mo.position.set(.35,1.98,-1.8);mo.add(ink(mesh(RB(2.5,1.46,.12,.06),M({color:'#15161f',roughness:.4})),.016));const sc=new THREE.Mesh(new THREE.PlaneGeometry(2.36,1.33),game.mat);sc.position.z=.085;mo.add(sc);mo.add(box(.16,.5,.1,M({color:'#15161f'}),0,-.8,-.05),box(.8,.05,.4,M({color:'#15161f'}),0,-.95,0));G.add(mo);
  // teclado, mouse, caneca
  G.add(ink(box(1.0,.05,.34,M({color:'#22242f'}),.3,1.04,-1.25),.01));for(let i=0;i<10;i++)for(let j=0;j<3;j++)G.add(box(.075,.03,.075,Bm(['#ff5fe0','#63e0ff','#ffd23f'][(i+j)%3]),-.12+i*.093,1.075,-1.35+j*.1));
  G.add(ink(cyl(.1,.09,.22,M({color:'#ffd23f'}),20,1.45,1.12,-1.35),.01));
  // poster e prateleira
  const pt=canvasTex(256,360,g=>{g.fillStyle='#ffd23f';g.fillRect(0,0,256,360);T(g,'GG',128,150,130,'#d3172a');T(g,'NO LAG',128,280,54,'#2a1a5e')}),po=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.33),M({map:pt}));po.position.set(-3.9,3.5,-2.56);G.add(po);
  G.add(ink(box(1.7,.08,.35,M({color:'#f2f3f8'}),1.55,3.3,-2.4),.01));['#ff4f5e','#2fb7c9','#ffd23f','#8f66ff','#2fbf6b'].forEach((c,i)=>G.add(ink(box(.13,.45+.07*(i%3),.24,M({color:c}),1.0+i*.17,3.58+.035*(i%3),-2.4),.008)));
  // gabinete com a lateral virada para a camera
  const tw=new THREE.Group();tw.position.set(-1.75,1.02,-1.6);G.add(tw);const cm=M({color:'#1a1c27',roughness:.45});tw.add(box(1.3,.07,.7,cm,0,.035,0),box(1.3,.07,.7,cm,0,1.52,0),box(.07,1.5,.7,cm,-.62,.78,0),box(.07,1.5,.7,cm,.62,.78,0));
  const it=canvasTex(512,600,(g,w,h)=>{g.fillStyle='#12333a';g.fillRect(0,0,w,h);g.strokeStyle='#2fa59a';g.lineWidth=4;const r=rng(4);for(let i=0;i<26;i++){let x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<3;k++){if(k%2)x+=(r()-.5)*220;else y+=(r()-.5)*220;g.lineTo(x,y)}g.stroke()}}),ib=mesh(new THREE.PlaneGeometry(1.2,1.42),M({map:it,emissive:'#1a4a50',emissiveIntensity:.8}));ib.position.set(0,.78,-.33);tw.add(ib);
  tw.add(ink(box(1.0,.24,.4,M({color:'#8f66ff',roughness:.4}),.05,.55,-.05),.01));const f1=makeFan(.2,'#20242f','#ff5fe0');f1.position.set(-.15,1.1,-.1);tw.add(f1);[0,1,2].forEach(i=>tw.add(box(.05,.5,.2,Bm(['#ff5fe0','#63e0ff','#ffd23f'][i]),.25+i*.1,1.1,-.15)));const f2=[-.18,.24].map(x=>{const f=makeFan(.1);f.position.set(x,.55,.16);tw.add(f);return f});
  const pn=new THREE.Group();const pg=mesh(new THREE.BoxGeometry(1.34,1.54,.04),new THREE.MeshStandardMaterial({color:'#3a4060',transparent:true,opacity:.72,roughness:.1}));pn.add(ink(pg,.012));[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>pn.add(box(.09,.09,.06,M({color:'#ffd23f',metalness:.5}),a*.58,b*.68,.01)));tw.add(pn);
  G.live=t=>{f1.spin(-t*9);f2.forEach(f=>f.spin(0))};G.panel=(p,r)=>{pn.position.set(...p);pn.rotation.set(...r)};G.tower=tw;return G}
export function makeBox(){const G=new THREE.Group(),t=canvasTex(640,512,g=>{const q=g.createLinearGradient(0,0,640,512);q.addColorStop(0,'#8f66ff');q.addColorStop(1,'#ff4fc0');g.fillStyle=q;g.fillRect(0,0,640,512);T(g,'PLACA DE VÍDEO',320,90,68,'#fff');g.fillStyle='#ffd23f';g.beginPath();for(let i=0;i<24;i++){const a=i/24*6.283,r=i%2?150:182;g[i?'lineTo':'moveTo'](320+r*1.35*Math.cos(a),310+r*Math.sin(a))}g.fill();T(g,'R$ 5 MIL',320,314,92,'#2a0f5e')}),e=M({color:'#5a2fc9'}),b=mesh(new THREE.BoxGeometry(1.0,.8,.3),[e,e,e,e,M({map:t,roughness:.4}),e]);G.add(ink(b,.014));return G}
// interior do PC em escala gigante
export function buildInside(){const G=new THREE.Group(),r=rng(21);
  const pt=canvasTex(2048,2048,(g,w,h)=>{g.fillStyle='#0f6a5c';g.fillRect(0,0,w,h);g.lineCap='round';for(let i=0;i<150;i++){let x=Math.floor(r()*32)*64,y=Math.floor(r()*32)*64;g.strokeStyle=i%4?'#23a58c':'#e8b23a';g.lineWidth=i%4?9:7;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){const d=Math.floor(r()*4),l=64*(1+Math.floor(r()*4));if(d===0)x+=l;else if(d===1)x-=l;else if(d===2)y+=l;else{x+=l*.7;y+=l*.7}g.lineTo(x,y)}g.stroke();g.fillStyle='#e8b23a';g.beginPath();g.arc(x,y,13,0,7);g.fill()}}),fl=mesh(new THREE.PlaneGeometry(44,44),M({map:pt,roughness:.6}));fl.rotation.x=-Math.PI/2;fl.position.z=-8;G.add(fl);
  const al=M({color:'#dfe5ee',metalness:.35,roughness:.3}),bk=M({color:'#1b1d28',roughness:.5});
  G.capr=(x,z,h=2,R=.32,c='#3a57ff')=>{G.add(ink(cyl(R,R,h,M({color:c,roughness:.35}),28,x,h/2,z),.016),cyl(R*.93,R*.93,.03,al,28,x,h+.01,z),cyl(R*1.08,R*1.08,.12,bk,28,x,.06,z))};
  [[-4.2,-3,2.4],[-5.4,-4.6,3],[4.4,-3.4,2.2],[5.6,-5,3],[-3.3,-7,2.4],[3.5,-7.5,2.6],[-7,-8,3.2],[7,-9,3]].forEach((p,i)=>G.capr(p[0],p[1],p[2],.42,['#3a57ff','#ff7a3d','#8f66ff'][i%3]));
  [[-2.6,1.6],[2.7,2.2],[2.9,-1.2],[-3.4,-1]].forEach(([x,z],i)=>{G.add(ink(box(1,.22,.8,bk,x,.12,z),.012));for(let k=0;k<5;k++)[-1,1].forEach(s=>G.add(box(.09,.08,.16,al,x-.36+k*.18,.05,z+s*.46)))});
  const rgb=[];for(let i=0;i<4;i++){const x=5.2+i*.9-9.5*(i>1),z=-10.5;G.add(ink(box(.45,4.2,3,M({color:'#20232f'}),x,2.1,z),.02));const b=box(.47,.4,3.02,Bm('#ff5fe0'),x,4.4,z);G.add(b);rgb.push(b)}
  // dissipador
  for(let i=0;i<9;i++)G.add(box(.18,1.0,2.2,al,-1.6+i*.4,.5,-10.5));G.add(ink(box(3.9,.25,2.4,M({color:'#ff4fc0'}),0,1.1,-10.5),.02));
  // moldura do gabinete aberto: borda escura; atras fica o quarto
  const e=M({color:'#232636',roughness:.5});G.add(box(44,2.2,.8,e,0,1.1,-14.5));const back=new THREE.Mesh(new THREE.PlaneGeometry(90,50),new THREE.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){vec3 a=vec3(.36,.22,.80),b=vec3(.98,.50,.78);gl_FragColor=vec4(mix(b,a,smoothstep(.40,.72,v.y)),1.);}'}));back.position.set(0,12,-32);G.add(back);
  G.add(box(40,.25,.25,Bm('#63e0ff'),0,2.3,-14.2));
  G.live=t=>rgb.forEach((b,i)=>b.material.color.setHSL((t*.35+i*.12)%1,.95,.65));return G}
export function makeHammock(){const G=new THREE.Group(),t=canvasTex(256,16,(g,W,H)=>{['#ff7a3d','#fff','#ffd23f','#fff'].forEach((c,i)=>{for(let k=0;k<2;k++){g.fillStyle=c;g.fillRect((i+k*4)*32,0,33,16)}})}),pts=[];const g=new THREE.PlaneGeometry(2.3,1.1,24,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x,-.55*Math.cos(x/1.15*1.45)+.28*(y*y*2),y)}g.computeVertexNormals();const m=mesh(g,M({map:t,side:THREE.DoubleSide,roughness:.9}));G.add(m);[-1,1].forEach(s=>[-.45,.45].forEach(z=>{const c=new THREE.LineCurve3(new THREE.Vector3(s*1.13,0,z),new THREE.Vector3(s*1.55,.42,0));G.add(mesh(new THREE.TubeGeometry(c,2,.018,6),M({color:'#fff'})))}));return G}
export function makeJuice(){const G=new THREE.Group();G.add(ink(cyl(.1,.07,.24,M({color:'#ff9d2e',roughness:.2}),20),.01));const s=cyl(.013,.013,.3,M({color:'#ff4f5e'}),8,.03,.2,0);s.rotation.z=-.25;G.add(s);const o=mesh(new THREE.TorusGeometry(.06,.022,8,20),M({color:'#ffd23f'}));o.position.set(-.09,.13,0);G.add(o);return G}
// traseira do PC
export function buildBack(){const G=new THREE.Group(),me=M({color:'#aab2c4',metalness:.3,roughness:.45}),dk=M({color:'#141621',roughness:.6});
  G.add(ink(box(3.9,6.2,.3,me,0,2.9,-.17),.03));const wl=mesh(new THREE.PlaneGeometry(40,24),M({color:'#5b3fc4'}));wl.position.set(0,6,-6);G.add(wl);const f0=mesh(new THREE.PlaneGeometry(40,20),M({color:'#f2f3f8'}));f0.rotation.x=-Math.PI/2;f0.position.z=4;G.add(f0);
  const lab=(t,x,y,w,c,bg)=>{const q=canvasTex(1024,170,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);T(g,t,W/2,H/2+6,112,c)}),m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.166),M({map:q}));m.position.set(x,y,.06);G.add(m)};
  // espelho da placa-mae
  G.add(ink(box(1.55,2.35,.06,M({color:'#dfe5ee',metalness:.3,roughness:.4}),-.95,4.05,0),.014));lab('PLACA-MÃE',-.95,5.02,1.45,'#fff','#c22335');
  [[-1.35,4.6],[-1.0,4.6],[-1.35,4.3],[-1.0,4.3]].forEach(([x,y])=>G.add(box(.26,.16,.05,dk,x,y,.03),box(.2,.05,.06,M({color:'#2f7bff'}),x,y-.02,.035)));['#ff7bb0','#4dd68a','#63b7ff'].forEach((c,i)=>{const k=mesh(new THREE.TorusGeometry(.075,.035,10,22),M({color:c}));k.position.set(-.5,4.65-i*.25,.04);G.add(k)});G.add(box(.34,.3,.05,dk,-1.3,3.85,.03));
  const port=(x,y)=>{const q=new THREE.Group();q.position.set(x,y,.04);q.add(box(.46,.22,.06,dk,0,0,0));const g=new THREE.MeshBasicMaterial({color:'#ff2a3c',transparent:true,opacity:0});const r=new THREE.Mesh(new THREE.TorusGeometry(.42,.045,10,40),g);r.scale.y=.72;r.position.z=.03;q.add(r);q.ring=r;G.add(q);return q};G.pM=port(-.95,3.35);
  // ventoinha
  const fn=makeFan(.72,'#20242f','#63e0ff');fn.position.set(.95,4.25,.02);G.add(fn);
  // placa de video
  G.add(ink(box(3.5,.62,.08,M({color:'#dfe5ee',metalness:.4,roughness:.3}),0,1.75,.02),.014));lab('PLACA DE VÍDEO',0,1.24,2.0,'#fff','#8f66ff');G.pG=port(.0,1.75);[-1.1,1.1].forEach(x=>G.add(box(.46,.22,.06,dk,x,1.75,.05)));
  for(let i=0;i<3;i++)G.add(box(3.2,.05,.06,dk,0,.85-i*.3,.01));
  const cab=new THREE.Group();G.add(cab);const pl=new THREE.Group();pl.add(ink(mesh(RB(.44,.24,.42,.05),M({color:'#20242f'})),.012),box(.34,.14,.12,M({color:'#ffd23f',metalness:.6,roughness:.3}),0,0,-.26));cab.add(pl);const tm=M({color:'#20242f',roughness:.5});let tb=mesh(new THREE.BufferGeometry(),tm);cab.add(tb);
  G.cable=(x,y,z,sw=0)=>{pl.position.set(x,y,z+.3);const c=new THREE.CatmullRomCurve3([[x,y,z+.45],[x-.05,y-.05,z+.8],[x-.4+sw,y-.6,z+.95],[-1.75+sw*.5,.9,1.0],[-2.7,-.2,1.1]].map(p=>new THREE.Vector3(...p)));tb.geometry.dispose();tb.geometry=new THREE.TubeGeometry(c,40,.075,10)};
  const st=new THREE.Group();st.add(ink(box(1.0,1.46,.7,M({color:'#d39a5c',roughness:.9}),0,.73,0),.014),box(.16,1.47,.71,M({color:'#f0d9a8'}),0,.73,.001));st.position.set(.45,0,1.0);G.add(st);G.step=v=>{st.visible=v};G.live=(t,run)=>fn.spin(-t*7);return G}
