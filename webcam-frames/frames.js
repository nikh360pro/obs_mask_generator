(() => {
    'use strict';
    // Public product IDs only. The live catalog is verified against Dodo before release.
    const products = {
        "night-tide": "pdt_0Nuywssno6qI6T6U6Vd5p",
        "breach": "pdt_0Nuywti14GP5mVdP93asj",
        "sky-rush": "pdt_0NuywuMoO9OnYcfosWgjB",
        "black-alloy": "pdt_0NuywuixpkycEMNaH0dSG",
        "escape-velocity": "pdt_0NuywvArrkEBRktN5RxUF",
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
    const cards = [...document.querySelectorAll('.choice'), ...document.querySelectorAll('#worldShelf button')];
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
    if (['1','5','10','15'].includes(query.get('minutes'))) $('durationDemo').value=query.get('minutes');
    const referral=query.get('from');
    const sources=['mask','starting-screen','countdown-timer','overlay-generator','chat-overlay-editor','vertical-stream-layout'];
    const entry=query.get('after')==='export' && sources.includes(referral) ? referral+'_export' :
        query.get('mask')==='saved'&&referral!=='homepage'?'mask_export':
        referral==='homepage'?'homepage_feature':
        !referral && query.has('shape') && document.referrer===location.origin+'/'?'mask_export':
        ['starting-screen','countdown-timer','overlay-generator','obs-background-removal'].includes(referral)?referral:'other';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const video = $('motion'), opening = $('opening'), photo = $('photo'), shape = $('shape');
    let selected = query.get('design') === 'orbit' ? -1 : (!query.size && !location.hash ? designs.indexOf('night-tide') : Math.max(0,designs.indexOf(query.get('design'))));
    let paused = reduced.matches, clean = false, blob = '', x = 0, y = 0, drag, generation = 0;
    if (Object.hasOwn(sizes,query.get('shape'))) shape.value = query.get('shape');
    const design = () => designs[selected] || 'orbit';
    // Capture controlled labels only. No input values, filenames, media or per-visitor IDs.
    let store;
    function metric(event, params, action = event) {
        try { store?.send(event, params, action); } catch { /* Keep the shop usable if analytics is blocked. */ }
    }
    function measureStore() {
        if (location.hostname !== 'obsmaskgenerator.com' || !Array.isArray(window.dataLayer) ||
            navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

        const seen = new Set();
        let last = 'arrived', depth = 0, lastArea = 'preview';
        let visible = false, exited = false, visited = false;
        let start = performance.now(), idle = start + 30000, elapsed = 0, reported = 0;
        const areas = '#collection,#worldPreview,#packNav,#assetViewer,#frameViewer,#personal,#assetRail,#purchase,#compare,#orbit,#setup,#wideViewer';
        function area() {
            if ($('mixDialog').open) return 'picker';
            if ($('tour').open) return 'walkthrough';
            if ($('wideViewer').open) return 'wideViewer';
            // Both preview and prices can be visible side by side on desktop.
            const recent = $(lastArea)?.getBoundingClientRect();
            if (recent && recent.bottom > 0 && recent.top < innerHeight && recent.height) return lastArea;
            const center = document.elementFromPoint(innerWidth / 2, innerHeight * .45);
            return center?.closest(areas+',#studio')?.id || 'intro';
        }
        function seconds() {
            return Math.floor((elapsed + (visible ? Math.min(performance.now(), idle) - start : 0)) / 1000);
        }
        function send(event, params = {}, action) {
            if (!visited || exited || window.obsAnalyticsAllowed===false) return;
            if (action) last = action;
            const t = seconds();
            function gtag() { window.dataLayer.push(arguments); }
            gtag('event', event, {
                send_to:'G-C84663S6K3', frame_shape:shape.value, frame_design:design(), frame_entry:entry,
                frame_action:last, frame_section:area(), asset_category:isWorld()?'Game':section,
                frame_depth:depth+'%', frame_time:t<10?'0-9s':t<30?'10-29s':t<60?'30-59s':t<120?'60-119s':'120s+',
                ...params
            });
        }
        // Send only the increment since the previous checkpoint, even across tab switches.
        function flush(event) {
            const t = seconds();
            send(event, {frame_seconds:t-reported});
            reported = t;
        }
        function activity(e) {
            if (!visible) return;
            const now = performance.now();
            if (now > idle) { elapsed += idle-start; start = now; }
            idle = now + 30000;
            lastArea = e.target.closest?.(areas)?.id || '';
        }
        function scrollDepth() {
            const bottom = (scrollY + innerHeight) / Math.max(document.documentElement.scrollHeight,1);
            depth = Math.max(depth, ...[25,50,75,90,100].filter(n=>bottom*100 >= n-.1));
        }
        for (const name of ['pointerdown','keydown','input','scroll'])
            document.addEventListener(name,activity,{passive:true,capture:true});
        window.addEventListener('scroll',scrollDepth,{passive:true});
        scrollDepth();
        let checkpoint;
        function resume() {
            if (document.hidden) return;
            if (!visible) { start = performance.now(); idle = start + 30000; }
            visible = true;
            exited = false;
            if (!visited) { visited = true; send('frame_store_visit'); }
            else send('frame_return');
            clearInterval(checkpoint);
            checkpoint = setInterval(()=>{
                if (seconds()-reported >= 15) flush('frame_activity');
            }, 1000);
            checkOffers();
        }
        function pause(event = 'frame_hidden') {
            if (!visible) return;
            clearInterval(checkpoint);
            elapsed += Math.min(performance.now(), idle) - start;
            visible = false;
            clearTimeout(impression);
            flush(event);
        }
        document.addEventListener('visibilitychange',()=>document.hidden ? pause() : !visible && resume());
        window.addEventListener('pagehide',()=>{
            if (!visited || exited) return;
            if (visible) pause('frame_exit');
            else send('frame_exit');
            exited = true;
        });
        window.addEventListener('pageshow',e=>{if(e.persisted && !visible)resume()});

        // Count each offer once per design after half its button is visible for 600 ms.
        const inView = new Set();
        let impression;
        function checkOffers() {
            clearTimeout(impression);
            if (!visible || !inView.size) return;
            impression = setTimeout(()=>{
                if (!visible) return;
                for (const link of inView) {
                    const offer = link.dataset.offer, key = design()+'-'+offer;
                    if (!link.isConnected || seen.has(key)) continue;
                    seen.add(key);
                    send('frame_price_view',{frame_offer:offer,frame_section:'purchase'});
                }
            },600);
        }
        const observer = window.IntersectionObserver && new IntersectionObserver(entries=>{
            for (const e of entries) {
                if (e.intersectionRatio >= .5) inView.add(e.target);
                else inView.delete(e.target);
            }
            checkOffers();
        },{threshold:.5});
        function offers() {
            observer?.disconnect();
            inView.clear();
            clearTimeout(impression);
            for (const link of $('cta').querySelectorAll('[data-offer]')) observer?.observe(link);
        }
        const edits = {worldInput:'game_title',brandName:'name',brandColor:'color',energy:'motion',channelDemo:'timer_label',durationDemo:'duration'};
        document.addEventListener('input',e=>{
            if (!Object.hasOwn(edits,e.target.id)) return;
            last = 'edit_'+edits[e.target.id];
            const key = design()+'-'+last;
            if (seen.has(key)) return;
            seen.add(key);
            send('frame_customize');
        });
        const controls = ['brandShortcut','signature','decor','clean','before','pause','usePreset','expandAsset',
            'playAsset','staticAsset','holdTimer','restartTimer','clearLogo','keepDesign','orbitPlay'];
        document.addEventListener('click',e=>{
            const button = e.target.closest('button,input');
            if (controls.includes(button?.id)) send('frame_control',{},button.id);
            if (e.target.closest('a[href="#collection"]')) send('frame_navigation',{},'all_designs');
            if (e.target.closest('a[href="#setup"]')) send('frame_navigation',{},'setup');
            if (e.target.closest('#support a')) send('frame_help',{},'contact');
            if (e.target.closest('a[href="/"]')) send('frame_navigation',{},'free_masks');
            if (e.target.closest('a[href="#orbit"]')) send('frame_navigation',{},'free_sample');
        },true);
        const topics = ['personalize','mask_fit','contents','payment','resolution','license'];
        document.querySelectorAll('#setup details').forEach((el,i)=>el.addEventListener('toggle',()=>{
            if (el.open) send('frame_help',{},topics[i] || 'setup');
        }));
        resume();
        return {send,offers};
    }
    function photoTransform(){
        const z = +$('zoom').value;
        const clamp = (v,limit) => Math.max(-limit,Math.min(limit,v));
        const limit = 50 * (z - 1);
        x = clamp(x,limit); y = clamp(y,limit);
        photo.style.transform = 'translate('+x+'%, '+y+'%) scale('+z+')';
    }
    const brandCanvas=$('signatureCanvas'), badgeLogo=new Image();
    const art=new Image();
    let signature=true,outline=null,frameLoop,signatureFrame,settingsColor=false;
    const personal=$('personal');
    function draft(){
        return {version:1,minutes:+$('durationDemo').value,timerName:$('channelDemo').value.trim(),shape:shape.value,name:$('brandName').value.trim(),logo:badgeLogo.getAttribute('src')||'',
                color:$('brandColor').value,strength:+$('energy').value,outline};
    }
    if(query.get('mask')==='saved'){
        try{
            const exported=JSON.parse(sessionStorage.getItem('obs-outline'));
            outline=readProject(JSON.stringify({...draft(),outline:exported})).outline;
        }catch{}
    }
    // Logo and accent travel only in this tab. Never put creator data in a URL.
    if (['starting-screen_export','overlay-generator_export','mask_export'].includes(entry)) {
        try {
            const carry=JSON.parse(sessionStorage.getItem('obs-screen-preview'));
            if(carry.tool===referral && carry.design===design() && Date.now()-carry.time<1800000){
                const preset=readProject(JSON.stringify({...draft(),name:carry.name,logo:carry.logo,color:carry.color}));
                $('brandName').value=preset.name;
                settingsColor=referral==='starting-screen';
                $('brandColor').value=preset.color;
                if(preset.logo)badgeLogo.src=preset.logo;
            }
        } catch { /* Storage can be blocked. The editor still works. */ }
    }
    const previewMessage=$('brandMsg').textContent;
    let defaultMessage=previewMessage;
    let lastSaved='';
    function syncSave(){
        const s=draft();
        $('keepProject').hidden=selected<0||lastSaved===JSON.stringify(s)||
            !(s.name||s.logo||s.outline||settingsColor||s.strength!==85||s.shape!=='circle'||s.timerName||s.minutes!==5);
    }
    $('brandShortcut').onclick=()=>{
        if(personal.hidden)openGroup('Webcam',0,true);
        chooseSignature();
        $('brandName').focus({preventScroll:true});
        personal.scrollIntoView({block:'end',behavior:reduced.matches?'instant':'smooth'});
    };
    function brandScene(){
        syncSave();
        const s=draft(),logo=$('sceneBrandLogo');
        $('sceneBrand').hidden=selected<0||!['Scenes','Timer'].includes(section)||(!s.logo&&!s.name);
        $('sceneBrandText').textContent=s.name;
        if(s.logo)logo.src=s.logo;
        logo.hidden=!s.logo;
        $('sceneBrand').style.setProperty('--brand',s.color);
    }
    function paintSignature(){
        cancelAnimationFrame(frameLoop);
        if(!signatureFrame||section!=='Webcam'||!signature||selected<0)return;
        signatureFrame.paint(paused ? .22 : (performance.now()%10000)/10000);
        if(!paused)frameLoop=requestAnimationFrame(paintSignature);
    }
    function updateSignature(){
        if(!signature||selected<0||section!=='Webcam')return;
        const s=draft();
        const atlas=selected>=6?'sculpture-'+selected+'.webp':'';
        if(atlas && art.getAttribute('src')!==atlas)art.src=atlas;
        signatureFrame=createFrame(brandCanvas,selected,s,badgeLogo.naturalWidth?badgeLogo:null,art);
        const {w,h,W,H}=signatureFrame,fit=Math.min(1,16/9*H/W);
        const scale=960/Math.max(W,H);
        brandCanvas.width=Math.round(W*scale);brandCanvas.height=Math.round(H*scale);
        $('camera').style.height=88*fit+'%';
        $('camera').style.width=(88*fit*9/16*W/H)+'%';
        opening.style.inset=(100*169/H)+'% '+(100*169/W)+'%';
        opening.style.borderRadius='0';opening.style.clipPath='none';
        const mask=document.createElement('canvas');
        mask.width=Math.round(w*scale);mask.height=Math.round(h*scale);
        signatureFrame.mask(mask);
        opening.style.maskImage='url('+mask.toDataURL()+')';opening.style.maskSize='100% 100%';
        $('mode').textContent=outline?'Your mask · Signature':'Signature preview';
        paintSignature();
    }
    art.onload=paintSignature;
    function updateBrand(){
        brandScene();updateSignature();
        $('saveDraft').textContent='Save my design';$('brandMsg').textContent=defaultMessage;
        $('logoButton').textContent=badgeLogo.naturalWidth?'Change logo':'Add logo';
        $('clearLogo').hidden=!badgeLogo.naturalWidth;
    }
    function chooseSignature(){
        signature=true;
        if(section==='Webcam'&&selected>=0&&!isWorld())renderFrame();
        brandScene();
    }
    $('signature').onclick=chooseSignature;
    $('brandName').oninput=()=>{if(!signature)chooseSignature();updateBrand()};
    $('brandColor').oninput=()=>{settingsColor=true;if(!signature)chooseSignature();updateBrand()};
    $('energy').oninput=()=>{if(!signature)chooseSignature();updateBrand()};
    $('logoButton').onclick=()=>$('logoFile').click();
    $('logoFile').onchange=async()=>{
        const file=$('logoFile').files[0];if(!file)return;
        $('logoFile').value='';
        try{
            badgeLogo.src=await rasterLogo(file);await badgeLogo.decode();metric('frame_customize',{},'edit_logo');
            $('brandMsg').textContent='';chooseSignature();updateBrand();
        }catch{metric('frame_error',{},'logo');$('brandMsg').textContent='Use a valid JPG, PNG or WebP under 8 MB.'}
    };
    $('clearLogo').onclick=()=>{badgeLogo.removeAttribute('src');updateBrand()};
    $('saveDraft').onclick=()=>{
        saveBlob(new Blob([JSON.stringify(draft())],{type:'application/json'}),'my-obs-design.json');
        $('saveDraft').textContent='Save again';
        $('brandMsg').textContent='Restore this backup under “I have a pack” on this page.';
        lastSaved=JSON.stringify(draft());syncSave();metric('frame_design_saved',{},autoSaving?'checkout_save':'manual_save');
    };
    $('usePreset').onclick=()=>{outline=null;syncSave();$('usePreset').hidden=true;chooseSignature();updateAddress()};
    $('before').onclick=()=>{
        const on=$('before').getAttribute('aria-pressed')!=='true';
        $('before').setAttribute('aria-pressed',on);
        $('before').textContent=on?'Show design':'Hide frame';
        $('camera').classList.toggle('noFrame',on);
    };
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
        const branded=!free&&signature;
        $('signatureCanvas').hidden=!branded;
        $('signature').setAttribute('aria-pressed',branded);
        $('usePreset').hidden=!(branded&&outline);
        shape.hidden=!!(branded&&outline);
        document.querySelector('label[for="shape"]').hidden=shape.hidden;
        opening.style.maskImage='';
        $('camera').style.height='';
        $('camera').classList.remove('noFrame');
        $('before').setAttribute('aria-pressed','false');$('before').textContent='Hide frame';
        cancelAnimationFrame(frameLoop);
        const file = free ? 'preview/orbit-'+kind : 'preview/'+design()+'/'+kind+(clean?'-clean':'');
        $('still').onerror=null;
        $('still').src = file+'.webp';
        $('still').hidden = false;
        $('trim').hidden = free;
        $('decor').setAttribute('aria-pressed',!clean&&!branded);
        $('clean').setAttribute('aria-pressed',clean&&!branded);
        $('mode').textContent = free ? 'Free Orbit preview' : 'Frame preview';
        $('pause').hidden = false;
        $('pause').textContent = paused ? 'Play' : 'Pause';
        video.onplaying=video.onerror=null;
        video.pause(); video.hidden = true;
        video.removeAttribute('src'); video.load();
        if(branded){
            $('still').hidden=true;
            updateSignature();return;
        }
        if(paused) return;
        let switched=false;
        function fallback(error){
            if(id!==generation || switched || error?.name==='AbortError')return;
            switched=true;
            video.pause(); video.hidden=true; $('still').hidden=false;
            const still=$('still');
            still.onerror=()=>{
                if(id!==generation)return;
                still.onerror=null;still.src=file+'.webp';paused=true;
                $('pause').textContent='Retry motion';$('mode').textContent='Still preview';
                metric('frame_error',{},'still_fallback');
            };
            still.src=file+'.motion.webp?v=7f2ad4f6';$('mode').textContent='Compact frame preview';
            $('pause').textContent='Pause';
        }
        video.onplaying = () => {
            if(id!==generation||switched) return;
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
    let autoSaving = false;
    const packName = i=>cards[i].textContent.trim();
    const requested = (query.get('packs')||'').split(',').map(k=>designs.indexOf(k));
    let custom = requested.length===3 && !requested.includes(-1) && new Set(requested).size===3 ? requested : null;
    let picks = [];
    const choices = cards.map((card,i)=>{
        const b = document.createElement('button');
        b.type = 'button';
        b.append(card.querySelector('img').cloneNode(),document.createTextNode(packName(i)));
        b.onclick=()=>{
            if (picks.includes(i)) picks=picks.filter(n=>n!==i);
            else if (picks.length<3) picks.push(i);
            updatePicker();
        };
        $('mixChoices').append(b);
        return b;
    });
    function updatePicker(){
        choices.forEach((b,i)=>{
            b.setAttribute('aria-pressed',picks.includes(i));
            b.disabled=picks.length===3 && !picks.includes(i);
        });
        $('mixCount').textContent=picks.length===3?'3 of 3 selected. Deselect one to swap.':picks.length+' of 3 selected';
        $('applyMix').disabled=picks.length!==3;
    }
    $('clearMix').onclick=()=>{picks=[];updatePicker()};
    $('applyMix').onclick=()=>{
        if(picks.length!==3)return;
        custom=[...picks];
        $('mixDialog').close();
        if(!custom.includes(selected))selected=custom[0];
        show(false);updateAddress();
        $('changeMix').focus({preventScroll:true});
        $('purchase').scrollIntoView({block:'nearest'});
        metric('frame_bundle',{frame_offer:'trio'},'mix_saved');
    };
    const openedPacks=new Set();
    const ownerMessage=$('ownerStatus');
    function ownerControls(){
        const opened=openedPacks.has(design());
        $('exportFiles').hidden=!opened;
        defaultMessage=opened?'Your name, logo and colors go into the exported files.':previewMessage;
        $('brandMsg').textContent=defaultMessage;
        ownerMessage.textContent=opened ? packName(selected)+' unlocked. Export your frame and matching mask below.' :
            'Choose the original full pack ZIP from your receipt. It stays on this device.';
    }
    $('openPack').onclick=()=>$('ownerFile').click();
    $('ownerFile').onchange=async e=>{
        const file=e.target.files[0];
        e.target.value='';
        if(!file)return;
        try{
            const key=await recognizePack(file);
            const index=designs.indexOf(key);
            if(index<0||index>=worldsStart){
                ownerMessage.textContent='Unrecognized file. Use the original paid pack ZIP, not Orbit or a re-zipped folder. For help, contact order support.';
                return;
            }
            openedPacks.add(key);
            selected=index;signature=true;section='Webcam';item=0;
            show(false);updateAddress();$('ownerPanel').open=true;
            metric('frame_help',{},'pack_opened');
        }catch{
            ownerMessage.textContent='Could not read the pack. Try the original ZIP in desktop Chrome or Edge.';
        }
    };
    async function restoreDesign(raw){
        const s=readProject(raw);
        if(s.logo){const check=new Image();check.src=s.logo;await check.decode()}
        $('brandName').value=s.name;$('brandColor').value=s.color;settingsColor=true;
        $('channelDemo').value=s.timerName;
        if([1,5,10,15].includes(s.minutes))$('durationDemo').value=s.minutes;
        shape.value=s.shape;outline=s.outline;$('energy').value=s.strength;
        if(s.logo){badgeLogo.src=s.logo;await badgeLogo.decode()}else badgeLogo.removeAttribute('src');
    }
    $('loadDraft').onclick=()=>$('draftFile').click();
    $('draftFile').onchange=async e=>{
        const file=e.target.files[0];
        e.target.value='';
        if(!file)return;
        try{
            if(file.size>500000)throw Error();
            await restoreDesign(await file.text());
            signature=true;openGroup('Webcam');updateBrand();updateAddress();
            ownerMessage.textContent='Design restored. Choose your original pack ZIP if you haven’t opened it yet.';
        }catch{ownerMessage.textContent='Choose a valid settings file saved from this preview.'}
    };
    $('exportFiles').onclick=async e=>{
        const button=e.target.closest('[data-save]');
        if(!button||!openedPacks.has(design()))return;
        const kind=button.dataset.save;
        if(kind==='scene'&&!draft().logo&&!draft().name){
            ownerMessage.textContent='Enter a name or choose a logo first.';return;
        }
        button.disabled=true;
        const key=design();
        try{
            if(kind!=='scene'&&(!signature||section!=='Webcam')){
                signature=true;openGroup('Webcam');updateAddress();
            }
            const message=await saveSignature(kind,key,selected,draft());
            if(key===design())ownerMessage.textContent=message;
            metric('frame_help',{},'save_'+kind);
        }catch{ownerMessage.textContent='Could not build the file. Check your connection and retry.'}
        finally{button.disabled=false}
    };
    $('findOwner').onclick=e=>{
        e.preventDefault();$('ownerPanel').open=true;
        if(personal.hidden)openGroup('Webcam');
        $('ownerPanel').scrollIntoView({block:'center'});$('openPack').focus({preventScroll:true});
    };
    const reel=$('reel'), reelDialog=$('reelDialog');
    $('seePack').onclick=()=>{
        $('reelTitle').textContent=packName(selected)+' · Stream preview';
        $('reelNote').textContent='Decor frame on a sample background, then three scenes. Preview resolution.';
        reel.hidden=false;$('reelBackup').hidden=true;
        reel.poster=$('reelStill').src;
        reel.src='reels/'+design()+'.mp4';
        reelDialog.showModal();
        reel.play().catch(()=>{});
        metric('frame_demo',{},'before_after_open');
    };
    $('mobileDemo').onclick=()=>$('seePack').click();
    reel.onended=()=>metric('frame_demo',{},'before_after_complete');
    reel.onerror=()=>{
        if(!reelDialog.open)return;
        const backup=$('reelBackup');
        backup.onerror=()=>{backup.onerror=null;backup.src=reel.poster;metric('frame_error',{},'reel')};
        backup.src='reels/'+design()+'.motion.webp?v=7f2ad4f6';
        backup.hidden=false;reel.hidden=true;
        $('reelNote').textContent='Compact preview · Close to return to the gallery.';
    };
    reelDialog.onclose=()=>{reel.pause();$('reelBackup').hidden=true};
    $('reelBack').onclick=()=>{
        reelDialog.close();
        $('purchase').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
        $('cta').querySelector('a')?.focus({preventScroll:true});
    };
    $('getHelper').onclick=()=>metric('frame_help',{},'obs_helper');
    const answers={
        free:['Orbit has six animated shapes, masks and PNGs. No checkout required.','See the free set','#orbit'],
        setup:['It takes three steps in OBS. The optional helper can build the scenes for you.','See setup steps','#quickSetup'],
        style:['There are 14 designs: 3D game scenes, cozy rooms, retro desktops and dark minimal.','See all designs','#collection'],
        price:['One design is $2.99 once, with a 7-day refund. The free set stays free.','Try Orbit free','#orbit'],
        preview:['Try a still preview or another browser. If it persists, tell us your browser and pack name.','Get preview help','/contact.html']
    };
    $('reasons').onclick=e=>{
        const reason=e.target.dataset.reason;
        if(!Object.hasOwn(answers,reason))return;
        const [message,label,destination]=answers[reason];
        for(const b of $('reasons').children)b.setAttribute('aria-pressed',b===e.target);
        $('feedbackNote').textContent=message;
        const link=$('nextTip');
        link.textContent=label;link.href=destination;link.hidden=false;
        metric('frame_feedback',{},'reason_'+reason);
    };
    $('watchDemo').onclick=()=>{
        $('tour').showModal();
        $('walkthrough').play().catch(()=>{});
        metric('frame_demo',{},'demo_open');
    };
    $('tour').onclose=()=>$('walkthrough').pause();
    $('walkthrough').onended=()=>metric('frame_demo',{},'demo_complete');
    function saveBeforeCheckout(){
        if(!$('keepProject').hidden&&$('keepDesign').checked){
            autoSaving = true;
            try { $('saveDraft').click(); } catch { $('brandMsg').textContent='Use Save my design to retry the backup.'; } finally { autoSaving = false; }
        }
    }
    function bundle(group){
        const nextWorld=n=>worldsStart+(selected-worldsStart+n)%worldData.length;
        const trio=custom || (isWorld()?[selected,nextWorld(1),nextWorld(2)]:[group*3,group*3+1,group*3+2]);
        const keys=trio.map(i=>designs[i]);
        const titles=trio.map(packName);
        $('cta').append($('bundle').content.cloneNode(true));
        $('trio').textContent=custom?'Your 3 packs':'Any 3 packs';
        $('changeMix').onclick=()=>{
            picks=custom?[...custom]:[selected];
            updatePicker();
            $('mixDialog').showModal();
            metric('frame_bundle',{frame_offer:'trio'},'mix_open');
        };
        for(const i of trio){
            const b=document.createElement('button');
            b.type='button';
            b.append(cards[i].querySelector('img').cloneNode(),document.createTextNode(packName(i)));
            b.setAttribute('aria-label','Preview '+packName(i));
            b.setAttribute('aria-pressed',i===selected);
            b.onclick=()=>{cards[i].click();(isWorld()?$('worldLooks').firstChild:catButtons[groups.indexOf(section)]).focus({preventScroll:true})};
            $('members').append(b);
        }
        const buy=$('buyMix');
        buy.setAttribute('aria-label','Buy '+titles.join(', ')+' for $4.99 USD');
        const note=$('mixError');
        buy.onclick=async()=>{
            if(buy.disabled)return;
            note.textContent='';
            buy.disabled=true;
            buy.textContent='Opening secure checkout…';
            saveBeforeCheckout();
            metric('frame_bundle',{frame_offer:'trio'},'checkout_request');
            try{
                const response=await fetch('/api/obs-trio',{method:'POST',headers:checkoutHeaders(),
                    body:JSON.stringify(keys),signal:AbortSignal.timeout?.(22000)});
                if(!response.ok) throw Error();
                const target=new URL((await response.json()).url);
                if(target.origin!=='https://checkout.dodopayments.com')throw Error();
                if(!buy.isConnected)return;
                rememberCheckout(keys);
                metric('begin_checkout',{frame_offer:'trio',currency:'USD',value:4.99,
                    items:keys.map((key,i)=>({item_id:key,item_name:titles[i],price:i===2?1.67:1.66,discount:i===2?1.32:1.33,quantity:1}))},'checkout_trio');
                location.assign(target.href);
            }catch{
                note.textContent='Checkout couldn’t open. Your picks are safe. Please retry in a minute or contact order support.';
                metric('frame_error',{frame_offer:'trio'},'checkout_unavailable');
            }finally{
                buy.disabled=false;
                buy.textContent='Get 3 packs · $4.99';
            }
        };
    }
    // After payment Dodo sends the buyer back here. Studio exports then open without finding the ZIP.
    const shopURL='https://obsmaskgenerator.com/webcam-frames/';
    const stored=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
    const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{/* Private mode: the ZIP still unlocks exports. */}};
    function rememberCheckout(keys){save('obs-checkout',{keys,time:Date.now(),design:draft()})}
    function singleOffer(key,title){
        const box=document.createElement('div'),head=document.createElement('div'),link=document.createElement('a');
        box.className='offer';box.id='singleOffer';head.className='offerHead';
        head.innerHTML='<strong></strong><b>$2.99</b>';
        head.firstChild.textContent=outline&&!isWorld()?'Your mask, animated':'Only '+title;
        link.textContent='Get '+title+' · $2.99';link.dataset.offer='single';
        const url=new URL('https://checkout.dodopayments.com/buy/'+products[key]);
        url.searchParams.set('quantity','1');url.searchParams.set('singlePage','true');
        url.searchParams.set('redirect_url',shopURL+'?design='+key);
        link.href=url.href;
        link.onclick=e=>singleCheckout(e,link,key,title);
        box.append(head,link);return box;
    }
    function openExports(){
        if(personal.hidden)openGroup('Webcam');
        $('ownerPanel').open=true;
        $('personal').scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
        $('exportFiles').querySelector('button').focus({preventScroll:true});
    }
    function ownedOffer(title){
        const box=document.createElement('div'),head=document.createElement('div'),go=document.createElement('button');
        box.className='offer';box.id='ownedOffer';head.className='offerHead';
        head.innerHTML='<strong></strong>';head.firstChild.textContent='You own '+title;
        go.type='button';go.textContent='Export my frame';go.onclick=openExports;
        box.append(head,go);return box;
    }
    function buyBox(key,title,group){
        $('cta').replaceChildren();
        bundle(group);
        const owned=!isWorld()&&openedPacks.has(key);
        const single=owned?ownedOffer(title):singleOffer(key,title);
        // Someone who just exported a mask wants that one frame. Everyone else sees the better value first.
        if(owned||entry.endsWith('_export'))$('cta').prepend(single);else $('cta').append(single);
        $('cta').firstElementChild.classList.add('main');
        $('status').textContent='Sold by SaveTimeTools through Dodo Payments. Prices in USD. Checkout shows tax and local currency.';
        $('mobileName').textContent=title;
    }
function drawRim(c,id,u,hue,round=false){
 const {sin,cos,PI}=Math,theme=id/3|0,v=id%3,A=PI*2,t=A*u;
 const w=960,h=round?960:540,x=38,y=38,W=w-76,H=h-76;
 c.save();c.scale(c.canvas.width/w,c.canvas.height/h);
 const path=new Path2D();
 if(round)path.arc(480,480,442,0,A);
 else path.roundRect(x,y,W,H,[34,3,55,10,24][theme]);
 const metal=c.createLinearGradient(0,0,110,h);
 ['#edf8ff','#485160','#12151a','#3e434c','#11131a','#929aa8'].forEach((a,k)=>metal.addColorStop(k/5,a));
 function rim(color,b,shadow=0){
  c.strokeStyle=color;c.lineWidth=b;c.shadowColor=shadow?'#000d':'transparent';c.shadowOffsetY=shadow?6:0;c.shadowBlur=shadow;c.stroke(path)
 }
 rim(metal,19,21);rim('#0d0e17',14);rim(hue,3);
 const wash=c.createLinearGradient(0,0,w,h);
 const center=.5+.39*sin(t);
 for(let [off,col] of [[0,'00'],[center-.09,'18'],[center,'ff'],[center+.09,'18'],[1,'00']])wash.addColorStop(off,hue+col);
 c.save();c.shadowBlur=21;c.shadowColor=hue;c.strokeStyle=wash;c.lineWidth=11;c.stroke(path);c.restore();
 let length=round?2*PI*442:2*(W+H)-(8-2*PI)*[34,3,55,10,24][theme];
 c.save();c.shadowColor=hue;c.shadowBlur=14;c.lineCap='round';
 c.setLineDash([[125,length/2-125],[12,9,12,9,65,length/4-107],[2, length/64-2],[length*.14,length*.36],[27,8,4,length/10-39]][theme]);
 c.lineDashOffset=(v===1?-1:1)*length*(theme===1?.25:theme===3?.5:1)*u;
 c.lineWidth=theme===2?9:5;c.strokeStyle='#fff';c.stroke(path);c.restore();
 const sparkle=(X,Y,n,angle=0)=>{
  c.save();c.translate(X,Y);c.rotate(angle);c.fillStyle=hue;c.shadowColor=hue;c.shadowBlur=18;
  for(let j=0;j<4;j++){c.rotate(PI/2);c.beginPath();c.moveTo(-n*.26,0);c.lineTo(0,-n);c.lineTo(n*.26,0);c.fill()}
  c.fillStyle='white';c.beginPath();c.arc(0,0,n*.21,0,A);c.fill();c.restore()
 };
 if(round)c.translate(0,210);
 for(const s of [-1,1]){
  c.save();c.translate(480,270);if(s===-1)c.rotate(PI);
  const Y=round?-442:-232;
  if(theme===0){
   for(let k=-6;k<=6;k++){
    c.save();if(round)c.rotate(k*.06);else c.translate(k*26,0);
    c.globalAlpha=.48+.52*(.5+.5*sin(t*3-k));c.shadowColor=hue;c.shadowBlur=11;c.fillStyle=hue;
    c.fillRect(-10,Y-7,20,14);c.fillStyle='#ffdfcc';c.fillRect(-9,Y-2,18,3);c.restore();
   }
  }
  if(theme===0)for(let j=0;j<3;j++){
   let p=115*sin(t+j*2),l=round?-Math.sqrt(442**2-p*p):Y;
   sparkle(p,l,11+8*cos(2*t+j),.4)
  }
  if(theme===1)for(let k=0;k<5;k++){
   c.save();if(round)c.rotate((k-2)*.065);else c.translate((k-2)*29,0);
   c.fillStyle=cos(t*3-k)>.25?'white':hue;c.shadowColor=hue;c.shadowBlur=14;
   c.transform(1,0,-.44,1,0,Y);c.fillRect(-9,-12,17,24);c.restore()
  }
  if(theme===2)for(let k=-1;k<2;k++)sparkle(k*47,Y+3+4*cos(t*3+k),k?13:26,t*(v+1));
  if(theme===3){
   c.fillStyle=metal;c.beginPath();c.moveTo(-108,Y-9);c.lineTo(-72,Y+14);c.lineTo(72,Y+14);c.lineTo(108,Y-9);c.fill();
   c.fillStyle=hue;c.shadowBlur=10;c.shadowColor=hue;let l=39+22*cos(t*2);c.fillRect(-l,Y,l*2,4)
  }
  if(theme===4){
   const orb=c.createRadialGradient(-5,Y-6,0,0,Y,16);orb.addColorStop(0,'#ffffff');orb.addColorStop(.4,hue);orb.addColorStop(1,'#130f2a');c.fillStyle=orb;
   c.beginPath();c.arc(0,Y,16,0,A);c.fill();
   c.save();c.translate(0,Y);c.rotate(.16*sin(t));c.beginPath();c.ellipse(0,0,74,12,0,0,A);c.lineWidth=2;c.strokeStyle=hue;c.stroke();
   sparkle(74*cos(t*2),12*sin(t*2),13);c.restore()
  }
  c.restore()
 }
 c.restore()
}
    const worldData=[["night-tide","Night Tide","Neon highway",["Afterglow","Blue hour","Heatwave"],["ff699b","54ffdd","ff963e"]],["breach","Breach","Tactical vault",["Redline","Ice lock","Phase shift"],["ff5149","60f7ff","f580ff"]],["sky-rush","Sky Rush","Island flight",["Starfall","Updraft","Sun burst"],["efaeff","69fff7","ffce58"]],["black-alloy","Black Alloy","Industrial reactor",["Foundry","Mercury","Furnace"],["ffba60","90efff","ff5751"]],["escape-velocity","Escape Velocity","Orbital flyby",["Ion belt","Solar wind","Aurora"],["7acaff","ff8860","7fffd9"]]];
    const worldsStart=cards.length-worldData.length;
    const compactFilm=$('compactFilm');
    let compact=false;
    function settleFilm(){
        const active=compact&&isWorld()&&!worldStopped&&!document.hidden&&mode!==2&&mode!==3;
        compactFilm.hidden=!active;
        film.hidden=active||mode===2||mode===3;
        if(active){
            const src='worlds/'+design()+'-'+variant+'.motion.webp?v=cinema28';
            if(compactFilm.getAttribute('src')!==src)compactFilm.src=src;
        }else compactFilm.removeAttribute('src');
    }
    let variant=[0,1,2].includes(Number(query.get('look')))?Number(query.get('look')):0;
    let mode=0,frameId,worldStopped=reduced.matches,worldTicket=0,epoch=0,held=0;
    const film=$('worldFilm'),lens=$('worldCam'),stage=$('worldStage'),rim=$('worldRim');
    const isWorld=()=>selected>=worldsStart;
    const preview=document.createElement('video');
    preview.muted=true;preview.loop=true;preview.playsInline=true;preview.setAttribute('aria-hidden','true');
    let hoverTimer;
    function stopHover(){
        clearTimeout(hoverTimer);
        if(preview.parentElement){loopPlayer.clear(preview);preview.remove()}
    }
    function hover(button,url){
        const enter=()=>{
            stopHover();
            if(reduced.matches||navigator.connection?.saveData)return;
            hoverTimer=setTimeout(async()=>{
                const slot=button.querySelector('.sampleCrop');
                slot.append(preview);preview.hidden=true;
                try{await loopPlayer.play(preview,url);if(preview.parentElement===slot)preview.hidden=false}
                catch{if(preview.parentElement===slot)stopHover()}
            },175);
        };
        button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')enter()});
        button.addEventListener('pointerleave',stopHover);
        button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))enter()});
        button.addEventListener('blur',stopHover);
        button.addEventListener('click',stopHover);
    }
    cards.forEach((b,i)=>{
        const img=b.querySelector('img'),slot=document.createElement('span');
        slot.className='sampleCrop';img.replaceWith(slot);slot.append(img);
        hover(b,i<worldsStart?'reels/'+b.dataset.design+'.mp4':loopPlayer.clip('worlds/'+b.dataset.design+'-0',true));
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHover()});

    const game=()=>worldData[selected-worldsStart];
    const stories28=[
        'Chase the sunset in a neon coupe, past palm trees and skyline lights.',
        'A scanning beam travels across a turning blade in a tactical vault.',
        'Drift through floating islands, waterfalls and clouds in a striped balloon.',
        'Layered metal blades turn around a glowing industrial reactor.',
        'A fighter squadron crosses the rings of a rotating gas giant.'
    ];
    let loopSource='',selection=0;
    const closeLens=()=>{
        ++worldTicket;
        lens.srcObject?.getTracks().forEach(t=>t.stop());lens.srcObject=null;lens.hidden=true;
        $('worldCamera').textContent='Try my webcam';
    };
    function stopWorld(){
        ++selection;closeLens();loopPlayer.clear(film);cancelAnimationFrame(frameId);compact=false;compactFilm.hidden=true;compactFilm.removeAttribute("src");
    }
    function paintWorld(){
        cancelAnimationFrame(frameId);
        if(!isWorld()||document.hidden)return;
        const secs=worldStopped?held:(performance.now()-epoch)/1000;
        if(mode===2||mode===3){
            const ctx=rim.getContext('2d');
            ctx.clearRect(0,0,rim.width,rim.height);
            drawRim(ctx,(selected-worldsStart)*3+variant,secs/8%1,'#'+game()[4][variant],mode===3);
        }
        if(mode===1){
            const left=300-Math.floor(secs)%301;
            $('worldTime').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
        }
        if(!worldStopped&&(mode===1||mode===2||mode===3))frameId=requestAnimationFrame(paintWorld);
    }
    compactFilm.onerror=()=>{
        if(!isWorld()||!compact||!compactFilm.hasAttribute('src'))return;
        worldStopped=true;$('worldPlay').textContent='Retry';settleFilm();
        $('worldNote').textContent='Still preview · Retry motion when connected.';
        metric('frame_error',{},'game_clip');
    };
    film.onerror=()=>{
        if(!isWorld()||!film.error)return;
        compact=true;settleFilm()
    };
    function syncWorld(){
        settleFilm();
        const camMode=mode===2||mode===3;
        $('worldPlay').textContent=worldStopped?'Play':'Pause';
        const revision=++selection;
        if(worldStopped||document.hidden||camMode||compact)loopPlayer.pause(film);
        else loopPlayer.play(film,loopSource).catch(e=>{
            if(revision!==selection)return;
            if(e.name!=='NotAllowedError'){compact=true;settleFilm();return}
            if(!isWorld()||compact||mode===2||mode===3)return;
            $('worldNote').textContent='Still preview · Press Play to retry';
            worldStopped=true;$('worldPlay').textContent='Play';
        });
        paintWorld();
    }
    function chooseMode(m){
        mode=m;const camMode=m===2||m===3;
        if(!camMode)closeLens();
        stage.dataset.mode=m;film.hidden=camMode;
        $('worldCamBox').hidden=!camMode;
        rim.width=1280;rim.height=m===3?1280:720;
        $('worldInput').disabled=camMode||m===4;
        $('worldLabel').textContent=$('worldInput').disabled?'':$('worldInput').value;
        $('worldTime').textContent='';
        $('worldNote').textContent=['8-second loop','5-minute timer','16:9 · transparent','1:1 · transparent','1:1 · opaque','9:16 · vertical'][m];
        [...$('worldModes').children].forEach((b,i)=>b.setAttribute('aria-pressed',m===i));
        epoch=performance.now();held=0;syncWorld();
    }
    function chooseLook(n){
        compact=false;variant=n;const src='worlds/'+design()+'-'+n;
        document.documentElement.style.setProperty('--accent','#'+game()[4][n]);
        [...$('worldLooks').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
        film.poster=src+'.webp?v=cinema28';
        loopSource=loopPlayer.clip(src);
        if(film.dataset.look!==src){loopPlayer.clear(film);film.dataset.look=src}
        chooseMode(mode);
    }
    $('worldInput').oninput=()=>{$('worldLabel').textContent=$('worldInput').value};
    $('worldPlay').onclick=()=>{
        if(!worldStopped)held=(performance.now()-epoch)/1000;
        else epoch=performance.now()-held*1000;
        worldStopped=!worldStopped;if(compact&&!worldStopped){compact=false;loopPlayer.clear(film)}syncWorld()
    };
    $('worldFull').onclick=()=>stage.requestFullscreen?.().catch(()=>{$('worldNote').textContent='Fullscreen unavailable here.'});
    if(!stage.requestFullscreen)$('worldFull').hidden=true;
    [...$('worldModes').children].forEach((b,m)=>b.onclick=()=>{chooseMode(m);metric('pack_preview',{asset_category:'game',asset_index:m},'game_mode_'+m)});
    $('worldCamera').onclick=async()=>{
        if(lens.srcObject){closeLens();return}
        if(mode!==3)chooseMode(2);
        const req=++worldTicket;
        try{
            const stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
            if(req!==worldTicket||!isWorld()){stream.getTracks().forEach(t=>t.stop());return}
            lens.srcObject=stream;lens.hidden=false;$('worldCamera').textContent='Stop camera';
        }catch{if(req===worldTicket)$('worldNote').textContent='Camera unavailable. Allow access or close other camera apps.'}
    };
    window.addEventListener('pagehide',stopWorld);
    document.addEventListener('visibilitychange',()=>{if(isWorld()){if(document.hidden)closeLens();syncWorld()}});
    function showWorld(scroll){
        ++generation;cancelAnimationFrame(frameLoop);video.pause();releaseCamera();++previewVersion;resetMedia();
        const [key,title,genre,looks]=game();
        $('group').textContent=genre+' · Game collection';
        $('name').textContent=title;
        $('desc').textContent=stories28[selected-worldsStart];
        $('worldLooks').replaceChildren(...looks.map((name,i)=>{
            const b=document.createElement('button');b.textContent=name;
            const tile=document.createElement('span');
            tile.className='sceneCell';
            tile.style.backgroundPosition=(i*50)+'% '+((selected-worldsStart)*25)+'%';b.prepend(tile);
            b.onpointerenter=e=>{if(e.pointerType==='mouse')loopPlayer.warm(loopPlayer.clip('worlds/'+key+'-'+i))};
            b.onclick=()=>{chooseLook(i);updateAddress();metric('frame_preview',{asset_index:i},'look_'+i)};return b
        }));
        chooseLook(variant);
        buyBox(key,title,3);
        cards.forEach((c,i)=>c.setAttribute('aria-pressed',selected===i));
        $('freeTry').setAttribute('aria-pressed','false');
        store?.offers();if(scroll)$('studio').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'});
    }
    function checkoutHeaders(){
        const headers={'Content-Type':'application/json'};
        if(window.obsAnalyticsAllowed===true&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'){
            headers['X-Pack-Entry']=entry;
            const host=document.referrer?new URL(document.referrer).hostname:'';
            headers['X-Pack-Channel']=!host?'unknown':host===location.hostname?'internal':/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host)?'search':'external';
            if(isWorld())headers['X-Pack-Look']=String(variant)
        }
        return headers;
    }
    async function singleCheckout(e,link,key,name){
        saveBeforeCheckout();
        metric('begin_checkout',{frame_offer:'single',currency:'USD',value:2.99,items:[{item_id:key,item_name:name,price:2.99,quantity:1}]},'checkout_single');
        rememberCheckout([key]);
        if(!isWorld()||!window.obsAnalyticsAllowed||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();if(link.ariaBusy==='true')return;
        link.ariaBusy='true';const original=link.textContent;link.textContent='Opening checkout…';
        let destination=link.href;
        try{
            const r=await fetch('/api/obs-trio',{method:'POST',headers:checkoutHeaders(),body:JSON.stringify([key]),signal:AbortSignal.timeout(12000)});
            if(r.ok){const target=new URL((await r.json()).url);if(target.origin==='https://checkout.dodopayments.com')destination=target.href}
        }catch{/* The verified fixed-price link remains usable. */}
        link.textContent=original;link.ariaBusy='false';if(link.isConnected)location.assign(destination);
    }
    function show(scroll){
        stopWorld();
        $('studio').classList.toggle('isWorld',isWorld());
        $('worldPreview').hidden=$('worldGuide').hidden=!isWorld();
        $('included').hidden=isWorld()||selected<0;
        document.querySelectorAll('#compare [data-kind]').forEach(el=>el.classList.toggle('current',selected>=0&&(el.dataset.kind==='world')===isWorld()));
        const shelf=$('collection'),card=cards[selected];
        if(card&&shelf.scrollWidth>shelf.clientWidth)
            shelf.scrollLeft+=card.getBoundingClientRect().left-shelf.getBoundingClientRect().left-(shelf.clientWidth-card.offsetWidth)/2;
        if(isWorld()){showWorld(scroll);return}
        const free = selected<0, group = Math.floor(selected/3);
        const family = families[group], name = free?'Orbit':cards[selected].textContent.trim();
        if(!settingsColor&&!free)$('brandColor').value=palette[selected];
        ownerControls();
        $('group').textContent = free ? 'Free starter set' : family;
        document.documentElement.style.setProperty('--accent',palette[selected]||'#c8baff');
        $('name').textContent = name;
        $('desc').textContent = free ? 'A soft band of lilac and aqua light moves around your camera.' : stories[selected];
        $('trust').hidden = $('support').hidden = free;
        if(free){
            $('cta').replaceChildren();
            const a=document.createElement('a');
            a.href='./orbit-obs-frames.zip';a.download='';a.textContent='Download Orbit for free';
            a.onclick=()=>metric('orbit_download');$('cta').append(a);
            $('status').textContent='Six shapes · WebM, PNG and matching masks · 1.75 MB ZIP';
        }else{
            buyBox(design(),name,group);
        }
        $('watchDemo').hidden=$('proof').hidden=free;
        if(!free)$('reelStill').src='preview/'+design()+'/scene.webp';
        cards.forEach((c,i)=>c.setAttribute('aria-pressed',selected===i));
        $('freeTry').setAttribute('aria-pressed',free);
        openGroup(section,item);
        store?.offers();
        if(scroll) $('studio').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'});
    }
    function updateAddress(){
        const url=new URL(location.href);
        if(!outline)url.searchParams.delete('mask');
        if(custom)url.searchParams.set('packs',custom.map(i=>designs[i]).join(','));
        url.searchParams.set('design',design());url.searchParams.set('shape',shape.value);url.hash='';
        if(isWorld()){
            url.searchParams.delete('shape');url.searchParams.delete('view');url.searchParams.delete('scene');
            url.searchParams.set('look',variant);
            if(location.protocol!=='file:')history.replaceState(null,'',url);
            return;
        }
        url.searchParams.delete('look');
        if(section==='Scenes')url.searchParams.set('scene',['starting','brb','ending','offline'][item]);
        else url.searchParams.delete('scene');
        if(section==='Webcam')url.searchParams.delete('view');
        else url.searchParams.set('view',section.toLowerCase());
        if(location.protocol !== 'file:') history.replaceState(null,'',url);
    }
    cards.forEach((card,i)=>card.onclick=()=>{selected=i;mode=0;variant=0;show(true);updateAddress();metric('frame_preview',{},'design')});
    // The gallery contains only small public samples. All paths come from the pack catalog.
    const groups = ['Full pack','Webcam','Scenes','Timer','Layouts','Alerts','Transitions','Backdrops','Chat','Panels','Banners','Accents','Masks','Editor'];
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
    let section=groups.find(key=>key.toLowerCase()===query.get('view'))||(query.has('shape')||query.has('mask')||query.has('scene')||selected<0?'Webcam':'Full pack'), item=section==='Layouts'&&referral==='vertical-stream-layout'?3:section==='Scenes'?Math.max(0,['starting','brb','ending','offline'].indexOf(query.get('scene'))):0, timerTick, endTime, stillMode=false, previewVersion=0;
    let catalog;
    const ready=fetch('gallery/catalog.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{catalog=data}).catch(()=>{});
    const catButtons = groups.map(key=>{
        const b=document.createElement('button');
        b.textContent=key;
        b.onclick=()=>openGroup(key,0,true);
        $('categoryList').append(b);
        return b;
    });
    const moreGroups=document.createElement('button');
    let allGroups=false;
    moreGroups.id='moreGroups';
    moreGroups.onclick=()=>{allGroups=!allGroups;syncGroups()};
    $('categoryList').append(moreGroups);
    function syncGroups(){
        const shown=allGroups||groups.indexOf(section)>6;
        catButtons.forEach((b,i)=>b.hidden=i>6&&!shown);
        moreGroups.textContent=shown?'Fewer':'+7 more';moreGroups.setAttribute('aria-expanded',shown);
    }
    function listFor(group){
        const dir='gallery/'+design()+'/';
        if(group==='Full pack')return [{label:packName(selected)+' · 12 second tour',image:'preview/'+design()+'/scene.webp',clip:'reels/'+design()+'.mp4',detail:'Webcam → Starting Soon → Be Right Back → Stream Ending. Select a category above to see every included asset.'}];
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
    $('durationDemo').onchange=$('restartTimer').onclick=()=>{syncSave();startTimer()};
    $('channelDemo').oninput=()=>{syncSave();$('streamer').textContent=$('channelDemo').value.trim()};
    let compactAsset=null;
    function resetMedia(){
        clearInterval(timerTick);
        poster.onerror=null;compactAsset=null;player.onplaying=player.onerror=null;
        player.pause();player.removeAttribute('src');player.load();
        player.hidden=true;poster.hidden=false;
    }
    let sceneThumbs;
    function loadThumb(img,path){
        if(!/^gallery\/[^/]+\/scenes-/.test(path)){
            img.src=path;
            return;
        }
        // One small sheet for all designs. Keep original images as an independent fallback.
        sceneThumbs ??= fetch('gallery/scene-thumbs.json')
            .then(r=>r.ok?r.json():null).catch(()=>null);
        sceneThumbs.then(sheet=>{
            if(!img.isConnected)return;
            const src=sheet?.[path];
            if(src?.startsWith('data:image/webp;base64,')){
                img.onerror=()=>{img.onerror=null;img.src=path};
                img.src=src;
            }else img.src=path;
        });
    }
    function fillThumbs(entries,quick){
        $('assetList').replaceChildren();
        entries.forEach((entry,i)=>{
            const button=document.createElement('button'),img=new Image(),title=document.createElement('span');
            img.alt='';img.loading='lazy';loadThumb(img,entry.image);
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
        personal.hidden=free||!['Webcam','Scenes','Timer'].includes(section);
        brandScene();
        $('packNav').hidden=$('assetRail').hidden=free;
        $('previewTitle').textContent=free?'Orbit':cards[selected].textContent.trim();
        $('frameViewer').hidden=!isFrame; viewer.hidden=isFrame;
        catButtons.forEach((b,i)=>b.setAttribute('aria-pressed',groups[i]===section));syncGroups();
        if(!isFrame){
            ++generation;cancelAnimationFrame(frameLoop);video.pause();releaseCamera();
        }else renderFrame();
        if(free)return;
        if(user){
            if(isFrame)updateAddress();
            if (isFrame) metric('pack_preview',{asset_index:0},'preview_webcam');
            if(!$('wideViewer').open && $('packNav').getBoundingClientRect().top<0)
                $('packNav').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
        }
        if(!catalog)await ready;
        if(version!==previewVersion)return;
        if(!catalog){
            $('assetRail').hidden=false;
            metric('frame_error',{},'catalog');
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
        if(user)updateAddress();
        if (user) metric('pack_preview',{asset_index:item},'preview_'+section.toLowerCase()+'_'+(item+1));
        const current=entries[item],timer=section==='Timer';
        $('assetRail').hidden=entries.length===1;
        $('railTitle').textContent=section+' · '+entries.length+' included';
        fillThumbs(entries,false);
        if(section==='Full pack'){
            $('assetRail').hidden=false;
            $('railTitle').textContent='Explore the scenes and live countdown';
            fillThumbs([...listFor('Scenes'),...listFor('Timer')],true);
        }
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
        $('staticAsset').hidden=!current.clip||timer||section==='Transitions'||section==='Full pack';
        $('staticAsset').textContent='View PNG';
        stillMode=false;
        if(!current.clip)return;
        const fallback=()=>{
            if(version!==previewVersion)return;
            player.hidden=true;poster.hidden=false;
            $('playAsset').textContent=section==='Timer'?'Play scene':'Play';
        };
        let retried=false;
        function compact(play){
            if(version!==previewVersion)return;
            player.pause();player.hidden=true;poster.hidden=false;
            compactAsset=compact;
            poster.onerror=()=>{
                if(version!==previewVersion)return;
                poster.onerror=null;poster.src=current.image;
                $('playAsset').textContent='Retry video';
                $('assetDetail').textContent='Still preview · Retry motion when connected.';
                metric('frame_error',{},'clip');
            };
            poster.src=play?current.clip.replace(/\.mp4$/,'.motion.webp?v=7f2ad4f6'):current.image;
            $('playAsset').textContent=play?'Pause':'Play';
            $('assetDetail').textContent=current.detail;
        }
        player.onerror=()=>{
            if(version!==previewVersion || stillMode)return;
            if(!retried && navigator.onLine && player.error?.code===2){
                retried=true;
                player.load();
                if(!reduced.matches)player.play().catch(error=>{if(error.name!=='AbortError'&&!player.error)fallback()});
                return;
            }
            compact(!reduced.matches);
        };
        player.onplaying=()=>{
            if(version!==previewVersion||stillMode)return;
            player.hidden=false;poster.hidden=true;
            $('assetDetail').textContent=current.detail;
            $('playAsset').textContent=section==='Timer'?'Pause scene':'Pause';
        };
        player.poster=current.image;player.hidden=false;
        player.src=current.clip;
        $('playAsset').textContent=section==='Timer'?'Play scene':'Play';
        if(!reduced.matches)player.play().catch(error=>{if(error.name!=='AbortError'&&!player.error)fallback()});
    }
    $('playAsset').onclick=()=>{
        if(compactAsset){compactAsset(!poster.getAttribute('src')?.endsWith('.motion.webp?v=7f2ad4f6'));return}
        if(player.error)player.load();
        if(player.paused)player.play().catch(()=>{$('assetDetail').textContent='Could not play this clip. Try again.'});
        else {player.pause();$('playAsset').textContent='Play'}
    };
    $('staticAsset').onclick=()=>{
        stillMode=!stillMode;
        if(compactAsset)compactAsset(false);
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


    $('freeTry').onclick=()=>{selected=-1;show(true);updateAddress();metric('frame_preview',{},'try_free')};
    document.querySelectorAll('[data-free]').forEach(a=>a.onclick=()=>metric('orbit_download'));
    $('decor').onclick=()=>{signature=false;clean=false;renderFrame()};
    $('clean').onclick=()=>{signature=false;clean=true;renderFrame()};
    shape.onchange=()=>{syncSave();renderFrame();updateAddress();metric('frame_preview',{},'shape')};
    $('pause').onclick=()=>{
        paused=!paused;
        if(signature&&selected>=0){paintSignature();$('pause').textContent=paused?'Play':'Pause';return}
        if(paused){video.pause();if(video.hidden)renderFrame();$('pause').textContent='Play'}
        else if(video.hidden)renderFrame();
        else {video.play().catch(()=>renderFrame());$('pause').textContent='Pause'}
    };
    reduced.onchange=()=>{worldStopped=reduced.matches;if(isWorld()){syncWorld();return}paused=reduced.matches;if(section==='Webcam')renderFrame();else if(paused){player.pause();$('playAsset').textContent='Play'}};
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
        metric('frame_camera_request');
        if (!navigator.mediaDevices?.getUserMedia) {
            metric('frame_error',{},'camera_unsupported');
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
            metric('frame_camera_ready');
            photo.hidden = true;
            $('photoTools').hidden = true;
            opening.classList.remove('custom');
            live.textContent = 'Stop webcam';
            live.setAttribute('aria-pressed','true');
            $('privacyNote').textContent = 'Camera on · Mirrored preview only. Nothing is recorded or uploaded.';
        } catch(err) {
            if (request!==cameraRequest) return;
            releaseCamera();
            metric('frame_error',{},err.name==='NotAllowedError'?'camera_denied':'camera_unavailable');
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
    let orbitPaused = reduced.matches, inView = false, orbitBackup = false;
    function syncOrbit() {
        const play = !orbitPaused && inView && !document.hidden;
        toggle.textContent = orbitPaused ? 'Play' : 'Pause';
        toggle.setAttribute('aria-label',toggle.textContent+' Orbit animation');
        orbit.parentElement.classList.toggle('moving',play && !reduced.matches);
        if (orbitBackup) {
            orbit.poster = play ? 'preview/orbit-circle.motion.webp?v=7f2ad4f6' : 'preview/orbit-circle.webp';
            return;
        }
        if (!play) { orbit.pause(); return; }
        if (!orbit.hasAttribute('src')) orbit.src = 'preview/orbit-circle.webm';
        orbit.play().catch(e=>{
            if(e.name==='AbortError')return;
            if(orbit.error){
                orbitBackup=true;
                orbit.removeAttribute('src');
                orbit.load();
            }else orbitPaused=true;
            syncOrbit();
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
            metric('frame_error',{},'photo_format');$('msg').textContent='Choose a PNG, JPG or WebP up to 16 MB.';return;
        }
        const url=URL.createObjectURL(file), im=new Image(); im.src=url;
        try { await im.decode();replacePhoto(url);metric('frame_photo_ready'); }
        catch { URL.revokeObjectURL(url);metric('frame_error',{},'photo_decode');$('msg').textContent='This image could not be opened. Try another photo.'; }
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
    function startReport(){
        if(window.obsAnalyticsAllowed===false || store)return;
        try { store=measureStore(); store?.offers(); } catch { /* Analytics is optional. */ }
    }
    window.addEventListener('obs-analytics-ready',startReport);
    startReport();
    for(const key of stored('obs-owned',[]))if(designs.indexOf(key)>=0&&designs.indexOf(key)<worldsStart)openedPacks.add(key);
    const back=window.obsReturn;
    if(back){
        const order=stored('obs-checkout',null);
        const keys=back.ok&&order&&Date.now()-order.time<86400000&&Array.isArray(order.keys)?order.keys.filter(k=>designs.includes(k)):[];
        const studio=keys.filter(k=>designs.indexOf(k)<worldsStart);
        $('thanks').hidden=false;
        if(back.ok){
            $('thanksTitle').textContent='Payment received. Thank you!';
            $('thanksNote').textContent='Your download links are on the way to your email.'+(studio.length?' Your personalized frame is ready to export now.':'');
            $('thanksGo').hidden=!studio.length;$('thanksGo').onclick=openExports;
            studio.forEach(k=>openedPacks.add(k));
            if(studio.length){
                save('obs-owned',[...openedPacks]);
                selected=designs.indexOf(studio[0]);section='Webcam';signature=true;
            }
            try{localStorage.removeItem('obs-checkout')}catch{}
        }else{
            $('thanksTitle').textContent='Payment not completed.';
            $('thanksNote').textContent='Your design is still here. Check your email for a receipt before trying again.';
        }
        if(order?.design)restoreDesign(JSON.stringify(order.design)).then(()=>{updateBrand();if(section==='Webcam'&&!isWorld())renderFrame()}).catch(()=>{});
        if(studio.length)$('ownerPanel').open=true;
    }
    show(false);
    if('IntersectionObserver' in window){
        new IntersectionObserver(([e])=>{$('mobileBuy').hidden=selected<0||e.isIntersecting||e.boundingClientRect.top<0}).observe($('purchase'));
    }
})();
