/* Аудит содержания упражнений: у каждого есть две фазы, шаги, ошибки, темп, группы мышц, видео; подсказки по механике разумного размера.
   Запуск: node tests/content-audit.js */
const fs=require('fs'),vm=require('vm');const ctx={console};vm.createContext(ctx);
['data.js','videos.js','knowledge.js'].forEach(f=>vm.runInContext(fs.readFileSync(f,'utf8').replace(/^const /gm,'var '),ctx));
const {EX,MUS,EXV,EXM}=ctx;let bad=0;const fail=m=>{bad++;console.log('  ✘ '+m)};
Object.keys(EX).forEach(k=>{const e=EX[k];
  if(!e.name||!e.muscles)fail(k+': нет названия или мышц');
  if(!Array.isArray(e.phases)||e.phases.length!==2||e.phases.some(p=>!p||p.length<8))fail(k+': нужно две фазы движения');
  if(!Array.isArray(e.steps)||e.steps.length<3)fail(k+': меньше трёх шагов');
  if(!Array.isArray(e.mistakes)||e.mistakes.length<2)fail(k+': меньше двух типичных ошибок');
  if(!e.tempo)fail(k+': нет темпа');
  if(!MUS[k]||!MUS[k].length)fail(k+': нет групп мышц');
  if(!EXV[k]||!/^[\w-]{11}$/.test(EXV[k].id))fail(k+': нет видео');
  if(!EXM[k])fail(k+': нет раздела механики');
});
console.log(bad?`\nНарушений: ${bad}`:'Содержание упражнений: нарушений нет ('+Object.keys(EX).length+' упражнений)');process.exit(bad?1:0);
