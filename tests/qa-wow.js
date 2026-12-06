/* Проверка «вау»-слоя без упрощённого режима: заставка уходит, фон рисуется, элементы появляются, всё кликается.
   Запуск: node tests/qa-wow.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'  ✔ ':'  ✘ ')+n+(x?' '+x:''))};
  const errs=[];
  console.log('Обычный режим');
  const pg=await b.newPage({viewport:{width:390,height:844}});await pg.addInitScript(()=>{window.__draws=0;const o=WebGLRenderingContext.prototype.drawArrays;WebGLRenderingContext.prototype.drawArrays=function(...a){window.__draws++;return o.apply(this,a)}});pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|Failed to load|net::/.test(m.text()))errs.push('C '+m.text())});
  await pg.goto(BASE+'/index.html');await pg.waitForTimeout(400);
  ok('заставка видна сразу',await pg.evaluate(()=>!!document.getElementById('splash')));
  await pg.waitForTimeout(3200);
  ok('заставка ушла',await pg.evaluate(()=>!document.getElementById('splash')));
  ok('живой фон включён',await pg.evaluate(()=>!document.documentElement.classList.contains('lite')&&!!document.getElementById('gl')));
  ok('фон рисуется (шейдер выполняет кадры)',await (async()=>{const a=await pg.evaluate(()=>__draws);await pg.waitForTimeout(700);const c=await pg.evaluate(()=>__draws);return c-a>=5})());
  ok('элементы приветствия появились (видимы и кликабельны)',await pg.evaluate(()=>{const e=[...document.querySelectorAll('.rv')];return e.length>=4&&e.every(x=>getComputedStyle(x).opacity==='1')}));
  ok('заголовок разбит на слова с доступным названием',await pg.evaluate(()=>{const h=document.querySelector('.welcome-h');return h&&h.querySelectorAll('.w').length>=4&&/Личный план/.test(h.getAttribute('aria-label')||'')}));
  await pg.click('#cstart');await pg.waitForTimeout(1500);
  ok('переход к вопросу, элементы видимы',await pg.evaluate(()=>/Чего ты хочешь/i.test(document.body.innerText)&&[...document.querySelectorAll('.rv')].every(x=>getComputedStyle(x).opacity==='1')));
  await pg.click('[data-a="fat"]');await pg.waitForTimeout(900);
  ok('следующий шаг открылся',await pg.evaluate(()=>/опыт/i.test(document.body.innerText)));
  ok('индикатор прокрутки есть',await pg.evaluate(()=>!!document.querySelector('.sbar')));
  ok('на тренировке фон не рисуется (экономия батареи), потом возобновляется',await (async()=>{await pg.evaluate(()=>{S.screen='guide'});await pg.waitForTimeout(200);const a=await pg.evaluate(()=>__draws);await pg.waitForTimeout(700);const c=await pg.evaluate(()=>__draws);await pg.evaluate(()=>{S.screen=null});await pg.waitForTimeout(500);const d=await pg.evaluate(()=>__draws);return c-a<=1&&d-c>=3})());
  console.log('Безопасные зоны Telegram');
  const sa=await pg.evaluate(()=>{const d=document.documentElement.style;const base=parseFloat(getComputedStyle(document.getElementById('top')).paddingTop);d.setProperty('--tg-safe-area-inset-top','47px');d.setProperty('--tg-content-safe-area-inset-top','56px');const p=parseFloat(getComputedStyle(document.getElementById('top')).paddingTop);const r=document.getElementById('top').getBoundingClientRect();d.removeProperty('--tg-safe-area-inset-top');d.removeProperty('--tg-content-safe-area-inset-top');return {base,p,h:r.height}});
  ok('шапка отступает под статус-бар и панель Telegram',sa.p>=47+56&&sa.p>sa.base,JSON.stringify(sa));
  const bt=await pg.evaluate(()=>{S.level='beginner';S.plan=null;S.cq=null;S.tab='plan';S.screen=null;render();return [...document.querySelectorAll('.btn.xl')].map(b=>{const r=b.getBoundingClientRect(),m=getComputedStyle(b);return {l:Math.round(r.left),w:Math.round(r.width),anim:m.animationName}})});
  ok('кнопки на старом экране не сдвинуты и без мерцающей анимации',bt.length>0&&bt.every(b=>b.l>=12&&b.w<=390-24&&(b.anim==='none'||!/pulse/.test(b.anim))),JSON.stringify(bt));
  ok('нет ошибок консоли и страницы',errs.length===0,errs.slice(0,3).join(' | '));
  console.log('Экономный режим (reduce motion)');
  const ctx=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const p2=await ctx.newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));
  await p2.goto(BASE+'/index.html');await p2.waitForTimeout(1200);
  ok('включён упрощённый режим, без шейдера и зерна',await p2.evaluate(()=>document.documentElement.classList.contains('lite')&&!document.querySelector('.grain')));
  ok('всё видно сразу',await p2.evaluate(()=>[...document.querySelectorAll('.rv')].every(x=>getComputedStyle(x).opacity==='1')));
  ok('нет ошибок страницы',e2.length===0,e2.join('|'));
  console.log('\nИтого:',pass,'успешно,',fail,'ошибок');
  await b.close();process.exit(fail?1:0);
})();
