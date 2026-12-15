(() => {
    'use strict';
    // Public product IDs only. The live catalog is verified against Dodo before release.
    const products = {
        "rainy-cottage": "pdt_0Nu7nKFkcR4BpLd9Uupi3",
        "bloom-room": "pdt_0Nu7nYbGjskWWH9Gi3CSb",
        "moonlit-library": "pdt_0Nu7ng95XdI3zepComLAr",
        "cozy-cottage": "pdt_0Nu7nmgnimK4pwRHDC77s",
        "peach-desktop": "pdt_0Nu7nmvpxCySSADl03iup",
        "neon-arcade": "pdt_0Nu7nwC6XE0om8eDSLti8",
        "pocket-stereo": "pdt_0Nu7o8W9bT9ODvozQH0yd",
        "retro-desktop": "pdt_0Nu7oJrq1YZ6qBSoj39Ti",
        "liquid-chrome": "pdt_0Nu7oKHsSIBhxls8VZ2iU",
        "obsidian-wave": "pdt_0Nu7ohHvVAMsLvPcADMnn",
        "prism-glass": "pdt_0Nu7oxI4BTVhVjoMeqiwt",
        "dark-minimal": "pdt_0Nu7pJvCuLehTgEMqhDxa"
    };
    const $ = id => document.getElementById(id);
    const cards = [...document.querySelectorAll('.choice')];
    const designs = cards.map(c => c.dataset.design);
    const families = ['Cozy Cottage', 'Retro Desktop', 'Dark Minimal'];
    const palette = ['#ffbf72','#ffbfa8','#e2b6ff','#ffabc6','#80faff','#ffdc71','#aeedff','#ff9969','#cfbaff'];
    const stories = [
        'A sleeping cat, amber lamplight and rain on the window.',
        'A sleepy rabbit, soft daylight and petals drifting past the glass.',
        'A little cat in a wizard hat, warm bookshelves and a violet night sky.',
        'A peach computer with cat ears, pixel hearts and a blinking smile.',
        'A miniature arcade cabinet, pulsing hearts and a purple neon floor.',
        'A mint music player with moving equalizer bars and oversized headphones.',
        'A polished chrome loop in motion against a cool charcoal backdrop.',
        'Dark layered metal turns around a warm strip of orange light.',
        'Violet glass plates catch light around a floating core.'
    ];
    const sizes = {circle:[960,960],wide:[1280,720],classic:[1120,840],hexagon:[1088,944],portrait:[720,1280],square:[960,960]};
    const query = new URLSearchParams(location.search);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const video = $('motion'), opening = $('opening'), photo = $('photo'), shape = $('shape');
    let selected = query.get('design') === 'orbit' ? -1 : Math.max(0,designs.indexOf(query.get('design')));
    let paused = reduced.matches, clean = false, blob = '', x = 0, y = 0, drag, generation = 0;
    if (Object.hasOwn(sizes,query.get('shape'))) shape.value = query.get('shape');
    const design = () => designs[selected] || 'orbit';
    function metric(event, params = {}) {
        if(location.hostname !== 'obsmaskgenerator.com') return;
        function gtag() { window.dataLayer.push(arguments); }
        if (Array.isArray(window.dataLayer)) gtag('event', event, {
            send_to:'G-C84663S6K3', frame_shape:shape.value, frame_design:design(),
            frame_entry:query.get('from')==='homepage' ? 'homepage_feature' : 'other', ...params
        });
    }
    function photoTransform(){
        const z = +$('zoom').value;
        const clamp = (v,limit) => Math.max(-limit,Math.min(limit,v));
        const limit = 50 * (z - 1);
        x = clamp(x,limit); y = clamp(y,limit);
        photo.style.transform = 'translate('+x+'%, '+y+'%) scale('+z+')';
    }
    function renderFrame(){
        if(section!=='Webcam')return;
        const id = ++generation;
        const free = selected < 0, kind = shape.value;
        let [w,h] = sizes[kind], pad = 96;
        if(free){ w *= .75; h *= .75; pad=48; }
        const room = 'preview/'+(free ? 'moonlit-library' : design())+'/room.webp';
        $('background').style.backgroundImage = 'url("'+room+'")';
        if(!blob) photo.src = room;
        photo.style.objectPosition = blob ? 'center' : '86% 54%';
        opening.classList.toggle('custom',!!blob && cam.hidden);
        $('photoTools').hidden = !blob || !cam.hidden;
        $('camera').style.width = (88*9/16*(w+2*pad)/(h+2*pad))+'%';
        opening.style.inset = (100*pad/(h+2*pad))+'% '+(100*pad/(w+2*pad))+'%';
        const radius = free ? 26 : [48,18,8][Math.floor(selected/3)];
        opening.style.borderRadius = kind==='circle' ? '50%' : kind==='hexagon' ? '0' : (radius/w*100)+'% / '+(radius/h*100)+'%';
        opening.style.clipPath = kind==='hexagon' ? 'polygon(0 50%,25% 0,75% 0,100% 50%,75% 100%,25% 100%)' : 'none';
        const file = free ? 'preview/orbit-'+kind : 'preview/'+design()+'/'+kind+(clean?'-clean':'');
        $('still').src = file+'.webp';
        $('still').hidden = false;
        $('trim').hidden = free;
        $('decor').setAttribute('aria-pressed',!clean);
        $('clean').setAttribute('aria-pressed',clean);
        $('mode').textContent = free ? 'Free Orbit preview' : 'Frame preview';
        $('pause').hidden = false;
        $('pause').textContent = paused ? 'Play' : 'Pause';
        video.pause(); video.hidden = true;
        video.removeAttribute('src'); video.load();
        if(paused) return;
        function fallback(){
            if(id!==generation) return;
            video.hidden = true; $('still').hidden = false;
            $('mode').textContent = 'Still preview'; $('pause').hidden = true;
        }
        video.onplaying = () => {
            if(id!==generation) return;
            // Some browsers decode the color track but discard WebM transparency.
            const canvas = document.createElement('canvas');
            canvas.width=canvas.height=1;
            const ctx=canvas.getContext('2d');
            try {
                ctx.drawImage(video,Math.floor(video.videoWidth/2),Math.floor(video.videoHeight/2),1,1,0,0,1,1);
                if(ctx.getImageData(0,0,1,1).data[3]>30){ video.pause();fallback();return; }
            } catch { /* A local file preview can restrict canvas reads. */ }
            video.hidden=false; $('still').hidden=true;
        };
        video.onerror = fallback;
        video.src = file+'.webm';
        video.play().catch(fallback);
    }
    function button(label,key,title,price){
        const product = products[key];
        if(!/^pdt_[a-zA-Z0-9]+$/.test(product)) return;
        const link = document.createElement('a');
        link.textContent = label+' · $'+price.toFixed(2)+' USD';
        link.href = 'https://checkout.dodopayments.com/buy/'+product+'?quantity=1';
        link.setAttribute('aria-label','Buy '+title+' for $'+price.toFixed(2)+' USD');
        link.addEventListener('click',()=>metric('begin_checkout',{currency:'USD',value:price,items:[{item_id:key,item_name:title,price,quantity:1}]}));
        $('cta').append(link);
    }
    function show(scroll){
        const free = selected<0, group = Math.floor(selected/3);
        const family = families[group], name = free?'Orbit':cards[selected].textContent.trim();
        $('group').textContent = free ? 'Free starter set' : family;
        document.documentElement.style.setProperty('--accent',palette[selected]||'#c8baff');
        $('name').textContent = name;
        $('desc').textContent = free ? 'A soft band of lilac and aqua light moves around your camera.' : stories[selected];
        $('benefits').hidden = $('support').hidden = free;
        $('cta').replaceChildren();
        if(free){
            const a=document.createElement('a');
            a.href='./orbit-obs-frames.zip';a.download='';a.textContent='Download Orbit for free';
            a.onclick=()=>metric('orbit_download');$('cta').append(a);
            $('status').textContent='Six shapes · WebM, PNG and matching masks · 1.75 MB ZIP';
        }else{
            button('Buy '+name+' pack',design(),name,4.99);
            $('cta').append($('bundle').content.cloneNode(true));
            $('trio').textContent = family+' · 3 packs';
            for (const card of cards.slice(group*3,group*3+3)) {
                const item = document.createElement('button');
                const title = card.textContent.trim();
                item.type = 'button';
                item.append(card.querySelector('img').cloneNode(),document.createTextNode(title));
                item.setAttribute('aria-label','Preview '+title);
                item.setAttribute('aria-pressed',card===cards[selected]);
                item.onclick=()=>{card.click();catButtons[groups.indexOf(section)].focus({preventScroll:true})};
                $('members').append(item);
            }
            button('Buy all 3 '+family+' packs',family.toLowerCase().replaceAll(' ','-'),family+' trio',9.99);
            $('cta').lastElementChild.setAttribute('aria-describedby','members');
            $('status').textContent = $('cta').children.length ?
                'One-time payment via Dodo Payments (SaveTimeTools). Download links by email. Local currency and taxes shown at checkout.' :
                'Paid downloads are being prepared. Try Orbit for free below.';
        }
        cards.forEach((c,i)=>c.setAttribute('aria-pressed',selected===i));
        $('freeTry').setAttribute('aria-pressed',free);
        openGroup(section,item);
        if(scroll) $('studio').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    }
    function updateAddress(){
        const url=new URL(location.href);
        url.searchParams.set('design',design());url.searchParams.set('shape',shape.value);url.hash='';
        if(section==='Webcam')url.searchParams.delete('view');
        else url.searchParams.set('view',section.toLowerCase());
        if(location.protocol !== 'file:') history.replaceState(null,'',url);
    }
    cards.forEach((card,i)=>card.onclick=()=>{selected=i;show(true);updateAddress();metric('frame_preview')});
    // The gallery contains only small public samples. All paths come from the pack catalog.
    const groups = ['Webcam','Scenes','Timer','Layouts','Alerts','Transitions','Backdrops','Chat','Panels','Banners','Accents','Masks','Editor'];
    const hints = {
        Scenes:'4K MP4 loop and matching PNG. Watch a silent preview or switch to the still.',
        Backdrops:'4K animated background with a matching still. Add your own text or camera in OBS.',
        Layouts:'PNG overlay. The patterned areas are transparent for your camera, chat or gameplay.',
        Alerts:'Animated WebM and matching PNG. Add usernames and event triggers through your alert service.',
        Transitions:'1.4-second WebM stinger shown between two scenes. Set the OBS switch point to 700 ms.',
        Chat:'Transparent chat frame PNG. Add your own chat widget in OBS.',
        Panels:'Channel panel PNG · 640 × 160. Personalize the blank panel in the included editor.',
        Banners:'Channel artwork PNG. Personalize your text in the offline editor.',
        Accents:'Layer these decorations over your scenes. Animated versions also include still PNGs.',
        Masks:'PNG alpha mask for OBS. White shows the visible camera area.',
        Timer:'Live demo of the countdown over Starting Soon. The pack includes a five-minute HTML timer and an offline editor for duration, name, position and end label.'
    };
    const sceneOrder = ['Starting soon','Be right back','Stream ending','Offline'];
    const editorInfo = {
        'Stream editor':['editor.jpg','Open Start here.html offline to personalize the timer, channel name, title, position and end label. The editor can save an OBS browser overlay.'],
        'Channel artwork':['artwork.jpg','Customize text on Twitch, YouTube and social banners or a blank panel. The paid editor saves the artwork as a PNG.'],
        'Setup guide':['guide.webp','Setup.txt covers scene loops, countdowns, masks, layouts, alerts, transitions and artwork. This is an excerpt.'],
        'License':['license.webp','One license per creator. Monetized streams and videos are allowed. Do not redistribute or resell source files.']
    };
    const player=$('assetVideo'), poster=$('assetPoster'), screen=$('screen'), viewer=$('assetViewer');
    let section=groups.find(key=>key.toLowerCase()===query.get('view'))||'Webcam', item=0, timerTick, endTime, stillMode=false, previewVersion=0;
    let catalog;
    const ready=fetch('gallery/catalog.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{catalog=data}).catch(()=>{});
    const catButtons = groups.map(key=>{
        const b=document.createElement('button');
        b.textContent=key;
        b.onclick=()=>openGroup(key,0,true);
        $('categoryList').append(b);
        return b;
    });
    function listFor(group){
        const dir='gallery/'+design()+'/';
        if(group==='Editor')return Object.entries(editorInfo).map(([label,[file,detail]])=>({label,detail,image:dir+file}));
        if(group==='Timer')return [{...listFor('Scenes')[0],label:'Countdown',detail:hints.Timer}];
        const files=catalog[design()][group];
        const keys=group==='Scenes'?sceneOrder:Object.keys(files);
        const entries=keys.map(label=>{
            const [base,format]=files[label];
            return {label,format,image:dir+base+'.webp',clip:format?dir+base+'.mp4':'',detail:hints[group]};
        });
        if(group==='Layouts')for(const [label,[base]] of Object.entries(catalog[design()].Vertical))
            entries.push({label:'Vertical '+label,image:dir+base+'.webp',detail:'Portrait PNG overlay · 2160 × 3840. Use a vertical OBS canvas.'});
        return entries;
    }
    function tick(){
        const s=Math.max(0,Math.ceil((endTime-Date.now())/1000));
        $('digits').textContent=s?String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):'LIVE';
        if(!s)clearInterval(timerTick);
    }
    let heldTime=null;
    $('holdTimer').onclick=()=>{
        if(heldTime===null){
            heldTime=Math.max(0,endTime-Date.now());
            clearInterval(timerTick);
            $('holdTimer').textContent='Resume timer';
        }else{
            endTime=Date.now()+heldTime;
            heldTime=null;
            tick();timerTick=setInterval(tick,250);
            $('holdTimer').textContent='Pause timer';
        }
    };
    function startTimer(){
        heldTime=null;
        $('holdTimer').textContent='Pause timer';
        clearInterval(timerTick);
        endTime=Date.now()+Number($('durationDemo').value)*60000;
        tick();timerTick=setInterval(tick,250);
    }
    $('durationDemo').onchange=$('restartTimer').onclick=startTimer;
    $('channelDemo').oninput=()=>{$('streamer').textContent=$('channelDemo').value.trim()};
    function resetMedia(){
        clearInterval(timerTick);
        player.onplaying=player.onerror=null;
        player.pause();player.removeAttribute('src');player.load();
        player.hidden=true;poster.hidden=false;
    }
    function fillThumbs(entries,quick){
        $('assetList').replaceChildren();
        entries.forEach((entry,i)=>{
            const button=document.createElement('button'),img=new Image(),title=document.createElement('span');
            img.alt='';img.loading='lazy';img.src=entry.image;
            title.textContent=entry.label;button.append(img,title);
            if(entry.clip)button.classList.add('hasMotion');
            if(!quick)button.setAttribute('aria-pressed',i===item);
            button.onclick=()=>openGroup(quick?(i===4?'Timer':'Scenes'):section,quick&&i===4?0:i,true);
            $('assetList').append(button);
        });
    }
    async function openGroup(key,index=0,user=false){
        const version=++previewVersion;
        const free=selected<0;
        section=free?'Webcam':key;
        const isFrame=section==='Webcam';
        resetMedia();
        $('packNav').hidden=$('assetRail').hidden=free;
        $('previewTitle').textContent=free?'Orbit':cards[selected].textContent.trim()+' · Full pack';
        $('frameViewer').hidden=!isFrame; viewer.hidden=isFrame;
        catButtons.forEach((b,i)=>b.setAttribute('aria-pressed',groups[i]===section));
        if(!isFrame){
            ++generation;video.pause();releaseCamera();
        }else renderFrame();
        if(free)return;
        if(user){
            updateAddress();
            metric('pack_preview',{asset_category:section,asset_index:index});
            if(!$('wideViewer').open && $('packNav').getBoundingClientRect().top<0)
                $('packNav').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
        }
        if(!catalog)await ready;
        if(version!==previewVersion)return;
        if(!catalog){
            $('assetRail').hidden=false;
            $('railTitle').textContent='Could not load previews. Refresh the page to retry.';
            if(!isFrame){viewer.hidden=true;$('frameViewer').hidden=false;renderFrame()}
            return;
        }
        if(isFrame){
            $('railTitle').textContent='Watch the included screens';
            fillThumbs([...listFor('Scenes'),...listFor('Timer')],true);
            return;
        }
        const entries=listFor(section);
        item=(index+entries.length)%entries.length;
        const current=entries[item],timer=section==='Timer';
        $('assetRail').hidden=entries.length===1;
        $('railTitle').textContent=section+' · '+entries.length+' included';
        fillThumbs(entries,false);
        $('assetName').textContent=current.label;
        $('assetDetail').textContent=current.detail;
        $('prevAsset').hidden=$('nextAsset').hidden=entries.length===1;
        $('timerSettings').hidden=$('clockBadge').hidden=!timer;
        if(timer){
            $('clockBadge').className=design();
            startTimer();
        }
        screen.dataset.group=section;
        poster.alt=current.label+' preview';poster.src=current.image;
        player.setAttribute('aria-label',current.label+' preview');
        $('playAsset').hidden=!current.clip;
        $('staticAsset').hidden=!current.clip||timer||section==='Transitions';
        $('staticAsset').textContent='View PNG';
        stillMode=false;
        if(!current.clip)return;
        const fallback=()=>{
            if(version!==previewVersion)return;
            player.hidden=true;poster.hidden=false;
            $('playAsset').textContent=section==='Timer'?'Play scene':'Play';
        };
        player.onerror=()=>{fallback();$('assetDetail').textContent='Video unavailable. Showing the still preview.'};
        player.onplaying=()=>{
            if(version!==previewVersion||stillMode)return;
            player.hidden=false;poster.hidden=true;
            $('playAsset').textContent=section==='Timer'?'Pause scene':'Pause';
        };
        player.src=current.clip;
        $('playAsset').textContent=section==='Timer'?'Play scene':'Play';
        if(!reduced.matches)player.play().catch(fallback);
    }
    $('playAsset').onclick=()=>{
        if(player.paused)player.play().catch(()=>{$('assetDetail').textContent='Could not play this clip. Try again.'});
        else {player.pause();$('playAsset').textContent='Play'}
    };
    $('staticAsset').onclick=()=>{
        stillMode=!stillMode;
        player.pause();player.hidden=true;poster.hidden=false;
        $('playAsset').hidden=stillMode;
        $('staticAsset').textContent=stillMode?'Watch animation':'View PNG';
        if(!stillMode)$('playAsset').click();
    };
    $('prevAsset').onclick=()=>openGroup(section,item-1,true);
    $('nextAsset').onclick=()=>openGroup(section,item+1,true);
    const wide=$('wideViewer');
    $('expandAsset').onclick=()=>{
        if(wide.open){wide.close();return}
        const resume=!player.paused;
        wide.append(viewer);wide.showModal();$('expandAsset').textContent='Close';
        if(resume)player.play().catch(()=>{});
    };
    wide.onclose=()=>{
        const resume=!player.paused;
        wide.before(viewer);$('expandAsset').textContent='Enlarge';$('expandAsset').focus({preventScroll:true});
        if(resume)player.play().catch(()=>{});
    };


    $('freeTry').onclick=()=>{selected=-1;show(true);updateAddress();metric('frame_preview')};
    document.querySelectorAll('[data-free]').forEach(a=>a.onclick=()=>metric('orbit_download'));
    $('decor').onclick=()=>{clean=false;renderFrame()};
    $('clean').onclick=()=>{clean=true;renderFrame()};
    shape.onchange=()=>{renderFrame();updateAddress();metric('frame_preview')};
    $('pause').onclick=()=>{
        paused=!paused;
        if(paused){video.pause();$('pause').textContent='Play'}
        else if(video.hidden)renderFrame();
        else {video.play().catch(()=>renderFrame());$('pause').textContent='Pause'}
    };
    reduced.onchange=()=>{paused=reduced.matches;if(section==='Webcam')renderFrame();else if(paused){player.pause();$('playAsset').textContent='Play'}};
    const cam = $('webcam'), live = $('live');
    let cameraRequest = 0, starting = false;
    function releaseCamera() {
        ++cameraRequest;
        starting = false;
        cam.srcObject?.getTracks().forEach(track=>track.stop());
        cam.srcObject = null;
        cam.hidden = true;
        photo.hidden = false;
        $('photoTools').hidden = !blob;
        opening.classList.toggle('custom',!!blob);
        live.textContent = 'Try webcam';
        live.setAttribute('aria-pressed','false');
        $('privacyNote').textContent = 'Camera off · Video only, no audio. Nothing is recorded or uploaded.';
    }
    live.onclick = async () => {
        $('msg').textContent = '';
        if (starting || cam.srcObject) return releaseCamera();
        if (!navigator.mediaDevices?.getUserMedia) {
            $('msg').textContent='Camera preview requires a supported browser on HTTPS. You can still try a photo.';
            return;
        }
        const request = ++cameraRequest;
        starting = true;
        live.textContent = 'Cancel webcam';
        $('privacyNote').textContent = 'Allow camera access in your browser to preview. No microphone needed.';
        try {
            const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
            if (request!==cameraRequest || document.hidden) {
                stream.getTracks().forEach(t=>t.stop());
                if(request===cameraRequest) releaseCamera();
                return;
            }
            cam.srcObject = stream;
            stream.getVideoTracks()[0].onended = () => {
                if (request!==cameraRequest) return;
                releaseCamera();
                $('msg').textContent='Camera disconnected. Try again or choose a photo.';
            };
            await cam.play();
            if (request!==cameraRequest) return;
            starting = false;
            cam.hidden = false;
            photo.hidden = true;
            $('photoTools').hidden = true;
            opening.classList.remove('custom');
            live.textContent = 'Stop webcam';
            live.setAttribute('aria-pressed','true');
            $('privacyNote').textContent = 'Camera on · Mirrored preview only. Nothing is recorded or uploaded.';
        } catch(err) {
            if (request!==cameraRequest) return;
            releaseCamera();
            $('msg').textContent=err.name==='NotAllowedError'
                ? 'Camera access was blocked. Allow it in site settings or try a photo.'
                : 'Camera unavailable. Check the connection or close other camera apps, then try again.';
        }
    };
    document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseCamera()});
    window.addEventListener('pagehide',releaseCamera);
    document.addEventListener('click',event=>{
        if(event.target.closest('a[href]:not([download]):not([href^="#"])'))releaseCamera();
    });

    const orbit = $('orbitLoop'), toggle = $('orbitPlay');
    let orbitPaused = reduced.matches, inView = false;
    function syncOrbit() {
        const play = !orbitPaused && inView && !document.hidden;
        toggle.textContent = orbitPaused ? 'Play' : 'Pause';
        toggle.setAttribute('aria-label',toggle.textContent+' Orbit animation');
        orbit.parentElement.classList.toggle('moving',play && !reduced.matches);
        if (!play) { orbit.pause(); return; }
        if (!orbit.hasAttribute('src')) orbit.src = 'preview/orbit-circle.webm';
        orbit.play().catch(e=>{
            if(e.name==='AbortError')return;
            orbitPaused=true;
            syncOrbit();
            if(orbit.error)toggle.hidden=true;
        });
    }
    toggle.onclick=()=>{orbitPaused=!orbitPaused;syncOrbit()};
    reduced.addEventListener('change',()=>{orbitPaused=reduced.matches;syncOrbit()});
    document.addEventListener('visibilitychange',syncOrbit);
    if('IntersectionObserver' in window){
        new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncOrbit()}).observe(orbit);
    }else{inView=true;syncOrbit()}
    $('choose').onclick=()=>$('upload').click();
    function replacePhoto(url){
        releaseCamera();
        if(blob) URL.revokeObjectURL(blob);
        blob=url; x=0;y=0;$('zoom').value=1;photoTransform();
        if(blob)photo.src=blob;
        $('upload').value='';$('msg').textContent='';renderFrame();
    }
    $('upload').onchange=async()=>{
        const file=$('upload').files[0];
        if(!file) return;
        if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>16*1024*1024){
            $('msg').textContent='Choose a PNG, JPG or WebP up to 16 MB.';return;
        }
        const url=URL.createObjectURL(file), im=new Image(); im.src=url;
        try { await im.decode();replacePhoto(url); }
        catch { URL.revokeObjectURL(url);$('msg').textContent='This image could not be opened. Try another photo.'; }
    };
    $('remove').onclick=()=>replacePhoto('');
    $('zoom').oninput=photoTransform;
    opening.onpointerdown=e=>{
        if(!blob || !cam.hidden)return;
        opening.setPointerCapture(e.pointerId);
        if(+$('zoom').value===1) $('zoom').value=1.25;
        drag=[e.clientX,e.clientY,x,y];
    };
    opening.onpointermove=e=>{
        if(!drag||!opening.hasPointerCapture(e.pointerId))return;
        x=drag[2]+100*(e.clientX-drag[0])/opening.offsetWidth;
        y=drag[3]+100*(e.clientY-drag[1])/opening.offsetHeight;
        photoTransform();
    };
    opening.onlostpointercapture=()=>{drag=null};
    show(false);
    if(query.get('from')==='homepage') metric('frame_store_visit');
})();
