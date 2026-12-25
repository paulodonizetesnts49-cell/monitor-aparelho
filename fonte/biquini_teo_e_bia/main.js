import * as THREE from 'three';
import {cl,lerp,seg,ez,bk,texSoft,M,mesh,box} from './util.js';
import {makePerson,makeBall,ink} from './people.js';
import {buildBeach,makeBikini,makeLine,makeLasso,makePaper,makePen,makeStage,makeTape,makeCalendar,makeChair,makeBuoy} from './beach.js';
const q=new URLSearchParams(location.search),PW=+q.get('w')||540,PH=Math.round(PW*16/9);
const stage=document.getElementById('stage');stage.style.width=PW+'px';stage.style.height=PH+'px';document.documentElement.style.setProperty('--u',PW/540);
const R=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(PW,PH,false);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(45,PW/PH,.05,700);scene.fog=new THREE.Fog(0xc4ecff,45,260);
scene.add(new THREE.HemisphereLight(0xd6efff,0xf0d6a8,1.7));
const sun=new THREE.DirectionalLight(0xfff0d0,3.1);sun.position.set(6,13,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});scene.add(sun);
const beach=buildBeach();scene.add(beach);
const add=o=>{scene.add(o.root||o);return o};
const bia=add(makePerson({fem:1,bare:1,skin:'#9a6240',lid:'#8a5534',shirt:'#ffcf1f',trim:'#12924a',pants:'#1f9fd8',shorts:1,shoe:'#ff3d6e',hair:'#2a1712',style:'puff',eye:'#5a3216'}));
const teo=add(makePerson({fins:1,skin:'#e2a67c',lid:'#cf9068',shirt:'#2f6bff',trim:'#ffffff',pants:'#2a3150',long:1,shoe:'#ffb020',hair:'#4a2a18',browC:'#3a2012',style:'quiff',eye:'#3a6a4a'}));
const suit=add(makePerson({skin:'#edc3a0',lid:'#dcae88',shirt:'#6b7280',trim:'#ffffff',pants:'#565d6b',long:1,shoe:'#1b1b22',hair:'#8d8d95',browC:'#77777f',stache:'#8d8d95',style:'hat',hat:'#4b515e',band:'#1b1b22',tie:'#c22335'}));
const bik=add(makeBikini()),line=add(makeLine()),lasso=add(makeLasso()),paper=add(makePaper()),pen=add(makePen()),stg=add(makeStage()),tape=add(makeTape()),cal=add(makeCalendar()),chair=add(makeChair());
const buoy=makeBuoy();teo.hip.add(buoy);buoy.position.y=.1;
const card=ink(box(.3,.44,.02,M({color:'#ff1f35',roughness:.4,emissive:'#7a0010',emissiveIntensity:.5})),.012);suit.arms[1].hand.add(card);card.position.set(0,-.24,.02);
const PAPERS=[...Array(9)].map(()=>{const m=mesh(new THREE.PlaneGeometry(.5,.68),M({color:'#fff6dc',side:THREE.DoubleSide}));scene.add(m);return m});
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
const flap=t=>Math.sin(t*5)*.12;
// cena do laco: vale para t<0 (fim do video) e t>=0 (abertura), entao o loop e continuo
const GRAB=.42,W0=11;
const lineCam=u=>cam(mix([-.2,1.35,6.0],[.1,1.5,5.3],u),mix([.2,1.5,0],[.25,1.52,0],u),45,lerp(-.03,.02,u));
function lassoScene(t,vt){
  line.visible=bik.visible=lasso.visible=true;line.position.set(.15,0,-.5);
  suit.at(1.22,0,-1.15,-.45);const th=ez(seg(t,.12,GRAB)),pl=ez(seg(t,GRAB+.06,GRAB+.62)),w=Math.sin(t*W0);
  suit.pose({tx:lerp(-.05,.18,th)-.35*pl,ty:-.25*th,lz:.03*w,head:[-.05,-.15,0],arms:[{f:.9,o:.3,e:.9},{f:lerp(2.75+.12*w,1.5,th)-.35*pl,o:.25+.1*Math.cos(t*W0),e:lerp(.35,.05,th)+1.2*pl}],legs:[{f:.25*pl,o:.06},{f:-.3*pl,o:.06}]});
  suit.face({eyes:pl>.1?'shut':'half',mouth:pl>.1?'grin':'smirk',brow:[-.3,1]});
  const h=hand(suit,1),spin=[h[0]+.34*Math.cos(t*W0),h[1]+.62,h[2]+.34*Math.sin(t*W0)],b0=[.2,1.62,-.42],out=[h[0]-.45,h[1]+.0,h[2]+.35];
  let c=mix(spin,b0,th);c[1]+=Math.sin(Math.PI*th)*.35;if(pl>0){c=mix(b0,out,pl);c[1]+=Math.sin(Math.PI*pl)*.45}
  lasso.set(h,c,lerp(Math.PI/2+.25*w,.35,th),.25*Math.cos(t*W0)*(1-th),0,1-.35*pl);
  if(pl>0){bik.position.set(c[0],c[1]+.38,c[2]);bik.rotation.set(0,pl*7,Math.sin(t*14)*.35)}else{bik.position.set(.2,2.0,-.45);bik.rotation.set(flap(t)*1.2,0,flap(t)*.4)}bik.scale.setScalar(1.05);
  // Bia estende a roupa e leva o susto
  const s=ez(seg(t,GRAB,GRAB+.16)),run=ez(seg(t,GRAB+.25,GRAB+.8)),hop=Math.abs(Math.sin(t*9))*run;
  bia.at(-.62+.2*run,0,.15,lerp(.45,.7,run));bia.pose({y:.12*Math.sin(Math.PI*seg(t,GRAB,GRAB+.3))+.06*hop,lz:-.1*s*(1-run),tx:.18*run,tail:flap(t),head:[-.12,.15,lerp(.06*Math.sin(t*4),-.1,s)],arms:[{f:lerp(.4,2.5,s),o:lerp(.2,.7,s),e:.4},{f:lerp(2.1+.08*Math.sin(t*6),1.9,s),o:.1,e:.25}],legs:[{f:Math.sin(t*12)*.5*run,k:.4*run},{f:-Math.sin(t*12)*.5*run,k:.4*run}]});
  bia.face({eyes:s>.4?'wide':'open',mouth:say('b',vt,s>.4?'o':'smile'),brow:[.5+.5*s,-.4*s],look:[.4,-.2]});
}
const proib=W(0,/^proibiu/i)-.08,m1=(L[1].s+L[1].e)/2,n61=W(2,/^1961/)-.06,conc=W(4,/^concursos/i)-.1,sem=W(6,/^E$/)-.05,ren=W(6,/^renunciou/i)-.08,resp=W(7,/^responde/i)-.42;
shot(0,proib,(u,t)=>{lassoScene(t,t);lineCam(ez(cl(t/2)));if(t>GRAB&&t<GRAB+.3)FX.shake=.02;if(t>.1)txt('ttl','BIQUÍNI?',{y:13,k:pop(t,.1)})});
shot(proib,L[1].s-.07,(u,t)=>{ // 2 cartao vermelho com o biquini na mao
  const a=t-proib,k=bk(seg(t,proib+.02,proib+.24)),w=Math.sin(t*10);suit.at(-.42+.08*u,0,.1,.15);card.visible=true;bia.at(1.0,0,-.9+.3*u,-.4);
  suit.pose({y:Math.abs(w)*.03,tx:.06+.05*w,head:[.02,.35,.06*w],arms:[{f:.8,o:.55,e:.5},{f:lerp(.3,2.6,k)+.1*w,o:.75,e:.05}],legs:[{f:.12*w},{f:-.12*w}]});suit.face({eyes:'half',mouth:Math.sin(t*16)>0?'open':'talk',brow:[-.4,1]});
  const h=hand(suit,0);bik.visible=true;bik.position.set(h[0]-.08,h[1]+.0,h[2]+.12);bik.rotation.set(0,.3,w*.35);bik.scale.setScalar(.72);
  bia.pose({y:Math.abs(w)*.05,tx:.1,head:[-.06,-.1+.05*w,.05*w],tail:w*.1,arms:[{f:1.1,o:.35,e:.9+.3*w},{f:.9,o:.7,e:1.4-.3*w}],legs:[{f:.15*w,k:.2},{f:-.15*w,k:.2}]});bia.face({eyes:'wide',mouth:say('b',t,'shout'),brow:[.2,1]});
  cam(mix([.3,1.4,5.9],[-.1,1.55,5.1],ez(u)),[-.1,1.6,0],46,lerp(.05,-.02,u));FX.flash=.45*(1-seg(a,0,.12));txt('stp','PROIBIDO!',{y:14,k:pop(t,proib+.04)})});
