/* ===== Адаптация плана, разбор недели, меню и покупки, вызов другу, импорт и экспорт ===== */
SRC.hayden2021={t:'Hayden JA и др. Exercise therapy for chronic low back pain. Cochrane Database Syst Rev, 2021 (249 исследований, 24 486 участников).',u:'https://pubmed.ncbi.nlm.nih.gov/34580864/'};
SRC.roberts2020={t:'Roberts BM, Nuckols G, Krieger JW. Sex differences in resistance training: a systematic review and meta-analysis. J Strength Cond Res, 2020.',u:'https://pubmed.ncbi.nlm.nih.gov/32218059/'};
SRC.menstrual2023={t:'Colenso-Semple LM и др. Current evidence shows no influence of women\'s menstrual cycle phase on acute strength performance or adaptations to resistance exercise training. Front Sports Act Living, 2023.',u:'https://www.frontiersin.org/articles/10.3389/fspor.2023.1054542'};
SRC.detrain2022={t:'Effects of detraining on muscle strength and hypertrophy induced by resistance training: a systematic review. Muscles, 2022.',u:'https://www.mdpi.com/2813-0413/1/1/1'};
SRC.lbm50={t:'Influence of resistance exercise on lean body mass in aging adults: a meta-analysis (50+, 2011).',u:'https://pubmed.ncbi.nlm.nih.gov/20543750/'};
SRC.str50={t:'Resistance exercise for muscular strength in older adults: a meta-analysis (2010).',u:'https://pubmed.ncbi.nlm.nih.gov/20385254/'};

