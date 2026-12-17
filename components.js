// Common measurement for the static site. Tool exports never depend on GTM.
(() => {
    const local = ['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname);
    window.dataLayer = window.dataLayer || [];
    if (!local && !document.getElementById('gtm-script-tag')) {
        window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        const script = document.createElement('script');
        script.id = 'gtm-script-tag';
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-KS8RFC9V';
        document.head.append(script);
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
        if (location.hostname !== 'obsmaskgenerator.com') return;
        function gtag() { window.dataLayer.push(arguments); }
        gtag('event', 'tool_export', {
            send_to: 'G-C84663S6K3',
            tool_name: tool,
            export_format: format
        });
    };
})();