shot(L[1].s-.07,L[1].e+.08,(u,t)=>{ // 3 teo de boia e pe de pato
  const s=L[1].s,v=ez(seg(t,m1-.1,m1+.12)),g=Math.sin((t-s)*11),trip=Math.sin(Math.PI*seg(t,s+.15,s+.6));buoy.visible=true;buoy.rotation.set(0,(t-s)*1.6,g*.1);teo.at(lerp(-.55,0,ez(seg(t,s-.07,s+.6))),0,lerp(-1.1,0,ez(seg(t,s-.07,s+.6))),.15*(1-v));
  teo.pose({y:Math.abs(g)*.06*(1-v),lz:g*.1*(1-v)+.22*trip,tx:.1*trip,head:[-.04,g*.08,.08*g],arms:[{f:.6+1.4*trip,o:.9,e:.9,eo:-.3},{f:.6+1.2*trip+.25*v*g,o:.9,e:.9+.3*v,eo:.3}],legs:[{f:.55*g*(1-v),k:.3},{f:-.55*g*(1-v),k:.3}]});teo.face({eyes:trip>.4?'wide':'half',mouth:say('t',t,'smirk'),brow:[.5,0],uni:1});
  cam(mix([.35,1.25,4.6],[.05,1.55,2.5],v+.12*u),mix([0,1.25,0],[.02,1.48,0],v),43,lerp(-.04,.05,v));if(t>m1)txt('ttl','É MITO?',{y:13,k:pop(t,m1)})});
