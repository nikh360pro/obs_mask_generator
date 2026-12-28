// Paid designs shown beside the free templates. Free templates and exports are unchanged.
(() => {
    const gallery=document.getElementById('templates');
    if(!gallery||!window.HTMLDialogElement)return;
    const store='/webcam-frames/',scene=k=>store+'gallery/'+k+'/scenes-starting-soon';
    const packs=[
        ['night-tide','Night Tide','A neon coupe racing into the sunset. Three color looks.'],
        ['bloom-room','Bloom Room','A sleepy rabbit, daylight and falling petals.'],
        ['escape-velocity','Escape Velocity','A ringed gas giant turning in deep space. Three color looks.'],
        ['neon-arcade','Neon Arcade','A tiny arcade cabinet on a purple neon floor.'],
        ['sky-rush','Sky Rush','Floating islands, waterfalls and a striped balloon. Three color looks.'],
        ['liquid-chrome','Liquid Chrome','A polished chrome loop on cool charcoal.'],
        ['breach','Breach','A turning blade under a scanning beam. Three color looks.'],
        ['black-alloy','Black Alloy','Metal blades around a glowing reactor. Three color looks.']
    ].map(([key,name,text])=>{
        const world=['night-tide','breach','sky-rush','black-alloy','escape-velocity'].includes(key);
        return {key,name,text,world,
            image:world?store+'worlds/'+key+'-tile.webp?v=cinema28':scene(key)+'.webp',
            poster:world?store+'worlds/'+key+'-0.webp?v=cinema28':scene(key)+'.webp',
            clip:world?store+'worlds/'+key+'-short.mp4?v=cinema28':scene(key)+'.mp4'};
    });
    const dialog=document.createElement('dialog');
    dialog.className='premium-dialog';
    dialog.setAttribute('aria-labelledby','premium-name');
    dialog.innerHTML=`<form method="dialog"><h2 id="premium-name"></h2><button aria-label="Close preview">✕</button></form>
<div class="premium-stage"><video muted loop playsinline preload="none"></video><span></span></div>
<p></p><div class="premium-actions"><a></a><button type="button">Back to free templates</button></div>
<small>One payment. 7-day refund. Any 3 packs are $4.99.</small>`;
    document.body.append(dialog);
    const video=dialog.querySelector('video'),link=dialog.querySelector('a');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    function record(event,design){
        if(!window.obsAnalyticsAllowed||location.hostname!=='obsmaskgenerator.com')return;
        (function(){window.dataLayer.push(arguments)})('event',event,{send_to:'G-C84663S6K3',frame_entry:'starting-screen_template',frame_design:design});
    }
    function open(pack){
        dialog.querySelector('h2').textContent=pack.name;
        // Game loops have no text of their own, so show the visitor's title on top.
        dialog.querySelector('.premium-stage span').textContent=pack.world?document.getElementById('main-text').value:'';
        dialog.querySelector('p').textContent=pack.text+(pack.world?' Includes 4K loops, countdown, vertical and webcam border versions.':' Includes 4K Starting Soon, BRB, Ending and Offline, alerts and an animated webcam frame.');
        link.textContent='Preview the full pack · $2.99';
        link.href=store+'?from=starting-screen&design='+pack.key+(pack.world?'':'&view=scenes');
        link.onclick=()=>record('frame_offer_click',pack.key);
        video.poster=pack.poster;video.src=pack.clip;
        dialog.showModal();
        if(!reduced.matches)video.play().catch(()=>{});
        record('frame_offer_seen',pack.key);
    }
    dialog.querySelector('.premium-actions button').onclick=()=>dialog.close();
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    dialog.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
    // Three free designs always come first. After that, one paid design follows every three free ones.
    const free=[...gallery.children];
    packs.forEach((pack,i)=>{
        const card=document.createElement('button'),image=new Image(336,189),name=document.createElement('span'),badge=document.createElement('span');
        card.type='button';card.className='template-card premium-card';
        card.setAttribute('aria-haspopup','dialog');
        image.loading='lazy';image.alt='';image.src=pack.image;
        name.className='template-name';name.textContent=pack.name;
        badge.className='premium-badge';badge.textContent='Premium';
        card.append(image,name,badge);
        card.onclick=()=>open(pack);
        const after=free[3*(i+1)-1];
        after?after.after(card):gallery.append(card);
    });
})();
