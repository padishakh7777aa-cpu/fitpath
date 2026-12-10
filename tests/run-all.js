/* Запускает все проверки подряд: поднимает статический сервер, прогоняет браузерные тесты и аудиты, печатает сводку.
   Запуск: npm i && npx playwright install chromium && npm test */
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('no')}
  r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const list=['qa-screens','qa-workouts','qa-telegram','qa-a11y','qa-onboarding','qa-wow','qa-coach','qa-video','qa-plus','qa-lang','qa-game','qa-fit','qa-returning','volume-audit','content-audit'];
// Тесты запускаются асинхронно: синхронный запуск заблокировал бы наш же сервер
const run=(t,base)=>new Promise(res=>{
  const p=spawn('node',[path.join(__dirname,t+'.js')],{env:{...process.env,BASE:base,URL:base+'/index.html'},cwd:root});
  let out='',err='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);
  const to=setTimeout(()=>p.kill(),600000);
  p.on('close',code=>{clearTimeout(to);res({code,out,err})});
});
srv.listen(0,async()=>{
  const base='http://localhost:'+srv.address().port;const bad=[];
  for(const t of list.filter(t=>!process.env.ONLY||process.env.ONLY.split(',').includes(t))){
    const r=await run(t,base),tail=r.out.trim().split('\n').slice(-1)[0];
    console.log((r.code===0?'✔ ':'✘ ')+t.padEnd(16)+tail);if(process.env.ONLY)console.log(r.out);if(r.code!==0){bad.push(t);console.log(r.err.split('\n').slice(0,6).join('\n'))}
  }
  srv.close();console.log(bad.length?'\nУпали: '+bad.join(', '):'\nВсе проверки пройдены');process.exit(bad.length?1:0);
});
