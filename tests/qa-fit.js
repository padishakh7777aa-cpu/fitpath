/* Проверка раздела «Моя форма»: минуты кардио (интенсивные ×2), тесты, таймер интервалов, экран.
   Запуск: node tests/qa-fit.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{window.__no3d=true;window.has3D=()=>false});
  await pg.goto(BASE+'/index.html');await pg.waitForTimeout(1200);
  let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'  ✔ ':'  ✘ ')+n+(x?' '+x:''))};
  const r=await pg.evaluate(()=>{
    const o={};S.level='beginner';S.prof={sex:'m',age:28,w:82,h:180,act:1.55,goal:'mass',set:true};store.set('onb',true);S.prog='b-fb3';S.done={};
    store.set('cardio',[]);store.set('ftests',{});
    addCardio(30,'mod');addCardio(20,'hard');addCardio(15,'light');addCardio(0,'mod');
    o.eq=cardioWeekEq();o.cnt=cardioWeekCount();
    // тест: старая запись прошлой недели не идёт в неделю
    const a=cardioLog();a.push({ts:Date.now()-8*864e5,min:100,kind:'mod'});store.set('cardio',a);o.eqOld=cardioWeekEq();
    ftSave('pushup',10);ftSave('pushup',14);o.ft=ftSummary('pushup');o.ftEmpty=ftSummary('plank');
    // сумма HIIT-пресета
    const seg=FPRESETS.hiit.seg;o.hiitHard=seg.filter(s=>s.kind==='hard').reduce((s,x)=>s+x.sec,0);o.hiitTotal=seg.reduce((s,x)=>s+x.sec,0);
    S.tab='fit';S.screen=null;S.ex=null;render();o.screen=/минимум для здоровья/i.test(document.body.innerText)&&document.querySelectorAll('[data-cw]').length===3&&document.querySelectorAll('[data-t]').length>=4;
    S.tab='plan';render();o.home=!!document.querySelector('[data-go="fit"]');
    return o;
  });
  console.log('Минуты и тесты');
  ok('интенсивные минуты считаются вдвое, лёгкие и нулевые не считаются',r.eq===70,String(r.eq));
  ok('записи считаются, нулевая не добавляется',r.cnt===3,String(r.cnt));
  ok('старая запись не попадает в неделю',r.eqOld===70);
  ok('итог теста показывает изменение',/с первого раза: \+4/.test(r.ft),r.ft);ok('пустой тест',r.ftEmpty==='Пока нет записей.');
  ok('интервальный пресет: 12 минут интенсивно, 30 минут всего',r.hiitHard===720&&r.hiitTotal===1800,r.hiitHard+'/'+r.hiitTotal);
  console.log('Экран и таймер');
  ok('экран «Моя форма» собран',r.screen);ok('карточка на главном экране',r.home);
  // таймер: быстрая ходьба, ускоряем время
  await pg.evaluate(()=>{S.tab='fit';S.cw=null;store.set('cardio',[]);render()});
  await pg.click('[data-cw="walk"]');await pg.waitForTimeout(400);
  ok('таймер запущен',await pg.evaluate(()=>!!document.getElementById('cwtime')&&/\d+:\d\d/.test(document.getElementById('cwtime').textContent)));
  await pg.evaluate(()=>{S.cw.end=Date.now()-1000});await pg.waitForTimeout(700);
  ok('после завершения кардио записано (20 мин умеренно)',await pg.evaluate(()=>cardioWeekEq()===20&&!S.cw),String(await pg.evaluate(()=>cardioWeekEq())));
  console.log('\nИтого:',pass,'успешно,',fail,'ошибок; ошибок страницы:',errs.length);errs.slice(0,5).forEach(x=>console.log(' -',x));
  await b.close();process.exit(fail||errs.length?1:0);
})();
