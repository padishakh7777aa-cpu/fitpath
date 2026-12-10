/* Проверка языков: русский по умолчанию не меняется, английский переводит основные экраны.
   Запуск: node tests/qa-lang.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{window.__no3d=true;window.has3D=()=>false});
  await pg.goto(BASE+'/index.html');await pg.waitForTimeout(1200);
  let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'  ✔ ':'  ✘ ')+n+(x?' '+x:''))};
  const setup=()=>{S.level='beginner';S.prof={sex:'m',age:28,w:82,h:180,act:1.55,goal:'mass',set:true};store.set('onb',true);S.prog='b-fb3';S.done={};S.log={}};
  await pg.evaluate(setup);
  console.log('Русский по умолчанию');
  const ru=await pg.evaluate(()=>{S.tab='plan';S.screen=null;S.ex=null;render();return document.body.innerText+'|'+LANG});
  ok('главный экран на русском',/Начать тренировку/i.test(ru)&&/\|ru$/.test(ru));
  console.log('Английский');
  await pg.evaluate(()=>setLang('en'));await pg.waitForTimeout(300);
  const out=await pg.evaluate(async()=>{
    const res={};const tick=()=>new Promise(r=>setTimeout(r,60));const txt=()=>document.body.innerText;
    S.tab='plan';S.screen=null;S.ex=null;render();await tick();res.home=txt();
    S.tab='more';render();await tick();res.more=txt();
    S.tab='fit';S.cw=null;render();await tick();res.fit=txt();
    S.tab='plan';S.progPick=true;render();await tick();res.lib=txt();S.progPick=false;
    S.ex='squat';render();await tick();res.ex=txt();S.ex=null;
    S.screen='summary';S.summary={name:'Тренировка A',tonnage:5200,sets:12,mins:55,sug:['Присед → +2,5 кг'],prs:[{name:'Жим лёжа',w:65,r:8}]};render();await tick();res.sum=txt();S.screen=null;S.summary=null;
    S.tab='plan';startGuide('b-fb3',0);await tick();res.guide=txt();S.g=null;S.screen=null;store.set('gsess',null);
    // доля непереведённого русского текста на коротких строках главных экранов
    const cy=s=>s.split('\n').map(x=>x.trim()).filter(x=>x.length>2&&x.length<80&&/[А-Яа-я]/.test(x));
    res.left=[...res.home.split('\n'),...res.more.split('\n'),...res.fit.split('\n'),...res.sum.split('\n')].filter(x=>x.trim().length>2&&x.trim().length<80&&/[А-Яа-я]/.test(x)).length;
    res.total=[...res.home.split('\n'),...res.more.split('\n'),...res.fit.split('\n'),...res.sum.split('\n')].filter(x=>x.trim().length>2&&x.trim().length<80).length;
    return res});
  ok('главный экран: кнопка старта',/Start workout/i.test(out.home));ok('главный экран: кольцо и квест',/Weekly quest/i.test(out.home)&&/Health minimum/i.test(out.home));
  ok('меню «Ещё»',/My fitness/i.test(out.more)&&/Challenge a friend/i.test(out.more));
  ok('«Моя форма»',/Brisk walk/i.test(out.fit)&&/Fitness tests/i.test(out.fit));
  ok('библиотека курсов',/Full body 3/i.test(out.lib)&&/Special cases/i.test(out.lib));
  ok('карточка упражнения',/Squat/i.test(out.ex));ok('итоги',/New personal record/i.test(out.sum)&&/Share/i.test(out.sum));
  ok('гид',/Let.s go/i.test(out.guide));
  const pct=Math.round((1-out.left/out.total)*100);
  ok('доля коротких строк главных экранов без русского ≥ 85%',pct>=85,pct+'% ('+out.left+' из '+out.total+')');

  console.log('Английский: знакомство и план');
  const en2=await pg.evaluate(async()=>{
    const tick=()=>new Promise(r=>setTimeout(r,80));const res={};const lines=s=>s.split('\n').map(x=>x.trim()).filter(x=>x.length>2&&x.length<90);
    const shots=[];const grab=async k=>{await tick();res[k]=document.body.innerText;shots.push(k)};
    S.level=null;S.plan=null;S.cq={i:0,a:{days:[1,3,5],limits:[]},show:true};render();await grab('welcome');
    S.cq={i:0,a:{days:[1,3,5],limits:[]},welcomed:true,show:true};render();await grab('goal');
    S.cq={i:6,a:{days:[1,3,5],limits:[]},welcomed:true,show:true,last:{id:'goal',v:'fat'}};render();await grab('days');
    S.cq={i:11,a:{days:[1,3,5],limits:[]},welcomed:true,show:true};render();await grab('rhythm');
    S.cq={i:7,a:{days:[1,3,5],limits:[]},welcomed:true,show:true};render();await grab('style');
    S.level=null;S.cq=null;applyPlan(buildPlan({name:'Anna',goal:'fat',exp:'none',sex:'f',age:25,h:165,w:65,place:'gym',days:[1,3,5],mins:45,limits:[],cardio:'walk',sleep:'mid',job:'sit',barrier:'time'}));S.cq={phase:'reveal',a:S.plan.a,show:true};render();await grab('reveal');
    S.cq=null;S.tab='plan';weekdayNow=()=>1;render();await grab('home');weekdayNow=()=>2;render();await grab('rest');
    const all=shots.flatMap(k=>lines(res[k]));res.left=all.filter(x=>/[А-Яа-я]/.test(x)).length;res.total=all.length;res.leftList=all.filter(x=>/[А-Яа-я]/.test(x)).slice(0,25);
    return res});
  ok('приветствие',/personal training plan/i.test(en2.welcome)&&/Start ·/.test(en2.welcome));
  ok('вопрос о цели',/What do you want to achieve/i.test(en2.goal)&&/Lose weight/i.test(en2.goal));
  ok('вопрос о стиле',/How do you prefer to train/i.test(en2.style)&&/Pick for me/i.test(en2.style)&&/Upper \/ lower/i.test(en2.style));ok('вопрос о днях',/Which days work for you/i.test(en2.days));ok('режим дня',/daily routine/i.test(en2.rhythm)&&/Sitting all day/i.test(en2.rhythm));
  ok('готовый план',/plan is ready/i.test(en2.reveal)&&/Why it is built this way/i.test(en2.reveal));
  ok('главный экран по плану',/Today · strength/i.test(en2.home)&&/This week/i.test(en2.home)&&/Recovery day|walk/i.test(en2.rest));
  const pct2=Math.round((1-en2.left/en2.total)*100);ok('новые экраны переведены ≥ 90%',pct2>=90,pct2+'% ('+en2.left+' из '+en2.total+') '+JSON.stringify(en2.leftList.slice(0,8)));
  await pg.evaluate(()=>{S.g=null;S.screen=null;S.cq=null;setLang('ru')});await pg.waitForTimeout(200);
  ok('возврат на русский',await pg.evaluate(()=>{S.tab='plan';S.screen=null;render();return /Сегодня/i.test(document.body.innerText)&&LANG==='ru'}));
  console.log('\nИтого:',pass,'успешно,',fail,'ошибок; ошибок страницы:',errs.length);errs.slice(0,5).forEach(x=>console.log(' -',x));
  await b.close();process.exit(fail||errs.length?1:0);
})();
