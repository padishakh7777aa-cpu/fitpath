/* ===== Пересмотр плана каждые 4 недели ===== 
   На экране готового плана обещано «каждые 4 недели пересматриваем». Здесь это реально работает: два вопроса и правила.
   Правила простые и осторожные (практика, не доказанные значения): легко → +1 подход в главных упражнениях,
   тяжело → −1 подход в дополнительных, много дней → на день меньше, мало дней → на день больше. */
function checkinWeek(p){const w=planWeek(p);return w>=5?Math.min(12,Math.floor((w-1)/4)*4):0}
function checkinDue(p){const k=checkinWeek(p);if(!k)return 0;return store.get('checkins',[]).some(x=>x.k===k)?0:k}
function applyCheckin(p,k,load,sched){
  const a=JSON.parse(JSON.stringify(p.a)),notes=[];
  if(sched==='much'&&a.days.length>2){const rm=a.days.pop();notes.push(`Убрали ${WDL[rm-1].replace(/у$/,'а').replace(/ю$/,'я')}: теперь ${a.days.length} ${plural(a.days.length,['день','дня','дней'])} в неделю.`)}
  if(sched==='little'&&a.days.length<6){const free=[1,2,3,4,5,6,7].filter(d=>!a.days.includes(d)),best=free.reduce((b,d)=>{const dist=Math.min(...a.days.map(x=>Math.min(Math.abs(x-d),7-Math.abs(x-d))));return dist>b.dist?{d,dist}:b},{d:free[0],dist:-1}).d;a.days.push(best);a.days.sort();notes.push(`Добавили ${WDL[best-1]}: теперь ${a.days.length} ${plural(a.days.length,['день','дня','дней'])} в неделю.`)}
  const np=buildPlan(a);
  if(load==='easy'){np.prog.days.forEach(d=>d.ex.forEach((e,i)=>{if(i<2&&e.s<4&&!e.bw)e.s++}));notes.push('Добавили по подходу в главные упражнения.')}
  if(load==='hard'){np.prog.days.forEach(d=>d.ex.forEach((e,i)=>{if(i>0&&e.s>2)e.s--}));notes.push('Убрали по подходу в дополнительных упражнениях.')}
  if(load!=='ok')np.prog.days=np.prog.days.map(d=>fitDay(d,a.mins));
  if(!notes.length)notes.push('Оставили план без изменений.');
  np.created=p.created;np.tweaks=(p.tweaks||[]).concat([{k,notes,ts:Date.now()}]);
  S.plan=np;store.set('plan',np);S.prog=np.prog.id;store.set('prog',S.prog);
  const all=store.get('checkins',[]);all.push({k,load,sched,ts:Date.now()});store.set('checkins',all);
  return notes;
}
function checkinCard(p){
  const k=checkinDue(p);if(!k||S.g)return '';
  const row=(id,t,os)=>`<div class="hint" style="margin-top:10px">${t}</div><div class="seg" data-ck="${id}">${os.map(([v,l])=>`<button data-v="${v}">${l}</button>`).join('')}</div>`;
  return `<div class="card" style="border-color:var(--accent)" id="ckcard"><b>Прошло ${k} ${plural(k,['неделя','недели','недель'])}: как идёт?</b><div class="hint">Два вопроса, и я подстрою план.</div>
   ${row('load','Нагрузка',[['easy','Легко'],['ok','Нормально'],['hard','Тяжело']])}${row('sched','Расписание',[['much','Слишком много дней'],['ok','Подходит'],['little','Можно больше']])}
   <button class="btn" id="ckgo" style="margin-top:12px" disabled>Обновить план</button></div>`;
}
function bindCheckin(){
  const c=$('#ckcard');if(!c)return;const sel={};
  c.querySelectorAll('[data-ck]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{hap();sel[g.dataset.ck]=b.dataset.v;g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));$('#ckgo').disabled=!(sel.load&&sel.sched)}));
  $('#ckgo').onclick=()=>{const notes=applyCheckin(S.plan,checkinDue(S.plan),sel.load,sel.sched);hap('heavy');toast(notes[0]);render()};
}
function tweaksBlock(p){
  return (p.tweaks&&p.tweaks.length)?`<h2>Что менялось</h2><ul class="clean">${p.tweaks.map(t=>`<li><b>Неделя ${t.k}.</b> ${t.notes.join(' ')}</li>`).join('')}</ul>`:'';
}
