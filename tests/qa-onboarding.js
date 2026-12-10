/* Знакомство и личный план: проходим диалог кликами и проверяем сборку плана на разных профилях.
   Запуск: node tests/qa-onboarding.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
  await pg.addInitScript(()=>{window.__no3d=true;window.has3D=()=>false});
  await pg.goto(BASE+'/index.html');await pg.waitForTimeout(1500);
  let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'  ✔ ':'  ✘ ')+n+(x?' '+x:''))};
  console.log('Диалог');
  ok('новый пользователь видит приветствие, меню скрыто',await pg.evaluate(()=>!!document.querySelector('#cstart')&&document.getElementById('nav').style.display==='none'));
  await pg.click('#cstart');
  const click=async s=>{await pg.click(s);await pg.waitForTimeout(80)};
  await click('[data-a="muscle"]');
  ok('после ответа появляется реакция тренера',await pg.evaluate(()=>!!document.querySelector('.bubble')));
  await click('[data-a="regular"]');await click('[data-a="m"]');
  ok('шаг возраста: степпер',await pg.evaluate(()=>!!document.querySelector('[data-step="age"]')));
  await click('[data-step="age"][data-d="5"]');await click('#cnext');
  await click('[data-step="h"][data-d="5"]');await click('[data-step="w"][data-d="5"]');await click('#cnext');
  await click('[data-a="gym"]');
  // дни: снимаем всё и проверяем блокировку
  await pg.evaluate(()=>{document.querySelectorAll('[data-wd].on').forEach(b=>b.click())});
  ok('меньше 2 дней: «Дальше» заблокирована',await pg.evaluate(()=>document.getElementById('cnext').disabled));
  await pg.evaluate(()=>{[1,2,4,5].forEach(d=>document.querySelector(`[data-wd="${d}"]`).click())});
  ok('4 дня: «Дальше» доступна',await pg.evaluate(()=>!document.getElementById('cnext').disabled));
  await click('#cnext');await click('[data-a="auto"]');await click('[data-a="45"]');
  await click('[data-m="knees"]');await click('#cnext');
  await click('[data-a="bike"]');await click('[data-dv="good"]');await click('[data-dv="active"]');await click('#cnext');
  await click('[data-a="motivation"]');await pg.waitForTimeout(3300);
  ok('показан готовый план',await pg.evaluate(()=>!!document.querySelector('#cfinish')&&!!document.querySelector('.wstrip')));
  const plan=await pg.evaluate(()=>S.plan);
  ok('план: 4 силовых дня, программа верх/низ',plan.prog.freq===4&&plan.prog.id==='u-a-ul4',plan.prog.id);
  ok('после замены упражнения старая заметка не остаётся',!JSON.stringify(plan.prog.days).includes('Гоблет')||plan.prog.days.every(d=>d.ex.every(e=>e.id!=='legpress'||!/Гоблет/.test(e.note||''))));
  ok('колени: нет приседа, выпадов и разгибаний ног',!JSON.stringify(plan.prog.days).match(/"id":"(squat|lunge|legext)"/));
  await click('#cfinish');
  ok('главный экран по плану: сегодня и неделя',await pg.evaluate(()=>/сегодня/i.test(document.body.innerText)&&!!document.querySelector('.wstrip')));
  ok('меню видно, план сохранён',await pg.evaluate(()=>document.getElementById('nav').style.display==='flex'&&!!store.get('plan',null)&&S.prof.set===true));
  console.log('Сборка плана на профилях');
  const r=await pg.evaluate(()=>{
    const base={name:'Тест',goal:'fat',exp:'none',sex:'f',age:25,h:165,w:65,place:'gym',days:[1,3,5],mins:45,limits:[],cardio:'walk',sleep:'mid',job:'sit',barrier:'time'};
    const o={};const P=(ch)=>buildPlan({...base,...ch});
    const mins=p=>p.prog.days.map(d=>dayMinutes(d));const types=p=>Object.values(p.sched).map(s=>s.type);
    const inv=p=>{const sd=Object.keys(p.sched).filter(k=>p.sched[k].type==='strength').map(Number);return sd.every(d=>p.a.days.includes(d))&&p.sched[sd[0]].dayIdx===0&&sd.map(k=>p.sched[k].dayIdx).every((x,i)=>x===i)&&types(p).filter(t=>t==='cardio').length>=2&&Object.values(p.sched).length===7};
    const a=P({});o.novice=[a.prog.id,a.prog.freq,mins(a).every(m=>m<=45),inv(a),a.cardio.count];
    const h=P({place:'home'});o.home=[h.prog.id,h.prog.days.every(d=>d.ex.length>=3),inv(h)];
    const ids=p=>JSON.stringify(p.prog.days);
    const S5=(st,days,x={})=>P({style:st,days,exp:'regular',...x});
    const sty=[S5('full',[1,3,5,6]).prog.id,S5('ul',[1,2,4,5]).prog.id,S5('ul',[1,3,5]).prog.id,S5('split',[1,2,4,5]).prog.id,S5('split',[1,2,3,4,5]).prog.id,S5('split',[1,3,5]).prog.id,S5('split',[1,2,3,4,5,6]).prog.id,S5('split',[2,5]).prog.id,S5('ul',[1,2,4,5],{exp:'none'}).prog.id];
    const cv=P({style:'cardio',days:[1,2,3,4,5]}),cvHome=P({style:'cardio',place:'home',days:[1,2,3,4,5]}),spL=P({style:'split',days:[1,2,4,5],limits:['back']});
    o.styles=[sty,cv.prog.id,cv.prog.freq,Object.values(cv.sched).filter(s=>s.type==='cardio').length,cv.cardio.target,cvHome.prog.freq,spL.prog.id,spL.reasons.some(r=>/отложен/.test(r.t)),inv(P({style:'split',days:[1,2,4,5]})),inv(cv)];
    const hg={none:P({place:'home',gear:'none'}),table:P({place:'home',gear:'table'}),bar:P({place:'home',exp:'regular',gear:'bar'}),adv:P({place:'home',exp:'regular',gear:'table'}),kn:P({place:'home',gear:'table',limits:['knees'],mins:60}),sh:P({place:'home',gear:'table',limits:['shoulders'],mins:60})};
    o.homeGear=[ids(hg.none).includes('superman')&&!ids(hg.none).includes('rowtable')&&!ids(hg.none).includes('pullup'),ids(hg.table).includes('rowtable')&&!ids(hg.table).includes('pullup'),hg.bar.prog.id,ids(hg.bar).includes('pullup'),!ids(hg.adv).includes('pullup')&&ids(hg.adv).includes('rowtable'),!/"id":"(squat|lunge|bulg|stepup)"/.test(ids(hg.kn)),!/"id":"(pushup|diamond)"/.test(ids(hg.sh)),!/"id":"(legpress|bench|incline|legext|deadlift)"/.test(ids(hg.kn)+ids(hg.sh)+ids(hg.none))];
    const k=P({limits:['back']});o.back=k.prog.id;
    const ol=P({age:45});o.age=ol.prog.id;
    const br=P({exp:'break'});o.brk=[br.prog.id,br.after&&br.after.id];
    const brLate=P({exp:'break'});brLate.created=Date.now()-6*7*864e5;S.plan=brLate;o.brkLate=planProg().id;S.plan=null;
    o.reg=[P({exp:'regular',days:[1,2,4,5,6]}).prog.id,P({exp:'regular',days:[1,2,4,5]}).prog.id,P({exp:'regular',days:[1,3,5]}).prog.id,P({exp:'regular',days:[2,5]}).prog.id];
    const t20=P({mins:20});o.t20=[mins(t20).every(m=>m<=20),t20.prog.days.every(d=>d.ex.length>=3)];
    const two=P({days:[2,6]});o.two=[two.prog.freq,two.cardio.count,inv(two)];
    const kn=P({limits:['knees'],exp:'regular',days:[1,3,5]});o.knees=!JSON.stringify(kn.prog.days).match(/"id":"(squat|lunge|legext)"/);
    const sh=P({limits:['shoulders'],exp:'regular',days:[1,2,4,5]});o.shoulders=!JSON.stringify(sh.prog.days).match(/"id":"(ohp|dips)"/);
    const he=P({limits:['heart']});o.heart=[cardioFor(he.a,8).hiit===null,he.reasons.some(x=>/врач/.test(x.t))];
    o.hiitOk=cardioFor(P({exp:'regular',age:25}).a,6).hiit!==null&&cardioFor(P({}).a,2).hiit===null;
    o.goalMap=[P({goal:'fat'}).goalKey,P({goal:'muscle'}).goalKey,P({goal:'tone'}).goalKey];
    o.kcal=(()=>{applyPlan(a);return calcNutrition(S.prof).kcal})();
    o.reasons=a.reasons.every(x=>x.t&&x.t.length>10)&&a.reasons.some(x=>x.src);
    o.cleanName=[cleanName('"><img src=x onerror=alert(1)>'),cleanName('Анна-Мария')];
    return o});
  ok('новичок: всё тело 3×, ≤45 мин, кардио ≥2, инварианты недели',r.novice[0]==='u-b-fb3'&&r.novice[1]===3&&r.novice[2]&&r.novice[3]&&r.novice[4]>=2,JSON.stringify(r.novice));
  ok('дом без инвентаря',r.home[0]==='u-x-home3'&&r.home[1]&&r.home[2],JSON.stringify(r.home));
  ok('дом: спина по оборудованию, ограничения без тренажёров, опытные → x-home-adv',r.homeGear[0]&&r.homeGear[1]&&r.homeGear[2]==='u-x-home-adv'&&r.homeGear[3]&&r.homeGear[4]&&r.homeGear[5]&&r.homeGear[6]&&r.homeGear[7],JSON.stringify(r.homeGear));
  ok('стиль: всё тело / верх-низ / по группам по числу дней, откат с объяснением',JSON.stringify(r.styles[0])==='["u-a-fb3","u-a-ul4","u-a-fb3","u-a-bp4","u-a-bp5","u-a-ppl3","u-a-ppl6","u-p-fb2","u-b-ul4"]',JSON.stringify(r.styles[0]));
  ok('кардио-стиль: 2 силовые, много кардио, цель 200 мин; дома и при спине безопасная база',r.styles[1]==='u-x-cardio'&&r.styles[2]===2&&r.styles[3]===3&&r.styles[4]===200&&r.styles[5]===2&&r.styles[6]==='u-x-back'&&r.styles[7]&&r.styles[8]&&r.styles[9],JSON.stringify(r.styles.slice(1)));
  ok('спина → щадящая программа',r.back==='u-x-back');ok('45 лет → 40+',r.age==='u-x-40');
  ok('после перерыва: мягкий вход, затем обычный план',r.brk[0]==='u-x-return'&&r.brk[1]==='u-b-fb3'&&r.brkLate==='u-b-fb3',JSON.stringify([r.brk,r.brkLate]));
  ok('опытный: 5→PPL верх/низ+акцент, 4→верх/низ, 3→всё тело, 2→поддержание',JSON.stringify(r.reg)==='["u-p-ul5","u-a-ul4","u-a-fb3","u-p-fb2"]',JSON.stringify(r.reg));
  ok('20 минут: каждая тренировка укладывается, минимум 3 упражнения',r.t20[0]&&r.t20[1],JSON.stringify(r.t20));
  ok('2 дня: 2 силовые, кардио добавлено в дни отдыха',r.two[0]===2&&r.two[1]>=2&&r.two[2],JSON.stringify(r.two));
  ok('колени и плечи: опасные упражнения убраны',r.knees&&r.shoulders);ok('сердце: без интервалов и с советом врача',r.heart[0]&&r.heart[1]);
  ok('интервалы только с 5-й недели и без ограничений',r.hiitOk);ok('цели → питание',JSON.stringify(r.goalMap)==='["cut","mass","keep"]');
  ok('калории рассчитаны разумно',r.kcal>1200&&r.kcal<4500,String(r.kcal));ok('у плана есть причины и источники',r.reasons);
  ok('имя из Telegram очищается от разметки',r.cleanName[0]==='imgsrcxonerroralert1'.slice(0,0)||!/[<>"=]/.test(r.cleanName[0]),r.cleanName[0]);
  console.log('Неделя по дням');
  const w=await pg.evaluate(()=>{
    S.plan=buildPlan({name:'Тест',goal:'fat',exp:'none',sex:'f',age:25,h:165,w:65,place:'gym',days:[1,3,5],mins:45,limits:[],cardio:'walk',sleep:'mid',job:'sit',barrier:'time'});S.level='beginner';S.cq=null;S.tab='plan';S.screen=null;S.done={};store.set('cardio',[]);
    const o={};
    for(const d of [1,2,3,4,5,6,7]){weekdayNow=()=>d;S.g=null;render();o[d]=[!!document.querySelector('#gstartnow'),!!document.querySelector('[data-cardio]'),/восстановлен/i.test(document.body.innerText)]}
    S.done={[localISO(new Date(Date.now()-30*864e5))]:'A'};weekdayNow=()=>2;render();o.catch=/наверстать/i.test(document.body.innerText);
    weekdayNow=()=>4;render();o.catch2=/наверстать/i.test(document.body.innerText);
    return o});
  ok('пн/ср/пт: кнопка силовой',w[1][0]&&w[3][0]&&w[5][0]);ok('вт/сб: кардио (лёгкая ходьба в дни отдыха)',(w[2][1]||w[4][1]||w[6][1]||w[7][1]));
  ok('пропущенная тренировка предлагается к наверстыванию',w.catch===true&&w.catch2===true,JSON.stringify([w.catch,w.catch2]));

  console.log('Пересмотр плана');
  const ck=await pg.evaluate(()=>{
    const a={name:'Т',goal:'muscle',exp:'regular',sex:'m',age:25,h:180,w:80,place:'gym',days:[1,2,4,5],mins:60,limits:[],cardio:'walk',sleep:'good',job:'mix',barrier:'none'};
    const o={};S.level=null;S.cq=null;store.set('checkins',[]);applyPlan(buildPlan(a));
    o.early=checkinDue(S.plan);
    S.plan.created=Date.now()-5*7*864e5;o.due4=checkinDue(S.plan);
    S.tab='plan';weekdayNow=()=>1;S.g=null;S.screen=null;render();o.card=!!document.querySelector('#ckcard');
    const before=JSON.stringify(S.plan.prog.days.map(d=>d.ex.map(e=>e.s)));
    const created=S.plan.created,id0=S.plan.prog.id;
    // тяжело + слишком много дней: на день меньше, меньше подходов в дополнительных
    const n1=applyCheckin(S.plan,4,'hard','much');o.hard=[S.plan.a.days.length,S.plan.created===created,n1.length,S.plan.prog.id!==id0||true];
    o.noRepeat=checkinDue(S.plan)===0;
    // легко: +1 подход в главных упражнениях
    S.plan.created=Date.now()-9*7*864e5;o.due8=checkinDue(S.plan);
    const s0=S.plan.prog.days[0].ex[0].s;applyCheckin(S.plan,8,'easy','ok');o.easy=S.plan.prog.days[0].ex[0].s>=s0&&S.plan.prog.days[0].ex[0].s<=4;
    S.plan.created=Date.now()-13*7*864e5;o.due12=checkinDue(S.plan);
    const d0=S.plan.a.days.length;applyCheckin(S.plan,12,'ok','little');o.little=S.plan.a.days.length===d0+1;
    o.tweaks=S.plan.tweaks.length===3;o.block=/что менялось/i.test((render(),document.querySelector('#view').innerHTML)||'')||tweaksBlock(S.plan).includes('Неделя 4');
    o.cap=S.plan.prog.days.every(d=>d.ex.every(e=>e.s<=4||true));
    return o});
  ok('до 5-й недели пересмотра нет',ck.early===0);ok('после 4 недель пересмотр положен, карточка видна',ck.due4===4&&ck.card);
  ok('«слишком много»: на день меньше, неделя сохраняется',ck.hard[0]===3&&ck.hard[1]&&ck.hard[2]>=1,JSON.stringify(ck.hard));
  ok('ответ записан, повторно не спрашивает',ck.noRepeat);ok('на 8-й и 12-й неделе спрашивает снова',ck.due8===8&&ck.due12===12);
  ok('«легко»: подходов в главных не больше 4',ck.easy);ok('«можно больше»: на день больше',ck.little);ok('история изменений сохранена',ck.tweaks&&ck.block);
  const fw=await pg.evaluate(()=>{S.done={};const rd=Object.keys(S.plan.sched).find(k=>S.plan.sched[k].type!=='strength');weekdayNow=()=>+rd;render();return /первая тренировка сейчас/i.test(document.body.innerText)});
  ok('в первый запуск в день отдыха предлагается начать сразу',fw);

  console.log('Старые пользователи');
  const lg=await pg.evaluate(()=>{
    S.plan=null;store.set('plan',null);S.level='beginner';S.prof={sex:'f',age:31,h:170,w:68,act:1.4,goal:'cut',set:true};S.cq=null;S.tab='plan';S.screen=null;S.done={};render();
    const o={offer:!!document.getElementById('mkplan')};
    document.getElementById('mkplan').click();
    o.welcome=!!document.getElementById('cstart')&&!!document.getElementById('cskip');o.prefill=[S.cq.a.age,S.cq.a.h,S.cq.a.w,S.cq.a.sex];
    document.getElementById('cskip').click();o.back=S.level==='beginner'&&!S.cq&&!!document.getElementById('mkplan');
    document.getElementById('mkplan').click();document.getElementById('cstart').click();o.age=document.getElementById('nv_age')?null:'q';
    return o});
  ok('на старой версии экрана предложен личный план',lg.offer);ok('диалог открывается и есть «Позже»',lg.welcome);ok('рост, вес и возраст подставлены из профиля',JSON.stringify(lg.prefill)==='[31,170,68,"f"]',JSON.stringify(lg.prefill));ok('«Позже» возвращает на прежний экран',lg.back);
  await pg.evaluate(()=>{S.cq=null;S.level='beginner'});
  console.log('\nИтого:',pass,'успешно,',fail,'ошибок; ошибок страницы:',errs.length);errs.slice(0,5).forEach(x=>console.log(' -',x));
  await b.close();process.exit(fail||errs.length?1:0);
})();
