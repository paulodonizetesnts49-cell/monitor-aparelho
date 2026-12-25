import * as THREE from 'three';
import {cl,lerp,seg,ez,bk,texSoft,M,mesh,box,cyl} from './util.js';
import {makePerson,ink} from './people.js';
import {makePart} from './parts.js';
import {makeGame,buildRoom,makeBox,buildInside,makeHammock,makeJuice,buildBack} from './sets.js';
const q=new URLSearchParams(location.search),PW=+q.get('w')||540,PH=Math.round(PW*16/9);
const stage=document.getElementById('stage');stage.style.width=PW+'px';stage.style.height=PH+'px';document.documentElement.style.setProperty('--u',PW/540);
const R=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(PW,PH,false);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(45,PW/PH,.05,700);scene.fog=new THREE.Fog(0x8a6bff,60,260);
scene.add(new THREE.HemisphereLight(0xe6e4ff,0xe8b9d8,2.0));
const sun=new THREE.DirectionalLight(0xfff2e0,2.7);sun.position.set(6,13,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});scene.add(sun);
const add=o=>{scene.add(o.root||o);return o};
const game=makeGame(),room=add(buildRoom(game)),inside=add(buildInside()),back=add(buildBack()),SETS=[room,inside,back];
const dono=add(makePerson({skin:'#c98d62',lid:'#b57a50',shirt:'#ff7a3d',trim:'#ffffff',pants:'#27304f',long:1,shoe:'#ffffff',hair:'#17131c',browC:'#17131c',style:'quiff',eye:'#5a3216'}));
{const g=new THREE.Group(),m=M({color:'#2fd08a',roughness:.4}),b=mesh(new THREE.TorusGeometry(.4,.032,10,32,Math.PI),m);b.position.y=.03;g.add(ink(b,.01));[-1,1].forEach(s=>{const c=cyl(.11,.11,.09,m,24,s*.4,.0,0);c.rotation.z=Math.PI/2;g.add(ink(c,.01))});dono.head.add(g)}
const gpu=add(makePart('gpu')),cpu=add(makePart('cpu')),pbox=add(makeBox()),ham=add(makeHammock()),juice=add(makeJuice());
const load=new THREE.Group();load.add(ink(box(2.0,1.2,.2,M({color:'#15161f',roughness:.4})),.018));{const s=new THREE.Mesh(new THREE.PlaneGeometry(1.86,1.05),game.mat);s.position.z=.11;load.add(s)}scene.add(load);
const posts=[-1.6,1.6].map(x=>{const g=new THREE.Group();g.add(ink(cyl(.24,.24,2.4,M({color:'#ff7a3d',roughness:.35}),24,0,1.2,0),.016),cyl(.22,.22,.03,M({color:'#dfe5ee',metalness:.4,roughness:.3}),24,0,2.41,0));scene.add(g);return g});
const hv=new THREE.Vector3(),hand=(c,i)=>{c.root.updateMatrixWorld(true);c.arms[i].hand.getWorldPosition(hv);return[hv.x,hv.y,hv.z]};
const soft=texSoft(),puffs=[...Array(28)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,transparent:true,depthWrite:false,opacity:0}));scene.add(s);return s});
const dust=(t,x,z,s=1,n=28)=>{if(t<0||t>.9)return;puffs.slice(0,n).forEach((p,i)=>{const a=i/n*6.28,r=s*(.8+2*ez(t/.9))*(.85+(i%3)*.12);p.position.set(x+Math.cos(a)*r*1.2,.2+t*.7*(i%4)/3,z+Math.sin(a)*r);p.scale.setScalar((.5+t*1.3)*s);p.material.opacity=.5*(1-t/.9)})};
const TL=await(await fetch('./tl.json?'+Date.now())).json(),WORDS=await(await fetch('./words.json?'+Date.now())).json(),ENV=await(await fetch('./env.json?'+Date.now())).json(),L=TL.L,END=TL.end;
const W=(i,re)=>(WORDS.find(w=>w.line===i&&re.test(w.w))||{s:L[i].s}).s;
const vox=t=>ENV[Math.floor(t*24)]||0,on=(who,t)=>L.some((l,i)=>TL.who[i]===who&&t>=l.s-.02&&t<l.e+.02);
const say=(who,t,rest)=>{if(!on(who,t))return rest;const v=vox(t);return v>.62?'open':v>.2?'talk':'flat'};
const blink=t=>(t+.7)%2.7<.12;
const cam=(p,l,f,roll=0)=>{camera.position.set(...p);camera.lookAt(...l);camera.rotateZ(roll);camera.fov=f;camera.updateProjectionMatrix()};
const mix=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
let FX={},O=[];const txt=(cls,s,o={})=>O.push({cls,s,...o});
const pop=(t,a)=>bk(seg(t,a,a+.22));
const SH=[],shot=(a,b,f)=>SH.push({a,b,f});

