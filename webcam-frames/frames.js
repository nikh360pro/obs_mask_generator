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
            send_to:'G-C84663S6K3', frame_shape:shape.value, frame_design:design(), ...params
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
        const id = ++generation;
        const free = selected < 0, kind = shape.value;
        let [w,h] = sizes[kind], pad = 96;
        if(free){ w *= .75; h *= .75; pad=48; }
        const room = 'preview/'+(free ? 'moonlit-library' : design())+'/room.webp';
        $('background').style.backgroundImage = 'url("'+room+'")';
        if(!blob) photo.src = room;
        photo.style.objectPosition = blob ? 'center' : '86% 54%';
        opening.classList.toggle('custom',!!blob);
        $('photoTools').hidden = !blob;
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
        link.textContent = label+' · $'+price.toFixed(2);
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
        $('seeScene').hidden = $('benefits').hidden = $('prices').hidden = free;
        $('cta').replaceChildren();
        if(free){
            const a=document.createElement('a');
            a.href='./orbit-obs-frames.zip';a.download='';a.textContent='Download Orbit for free';
            a.onclick=()=>metric('orbit_download');$('cta').append(a);
            $('status').textContent='Six shapes · WebM, PNG and matching masks · 1.75 MB ZIP';
        }else{
            $('trio').textContent = family+' trio';
            $('members').textContent='Trio includes '+cards.slice(group*3,group*3+3).map(c=>c.textContent.trim()).join(' + ')+'.';
            button('Buy pack',design(),name,4.99);
            button('Buy trio',family.toLowerCase().replaceAll(' ','-'),family+' trio',9.99);
            $('status').textContent = $('cta').children.length ?
                'Pay once via Dodo Payments · SaveTimeTools. Final currency and taxes shown at checkout. Download links by email.' :
                'Paid downloads are being prepared. Try Orbit for free below.';
        }
        cards.forEach((c,i)=>c.setAttribute('aria-pressed',selected===i));
        $('freeTry').setAttribute('aria-pressed',free);
        renderFrame();
        if(scroll) $('studio').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    }
    function updateAddress(){
        const url=new URL(location.href);
        url.searchParams.set('design',design());url.searchParams.set('shape',shape.value);url.hash='';
        if(location.protocol !== 'file:') history.replaceState(null,'',url);
    }
    cards.forEach((card,i)=>card.onclick=()=>{selected=i;show(true);updateAddress();metric('frame_preview')});
    $('seeScene').onclick=()=>{
        if(selected<0) return;
        const label = $('name').textContent+' · Starting Soon';
        $('sceneName').textContent = label;
        $('sceneImage').alt = label+' scene';
        $('sceneImage').src = 'preview/'+design()+'/scene.webp';
        $('scene').showModal();
        if(!paused) video.pause();
        metric('scene_preview');
    };
    $('closeScene').onclick=()=>$('scene').close();
    $('scene').onclose=()=>{
        if(!paused && !video.hidden) video.play().catch(()=>renderFrame());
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
    reduced.onchange=()=>{paused=reduced.matches;renderFrame()};
    $('choose').onclick=()=>$('upload').click();
    function replacePhoto(url){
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
        if(!blob)return;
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
})();
