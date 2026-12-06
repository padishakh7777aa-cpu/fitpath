/* ===== Эффект первого впечатления: живой фон, заставка, появление слов, свечение карточек =====
   Всё это собственная реализация в духе современных студийных сайтов: фон — шейдер из шума (WebGL),
   на слабых устройствах, при «экономии трафика» и при reduce-motion заменяется статичным градиентом. */
(function(){
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const lite=reduce||!!window.__no3d||!!(navigator.connection&&navigator.connection.saveData)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=3)||(navigator.deviceMemory&&navigator.deviceMemory<=2);
  document.documentElement.classList.toggle('lite',lite);
  const body=document.body;
  /* ---------- Фон ---------- */
  const cv=document.createElement('canvas');cv.id='gl';cv.setAttribute('aria-hidden','true');body.prepend(cv);
  const vg=document.createElement('div');vg.className='veil';vg.setAttribute('aria-hidden','true');body.prepend(vg);
  if(!lite){const gr=document.createElement('div');gr.className='grain';gr.setAttribute('aria-hidden','true');body.appendChild(gr)}
  const gl=lite?null:cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
  if(gl){
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=`precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*18453.545);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
    float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(3.1,7.7);a*=.5;}return v;}
    void main(){
      vec2 uv=gl_FragCoord.xy/r;vec2 q=(gl_FragCoord.xy-.5*r)/r.y;float T=t*.035;
      float f=fb(q*1.25+vec2(T,-T*.7)+fb(q*1.7-T)*.9);
      float l=abs(fract(f*9.)-.5);float line=1.-smoothstep(0.,.06,l);
      vec3 warm=mix(vec3(1.,.42,.24),vec3(1.,.7,.24),smoothstep(.3,.8,f));warm=mix(warm,vec3(1.,.24,.5),smoothstep(.62,.95,fb(q*1.1-T)));
      float d=distance(uv*vec2(r.x/r.y,1.),m*vec2(r.x/r.y,1.));float glow=.2/(d*4.+.4);
      vec3 o=vec3(.03,.03,.035)+warm*(line*(.1+glow*.22)+smoothstep(.45,.9,f)*.055+glow*.05);
      o*=.4+.6*smoothstep(1.3,.2,length(q));
      gl_FragColor=vec4(o,1.);
    }`;
    const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);return x};
    const pg=gl.createProgram();gl.attachShader(pg,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pg);
    if(gl.getProgramParameter(pg,gl.LINK_STATUS)){
      gl.useProgram(pg);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const lp=gl.getAttribLocation(pg,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
      const U=n=>gl.getUniformLocation(pg,n),ur=U('r'),ut=U('t'),um=U('m');let mx=.7,my=.75,cx=.7,cy=.75,frame=0,on=true;
      const move=e=>{const t=e.touches?e.touches[0]:e;mx=t.clientX/innerWidth;my=1-t.clientY/innerHeight};
      addEventListener('pointermove',move,{passive:true});addEventListener('touchmove',move,{passive:true});
      const rs=()=>{const d=Math.min(devicePixelRatio||1,1.25);cv.width=Math.round(innerWidth*d*.45);cv.height=Math.round(innerHeight*d*.45);gl.viewport(0,0,cv.width,cv.height)};
      rs();addEventListener('resize',rs);
      document.addEventListener('visibilitychange',()=>{on=!document.hidden;if(on)requestAnimationFrame(loop)});
      function loop(now){if(!on)return;requestAnimationFrame(loop);
        // на тренировке и на экране упражнения (там играет видео) экономим батарею: фон не рисуем
        if(typeof S!=='undefined'&&(S.screen==='guide'||S.ex))return;
        if((frame++)&1)return; // около 30 кадров в секунду
        cx+=(mx-cx)*.08;cy+=(my-cy)*.08;gl.uniform2f(ur,cv.width,cv.height);gl.uniform1f(ut,now/1000);gl.uniform2f(um,cx,cy);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
      requestAnimationFrame(loop);
    }
  }
  /* ---------- Индикатор прокрутки ---------- */
  const bar=document.createElement('div');bar.className='sbar';bar.setAttribute('aria-hidden','true');body.appendChild(bar);
  addEventListener('scroll',()=>{const h=document.documentElement.scrollHeight-innerHeight;bar.style.width=(h>0?Math.min(100,scrollY/h*100):0)+'%'},{passive:true});
  /* ---------- Появление элементов ---------- */
  const seen=new Set();
  function key(){try{return [S.tab,S.screen||'',S.ex||'',S.cq?(S.cq.phase||S.cq.i)+'':'' ,S.level?1:0].join('|')}catch(e){return 'x'}}
  function split(el){
    if(el.dataset.w)return;el.dataset.w='1';
    const txt=el.textContent;el.setAttribute('aria-label',txt);
    el.innerHTML=txt.split(/\s+/).filter(Boolean).map((w,i)=>`<span class="w" aria-hidden="true"><i style="transition-delay:${i*55}ms">${w.replace(/[<>&]/g,'')}</i></span>`).join(' ');
  }
  function apply(){
    const root=document.getElementById('view');if(!root)return;
    const k=key(),fresh=!seen.has(k);seen.add(k);
    const words=[...root.querySelectorAll('.rvw')],items=[...root.querySelectorAll('.rv')];
    if(lite||!fresh){items.forEach(e=>e.classList.add('on'));words.forEach(e=>e.classList.add('on'));return}
    // слова режем только в русской версии: перевод английской подставляется в текстовые узлы
    const ru=typeof LANG==='undefined'||LANG==='ru';
    if(ru)words.forEach(split);else words.forEach(e=>e.classList.add('on'));
    items.forEach((e,i)=>e.style.transitionDelay=Math.min(i,8)*70+'ms');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{words.forEach(e=>e.classList.add('on'));items.forEach(e=>e.classList.add('on'))}));
    root.querySelectorAll('.cnt').forEach(e=>{const to=+e.dataset.to;if(!isFinite(to))return;const t0=performance.now();const step=n=>{const p=Math.min(1,(n-t0)/900),v=Math.round(to*(1-Math.pow(1-p,3)));e.textContent=v+(e.dataset.suf||'');if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)});
  }
  const view=document.getElementById('view');
  if(view){let q=false;new MutationObserver(()=>{if(q)return;q=true;Promise.resolve().then(()=>{q=false;apply()})}).observe(view,{childList:true});apply()}
  /* ---------- Свечение под пальцем ---------- */
  document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card,.opt');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--x',(e.clientX-r.left)+'px');c.style.setProperty('--y',(e.clientY-r.top)+'px')}},{passive:true});
})();
