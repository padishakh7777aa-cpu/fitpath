/* ===== Физические качества: здоровый минимум, кардио, тесты, что и как тренируется =====
   Принцип: приложение развивает не только мышцы, но и выносливость, силу, баланс.
   Нормативов по возрасту здесь нет (надёжного источника я не нашёл): тесты сравнивают тебя с тобой. */
SRC.who2020={t:'Bull FC и др. World Health Organization 2020 guidelines on physical activity and sedentary behaviour. Br J Sports Med, 2020.',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/'};
SRC.strmort={t:'Метаанализ когортных исследований: мышечная сила (хват, разгибание колена) и смертность (38 исследований, около 2 млн человек).',u:'https://link.springer.com/article/10.1007/s10654-018-0384-x',n:'наблюдательные данные'};
SRC.crfstr={t:'Сочетание кардиореспираторной формы и мышечной силы и риск смерти (когорта UK Biobank, около 70 900 взрослых).',u:'https://pubmed.ncbi.nlm.nih.gov/29594847/',n:'наблюдательные данные'};
SRC.milanovic2015={t:'Milanović Z и др. Effectiveness of high-intensity interval training (HIT) and continuous endurance training for VO2max improvements: a systematic review and meta-analysis of controlled trials. Sports Med, 2015.',u:'https://link.springer.com/10.1007/s40279-015-0365-0'};
SRC.wen2019={t:'Wen D и др. Effects of different protocols of high intensity interval training for VO2max improvements in adults: a meta-analysis of randomised controlled trials. J Sci Med Sport, 2019.',u:'https://pubmed.ncbi.nlm.nih.gov/30733142/'};
SRC.lesinski2015={t:'Lesinski M и др. Effects of balance training on balance performance in healthy older adults: a systematic review and meta-analysis. Sports Med, 2015.',u:'https://pubmed.ncbi.nlm.nih.gov/26325622/'};
SRC.power2022={t:'Сравнение силовой тренировки на мощность и традиционной силовой у пожилых: систематический обзор и метаанализ (20 исследований, 2022).',u:'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9096601/'};

const FIT=[
 {id:'min',ico:'🌍',t:'Минимум для здоровья',grade:'strong',
  find:['ВОЗ 2020: взрослым не менее 150–300 минут умеренной активности в неделю или 75–150 минут интенсивной (или их сочетание).','Силовая активность для всех возрастов (по моим сведениям, не реже 2 дней в неделю при умеренной и более высокой нагрузке: этот пункт в найденных выдержках я не смог сверить).','Меньше сидеть: любая замена сидения активностью, даже лёгкой, полезна, порог точно не определён.'],
  use:['Силовые 2–4 раза в неделю уже есть в твоей программе.','Добавь кардио: быстрая ходьба, бег, велосипед. Минуты на экране считаются: интенсивные идут за двойные.'],
  limits:['Это рекомендации для здоровья, а не программа для спортивного результата.'],src:['who2020']},
 {id:'strength',ico:'🏋️',t:'Сила и долголетие',grade:'moderate',
  find:['Метаанализ 38 исследований (около 2 млн человек): более сильный хват был связан с меньшим риском смерти (HR 0,69), сила разгибания колена тоже (HR 0,86).','В когорте UK Biobank сочетание высокой выносливости и силы давало наименьший риск (HR 0,53).'],
  use:['Тренируй и силу, и выносливость, а не что-то одно.'],
  limits:['Это наблюдательные данные: они показывают связь, а не доказывают, что рост силы продлевает жизнь.','Сила может быть и признаком общего здоровья.'],src:['strmort','crfstr']},
 {id:'hiit',ico:'🫀',t:'Выносливость: интервалы или ровный темп',grade:'moderate',
  find:['Метаанализ 28 исследований (Milanović 2015): и интервальная, и ровная тренировка заметно повышают VO2max у здоровых взрослых, у интервальной прирост больше.','Метаанализ 2019 (Wen): сильнее эффект был у длинных интервалов (от 2 минут), при общем времени от 15 минут и сроке 4–12 недель и более.','Другие метаанализы не нашли значимой разницы с умеренной непрерывной тренировкой, так что результаты неоднородны.'],
  use:['1–2 раза в неделю интервалы: 3–4 минуты тяжело, 2–3 минуты легко, 4 повтора.','Остальное кардио в удобном умеренном темпе: можешь говорить целыми фразами.'],
  limits:['Эффект сильно зависит от протокола; интенсивные интервалы тяжелее для суставов и сердца: при болезни сердца и более 40 лет сначала к врачу.'],src:['milanovic2015','wen2019']},
 {id:'balance',ico:'🧘',t:'Баланс',grade:'moderate',
  find:['Метаанализ (Lesinski 2015, пожилые): тренировка баланса улучшает статический и динамический баланс; самые эффективные протоколы около 11–12 недель по 3 занятия в неделю.','Для молодых данные я не нашёл. Обзор 2023 говорит, что сила и баланс заметно снижаются между 40 и 60 годами.'],
  use:['Раз в несколько недель делай тест стойки на одной ноге и следи за своим результатом.','Простая практика: чистишь зубы, стоя на одной ноге (по моему совету, не по исследованию).'],
  limits:['Исследования в основном на пожилых.'],src:['lesinski2015']},
 {id:'power',ico:'⚡',t:'Мощность, подвижность',grade:'opinion',
  find:['У здоровых пожилых силовая тренировка на скорость давала небольшое преимущество по физической функции над обычной силовой (метаанализ 2022, 20 исследований, уверенность низкая).','Систематических обзоров по спринтам, прыжкам и растяжке для функции здоровых взрослых я не нашёл.'],
  use:['Не заставляй себя прыгать или растягиваться «по науке»: данных мало. Если нравится, делай по самочувствию.','В силовых упражнениях поднимай вес энергично, опускай под контролем: это безопасно и согласуется с данными про темп.'],
  limits:['Данные для молодых взрослых не найдены.'],src:['power2022']}
];
/* ---------- Данные ---------- */
const cardioLog=()=>store.get('cardio',[]);
// ВОЗ: 75 минут интенсивной активности приравниваются к 150 минутам умеренной
const eqMin=e=>e.kind==='hard'?e.min*2:e.kind==='mod'?e.min:0;
function cardioWeekEq(){const ws=weekStart(Date.now());return Math.round(cardioLog().filter(e=>weekStart(e.ts)===ws).reduce((s,e)=>s+eqMin(e),0))}
function cardioWeekCount(){const ws=weekStart(Date.now());return cardioLog().filter(e=>weekStart(e.ts)===ws).length}
function addCardio(min,kind){if(!(min>0))return;const a=cardioLog();a.push({ts:Date.now(),min:Math.round(min*10)/10,kind});store.set('cardio',a)}
const FPRESETS={
 walk:{n:'Быстрая ходьба',ico:'🚶',d:'20 минут умеренно: дыхание учащённое, но можешь говорить фразами',seg:[{n:'Быстрый шаг',sec:1200,kind:'mod'}]},
 easy:{n:'Ровное кардио',ico:'🏃',d:'30 минут в разговорном темпе',seg:[{n:'Ровный темп',sec:1800,kind:'mod'}]},
 hiit:{n:'Интервалы 4×3',ico:'🔥',d:'4 раза по 3 минуты тяжело, между ними 2 минуты легко',seg:[{n:'Разминка, легко',sec:300,kind:'light'},...[0,1,2,3].flatMap(i=>[{n:`Тяжело ${i+1}/4`,sec:180,kind:'hard'},{n:'Восстановление, легко',sec:i<3?120:420,kind:'light'}])]}
};
const FTESTS=[
 {id:'pushup',ico:'💪',t:'Отжимания подряд',type:'count',how:'Сколько раз отожмёшься с хорошей техникой без пауз. Тяжело с пола: от скамьи или с колен, но всегда одним и тем же способом.'},
 {id:'sts',ico:'🪑',t:'Вставания со стула за 30 секунд',type:'count',how:'Сядь на стул без подлокотников, руки на груди. Считай, сколько раз полностью встанешь за 30 секунд.'},
 {id:'plank',ico:'🧱',t:'Планка',type:'time',how:'Держи ровную линию тела на предплечьях. Остановись, когда таз начнёт проваливаться.'},
 {id:'bal',ico:'🦩',t:'Стойка на одной ноге',type:'time',how:'Стой на одной ноге с открытыми глазами, руки на поясе. Время до касания пола второй ногой или смены позы.'}
];
const ftLog=id=>(store.get('ftests',{})[id]||[]);
function ftSave(id,v){const all=store.get('ftests',{});(all[id]=all[id]||[]).push({ts:Date.now(),v});store.set('ftests',all)}
function ftSummary(id){
  const a=ftLog(id);if(!a.length)return 'Пока нет записей.';
  const last=a[a.length-1].v,first=a[0].v,best=Math.max(...a.map(x=>x.v)),u=FTESTS.find(t=>t.id===id).type==='time'?' с':'';
  const d=a.length>1?last-first:null;
  return `Последний: <b>${last}${u}</b> · лучший: ${best}${u}${d!=null?` · с первого раза: ${d>=0?'+':''}${d}${u}`:''}`;
}
/* ---------- Экран ---------- */
function minBars(){
  const sd=doneInWeek(weekStart(Date.now())),ce=cardioWeekEq(),sp=Math.min(100,Math.round(sd/2*100)),cp=Math.min(100,Math.round(ce/150*100));
  return `<div class="lvlrow"><span>🏋️ Силовые дни</span><b>${sd} из 2</b><div class="bar"><i style="width:${sp}%"></i></div></div>
   <div class="lvlrow"><span>🫀 Активность (мин. умеренной)</span><b>${ce} из 150</b><div class="bar"><i style="width:${cp}%"></i></div></div>`;
}
function fitCard(){ // компактная карточка для главного экрана
  return `<div class="card click" data-go="fit"><div class="row sb"><b>🌍 Минимум для здоровья</b><span class="hint">открыть</span></div>${minBars()}</div>`;
}
function fitScreen(){
  const cw=S.cw;
  const timer=cw?`<div class="card cta" id="cwbox" style="text-align:center"><div class="hint" id="cwname"></div><div id="cwtime" style="font-size:44px;font-weight:800"></div><div class="hint" id="cwnext"></div><button class="btn ghost small" id="cwstop" style="margin-top:8px">Завершить и записать</button></div>`:'';
  return `<h1>Моя форма</h1>
  <p class="hint">Приложение развивает силу, мышцы, выносливость и баланс, а не только вес на штанге.</p>
  <div class="card"><b>🌍 Минимум для здоровья на этой неделе</b>${minBars()}<div class="hint" style="margin-top:6px">По рекомендациям ВОЗ. Интенсивные минуты идут за двойные.</div></div>
  ${timer}
  <h2>Кардио</h2>
  ${cw?'':Object.entries(FPRESETS).map(([id,p])=>`<div class="card click row" data-cw="${id}" style="gap:14px"><div style="font-size:28px">${p.ico}</div><div><b>${p.n}</b><div class="hint">${p.d}</div></div></div>`).join('')}
  <div class="card"><b>Записать вручную</b><div class="hint">Уже позанимался? Добавь одним нажатием.</div>
   <div class="seg" id="cm" style="margin-top:8px">${[[15,'mod'],[30,'mod'],[45,'mod'],[15,'hard'],[30,'hard']].map(([m,k])=>`<button data-m="${m}" data-k="${k}">${m} мин ${k==='hard'?'тяжело':'умеренно'}</button>`).join('')}</div></div>
  <h2>Тесты формы</h2>
  <p class="hint">Повторяй раз в 4 недели. Нормативов по возрасту здесь нет, так что сравнивай себя с собой.</p>
  ${FTESTS.map(t=>`<div class="card" data-t="${t.id}"><div class="row sb"><b>${t.ico} ${t.t}</b></div><div class="hint">${t.how}</div><div class="hint" style="margin:6px 0" id="ts_${t.id}">${ftSummary(t.id)}</div>
   ${t.type==='count'?`<div class="row" style="gap:8px"><button class="btn ghost small" data-st="${t.id}" data-d="-1" aria-label="Минус один">−1</button><b id="tv_${t.id}" style="min-width:36px;text-align:center">${(ftLog(t.id).slice(-1)[0]||{v:10}).v}</b><button class="btn ghost small" data-st="${t.id}" data-d="1" aria-label="Плюс один">+1</button><button class="btn ghost small" data-st="${t.id}" data-d="5" aria-label="Плюс пять">+5</button><button class="btn small" data-save="${t.id}">Записать</button></div>`
    :`<div class="row" style="gap:8px"><b id="tv_${t.id}" style="min-width:56px">0 с</b><button class="btn small" data-sw="${t.id}">▶ Старт</button></div>`}</div>`).join('')}
  <h2>Что и как тренируется</h2>
  ${FIT.map(m=>`<details class="card"><summary>${m.ico} ${m.t} ${gradeTag(m.grade)}<span class="sub">${m.use[0]}</span></summary>
   <b>Что показывают исследования</b><ul>${m.find.map(t=>`<li>${t}</li>`).join('')}</ul><b>Как использовать</b><ul>${m.use.map(t=>`<li>${t}</li>`).join('')}</ul>
   <b>Ограничения</b><ul class="hint">${m.limits.map(t=>`<li>${t}</li>`).join('')}</ul><b>Источники</b>${srcList(m.src)}</details>`).join('')}
  <div class="hint">Если при нагрузке появляется боль в груди, головокружение или одышка, остановись и обратись к врачу.</div>`;
}
let _sw=null;
function bindFit(){
  const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  document.querySelectorAll('[data-cw]').forEach(c=>c.onclick=()=>{hap('medium');const p=FPRESETS[c.dataset.cw];
    S.cw={id:c.dataset.cw,i:0,end:Date.now()+p.seg[0].sec*1000,acc:{mod:0,hard:0}};beep(880,.15);render()});
  document.querySelectorAll('#cm button').forEach(b=>b.onclick=()=>{hap();addCardio(+b.dataset.m,b.dataset.k);toast('Записано');render()});
  document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{hap();const e=$('#tv_'+b.dataset.st);e.textContent=Math.max(0,+e.textContent+ +b.dataset.d)});
  document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{const id=b.dataset.save,v=+$('#tv_'+id).textContent;ftSave(id,v);hap('medium');toast('Записано');$('#ts_'+id).innerHTML=ftSummary(id)});
  document.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.sw;hap();
    if(_sw&&_sw.id===id){clearInterval(_sw.i);const v=Math.round((Date.now()-_sw.t0)/1000);_sw=null;ftSave(id,v);b.textContent='▶ Старт';$('#ts_'+id).innerHTML=ftSummary(id);toast('Записано: '+v+' с');return}
    if(_sw){clearInterval(_sw.i);_sw=null}
    _sw={id,t0:Date.now()};b.textContent='■ Стоп';const tv=$('#tv_'+id);
    _sw.i=setInterval(()=>{tv.textContent=Math.round((Date.now()-_sw.t0)/1000)+' с'},250)});
  if(S.cw){
    const p=FPRESETS[S.cw.id],cw=S.cw;
    const finish=()=>{if(cw.acc.mod)addCardio(cw.acc.mod/60,'mod');if(cw.acc.hard)addCardio(cw.acc.hard/60,'hard');S.cw=null;hap('heavy');toast('Кардио записано');render()};
    const tick=()=>{
      let left=Math.ceil((cw.end-Date.now())/1000);
      while(left<=0){const sg=p.seg[cw.i];if(sg.kind!=='light')cw.acc[sg.kind]+=sg.sec;cw.i++;
        if(cw.i>=p.seg.length){clearInterval(S._tick);S._tick=null;finish();return}
        cw.end+=p.seg[cw.i].sec*1000;left=Math.ceil((cw.end-Date.now())/1000);beep(cw.i%2?1040:660,.25);try{navigator.vibrate&&navigator.vibrate(200)}catch(e){}hap('medium')}
      const sg=p.seg[cw.i],nx=p.seg[cw.i+1];
      $('#cwname').textContent=sg.n+(sg.kind==='hard'?' 🔥':'');$('#cwtime').textContent=fmt(left);$('#cwnext').textContent=nx?'Дальше: '+nx.n:'Последний этап';
    };
    $('#cwstop').onclick=()=>{clearInterval(S._tick);S._tick=null;const sg=p.seg[cw.i];if(sg.kind!=='light'){cw.acc[sg.kind]+=Math.max(0,sg.sec-Math.max(0,Math.ceil((cw.end-Date.now())/1000)))}finish()};
    S._tick=setInterval(tick,250);tick();
  }
}
