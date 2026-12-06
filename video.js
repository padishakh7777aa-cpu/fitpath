/* ===== Видео техники: ролики YouTube через официальный встроенный плеер =====
   Принципы: до нажатия «смотреть» к YouTube/Google не обращаемся вообще (ни картинок, ни скриптов); плеер youtube-nocookie;
   всегда есть ссылка «Открыть на YouTube»; видео стороннего автора, поэтому помечено, а проверка тренером отображается только если reviewed:true. */
const ytWatch=id=>'https://www.youtube.com/watch?v='+id;
const ytEmbed=id=>'https://www.youtube-nocookie.com/embed/'+id+'?rel=0&playsinline=1&modestbranding=1';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function videoBlock(k,compact){
  const v=typeof EXV!=='undefined'&&EXV[k];if(!v||!/^[\w-]{11}$/.test(v.id))return '';
  const tag=v.reviewed?'Проверено тренером':'Видео стороннего автора';
  return `<div class="vid${compact?' compact':''}" data-vid="${v.id}" data-vt="${esc(v.title)}">
   <button class="vplay" type="button" aria-label="Смотреть видео: ${esc(v.title)}"><span class="vpi" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>
    <span class="vtx"><b>Смотреть технику</b><small>${esc(v.author)} · YouTube</small></span></button>
   <div class="hint vnote">${tag}. Видео загрузится с YouTube (Google) после нажатия. <a href="${ytWatch(v.id)}" target="_blank" rel="noopener" class="lnk vlink">Открыть на YouTube</a></div></div>`;
}
function bindVideo(root){
  (root||document).querySelectorAll('.vid').forEach(box=>{
    const play=box.querySelector('.vplay');if(!play||play.dataset.b)return;play.dataset.b='1';
    const link=box.querySelector('.vlink');
    if(link)link.onclick=e=>{try{if(tg&&tg.openLink){e.preventDefault();tg.openLink(link.href)}}catch(_){}};
    play.onclick=()=>{
      hap('medium');const id=box.dataset.vid;
      const fr=document.createElement('iframe');fr.src=ytEmbed(id);fr.title=box.dataset.vt;fr.loading='lazy';fr.allowFullscreen=true;
      fr.setAttribute('allow','accelerometer; encrypted-media; picture-in-picture; fullscreen');fr.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
      const wrap=document.createElement('div');wrap.className='vframe';wrap.appendChild(fr);play.replaceWith(wrap);
    };
  });
}