const penAt=(k,lift=0)=>{const[x,z]=paper.toWorld(...paper.sig(k));pen.visible=true;pen.position.set(x,.08+lift,z);pen.rotation.set(-.3,0,.5+Math.sin(k*31)*.06);return x};
shot(L[1].e+.08,n61,(u,t)=>{ // 4 caneta gigante assina, teo foge
  const a=L[1].e+.08,k=cl(u*.86);paper.visible=true;paper.draw(k,0);const x=penAt(k),r=Math.sin(t*19);const tx=x+.8+.1*Math.sin(t*3);
  teo.at(Math.min(tx,1.3),.08+Math.abs(r)*.1,1.85,1.25);buoy.visible=true;buoy.rotation.set(0,t*3,r*.12);teo.pose({tx:.28,lz:.05*r,head:[-.15,-1.15,0],arms:[{f:2.7+.3*r,o:.85,e:.2},{f:2.7-.3*r,o:.85,e:.2}],legs:[{f:.9*r,k:.7*Math.max(0,-r)},{f:-.9*r,k:.7*Math.max(0,r)}]});teo.face({eyes:'wide',mouth:'shout',brow:[1,-.6],sweat:true});
  cam(mix([-.75,3.5,7.6],[.75,3.1,6.7],ez(u)),mix([-.25,1.05,.6],[.62,1.05,.8],ez(u)),45,lerp(-.03,.03,u));FX.shake=.012;if(t>W(2,/^decreto/i)-.05)txt('ttl','UM DECRETO!',{y:13,k:pop(t,W(2,/^decreto/i)-.05)})});
shot(n61,L[3].s-.07,(u,t)=>{ // 5 carimbo do ano; caneta e camera em movimento o tempo todo
  const D=L[3].s-.07-n61,hit=n61+.16,st=t>hit?1:0;paper.visible=true;paper.draw(1,st);penAt(.98,ez(seg(t,n61,n61+.35))*3.2);
  const j=((t-n61)*2.1)%1,r=Math.sin(t*15);teo.at(lerp(1.0,-.95,u),.08+Math.sin(Math.PI*j)*.3,-2.35,-.5);buoy.visible=true;buoy.rotation.set(0,t*4,.1*r);teo.pose({tx:.2,head:[.25,.3,0],arms:[{f:2.2,o:.8+.2*r,e:.3},{f:2.2,o:.8-.2*r,e:.3}],legs:[{f:.8*r,k:.5},{f:-.8*r,k:.5}]});teo.face({eyes:'wide',mouth:'o',brow:[1,-.5]});
  const e=ez(u),an=lerp(-.5,.55,e);cam([Math.sin(an)*4.4,lerp(5.9,4.7,e),lerp(5.0,4.4,e)],[0,.25,.15],45,lerp(-.09,.08,e));FX.shake=t>hit?.09*Math.max(0,1-(t-hit)/.3):0;dust(t-hit,0,-.1,.8);});
