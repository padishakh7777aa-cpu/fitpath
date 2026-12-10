/* Возвращающийся пользователь: план уже сохранён, приложение открывается заново без экрана ошибки.
   Это ловит порядок загрузки скриптов: первый рендер идёт раньше, чем загрузятся i18n и остальные файлы.
   Запуск: node tests/qa-returning.js */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8123';
(async()=>{
  const b=await chromium.launch();let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'  ✔ ':'  ✘ ')+n+(x?' '+x:''))};
  const cases=[['зал',{place:'gym',exp:'none'}],['дом',{place:'home',exp:'none',gear:'table'}],['сплит',{place:'gym',exp:'regular',style:'split',days:[1,2,4,5]}],['кардио',{place:'gym',exp:'none',style:'cardio'}]];
  for(const lang of ['ru','en'])for(const [n,extra] of cases){
    const pg=await b.newPage({viewport:{width:900,height:480}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.text().startsWith('render crash'))errs.push(m.text().slice(0,200))});
    await pg.addInitScript(()=>{window.__no3d=true});
    await pg.goto(BASE+'/index.html');await pg.waitForTimeout(800);
    await pg.evaluate(([e,l])=>{try{localStorage.setItem('fp_lang',JSON.stringify(l))}catch(_){}applyPlan(buildPlan({name:'Т',goal:'muscle',sex:'m',age:25,h:180,w:80,days:[1,3,5],mins:45,limits:[],cardio:'walk',sleep:'mid',job:'sit',barrier:'time',...e}))},[extra,lang]);
    await pg.waitForTimeout(500);await pg.reload();await pg.waitForTimeout(1500);
    const st=await pg.evaluate(()=>({crash:!!document.querySelector('.crash'),plan:!!document.querySelector('.wstrip')}));
    ok(`${lang}: повторный вход (${n}) без экрана ошибки`,!st.crash&&st.plan&&!errs.length,JSON.stringify([st,errs.slice(0,2)]));
    await pg.close();
  }
  console.log(`\nИтого: ${pass} успешно, ${fail} ошибок`);await b.close();process.exit(fail?1:0);
})();
