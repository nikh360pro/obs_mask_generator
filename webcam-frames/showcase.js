(()=>{
 const themes=[["night-tide","Night Tide","ff699b"],["breach","Breach","ff5149"],["sky-rush","Sky Rush","efaeff"],["black-alloy","Black Alloy","ffba60"],["escape-velocity","Escape Velocity","7acaff"]];
 const el=id=>document.getElementById(id),film=el('featureFilm'),panel=film.closest('section'),strip=el('filmStrip'),pause=el('filmPause');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let compact=false,index=0,timer,visible=false,paused=reduce.matches||!!navigator.connection?.saveData,rounds=0;
 const buttons=themes.map(([slug,name],i)=>{
   const b=document.createElement('button'),im=new Image();
   im.alt='';im.src='/webcam-frames/worlds/'+slug+'-tile.webp';b.type='button';b.setAttribute('aria-label',name);b.title=name;
   b.append(im);b.onclick=()=>select(i,true);strip.append(b);return b;
 });
 function sync(){
   clearTimeout(timer);
   pause.textContent=paused?'▶':'Ⅱ';
   pause.setAttribute('aria-label',paused?'Play previews':'Pause previews');
   if(paused||document.hidden||!visible){film.pause();if(compact)film.poster='/webcam-frames/worlds/'+themes[index][0]+'-0.webp';return}
   if(compact)film.poster='/webcam-frames/worlds/'+themes[index][0]+'-0.motion.webp';else if(!film.hasAttribute('src'))film.src='/webcam-frames/worlds/'+themes[index][0]+'-short.mp4';
   if(!compact)film.play().catch(e=>{if(e.name==='NotAllowedError'){paused=true;sync()}});
   if(!panel.matches(':focus-within')&&!panel.matches(':hover')&&rounds<themes.length){
     timer=setTimeout(()=>{rounds++;select(index+1)},8000);
   }
 }
 function select(n,manual=false){
   compact=false;index=(n+themes.length)%themes.length;
   const [slug,name,color]=themes[index];
   if(manual)rounds=0;
   film.pause();film.removeAttribute('src');film.poster='/webcam-frames/worlds/'+slug+'-0.webp';film.load();
   el('filmName').textContent=name;panel.style.setProperty('--glint','#'+color);
   el('filmLink').href=el('filmOpen').href='/webcam-frames/?from=homepage&design='+slug;
   el('filmLink').setAttribute('aria-label','Preview '+name);
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',index===i));
   sync();
 }
 film.onerror=()=>{if(film.error&&film.hasAttribute('src')){compact=true;film.removeAttribute('src');film.load();sync()}};
 el('filmPrev').onclick=()=>select(index-1,true);el('filmNext').onclick=()=>select(index+1,true);
 pause.onclick=()=>{paused=!paused;rounds=0;sync()};
 reduce.onchange=()=>{paused=reduce.matches;sync()};
 document.addEventListener('visibilitychange',sync);
 for(const e of ['mouseenter','mouseleave','focusin','focusout'])panel.addEventListener(e,()=>requestAnimationFrame(sync));
 select(0);
 if(window.IntersectionObserver)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(panel);
 else{visible=true;sync()}
})();
