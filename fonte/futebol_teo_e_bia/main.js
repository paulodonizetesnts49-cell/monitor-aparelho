import * as THREE from 'three';
import {cl,lerp,seg,ez,bk,texSoft,M,mesh,box} from './util.js';
import {makePerson,makeBall,ink} from './people.js';
import {buildField,makePaper,makeStamp,makeCalendar,makePodium,makeBoots,makeChair} from './field.js';
const q=new URLSearchParams(location.search),PW=+q.get('w')||540,PH=Math.round(PW*16/9);
const stage=document.getElementById('stage');stage.style.width=PW+'px';stage.style.height=PH+'px';document.documentElement.style.setProperty('--u',PW/540);
const R=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(PW,PH,false);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(45,PW/PH,.05,700);scene.fog=new THREE.Fog(0xbfe6ff,30,190);
scene.add(new THREE.HemisphereLight(0xd6efff,0xb8d79a,1.7));
const sun=new THREE.DirectionalLight(0xfff0d0,3.1);sun.position.set(6,13,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});scene.add(sun);
const field=buildField();scene.add(field);
const add=o=>{scene.add(o.root||o);return o};
const bia=add(makePerson({fem:1,skin:'#9a6240',lid:'#8a5534',shirt:'#ffcf1f',trim:'#12924a',pants:'#12924a',shorts:1,shoe:'#ff3d6e',hair:'#2a1712',style:'puff',eye:'#5a3216'}));
const teo=add(makePerson({skin:'#e2a67c',lid:'#cf9068',shirt:'#2f6bff',trim:'#ffffff',pants:'#2a3150',long:1,shoe:'#ffffff',hair:'#4a2a18',browC:'#3a2012',style:'quiff',eye:'#3a6a4a',whistle:1}));
const suit=add(makePerson({skin:'#edc3a0',lid:'#dcae88',shirt:'#6b7280',trim:'#ffffff',pants:'#565d6b',long:1,shoe:'#1b1b22',hair:'#8d8d95',browC:'#77777f',stache:'#8d8d95',style:'hat',hat:'#4b515e',band:'#1b1b22',tie:'#c22335'}));
const ace=add(makePerson({skin:'#c98f63',lid:'#b67d54',shirt:'#ffffff',trim:'#2f6bff',pants:'#ff8a1f',shorts:1,shoe:'#3a7bff',hair:'#d9d9de',browC:'#c9c9ce',style:'hat',hat:'#e9c977',band:'#c22335',shades:1}));
const ball=add(makeBall()),paper=add(makePaper()),stamp=add(makeStamp()),cal=add(makeCalendar()),pod=add(makePodium()),boots=add(makeBoots()),chair=add(makeChair());
const card=ink(box(.3,.44,.02,M({color:'#ff1f35',roughness:.4,emissive:'#7a0010',emissiveIntensity:.5})),.012);suit.arms[1].hand.add(card);card.position.set(0,-.24,.02);
const wh=new THREE.Group();{const m=M({color:'#ffd23f',metalness:.4,roughness:.3});const a=mesh(new THREE.CylinderGeometry(.055,.055,.07,24),m);a.rotation.z=Math.PI/2;wh.add(ink(a,.008));const b=box(.05,.045,.13,m,0,.032,-.06);wh.add(ink(b,.008))}teo.head.add(wh);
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
// embaixadinha: y da bola e perna
const jug=t=>{const u=(t*1.75)%1,side=Math.floor(t*1.75)%2;return{y:.5+4*u*(1-u)*.55,side,hit:Math.max(0,1-Math.min(u,1-u)/.2)}};
function wind(k){ // armar o chute: igual no fim e no inicio (loop)
  bia.pose({y:-.03*k,tx:.12*k,ty:-.25*k,head:[-.12*k,.15*k,0],arms:[{f:.7*k,o:.9*k+.15,e:.4},{f:-.5*k,o:.9*k+.15,e:.5}],legs:[{f:.12*k,k:.1*k},{f:-1.05*k,k:1.25*k}]})}
