(() => {
    const $ = id => document.getElementById(id);
    const presets = {
        starting: ['STARTING SOON', 'Stream will begin shortly'],
        brb: ['BE RIGHT BACK', 'Taking a short break'],
        ending: ['STREAM ENDING', 'Thanks for watching!'],
        offline: ['CURRENTLY OFFLINE', 'Follow for notifications']
    };
    const localFonts = ['Silkscreen','Space Grotesk','Fraunces','DM Sans'];
    const gallery = $('templates');
    let scene, current, revision=0, pending, exporting, renderTimer;
    const images = {bg:null,logo:null};
    const custom = new Set();
    const note = $('export-note');

    function updateWords() {
        const type=$('screen-type').value;
        if(!custom.has('main-text')) $('main-text').value=presets[type][0];
        if(!custom.has('sub-text')) $('sub-text').value=type==='starting' && scene.sub || presets[type][1];
    }

    function applyTemplate(item) {
        scene=item;
        updateWords();
        $('font-style').value=item.font;
        $('color1').value=item.ink;
        $('color2').value=item.base;
        $('style').value=item.effect || 'scene';
        $('bg-style').value='scene';
        $('scene-name').textContent=item.name;
        for (const card of gallery.children) {
            if(!card.dataset.template)continue;
            const active=card.dataset.template===item.id;
            card.classList.toggle('active',active);
            card.setAttribute('aria-pressed',active);
        }
        updatePreview();
    }

    for(const item of scenes){
        const card=document.createElement('button');
        card.className='template-card';
        card.dataset.template=item.id;
        const img=new Image(336,189);
        img.loading='lazy';
        img.alt='';
        img.src='posters/'+item.id+'.webp';
        const label=document.createElement('span');
        label.textContent=item.name;
        label.className='template-name';
        card.append(img,label);
        card.onclick=()=>applyTemplate(item);
        gallery.append(card);
    }
    $('previous').onclick=()=>gallery.scrollBy({left:-gallery.clientWidth*.85});
    $('next').onclick=()=>gallery.scrollBy({left:gallery.clientWidth*.85});
    $('browse').onclick=()=>{
        const open=gallery.classList.toggle('expanded');
        $('browse').setAttribute('aria-expanded',open);
        $('browse').textContent=open?'Collapse':'View all '+scenes.length;
        if(!open)gallery.querySelector('.active').scrollIntoView({block:'nearest',inline:'nearest'});
    };

    function settings(){
        const font=$('font-style').value;
        const bg=$('bg-style').value;
        const fallback=font==='Fraunces'?'Georgia,serif':/Silkscreen|Press Start/.test(font)?'monospace':
            /Bebas|Russo/.test(font)?'Impact,sans-serif':'Arial,sans-serif';
        const socials=['twitch','youtube','discord','twitter'].map((id,i)=>{
            const handle=$(id+'-handle').value.trim();
            return handle && ['Twitch','YouTube','Discord','X'][i]+'  '+handle;
        }).filter(Boolean);
        return {
            id:scene.id,layout:scene.layout,seconds:8,video:bg==='scene'&&!images.bg?scene.video:null,
            main:$('main-text').value,sub:$('sub-text').value,ink:$('color1').value,base:$('color2').value,
            effect:$('style').value,bg,font,fallback,socials,dots:$('show-dots').checked,
            fontURL:localFonts.includes(font)?'fonts/'+font.toLowerCase().replaceAll(' ','')+'.woff2':null,
            logo:images.logo,background:images.bg,logoSize:+$('logo-size').value,darkness:$('bg-opacity').value/100,
            countdown:$('show-countdown').checked?60*Math.min(30,Math.max(1,Math.floor(+$('countdown-minutes').value||5))):0
        };
    }

    function updatePreview(){
        const token=++revision;
        current?.destroy();
        current=null;
        clearTimeout(renderTimer);
        renderTimer=setTimeout(async()=>{
            const canvas=$('live-preview');
            try {
                const next=await player(canvas,settings(),scene.draw);
                if(token!==revision) return next.destroy();
                current=next;
                current.play();
                canvas.dataset.scene=scene.id;
            } catch {
                if(token===revision)note.textContent='Preview unavailable. Reload the page or choose another design.';
            }
        },40);
    }

    for(const id of ['bg','logo']){
        const upload=$(id+'-upload');
        const controls=$(id==='bg'?'bg-opacity-group':'logo-size-group');
        const remove=$('remove-'+id);
        let request=0;
        upload.onchange=async()=>{
            const file=upload.files[0];
            if(!file)return;
            const token=++request;
            pending=(pending||0)+1;
            try {
                const url=await dataURL(file);
                const image=new Image();
                image.src=url;
                await image.decode();
                if(token!==request)return;
                // Flatten animated or vector files to one safe local frame.
                const canvas=document.createElement('canvas');
                const scale=Math.min(1,3840/Math.max(image.naturalWidth,image.naturalHeight));
                canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
                canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
                canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
                images[id]=canvas.toDataURL();
                controls.style.display='flex';
                remove.style.display='inline-block';
                updatePreview();
            } catch { note.textContent='Choose a valid image file.'; }
            finally { pending--; }
        };
        remove.onclick=()=>{
            request++;
            images[id]=null;
            upload.value='';
            controls.style.display=remove.style.display='none';
            updatePreview();
        };
    }
    document.querySelector('.controls-section').addEventListener('input',event=>{
        const el=event.target;
        if(el.type==='file')return;
        if(['main-text','sub-text'].includes(el.id))custom.add(el.id);
        if(el.id==='screen-type')updateWords();
        $('logo-size-val').textContent=$('logo-size').value+'px';
        $('bg-opacity-val').textContent=$('bg-opacity').value+'%';
        $('countdown-minutes-group').style.display=$('show-countdown').checked?'flex':'none';
        updatePreview();
    });
    document.querySelectorAll('[data-color]').forEach(btn=>btn.onclick=()=>{
        $('color1').value=btn.dataset.color;
        updatePreview();
    });

    function dataURL(file){
        return new Promise((resolve,reject)=>{
            const reader=new FileReader();
            reader.onload=()=>resolve(reader.result);
            reader.onerror=reject;
            reader.readAsDataURL(file);
        });
    }
    async function asset(url){
        const response=await fetch(url);
        if(!response.ok)throw Error('Missing asset');
        return response;
    }
    async function generateHTML(s,draw){
        let license='',fontLink='';
        if(s.fontURL){
            license=await (await asset(s.fontURL.replace('.woff2','-OFL.txt'))).text();
            s.fontURL=await dataURL(await (await asset(s.fontURL)).blob());
        }else{
            fontLink='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family='+encodeURIComponent(s.font)+'&amp;display=swap">';
        }
        if(s.video)s.video=await dataURL(await (await asset(s.video)).blob());
        const config=JSON.stringify(s).replaceAll('<','\\u003c');
        return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Stream screen</title>
${fontLink}<!-- ${license} -->
<style>body{margin:0;background:#000}canvas{display:block;width:100vw;height:100vh;object-fit:contain}</style>
<canvas width="1920" height="1080"></canvas><script>
${artboard}
${player}
player(document.querySelector('canvas'),${config},${draw}).then(p=>p.play());
<\/script></html>`;
    }
    async function download(format){
        if(exporting)return;
        if(pending){note.textContent='Your image is still loading. Try again in a moment.';return;}
        const item=scene, s=settings(), type=$('screen-type').value;
        const movie=format==='mp4';
        const controller=new AbortController();
        exporting=controller;
        const buttons=document.querySelectorAll('.download-btn');
        for(const btn of buttons)btn.disabled=true;
        $('cancel').hidden=!movie;
        note.textContent=movie?'Preparing MP4…':'Preparing file…';
        let output;
        try {
            let blob;
            if(format==='html'){
                blob=new Blob([await generateHTML(s,item.draw)],{type:'text/html'});
            }else{
                const canvas=$('export-canvas');
                if(movie)s.countdown=0;
                output=await player(canvas,s,item.draw);
                if(movie){
                    blob=await ScreenMovie.encode(canvas,s.seconds,output.frame,controller.signal,
                        percent=>note.textContent='Creating MP4 · '+percent+'%');
                }else{
                    await output.frame(0);
                    blob=await new Promise(resolve=>canvas.toBlob(resolve));
                }
            }
            controller.signal.throwIfAborted();
            if(!blob?.size)throw Error('Empty export');
            const link=document.createElement('a');
            link.href=URL.createObjectURL(blob);
            link.download=item.id+'-'+type+'.'+format;
            link.click();
            setTimeout(()=>URL.revokeObjectURL(link.href),60000);
            document.body.dataset.exportPack=item.pack;
            // Only retain this export's artwork in memory, never in the analytics event.
            window.obsScreenSample={logo:s.logo, color:s.ink, type};
            note.textContent='Download ready.';
            window.trackToolExport?.(format);
        } catch(error) {
            note.textContent=controller.signal.aborted?'Export cancelled.':movie?
                'MP4 export failed. Try a recent desktop Chrome or Edge, or download HTML.':'Could not prepare your file. Please reload and try again.';
        } finally {
            output?.destroy();
            exporting=null;
            $('cancel').hidden=true;
            for(const btn of buttons)btn.disabled=btn.id==='download-mp4' && !canEncode;
        }
    }

    let canEncode=false;
    for(const format of ['png','html','mp4']) $('download-'+format).onclick=()=>download(format);
    $('cancel').onclick=()=>exporting?.abort();
    ScreenMovie.supported().then(ok=>{
        canEncode=ok;
        $('download-mp4').disabled=!ok || !!exporting;
        if(!ok)$('loop-info').textContent='This browser can’t encode MP4. Try desktop Chrome or Edge, or save HTML or PNG here.';
    });
    // Example cards below the tool load that screen into the editor.
    document.querySelectorAll('[data-example]').forEach(card=>card.onclick=()=>{
        const [id,type]=card.dataset.example.split(':');
        $('screen-type').value=type;
        custom.clear();
        applyTemplate(scenes.find(item=>item.id===id)||scenes[0]);
        document.querySelector('.template-gallery').scrollIntoView({block:'start'});
    });
    applyTemplate(scenes[0]);
})();
