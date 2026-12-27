// Short, silent same-origin previews. Buffer the complete first lap before playing.
window.loopPlayer=(()=>{
    const cache=new Map(), jobs=new WeakMap();
    async function read(src){
        const ctl=new AbortController();
        const timeout=setTimeout(()=>ctl.abort(),8500);
        try{
            const r=await fetch(src,{signal:ctl.signal,credentials:'same-origin'});
            if(!r.ok)throw Error('Preview unavailable');
            const blob=await r.blob();
            if(!blob.size||blob.type.includes('html'))throw Error('Invalid video');
            return blob;
        }finally{clearTimeout(timeout)}
    }
    function load(src){
        if(!cache.has(src)){
            const promise=read(src);
            cache.set(src,promise);
            promise.catch(()=>{if(cache.get(src)===promise)cache.delete(src)});
            if(cache.size>5)cache.delete(cache.keys().next().value);
        }
        return cache.get(src);
    }
    function warm(src){
        if(document.hidden||navigator.connection?.saveData||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
        load(src).catch(()=>{});
    }
    function clear(video){
        const job=jobs.get(video);
        if(job?.url)URL.revokeObjectURL(job.url);
        jobs.delete(video);video.pause();video.removeAttribute('src');video.load();
        video.removeAttribute('aria-busy');
    }
    function play(video,src){
        let job=jobs.get(video);
        if(job?.src===src&&video.src&&!video.error)return video.play();
        if(job?.src===src&&job.pending)return job.pending;
        clear(video);
        job={src};jobs.set(video,job);video.setAttribute('aria-busy','true');
        job.pending=load(src).then(blob=>{
            if(jobs.get(video)!==job)throw new DOMException('Selection changed','AbortError');
            job.url=URL.createObjectURL(blob);video.src=job.url;
            return video.play();
        }).finally(()=>{
            job.pending=null;if(jobs.get(video)===job)video.removeAttribute('aria-busy');
        });
        return job.pending;
    }
    function pause(video){
        if(jobs.get(video)?.pending)clear(video);else video.pause();
    }
    function clip(path,small=false){
        const lite=small||innerWidth<720||navigator.connection?.saveData;
        return (lite?path.replace(/-0$/,'')+'-short':path)+'.mp4?v=cinema28';
    }
    return {play,pause,clear,warm,clip};
})();