shot(L[3].s-.07,L[4].s-.07,(u,t)=>{ // 6 proibiu na praia?
  const g=Math.sin(t*9),e=ez(seg(t,L[3].s-.07,L[3].s+.35));buoy.visible=true;buoy.position.y=lerp(.15,.5,e);buoy.rotation.set(0,t*2,.1*g);teo.at(-.05,0,.1,-.05);
  teo.pose({y:-.1*(1-e),tz:.06*g,head:[-.02,.18*g,.1],arms:[{f:1.0+.1*g,o:.35,e:1.2},{f:1.0-.1*g,o:.35,e:1.2}],legs:[{o:.1}]});teo.face({eyes:'wide',mouth:say('t',t,'o'),brow:[.9,-.4],look:[.8*g,.1]});
  bia.at(1.0,0,-1.3+.3*u,-.35);bia.pose({head:[0,-.2,.08*g],tail:.08*g,arms:[{f:.5,o:.5,e:1.8,eo:-.8}],legs:[{}]});bia.face({eyes:'half',mouth:'smirk',brow:[.3,.2],look:[-.7,0]});
  cam(mix([-.35,1.45,3.6],[.12,1.55,2.6],ez(u)),[.05,1.48,0],43,lerp(-.05,.04,u));txt('ttl','NA PRAIA?',{y:13,k:pop(t,W(3,/^praia/i)-.08)})});
shot(L[4].s-.07,L[5].s-.07,(u,t)=>{ // 7 passarela, fiscal com fita metrica
  stg.visible=true;stg.position.set(0,0,-.6);stg.blink(t);stg.sign(true);const g=Math.sin(t*8),z=lerp(-1.2,.75,ez(cl(u*1.1)));bia.at(-.12,.32,z,.08*g);bia.sash.visible=bia.crown.visible=true;
  bia.pose({y:Math.abs(g)*.03,tz:.07*g,lz:-.03*g,head:[-.04,.05*g,-.05*g],tail:.1*g,arms:[{f:.3,o:.55,e:1.1,eo:-.9},{f:2.5,o:.4,e:.5+.4*Math.sin(t*14)}],legs:[{f:.42*g,k:.25*Math.max(0,-g)},{f:-.42*g,k:.25*Math.max(0,g)}]});bia.face({eyes:blink(t)?'blink':'open',mouth:say('b',t,'grin'),brow:[.5,.2]});
  suit.at(1.02,0,z-.1,-1.05);const r=Math.sin(t*13);suit.pose({tx:.35,y:Math.abs(r)*.03,head:[-.2,-.1,.06*r],arms:[{f:1.5,o:.1,e:.3},{f:2.3+.25*r,o:.2,e:.4}],legs:[{f:.4*r},{f:-.4*r}]});suit.face({eyes:'wide',mouth:'sad',brow:[-.2,1]});tape.visible=true;tape.set(hand(suit,0),hand(suit,1));
  cam(mix([-.5,1.7,6.7],[.3,1.75,6.0],ez(u)),mix([.12,1.85,-.5],[.15,1.75,.2],ez(u)),45,lerp(-.03,.03,u));if(t>conc)txt('ttl','NOS CONCURSOS!',{y:11,k:pop(t,conc+.1),z:.82})});
shot(L[5].s-.07,L[6].s-.07,(u,t)=>{ // 8 teo coroado
  stg.visible=true;stg.position.set(0,0,-1.1);stg.blink(t);stg.sign(false);const g=Math.sin(t*10),e=bk(seg(t,L[5].s-.07,L[5].s+.2));buoy.visible=true;buoy.rotation.set(0,t*3,.1*g);teo.at(lerp(-.7,0,e),.32,0,.1*g);teo.sash.visible=teo.crown.visible=true;
  teo.pose({y:Math.abs(g)*.05,tz:.09*g,head:[0,.1*g,-.1],arms:[{f:.6,o:.9,e:1.3,eo:.5},{f:.6,o:.9,e:1.3,eo:.5}],legs:[{f:.2*g},{f:-.2*g}]});teo.face({eyes:'wide',mouth:say('t',t,'o'),brow:[1,-.3],uni:.6});
  cam(mix([.35,1.8,4.6],[-.05,1.9,3.8],ez(u)),[0,1.98,0],43,lerp(.05,-.04,u));txt('stp','ABSURDO<br>OU CERTO?',{y:12,k:pop(t,L[5].s),z:.85})});
