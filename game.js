/* ===== Игровые элементы: кольцо недели, недельная серия, квест, рекорды, уровни мышц =====
   Принцип: награждаем регулярность и прогресс, а не объём. Серия считается по неделям, один пропуск прощается. */
const WEEK=7*864e5;
const doneInWeek=ws=>Object.keys(S.done).filter(d=>{const t=weekStart(new Date(d+'T12:00:00').getTime());return t===ws}).length;
// Сколько тренировок в неделе засчитывает неделю в серию: половина плана
const weekNeed=()=>Math.max(1,Math.ceil(curProg().freq/2));
function weeklyStreak(){
  const need=weekNeed(),ws0=weekStart(Date.now()),ks=Object.keys(S.done).sort();
  if(!ks.length)return {n:0,frozen:false,missed:false};
  const first=weekStart(new Date(ks[0]+'T12:00:00').getTime());
  let n=0,used=false,pending=false,frozen=false,curKept=doneInWeek(ws0)>=need;
  for(let i=0;i<260;i++){
    const ws=ws0-i*WEEK;if(ws<first)break;
    if(doneInWeek(ws)>=need){n++;if(pending){frozen=true;pending=false}}
    else if(i===0){/* текущая неделя ещё идёт */}
    else if(typeof weekPaused==='function'&&weekPaused(ws)){/* пауза: неделя нейтральна */}
    else{if(used)break;used=true;pending=true}
  }
  return {n,frozen,curKept};
}
function weekRing(wc,target){
  const r=44,c=2*Math.PI*r,p=Math.min(1,target?wc/target:0),full=wc>=target;
  return `<svg viewBox="0 0 110 110" width="116" height="116" role="img" aria-label="${wc} из ${target} тренировок на этой неделе">
   <circle cx="55" cy="55" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/>
   <circle class="ringfg${full?' full':''}" cx="55" cy="55" r="${r}" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c*(1-p)).toFixed(1)}" transform="rotate(-90 55 55)"/>
   <text x="55" y="53" text-anchor="middle" font-size="30" font-weight="800" fill="var(--text)">${wc}</text>
   <text x="55" y="72" text-anchor="middle" font-size="12" fill="var(--hint)">из ${target}</text></svg>`;
}
/* ---------- Квест недели ---------- */
function weekStats(ws){
  let ton=0,prs=0;
  Object.values(S.log).forEach(a=>{let m=0;a.forEach(e=>{const v=e1rm(e.w,e.r);if(e.ts&&weekStart(e.ts)===ws){ton+=e.w*e.r;if(m&&v>m*1.0001)prs++}if(v>m)m=v})});
  const bw=S.bw||store.get('bw',{}),bwN=Object.keys(bw).filter(d=>weekStart(new Date(d+'T12:00:00').getTime())===ws).length;
  return {ton,prs,bwN,days:doneInWeek(ws)};
}
function weekQuest(){
  const ws=weekStart(Date.now()),cur=weekStats(ws),prev=weekStats(ws-WEEK),idx=Math.floor(ws/WEEK),freq=curProg().freq;
  const list=[
   {id:'plan',ico:'🎯',t:`Выполни ${freq} ${plural(freq,['тренировку','тренировки','тренировок'])} по плану`,cur:cur.days,goal:freq},
   {id:'pr',ico:'📈',t:'Побей личный рекорд в любом упражнении',cur:cur.prs,goal:1},
   {id:'ton',ico:'🏗️',t:'Подними больше, чем на прошлой неделе',cur:prev.ton&&cur.ton>prev.ton?1:0,goal:1,off:!prev.ton},
   {id:'bw',ico:'⚖️',t:'Запиши вес тела дважды',cur:cur.bwN,goal:2},
   {id:'cardio',ico:'🫀',t:'Сделай два кардио-занятия',cur:cardioWeekCount(),goal:2}
  ].filter(q=>!q.off);
  const q=list[idx%list.length];q.wk=ws;q.done=q.cur>=q.goal;q.cur=Math.min(q.cur,q.goal);return q;
}
const questsDone=()=>store.get('quests',[]);
function questCard(){
  const q=weekQuest(),seen=questsDone();
  if(q.done&&!seen.includes(q.wk)){store.set('quests',[...seen,q.wk]);setTimeout(()=>{try{hap('heavy')}catch(e){}toast('🎯 Квест недели выполнен!')},500)}
  return `<div class="card quest ${q.done?'ok':''}"><div class="row sb"><b>${q.ico} Квест недели</b><span class="tag ${q.done?'ok':''}">${q.done?'выполнен':q.cur+'/'+q.goal}</span></div>
   <div style="margin-top:4px">${q.t}</div><div class="bar"><i style="width:${Math.round(q.cur/q.goal*100)}%"></i></div></div>`;
}
/* ---------- Рекорды ---------- */
// Лучший подход упражнения в сессии против прошлого лучшего расчётного 1ПМ
function findPR(prevLog,sets){
  const prior=Math.max(0,...(prevLog||[]).map(e=>e1rm(e.w,e.r)));
  let top=null;sets.forEach(x=>{if(x.w>0){const v=e1rm(x.w,x.r);if(prior>0&&v>prior*1.0001&&(!top||v>top.v))top={w:x.w,r:x.r,v}}});
  return top;
}
function prCard(p){
  return `<div class="card pr"><div class="burst" aria-hidden="true">${['🎉','✨','🏆','✨','🎉'].map((e,i)=>`<span style="--i:${i}">${e}</span>`).join('')}</div>
   <div class="hint">Новый личный рекорд</div><b style="font-size:18px">${p.name}</b><div style="font-size:22px;font-weight:800;color:var(--accent)">${p.w} кг × ${p.r}</div></div>`;
}
/* ---------- Уровни мышц ---------- */
const MGROUPS=[['chest','Грудь','🫁'],['back','Спина','🧗'],['shoulders','Плечи','🏔️'],['arms','Руки','💪'],['legs','Ноги','🦵'],['glutes','Ягодицы','🍑'],['abs','Пресс','🧱']];
function muscleLevels(){
  const sets={};MGROUPS.forEach(g=>sets[g[0]]=0);
  Object.keys(S.log).forEach(k=>{const n=(S.log[k]||[]).length;(MUS[k]||[]).forEach(m=>{if(m in sets)sets[m]+=n})});
  return MGROUPS.map(([id,name,ico])=>{const s=sets[id],lvl=Math.floor(Math.sqrt(s/3))+1,lo=3*(lvl-1)**2,hi=3*lvl*lvl;return {id,name,ico,s,lvl,pct:Math.round((s-lo)/(hi-lo)*100)}});
}
function levelsCard(){
  const L=muscleLevels();
  return `<div class="card"><b>🧬 Уровни мышц</b><div class="hint">Растут от записанных подходов. Уровень не зависит от веса, только от регулярной работы.</div>
   ${L.map(m=>`<div class="lvlrow"><span>${m.ico} ${m.name}</span><b>Ур. ${m.lvl}</b><div class="bar"><i style="width:${m.pct}%"></i></div></div>`).join('')}</div>`;
}
