/* Проверка видео упражнений через oEmbed YouTube: существует ли ролик, можно ли его встраивать, кто автор.
   Запуск: node tools/check_videos.js [--write]   (нужен доступ к youtube.com). С --write обновляет поля title и author в videos.js. */
const fs=require('fs'),vm=require('vm'),{execFileSync}=require('child_process');
// curl, а не fetch: curl учитывает прокси окружения
const src=fs.readFileSync('videos.js','utf8');const ctx={};vm.createContext(ctx);vm.runInContext(src.replace(/^const /gm,'var '),ctx);
const EXV=ctx.EXV;
(async()=>{
  let bad=0;const out={};
  for(const [ex,v] of Object.entries(EXV)){
    try{
      const url='https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+v.id);
      const res=execFileSync('curl',['-sS','-m','30','-A','Mozilla/5.0','-w','\n%{http_code}',url],{encoding:'utf8'});
      const code=res.slice(res.lastIndexOf('\n')+1),body=res.slice(0,res.lastIndexOf('\n'));
      if(code!=='200'){bad++;console.log(`✘ ${ex} ${v.id}: HTTP ${code} (нет ролика или встраивание запрещено)`);continue}
      const j=JSON.parse(body);out[ex]={title:j.title,author:j.author_name};
      console.log(`✔ ${ex.padEnd(10)} ${v.id}  ${j.author_name} — ${j.title}`);
    }catch(e){bad++;console.log(`✘ ${ex} ${v.id}: ${e.message}`)}
  }
  if(process.argv.includes('--write')){
    let s=src;for(const [ex,o] of Object.entries(out)){
      const re=new RegExp(`(${ex}:\\{id:'[^']+')[^}]*\\}`);
      s=s.replace(re,(m,a)=>`${a},title:${JSON.stringify(o.title)},author:${JSON.stringify(o.author)},reviewed:false}`);
    }fs.writeFileSync('videos.js',s);console.log('videos.js обновлён');
  }
  console.log(bad?`\nПроблем: ${bad}`:'\nВсе ролики доступны для встраивания');process.exit(bad?1:0);
})();