const setOn=s=>{s.visible=true};
const steam=(t,x,y,z)=>puffs.slice(0,14).forEach((p,i)=>{const u=(t*1.1+i/14)%1;p.position.set(x+Math.sin(i*2.4)*.55*(1+u*.5),y+u*1.3,z+Math.cos(i*1.7)*.2);p.scale.setScalar(.3+u*.8);p.material.opacity=.75*(1-u)});
// caixa da placa: vale para t<0 (fim) e t>=0 (abertura): loop continuo
const boxCam=u=>cam(mix([.15,1.6,5.9],[-.05,1.75,5.1],u),mix([0,1.78,0],[0,1.86,0],u),45,lerp(-.03,.03,u));
function boxScene(t,vt){setOn(room);game.draw(vt,t<0);const up=ez(seg(t,-.62,-.12)),g=Math.sin(t*9);dono.at(-.02,0,.35,.08*g);
  dono.pose({y:Math.abs(g)*.06*up-.16*(1-up),tx:.3*(1-up),lz:.03*g,head:[.02-.16*up,0,.05*g],arms:[{f:lerp(.7,2.95,up),o:.38,e:.05},{f:lerp(.7,2.95,up),o:.38,e:.05}],legs:[{f:.12*g,k:.1},{f:-.12*g,k:.1}]});dono.face({eyes:up>.5?'wide':'open',mouth:say('d',vt,'grin'),brow:[1,-.3]});
  dono.arms.forEach(q=>q.sh.scale.y=lerp(1,1.75,up));const a=hand(dono,0),b=hand(dono,1);pbox.visible=true;pbox.position.set((a[0]+b[0])/2,(a[1]+b[1])/2+lerp(.1,.36,up),(a[2]+b[2])/2+lerp(.2,.05,up));pbox.rotation.set(0,.16*g,.05*g)}
const s2=W(0,/^e$/)-.05,f15=W(0,/^15/)-.06,fer=W(2,/^férias/)-.08,ola=W(5,/^olha/i)-.1,gen=W(7,/^gênio/)-.12,que=Math.max(W(8,/^que/)-.1,END-1.0),B=i=>L[i].s-.07;
shot(0,s2,(u,t)=>{boxScene(t,t);boxCam(ez(cl(t/2)));txt('ttl','PLACA NOVA!',{y:11,k:pop(t,.12)})}); // 1
shot(s2,B(1),(u,t)=>{setOn(room);game.draw(t,false);const v=ez(seg(t,f15-.1,f15+.12)),g=Math.sin(t*12); // 2 jogo travando
  dono.at(-.55,0,-.35,lerp(2.75,.35,v));dono.pose({y:.03*Math.abs(g),tx:.1*(1-v),head:[-.05,lerp(0,.1,v),.05*g],arms:[{f:lerp(.9,2.5,v),o:.5,e:lerp(1.2,.7+.2*g,v)},{f:lerp(.9,2.5,v),o:.5,e:lerp(1.2,.7-.2*g,v)}],legs:[{}]});dono.face({eyes:'wide',mouth:say('d',t,'shout'),brow:[1,-.7],sweat:true});
  cam(mix([.5,1.95,2.6],[-.05,1.85,3.5],ez(u)),mix([.38,1.95,-1.8],[-.05,1.78,-1.2],ez(u)),45,lerp(.05,-.04,u));FX.shake=t>f15?.05*Math.max(0,1-(t-f15)/.35):0;txt('stp','15 FPS?!',{y:13,k:pop(t,f15)})});
shot(B(1),B(2),(u,t)=>{setOn(room);game.draw(t,false);const o=ez(seg(t,B(1)+.28,B(1)+.85)),g=Math.sin(t*10); // 3 abre o gabinete
  room.panel([.25*o,.78+.9*o-1.6*o*o,.36+2.6*o],[-1.7*o,.5*o,.7*o]);dono.at(-.62,0,-.75,lerp(-1.75,-.95,o));dono.pose({tx:lerp(.12,.3,o),head:[.05+.06*g,-.2*o,.08*g],arms:[{f:lerp(1.5,.9,o),o:.35,e:.5+.1*g},{f:lerp(1.5,2.2,o),o:.35,e:.4}],legs:[{}]});dono.face({eyes:'wide',mouth:say('d',t,'o'),brow:[.6,.5],look:[-.7,.2]});
  cam(mix([-.7,1.75,3.4],[-1.25,1.85,2.0],ez(u)),mix([-1.0,1.7,-1],[-1.4,1.72,-1.4],ez(u)),45,lerp(-.04,.05,u));txt('ttl','CADÊ ELA?',{y:12,k:pop(t,B(1)+.12)})});
