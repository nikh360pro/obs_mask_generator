// Silent, fixed-rate AVC. One track, one chunk, no frame reordering.
// Keep the entire eight-second file in memory, with a bounded encoder queue.
const ScreenMovie = (() => {
    const fps = 30;
    const config = {
        codec: 'avc1.420028', width: 1920, height: 1080, bitrate: 9000000,
        framerate: fps, latencyMode: 'realtime', avc: {format: 'avc'}
    };

    async function supported() {
        try {
            return (await VideoEncoder.isConfigSupported(config)).supported;
        } catch { return false; }
    }

    function mux(samples, description) {
        const byte = (...values) => Uint8Array.from(values);
        const u16 = n => byte(n >>> 8, n);
        const u32 = n => byte(n >>> 24, n >>> 16, n >>> 8, n);
        const zero = n => new Uint8Array(n);
        const ascii = str => new TextEncoder().encode(str);
        function box(type, ...parts) {
            const size = parts.reduce((sum, part) => sum + part.byteLength, 8);
            const out = new Uint8Array(size);
            let offset = 0;
            for (const part of [u32(size), ascii(type), ...parts]) {
                out.set(part, offset);
                offset += part.byteLength;
            }
            return out;
        }
        const full = (type, ...parts) => box(type, zero(4), ...parts);
        const count = samples.length;
        const matrix = [65536,0,0,0,65536,0,0,0,1073741824].map(u32);
        const ftyp = box('ftyp', ascii('isom'), u32(512), ascii('isomiso2avc1mp41'));
        const mvhd = full('mvhd', zero(8), u32(fps), u32(count), u32(65536), u16(256),
            zero(10), ...matrix, zero(24), u32(2));
        const tkhd = box('tkhd', u32(7), zero(8), u32(1), zero(4), u32(count), zero(16),
            ...matrix, u32(config.width << 16), u32(config.height << 16));
        const mdhd = full('mdhd', zero(8), u32(fps), u32(count), u16(0x55c4), zero(2));
        const hdlr = full('hdlr', zero(4), ascii('vide'), zero(13));
        const dinf = box('dinf', full('dref', u32(1), box('url ', u32(1))));
        const avc = box('avc1', zero(6), u16(1), zero(16), u16(config.width), u16(config.height),
            u32(72 << 16), u32(72 << 16), zero(4), u16(1), zero(32), u16(24), u16(65535),
            box('avcC', new Uint8Array(description)));
        const keys = samples.flatMap((s, i) => s.type === 'key' ? [u32(i + 1)] : []);
        const stbl = box('stbl', full('stsd', u32(1), avc),
            full('stts', u32(1), u32(count), u32(1)),
            full('stss', u32(keys.length), ...keys),
            full('stsc', u32(1), u32(1), u32(count), u32(1)),
            full('stsz', zero(4), u32(count), ...samples.map(s => u32(s.byteLength))),
            full('stco', u32(1), u32(ftyp.length + 8)));
        const minf = box('minf', box('vmhd', u32(1), zero(8)), dinf, stbl);
        const moov = box('moov', mvhd, box('trak', tkhd, box('mdia', mdhd, hdlr, minf)));
        const frames = samples.map(sample => {
            const data = new Uint8Array(sample.byteLength);
            sample.copyTo(data);
            return data;
        });
        const size = frames.reduce((sum, data) => sum + data.length, 8);
        return new Blob([ftyp, u32(size), ascii('mdat'), ...frames, moov], {type: 'video/mp4'});
    }

    async function encode(canvas, seconds, draw, signal, progress) {
        const samples = [];
        let failure, description;
        const encoder = new VideoEncoder({
            output(chunk, meta) {
                const next = meta?.decoderConfig?.description;
                if (next) {
                    if (description && !new Uint8Array(next).every((v,i) => new Uint8Array(description)[i] === v))
                        failure = Error('Codec changed');
                    description = next;
                }
                samples.push(chunk);
            },
            error(error) { failure = error; }
        });
        const count = seconds * fps;
        const timestamp = i => Math.round(i * 1e6 / fps);
        try {
            encoder.configure(config);
            for (let i = 0; i < count; i++) {
                signal.throwIfAborted();
                if (failure) throw failure;
                if (encoder.encodeQueueSize >= 5) await encoder.flush();
                await draw(i / fps);
                const frame = new VideoFrame(canvas, {timestamp: timestamp(i), duration: timestamp(i+1)-timestamp(i)});
                try { encoder.encode(frame, {keyFrame: i % 60 === 0}); }
                finally { frame.close(); }
                if (i % 4 === 0) {
                    progress(Math.floor(i / count * 100));
                    await new Promise(resolve => setTimeout(resolve, 0));
                }
            }
            await encoder.flush();
            signal.throwIfAborted();
            if (failure || !description || samples.length !== count || samples[0].type !== 'key' ||
                samples.some((s,i) => !s.byteLength || s.timestamp !== timestamp(i))) throw Error('Incomplete AVC');
            return mux(samples, description);
        } finally {
            if (encoder.state !== 'closed') encoder.close();
        }
    }
    return {supported, encode};
})();
