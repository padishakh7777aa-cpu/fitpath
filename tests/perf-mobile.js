/* Замер первой загрузки при слабой сети и процессоре (эмуляция): время до готовой кнопки «Начать», запросы и объём.
   Приблизительно: графический процессор не замедляется, а WebGL считается программно, поэтому цифры с фоном — верхняя оценка.
   Запуск: node tests/perf-mobile.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
const profiles=[['быстрая сеть',null,1],['4G (1,6 Мбит/с, 150 мс), CPU ×4',{down:1.6e6/8,up:.75e6/8,lat:150},4],['3G (0,4 Мбит/с, 400 мс), CPU ×6',{down:.4e6/8,up:.4e6/8,lat:400},6]];
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const rows=[];
  for(const [name,net,cpu] of profiles){
    const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const pg=await ctx.newPage();
    const cdp=await ctx.newCDPSession(pg);await cdp.send('Network.enable');
    if(net)await cdp.send('Network.emulateNetworkConditions',{offline:false,downloadThroughput:net.down,uploadThroughput:net.up,latency:net.lat});
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
    let bytes=0,reqs=0;cdp.on('Network.loadingFinished',e=>{bytes+=e.encodedDataLength||0;reqs++});
    await pg.route(/telegram\.org/,r=>r.abort()); // внешний скрипт Telegram в замер не входит
    const t0=Date.now();await pg.goto(BASE+'/index.html',{waitUntil:'commit'});
    await pg.waitForSelector('#cstart',{state:'visible',timeout:180000});const tStart=Date.now()-t0;
    const fcp=await pg.evaluate(()=>{const e=performance.getEntriesByName('first-contentful-paint')[0];return e?Math.round(e.startTime):null});
    const lt=await pg.evaluate(()=>new Promise(r=>{let t=0;try{new PerformanceObserver(l=>l.getEntries().forEach(e=>t+=e.duration)).observe({entryTypes:['longtask']})}catch(e){}setTimeout(()=>r(Math.round(t)),1500)}));
    rows.push({профиль:name,'FCP, мс':fcp,'до кнопки «Начать», мс':tStart,'запросов':reqs,'КБ (сжато)':Math.round(bytes/1024),'долгие задачи, мс':lt});
    await ctx.close();
  }
  console.table(rows);await b.close();
})();
