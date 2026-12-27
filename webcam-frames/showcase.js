(()=>{
 const themes=[["night-tide","Night Tide","ff699b"],["breach","Breach","ff5149"],["sky-rush","Sky Rush","efaeff"],["black-alloy","Black Alloy","ffba60"],["escape-velocity","Escape Velocity","7acaff"]];
 const el=id=>document.getElementById(id),film=el('featureFilm'),panel=film.closest('section'),strip=el('filmStrip'),pause=el('filmPause');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const root='/webcam-frames/worlds/',clip=i=>root+themes[i][0]+'-0';
 let compact=false,index=0,timer,visible=false,paused=reduce.matches||!!navigator.connection?.saveData,rounds=0,version=0;
 const buttons=themes.map(([slug,name],i)=>{
   const b=document.createElement('button'),im=new Image();
   im.alt='';im.src=root+slug+'-tile.webp?v=cinema28';b.type='button';b.setAttribute('aria-label',name);b.title=name;
   b.append(im);b.onclick=()=>select(i,true);strip.append(b);return b;
 });
 async function sync(){
   const id=++version,src=clip(index);
   clearTimeout(timer);
   pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Play previews':'Pause previews');
   if(paused||document.hidden||!visible){loopPlayer.pause(film);if(compact)film.poster=src+'.webp?v=cinema28';return}
   if(!compact)try{await loopPlayer.play(film,loopPlayer.clip(src,true))}
   catch(e){
     if(id!==version)return;
     if(e.name==='NotAllowedError'){paused=true;sync();return}
     compact=true;loopPlayer.clear(film);
   }
   if(id!==version)return;
   if(compact)film.poster=src+'.motion.webp?v=cinema28';
   if(!panel.matches(':focus-within')&&!panel.matches(':hover')&&rounds<themes.length){
     timer=setTimeout(()=>{rounds++;select(index+1)},8000);
   }
 }
 film.ontimeupdate=()=>{
    if(film.currentTime>5&&rounds<themes.length&&!panel.matches(':focus-within,:hover'))loopPlayer.warm(loopPlayer.clip(clip((index+1)%themes.length),true));
 };
 function select(n,manual=false){
   compact=false;index=(n+themes.length)%themes.length;
   const [slug,name,color]=themes[index];
   if(manual)rounds=0;
   film.poster=clip(index)+'.webp?v=cinema28';loopPlayer.clear(film);
   el('filmName').textContent=name;panel.style.setProperty('--glint','#'+color);
   el('filmLink').href=el('filmOpen').href='/webcam-frames/?from=homepage&design='+slug;
   el('filmLink').setAttribute('aria-label','Preview '+name);
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',index===i));sync();
 }
 el('filmPrev').onclick=()=>select(index-1,true);el('filmNext').onclick=()=>select(index+1,true);
 pause.onclick=()=>{paused=!paused;rounds=0;sync()};
 reduce.onchange=()=>{paused=reduce.matches;sync()};
 document.addEventListener('visibilitychange',sync);
 for(const e of ['mouseenter','mouseleave','focusin','focusout'])panel.addEventListener(e,()=>requestAnimationFrame(sync));
 select(0);
 if(window.IntersectionObserver)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(panel);
 else{visible=true;sync()}
})();
