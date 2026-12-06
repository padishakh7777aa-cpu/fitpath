const {chromium}=require('playwright');const fs=require('fs');
const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',bypassCSP:true}); // axe вставляется скриптом, поэтому CSP в этом тесте отключён
const pg=await ctx.newPage();
pg.on('dialog',d=>d.accept());
await pg.addInitScript(()=>{window.__no3d=true;window.has3D=()=>false});
await pg.goto((process.env.URL||'http://localhost:8123/index.html'));await pg.waitForTimeout(1500);
await pg.evaluate(()=>{window.__no3d=true;window.has3D=()=>false});
await pg.addScriptTag({content:axeSrc});
const states=[
 ['start',()=>{window.__mk=()=>{S.level=null;S.cq=null;applyPlan(buildPlan({name:'Тест',goal:'fat',exp:'none',sex:'f',age:25,h:165,w:65,place:'gym',days:[1,3,5],mins:45,limits:[],cardio:'walk',sleep:'mid',job:'sit',barrier:'time'}));S.g=null;S.screen=null};S.level=null;S.ob=null;render()}],
 ['today',()=>{S.level='advanced';S.prof.set=true;S.prog='a-ul4';store.set('onb',true);S.tab='plan';S.screen=null;render()}],
 ['food',()=>{S.tab='food';render()}],['progress',()=>{S.tab='prog';render()}],['more',()=>{S.tab='more';render()}],
 ['about',()=>{S.tab='about';render()}],['fit',()=>{S.tab='fit';S.cw=null;render()}],['food-menu',()=>{S.prof={sex:'m',age:28,w:82,h:180,act:1.55,goal:'mass',set:true};S.tab='food';render();document.querySelectorAll('details').forEach(d=>d.open=true)}],['library',()=>{S.tab='plan';S.progPick=true;render();document.querySelectorAll('details').forEach(d=>d.open=true)}],['about-import',()=>{S.progPick=false;S.tab='about';render();document.querySelectorAll('details').forEach(d=>d.open=true)}],['progress',()=>{S.tab='prog';render()}],['fit-timer',()=>{S.tab='fit';S.cw={id:'hiit',i:0,end:Date.now()+999999,acc:{mod:0,hard:0}};render()}],['exercise',()=>{S.tab='plan';S.ex='squat';render()}],
 ['guide-intro',()=>{S.ex=null;S.tab='plan';startGuide('a-ul4',0)}]
, ['chat-welcome',()=>{S.level=null;S.plan=null;S.cq={i:0,a:{days:[1,3,5],limits:[]},show:true};render()}],['chat-single',()=>{S.level=null;S.cq={i:1,a:{days:[1,3,5],limits:[]},welcomed:true,show:true,last:{id:'goal',v:'fat'}};render()}],['chat-num',()=>{S.level=null;S.cq={i:4,a:{days:[1,3,5],limits:[]},welcomed:true,show:true};render()}],['chat-days',()=>{S.level=null;S.cq={i:7,a:{days:[1,3,5],limits:[]},welcomed:true,show:true};render()}],['chat-multi',()=>{S.level=null;S.cq={i:9,a:{days:[1,3,5],limits:['back']},welcomed:true,show:true};render()}],['chat-dual',()=>{S.level=null;S.cq={i:11,a:{days:[1,3,5],limits:[]},welcomed:true,show:true};render()}],['reveal',()=>{__mk();S.cq={phase:'reveal',a:S.plan.a,show:true};render()}],['home-plan',()=>{__mk();S.cq=null;S.tab='plan';weekdayNow=()=>1;render();document.querySelectorAll('details').forEach(d=>d.open=true)}],['home-rest',()=>{__mk();S.cq=null;S.tab='plan';weekdayNow=()=>2;render()}],['paywall',()=>{S.cq=null;S.screen='paywall';render()}]];
const agg={};
for(const [name,fn] of states){
  await pg.evaluate(fn);await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{const res=await axe.run(document,{runOnly:['wcag2a','wcag2aa','best-practice']});return res.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,help:v.help,ex:v.nodes[0].html.slice(0,90)}))});
  console.log('\n##',name,'->',r.length,'issue types');
  r.forEach(v=>{console.log(` [${v.impact}] ${v.id} x${v.n}: ${v.help}\n     e.g. ${v.ex}`);agg[v.id]=(agg[v.id]||0)+v.n});
}
console.log('\nTOTAL by rule:',JSON.stringify(agg));await b.close()})();