/* ---------- Пауза (отпуск, болезнь) ---------- */
const pauses=()=>store.get('pauses',[]);
function activePause(){const n=Date.now();return pauses().find(p=>p.from<=n&&n<=p.until)||null}
function weekPaused(ws){return pauses().some(p=>p.from<ws+WEEK&&p.until>=ws)}
function startPause(days){const a=pauses();a.push({from:Date.now(),until:Date.now()+days*864e5});store.set('pauses',a)}
function endPause(){const ap=activePause();if(!ap)return;store.set('pauses',pauses().map(p=>p.from===ap.from?{...p,until:Date.now()-1}:p))}
/* ---------- Возвращение после перерыва ---------- */
function gapDays(){const ks=Object.keys(S.done).sort();if(!ks.length)return 0;return Math.floor((Date.now()-new Date(ks[ks.length-1]+'T12:00:00').getTime())/864e5)}
// Осторожный старт после перерыва: практика, прямых данных о нужном проценте нет
function returnFactor(){if(activePause())return 1;const g=gapDays();return g>=28?.8:g>=14?.9:1}
/* ---------- Усталость: по оценкам «тяжело» ---------- */
function recentSessions(n){
  const by={};Object.values(S.log).forEach(a=>a.forEach(e=>{if(!e.ts)return;const k=new Date(e.ts).toDateString();(by[k]=by[k]||{ts:e.ts,sets:0,hard:0}).sets++;if(e.fb==='hard')by[k].hard++}));
  return Object.values(by).sort((a,b)=>b.ts-a.ts).slice(0,n);
}
// Две последние тренировки подряд с долей «тяжело» от 40% и выше: на дополнительных упражнениях на 1 подход меньше
function needLighter(){const s=recentSessions(2);return s.length===2&&s.every(x=>x.sets>=4&&x.hard/x.sets>=.4)}
function adaptBanners(){
  const out=[],ap=activePause();
  if(ap)out.push(`<div class="card" style="border-color:var(--accent)"><b>Пауза до ${new Date(ap.until).toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}</b><div class="hint">Серия не сгорит, недели на паузе не засчитываются как пропуск.</div><button class="btn ghost small" id="endpause" style="margin-top:8px">Вернуться к тренировкам</button></div>`);
  else{
    const g=gapDays(),rf=returnFactor();
    if(rf<1)out.push(`<div class="warnbox"><b>С возвращением!</b> Перерыв ${g} ${plural(g,['день','дня','дней'])}. Первую тренировку начни с весов на ${Math.round((1-rf)*100)}% ниже: так мягче для суставов и техники. Это осторожная практика, строгих данных о нужном проценте нет.</div>`);
    if(needLighter())out.push(`<div class="warnbox"><b>Две тренировки подряд были тяжёлыми.</b> Сегодня на дополнительных упражнениях на 1 подход меньше. Если станет легче, вернём обычный объём.</div>`);
  }
  return out.join('');
}
function pauseButton(){return activePause()?'':`<details class="card"><summary>Отпуск или болезнь</summary><div class="hint" style="margin:6px 0">Поставь паузу: серия и недели не пострадают.</div><div class="seg" id="pz">${[[7,'1 неделя'],[14,'2 недели'],[28,'4 недели']].map(([d,t])=>`<button data-d="${d}">${t}</button>`).join('')}</div></details>`}
function bindAdapt(){
  const e=$('#endpause');if(e)e.onclick=()=>{hap();endPause();render()};
  document.querySelectorAll('#pz button').forEach(b=>b.onclick=()=>{hap('medium');startPause(+b.dataset.d);toast('Пауза включена');render()});
}
/* ---------- Разбор недели ---------- */
function sessionsByEx(k){
  const by={};(S.log[k]||[]).forEach(e=>{if(!(e.w>0))return;const d=e.ts?new Date(e.ts).toDateString():e.d;(by[d]=by[d]||{ts:e.ts||0,v:0}).v=Math.max(by[d].v,e1rm(e.w,e.r))});
  return Object.values(by).sort((a,b)=>a.ts-b.ts);
}
function stalledExercises(){
  const out=[];Object.keys(S.log).forEach(k=>{const s=sessionsByEx(k);if(s.length<4)return;
    const last=s.slice(-3),before=Math.max(...s.slice(0,-3).map(x=>x.v));
    if(Math.max(...last.map(x=>x.v))<=before*1.0001)out.push(k)});
  return out;
}
function weekReview(){
  const ws=weekStart(Date.now()),cur=weekStats(ws),prev=weekStats(ws-WEEK),freq=curProg().freq,items=[];
  let hard=0,sets=0;Object.values(S.log).forEach(a=>a.forEach(e=>{if(e.ts&&weekStart(e.ts)===ws){sets++;if(e.fb==='hard')hard++}}));
  const prs=[];Object.keys(S.log).forEach(k=>{let m=0;S.log[k].forEach(e=>{const v=e1rm(e.w,e.r);if(e.ts&&weekStart(e.ts)===ws&&m&&v>m*1.0001&&!prs.includes(k))prs.push(k);if(v>m)m=v})});
  const stalled=stalledExercises(),ce=cardioWeekEq();
  items.push({ico:cur.days>=freq?'✅':'📅',t:`Тренировок: ${cur.days} из ${freq} по плану.`});
  if(prev.ton&&cur.ton)items.push({ico:cur.ton>=prev.ton?'📈':'📉',t:`Тоннаж ${(cur.ton/1000).toFixed(1)} т (на прошлой неделе ${(prev.ton/1000).toFixed(1)} т).`});
  if(prs.length)items.push({ico:'🏆',t:'Рекорды: '+prs.map(exName).join(', ')+'.'});
  if(stalled.length)items.push({ico:'⏸',t:'Стоят 3 тренировки подряд: '+stalled.map(exName).join(', ')+'.'});
  if(sets>=4)items.push({ico:hard/sets>=.4?'🥵':'🙂',t:`Оценка «тяжело»: ${Math.round(hard/sets*100)}% подходов.`});
  items.push({ico:ce>=150?'✅':'🫀',t:`Активность: ${ce} из 150 минут (минимум ВОЗ).`});
  // одна главная рекомендация, по приоритету
  let rec;
  if(cur.days===0)rec='На этой неделе тренировок пока нет. Начни с самой короткой: даже одна сохранит привычку.';
  else if(sets>=4&&hard/sets>=.4)rec='Много подходов было тяжёлыми: проверь сон и питание, а на ближайшей тренировке сделай на 1 подход меньше на дополнительных упражнениях.';
  else if(stalled.length)rec='Если упражнение стоит 3 тренировки, сначала проверь сон, белок и калории. Затем либо добавь 1 подход, либо снизь вес на 5–10% и расти заново. Это практика, а не доказанный приём.';
  else if(cur.days<weekNeed())rec=`Чтобы неделя зашла в серию, нужно ${weekNeed()} ${plural(weekNeed(),['тренировка','тренировки','тренировок'])}.`;
  else if(ce<60)rec='Добавь 1–2 кардио по 20–30 минут в «Моей форме»: сила и выносливость вместе лучше связаны со здоровьем (наблюдательные данные).';
  else rec='Неделя идёт хорошо. Держи темп и не торопись прибавлять сверх плана.';
  return {items,rec};
}
function reviewCard(){
  if(typeof isPlus==='function'&&!isPlus())return lockCard('Разбор недели');
  const r=weekReview();
  return `<div class="card"><b>Разбор недели</b><ul style="list-style:none;padding:0;margin:8px 0">${r.items.map(i=>`<li>${i.t}</li>`).join('')}</ul>
   <div class="warnbox" style="margin:0"><b>Что сделать:</b> ${r.rec}</div></div>`;
}
/* ---------- Меню на неделю и список покупок ---------- */
// Пищевая ценность на 100 г: белок, углеводы, жиры. Значения округлены по справочным таблицам, на упаковке могут отличаться
const MENU_FOODS={
 meat:[['куриная грудка (сырая)',23,0,2],['индейка филе (сырое)',22,0,2],['говядина постная (сырая)',21,0,6],['треска / тунец (сырая)',18,0,1]],
 veg:[['тофу',8,2,5],['чечевица (сухая)',25,60,1],['нут (сухой)',19,61,6],['творог 5%',17,3,5],['греческий йогурт',9,4,5],['яйца (цельные)',13,1,11]],
 breakfast:[['яйца (цельные)',13,1,11],['творог 5%',17,3,5],['греческий йогурт',9,4,5]],
 carb:[['гречка (сухая)',13,62,3],['рис (сухой)',7,78,1],['овсянка (сухая)',12,60,7],['картофель (сырой)',2,17,0],['макароны тв. сортов (сухие)',12,70,2]],
 fat:[['оливковое масло',0,0,100],['арахисовая паста',25,15,50],['миндаль',21,10,50],['авокадо',2,9,15]]
};
function dayMenu(r,day,veg){
  const meals=[['Завтрак',.25],['Обед',.3],['Перекус',.2],['Ужин',.25]],pP=veg?MENU_FOODS.veg:MENU_FOODS.meat;
  return meals.map(([n,f],i)=>{
    const prot=i===0?MENU_FOODS.breakfast:pP,pf=prot[(day+i)%prot.length],cs=i===0?[MENU_FOODS.carb[2]]:MENU_FOODS.carb.filter(c=>c[0]!==pf[0]);
    const cf=cs[(day+i)%cs.length],ff=MENU_FOODS.fat[(day*2+i)%MENU_FOODS.fat.length];
    const P=r.prot*f,C=r.carb*f,F=r.fat*f;
    // белок есть и в источнике углеводов, поэтому считаем итерацией: сначала углеводы, потом белок, потом поправка
    let cg=Math.max(0,C/(cf[2]/100)),pg=Math.max(0,(P-cg*cf[1]/100)/(pf[1]/100));
    cg=Math.max(0,(C-pg*pf[2]/100)/(cf[2]/100));pg=Math.max(0,(P-cg*cf[1]/100)/(pf[1]/100));
    const fl=F-pg*pf[3]/100-cg*cf[3]/100,fg=fl>3?fl/(ff[3]/100):0;
    return {n,items:[[pf[0],r5(pg)],[cf[0],r5(cg)],...(fg>=5?[[ff[0],r5(fg)]]:[])]};
  });
}
function weekMenu(r,veg){return [...Array(7)].map((_,d)=>dayMenu(r,d,veg))}
function shoppingList(menu){
  const t={};menu.forEach(day=>day.forEach(m=>m.items.forEach(([n,g])=>{t[n]=(t[n]||0)+g})));
  return Object.entries(t).sort((a,b)=>b[1]-a[1]).map(([n,g])=>[n,g>=1000?Math.round(g/100)/10+' кг':Math.round(g/10)*10+' г']);
}
function menuBlock(r){
  if(typeof isPlus==='function'&&!isPlus())return lockCard('Меню на неделю и список покупок');
  const veg=store.get('veg',false),menu=weekMenu(r,veg),shop=shoppingList(menu),done=store.get('shop',{});
  const dn=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  return `<details class="card"><summary>Меню на неделю и список покупок</summary>
   <label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="vegc" ${veg?'checked':''}> Без мяса и рыбы</label>
   <div class="hint">Подобрано под твои ${r.kcal} ккал и ${r.prot} г белка. Вес в сыром или сухом виде. Пищевая ценность взята по справочным таблицам и округлена: ориентир, а не точный расчёт.</div>
   <h2>Список покупок на 7 дней</h2>
   <div id="shop">${shop.map(([n,g])=>`<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-s="${n}" ${done[n]?'checked':''}> <span>${n}: <b>${g}</b></span></label>`).join('')}</div>
   <div class="hint">Овощи и зелень добавь по вкусу.</div>
   <h2>Меню по дням</h2>${menu.map((day,d)=>`<details><summary><b>${dn[d]}</b></summary><table>${day.map(m=>`<tr><td><b>${m.n}</b></td><td>${m.items.map(([n,g])=>`• ${g} г ${n}`).join('<br>')}</td></tr>`).join('')}</table></details>`).join('')}</details>`;
}
function bindMenu(){
  const v=$('#vegc');if(v)v.onchange=()=>{store.set('veg',v.checked);const sc=window.scrollY;$('#view').innerHTML=foodScreen();bindFood();window.scrollTo(0,sc)};
  document.querySelectorAll('#shop input').forEach(c=>c.onchange=()=>{const d=store.get('shop',{});d[c.dataset.s]=c.checked;store.set('shop',d)});
}
/* ---------- Вызов другу (без сервера, на доверии) ---------- */
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>{try{return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))))}catch(e){return null}};
function myWeekChallenge(){
  const ws=weekStart(Date.now()),st=weekStats(ws);let name='Друг';
  try{name=cleanName(tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user&&tg.initDataUnsafe.user.first_name)||'Друг'}catch(e){}
  return {n:String(name).slice(0,20),d:st.days,t:Math.round(st.ton/100)/10,w:ws};
}
function challengeUrl(){return location.href.split('#')[0].split('?')[0]+'?c='+b64e(myWeekChallenge())}
function incomingChallenge(){
  let raw=null;try{raw=new URLSearchParams(location.search).get('c')||(tg&&tg.initDataUnsafe&&tg.initDataUnsafe.start_param)}catch(e){}
  const c=raw?b64d(raw):null;
  if(c&&typeof c.d==='number'&&typeof c.t==='number'){const old=store.get('chal',null);if(old&&old.w===c.w&&old.n===c.n&&old.hidden)return old;store.set('chal',c);return c}
  return store.get('chal',null);
}
function challengeCard(){
  const c=incomingChallenge();if(!c||c.hidden)return '';
  const me=weekStats(weekStart(Date.now())),mt=Math.round(me.ton/100)/10,fresh=Date.now()-c.w<14*864e5;
  if(!fresh)return '';
  const win=me.days>c.d||(me.days===c.d&&mt>=c.t);
  return `<div class="card" style="border-color:var(--accent)"><div class="row sb"><b>Вызов от ${String(c.n).replace(/[<>&"]/g,'')}</b><button class="btn ghost small" id="chalx" style="width:auto">Скрыть</button></div>
   <div class="hint">Его неделя: ${c.d} ${plural(c.d,['тренировка','тренировки','тренировок'])}, ${c.t} т. Данные введены им самим и не проверяются.</div>
   <div style="margin-top:6px">У тебя сейчас: <b>${me.days}</b> ${plural(me.days,['тренировка','тренировки','тренировок'])}, <b>${mt} т</b> ${win?'· ты впереди':'· догоняй'}</div></div>`;
}
function sendChallenge(){
  const txt=`Бросаю вызов: на этой неделе ${myWeekChallenge().d} ${plural(myWeekChallenge().d,['тренировка','тренировки','тренировок'])}. Сможешь больше?`;
  const url='https://t.me/share/url?url='+encodeURIComponent(challengeUrl())+'&text='+encodeURIComponent(txt);
  try{if(tg&&tg.openTelegramLink){tg.openTelegramLink(url);return}}catch(e){}window.open(url,'_blank');
}
/* ---------- Экспорт и импорт ---------- */
function logCsv(){
  const rows=['date,exercise,weight_kg,reps,feedback'];
  Object.keys(S.log).forEach(k=>S.log[k].forEach(e=>rows.push([e.ts?new Date(e.ts).toISOString().slice(0,10):e.d,k,e.w,e.r,e.fb||''].join(','))));
  return rows.join('\n');
}
function cardioCsv(){return ['date,minutes,intensity'].concat(cardioLog().map(e=>[new Date(e.ts).toISOString().slice(0,10),e.min,e.kind].join(','))).join('\n')}
function downloadText(name,txt){
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return true}catch(e){return false}
}
// Импорт: резервная копия JSON приложения или CSV кардио (date,minutes,intensity) из часов и других приложений
function importText(txt){
  txt=String(txt||'').trim();if(!txt)return {ok:false,msg:'Пусто'};
  if(txt[0]==='{'){
    let o;try{o=JSON.parse(txt)}catch(e){return {ok:false,msg:'Не удалось прочитать файл'}}
    if(!o||(o.app!=='forma'&&o.app!=='lightweight')||!o.data)return {ok:false,msg:'Это не резервная копия FORMA'};
    let n=0;const d=o.data;
    Object.keys(d).forEach(k=>{if(!/^fp_[a-z0-9_]+$/i.test(k))return;const key=k.slice(3),v=d[k];
      if(key==='log'&&v&&typeof v==='object'){const cur=store.get('log',{});Object.keys(v).forEach(ex=>{if(!/^[a-z0-9_]{1,24}$/i.test(ex)||!Array.isArray(v[ex]))return;const a=cur[ex]=cur[ex]||[];v[ex].forEach(e=>{if(e&&typeof e.w==='number'&&typeof e.r==='number'&&!a.some(x=>x.ts===e.ts&&x.w===e.w&&x.r===e.r)){a.push(e);n++}})});S.log=cur;store.set('log',cur)}
      else if(key==='done'&&v&&typeof v==='object'){const cur=store.get('done',{});Object.keys(v).forEach(day=>{if(!cur[day]){cur[day]=v[day];n++}});S.done=cur;store.set('done',cur)}
      else if(key==='cardio'&&Array.isArray(v)){const cur=cardioLog();v.forEach(e=>{if(e&&e.min>0&&!cur.some(x=>x.ts===e.ts)){cur.push(e);n++}});store.set('cardio',cur)}
      else if(['bw','ftests','quests','ach','pauses'].includes(key)&&v!=null){const cur=store.get(key,Array.isArray(v)?[]:{});
        if(Array.isArray(v)){v.forEach(x=>{if(!cur.some(y=>JSON.stringify(y)===JSON.stringify(x))){cur.push(x);n++}})}
        else Object.keys(v).forEach(f=>{if(cur[f]==null||(Array.isArray(v[f])&&Array.isArray(cur[f]))){if(Array.isArray(v[f])){const a=cur[f]||[];v[f].forEach(x=>{if(!a.some(y=>y.ts===x.ts)){a.push(x);n++}});cur[f]=a}else{cur[f]=v[f];n++}}});
        store.set(key,cur);if(key==='bw')S.bw=cur}});
    return {ok:true,msg:`Импортировано записей: ${n}`};
  }
  const lines=txt.split(/\r?\n/).filter(Boolean),h=lines[0].toLowerCase();
  if(/minutes|мин/.test(h)){
    let n=0;const cur=cardioLog();
    lines.slice(1).forEach(l=>{const [d,m,k]=l.split(/[,;]/).map(s=>s.trim()),t=new Date(d+'T12:00:00').getTime(),min=parseFloat(String(m).replace(',','.')),kind=/hard|интенс|тяж/i.test(k||'')?'hard':'mod';
      if(isFinite(t)&&min>0&&min<600&&!cur.some(x=>x.ts===t)){cur.push({ts:t,min,kind});n++}});
    store.set('cardio',cur);return {ok:true,msg:`Кардио добавлено: ${n}`};
  }
  return {ok:false,msg:'Формат не распознан'};
}