const kickCam=u=>cam(mix([.75,.85,3.7],[.5,1.0,4.2],u),[0,1.12,0],lerp(46,45,u),-.04*(1-u));
const SH=[],shot=(a,b,f)=>SH.push({a,b,f});
const proib=W(0,/^proib/i)-.12,dec=W(2,/^decreto/i),n41=W(2,/^1941/),nat=W(4,/^contra/i)-.12,n79=W(6,/^1979/),pele=W(6,/^O$/)-.06,resp=W(7,/^responde/i)-.22;
const HIT=.24;
shot(0,proib,(u,t)=>{ // 1 chute
  bia.at(0,0,0);if(t<HIT-.1)wind(1);else{const k=ez(seg(t,HIT-.1,HIT+.1)),b=ez(seg(t,.62,1.0));const f=lerp(lerp(-1.05,1.45,k),0,b);
    if(b<1)bia.pose({y:.12*Math.sin(Math.PI*seg(t,HIT,.8)),tx:lerp(.12,-.3,k)*(1-b),ty:lerp(-.25,.3,k)*(1-b),head:[lerp(-.12,.18,k)*(1-b),0,0],arms:[{f:lerp(.7,-.6,k)*(1-b),o:1.05*(1-b)+.2,e:.4},{f:lerp(-.5,.9,k)*(1-b),o:1.05*(1-b)+.2,e:.5}],legs:[{f:-.1*k*(1-b),k:.1},{f,k:lerp(1.25,.1,k)}]});
    else{const h=Math.abs(Math.sin((t-1)*7));bia.pose({y:h*.2,head:[-.05,0,Math.sin(t*7)*.08],tail:h*.2,arms:[{f:2.75,o:.45,e:.25+h*.3}],legs:[{f:.1,k:h*.5},{f:0,k:h*.8}]})}}
  bia.face({eyes:blink(t)?'blink':t<.5?'open':'happy',mouth:say('b',t,'grin'),brow:[.5,t<HIT?.6:0]});
  ball.visible=true;if(t<HIT)ball.position.set(.1,.15,.42);else{const k=seg(t,HIT,HIT+.42);ball.position.set(lerp(.1,.95,k),.15+1.5*k,.42+3.7*k);ball.rotation.set(k*9,0,k*4);ball.visible=k<1}
  dust(t-HIT,.1,.4,.22,12);FX.shake=.03*Math.max(0,1-Math.abs(t-HIT)/.2);kickCam(ez(cl(t/2)));FX.crowd=1;if(t>.12)txt('ttl','FUTEBOL?',{y:13,k:pop(t,.12)})});
shot(proib,L[1].s-.07,(u,t)=>{ // 2 cartao vermelho
  bia.at(.5,0,-.9,-.15);suit.at(-.78,0,.35,.45);card.visible=true;const k=bk(seg(t,proib,proib+.2));
  suit.pose({tx:.05,head:[.02,.35,0],arms:[{f:.4,o:.5,e:1.6},{f:lerp(.3,2.3,k),o:.75,e:.05}],legs:[{f:.1},{f:-.1}]});suit.face({eyes:'half',mouth:'sad',brow:[-.4,1]});
  bia.pose({tx:-.12,head:[-.08,.25,0],arms:[{f:.5,o:.7,e:1.7}],legs:[{f:.05}]});bia.face({eyes:'wide',mouth:on('b',t)?say('b',t,'o'):'o',brow:[1,-.4]});
  cam(mix([.05,1.35,5.2],[-.02,1.5,4.5],ez(u)),[-.1,1.5,0],44,.04);FX.flash=.5*(1-seg(t,proib,proib+.12));txt('stp','PROIBIDO!',{y:15,k:pop(t,proib+.04)})});
const m1=(L[1].s+L[1].e)/2;
const whis=(k)=>{wh.position.set(0,-.17-k*k*.9,.4+k*.25);wh.rotation.x=k*5;wh.visible=k<1};
shot(L[1].s-.07,L[1].e+.12,(u,t)=>{ // 3 teo duvida
  const s=L[1].s,z=t>m1;teo.at(0,0,0);whis(seg(t,s-.02,s+.4));const w=Math.sin((t-s)*13);
  teo.pose({tx:-.04,tz:w*.02,head:[-.04,w*.12,.06],arms:[{f:.45,o:.65,e:1.5,eo:-.9},{f:.45,o:.65,e:1.5,eo:.9}],legs:[{o:.1}]});teo.face({eyes:'half',mouth:say('t',t,'smirk'),brow:[.5,0],uni:1,look:[.2,.2]});
  const v=ez(seg(t,m1-.1,m1+.12));cam(mix([-.3,1.3,3.4],[.1,1.6,2.2],v+u*.12),mix([0,1.25,0],[.02,1.5,0],v),43,lerp(-.03,.05,v));if(z)txt('ttl','É MITO?',{y:14,k:pop(t,m1)})});
