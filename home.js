/* ===== Главный экран по личному плану ===== */
function planWeek(p){return Math.floor((Date.now()-p.created)/(7*864e5))+1}
function cardioSlot(p,d){
  const wk=planWeek(p),c=cardioFor(p.a,wk),cds=Object.keys(p.sched).filter(k=>p.sched[k].type==='cardio').map(Number).sort();
  if(c.hiit&&((cds.length>=2&&d===cds[cds.length-1])||(cds.length===1&&wk%2===1)))return c.hiit;
  return c.main;
}
function startCardio(preset,label){hap('medium');S.cw={id:preset,i:0,end:Date.now()+FPRESETS[preset].seg[0].sec*1000,acc:{mod:0,hard:0},title:label};S.tab='fit';S.screen=null;S.ex=null;render()}
function missedStrength(p){
  const now=weekdayNow();
  for(let d=1;d<now;d++){const s=p.sched[d];if(s.type==='strength'&&!slotDone(s,d))return {d,s}}
  return null;
}
function todayCard(p){
  const d=weekdayNow(),s=p.sched[d],P=curProg(),wk=planWeek(p);
  if(S.g)return `<div class="card cta"><div class="hint">Ты в процессе</div><h1 style="margin:2px 0 8px">${guideDay(S.g).n}</h1><button class="btn xl" id="gresume">Продолжить тренировку</button></div>`;
  if(s.type==='strength'){
    const D=P.days[s.dayIdx]||P.days[0];
    if(slotDone(s,d))return `<div class="card cta rest"><div class="ok-ic">${ic('check',28)}</div><h1 style="margin:6px 0 2px">Сегодня всё</h1><div class="hint">Мышцы растут на отдыхе. Следующая тренировка: ${nextPlanned(p)}.</div></div>`;
    return `<div class="card cta"><div class="hint">Сегодня · силовая</div><h1 style="margin:2px 0 4px">${D.n}</h1>
     <div class="hint">${D.focus} · ${D.ex.length} ${plural(D.ex.length,['упражнение','упражнения','упражнений'])} · около ${dayMinutes(D)} минут</div>
     <div class="hint" style="margin:6px 0 12px">${D.ex.slice(0,4).map(e=>exName(e.id)).join(' · ')}${D.ex.length>4?' …':''}</div>
     <button class="btn xl" id="gstartnow" data-gstart="${s.dayIdx}">Начать тренировку</button><div class="hint" style="margin-top:8px;text-align:center">Покажу, что делать, и подскажу вес. Считать ничего не нужно.</div></div>`;
  }
  if(s.type==='cardio'){
    const c=cardioSlot(p,d);
    if(slotDone(s,d))return `<div class="card cta rest"><div class="ok-ic">${ic('check',28)}</div><h1 style="margin:6px 0 2px">Кардио сделано</h1><div class="hint">Следующая тренировка: ${nextPlanned(p)}.</div></div>`;
    return `<div class="card cta"><div class="hint">Сегодня · ${s.bonus?'лёгкая ходьба':'кардио'}</div><h1 style="margin:2px 0 4px">${c.label}</h1><div class="hint">${c.min} минут. ${c.preset==='hiit'?'4 раза по 3 минуты тяжело, между ними 2 минуты легко.':'Темп, при котором можешь говорить фразами.'}</div>
     <button class="btn xl" style="margin-top:12px" data-cardio="${c.preset}" data-label="${c.label}">Начать кардио</button></div>`;
  }
  return `<div class="card cta rest"><div class="hint">Сегодня · отдых</div><h1 style="margin:2px 0 4px">День восстановления</h1><div class="hint">${p.a.sleep==='low'?'Ты спишь меньше 6 часов: сон сейчас даст больше, чем ещё одна тренировка.':'Мышцы растут между тренировками. Лёгкая прогулка поможет, но не обязательна.'}</div>
   <button class="btn ghost" style="margin-top:12px" data-cardio="walk" data-label="Лёгкая прогулка">Прогулка 20 минут</button></div>`;
}
function catchUpCard(p){
  if(S.g||p.sched[weekdayNow()].type==='strength')return '';
  if(!Object.keys(S.done).length){const D=curProg().days[0];return `<div class="card"><div class="hint">Можно начать уже сегодня</div><b>${D.n}</b> <span class="hint">· ${D.focus}, около ${dayMinutes(D)} минут</span><button class="btn ghost small" style="margin-top:8px" data-gstart="0">Первая тренировка сейчас</button></div>`}
  const mg=missedStrength(p);if(!mg)return '';
  return `<div class="card"><div class="hint">Пропущено на этой неделе</div><b>${(curProg().days[mg.s.dayIdx]||{n:'Тренировка'}).n}</b> <span class="hint">(${WD[mg.d-1]})</span><button class="btn ghost small" style="margin-top:8px" data-gstart="${mg.s.dayIdx}">Наверстать сегодня</button></div>`;
}
function nextPlanned(p){
  const now=weekdayNow();
  for(let i=1;i<=7;i++){const d=((now-1+i)%7)+1,s=p.sched[d];if(s.type!=='rest')return (i===1?'завтра':WDL[d-1].replace(/ю$/,'у').replace(/у$/,'у'))+', '+(s.type==='strength'?'силовая':'кардио')}
  return 'на следующей неделе';
}
function planDetails(p){
  const P=curProg();
  return `<details class="card"><summary>Весь план</summary>
   ${P.days.map((d,i)=>`<div style="margin-top:10px"><b>${d.n}</b> <span class="hint">· ${d.focus}, ${dayMinutes(d)} мин</span><div class="hint">${d.ex.map(e=>hasAnim(e.id)?`<a href="#" data-ex="${e.id}" style="color:var(--accent);text-decoration:none">${exName(e.id)}</a>`:exName(e.id)).join(' · ')}</div></div>`).join('')}
   <h2 style="margin-top:14px">Почему именно так</h2><ul class="clean">${p.reasons.map(x=>`<li>${x.t}</li>`).join('')}</ul>
   <p class="hint"><b>Как растёт нагрузка:</b> ${plain(P.prog)}</p>
   ${tweaksBlock(p)}<button class="btn ghost small" id="rebuild" style="margin-top:8px">Пересобрать план</button></details>`;
}
function planScreen(){
  if(!S.plan||S.progPick)return legacyPlanScreen();
  const p=S.plan,ws=weeklyStreak(),d=weekdayNow(),sd=Object.keys(p.sched).filter(k=>p.sched[k].type==='strength'),done=Object.keys(p.sched).filter(k=>slotDone(p.sched[k],+k)&&p.sched[k].type!=='rest').length,total=Object.values(p.sched).filter(s=>s.type!=='rest').length;
  const name=(p.a.name||'').trim();
  const dt=new Date().toLocaleDateString((typeof LANG!=='undefined'&&LANG==='en')?'en-US':'ru-RU',{weekday:'long',day:'numeric',month:'long'});
  return `${enBanner()}<div class="headrow"><span class="eyebrow">${dt}</span><span class="streak" title="Серия недель подряд">${ws.n} ${plural(ws.n,['неделя','недели','недель'])}</span></div>
  <div class="hello rvw" role="heading" aria-level="2">${greeting().replace(/!$/,'')}</div>
  ${adaptBanners()}${trialBanner()}
  <div class="rv">${todayCard(p)}</div>${catchUpCard(p)}${checkinCard(p)}<div class="rv">${coachCard()}</div>
  <h2 class="rv">Эта неделя</h2>
  <div class="card rv">${weekStrip(p,true)}<div class="hint" style="margin-top:12px">${done} из ${total} занятий${ws.n?`. Серия: ${ws.n} ${plural(ws.n,['неделя','недели','недель'])} подряд.${ws.frozen?' Один пропуск прощён.':''}`:`. Выполни ${weekNeed()} ${plural(weekNeed(),['тренировку','тренировки','тренировок'])}, чтобы начать серию.`}</div></div>
  <h2 class="rv">Цели</h2>
  <div class="card grp rv">${questCard()}${challengeCard()}${fitCard()}</div>
  <h2>План</h2>
  ${planDetails(p)}${pauseButton()}
  <div class="quote">${quoteOfDay()[1]}</div>`;
}
function bindHome(){
  document.querySelectorAll('[data-ex]').forEach(a=>a.onclick=e=>{e.preventDefault();hap();S.ex=a.dataset.ex;render()});
  document.querySelectorAll('[data-gstart]').forEach(x=>x.onclick=()=>{hap('medium');startGuide(curProg().id,+x.dataset.gstart)});
  document.querySelectorAll('[data-cardio]').forEach(x=>x.onclick=()=>startCardio(x.dataset.cardio,x.dataset.label));
  const gr=$('#gresume');if(gr)gr.onclick=()=>{hap();S.screen='guide';render()};
  document.querySelectorAll('[data-go]').forEach(c=>c.onclick=()=>{hap();S.tab=c.dataset.go;render()});
  const rb=$('#rebuild');if(rb)rb.onclick=()=>{if(!confirm('Пересобрать план? История тренировок сохранится.'))return;S.cq={i:0,a:JSON.parse(JSON.stringify(S.plan.a)),welcomed:true,show:true};S.level=null;render()};
  bindAdapt();bindCheckin();
  const cx=$('#chalx');if(cx)cx.onclick=()=>{const c=incomingChallenge();if(c){store.set('chal',{...c,hidden:true});render()}};
  const eb=$('#enbnx');if(eb)eb.onclick=()=>{store.set('enbn',true);$('#enbn').remove()};
  const tp=$('#paybtn');if(tp)tp.onclick=()=>openPaywall();
}
function bindPlan(){if(!S.plan||S.progPick)bindPlanLegacy();else bindHome()}
function trialBanner(){return typeof entBanner==='function'?entBanner():''}
