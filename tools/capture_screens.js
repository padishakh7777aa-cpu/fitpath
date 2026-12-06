/* Снимает скриншоты приложения для публикации (BotFather, каталог). Данные демонстрационные.
   Запуск: python3 -m http.server 8123 ; node tools/capture_screens.js  → publish/screens/*.png (1080x1919) */
const {chromium}=require('playwright');const fs=require('fs');
const BASE=process.env.BASE||'http://localhost:8123';const OUT='publish/screens';fs.mkdirSync(OUT,{recursive:true});
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const ctx=await b.newContext({viewport:{width:390,height:693},deviceScaleFactor:2.7692,serviceWorkers:'block'});
  const pg=await ctx.newPage();pg.on('dialog',d=>d.accept());
  await pg.goto(BASE+'/index.html');await pg.waitForTimeout(2600);
  await pg.screenshot({path:`${OUT}/0-welcome.png`});console.log('✔ 0-welcome');
  // демонстрационные данные: Анна, личный план, 3 недели истории
  await pg.evaluate(()=>{
    const day=n=>localISO(new Date(Date.now()-n*864e5));
    S.level=null;S.cq=null;
    applyPlan(buildPlan({name:'Анна',goal:'tone',exp:'none',sex:'f',age:27,h:168,w:62,place:'gym',days:[1,3,5],mins:45,limits:[],cardio:'walk',sleep:'good',job:'sit',barrier:'time'}));
    store.set('safety',true);S.plan.created=Date.now()-12*864e5;store.set('plan',S.plan);
    S.done={};[2,4,6,9,11,13,16,18,20].forEach((n,i)=>S.done[day(n)]=['Тренировка A','Тренировка B','Тренировка C'][i%3]);store.set('done',S.done);
    S.log={};const now=Date.now();
    const add=(k,w0,step,r)=>{S.log[k]=[];for(let i=0;i<9;i++){const t=now-(8-i)*2*864e5-36e5;S.log[k].push({d:new Date(t).toISOString().slice(5,10),ts:t,w:w0+i*step,r})}};
    add('squat',30,2.5,10);add('bench',25,1.25,9);add('pulldown',30,2.5,10);add('rdl',30,2.5,10);add('ohp',12.5,1.25,9);
    store.set('log',S.log);
    store.set('cardio',[1,3,5,8,10,12,15,17].map(n=>({ts:Date.now()-n*864e5,min:25,kind:'mod'})));
    S.bw={};for(let i=0;i<24;i++)S.bw[day(24-i)]=+(64.2-i*0.09+Math.sin(i/2.4)*.3).toFixed(1);store.set('bw',S.bw);
    delete S.done[dateOfWeekday(1)];store.set('done',S.done);store.set('quests',[weekStart(Date.now())]);weekdayNow=()=>1;S.ready=null;S.tab='plan';S.screen=null;S.ex=null;render();
  });
  const shot=async(name,wait=600)=>{await pg.waitForTimeout(wait);await pg.screenshot({path:`${OUT}/${name}.png`});console.log('✔',name)};
  // 1. Сегодня
  await shot('1-today',900);
  // 2. Тренировка с гидом (жим лёжа)
  await pg.evaluate(()=>{startGuide(S.plan.prog.id,0)});await pg.waitForTimeout(800);await pg.click('#gstart');
  for(let i=0;i<8;i++){const t=await pg.$eval('#gbody h1',x=>x.textContent).catch(()=>'');if(/присед/i.test(t)&&!(await pg.$('.tag.warn')))break;
    if(await pg.$('#gdone')){await pg.click('#gdone');await pg.waitForTimeout(120)}if(await pg.$('#gnext')){await pg.click('#gnext');await pg.waitForTimeout(120)}}
  await pg.waitForSelector('#gstage canvas',{timeout:60000}).catch(()=>{});
  await pg.waitForTimeout(2500);
  await pg.evaluate(()=>{if(GD.player){GD.player.setView&&GD.player.setView(35);GD.player.t=1.4;}});
  await shot('2-guide',1200);
  await pg.click('#gexit');await pg.waitForTimeout(400);
  // 3. Техника в 3D
  await pg.evaluate(()=>{S.screen=null;S.g=null;S.tab='tech';render()});
  await pg.waitForFunction(()=>document.querySelectorAll('[data-th] img').length>=10,null,{timeout:90000}).catch(()=>{});
  await shot('3-technique',800);
  // 4. Упражнение в 3D
  await pg.evaluate(()=>{S.tab='plan';S.ex='squat';render()});await pg.waitForSelector('#figwrap canvas',{timeout:60000}).catch(()=>{});await pg.waitForTimeout(2500);
  await pg.evaluate(()=>{if(activePlayer){activePlayer.setView&&activePlayer.setView(35);activePlayer.t=1.5}});
  await shot('4-exercise',1200);
  // 5. Питание
  await pg.evaluate(()=>{S.ex=null;S.tab='food';render()});await shot('5-nutrition');
  // 6. Прогресс
  await pg.evaluate(()=>{S.tab='prog';render()});await shot('6-progress');
  await b.close();
})();
