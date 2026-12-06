/* ===== Подписка: доступ к функциям и экран оплаты =====
   ENT.enabled=false: все функции открыты (так и работает сейчас, пока оплата не подключена).
   Включать ENT.enabled=true только после того, как payUrl или серверная проверка подписки реально работают,
   иначе пользователи после пробного периода останутся без доступа. Цены ниже — гипотеза для проверки, не рыночные данные. */
const ENT={enabled:false,trialDays:7,price:{month:'399 ₽',year:'2 990 ₽'},payUrl:''};
const entState=()=>store.get('ent',null)||{};
function startTrial(){const e=entState();if(!e.trialStart){e.trialStart=Date.now();store.set('ent',e)}}
const trialLeft=()=>{const e=entState();if(!e.trialStart)return ENT.trialDays;return Math.max(0,Math.ceil((e.trialStart+ENT.trialDays*864e5-Date.now())/864e5))};
const hasSub=()=>{const e=entState();return !!(e.sub&&e.sub.until>Date.now())};
function isPlus(){return !ENT.enabled||hasSub()||trialLeft()>0}
const PLUS_LIST=['Разбор недели: что росло, что стоит, что поменять','Меню на неделю и список покупок под твои калории','Пересборка плана под новые цели и ограничения','Адаптация нагрузки по твоим записям'];
function lockCard(title){
  return `<div class="card lock"><div class="row sb"><b>${title}</b><span class="tag">Plus</span></div><div class="hint" style="margin:6px 0">Доступно в подписке Plus.</div><button class="btn ghost small" data-pay="1">Посмотреть, что входит</button></div>`;
}
function entBanner(){
  if(!ENT.enabled||hasSub())return '';
  const d=trialLeft();
  return d>0?`<div class="card"><div class="row sb"><span>Пробный период: осталось ${d} ${plural(d,['день','дня','дней'])}</span><button class="btn ghost small" data-pay="1" style="width:auto">Plus</button></div></div>`:`<div class="card"><b>Пробный период закончился</b><div class="hint" style="margin:6px 0">Тренировки и запись остаются доступными. Plus открывает разбор недели, меню и пересборку плана.</div><button class="btn small" data-pay="1" style="width:auto">Оформить Plus</button></div>`;
}
function paywallScreen(){
  return `<button class="back" id="payback">‹ Назад</button><h1>FORMA Plus</h1><p class="hint">Всё, что нужно, чтобы план подстраивался под тебя.</p>
  <div class="card"><ul class="clean">${PLUS_LIST.map(x=>`<li>${x}</li>`).join('')}</ul></div>
  <div class="card"><div class="row sb"><b>В месяц</b><b>${ENT.price.month}</b></div></div>
  <div class="card" style="border-color:var(--accent)"><div class="row sb"><div><b>В год</b><div class="hint">Выгоднее, чем помесячно</div></div><b>${ENT.price.year}</b></div></div>
  <button class="btn xl" id="paygo">${trialLeft()>0&&!hasSub()?'Начать с бесплатной недели':'Оформить'}</button>
  <div class="hint" style="margin-top:10px;text-align:center">Отмена в любой момент. Силовые тренировки, кардио и запись прогресса остаются бесплатными.</div>`;
}
function openPaywall(){S.screen='paywall';render()}
function purchase(){
  if(ENT.payUrl){try{if(tg&&tg.openInvoice){tg.openInvoice(ENT.payUrl,st=>{if(st==='paid'){const e=entState();e.sub={until:Date.now()+30*864e5};store.set('ent',e);toast('Plus активирован');S.screen=null;render()}});return}}catch(e){}}
  toast('Оплата подключается. Пока всё доступно бесплатно.');
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pay]');if(b){hap&&hap();openPaywall()}});
