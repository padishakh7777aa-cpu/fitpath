/* Проставляет версию кэша ?v=… во всех подключаемых файлах index.html по хэшу их содержимого:
   больше не нужно менять номер вручную, а браузер и service worker всегда берут свежие файлы.
   Запуск: node tools/stamp.js */
const fs=require('fs'),crypto=require('crypto');
let h=fs.readFileSync('index.html','utf8');
const files=[...h.matchAll(/(?:src|href)="([^":]+\.(?:js|css))\?v=[^"]*"/g)].map(m=>m[1]);
const hash=f=>crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0,8);
let n=0;files.forEach(f=>{if(!fs.existsSync(f))return;h=h.replace(new RegExp('("'+f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\?v=)[^"]*"'),'$1'+hash(f)+'"');n++});
fs.writeFileSync('index.html',h);console.log('Версии проставлены у файлов:',n);