shot(L[6].s-.07,sem,(u,t)=>{ // 9 nem maio
  const g=Math.sin(t*11);bia.at(-.35,0,.25,.1);bia.pose({y:Math.abs(g)*.04,head:[0,.22*g,0],tail:.1*g,arms:[{f:.9,o:.4,e:1.2+.3*g},{f:.9,o:.4,e:1.2-.3*g}],legs:[{}]});bia.face({eyes:'half',mouth:say('b',t,'flat'),brow:[.2,.5]});
  suit.at(.75,0,-.55,-.25);suit.pose({head:[0,-.25*g,0],arms:[{f:.5,o:.4,e:1.6},{f:1.9,o:.1,e:1.0+.35*g,eo:.35*g}],legs:[{}]});suit.face({eyes:'shut',mouth:'sad',brow:[-.3,1]});
  cam(mix([-.2,1.45,5.2],[.1,1.55,4.4],ez(u)),[.18,1.55,0],43,lerp(-.04,.03,u));txt('ttl','NEM MAIÔ!',{y:13,k:pop(t,W(6,/^mai/i)-.08)})});
shot(sem,ren,(u,t)=>{ // 10 calendario 11 -> 25
  cal.visible=true;cal.position.set(0,.42,-.7);cal.scale.setScalar(.78);const d=11+Math.round(14*cl(u*1.12));cal.day(String(d),d===25);cal.pages(u*1.05,true);const g=Math.sin(t*12);
  bia.at(1.12,0,.1,-.3);bia.pose({y:Math.abs(g)*.05,head:[-.1,.3,.05*g],tail:.1*g,arms:[{f:1.6,o:.7,e:.2+.2*g,p:1},{f:.4,o:.4,e:1.2}],legs:[{f:.15*g},{f:-.15*g}]});bia.face({eyes:'open',mouth:say('b',t,'smile'),brow:[.6,.1],look:[-.5,0]});
  teo.at(-1.12,0,.1,.35);buoy.visible=true;buoy.rotation.set(0,t*3,.1*g);teo.pose({y:Math.abs(g)*.04,head:[-.2,-.3+.1*g,0],arms:[{f:2.2,o:.4+.1*g,e:1.9}],legs:[{f:-.2*g},{f:.2*g}]});teo.face({eyes:'wide',mouth:'o',brow:[1,-.4],look:[.4,-.4]});
  cam(mix([-.45,1.4,7.4],[.3,1.55,6.3],ez(u)),[0,1.6,0],46,lerp(-.03,.03,u));txt('ttl','14 DIAS DEPOIS',{y:11,k:pop(t,sem+.12),z:.85})});
shot(ren,L[7].s-.07,(u,t)=>{ // 11 cadeira vazia sai girando
  const a=t-ren,k=ez(seg(a,.0,1.25));chair.visible=true;chair.position.set(lerp(.5,.62,k),.02+Math.abs(Math.sin(a*7))*.32*(1-.3*k),lerp(.7,-3.6,k));chair.rotation.set(0,a*7.5,Math.sin(a*9)*.16);dust(a,.1,.7,.6);dust(a-.45,.3,-.9,.6);
  PAPERS.forEach((p,i)=>{const v=cl(a*1.1-i*.03);p.visible=true;p.scale.setScalar(.6);p.position.set(.5+Math.cos(i*2.4)*v*1.7,1.0+v*2.6-v*v*1.0+(i%3)*.25*v,-1.3-(i%4)*.4*v);p.rotation.set(a*5+i,a*4+i*2,i)});
  const g=Math.sin(t*13),w=ez(seg(a,.1,.4));teo.at(-.8,0,.0,.6);buoy.visible=true;buoy.rotation.set(0,t*4,.12*g);teo.pose({y:.12*Math.sin(Math.PI*seg(a,.05,.35)),lz:.12*w,head:[-.1,-.1,.1],arms:[{f:2.4*w,o:.8,e:.4+.2*g},{f:2.4*w,o:.8,e:.4-.2*g}],legs:[{f:.2*g},{f:-.2*g}]});teo.face({eyes:'wide',mouth:'shout',brow:[1,-.5]});
  cam(mix([.2,1.4,6.3],[-.05,1.7,5.2],ez(u)),mix([-.05,1.4,0],[0,1.5,-.6],ez(u)),45,lerp(.06,-.03,u));FX.shake=.05*Math.max(0,1-a/.3);txt('stp','RENUNCIOU!',{y:14,k:pop(t,ren+.06)})});
