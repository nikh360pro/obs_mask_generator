// Add an optional product sample only after the download has already started.
(() => {
    const tool=document.body.dataset.studio;
    const destinations={
        mask:['obsidian-wave','webcam','See this mask in motion'],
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
    // The visitor can switch the look of the frame around the mask they just made.
    const looks=[['obsidian-wave','Dark metal','#ff9969'],['liquid-chrome','Chrome','#aeedff'],['rainy-cottage','Cozy','#ffbf72']];
    let look='',typed='';
    function record(event){
        if(window.obsAnalyticsAllowed===false||location.hostname!=='obsmaskgenerator.com'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
        function gtag(){window.dataLayer?.push(arguments)}
        gtag('event',event,{send_to:'G-C84663S6K3',frame_entry:tool+'_export'});
    }
    async function logoThumbnail(src){
        if(!src)return '';
        const image=new Image();image.src=src;
        await image.decode();
        const thumb=document.createElement('canvas');
        thumb.width=thumb.height=224;
        const scale=224/Math.max(image.width,image.height);
        thumb.getContext('2d').drawImage(image,(224-image.width*scale)/2,(224-image.height*scale)/2,image.width*scale,image.height*scale);
        return thumb.toDataURL();
    }
    async function preview(format){
        if(!Object.hasOwn(destinations,tool))return;
        const zip=format==='zip';
        const base='/webcam-frames/';
        let [design,view,title]=destinations[tool];
        if(tool==='mask'&&!zip&&look)design=look;
        if(tool==='starting-screen'){
            const packs=['rainy-cottage','bloom-room','moonlit-library','pocket-stereo','peach-desktop',
                'neon-arcade','liquid-chrome','obsidian-wave','prism-glass'];
            const chosen=document.body.dataset.exportPack;
            if(packs.includes(chosen))design=chosen;
            title='Explore '+design.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ')+' · 4K stream pack';
        }
        const mask=tool==='mask'&&!zip;
        const screen=tool==='starting-screen'?window.obsScreenSample:null;
        const scene=({starting:'starting-soon',brb:'be-right-back',ending:'stream-ending',offline:'offline'})[screen?.type]||'starting-soon';
        const pack=design.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ');
        const carry={design,logo:'',color:screen?.color|| (design==='obsidian-wave'?'#ff9969':design==='liquid-chrome'?'#aeedff':'#ffbf72'),name:mask?typed:''};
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
        if(screen){
            q.set('scene',screen.type);
            link.href=url.pathname+url.search;
        }
        link.onclick=()=>{
            if(screen||mask||tool==='overlay-generator'){
                try{sessionStorage.setItem('obs-screen-preview',JSON.stringify({...carry,time:Date.now(),tool}))}catch{}
            }
            record('frame_offer_click');
        };
        link.classList.add('motion-offer');
        if(!mask)link.querySelector('strong').textContent=zip?'Animate your webcam':screen?'Complete your stream':title;
        else link.querySelector('strong').textContent=q.has('mask')?'Your mask, animated with your name':'An animated frame for your webcam';
        link.querySelector('small').textContent=mask?'Live preview. Includes matching Starting Soon, BRB and alerts.':pack+' · Frames, 4K screens & alerts';
        const action=link.lastElementChild;
        action.className='offer-price';
        action.removeAttribute('aria-hidden');
        action.textContent=mask?'Get this frame · $2.99 →':'View pack · $2.99 →';
        const poster=link.querySelector('img');
        poster.src=base+'preview/'+design+'/room.webp';
        poster.hidden=false;
        const sample=document.createElement('span');
        sample.className='motion-sample';
        sample.setAttribute('aria-hidden','true');
        let paint,video,raf,shown=false,disposed=false,visible=false,last=-100,field;
        function impression(){
            if(visible&&!shown&&window.obsAnalyticsAllowed!==false){shown=true;record('frame_offer_seen')}
        }
        window.addEventListener('obs-analytics-ready',impression);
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
            impression();
            sync();
        });
        observer.observe(link);
        document.addEventListener('visibilitychange',sync);
        reduced.addEventListener('change',sync);
        runs.set(link,()=>{
            window.removeEventListener('obs-analytics-ready',impression);
            field?.remove();
            disposed=true;observer.disconnect();document.removeEventListener('visibilitychange',sync);
            reduced.removeEventListener('change',sync);sync();sample.remove();
        });
        if(view==='webcam'){
            await loadRenderer();
            if(disposed)return;
            const canvas=document.createElement('canvas'),atlas=new Image();
            const id=design==='obsidian-wave'?7:design==='liquid-chrome'?6:0;
            if(id){atlas.src=base+'sculpture-'+id+'.webp';await atlas.decode()}
            if(disposed)return;
            const cfg={name:carry.name,strength:85,shape:q.get('shape')||'circle',color:carry.color};
            if(mask&&q.get('mask')==='saved')cfg.outline=JSON.parse(sessionStorage.getItem('obs-outline'));
            let f=createFrame(canvas,id,cfg,null,atlas);
            if(mask||tool==='overlay-generator'){
                field=document.createElement('label');
                field.className='offer-name';
                field.append('Try your name');
                const input=document.createElement('input');
                input.type='text';input.placeholder='Channel name';input.autocomplete='off';input.maxLength=24;input.value=carry.name;
                input.oninput=()=>{
                    carry.name=cfg.name=input.value.trim();if(mask)typed=carry.name;
                    f=createFrame(canvas,id,cfg,null,atlas);
                    canvas.width=Math.round(f.W*scale);canvas.height=Math.round(f.H*scale);
                    paint=f.paint;paint(.22);
                };
                field.append(input);
                if(mask){
                    const picker=document.createElement('span');
                    picker.className='offer-looks';picker.setAttribute('role','group');picker.setAttribute('aria-label','Frame style');
                    for(const [key,label,color] of looks){
                        const b=document.createElement('button');
                        b.type='button';b.textContent=label;b.style.setProperty('--dot',color);
                        b.setAttribute('aria-pressed',key===design);
                        b.onclick=()=>{look=key;preview(format).catch(()=>{})};
                        picker.append(b);
                    }
                    const row=document.createElement('div');
                    row.className='offer-row';row.append(picker,field);field=row;
                }
                link.after(field);
            }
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
            const prefix=base+'gallery/'+design+'/scenes-'+scene;
            video.poster=prefix+'.webp';
            video.muted=true;video.loop=true;video.playsInline=true;
            if(!reduced.matches)video.src=prefix+'.mp4';
            video.onerror=()=>{
                if(disposed)return;
                const still=new Image();still.alt='';still.src=video.poster;
                video.replaceWith(still);
            };
            sample.append(video);
            if(screen?.logo){
                carry.logo=await logoThumbnail(screen.logo).catch(()=>'');
                if(disposed)return;
                if(carry.logo){
                    const mark=new Image();mark.alt='';mark.src=carry.logo;mark.className='offer-mark';
                    mark.style.borderColor=carry.color;
                    sample.append(mark);
                }
            }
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
