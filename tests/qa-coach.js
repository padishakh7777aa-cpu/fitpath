/* Проверка наставника: сообщения выбираются по данным, подсказки внутри тренировки точные.
   Запуск: node tests/qa-coach.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{window.__no3d=true;window.has3D=()=>false});
  await pg.goto(BASE+'/index.html');await pg.waitForTimeout(1500);
  let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'  ✔ ':'  ✘ ')+n+(x?' '+x:''))};
  const r=await pg.evaluate(()=>{
    const o={};const A={name:'Анна',goal:'fat',exp:'none',sex:'f',age:27,h:168,w:80,place:'gym',days:[1,3,5],mins:45,limits:[],cardio:'walk',sleep:'mid',job:'sit',barrier:'time'};
    const fresh=(c={})=>{S.level=null;S.cq=null;applyPlan(buildPlan({...A,...c}));S.log={};S.done={};S.bw={};store.set('pauses',[]);store.set('bw',{});S.g=null};
    const day=n=>localISO(new Date(Date.now()-n*864e5));
    // 1. пауза важнее всего
    fresh();startPause(7);o.pause=coachNote().t;endPause();
    // 2. итог тренировки сегодня
    fresh();S.done[day(0)]='Тренировка A';S.done[day(3)]='Тренировка C';
    S.log={squat:[...Array(4)].map((_,i)=>({d:'x',ts:Date.now()-i*1000,w:50,r:10,fb:'ok'})),bench:[{d:'x',ts:Date.now()-5*864e5,w:40,r:10,fb:'ok'}]};
    const n2=coachNote();o.debrief=[n2.t,/4 подхода|4 подход/.test(n2.x),/2,0 т/.test(n2.x)];
    // 3. возвращение
    fresh();S.done[day(20)]='A';o.gap=coachNote().t;
    // 4. вчера не получилось
    fresh({days:[1,2,4]});weekdayNow=()=>3;o.missed=[coachNote().t,/короткую версию/.test(coachNote().x)];
    fresh({days:[1,2,4],barrier:'none'});weekdayNow=()=>3;o.missed2=/просто сделай её сегодня/.test(coachNote().x);
    // 5. вес
    const bw=(a,b)=>{S.bw={};S.bw[day(21)]=a;S.bw[day(0)]=b;store.set('bw',S.bw)};
    fresh();weekdayNow=()=>7;bw(80,78.2);o.trendOk=/укладывается/.test(coachNote().x);
    bw(80,75.5);o.trendFast=/быстро/.test(coachNote().x);
    bw(80,79.9);o.trendFlat=/почти не меняется/.test(coachNote().x);
    // 6. серия
    fresh({barrier:'none',sleep:'good'});weekdayNow=()=>7;S.bw={};
    for(let w=0;w<5;w++){const d=new Date(weekStart(Date.now())-w*WEEK);d.setDate(d.getDate()+1);S.done[localISO(d)]='A';const d2=new Date(d);d2.setDate(d2.getDate()+2);S.done[localISO(d2)]='B'}
    o.streak=coachNote().t;
    // 7. барьеры
    fresh({barrier:'motivation',sleep:'good'});weekdayNow=()=>7;o.mot=/Маленькая цель/.test(coachNote().t);
    fresh({barrier:'know',sleep:'good'});weekdayNow=()=>7;o.know=/Не знаешь/.test(coachNote().t);
    fresh({barrier:'none',sleep:'low'});weekdayNow=()=>7;o.sleep=/сон/i.test(coachNote().t);
    fresh({barrier:'none',sleep:'good'});weekdayNow=()=>7;o.def=coachNote().t==='Совет дня';
    // карточка и обоснование
    o.card=/Наставник/.test(coachCard())&&/Основано на/.test(coachCard());
    // 8. подсказки в тренировке
    const E=(id,r)=>({id,s:3,r:r||'8–10',rir:2,rest:90,note:''});const stp={t:'work',si:0,ei:0};
    fresh();o.cueNew=/первый раз/.test(coachCue(E('bench'),'bench',stp,{i:5}));
    S.log={bench:[{d:'x',ts:Date.now()-864e5,w:60,r:8,fb:'hard'},{d:'x',ts:Date.now()-864e5,w:60,r:7,fb:'hard'}]};o.cueHard=/тяжело/.test(coachCue(E('bench'),'bench',stp,{i:5}));
    S.log={bench:[{d:'x',ts:Date.now()-864e5,w:60,r:10,fb:'ok'},{d:'x',ts:Date.now()-864e5,w:60,r:10,fb:'ok'}]};o.cueUp=/выше/.test(coachCue(E('bench'),'bench',stp,{i:5}));
    S.log={bench:[{d:'x',ts:Date.now()-864e5,w:60,r:8,fb:'ok'}]};o.cueSame=/больше повторов/.test(coachCue(E('bench'),'bench',stp,{i:5}));
    o.cueNoWarm=coachCue(E('bench'),'bench',{t:'warm',si:0},{i:1})===''&&coachCue(E('bench'),'bench',{t:'work',si:1},{i:1})==='';
    fresh({limits:['knees'],exp:'regular',days:[1,3,5]});o.cueKnee=/Колени идут по линии носков/.test(coachCue(E('legpress'),'legpress',stp,{i:5}))&&!/Колени идут/.test(coachCue(E('curl'),'curl',stp,{i:5}));
    fresh({limits:['back'],exp:'regular',days:[1,3,5]});o.cueBack=/нейтральная/.test(coachCue(E('rdl'),'rdl',stp,{i:5}));
    fresh({sleep:'low'});o.cueSleep=/мало спишь/.test(coachCue(E('squat'),'squat',stp,{i:1}));
    S.log={pushup:[{d:'x',ts:Date.now()-864e5,w:0,r:8,fb:'ok'}]};o.cueBw=/добавь хотя бы 1 повтор/.test(coachCue({...E('pushup','6–15'),bw:true},'pushup',stp,{i:5}));
    // 9. реальный экран тренировки
    fresh();S.log={squat:[{d:'x',ts:Date.now()-864e5,w:40,r:10,fb:'ok'},{d:'x',ts:Date.now()-864e5,w:40,r:10,fb:'ok'},{d:'x',ts:Date.now()-864e5,w:40,r:10,fb:'ok'}]};
    S.tab='plan';S.screen=null;render();startGuide(S.plan.prog.id,0);return o});
  await pg.waitForTimeout(150);
  await pg.click('#gstart');await pg.waitForTimeout(150);
  // пропускаем разминочные подходы
  let cue='';for(let i=0;i<8&&!cue;i++){cue=await pg.evaluate(()=>{const c=document.querySelector('.coachcue');return c?c.textContent:''});if(!cue){if(await pg.$('#gdone')){await pg.click('#gdone');await pg.waitForTimeout(120)}if(await pg.$('#gnext')){await pg.click('#gnext');await pg.waitForTimeout(120)}}}
  console.log('Сообщения наставника');
  ok('пауза важнее всего',/Отдыхай/.test(r.pause));
  ok('итог тренировки: подходы, тоннаж, сравнение',r.debrief[0]==='Итог тренировки'&&r.debrief[1]&&r.debrief[2],JSON.stringify(r.debrief));
  ok('возвращение после перерыва',r.gap==='С возвращением');
  ok('вчерашний пропуск: короткая версия, если мешало время',r.missed[0]==='Вчера не получилось'&&r.missed[1],JSON.stringify(r.missed));ok('вчерашний пропуск без «времени»',r.missed2);
  ok('вес: нормальный темп / слишком быстро / почти не меняется',r.trendOk&&r.trendFast&&r.trendFlat);
  ok('серия 4+ недель',/Месяц стабильности|Два месяца/.test(r.streak),r.streak);
  ok('ответы о барьерах и сне учитываются',r.mot&&r.know&&r.sleep);ok('без данных — совет дня',r.def);
  ok('под сообщением есть основание',r.card);
  console.log('Подсказки в тренировке');
  ok('первый раз в упражнении',r.cueNew);ok('в прошлый раз было тяжело → легче',r.cueHard);ok('все повторы закрыты → выше',r.cueUp);ok('не закрыты → больше повторов',r.cueSame);
  ok('на разминке и на 2-м подходе подсказки нет',r.cueNoWarm);ok('колени и спина: подсказка только к нужным упражнениям',r.cueKnee&&r.cueBack);
  ok('мало сна и вес тела',r.cueSleep&&r.cueBw);
  ok('на реальном экране тренировки видна подсказка про прошлый раз',/В прошлый раз/.test(cue),cue.slice(0,80));
  console.log('\nИтого:',pass,'успешно,',fail,'ошибок; ошибок страницы:',errs.length);errs.slice(0,5).forEach(x=>console.log(' -',x));
  await b.close();process.exit(fail||errs.length?1:0);
})();
