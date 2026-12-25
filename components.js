// Common measurement for the static site. Tool exports never depend on GTM.
(() => {
    const local = ['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname);
    window.dataLayer = window.dataLayer || [];
    const analyticsKey = 'obs-analytics';
    const limited = navigator.globalPrivacyControl || navigator.doNotTrack==='1';
    window.obsAnalyticsAllowed=false;
    function consent(){ window.dataLayer.push(arguments); }
    consent('consent','default',{analytics_storage:'denied',ad_storage:'denied',
        ad_user_data:'denied',ad_personalization:'denied'});
    function startAnalytics(){
        if(local || limited || document.getElementById('gtm-script-tag'))return;
        window.obsAnalyticsAllowed=true;
        consent('consent','update',{analytics_storage:'granted'});
        window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        const script=document.createElement('script');
        script.id='gtm-script-tag';script.async=true;
        script.src='https://www.googletagmanager.com/gtm.js?id=GTM-KS8RFC9V';
        document.head.append(script);
        window.dispatchEvent(new Event('obs-analytics-ready'));
    }
    // Basic consent mode. No analytics requests until the visitor opts in.
    let choice='';
    try { choice=localStorage.getItem(analyticsKey)||''; } catch {}
    const settings=document.getElementById('analytics-choice');
    function showChoice(){
        if(document.getElementById('analytics-options'))return;
        const host=document.createElement('aside');
        host.id='analytics-options';
        host.setAttribute('aria-label','Optional analytics');
        const ui=host.attachShadow({mode:'open'});
        ui.innerHTML=`<style>
            :host{display:block;text-align:left;position:relative;z-index:1000}
            section{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);box-sizing:border-box;
                width:max-content;max-width:calc(100vw - 24px);padding:12px 16px;border-radius:14px;
                color:#efeefa;background:#1d1d2a;border:1px solid #514962;box-shadow:0 6px 30px #0004;
                font:14px/1.45 system-ui;display:flex;align-items:center;gap:12px}
            p{margin:0}a{color:#d4c3ff}div{display:flex;gap:8px}button{white-space:nowrap;
                font:600 13px system-ui;border:1px solid #71668a;border-radius:8px;padding:10px 13px;
                color:#f9f7ff;background:#302d44;cursor:pointer}
            button:hover,button:focus-visible{background:#50466f}
            @media(max-width:700px){section{display:grid;gap:8px;width:430px;font-size:13px}button{flex:1}}
            @media(max-height:420px){section{position:static;transform:none;width:auto;max-width:none}}
            </style><section><p>Allow analytics cookies to help improve the tools? <a href="/privacy-policy.html#analytics">Privacy</a></p>
            <div><button value="no">Decline</button><button value="yes">Allow analytics</button></div></section>`;
        document.body.append(host);
        const resize=new ResizeObserver(entries=>{host.style.height=(entries[0].contentRect.height+55)+'px'});
        resize.observe(ui.querySelector('section'));
        for(const button of ui.querySelectorAll('button'))button.onclick=()=>{
            const allow=button.value==='yes';
            resize.disconnect();host.remove();
            try{localStorage.setItem(analyticsKey,button.value)}catch{}
            if(allow)startAnalytics();
            else if(window.obsAnalyticsAllowed){
                window.obsAnalyticsAllowed=false;
                window['ga-disable-G-C84663S6K3']=true;
                consent('consent','update',{analytics_storage:'denied'});
                for(const item of document.cookie.split(';')){
                    const k=item.trim().split('=')[0];
                    if(/^_ga(?:_[A-Z0-9]+)?$/.test(k)){
                        document.cookie=k+'=;path=/;max-age=0';
                        document.cookie=k+'=;path=/;domain=obsmaskgenerator.com;max-age=0';
                    }
                }
            }
            if(settings){
                settings.textContent=allow?'Analytics allowed. Change preference':'Analytics declined. Change preference';
                if(allow&&window['ga-disable-G-C84663S6K3'])location.reload();
                else settings.focus();
            }
        };
        return ui;
    }
    if(settings){
        if(limited){settings.textContent='Analytics off by browser preference';settings.disabled=true}
        else settings.onclick=()=>showChoice()?.querySelector('button')?.focus();
    }
    if(!local&&!limited){
        if(choice==='yes')startAnalytics();
        else if(choice!=='no')showChoice();
    }

    // Only predefined tool and format labels. Never send user text or media.
    const tool = document.body.dataset.studio;
    if (!tool) return;
    function openDirectory() {
        if (location.hash === '#directory') document.querySelector('#directory details').open = true;
    }
    openDirectory();
    window.addEventListener('hashchange', openDirectory);
    document.querySelector('.studio-more')?.addEventListener('click', () => {
        document.querySelector('#directory details').open = true;
    });
    window.trackToolExport = format => {
        queueMicrotask(()=>window.dispatchEvent(new CustomEvent('studio-export',{detail:format})));
        const message = document.getElementById('export-note');
        if (message) {
            const hints = {
                mask: 'PNG ready. In OBS, add Image Mask/Blend to your camera and choose Alpha Mask (Color Channel).',
                border: 'Add the border as an Image source above your masked camera in OBS.',
                zip: 'Extract the ZIP first. Apply one mask to each camera source in OBS.',
                mp4: 'In OBS, add the MP4 as a Media Source and enable Loop.',
                png: 'Add the PNG as an Image source in OBS.',
                html: 'In OBS, add a Browser source, check Local file and select your HTML file.',
                css: 'Paste the CSS into the Custom CSS field of your chat Browser source.'
            };
            message.textContent = hints[format] || '';
        }
        // Route through the existing Google tag. GTM handles configuration and consent.
        if (!window.obsAnalyticsAllowed || location.hostname !== 'obsmaskgenerator.com') return;
        function gtag() { window.dataLayer.push(arguments); }
        gtag('event', 'tool_export', {
            send_to: 'G-C84663S6K3',
            tool_name: tool,
            export_format: format
        });
    };
})();
