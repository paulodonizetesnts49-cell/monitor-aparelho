const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
  const W=+process.argv[2]||720, FPS=+process.argv[3]||24, out=process.argv[4]||'/tmp/frames'; let DUR=12.5;
  fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:W,height:Math.round(W*16/9)},deviceScaleFactor:1});
  p.on('pageerror',e=>console.log('[pageerror]',e.message));
  await p.goto(`http://localhost:8765/index.html?auto=0&w=${W}`);
  await p.waitForFunction('window.READY===true',{timeout:120000});
  DUR=await p.evaluate(()=>window.__TL().end);
  const N=Math.round(DUR*FPS), t0=Date.now();
  for(let i=0;i<N;i++){
    await p.evaluate(t=>window.renderAt(t),i/FPS);
    await p.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});
    if(i%40==0)console.log('frame',i,'/',N,Math.round((Date.now()-t0)/1000)+'s');
  }
  await b.close();console.log('DONE',Math.round((Date.now()-t0)/1000)+'s');
})();
