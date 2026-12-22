const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:270,height:480}});
  await p.goto('http://localhost:8765/index.html?auto=0&w=270');
  await p.waitForFunction('window.READY===true',{timeout:120000});
  for(const t of [.2,.45,.7,1.5]){await p.evaluate(t=>window.renderAt(t),t);console.log(t,JSON.stringify(await p.evaluate(()=>window.__tip())))}
  await b.close();
})();