const giant=(x,y,ry,F,h=[0,0,0])=>{dono.at(x,y,-20,ry);dono.root.scale.setScalar(8);dono.pose({head:h,arms:[{f:.2,o:.4}],legs:[{}]});dono.face(F)};
shot(B(2),B(3),(u,t)=>{setOn(inside);const w=Math.sin(t*2.6),s=Math.sin(t*6); // 4 rede
  posts.forEach((p,i)=>{p.visible=true;p.position.set(i?1.62:-1.62,0,0)});ham.visible=true;ham.position.set(0,1.72,.1);ham.rotation.set(.16*w,0,0);
  gpu.at(.95,1.5+.03*w,.05+.1*w,-.06,1.3);gpu.shades.visible=true;gpu.fan.spin(0);gpu.pose({arms:[{f:.3,o:1.9,e:.4+.15*s,eo:.9},{f:.9,o:.7,e:1.3+.2*s}],legs:[{f:.5+.15*s,k:.2},{f:.15,k:.9+.3*s}]});gpu.face({eyes:'half',mouth:say('p',t,'smirk'),brow:[.2,0]});
  const h=hand(gpu,1);juice.visible=true;juice.position.set(h[0],h[1]+.1,h[2]+.08);juice.rotation.z=.1*s;
  giant(1.5,-9.5,-.1,{eyes:'half',mouth:'flat',brow:[-.6,1],look:[-.3,.8]},[.12,0,.05*w]);
  cam(mix([.7,2.4,6.9],[-.15,2.0,5.6],ez(u)),mix([.1,1.95,0],[-.05,1.75,0],ez(u)),45,lerp(.06,-.03,u));txt('stp','USO: 0%',{y:14,k:pop(t,fer)})});
shot(B(3),B(4),(u,t)=>{setOn(inside);const g=Math.sin(t*9),v=seg(t,B(4)-.35,B(4)); // 5 correndo pela placa-mae
  giant(.4,-8.6,.12*g,{eyes:'wide',mouth:say('d',t,'o'),brow:[.8,.4],look:[.7*g,.5]},[.15,.18*g,.05*g]);
  const e=ez(u);cam([lerp(-2.2,1.6,e)+2.0*v*v,lerp(1.1,2.5,e),lerp(7.5,2.5,e)],[lerp(.6,-.1,e)+3.5*v*v,lerp(3.2,4.6,e),-12],lerp(52,46,e),lerp(-.1,.08,e));txt('ttl','QUEM, ENTÃO?',{y:12,k:pop(t,B(3)+.08),z:.92})});
shot(B(4),B(5),(u,t)=>{setOn(inside);game.draw(t,false);const g=Math.sin(t*15),q=Math.abs(g); // 6 processador
  cpu.at(.02+.04*g,0,.4,.06*g);cpu.pose({y:-.1+.03*q,sq:.93+.03*q,lz:.03*g,arms:[{f:.1,o:2.45,e:.1,eo:-.25},{f:.1,o:2.45,e:.1,eo:-.25}],legs:[{o:.22,f:.15*g,k:.25},{o:.22,f:-.15*g,k:.25}]});cpu.face({eyes:'wide',mouth:say('c',t,'shout'),brow:[.8,-1],sweat:true});
  FX.cap=77;load.visible=true;load.position.set(.03*g,2.28+.05*q,.3);load.rotation.set(-.06,0,.06*g);steam(t,0,2.7,-.2);
  cam(mix([-.4,1.35,6.2],[.12,1.7,4.7],ez(u)),mix([0,1.75,0],[0,1.72,0],ez(u)),45,lerp(-.06,.04,u));FX.shake=.02;FX.flash=.35*(1-seg(t,B(4),B(4)+.12));txt('stp','USO: 100%',{y:13,k:pop(t,B(4)+.08)})});
