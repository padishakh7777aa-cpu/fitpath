/* Проверка адаптации плана, разбора недели, меню, вызова, импорта и особых программ.
   Запуск: node tests/qa-plus.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{window.__no3d=true;window.has3D=()=>false});
  await pg.goto(BASE+'/index.html');await pg.waitForTimeout(1200);
  let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'  ✔ ':'  ✘ ')+n+(x?' '+x:''))};
  const r=await pg.evaluate(()=>{
    const o={};const iso=d=>d.toISOString().slice(0,10);
    const day=(w,dow)=>{const d=new Date(weekStart(Date.now())-w*WEEK);d.setDate(d.getDate()+dow);d.setHours(12);return iso(d)};
    S.level='beginner';S.prof={sex:'m',age:28,w:82,h:180,act:1.55,goal:'mass',set:true};store.set('onb',true);S.prog='b-fb3';store.set('prog','b-fb3');
    store.set('pauses',[]);store.set('cardio',[]);store.set('quests',[]);S.log={};S.done={};
    // --- пауза не ломает серию и не тратит прощение
    [0,1,4,5].forEach(w=>{S.done[day(w,0)]='A';S.done[day(w,2)]='B'});
    const pauseStart=new Date(weekStart(Date.now())-3*WEEK).getTime(),pauseEnd=new Date(weekStart(Date.now())-2*WEEK+2*864e5).getTime();
    store.set('pauses',[{from:pauseStart,until:pauseEnd}]);
    o.pauseStreak=weeklyStreak().n; // 0,1 | пауза 3,2 | 4,5 => 4
    store.set('pauses',[]);o.noPauseStreak=weeklyStreak().n; // два пропуска подряд => 2
    // --- возвращение
    S.done={};S.done[iso(new Date(Date.now()-20*864e5))]='A';o.rf20=returnFactor();
    S.done={};S.done[iso(new Date(Date.now()-40*864e5))]='A';o.rf40=returnFactor();
    S.done={};S.done[iso(new Date(Date.now()-3*864e5))]='A';o.rf3=returnFactor();
    S.done={};S.done[iso(new Date(Date.now()-40*864e5))]='A';startPause(7);o.rfPause=returnFactor();endPause();o.pauseEnded=!activePause();
    // --- вес предложения с возвратом
    S.done={};S.done[iso(new Date(Date.now()-40*864e5))]='A';
    S.log={bench:[{d:'01-01',ts:Date.now()-40*864e5,w:100,r:10,fb:'ok'}]};
    const e={id:'bench',s:3,r:'8–10'};o.sugReturn=suggestWeight(e,'bench');S.done={};o.sugNormal=suggestWeight(e,'bench');
    // --- bodyweight флаг и чужой журнал
    S.log={squat:[{d:'01-01',ts:Date.now(),w:0,r:15},{d:'01-01',ts:Date.now(),w:0,r:15}]};
    o.bwZero=suggestWeight({id:'squat',s:3,r:'12–20',bw:true},'squat');o.bwIgnoredZero=suggestWeight({id:'squat',s:3,r:'6–8'},'squat');
    // --- усталость
    const t=Date.now();const mk=(dt,hard)=>[...Array(5)].map((_,i)=>({d:'x',ts:t-dt,w:50,r:8,fb:i<hard?'hard':'ok'}));
    S.log={bench:[...mk(3*864e5,3),...mk(1*864e5,3)]};o.lighter=needLighter();
    S.log={bench:[...mk(3*864e5,0),...mk(1*864e5,1)]};o.notLighter=needLighter();
    S.log={bench:[...mk(3*864e5,3),...mk(1*864e5,3)]};
    const g={pid:'b-fb3',di:0,w:{},base:{0:50,1:50,2:50,3:20,4:0},light:true};const steps=buildSteps(g);
    o.lightSets=[0,1,2,3,4].map(ei=>steps.filter(s=>s.t==='work'&&s.ei===ei).length);
    g.light=false;o.normalSets=[0,1,2,3,4].map(ei=>buildSteps(g).filter(s=>s.t==='work'&&s.ei===ei).length);
    // --- залипание упражнения
    const sess=(i,w)=>({d:'d'+i,ts:t-(10-i)*864e5,w,r:8,fb:'ok'});
    S.log={bench:[sess(1,60),sess(2,65),sess(3,70),sess(4,70),sess(5,70),sess(6,70)],squat:[sess(1,60),sess(2,65),sess(3,70),sess(4,72.5),sess(5,75),sess(6,80)]};
    o.stalled=stalledExercises();
    o.review=weekReview().items.length>=3&&typeof weekReview().rec==='string';
    // --- меню
    const R=calcNutrition(S.prof);const wm=weekMenu(R,false);
    const macro=day=>{let p=0,k=0;const all=[...MENU_FOODS.meat,...MENU_FOODS.veg,...MENU_FOODS.breakfast,...MENU_FOODS.carb,...MENU_FOODS.fat];
      day.forEach(m=>m.items.forEach(([n,gr])=>{const f=all.find(x=>x[0]===n);p+=f[1]*gr/100;k+=(f[1]*4+f[2]*4+f[3]*9)*gr/100}));return {p,k}};
    o.menuDays=wm.length;o.menuMacro=wm.map(macro).map(x=>[Math.round(x.p/R.prot*100),Math.round(x.k/R.kcal*100)]);
    const vm=weekMenu(R,true);o.vegNoMeat=!JSON.stringify(vm).match(/куриная|индейка|говядина|треска/);
    const sl=shoppingList(wm);o.shop=sl.length>=8&&sl.every(([n,g])=>n&&/ (г|кг)$/.test(g));
    // --- вызов
    S.log={bench:[{d:'x',ts:Date.now(),w:60,r:8}]};S.done={};S.done[iso(new Date())]='A';
    const c=myWeekChallenge();const enc=b64e(c);o.challengeRound=JSON.stringify(b64d(enc))===JSON.stringify(c);o.badChallenge=b64d('!!!')===null;
    // --- импорт
    S.log={};S.done={};store.set('cardio',[]);
    const backup=JSON.stringify({app:'lightweight',version:'x',data:{fp_log:{bench:[{d:'01-01',ts:111,w:80,r:5}]},fp_done:{'2026-01-01':'A'},fp_cardio:[{ts:222,min:30,kind:'mod'}],fp_evil:{x:1},'__proto__':{polluted:1},fp_log2:1}});
    const i1=importText(backup);o.imp1=[i1.ok,S.log.bench&&S.log.bench.length,S.done['2026-01-01'],cardioLog().length];
    const i1b=importText(backup);o.impDup=[S.log.bench.length,cardioLog().length]; // не дублируется
    o.protoClean=({}).polluted===undefined;
    const i2=importText('date,minutes,intensity\n2026-05-01,45,mod\n2026-05-02,20,hard\nbad,line,x\n2026-05-03,-5,mod');o.impCsv=[i2.ok,cardioLog().length];
    o.impBad=[importText('привет').ok,importText('{"app":"other"}').ok,importText('').ok];
    o.csv=logCsv().split('\n')[0]==='date,exercise,weight_kg,reps,feedback'&&cardioCsv().split('\n')[0]==='date,minutes,intensity';
    // --- безопасность: опасные ключи в импорте и имена
    S.log={};importText(JSON.stringify({app:'forma',data:{fp_log:{'"><img src=x onerror=alert(1)>':[{d:'x',ts:5,w:10,r:5}],bench:[{d:'x',ts:6,w:20,r:5}]}}}));
    o.evilKey=Object.keys(S.log).every(k=>/^[a-z0-9_]+$/i.test(k))&&!!S.log.bench;
    o.names=[cleanName('<img src=x onerror=alert(1)>'),cleanName('Анна-Мария'),cleanName("O'Brien")].map(x=>!/[<>"'=]/.test(x));
    o.exNameSafe=!/[<>"]/.test(exName('"><script>'));
    // --- особые программы
    o.special=PROGS.filter(p=>p.special).map(p=>p.id);o.recNoSpecial=recommend('mass',3,'beginner').every(p=>!p.special);
    // --- экраны
    S.level='beginner';S.tab='plan';S.screen=null;S.progPick=false;render();o.home=!!document.querySelector('#pz')&&/квест/i.test(document.body.innerText);
    S.progPick=true;render();o.lib=/особые случаи/i.test(document.body.innerText)&&/женщинам/i.test(document.body.innerText);S.progPick=false;
    S.tab='food';render();o.food=!!document.querySelector('#shop')&&!!document.querySelector('#vegc');
    S.tab='about';render();o.about=!!document.querySelector('#impgo')&&!!document.querySelector('#langseg');
    S.tab='prog';render();o.prog=/разбор недели/i.test(document.body.innerText);
    return o;
  });
  console.log('Пауза и возвращение');
  ok('пауза нейтральна для серии',r.pauseStreak===4,String(r.pauseStreak));ok('без паузы два пропуска обрывают серию',r.noPauseStreak===2,String(r.noPauseStreak));
  ok('перерыв 20 дней: −10%',r.rf20===.9);ok('перерыв 40 дней: −20%',r.rf40===.8);ok('нет перерыва: без снижения',r.rf3===1);ok('на паузе снижения нет',r.rfPause===1&&r.pauseEnded);
  ok('вес после перерыва снижен',r.sugReturn<r.sugNormal,r.sugReturn+' < '+r.sugNormal);
  ok('вес тела: ноль; нулевые записи не ломают штанговое упражнение (берётся ориентир по весу тела)',r.bwZero===0&&r.bwIgnoredZero>0,JSON.stringify([r.bwZero,r.bwIgnoredZero]));
  console.log('Усталость и разбор');
  ok('две тяжёлые тренировки: полегче',r.lighter===true);ok('нормальные: без снижения',r.notLighter===false);
  ok('на дополнительных упражнениях на 1 подход меньше',JSON.stringify(r.lightSets)==='[3,3,2,1,2]'||(r.lightSets[0]===3&&r.lightSets[1]<r.normalSets[1]),JSON.stringify(r.lightSets)+' / '+JSON.stringify(r.normalSets));
  ok('залипание найдено только у стоящего упражнения',JSON.stringify(r.stalled)==='["bench"]',JSON.stringify(r.stalled));ok('разбор недели собран',r.review);
  console.log('Меню и покупки');
  ok('меню на 7 дней',r.menuDays===7);ok('белок и калории в пределах ±15% по каждому дню',r.menuMacro.every(([p,k])=>p>=85&&p<=115&&k>=85&&k<=115),JSON.stringify(r.menuMacro));
  ok('вегетарианское без мяса и рыбы',r.vegNoMeat);ok('список покупок собран',r.shop);
  console.log('Вызов, импорт, экспорт');
  ok('вызов кодируется и читается',r.challengeRound);ok('битый вызов отвергается',r.badChallenge);
  ok('импорт JSON добавляет записи',r.imp1[0]&&r.imp1[1]===1&&r.imp1[2]==='A'&&r.imp1[3]===1,JSON.stringify(r.imp1));
  ok('повторный импорт не дублирует',r.impDup[0]===1&&r.impDup[1]===1,JSON.stringify(r.impDup));ok('прототип не загрязняется',r.protoClean);
  ok('импорт CSV кардио (плохие строки пропущены)',r.impCsv[0]&&r.impCsv[1]===3,JSON.stringify(r.impCsv));ok('мусор отвергается',r.impBad.every(x=>x===false),JSON.stringify(r.impBad));ok('CSV-экспорт с заголовками',r.csv);
  ok('импорт отбрасывает опасные ключи журнала',r.evilKey);ok('имена и неизвестные упражнения очищаются от разметки',r.names.every(Boolean)&&r.exNameSafe);
  console.log('Особые программы и экраны');
  ok('4 особые программы',r.special.length===4,r.special.join(','));ok('рекомендации не включают особые',r.recNoSpecial);
  ok('главный экран: пауза и квест',r.home);ok('библиотека: особые случаи и «Женщинам»',r.lib);ok('питание: меню и покупки',r.food);ok('о приложении: импорт и язык',r.about);ok('прогресс: разбор недели',r.prog);
  console.log('\nИтого:',pass,'успешно,',fail,'ошибок; ошибок страницы:',errs.length);errs.slice(0,5).forEach(x=>console.log(' -',x));
  await b.close();process.exit(fail||errs.length?1:0);
})();
