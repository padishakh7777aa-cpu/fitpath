/* ===== Наставник: сообщения и подсказки по твоим данным =====
   Это правила, а не живой человек и не нейросеть: сообщение выбирается по приоритету из твоих записей,
   и под каждым написано, на каких данных оно основано. */
const ruN=(n,f)=>plural(n,f);
const nameOf=()=>{const n=(S.plan&&S.plan.a&&S.plan.a.name)||'';return n.trim()};
const hi=()=>{const n=nameOf();return n?n+', ':''};
function weightTrend(){
  const bw=S.bw||store.get('bw',{}),ks=Object.keys(bw).sort();if(ks.length<2)return null;
  const t=k=>new Date(k+'T12:00:00').getTime(),last=ks[ks.length-1],from=ks.filter(k=>t(last)-t(k)>=7*864e5&&t(last)-t(k)<=28*864e5)[0];
  if(!from)return null;const weeks=(t(last)-t(from))/(7*864e5),pct=(bw[last]-bw[from])/bw[from]*100/weeks;
  return {pct:Math.round(pct*100)/100,from:bw[from],to:bw[last],weeks:Math.round(weeks*10)/10};
}
function sessionStats(day){ // подходы и тоннаж за день (ts в этот день)
  let sets=0,ton=0,hard=0;Object.values(S.log).forEach(a=>a.forEach(e=>{if(e.ts&&localISO(new Date(e.ts))===day){sets++;ton+=e.w*e.r;if(e.fb==='hard')hard++}}));return {sets,ton,hard};
}
function coachNote(){
  const p=S.plan,ws=weeklyStreak(),gap=gapDays(),n=hi();
  if(activePause())return {t:'Отдыхай без чувства вины',x:`${n}пауза включена: серия не сгорит. Когда будешь готов, начни с самой короткой тренировки.`,why:'Основано на: включённая пауза.'};
  const td=today(),st=sessionStats(td);
  if(S.done[td]&&st.sets>=3){
    const prev=Object.keys(S.done).filter(d=>d<td).sort().pop(),ps=prev?sessionStats(prev):null;
    const cmp=ps&&ps.ton>0?`${st.ton>=ps.ton?'Больше':'Меньше'}, чем в прошлый раз (${(ps.ton/1000).toFixed(1).replace('.',',')} т).`:'';
    const feel=st.hard/st.sets>=.4?' Много подходов дались тяжело: сегодня ешь и спи хорошо, завтра без геройства.':' Хорошая работа: теперь восстановление.';
    return {t:'Итог тренировки',x:`${n}${st.sets} ${ruN(st.sets,['подход','подхода','подходов'])}, ${(st.ton/1000).toFixed(1).replace('.',',')} т. ${cmp}${feel}`,why:'Основано на: твоих записях за сегодня.'};
  }
  if(gap>=14)return {t:'С возвращением',x:`${n}не было тренировок ${gap} ${ruN(gap,['день','дня','дней'])}. Первую сделаем мягче: веса ниже на ${Math.round((1-returnFactor())*100)}%, без рекордов. Главное снова начать.`,why:'Основано на: паузе между тренировками.'};
  if(p){
    const now=weekdayNow(),y=now>1?now-1:7,ys=p.sched[y];
    if(ys&&ys.type==='strength'&&!slotDone(ys,y)&&now>1&&p.sched[now].type!=='strength'){
      const tip=p.a.barrier==='time'?'Если не хватает времени, сделай короткую версию: только первые три упражнения.':'Не страшно: просто сделай её сегодня, неделя от этого не рухнет.';
      return {t:'Вчера не получилось',x:`${n}ничего страшного. ${tip}`,why:'Основано на: плане недели и вашей отметке о том, что мешало раньше.'};
    }
  }
  const wt=weightTrend();
  if(wt&&p&&p.goalKey==='cut'){
    const x=wt.pct<=-1.1?`вес падает быстро (${String(wt.pct).replace('.',',')}% в неделю). Для сохранения мышц безопаснее 0,5–1%: добавь немного еды и не урезай белок.`:wt.pct<=-0.3?`темп ${String(wt.pct).replace('.',',')}% в неделю укладывается в рекомендуемые 0,5–1%. Так и держи.`:`вес почти не меняется за ${wt.weeks} ${ruN(Math.round(wt.weeks),['неделю','недели','недель'])}. Проверь, сколько реально ешь, и добавь ходьбы.`;
    return {t:'Вес и цель',x:`${n}${x}`,why:`Основано на: записях веса (${wt.from} → ${wt.to} кг) и обзоре Helms 2014 о темпе похудения.`};
  }
  if(ws.n>=8)return {t:'Два месяца подряд',x:`${n}${ws.n} недель регулярности. Это важнее любого отдельного рекорда.`,why:'Основано на: серии недель.'};
  if(ws.n>=4)return {t:'Месяц стабильности',x:`${n}${ws.n} ${ruN(ws.n,['неделя','недели','недель'])} подряд. Привычка уже держится: можно спокойно прибавлять вес по подсказкам.`,why:'Основано на: серии недель.'};
  if(p&&p.a.barrier==='motivation')return {t:'Маленькая цель на сегодня',x:`${n}не надо думать про всю неделю. Сделай первое упражнение, а дальше решишь сам.`,why:'Основано на: вашем ответе, что раньше пропадала мотивация.'};
  if(p&&p.a.barrier==='know')return {t:'Не знаешь, как правильно?',x:`${n}в каждом упражнении есть анимация и шаги. Открой «Как делать правильно» перед первым подходом.`,why:'Основано на: вашем ответе, что не знали, как правильно.'};
  if(p&&p.a.barrier==='injury')return {t:'Про безопасность',x:`${n}первый подход всегда лёгкий. Боль в суставе: остановись и замени упражнение.`,why:'Основано на: вашем ответе, что боялись травм.'};
  if(p&&p.a.sleep==='low')return {t:'Про сон',x:`${n}ты спишь меньше 6 часов. Несколько коротких ночей снижают силу в базовых движениях, поэтому сегодня без рекордов.`,why:'Основано на: ответе о сне и обзоре Knowles 2018.'};
  return {t:'Совет дня',x:`${n}${quoteOfDay()[1]}`,why:'Основано на: общем совете, персональных данных пока мало.'};
}
function coachCard(){
  const c=coachNote();
  return `<div class="card coach"><div class="eyebrow">Наставник</div><b style="display:block;margin:6px 0 4px">${c.t}</b><div>${c.x}</div><div class="hint" style="margin-top:8px;font-size:12px">${c.why}</div></div>`;
}
/* ---------- Подсказка внутри тренировки ---------- */
const CUE_LIMITS={knees:[['squat','legpress','lunge','bridge','hipthrust'],'Колени идут по линии носков, без рывков в нижней точке.'],shoulders:[['bench','incline','ohp','lateral','pushup','dips'],'Лопатки вместе и вниз, плечи от ушей. Боль в плече: стоп.'],back:[['deadlift','rdl','row','squat','hipthrust'],'Спина нейтральная, движение идёт от таза. Боль в пояснице: снизь вес.']};
function lastSession(k){
  const a=(S.log[k]||[]).filter(x=>x.ts);if(!a.length)return null;
  const day=localISO(new Date(a[a.length-1].ts)),sets=a.filter(x=>localISO(new Date(x.ts))===day);
  return {day,sets,w:Math.max(...sets.map(x=>x.w)),hard:sets.some(x=>x.fb==='hard'),reps:sets.map(x=>x.r)};
}
function coachCue(e,k,s,g){
  if(s.t==='warm'||s.si>0)return '';
  const ls=lastSession(k),pr=parseR(e.r),n=hi();let msg='';
  if(!ls)msg=`${n}первый раз в этом упражнении: цель — чистая техника. Возьми вес, с которым останется запас 3 повтора.`;
  else{const same=ls.reps.join(', ');
    if(isBW(e,k))msg=`В прошлый раз: ${same} повторов. Сегодня добавь хотя бы 1 повтор или замедли опускание.`;
    else if(ls.hard)msg=`В прошлый раз ${fw(ls.w)} кг дались тяжело (${same}). Сегодня вес чуть ниже: цель — чистые повторы.`;
    else if(ls.sets.every(x=>x.r>=pr.hi))msg=`В прошлый раз ${fw(ls.w)} кг × ${same}: все повторы закрыты с запасом. Сегодня вес чуть выше.`;
    else msg=`В прошлый раз ${fw(ls.w)} кг × ${same}. Сегодня цель — больше повторов с тем же весом.`;}
  const lim=(S.plan&&S.plan.a.limits||[]).map(l=>CUE_LIMITS[l]).find(x=>x&&x[0].includes(k));
  if(lim)msg+=' '+lim[1];
  if(S.plan&&S.plan.a.sleep==='low'&&g&&g.i<4)msg+=' Ты мало спишь: не гонись за рекордом.';
  return msg?`<div class="coachcue"><b>Наставник</b> ${msg}</div>`:'';
}