shot(B(5),ola,(u,t)=>{setOn(inside);const g=Math.sin(t*9),p=bk(seg(t,B(5)+.05,B(5)+.3)); // 7 placa aponta
  gpu.at(-.15,0,.3,.12-.1*u);gpu.shades.visible=true;gpu.shades.position.y=.09-.13*ez(seg(t,B(5)+.1,B(5)+.4));gpu.fan.spin(0);gpu.pose({y:Math.abs(g)*.04,tz:.05*g,lz:-.04,arms:[{f:.4,o:.6,e:1.1,eo:-.9},{f:1.45*p,o:.25,e:.05+.06*g,p:1}],legs:[{f:.12*g},{f:-.12*g}]});gpu.face({eyes:'open',mouth:say('p',t,'flat'),brow:[-.3,.9]});
  cam(mix([.35,1.5,5.2],[.05,1.7,3.9],ez(u)),[0,1.55,0],45,lerp(.06,-.03,u));txt('ttl','CULPA SUA!',{y:12,k:pop(t,B(5)+.12)})});
shot(ola,B(6),(u,t)=>{setOn(back);const e=ez(cl(u*1.25)),w=Math.sin(t*7);back.cable(-.95,3.35,.04,.12*w); // 8 atras do pc
  back.pM.ring.material.opacity=seg(t,ola+.45,ola+.6)*(.55+.45*Math.sin(t*20));back.pM.ring.scale.setScalar(1+.12*w);cam([lerp(5.2,-.5,e),lerp(5.0,3.3,e),lerp(3.0,7.2,e)],mix([1.5,3,0],[-.35,3.3,0],e),lerp(56,46,u),lerp(.3,-.03,e));txt('stp','ONDE TÁ O SEU?',{y:9,k:pop(t,ola+.42),z:.8})});
shot(B(6),B(7),(u,t)=>{setOn(back);const g=Math.sin(t*11);back.cable(-.95,3.35,.04,.08*g);back.pM.ring.material.opacity=.55+.45*Math.sin(t*22);back.pM.ring.scale.setScalar(1.1+.12*g); // 9
  back.step(true);dono.at(.45,1.46,1.0,-.45);dono.pose({y:.03*Math.abs(g),head:[-.12,-.35,.08*g],arms:[{f:1.9+.1*g,o:.35,e:.4,p:1},{f:2.3,o:.7,e:1.7+.2*g}],legs:[{}]});dono.face({eyes:'wide',mouth:say('d',t,'o'),brow:[1,-.7],look:[-.8,-.5],sweat:true});
  cam(mix([.2,3.3,6.6],[-.4,3.4,5.6],ez(u)),[-.32,3.3,.2],45,lerp(.05,-.05,u));FX.shake=.04*(1-u);txt('ttl','LUGAR ERRADO!',{y:8,k:pop(t,B(6)+.06),z:.88})});
shot(B(7),gen,(u,t)=>{setOn(back);const a=ez(seg(t,B(7),B(7)+.25)),b=ez(seg(t,B(7)+.18,gen-.02)),x=lerp(-.95,0,b),y=lerp(3.35,1.75,b)+.35*Math.sin(Math.PI*b),z=.04+.9*a*(1-seg(t,gen-.16,gen-.02)); // 10 troca o cabo
  back.cable(x,y,z,.3*Math.sin(b*3));back.pG.ring.material.color.set('#2dff8a');back.pG.ring.material.opacity=.5+.5*Math.sin(t*20);cam(mix([-.5,3.2,6.6],[-.1,2.8,5.4],ez(u)),mix([-.45,3.1,0],[-.1,2.45,0],ez(u)),45,lerp(-.05,.05,u));txt('ttl','AQUI!',{y:8,k:pop(t,B(7)+.05)})});
shot(gen,B(8),(u,t)=>{setOn(inside);game.draw(t,true);const a=t-gen,f=ez(seg(a,.05,.55)),g=Math.sin(t*13); // 11 placa liga
  gpu.at(0,.0,.4,.1*g);gpu.shades.visible=f<.98;gpu.shades.position.set(.7*f,.09+1.5*f-.5*f*f,.05+1.2*f);gpu.shades.rotation.set(2*f,0,-5*f);gpu.fan.spin(-a*30);gpu.pose({y:.12*Math.abs(g),arms:[{f:.3,o:2.3+.15*g,e:.7,eo:-.3},{f:.3,o:2.3-.15*g,e:.7,eo:-.3}],legs:[{o:.25,f:.15*g},{o:.25,f:-.15*g}]});gpu.face({eyes:'wide',mouth:say('p',t,'grin'),brow:[.3,.8]});
  load.visible=true;load.position.set(0,3.15,-1.6);load.scale.setScalar(1.35);load.rotation.set(.0,0,.02*g);dust(a,0,.2,1.1);puffs.forEach(p=>p.material.color.set('#ffb3f2'));
  cam(mix([.3,1.2,6.4],[-.1,1.6,5.4],ez(u)),[0,1.95,0],46,lerp(.06,-.04,u));FX.flash=.7*(1-seg(a,0,.16));FX.shake=.06*Math.max(0,1-a/.4);txt('stp g','144 FPS!',{y:11,k:pop(t,gen+.1)})});
