// Add an optional product sample only after the download has already started.
(() => {
    const tool=document.body.dataset.studio;
    const destinations={
        mask:['rainy-cottage','webcam','See this mask in motion'],
        'overlay-generator':['liquid-chrome','webcam','Try a chrome frame with your name'],
        'countdown-timer':['peach-desktop','timer','Try a retro countdown'],
        'starting-screen':['rainy-cottage','scenes','Add your logo to Rainy Cottage'],
        'chat-overlay-editor':['neon-arcade','chat','Preview 4 matching chat frames'],
        'vertical-stream-layout':['liquid-chrome','layouts','Explore the vertical layouts']
    };
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let renderer;
    function loadRenderer(){
        return renderer ||= new Promise((resolve,reject)=>{
            const script=document.createElement('script');
            script.onload=resolve;
            script.onerror=reject;
            script.src='/webcam-frames/signature.js?v=1';
            document.head.append(script);
        });
    }
    const runs=new WeakMap();
    function record(event){
        if(location.hostname!=='obsmaskgenerator.com'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
        function gtag(){window.dataLayer?.push(arguments)}
        gtag('event',event,{send_to:'G-C84663S6K3',frame_entry:tool+'_export'});
    }
    async function preview(format){
        if(!Object.hasOwn(destinations,tool))return;
        const zip=format==='zip';
        const base='/webcam-frames/';
        let [design,view,title]=destinations[tool];
        if(tool==='starting-screen'){
            const packs=['rainy-cottage','bloom-room','moonlit-library','pocket-stereo','peach-desktop',
                'neon-arcade','liquid-chrome','obsidian-wave','prism-glass'];
            const chosen=document.body.dataset.exportPack;
            if(packs.includes(chosen))design=chosen;
            title='Explore '+design.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ')+' · 4K stream pack';
        }
        const mask=tool==='mask'&&!zip;
        let link=mask?document.querySelector('#frame-offer'):document.querySelector(zip?'#zipOffer':'.pack-preview-link');
        if(!link){
            link=document.createElement('a');
            link.className='pack-preview-link';
            if(zip)link.id='zipOffer';
            link.innerHTML='<img alt=""><span><strong></strong><small></small></span><span aria-hidden="true">→</span>';
            const anchor=document.getElementById(zip?'pack-download-btn':'export-note');
            if(!anchor)return;
            (zip?anchor.parentElement:anchor).after(link);
        }
        runs.get(link)?.();
        const url=new URL(mask?link.href:base,location.origin);
        const q=url.searchParams;
        q.set('from',tool);q.set('after','export');q.set('design',design);q.set('view',view);
        if(tool==='overlay-generator'){
            const c=document.getElementById('overlay-canvas');
            if(c)q.set('shape',c.width===c.height?'square':c.width<c.height?'portrait':'wide');
        }
        if(tool==='countdown-timer'){
            const minutes=document.getElementById('minutes')?.value;
            if(['1','5','10','15'].includes(minutes))q.set('minutes',minutes);
        }
        link.href=url.pathname+url.search;
        link.onclick=()=>record('frame_offer_click');
        link.classList.add('motion-offer');
        if(!mask)link.querySelector('strong').textContent=zip?'Give your webcam an animated frame':title;
        link.querySelector('small').textContent='Preview free · Full pack $4.99 · Any 3 for $9.99';
        if(tool==='starting-screen')link.querySelector('small').textContent='Preview scenes, webcam frames and alerts · $4.99 USD once or pick any 3 for $9.99';
        const poster=link.querySelector('img');
        poster.src=base+'preview/'+design+'/room.webp';
        poster.hidden=false;
        const sample=document.createElement('span');
        sample.className='motion-sample';
        sample.setAttribute('aria-hidden','true');
        let paint,video,raf,shown=false,disposed=false,visible=false,last=-100;
        function tick(t){
            if(!visible||disposed||document.hidden)return;
            if(t-last>40){paint((t%10000)/10000);last=t}
            raf=requestAnimationFrame(tick);
        }
        function sync(){
            cancelAnimationFrame(raf);
            if(disposed||!visible||document.hidden||reduced.matches){video?.pause();return}
            if(video)video.play().catch(()=>{});
            else if(paint)raf=requestAnimationFrame(tick);
        }
        const observer=new IntersectionObserver(([e])=>{
            visible=e.isIntersecting;
            if(visible&&!shown){shown=true;record('frame_offer_seen')}
            sync();
        });
        observer.observe(link);
        document.addEventListener('visibilitychange',sync);
        reduced.addEventListener('change',sync);
        runs.set(link,()=>{
            disposed=true;observer.disconnect();document.removeEventListener('visibilitychange',sync);
            reduced.removeEventListener('change',sync);sync();sample.remove();
        });
        if(view==='webcam'){
            await loadRenderer();
            if(disposed)return;
            const canvas=document.createElement('canvas'),atlas=new Image();
            const id=design==='liquid-chrome'?6:0;
            if(id){atlas.src=base+'sculpture-6.webp';await atlas.decode()}
            if(disposed)return;
            const cfg={name:'',strength:85,shape:q.get('shape')||'circle',color:id?'#aeedff':'#ffbf72'};
            if(mask&&q.get('mask')==='saved')cfg.outline=JSON.parse(sessionStorage.getItem('obs-outline'));
            const f=createFrame(canvas,id,cfg,null,atlas);
            const scale=420/Math.max(f.W,f.H);
            canvas.width=Math.round(f.W*scale);canvas.height=Math.round(f.H*scale);
            sample.style.backgroundImage='url("'+poster.src+'")';
            sample.classList.add('motion-camera');
            paint=f.paint;paint(.22);sample.append(canvas);
        }else if(view==='chat'||view==='layouts'){
            const examples=view==='chat'?['chat-decor','chat-night']:['vertical-play','vertical-talk'];
            sample.classList.add('motion-portraits');
            sample.style.backgroundImage='url("'+poster.src+'")';
            for(const name of examples){
                const image=new Image();image.alt='';
                image.src=base+'gallery/'+design+'/'+name+'.webp';
                await image.decode();sample.append(image);
            }
        }else{
            video=document.createElement('video');
            video.poster=base+'gallery/'+design+'/scenes-starting-soon.webp';
            video.muted=true;video.loop=true;video.playsInline=true;
            if(!reduced.matches)video.src=base+'gallery/'+design+'/scenes-starting-soon.mp4';
            sample.append(video);
            if(view==='timer'){
                const clock=document.createElement('b');
                clock.textContent=(q.get('minutes')||'5').padStart(2,'0')+':00';
                sample.append(clock);
            }
        }
        if(disposed)return;
        poster.hidden=true;
        link.prepend(sample);sync();
    }
    window.addEventListener('studio-export',e=>preview(e.detail).catch(()=>{}));
})();