const slam=dec+.04;
shot(L[1].e+.12,n41-.1,(u,t)=>{ // 4 carimbo gigante
  paper.position.set(0,0,0);paper.visible=true;paper.stamped(t>slam);stamp.visible=true;const k=seg(t,slam-.3,slam),up=ez(seg(t,slam+.5,slam+1.1));stamp.position.set(0,.09+(1-k*k)*7+up*3.2,-.45);stamp.rotation.set(0,.13,up*.12);
  const j=ez(seg(t,slam-.22,slam+.22));teo.at(lerp(.25,1.62,j),.08+Math.sin(Math.PI*j)*.7,lerp(.4,1.5,j),-.35);const a=t<slam+.25;
  teo.pose({lz:-.45*Math.sin(Math.PI*j),head:a?[-.5*(1-j),0,0]:[.05,-.5,0],arms:[{f:a?2.4:.7,o:.7,e:a?.4:1.8}],legs:[{f:.7*Math.sin(Math.PI*j),k:.8*Math.sin(Math.PI*j)},{f:-.3*Math.sin(Math.PI*j),k:.5*Math.sin(Math.PI*j)}]});teo.face({eyes:'wide',mouth:a?'shout':'o',brow:[1,-.6],sweat:t>slam});
  bia.at(-1.75,0,1.0,.45);bia.pose({head:[0,.15,0],arms:[{f:.5,o:.5,e:1.7,eo:-.7},{f:1.35,o:-.15,e:.3,p:1}],legs:[{}]});bia.face({eyes:blink(t)?'blink':'open',mouth:say('b',t,'smirk'),brow:[.3,.3],look:[.3,0]});
  dust(t-slam,0,-.4,1.1);FX.shake=.1*Math.max(0,1-(t-slam)/.35)*(t>slam?1:0);cam(mix([.2,2.5,8.4],[0,2.7,7.6],ez(u)),[0,1.35,0],46);if(t>slam+.03)txt('stp','VIROU DECRETO!',{y:15,k:pop(t,slam+.03),z:.78})});
shot(n41-.1,L[3].s-.06,(u,t)=>{ // 5 papel visto de cima
  paper.position.set(0,0,0);paper.visible=true;paper.stamped(true);teo.at(1.35,.07,2.35,-2.7);teo.pose({tx:.3,head:[.35,0,0],arms:[{f:1.2,o:.3,e:1.7}],legs:[{}]});teo.face({eyes:'wide',mouth:'o'});
  cam(mix([-.5,6.9,3.6],[-.2,6.1,2.9],ez(u)),[0,0,.05],45,lerp(-.06,.02,u));txt('ttl','DECRETO DE 1941',{y:13,k:pop(t,n41-.05),z:.8})});
shot(L[3].s-.06,L[4].s-.06,(u,t)=>{ // 6 por que?
  teo.at(0,0,0);teo.pose({tx:.1,head:[.02,-.08,.12],arms:[{f:.75,o:.55,e:1.25,eo:.5}],legs:[{}]});teo.face({eyes:blink(t)?'blink':'open',mouth:say('t',t,'flat'),brow:[.6,0],uni:1.2,look:[-.2,0]});
  bia.at(1.0,0,-1.1,-.3);bia.pose({head:[0,-.2,0],arms:[{f:.5,o:.5,e:1.9,eo:-.8}],legs:[{}]});bia.face({eyes:'half',mouth:'smirk',brow:[.2,.3],look:[-.7,0]});
  cam(mix([.05,1.5,2.75],[0,1.62,1.65],ez(u)),[0,1.55,0],42,lerp(0,.05,u));txt('ttl','O MOTIVO?',{y:13,k:pop(t,L[3].s)})});
const juggle=(t,x,z,r)=>{const j=jug(t),l=[{f:.04},{f:-.02}];l[j.side]={f:.95*j.hit,k:.75*j.hit};bia.at(x,0,z,r);ball.visible=true;const s=j.side?1:-1;ball.position.set(x+Math.cos(r)*s*.1+Math.sin(r)*.5,j.y,z-Math.sin(r)*s*.1+Math.cos(r)*.5);ball.rotation.set(t*5,0,t*2);return l};
const speech=t=>{suit.pose({tx:.12,head:[-.06,Math.sin(t*5)*.2,0],arms:[{f:1.0,o:.35,e:.6},{f:2.1+Math.sin(t*9)*.35,o:.35,e:.7}],legs:[{}]});suit.face({eyes:'shut',mouth:Math.sin(t*17)>0?'shout':'open',brow:[-.3,1]})};
shot(L[4].s-.06,nat,(u,t)=>{ // 7 discurso + embaixadinha
  suit.at(-.85,.0,-1.5,.12);pod.visible=true;pod.position.set(-.85,0,-.95);pod.rotation.y=.12;speech(t);
  const l=juggle(t,.5,.35,-.12);bia.pose({head:[.05,.02,0],arms:[{f:.2,o:.75,e:.5}],legs:l});bia.face({eyes:blink(t)?'blink':'open',mouth:say('b',t,'smirk'),brow:[.2,.2],look:[0,.2]});
  cam(mix([-.35,1.25,5.2],[.1,1.35,4.5],ez(u)),[-.08,1.28,0],44)});