shot(B(8),que,(u,t)=>{setOn(room);game.draw(t,true);const g=Math.sin(t*11);dono.at(-.4,0,-.3,.45);dono.pose({y:Math.abs(g)*.12,head:[-.1,.05*g,.08*g],arms:[{f:2.6+.2*g,o:.45,e:.3},{f:2.6-.2*g,o:.45,e:.3}],legs:[{f:.3*g,k:.3},{f:-.3*g,k:.3}]});dono.face({eyes:'happy',mouth:say('d',t,'grin'),brow:[1,0]}); // 12
  cam(mix([.5,1.7,4.0],[.1,1.8,4.6],ez(u)),mix([.1,1.85,-1],[.0,1.8,-.8],ez(u)),45,lerp(-.05,.03,u));txt('ttl','LISINHO!',{y:12,k:pop(t,B(8)+.08)})});
shot(que,END+1,(u,t)=>{boxScene(t-END,t);const k=ez(seg(t,que,END-.03));cam(mix([-.7,1.2,3.6],[.15,1.6,5.9],k),mix([0,1.35,0],[0,1.78,0],k),45,lerp(.1,-.03,k))}); // 13
// legendas: ate 3 palavras, cor por apresentador
const KEY=/^(placa|R|15|trabalhando|férias|quem|socorro|culpa|cabo|placa-mãe|mim|gênio|bom)/i,CAPS=[];
{let c=null;WORDS.forEach((w,i)=>{const p=WORDS[i-1];if(!c||p.line!==w.line||c.ws.length>=3||/[.,!?:]$/.test(p.w)||(c.ws.map(x=>x.w).join(' ')+w.w).length>15){c={ws:[],s:w.s,line:w.line};CAPS.push(c)}c.ws.push(w);c.e=w.e});CAPS.forEach((c,i)=>{const n=CAPS[i+1];c.e=Math.min(c.e+.35,n?n.s:END)})}
const capEl=document.getElementById('cap'),ov=document.getElementById('ov'),fl=document.getElementById('flash');
window.__TL=()=>({end:END});
window.renderAt=t=>{t=Math.min(t,END-1e-4);[dono,gpu,cpu].forEach(c=>{c.root.visible=false;c.root.scale.setScalar(1)});dono.arms.forEach(q=>q.sh.scale.y=1);[pbox,ham,juice,load,...posts,...SETS].forEach(o=>o.visible=false);puffs.forEach(p=>{p.material.opacity=0;p.material.color.set('#fff')});gpu.shades.visible=false;gpu.shades.position.set(0,.09,.05);gpu.shades.rotation.set(0,0,0);room.panel([0,.78,.36],[0,0,0]);back.step(false);back.pM.ring.material.opacity=back.pG.ring.material.opacity=0;FX={};O=[];
  const s=SH.find(s=>t>=s.a&&t<s.b);s.f(cl((t-s.a)/(Math.min(s.b,END)-s.a)),t);
  SETS.forEach(s=>s.live(t));if(FX.shake){camera.position.x+=Math.sin(t*97)*FX.shake;camera.position.y+=Math.sin(t*131)*FX.shake}
  R.render(scene,camera);
  const c=CAPS.find(c=>t>=c.s-.03&&t<c.e);if(c){const who=TL.who[c.line];capEl.className=who;capEl.style.top=(FX.cap||65)+'%';capEl.innerHTML=c.ws.map(w=>KEY.test(w.w)?`<b>${w.w}</b>`:w.w).join(' ');const k=.8+.2*bk(seg(t,c.s-.03,c.s+.1));capEl.style.opacity=1;capEl.style.transform=`translate(-50%,-50%) scale(${k})`}else capEl.style.opacity=0;
  ov.innerHTML=O.filter(o=>o.k>.02).map(o=>`<div class="${o.cls}" style="top:${o.y}%;transform:translate(-50%,-50%) rotate(${o.cls==='stp'?-5:0}deg) scale(${(o.k*(o.z||1)).toFixed(3)})">${o.s}</div>`).join('');fl.style.opacity=FX.flash||0};
await document.fonts.ready;window.renderAt(0);window.READY=true;
if(q.get('auto')!=='0'){const t0=performance.now();(function f(){window.renderAt((performance.now()-t0)/1000%END);requestAnimationFrame(f)})()}
