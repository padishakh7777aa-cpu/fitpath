/* ===== FORMA: знакомство в формате диалога, сборка личного плана, неделя по дням ===== */
const BRAND={name:'FORMA',tag:'Научный наставник по тренировкам'};
const WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],WDL=['понедельник','вторник','среду','четверг','пятницу','субботу','воскресенье'];
const IC={
 strength:'<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
 cardio:'<path d="M3 12h4l2-5 4 10 2-5h6"/>',
 rest:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
 food:'<path d="M7 3v8a3 3 0 0 0 3 3v7M7 7h3M14 3c2 1 3 4 3 7s-1 4-3 4v7"/>',
 prog:'<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>',
 more:'<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
 plus:'<path d="M12 5v14M5 12h14"/>'
};
const ic=(n,s=22)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;

/* ---------- Вопросы ---------- */
const CQ_GOALS=[['fat','Похудеть','Меньше жира, больше энергии'],['tone','Подтянуть тело','Рельеф без лишнего объёма'],['muscle','Набрать мышцы','Стать крупнее и сильнее'],['strength','Стать сильнее','Рост силы в базовых движениях'],['energy','Чувствовать себя лучше','Энергия, спина, сердце']];
const CQ=[
 {id:'name',t:'Как к тебе обращаться?',sub:'Так я буду называть тебя в приложении.',skip:a=>!tgName(),opts:()=>[[tgName(),tgName()],['Друг','Просто «Друг»']]},
 {id:'goal',t:'Чего ты хочешь добиться?',sub:'Выбери главное. Это определит нагрузку и питание.',opts:()=>CQ_GOALS.map(([v,t,d])=>[v,t,d])},
 {id:'exp',t:'Какой у тебя опыт тренировок?',sub:'Честный ответ даст более точный план.',opts:()=>[['none','Только начинаю','Никогда не тренировался'],['break','Был перерыв','Занимался раньше, но давно'],['regular','Тренируюсь регулярно','Последние месяцы без больших пауз']]},
 {id:'sex',t:'Твой пол',sub:'Нужен только для расчёта калорий.',opts:()=>[['m','Мужской'],['f','Женский']]},
 {id:'age',t:'Сколько тебе лет?',sub:'Приложение для взрослых, от 18 лет.',type:'num',keys:[['age','лет',18,80,[-1,1,5],25]]},
 {id:'body',t:'Рост и вес',sub:'Для расчёта нормы калорий и белка. Данные остаются у тебя.',type:'num',keys:[['h','Рост, см',140,215,[-1,1,5],175],['w','Вес, кг',40,190,[-1,1,5],70]]},
 {id:'place',t:'Где ты будешь тренироваться?',sub:'От этого зависят упражнения.',opts:()=>[['gym','В зале','Есть штанга, тренажёры, гантели'],['home','Дома','Без гантелей и тренажёров: вес тела, стул, стол']]},
 {id:'gear',t:'Что есть дома?',sub:'От этого зависит, как нагрузить спину.',skip:a=>a.place!=='home',opts:()=>[['bar','Турник или перекладина','Можно подтягиваться и тянуть к себе'],['table','Крепкий тяжёлый стол','Тяга лёжа под столом'],['none','Ничего из этого','Спину нагрузим мягче']]},
 {id:'days',t:'В какие дни тебе удобно?',sub:'Выбери от 2 до 6 дней. Новичку для старта хватает трёх.',type:'days'},
 {id:'style',t:'Как тебе удобнее тренироваться?',sub:'Выбери стиль. Если не знаешь, оставь «Подбери сам».',opts:()=>{const n=((S.cq&&S.cq.a.days)||[]).length;return [['auto','Подбери сам','Решу по твоему опыту и числу дней'],['full','Всё тело каждый раз','Каждая тренировка на все мышцы. Просто и подходит на 2–4 дня'],['ul','Верх и низ','Чередуем верх и низ тела. Лучше от 4 дней'+(n&&n<4?' (у тебя '+n+')':'')],['split','Каждый день своя часть тела','Грудь, спина, ноги, плечи. От 3 дней'+(n&&n<3?' (у тебя '+n+')':'')],['cardio','Больше кардио','Две короткие силовые, остальные дни кардио']]}},
 {id:'mins',t:'Сколько времени на одну тренировку?',sub:'Подстрою число упражнений под это время.',opts:()=>[[20,'20 минут','Коротко и по делу'],[30,'30 минут'],[45,'45 минут','Золотая середина'],[60,'60 минут']]},
 {id:'limits',t:'Есть ли ограничения?',sub:'Можно выбрать несколько. Это нужно, чтобы подобрать безопасные варианты.',type:'multi',opts:()=>[['back','Спина'],['knees','Колени'],['shoulders','Плечи'],['heart','Сердце или давление'],['none','Нет ограничений']]},
 {id:'cardio',t:'Какое кардио тебе ближе?',sub:'Кардио есть в каждом плане: оно укрепляет сердце. Выбери то, что не придётся терпеть.',opts:()=>[['walk','Быстрая ходьба'],['run','Лёгкий бег'],['bike','Велосипед'],['none','Не люблю кардио','Начнём с самого мягкого']]},
 {id:'rhythm',t:'Твой режим дня',sub:'Сон и работа влияют на восстановление.',type:'dual',rows:[['sleep','Сон',[['low','меньше 6 ч'],['mid','6–7 ч'],['good','7 ч и больше']]],['job','Работа',[['sit','Сижу весь день'],['mix','Смешанная'],['active','На ногах']]]]},
 {id:'barrier',t:'Что мешало раньше?',sub:'Учту это в плане.',opts:()=>[['time','Не хватало времени'],['motivation','Пропадала мотивация'],['know','Не знал, как правильно'],['injury','Боялся травм'],['none','Ничего, всё получалось']]}
];
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} \-]/gu,'').slice(0,20).trim();
const tgName=()=>{try{return cleanName(tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user&&tg.initDataUnsafe.user.first_name)}catch(e){return ''}};
const REACT={
 goal:{fat:'Хороший выбор. Ставка на силовые, ходьбу и умеренный дефицит: так уходит жир, а мышцы остаются.',tone:'Подтянутое тело — это мышцы плюс умеренный жир. Строим силу и добавляем кардио.',muscle:'Мышцы растут от регулярности, белка и сна. Это мы и заложим.',strength:'Сила растёт от тяжёлых подходов и достаточного отдыха между ними.',energy:'Силовые, кардио и сон вместе — самая надёжная основа для самочувствия.'},
 exp:{none:'Новичку для старта хватает трёх тренировок в неделю: техника и привычка важнее объёма.',break:'Вернёмся мягко: первые недели веса будут чуть ниже обычных.',regular:'Тогда будем двигаться по записям: вес растёт, когда ты закрываешь все повторы с запасом.'},
 style:{auto:'Хорошо, подберу схему по твоему опыту и числу дней.',full:'Всё тело каждый раз: просто, и каждая группа работает несколько раз в неделю.',ul:'Верх и низ: объём делится, группа работает 2 раза в неделю.',split:'По группам мышц: каждый день своя цель. Главное не пропускать дни.',cardio:'Сделаю упор на кардио, но две короткие силовые оставлю: так советует ВОЗ.'},
 place:{home:'Дома тоже можно расти: нагрузка наращивается сложностью упражнений.',gym:'Зал даёт больше вариантов, подберу по твоему времени.'},
 barrier:{time:'Сделаю тренировки короче и уберу лишнее.',motivation:'Добавлю недельные цели и серию, которая прощает один пропуск.',know:'Всё покажу по шагам с видео и подскажу вес.',injury:'Выберу щадящие варианты и покажу, на что смотреть.',none:'Отлично, тогда без лишних поблажек.'}
};
/* ---------- Сборка плана ---------- */
const cloneP=o=>JSON.parse(JSON.stringify(o));
const exMin=e=>e.s*(45+e.rest)/60;
function dayMinutes(d){return Math.round(d.ex.reduce((s,e)=>s+exMin(e),0)+3)}
// Подгон тренировки под доступное время: сначала убираем дополнительные упражнения с конца, потом по 1 подходу
function fitDay(d,mins){
  d=cloneP(d);let guard=40;
  while(dayMinutes(d)>mins&&guard--){
    if(d.ex.length>3)d.ex.pop();
    else{const k=[...d.ex].reverse().find((e,i)=>e.s>2&&i<d.ex.length-1)||d.ex.find(e=>e.s>2);if(k)k.s--;else break}
  }
  return d;
}
// Осторожные замены при ограничениях: практика, а не доказанные правила
function applyLimits(P,lim,reasons){
  const swap={knees:[['squat','legpress'],['lunge','bridge'],['legext',null]],shoulders:[['ohp',null],['dips',null],['incline','bench']]};
  lim.forEach(l=>{(swap[l]||[]).forEach(([from,to])=>P.days.forEach(d=>{
    d.ex=d.ex.map(e=>e.id===from?(to?{...e,id:to,note:''}:null):e).filter(Boolean);
    const seen={};d.ex=d.ex.filter(e=>{const k=e.id+'|'+e.s;if(seen[k])return false;seen[k]=1;return true})}));
  });
  if(lim.includes('knees'))reasons.push({t:'Из-за колен приседы заменены жимом ногами, выпады — мостиком, разгибания ног убраны. Это осторожная практика.'});
  if(lim.includes('shoulders'))reasons.push({t:'Из-за плеч убраны жим стоя и отжимания на брусьях. Это осторожная практика.'});
  if(lim.includes('heart'))reasons.push({t:'При сердце или давлении интервалов нет, нагрузка умеренная. Перед стартом обсуди план с врачом.'});
}
// Дом: подгоняем спину под то, что есть, и заменяем тренажёрные замены ограничений на домашние
function applyHome(P,a,reasons){
  const gear=a.gear||'none',lim=a.limits||[];
  const swap=(from,to)=>P.days.forEach(d=>{d.ex=d.ex.map(e=>e.id===from?(to?{...e,id:to,note:''}:null):e).filter(Boolean);
    const seen={};d.ex=d.ex.filter(e=>{const k=e.id;if(seen[k])return false;seen[k]=1;return true})});
  if(gear!=='bar')swap('pullup','rowtable');
  if(gear==='none'){swap('rowtable','superman');reasons.push({t:'Дома нет турника и крепкого стола, поэтому тяга заменена разгибанием спины на полу. Спина получит меньше нагрузки: с резинкой или столом будет лучше.'})}
  else if(gear==='table')reasons.push({t:'Спину нагружает тяга лёжа под крепким столом. Проверь, что стол тяжёлый и не скользит.'});
  else reasons.push({t:'Есть перекладина: спина получает тягу и подтягивания там, где это заложено программой.'});
  if(lim.includes('knees')){swap('squat','bridge');swap('lunge','bridge');swap('bulg','slbridge');swap('stepup','slbridge');
    reasons.push({t:'Из-за колен приседы, выпады и зашагивания заменены мостиками. Это осторожная практика.'})}
  if(lim.includes('shoulders')){swap('diamond','inclpush');swap('pushup','inclpush');
    reasons.push({t:'Из-за плеч отжимания идут от высокой опоры: так нагрузка на плечо ниже. Это осторожная практика.'})}
  if(lim.includes('heart'))reasons.push({t:'При сердце или давлении интервалов нет, нагрузка умеренная. Перед стартом обсуди план с врачом.'});
  if(lim.includes('back'))reasons.push({t:'При проблемах со спиной супермен и мёртвый жук делай в маленькой амплитуде. При боли пропусти и посоветуйся с врачом.'});
}
const STYLE_LAB={full:'всё тело каждый раз',ul:'верх и низ',split:'по группам мышц',cardio:'больше кардио'};
// Выбор схемы по стилю, который назвал человек. Возвращает null, если стиль не задан («подбери сам»)
function pickByStyle(a){
  const n=a.days.length,st=a.style||'auto',reg=a.exp==='regular';
  const full=()=>reg?(n>=3?{id:'a-fb3',src:'sch2016freq'}:{id:'p-fb2',src:'sch2017vol'}):{id:'b-fb3',src:'sch2017vol'};
  if(st==='full')return {...full(),why:'Ты выбрал «всё тело каждый раз»: каждая группа мышц работает 2–3 раза в неделю, это удобно и хорошо подходит на 2–4 дня (Schoenfeld 2016).'};
  if(st==='ul'){
    if(n<4)return {...full(),why:'Ты выбрал «верх и низ», но для него нужно 4 дня, а выбрано '+n+'. Поэтому всё тело: так каждая группа тоже работает 2–3 раза в неделю.'};
    return {id:reg?(n>=5?'p-ul5':'a-ul4'):'b-ul4',src:'sch2016freq',why:'Верх и низ: каждая группа мышц работает 2 раза в неделю, а объём делится на несколько тренировок.'};
  }
  if(st==='split'){
    if(n<3)return {...full(),why:'Ты выбрал сплит по группам мышц, но для него нужно хотя бы 3 дня, а выбрано '+n+'. Поэтому всё тело: на 2 дня это лучший вариант.'};
    const id=n>=6?'a-ppl6':n===5?'a-bp5':n===4?'a-bp4':'a-ppl3';
    return {id,src:'sch2019freq',why:'Каждый день своя часть тела. Исследования показывают, что при равном недельном объёме такая схема растит мышцы не хуже, чем всё тело (Schoenfeld 2019). Важно не пропускать дни: каждую группу тренируем '+(id==='a-ppl6'?'2':'1')+' '+(id==='a-ppl6'?'раза':'раз')+' в неделю.'};
  }
  return null;
}
function pickBase(a){
  const n=a.days.length,lim=a.limits||[];
  if(a.style==='cardio'&&a.place!=='home'&&!lim.includes('back'))return {id:'x-cardio',why:'Ты хочешь больше кардио. Рекомендации ВОЗ: 150–300 минут активности в неделю и силовые минимум два дня, поэтому две короткие силовые остались, остальные дни кардио.',src:'who2020'};
  const _sty=(a.place==='home'||lim.includes('back')||a.age>=40||a.exp==='break')?null:pickByStyle(a);
  if(_sty)return _sty;
  if(a.place==='home')return a.exp==='regular'?{id:'x-home-adv',why:'Дома для опытных: одна нога, паузы, медленные повторы. Нагрузка растёт сложностью.',src:'sch2017load'}:{id:'x-home3',why:'Дома без инвентаря: вес тела, стул и стол. Нагрузка растёт сложностью упражнений.',src:'sch2017load'};
  if(lim.includes('back'))return {id:'x-back',why:'Из-за спины: без становой и тяги в наклоне, с опорой. Упражнения при боли в пояснице, вероятно, помогают (Cochrane 2021).',src:'hayden2021'};
  if(a.age>=40)return {id:'x-40',why:'После 40: умеренные веса, несколько подходов, баланс.',src:'lbm50'};
  if(a.exp==='break')return {id:'x-return',after:'b-fb3',why:'После перерыва: 4 недели мягкого входа, затем обычный план.',src:'detrain2022'};
  if(a.exp==='regular')return n>=5?{id:'p-ul5',why:'5 дней: верх/низ и день под слабое место.',src:'sch2016freq'}:n===4?{id:'a-ul4',why:'4 дня: верх/низ, каждая группа 2 раза в неделю.',src:'sch2016freq'}:n===3?{id:'a-fb3',why:'3 дня: всё тело, каждая группа 3 раза в неделю.',src:'sch2019freq'}:{id:'p-fb2',why:'2 дня: поддерживаем форму и растём понемногу.'};
  return {id:'b-fb3',why:'Новичку достаточно трёх тренировок на всё тело: объём около 6–9 подходов на группу.',src:'sch2017vol'};
}
function makeUserProg(baseId,a,reasons){
  const B=PROGS.find(p=>p.id===baseId),P=cloneP(B);
  const strengthN=a.style==='cardio'?2:Math.max(2,Math.min(a.days.length,B.freq));
  P.days=P.days.slice(0,strengthN);P.freq=strengthN;P.id='u-'+baseId;P.name='Твой силовой план';
  if(B.id.startsWith('x-home'))applyHome(P,a,reasons);else applyLimits(P,a.limits||[],reasons);
  P.days=P.days.map(d=>fitDay(d,a.mins));P.fitMin=a.mins;
  return P;
}
function pickStrengthDays(days,k){ // равномерно раскладываем силовые по выбранным дням
  if(k>=days.length)return days.slice();
  const out=[];for(let i=0;i<k;i++)out.push(days[Math.round(i*(days.length-1)/(k-1||1))]);
  return [...new Set(out)];
}
function cardioFor(a,week){
  const lim=a.limits||[],noHard=lim.includes('knees')||lim.includes('heart')||a.age>=40,lab={walk:'Быстрая ходьба',run:'Лёгкий бег или ходьба',bike:'Велосипед',none:'Быстрая ходьба'}[a.cardio||'walk'];
  const base=week<=2?'walk':'easy',cv=a.style==='cardio';
  return {main:{preset:base,label:lab,min:base==='walk'?(cv?30:20):(cv?40:30)},hiit:(!noHard&&week>=5)?{preset:'hiit',label:'Интервалы 4×3 минуты',min:30}:null};
}
function buildPlan(a){
  const reasons=[],base=pickBase(a);reasons.push({t:base.why,src:base.src});
  if(a.style&&a.style!=='auto'&&/^x-(home|return|back|40)/.test(base.id)&&base.id!=='x-cardio'){const why={home:'дома нужны упражнения с весом тела',return:'после перерыва нужен мягкий вход',back:'из-за спины нужны щадящие упражнения',40:'после 40 лет нужен умеренный объём'}[base.id.replace(/^x-(home).*/,'$1').replace('x-','')];reasons.push({t:'Стиль «'+STYLE_LAB[a.style]+'» пока отложен: '+(why||'нужна особая программа')+'. Вернёмся к нему при пересмотре плана.'})}
  const prog=makeUserProg(base.id,a,reasons),after=base.after?makeUserProg(base.after,a,[]):null;
  if(after)after.id='u-'+base.after;
  const n=prog.freq,sd=pickStrengthDays(a.days,n),cd=a.days.filter(d=>!sd.includes(d));
  const sched={};for(let d=1;d<=7;d++)sched[d]={type:'rest'};
  sd.forEach((d,i)=>sched[d]={type:'strength',dayIdx:i});
  cd.forEach(d=>sched[d]={type:'cardio',slot:'main'});
  // Кардио минимум 2 раза в неделю: если свободных выбранных дней мало, добавляем лёгкие прогулки в дни отдыха
  const free=[1,2,3,4,5,6,7].filter(d=>!a.days.includes(d));let bonusN=0;
  while(cd.length+bonusN<2&&free.length){const best=free.reduce((b,d)=>{const dist=Math.min(...Object.keys(sched).filter(k=>sched[k].type!=='rest').map(k=>Math.min(Math.abs(k-d),7-Math.abs(k-d))));return dist>b.dist?{d,dist}:b},{d:free[0],dist:-1}).d;free.splice(free.indexOf(best),1);sched[best]={type:'cardio',slot:'main',bonus:true};bonusN++}
  const goalCardio=a.style==='cardio'?200:({fat:150,tone:150,energy:150,muscle:100,strength:90}[a.goal]||150);
  const c=cardioFor(a,1),cn=cd.length+bonusN,planned=cn*c.main.min;
  reasons.push({t:`${n} ${plural(n,['силовая тренировка','силовые тренировки','силовых тренировок'])} в неделю, до ${a.mins} минут. Запас повторов 2–3: отказ не нужен.`,src:'robinson2024'});
  if(a.mins<=30)reasons.push({t:'Тренировки сокращены под твоё время: убраны дополнительные упражнения, основные остались.',src:'sch2017vol'});
  reasons.push({t:cn?`Кардио: ${cn} ${plural(cn,['занятие','занятия','занятий'])} в неделю (${c.main.label.toLowerCase()}, ${c.main.min} мин)${bonusN?`, ${bonusN===cn?'в дни отдыха':'часть в дни отдыха'} как лёгкая ходьба`:''}. Остальные минуты ВОЗ добираешь ходьбой в течение дня.`:'Кардио нужно для сердца: добавь прогулки в течение дня (рекомендация ВОЗ).',src:'who2020'});
  if(a.goal==='fat')reasons.push({t:'Для похудения: умеренный дефицит, потеря 0,5–1% веса в неделю и высокий белок, чтобы сохранить мышцы.',src:'helms2014'});
  if(a.sleep==='low')reasons.push({t:'Ты спишь меньше 6 часов. Несколько коротких ночей снижают силу в базовых движениях, поэтому не гонись за рекордами.',src:'knowles2018'});
  const goalMap={fat:'cut',tone:'keep',muscle:'mass',strength:'keep',energy:'keep'},act={sit:1.3,mix:1.45,active:1.6}[a.job||'mix']+(sd.length>=4?.05:0);
  return {v:1,created:Date.now(),a,prog,after,afterWeek:4,sched,cardio:{target:goalCardio,planned,hiitFrom:5,count:cn},reasons,goalKey:goalMap[a.goal]||'keep',act,level:a.exp==='regular'?'advanced':'beginner',baseId:base.id};
}
function applyPlan(plan){
  const a=plan.a;S.plan=plan;store.set('plan',plan);
  S.level=plan.level;store.set('level',S.level);
  S.prof={...S.prof,sex:a.sex||'m',age:a.age,w:a.w,h:a.h,act:plan.act,goal:plan.goalKey,set:true};store.set('prof',S.prof);
  S.prog=plan.prog.id;store.set('prog',S.prog);store.set('pstart',{id:plan.prog.id,ts:Date.now()});
  store.set('veg',false);store.set('onb',true);if(typeof startTrial==='function')startTrial();
}
function planProg(){
  const p=S.plan;if(!p)return null;
  const wk=Math.floor((Date.now()-p.created)/(7*864e5))+1;
  return (p.after&&wk>p.afterWeek)?p.after:p.prog;
}
/* ---------- Экран диалога ---------- */
function cqVisible(){return CQ.filter(q=>!(q.skip&&q.skip(S.cq.a)))}
function chatScreen(){
  const c=S.cq||(S.cq={i:0,a:{days:[1,3,5],limits:[]}});
  if(c.phase==='reveal'&&!S.plan)c.phase=null;
  if(c.phase==='analyze')return `<div class="chat"><div class="hero"><h1 class="q">Собираю твой план</h1></div><div class="card" id="anal"><div class="anl" data-i="0">Подбираю программу под ${c.a.days.length} ${plural(c.a.days.length,['день','дня','дней'])} в неделю</div><div class="anl" data-i="1">Проверяю ограничения и время</div><div class="anl" data-i="2">Добавляю кардио</div><div class="anl" data-i="3">Считаю калории и белок</div></div></div>`;
  if(c.phase==='reveal')return revealScreen();
  const vis=cqVisible(),q=vis[c.i]||vis[0],N=vis.length;
  if(!c.welcomed&&c.i===0){const demo={sched:{1:{type:'strength'},2:{type:'cardio'},3:{type:'strength'},4:{type:'cardio'},5:{type:'strength'},6:{type:'rest'},7:{type:'rest'}}};
   const mq=`<svg viewBox="0 0 600 68" preserveAspectRatio="none"><defs><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stop-color="#ff6a3d"/><stop offset=".55" stop-color="#ffb23e"/><stop offset="1" stop-color="#ff3d81"/></linearGradient></defs><path class="base" pathLength="1" d="M0 34H600"/><path pathLength="1" d="M0 34H140l10-22 14 46 12-34 8 10H300 M300 34H440l10-22 14 46 12-34 8 10H600"/></svg>`;
   return `<div class="chat welcome"><div class="eyebrow rv">Научный наставник</div><h1 class="welcome-h rvw">Личный план тренировок под твою жизнь</h1><div class="hint rv" style="font-size:15px">Ответь на ${N} коротких вопросов. План основан на исследованиях, а не на модных схемах.</div>
   <div class="ecg rv" aria-hidden="true">${mq}</div>
   <div class="card demo rv" aria-hidden="true">${weekStrip(demo,false)}</div>
   <div class="steps3 rv"><div><b>01</b>Силовые под твои дни и время</div><div><b>02</b>Кардио, которое подойдёт именно тебе</div><div><b>03</b>Калории и белок под цель</div></div>
   <div class="chips rv"><span class="chip"><i></i>${N} вопросов</span><span class="chip">Основано на исследованиях</span><span class="chip">Без рекламы</span></div>
   <button class="btn xl rv" id="cstart" style="margin-top:20px">Начать · ${Math.max(1,Math.round(N/4))} минуты</button>${c.prevLevel?'<button class="btn ghost rv" id="cskip" style="margin-top:10px">Позже</button>':''}<div class="hint rv" style="text-align:center;margin-top:12px">Приложение не заменяет врача. Данные остаются у тебя.</div></div>`}
  const v=c.a[q.id];
  const react=(c.last&&REACT[c.last.id]&&REACT[c.last.id][c.last.v])||'';
  let body='';
  if(q.type==='num')body=q.keys.map(([k,l,mn,mx,st,df])=>{const val=c.a[k]??df;return `<div class="card numq"><div class="hint">${l}</div><div class="row sb"><div class="stepper">${st.filter(x=>x<0).map(x=>`<button data-step="${k}" data-d="${x}" aria-label="${l}: ${x}">${x}</button>`).join('')}</div><b class="numv" id="nv_${k}">${val}</b><div class="stepper">${st.filter(x=>x>0).map(x=>`<button data-step="${k}" data-d="${x}" aria-label="${l}: +${x}">+${x}</button>`).join('')}</div></div></div>`}).join('')+`<button class="btn" id="cnext">Дальше</button>`;
  else if(q.type==='days')body=`<div class="wdays" role="group" aria-label="Дни недели">${WD.map((n,i)=>`<button data-wd="${i+1}" class="${(c.a.days||[]).includes(i+1)?'on':''}" aria-pressed="${(c.a.days||[]).includes(i+1)}">${n}</button>`).join('')}</div><div class="hint" id="wdh" style="margin:8px 0"></div><button class="btn" id="cnext">Дальше</button>`;
  else if(q.type==='multi')body=`<div class="opts">${q.opts().map(([k,t])=>`<button class="opt ${(c.a.limits||[]).includes(k)?'on':''}" data-m="${k}" aria-pressed="${(c.a.limits||[]).includes(k)}"><b>${t}</b></button>`).join('')}</div><button class="btn" id="cnext">Дальше</button>`;
  else if(q.type==='dual')body=q.rows.map(([k,t,os])=>`<div class="card"><div class="hint">${t}</div><div class="seg" data-dual="${k}">${os.map(([ov,ot])=>`<button data-dv="${ov}" class="${c.a[k]===ov?'on':''}">${ot}</button>`).join('')}</div></div>`).join('')+`<button class="btn" id="cnext">Дальше</button>`;
  else body=`<div class="opts">${q.opts().map(([k,t,d])=>`<button class="opt ${String(v)===String(k)?'on':''}" data-a="${k}"><b>${t}</b>${d?`<span>${d}</span>`:''}</button>`).join('')}</div>`;
  return `<div class="chat"><div class="cprog" role="progressbar" aria-label="Шаг ${c.i+1} из ${N}" aria-valuemin="1" aria-valuemax="${N}" aria-valuenow="${c.i+1}"><i style="width:${Math.round((c.i+1)/N*100)}%"></i></div>
   <div class="row sb">${c.i>0?'<button class="back" id="cback">‹ Назад</button>':'<span></span>'}<span class="hint">${c.i+1} из ${N}</span></div>
   ${react?`<div class="bubble">${react}</div>`:''}
   <h1 class="rvw">${q.t}</h1><p class="hint rv">${q.sub}</p><div class="rv">${body}</div></div>`;
}
function revealScreen(){
  const p=S.plan,a=p.a,P=p.prog,r=calcNutrition(S.prof),c=cardioFor(a,1),days=Object.values(p.sched);
  const reasonIds=[...new Set(p.reasons.map(x=>x.src).filter(Boolean))];
  return `<div class="chat"><div class="brandmark">${BRAND.name}</div><div class="hero"><h1 class="q rvw">${a.name?a.name+', т':'Т'}вой план готов</h1><div class="tr">12 недель. Каждые 4 недели пересматриваем по твоим записям.</div></div>
  <div class="rv">${weekStrip(p,false)}</div>
  <div class="card rv"><div class="plrow"><span class="plic">${ic('strength')}</span><div><b>${days.filter(d=>d.type==='strength').length} ${plural(days.filter(d=>d.type==='strength').length,['силовая тренировка','силовые тренировки','силовых тренировок'])}</b><div class="hint">${plan_p_name(p)}, до ${a.mins} мин</div></div></div>
   <div class="plrow"><span class="plic">${ic('cardio')}</span><div><b>${p.cardio.count} ${plural(p.cardio.count,['кардио','кардио','кардио'])} в неделю</b><div class="hint">${c.main.label}, ${c.main.min} минут. Цель недели: ${p.cardio.target} минут активности</div></div></div>
   <div class="plrow"><span class="plic">${ic('food')}</span><div><b>${r.kcal} ккал и ${r.prot} г белка в день</b><div class="hint">Меню на неделю и список покупок уже готовы</div></div></div></div>
  <h2 class="rv">Почему именно так</h2><div class="card rv"><ul class="clean">${p.reasons.map(x=>`<li>${x.t}</li>`).join('')}</ul>${reasonIds.length?`<details style="margin-top:8px"><summary class="hint">Источники</summary>${srcList(reasonIds)}</details>`:''}</div>
  <button class="btn xl rv" id="cfinish">Открыть мой план</button><div class="hint" style="text-align:center;margin-top:10px">План не заменяет врача. Если при нагрузке появятся боль в груди, головокружение или одышка, остановись.</div></div>`;
}
const plan_p_name=p=>(PROGS.find(x=>'u-'+x.id===p.prog.id)||{name:'Силовой план'}).name;
function bindChat(){
  const c=S.cq,q=c.phase?null:cqVisible()[c.i];
  const go=()=>{hap();render()};
  const st=$('#cstart');if(st)st.onclick=()=>{c.welcomed=true;go()};
  const sk=$('#cskip');if(sk)sk.onclick=()=>{S.level=c.prevLevel;S.cq=null;hap();render()};
  const cb=$('#cback');if(cb)cb.onclick=()=>{c.i=Math.max(0,c.i-1);c.last=null;go()};
  const advance=(val)=>{const vis=cqVisible();if(val!==undefined){c.a[q.id]=val;c.last={id:q.id,v:val}}else c.last=null;
    if(c.i<vis.length-1){c.i++;go()}else{c.phase='analyze';c.show=true;c.t0=Date.now();render()}};
  document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{let v=b.dataset.a;if(q.id==='mins')v=+v;
    if(q.id==='name'){c.a.name=v;c.last=null;return advance()}
    advance(v)});
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{hap();const [k,l,mn,mx,,df]=q.keys.find(x=>x[0]===b.dataset.step);const cur=c.a[k]??df;c.a[k]=Math.min(mx,Math.max(mn,cur+(+b.dataset.d)));$('#nv_'+k).textContent=c.a[k]});
  if(q&&q.type==='num')q.keys.forEach(([k,,,,,df])=>{if(c.a[k]==null)c.a[k]=df});
  const wd=()=>{const n=(c.a.days||[]).length,h=$('#wdh');if(h)h.textContent=n<2?'Выбери минимум 2 дня':n>6?'Максимум 6 дней: нужен день отдыха':`Выбрано ${n} ${plural(n,['день','дня','дней'])}. ${n===2?'Хватит, чтобы держать форму.':n===3?'Отличный вариант для старта.':n>=5?'Много. Часть дней займёт кардио и отдых.':'Хорошо.'}`;const nx=$('#cnext');if(nx)nx.disabled=n<2||n>6};
  if(q&&q.type==='days'){wd();document.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{hap();const d=+b.dataset.wd,a=c.a.days||(c.a.days=[]);const i=a.indexOf(d);if(i>=0)a.splice(i,1);else a.push(d);a.sort();b.classList.toggle('on',a.includes(d));b.setAttribute('aria-pressed',a.includes(d));wd()})}
  if(q&&q.type==='multi')document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{hap();let a=c.a.limits||(c.a.limits=[]);const k=b.dataset.m;
    if(k==='none')a.length=0;else{const i=a.indexOf(k);if(i>=0)a.splice(i,1);else a.push(k)}
    document.querySelectorAll('[data-m]').forEach(x=>{const on=x.dataset.m==='none'?a.length===0:a.includes(x.dataset.m);x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})});
  if(q&&q.type==='dual')document.querySelectorAll('[data-dual]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{hap();c.a[g.dataset.dual]=b.dataset.dv;g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}));
  const nx=$('#cnext');if(nx&&q)nx.onclick=()=>{if(q.type==='dual'){const miss=q.rows.find(r=>!c.a[r[0]]);if(miss){toast('Выбери вариант в каждой строке');return}}advance(q.type==='num'?true:undefined);};
  if(c.phase==='analyze'){
    const els=[...document.querySelectorAll('.anl')];els.forEach((e,i)=>setTimeout(()=>e.classList.add('on'),250+i*420));
    setTimeout(()=>{if(!S.cq||S.cq.phase!=='analyze')return;
      const a={...c.a};a.days=(a.days||[1,3,5]).slice().sort();a.limits=a.limits||[];a.name=a.name||tgName()||'';
      applyPlan(buildPlan(a));c.phase='reveal';render()},250+els.length*420+300);
  }
  const fin=$('#cfinish');if(fin)fin.onclick=()=>{hap('heavy');S.cq=null;S.tab='plan';S.screen=null;S.ex=null;render()};
}
/* ---------- Неделя по дням ---------- */
function weekdayNow(){return (new Date().getDay()+6)%7+1}
function dateOfWeekday(d){const ws=new Date(weekStart(Date.now()));ws.setDate(ws.getDate()+d-1);return ws.toISOString().slice(0,10)}
const cardioDoneOn=iso=>cardioLog().some(e=>new Date(e.ts).toISOString().slice(0,10)===iso&&e.kind!=='light');
function slotDone(slot,d){const iso=dateOfWeekday(d);return slot.type==='strength'?!!S.done[iso]:slot.type==='cardio'?cardioDoneOn(iso):false}
function weekStrip(p,live=true){
  const now=weekdayNow();
  return `<div class="wstrip" role="list" aria-label="План недели">${[1,2,3,4,5,6,7].map(d=>{const s=p.sched[d],done=live&&slotDone(s,d),past=live&&d<now,cls=['wd',s.type,s.bonus?'bonus':'',done?'done':'',live&&d===now?'now':'',past&&!done&&s.type!=='rest'?'miss':''].join(' ');
    const label={strength:'силовая',cardio:s.bonus?'лёгкая ходьба':'кардио',rest:'отдых'}[s.type];
    return `<div class="${cls}" role="listitem" aria-label="${WD[d-1]}: ${label}${done?', выполнено':''}"><span class="wdn">${WD[d-1]}</span><span class="wdi">${done?ic('check',18):ic(s.type,18)}</span></div>`}).join('')}</div>`;
}
