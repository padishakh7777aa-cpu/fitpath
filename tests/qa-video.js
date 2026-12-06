/* Проверка видео техники: данные, приватность (до нажатия никаких запросов к YouTube), плеер, запасной вариант.
   Запуск: node tests/qa-video.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
  const yt=[];await pg.route(/(youtube|youtube-nocookie|ytimg|googlevideo|google)\./,r=>{yt.push(r.request().url());r.fulfill({status:200,contentType:'text/html',body:'<html><body>stub</body></html>'})});
  await pg.addInitScript(()=>{window.__no3d=true;window.has3D=()=>false});
  await pg.goto(BASE+'/index.html');await pg.waitForTimeout(1500);
  let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'  ✔ ':'  ✘ ')+n+(x?' '+x:''))};
  console.log('Данные');
  const d=await pg.evaluate(()=>{const ids=Object.values(EXV).map(v=>v.id);return {n:ids.length,fmt:Object.values(EXV).every(v=>/^[\w-]{11}$/.test(v.id)),dup:new Set(ids).size!==ids.length,unknown:Object.keys(EXV).filter(k=>!EX[k]),missing:Object.keys(EX).filter(k=>!EXV[k]),meta:Object.values(EXV).every(v=>v.title&&v.author&&v.reviewed===false)}});
  ok('у всех упражнений есть видео',d.missing.length===0&&d.n===Object.keys(await pg.evaluate(()=>EX)).length,'нет: '+d.missing.join(','));
  ok('идентификаторы корректны и не повторяются',d.fmt&&!d.dup);ok('нет роликов для несуществующих упражнений',d.unknown.length===0);
  ok('у каждого есть название и автор, пометка «не проверено тренером»',d.meta);
  console.log('Экран упражнения');
  await pg.evaluate(()=>{S.level='beginner';S.prof={sex:'m',age:28,w:82,h:180,act:1.55,goal:'mass',set:true};store.set('onb',true);S.cq=null;S.plan=null;S.tab='plan';S.ex='squat';render()});await pg.waitForTimeout(500);
  ok('виден блок «Смотреть технику» и пометка стороннего автора',await pg.evaluate(()=>!!document.querySelector('.vid .vplay')&&/стороннего автора/i.test(document.querySelector('.vid').innerText)&&/YouTube/.test(document.querySelector('.vid').innerText)));
  ok('до нажатия нет ни одного запроса к YouTube или Google',yt.length===0,yt.slice(0,2).join(' '));
  ok('ссылка «Открыть на YouTube» ведёт на ролик',await pg.evaluate(()=>{const a=document.querySelector('.vlink');return a&&a.href===ytWatch(EXV.squat.id)&&a.rel.includes('noopener')}));
  await pg.click('.vplay');await pg.waitForTimeout(500);
  const fr=await pg.evaluate(()=>{const f=document.querySelector('.vframe iframe');return f?{src:f.src,rp:f.getAttribute('referrerpolicy'),title:f.title,allow:f.getAttribute('allow')}:null});
  ok('после нажатия появляется плеер youtube-nocookie с нужным роликом',fr&&fr.src.startsWith('https://www.youtube-nocookie.com/embed/'+'we7ea0tkuR8')&&/rel=0/.test(fr.src),fr&&fr.src);
  ok('у плеера есть заголовок и политика реферера',fr&&fr.title.length>3&&fr.rp==='strict-origin-when-cross-origin');
  ok('запрос ушёл только на youtube-nocookie',yt.length>0&&yt.every(u=>/youtube-nocookie\.com/.test(u)),yt.slice(0,3).join(' '));
  console.log('Если ролика нет');
  const none=await pg.evaluate(()=>{const keep=EXV.squat;delete EXV.squat;S.ex='squat';render();const r=!document.querySelector('.vid');EXV.squat=keep;return r});
  ok('без ролика блок не показывается, страница работает',none);
  console.log('Тренировка с гидом');
  await pg.evaluate(()=>{S.ex=null;S.log={};S.done={};store.set('safety',true);startGuide('b-fb3',0)});await pg.waitForTimeout(200);
  await pg.click('#gstart');await pg.waitForTimeout(150);
  let found=false;for(let i=0;i<8&&!found;i++){found=await pg.evaluate(()=>!!document.querySelector('#gbody .vid'));if(!found){if(await pg.$('#gdone')){await pg.click('#gdone');await pg.waitForTimeout(100)}if(await pg.$('#gnext')){await pg.click('#gnext');await pg.waitForTimeout(100)}}}
  ok('на рабочем подходе есть компактный блок видео',found&&await pg.evaluate(()=>!!document.querySelector('#gbody .vid.compact')));
  ok('на разминке видео нет',await (async()=>{await pg.evaluate(()=>{S.screen=null;S.g=null;startGuide('b-fb3',0)});await pg.waitForTimeout(150);await pg.click('#gstart');await pg.waitForTimeout(150);const warm=await pg.evaluate(()=>/Разминка/.test(document.querySelector('#gbody').innerText));const v=await pg.evaluate(()=>!!document.querySelector('#gbody .vid'));return !warm||!v})());
  ok('нет ошибок страницы',errs.length===0,errs.slice(0,2).join('|'));
  console.log('\nИтого:',pass,'успешно,',fail,'ошибок');
  await b.close();process.exit(fail?1:0);
})();
