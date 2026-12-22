const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
  const times=process.argv[2].split(',').map(Number);
  const W=+process.argv[3]||540, out=process.argv[4]||'/tmp/shots';
  fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  const p=await b.newPage({viewport:{width:W,height:Math.round(W*16/9)},deviceScaleFactor:1});
  p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('[page]',m.text().slice(0,300))});
  p.on('pageerror',e=>console.log('[pageerror]',e.message));
  await p.goto(`http://localhost:8765/index.html?auto=0&w=${W}`);
  await p.waitForFunction('window.READY===true',{timeout:120000});
  for(const t of times){
    const t0=Date.now();
    await p.evaluate(t=>window.renderAt(t),t);
    await p.screenshot({path:`${out}/f_${t.toFixed(2)}.jpg`,type:'jpeg',quality:90});
    console.log('t',t,(Date.now()-t0)+'ms');
  }
  await b.close();
})();