shot(L[7].s-.07,resp,(u,t)=>{ // 12 dupla anda ate a camera
  const g=Math.sin(t*10),z=lerp(-1.1,.45,ez(cl(u*1.05)));buoy.visible=true;buoy.rotation.set(0,t*2,.1*g);teo.at(-.5,0,z,.1);teo.pose({y:Math.abs(g)*.05,lz:.05*g,head:[0,.05*g,-.05],arms:[{f:.4,o:.8,e:1.0,eo:-.2},{f:1.1+.2*g,o:.45,e:.6}],legs:[{f:.5*g,k:.3},{f:-.5*g,k:.3}]});teo.face({eyes:blink(t)?'blink':'open',mouth:say('t',t,'smirk'),brow:[.4,.3]});
  bia.at(.55,0,z-.15,-.12);bia.pose({y:Math.abs(g)*.04,lz:-.04*g,head:[0,-.12,.05*g],tail:.1*g,arms:[{f:.5*g,o:.2,e:.4},{f:-.5*g,o:.2,e:.4}],legs:[{f:-.45*g,k:.25},{f:.45*g,k:.25}]});bia.face({eyes:'half',mouth:'smirk',brow:[.4,0],uni:1,look:[-.4,0]});
  cam(mix([.4,1.4,5.0],[-.05,1.5,4.5],ez(u)),[.02,1.42,0],43,lerp(.03,-.02,u));txt('ttl','É MITO?',{y:13,k:pop(t,W(7,/^mito/i)-.05)})});
shot(resp,END+1,(u,t)=>{lassoScene(t-END,t); // 13 laco ja girando: emenda na abertura
  const k=ez(seg(t,resp,END-.02)),a=[1.5,2.05,2.6],b=[-.2,1.35,6.0];cam(mix(a,b,k),mix([1.0,1.9,-1.2],[.2,1.5,0],k),lerp(50,45,k),lerp(.12,-.03,k))});
// legendas: ate 3 palavras, cor por apresentador
const KEY=/^(proibiu|biquíni|mito|decreto|1961|praia|concursos|beleza|maiô|renunciou|responde)/i,CAPS=[];
{let c=null;WORDS.forEach((w,i)=>{const p=WORDS[i-1];if(!c||p.line!==w.line||c.ws.length>=3||/[.,!?:]$/.test(p.w)||(c.ws.map(x=>x.w).join(' ')+w.w).length>15){c={ws:[],s:w.s,line:w.line};CAPS.push(c)}c.ws.push(w);c.e=w.e});CAPS.forEach((c,i)=>{const n=CAPS[i+1];c.e=Math.min(c.e+.35,n?n.s:END)})}
const capEl=document.getElementById('cap'),ov=document.getElementById('ov'),fl=document.getElementById('flash');
window.__TL=()=>({end:END});
window.renderAt=t=>{t=Math.min(t,END-1e-4);[bia,teo,suit].forEach(c=>c.root.visible=false);[bik,line,lasso,paper,pen,stg,tape,cal,chair,buoy,card,...PAPERS].forEach(o=>o.visible=false);puffs.forEach(p=>p.material.opacity=0);[bia,teo].forEach(c=>{c.sash.visible=c.crown.visible=false});chair.rotation.set(0,0,0);buoy.position.y=.1;FX={};O=[];
  const s=SH.find(s=>t>=s.a&&t<s.b);s.f(cl((t-s.a)/(Math.min(s.b,END)-s.a)),t);
  beach.live(t,FX.crowd||.5);if(FX.shake){camera.position.x+=Math.sin(t*97)*FX.shake;camera.position.y+=Math.sin(t*131)*FX.shake}
  R.render(scene,camera);
  const c=CAPS.find(c=>t>=c.s-.03&&t<c.e);if(c){const who=TL.who[c.line];capEl.className=who;capEl.innerHTML=c.ws.map(w=>KEY.test(w.w)?`<b>${w.w}</b>`:w.w).join(' ');const k=.8+.2*bk(seg(t,c.s-.03,c.s+.1));capEl.style.opacity=1;capEl.style.transform=`translate(-50%,-50%) scale(${k})`}else capEl.style.opacity=0;
  ov.innerHTML=O.filter(o=>o.k>.02).map(o=>`<div class="${o.cls}" style="top:${o.y}%;transform:translate(-50%,-50%) rotate(${o.cls==='stp'?-5:0}deg) scale(${(o.k*(o.z||1)).toFixed(3)})">${o.s}</div>`).join('');fl.style.opacity=FX.flash||0};
await document.fonts.ready;window.renderAt(0);window.READY=true;
if(q.get('auto')!=='0'){const t0=performance.now();(function f(){window.renderAt((performance.now()-t0)/1000%END);requestAnimationFrame(f)})()}
