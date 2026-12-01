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
  await pg.evaluate(()=>{S.g=null;S.screen=null;setLang('ru')});await pg.waitForTimeout(200);
  ok('возврат на русский',await pg.evaluate(()=>{S.tab='plan';S.screen=null;render();return /Начать тренировку/i.test(document.body.innerText)}));
  console.log('\nИтого:',pass,'успешно,',fail,'ошибок; ошибок страницы:',errs.length);errs.slice(0,5).forEach(x=>console.log(' -',x));
  await b.close();process.exit(fail||errs.length?1:0);
})();