shot(nat,L[5].s-.06,(u,t)=>{ // 8 close incredula
  suit.at(-.95,0,-1.3,.35);speech(t);const l=juggle(t,.12,.3,0);bia.pose({head:[0,-.02,.08],arms:[{f:.35,o:.75,e:1.1,eo:.4}],legs:l});bia.face({eyes:'half',mouth:say('b',t,'flat'),brow:[.4,0],uni:1.2});
  cam(mix([.25,1.3,3.5],[.1,1.42,2.95],ez(u)),[-.06,1.38,0],44,-.03);txt('stp','SUA AVÓ<br>PODIA JOGAR?',{y:15,k:pop(t,nat+.1),z:.8})});
const calAt=()=>{cal.visible=true;cal.position.set(0,0,-.7);cal.scale.setScalar(.8);cal.rotation.y=.1};
shot(L[5].s-.06,L[6].s-.05,(u,t)=>{ // 9 calendario comeca
  calAt();const k=seg(t,L[5].s+.45,L[6].s);cal.year(String(1941+Math.floor(k*k*12)),false);cal.pages(t,k>.05);teo.at(1.12,0,.1,-.3);teo.pose({head:[-.1,.5,0],arms:[{f:.6,o:.6,e:1.5,eo:.4},{f:2.1,o:.1,e:1.5}],legs:[{}]});teo.face({eyes:'open',mouth:say('t',t,'o'),brow:[.8,0],look:[-.7,-.2]});
  cam(mix([.25,1.4,7.2],[.2,1.5,6.5],ez(u)),[.2,1.45,0],44)});
shot(L[6].s-.05,pele,(u,t)=>{ // 10 1979
  calAt();const h=t>n79+.02,k=seg(t,L[6].s-.05,n79+.02);cal.year(String(h?1979:1953+Math.floor(k*25)),h);cal.pages(t*1.5,!h);
  const j=h?Math.abs(Math.sin((t-n79)*7))*.22:0;bia.at(1.12,0,.1,-.3);bia.pose({y:j,head:[0,.15,0],tail:j,arms:h?[{f:2.7,o:.45,e:.3}]:[{f:.3,o:.3,e:.6},{f:1.2,o:.95,e:.3,p:1}],legs:[{k:j*2}]});bia.face({eyes:h?'happy':'open',mouth:say('b',t,'grin'),brow:[.6,0]});
  teo.at(-1.12,0,.1,.35);teo.pose({head:[-.1,-.35,0],arms:[{f:2.2,o:.4,e:1.9}],legs:[{}]});teo.face({eyes:'wide',mouth:h?'shout':'o',brow:[1,-.5]});
  FX.shake=h?.05*Math.max(0,1-(t-n79)/.3):0;cam(mix([0,1.4,8.2],[0,1.5,7.2],ez(u)),[0,1.5,0],44);if(h)txt('ttl','SÓ EM 1979!',{y:12,k:pop(t,n79+.02)})});
shot(pele,L[7].s-.06,(u,t)=>{ // 11 craque aposentado, chuteira pendurada
  const z=-31.8;boots.visible=true;boots.position.set(.72,2.9,z+.12);boots.rotation.z=Math.sin(t*3.2)*.12;boots.scale.setScalar(1.35);chair.visible=true;chair.position.set(-.35,0,z+1.5);chair.rotation.y=.2;
  ace.at(-.35,-.3,z+1.62,.2);ace.pose({lx:-.3,tx:-.05,head:[.28,Math.sin(t*2)*.08,0],arms:[{f:-1.9,o:.75,e:2.0},{f:1.0,o:.5,e:.5}],legs:[{f:1.65,k:.35,o:.05},{f:1.75+Math.sin(t*5)*.05,k:.15}]});ace.face({mouth:'grin',brow:[.6,0]});
  cam(mix([.75,1.7,z+7.3],[.4,1.75,z+6.5],ez(u)),[.12,1.55,z+.8],44,.02);txt('ttl','JÁ APOSENTADO',{y:13,k:pop(t,W(6,/^aposentado/i)-.1),z:.85})});
