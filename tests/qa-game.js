/* Проверка игровых механик: недельная серия с заморозкой, рекорды, квест, уровни, экран «Сегодня».
   Запуск: node tests/qa-game.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{window.__no3d=true;window.has3D=()=>false});
  await pg.goto(BASE+'/index.html');await pg.waitForTimeout(1200);
  let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'  ✔ ':'  ✘ ')+n+(x?' '+x:''))};
  const r=await pg.evaluate(()=>{
    const out={};const iso=d=>d.toISOString().slice(0,10);
    const day=(weeksAgo,dow)=>{const ws=weekStart(Date.now());const d=new Date(ws-weeksAgo*WEEK);d.setDate(d.getDate()+dow);d.setHours(12);return iso(d)};
    S.prog='b-fb3';store.set('prog','b-fb3');
    // 0. нет тренировок
    S.done={};out.empty=weeklyStreak().n;
    // 1. три недели подряд (по 2 тренировки)
    S.done={};[0,1,2].forEach(w=>{S.done[day(w,0)]='A';S.done[day(w,2)]='B'});out.three=weeklyStreak().n;
    // 2. один пропуск прощается
    S.done={};[0,1,3,4].forEach(w=>{S.done[day(w,0)]='A';S.done[day(w,2)]='B'});const s2=weeklyStreak();out.freeze=[s2.n,s2.frozen];
    // 3. два пропуска подряд обрывают серию
    S.done={};[0,1,4,5].forEach(w=>{S.done[day(w,0)]='A';S.done[day(w,2)]='B'});out.broken=weeklyStreak().n;
    // 4. текущая неделя ещё идёт: не ломает серию
    S.done={};[1,2].forEach(w=>{S.done[day(w,0)]='A';S.done[day(w,2)]='B'});out.inProgress=weeklyStreak().n;
    // 5. рекорд
    out.pr=findPR([{w:60,r:8}],[{w:60,r:8},{w:65,r:8}]);out.noPr=findPR([{w:60,r:8}],[{w:55,r:8}]);out.firstTime=findPR([],[{w:60,r:8}]);
    // 6. квест
    S.done={};S.log={};const q=weekQuest();out.quest=[!!q.t,q.goal>0,q.done];
    // 7. уровни
    S.log={bench:[...Array(12)].map(()=>({d:'01-01',ts:Date.now(),w:50,r:8}))};const L=muscleLevels().find(m=>m.id==='chest');out.lvl=[L.lvl,L.pct>=0&&L.pct<=100];
    // 8. экран
    S.level='beginner';S.prof={sex:'m',age:28,w:82,h:180,act:1.55,goal:'mass',set:true};store.set('onb',true);S.done={};S.tab='plan';S.screen=null;S.ex=null;S.g=null;render();out.ring=!!document.querySelector('.ringfg');out.questCard=!!document.querySelector('.quest');
    return out;
  });
  console.log('Недельная серия');
  ok('пусто → 0',r.empty===0);ok('3 недели подряд → 3',r.three===3);
  ok('один пропуск прощается и помечается',r.freeze[0]===4&&r.freeze[1]===true,JSON.stringify(r.freeze));
  ok('два пропуска подряд обрывают серию',r.broken===2,String(r.broken));
  ok('текущая неделя без тренировок не ломает серию',r.inProgress===2,String(r.inProgress));
  console.log('Рекорды и квест');
  ok('рекорд найден',r.pr&&r.pr.w===65);ok('нет рекорда при меньшем весе',r.noPr===null);ok('первая запись не считается рекордом',r.firstTime===null);
  ok('квест недели собран',r.quest[0]&&r.quest[1]&&r.quest[2]===false);
  console.log('Уровни и экран');
  ok('уровень груди растёт от подходов',r.lvl[0]>=2&&r.lvl[1]);ok('на экране есть кольцо недели',r.ring);ok('на экране есть квест',r.questCard);
  console.log('\nИтого:',pass,'успешно,',fail,'ошибок; ошибок страницы:',errs.length);errs.slice(0,5).forEach(x=>console.log(' -',x));
  await b.close();process.exit(fail||errs.length?1:0);
})();
