// Shared by the live webcam cutout, room blur and solid background previews.
(() => {
    'use strict';
    const el = id => document.getElementById(id);
    const video = el('webcam-video');
    const button = el('start-btn');
    const label = button.innerHTML;
    const status = el('status-pill');
    const fps = el('fps-badge');
    const canvas = el('output-canvas');
    const output = canvas.getContext('2d');
    const frame = document.createElement('canvas').getContext('2d');
    const mask = document.createElement('canvas').getContext('2d', {alpha: true});
    const smoothing = el('edge-smooth');
    const mirror = el('mirror-toggle');
    const blur = el('blur-amount');
    const choices = document.querySelectorAll('[data-background]');
    const preview = el('rvb-preview');
    const checker = preview?.style.background;
    let mode = button.dataset.mode;
    let model, pixels, animation;
    let session = 0;

    function updateStatus(kind, message) {
        status.className = 'status-pill status--' + kind;
        status.textContent = message;
    }

    for (const choice of choices) {
        choice.addEventListener('click', () => {
            if (choice.dataset.background === 'blur' && !('filter' in output)) {
                fail(Error('Blur needs canvas filters. Try Chrome or Edge.'));
                return;
            }
            for (const other of choices) {
                other.classList.toggle('active', other === choice);
                other.setAttribute('aria-pressed', String(other === choice));
            }
            mode = choice.dataset.background;
            if (preview) preview.style.background = mode === 'checker' ? checker : mode;
        });
    }

    function composite(seg) {
        const {width, height, data} = seg;
        const w = canvas.width, h = canvas.height;
        if (!pixels || pixels.width !== width || pixels.height !== height) {
            mask.canvas.width = width;
            mask.canvas.height = height;
            pixels = mask.createImageData(width, height);
        }
        // destination-in reads the mask's alpha channel. An opaque black
        // pixel would keep the original room just like an opaque white one.
        for (let i = 0; i < data.length; i++) pixels.data[4*i+3] = data[i] ? 255 : 0;
        mask.putImageData(pixels, 0, 0);
        frame.save();
        frame.globalCompositeOperation = 'destination-in';
        if (+smoothing.value) frame.filter = 'blur(' + smoothing.value + 'px)';
        frame.drawImage(mask.canvas, 0, 0, w, h);
        frame.restore();

        output.clearRect(0, 0, w, h);
        output.save();
        if (mirror.checked) {
            output.translate(w, 0);
            output.scale(-1, 1);
        }
        if (mode === 'blur') {
            output.filter = 'blur(' + (blur?.value || 10) + 'px)';
            output.drawImage(video, 0, 0, w, h);
            output.filter = 'none';
        } else if (!preview) {
            output.fillStyle = mode;
            output.fillRect(0, 0, w, h);
        }
        output.drawImage(frame.canvas, 0, 0);
        output.restore();
    }

    function stop() {
        ++session;
        cancelAnimationFrame(animation);
        video.srcObject?.getTracks().forEach(track => track.stop());
        video.srcObject = null;
        output.clearRect(0, 0, canvas.width, canvas.height);
        frame.clearRect(0, 0, frame.canvas.width, frame.canvas.height);
        el('canvas-placeholder').hidden = false;
        fps.textContent = '';
        button.innerHTML = label;
        button.onclick = start;
        button.disabled = false;
        updateStatus('idle', 'Camera off');
    }

    function fail(error) {
        stop();
        const reasons = {
            NotAllowedError: 'Camera permission denied. Allow camera access to try again.',
            NotFoundError: 'No camera found. Connect a camera and try again.',
            NotReadableError: 'Camera unavailable. Close other camera apps and retry.'
        };
        updateStatus('error', reasons[error.name] || error.message || 'Preview failed. Reload and try again.');
    }

    async function start() {
        const id = ++session;
        button.disabled = true;
        try {
            if (!navigator.mediaDevices?.getUserMedia) throw Error('Open this page over HTTPS in a browser with camera support.');
            if (mode === 'blur' && !('filter' in output)) throw Error('Blur needs canvas filters. Try a current Chrome or Edge browser.');
            updateStatus('loading', 'Loading background model…');
            if (!window.bodyPix) throw Error('Model script unavailable. Check your connection and reload.');
            if (!model) model = await bodyPix.load({architecture: 'MobileNetV1', outputStride: 16, multiplier: 0.75, quantBytes: 2});
            if (id !== session) return;
            updateStatus('loading', 'Requesting camera…');
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {width: {ideal: 1280}, height: {ideal: 720}, frameRate: {ideal: 30}}, audio: false
            });
            if (id !== session) return stream.getTracks().forEach(track => track.stop());
            video.srcObject = stream;
            stream.getVideoTracks()[0].onended = () => { if (id === session) stop(); };
            button.onclick = stop;
            button.textContent = 'Stop Camera';
            button.disabled = false;
            await video.play();
            if (id !== session) return;
            frame.canvas.width = canvas.width = video.videoWidth;
            frame.canvas.height = canvas.height = video.videoHeight;
            updateStatus('loading', 'Preparing preview…');
            let frames = 0, last = performance.now();
            const tick = async () => {
                if (id !== session) return;
                try {
                    // Segment and mask the same frame, even during fast movement.
                    frame.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const seg = await model.segmentPerson(frame.canvas, {
                        flipHorizontal: false, internalResolution: 'medium', segmentationThreshold: 0.7, maxDetections: 1
                    });
                    if (id !== session) return;
                    composite(seg);
                    if (!el('canvas-placeholder').hidden) {
                        el('canvas-placeholder').hidden = true;
                        updateStatus('running', 'Camera on');
                    }
                    frames++;
                    const now = performance.now();
                    if (now - last >= 1000) {
                        fps.textContent = Math.round(frames * 1000 / (now - last)) + ' FPS';
                        frames = 0;
                        last = now;
                    }
                    animation = requestAnimationFrame(tick);
                } catch (e) { if (id === session) fail(e); }
            };
            tick();
        } catch (e) { if (id === session) fail(e); }
    }
    button.onclick = start;
    window.addEventListener('pagehide', stop);
})();