shot(L[7].s-.06,resp,(u,t)=>{ // 12 dupla
  teo.at(-.48,0,.35,.12);const f=ez(seg(t,L[7].s+.1,L[7].s+.45));teo.pose({tx:.06,head:[0,.02,-.05],arms:[{f:.4,o:.5,e:1.4,eo:-.6},{f:1.45*f,o:.05,e:.35,p:1}],legs:[{}]});teo.face({eyes:blink(t)?'blink':'open',mouth:say('t',t,'smirk'),brow:[.3,.4]});
  bia.at(.55,0,-.1,-.15);bia.pose({head:[0,-.1,.06],arms:[{f:.5,o:.5,e:1.8,eo:-.8}],legs:[{}]});bia.face({eyes:blink(t+1)?'blink':'half',mouth:'smirk',brow:[.4,0],uni:1});ball.visible=true;ball.position.set(.75,.15,.35);
  cam(mix([.05,1.45,4.6],[.02,1.5,4.1],ez(u)),[.02,1.42,0],43);txt('ttl','É MITO?',{y:13,k:pop(t,W(7,/^mito/i)-.05)})});
shot(resp,END+1,(u,t)=>{ // 13 arma o mesmo chute -> loop
  const k=ez(seg(t,END-.55,END-.12));bia.at(0,0,0);wind(k);bia.face({eyes:'open',mouth:'grin',brow:[.5,.6]});ball.visible=true;ball.position.set(.1,.15,.42);
  const c=ez(seg(t,resp,END-.05));cam(mix([-.7,1.5,3.0],[.75,.85,3.7],c),mix([0,1.35,0],[0,1.12,0],c),46,lerp(.03,-.04,c));FX.crowd=1});
// legendas: ate 3 palavras, cor por apresentador
const KEY=/^(proibido|mito|decreto|1941|por|quê|natureza|quando|1979|pelé|aposentado|responde)/i,CAPS=[];
{let c=null;WORDS.forEach((w,i)=>{const p=WORDS[i-1];if(!c||p.line!==w.line||c.ws.length>=3||/[.,!?:]$/.test(p.w)||(c.ws.map(x=>x.w).join(' ')+w.w).length>15){c={ws:[],s:w.s,line:w.line};CAPS.push(c)}c.ws.push(w);c.e=w.e});CAPS.forEach((c,i)=>{const n=CAPS[i+1];c.e=Math.min(c.e+.35,n?n.s:END)})}
const capEl=document.getElementById('cap'),ov=document.getElementById('ov'),fl=document.getElementById('flash');
window.__TL=()=>({end:END});
window.renderAt=t=>{t=Math.min(t,END-1e-4);[bia,teo,suit,ace].forEach(c=>c.root.visible=false);[ball,paper,stamp,cal,pod,boots,chair,wh,card].forEach(o=>o.visible=false);puffs.forEach(p=>p.material.opacity=0);FX={};O=[];
  const s=SH.find(s=>t>=s.a&&t<s.b);s.f(cl((t-s.a)/(Math.min(s.b,END)-s.a)),t);
  field.crowd(t,FX.crowd||.45);if(FX.shake){camera.position.x+=Math.sin(t*97)*FX.shake;camera.position.y+=Math.sin(t*131)*FX.shake}
  const tgt=camera.position.z<-15?-30:0;sun.position.set(6,13,9+tgt);sun.target.position.set(0,0,tgt);sun.target.updateMatrixWorld();
  R.render(scene,camera);
  const c=CAPS.find(c=>t>=c.s-.03&&t<c.e);if(c){const who=TL.who[c.line];capEl.className=who;capEl.innerHTML=c.ws.map(w=>KEY.test(w.w)?`<b>${w.w}</b>`:w.w).join(' ');const k=.8+.2*bk(seg(t,c.s-.03,c.s+.1));capEl.style.opacity=1;capEl.style.transform=`translate(-50%,-50%) scale(${k})`}else capEl.style.opacity=0;
  ov.innerHTML=O.filter(o=>o.k>.02).map(o=>`<div class="${o.cls}" style="top:${o.y}%;transform:translate(-50%,-50%) rotate(${o.cls==='stp'?-5:0}deg) scale(${(o.k*(o.z||1)).toFixed(3)})">${o.s}</div>`).join('');fl.style.opacity=FX.flash||0};
await document.fonts.ready;window.renderAt(0);window.READY=true;
if(q.get('auto')!=='0'){const t0=performance.now();(function f(){window.renderAt((performance.now()-t0)/1000%END);requestAnimationFrame(f)})()}
