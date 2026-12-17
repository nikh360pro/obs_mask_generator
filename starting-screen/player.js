// This same player paints the editor, downloaded HTML, PNG and each video frame.
async function player(canvas, settings, drawScene) {
    const s = settings;
    const ctx = canvas.getContext('2d', {alpha:false});
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    async function picture(src) {
        if (!src) return null;
        const image = new Image();
        image.src = src;
        await image.decode();
        return image;
    }
    async function movie(src) {
        if (!src || s.background) return null;
        const v = document.createElement('video');
        v.muted = true;
        v.loop = v.playsInline = true;
        // A blob remains seekable on static hosts without byte ranges.
        if(!src.startsWith('data:')){
            const response=await fetch(src);
            if(!response.ok)throw Error('Video unavailable');
            src=URL.createObjectURL(await response.blob());
        }
        await new Promise((resolve,reject) => {
            // Wait for a decoded frame even when a paused video reports loadeddata early.
            v.onloadeddata = () => {
                v.onseeked = resolve;
                v.currentTime = 1/60;
            };
            v.onerror = () => { URL.revokeObjectURL(src);reject(Error('Video unavailable')); };
            v.src = src;
            v.load();
        });
        return v;
    }
    async function font() {
        if (s.fontURL) {
            const face = await new FontFace(s.font, 'url("'+s.fontURL+'")', {weight:'700'}).load();
            document.fonts.add(face);
            return face;
        }
        await document.fonts.load('700 64px "' + s.font + '"').catch(()=>{});
    }
    const [logo, background, video, face] = await Promise.all([
        picture(s.logo), picture(s.background), movie(s.video), font()
    ]);

    function paint(time, elapsed=time) {
        const phase = time / s.seconds % 1;
        const b = artboard(ctx,phase,s.ink,s.base);
        const {a,ink,base,sin,cos,box,grad,light,line,oval,noise,wrap} = b;
        ctx.save();
        ctx.scale(canvas.width/960,canvas.height/540);
        box(0,0,960,540,base);
        if (background) {
            const scale = Math.max(960/background.width,540/background.height);
            const w = background.width*scale, h = background.height*scale;
            ctx.drawImage(background,(960-w)/2,(540-h)/2,w,h);
            box(0,0,960,540,'rgba(0,0,0,'+s.darkness+')');
        } else if (s.bg === 'scene') {
            ctx.save();
            drawScene(b,video);
            ctx.restore();
        } else {
            const tint = ink+'46';
            const fills = {
                'gradient-vertical':grad(0,0,0,540,base,tint),
                'gradient-horizontal':grad(0,0,960,0,base,tint,base),
                'gradient-diagonal':grad(0,0,960,540,base,tint,base),
                'gradient-radial':light(480,270,510,tint,base)
            };
            if(fills[s.bg]) box(0,0,960,540,fills[s.bg]);
        }
        if(s.effect==='particles') for(let i=0;i<50;i++){
            const f=wrap(noise(i+53)+phase);
            ctx.globalAlpha=.5*sin(f*Math.PI);
            oval(noise(i)*960+12*sin(a+i),540-540*f,2,2,ink);
        }
        ctx.globalAlpha=1;
        if(s.effect==='spotlight'){
            const x=480-740*cos(a);
            box(0,0,960,540,grad(x-255,0,x+255,0,ink+'00',ink+'40',ink+'00'));
        }
        let [x,y,w,size,align='center',split=false] = s.layout;
        if(background || s.bg!=='scene') [x,y,w,size,align,split]=[480,245,836,75,'center',false];
        const title=s.main.trim().toUpperCase();
        const words=title.split(/\s+/);
        const lines=split && words.length>1 ? [words.slice(0,-1).join(' '),words.at(-1)] : [title];
        const family='"'+s.font+'", '+s.fallback;
        ctx.font='700 '+size+'px '+family;
        size*=Math.min(1,...lines.map(t=>w/Math.max(1,ctx.measureText(t).width)));
        const logoScale=logo ? Math.min(s.logoSize/2/logo.width,118/logo.height) : 0;
        const topArt=s.layout[1]<=125 && !background && s.bg==='scene';
        const cornerLogo=logo && topArt;
        const lh=logo && !cornerLogo ? logo.height*logoScale+14 : 0;
        const th=title ? lines.length*size : 0;
        const sh=s.sub ? 36 : 0;
        const ch=s.countdown ? 52 : 0;
        const height=th+sh+ch+lh;
        y=Math.max(24,Math.min(480-height,y-th/2-lh+Math.min(lh*.37,50)));
        if (s.effect==='wave') y+=5*sin(a*2);
        if (s.effect==='glitch' && cos(a*4)>.9) x+=5*sin(a*36);
        if (logo) {
            const lw=logo.width*logoScale;
            if(cornerLogo){
                const k=78/Math.max(logo.width,logo.height)*Math.min(1,s.logoSize/156);
                ctx.drawImage(logo,18,18,logo.width*k,logo.height*k);
            }else ctx.drawImage(logo,align==='left'?x:x-lw/2,y,lw,lh-14);
            y+=lh;
        }
        ctx.textBaseline='middle';
        ctx.textAlign=align;
        ctx.shadowColor='#08091abb';ctx.shadowBlur=5;ctx.shadowOffsetY=2;
        if (title) {
            ctx.save();
            if(s.effect==='glow'){ctx.shadowColor=ink;ctx.shadowBlur=20+8*sin(a*2);}
            if(s.effect==='pulse')size*=.982+.018*cos(a*4);
            ctx.font='700 '+size+'px '+family;
            for(const [i,t] of lines.entries()){
                const cy=y+size*(i+.5);
                ctx.fillStyle=s.effect==='gradient' ? grad(x-w/2,cy,x+w/2,cy,ink,'white',ink)
                    : i===1 || s.id==='radio' ? ink : '#fffaf2';
                if(s.effect==='gradient')ctx.globalAlpha=.85+.15*cos(a*3);
                ctx.fillText(t,x,cy,w);
            }
            ctx.restore();
            y+=th;
        }
        if(s.sub){
            ctx.fillStyle='#fff6e9';
            ctx.font='500 21px "Segoe UI", sans-serif';
            const text=s.sub+(s.dots?'.'.repeat(Math.floor(time*2)%4):'');
            const total=ctx.measureText(s.sub+(s.dots?'...':'')).width;
            const factor=Math.min(1,w/total);
            ctx.save();
            ctx.translate(align==='left'?x:x-total*factor/2,y+19);
            ctx.scale(factor,1);
            ctx.textAlign='left';
            ctx.fillText(text,0,0);
            ctx.restore();
            y+=sh;
        }
        if(s.countdown){
            const n=Math.max(0,s.countdown-Math.floor(elapsed));
            const clock=n?String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'):'LIVE!';
            ctx.fillStyle=ink;ctx.font='bold 39px monospace';ctx.fillText(clock,x,y+27,w);
        }
        if(s.socials.length){
            ctx.shadowBlur=0;
            ctx.font='600 16px "Segoe UI", sans-serif';
            ctx.textAlign='center';
            const step=Math.min(290,885/s.socials.length);
            s.socials.forEach((t,i)=>{
                const mid=480+step*(i-(s.socials.length-1)/2);
                let label=t;
                if(ctx.measureText(t).width>step-40){
                    const chars=Array.from(t).slice(0,48);
                    while(chars.length>1 && ctx.measureText(chars.join('')+'…').width>step-40)chars.pop();
                    label=chars.join('')+'…';
                }
                const width=Math.min(step-8,ctx.measureText(label).width+32);
                box(mid-width/2,488,width,34,'#100f1adb',17);
                ctx.fillStyle='white';ctx.fillText(label,mid,505,width-22);
            });
        }
        ctx.restore();
    }

    // Seek the Blender plate to the middle of each source frame for offline encoding.
    async function frame(time) {
        if(s.effect==='minimal')time=0;
        if(video && time>0) await new Promise((resolve,reject)=>{
            const timer=setTimeout(()=>reject(Error('Video seek timed out')),5000);
            video.onseeked=()=>{clearTimeout(timer);
                if(Math.abs(video.currentTime-time)>1/30)reject(Error('Video unavailable'));
                else resolve();};
            video.currentTime=time+1/60;
        });
        paint(time);
    }

    let raf, timer, observer, visible=true, playing=false, start, last=-100;
    function tick(now){
        // A queued animation frame can predate a newly selected scene.
        const elapsed=Math.max(0,now-start)/1000;
        if(now-last>=1000/30-1){
            paint(video ? video.currentTime : elapsed,elapsed);
            last=now;
        }
        raf=requestAnimationFrame(tick);
    }
    function stop(){
        cancelAnimationFrame(raf);clearTimeout(timer);video?.pause();
    }
    function sync(){
        stop();
        if(!visible || document.hidden || !playing)return;
        const elapsed=(performance.now()-start)/1000;
        if(motion.matches || s.effect==='minimal'){
            paint(0,elapsed);
            if(elapsed<s.countdown)timer=setTimeout(sync,1000);
            return;
        }
        video?.play().catch(()=>{});
        raf=requestAnimationFrame(tick);
    }
    function play(){
        start=performance.now();
        playing=true;
        paint(0);
        observer=new IntersectionObserver(([e])=>{ visible=e.isIntersecting;sync(); });
        observer.observe(canvas);
        motion.addEventListener('change',sync);
        document.addEventListener('visibilitychange',sync);
        sync();
    }
    function destroy(){
        playing=false;stop();observer?.disconnect();
        motion.removeEventListener('change',sync);
        document.removeEventListener('visibilitychange',sync);
        if(face)document.fonts.delete(face);
        if(video){video.onerror=null;URL.revokeObjectURL(video.src);video.removeAttribute('src');video.load();}
    }
    return {play,frame,destroy};
}
