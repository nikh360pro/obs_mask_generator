// Match the final 64 KiB of the original ZIP (including the directory).
// No data from the archive is executed, uploaded or embedded in the output.
// Refresh this list when replacing merchant downloads.
const obsPackFiles = [
    {
        "key": "bloom-room",
        "size": 157696005,
        "digest": "88f64e5d7a686f73bee3b0275a4184bbf6c253c733ee1cba39de1564194af3ed"
    },
    {
        "key": "liquid-chrome",
        "size": 507412093,
        "digest": "46297e00900363a8aeb8d8330a468f1be61ec05b93f8472b563a19aa3a7dbf88"
    },
    {
        "key": "moonlit-library",
        "size": 152067182,
        "digest": "8c39265d4f01eda87cb51ae27a0d96e7412169aedba6502abd2b09be8a80a1af"
    },
    {
        "key": "neon-arcade",
        "size": 266517401,
        "digest": "46e32b4efaf4ddcde5e26b4dd0a5ccadea3fefcec582e5a99714cf73bd67fc31"
    },
    {
        "key": "obsidian-wave",
        "size": 367661450,
        "digest": "2bfed4ab6f4d7f9f493c153caa7f7ad81e980b67c4d705cf5e4fc2b1291fec00"
    },
    {
        "key": "peach-desktop",
        "size": 198755019,
        "digest": "d4725309cd3c3d3c114bdf3d8ac995b8f6355b267025df2860fd5e11f39a03fa"
    },
    {
        "key": "pocket-stereo",
        "size": 242068723,
        "digest": "aad0e8bc40d88a627aece26131d851cad4c7be672affef30cec3b7920f6384b2"
    },
    {
        "key": "prism-glass",
        "size": 519982737,
        "digest": "720034b0c212581343e07e358550e43645446c90833128223b37bd3739ea5da0"
    },
    {
        "key": "rainy-cottage",
        "size": 172129960,
        "digest": "c70195f1f2eef2e0da4b67662576092e76902380ef43859dfba24cfd5a218ba3"
    }
];
async function recognizePack(file){
    const match=obsPackFiles.find(item=>item.size===file.size);
    if(!match)return null;
    const bytes=await file.slice(-65536).arrayBuffer();
    const sum=await crypto.subtle.digest('SHA-256',bytes);
    const hex=Array.from(new Uint8Array(sum),b=>b.toString(16).padStart(2,'0')).join('');
    return hex===match.digest?match.key:null;
}

// Self-contained OBS Browser Source. No network or camera access.
async function saveSignature(kind,key,index,config){
    const canvas=document.createElement('canvas');
    const s=readProject(JSON.stringify(config));
    const {w,h,W,H,mask}=createFrame(canvas,index,s);
    const width=Math.round(W),height=Math.round(H);
    if(kind==='mask'){
        canvas.width=Math.round(w);canvas.height=Math.round(h);
        mask(canvas);
        const png=await new Promise(resolve=>canvas.toBlob(resolve));
        if(!png)throw Error('mask');
        saveBlob(png,key+'-mask.png');
        return 'In OBS use Image Mask/Blend → Alpha Mask (Alpha Channel) on your camera.';
    }
    let atlas='';
    if(kind==='frame'&&index>=6){
        const response=await fetch('sculpture-'+index+'.webp');
        if(!response.ok)throw Error('art');
        const blob=await response.blob();
        if(blob.type!=='image/webp')throw Error('format');
        atlas=await new Promise((resolve,reject)=>{
            const reader=new FileReader();
            reader.onload=()=>resolve(reader.result);reader.onerror=reject;
            reader.readAsDataURL(blob);
        });
    }
    const scene=kind==='scene';
    const configJSON=JSON.stringify(s).replaceAll('<','\\u003c');
    const common=`<!doctype html><html lang="en"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<title>OBS · ${key}</title><style>body{margin:0;overflow:hidden;background:transparent}
canvas{width:100vw;height:100vh}div{display:flex;gap:.65vw;align-items:center;position:absolute;top:4%;left:3%;max-width:64%;background:#10121aec;border-left:.38vw solid ${s.color};padding:.62vw 1.2vw;border-radius:.6vw;color:white;font:bold 2.1vw Arial}
img{height:3.7vw;width:3.7vw;border-radius:50%}span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}</style>`;
    const content=scene?`<div><span></span></div><script>
const s=${configJSON};
document.querySelector('span').textContent=s.name;
if(s.logo){const im=new Image();im.src=s.logo;document.querySelector('div').prepend(im)}
</script>`:`<canvas width="${width}" height="${height}"></canvas><script>
${createFrame.toString()}
const s=${configJSON};
async function picture(src){if(!src)return null;const img=new Image();img.src=src;await img.decode();return img}
(async()=>{
 const frame=createFrame(document.querySelector('canvas'),${index},s,await picture(s.logo),await picture('${atlas}'));
 let last=-100;
 function tick(now){if(now-last>=32){frame.paint(now%10000/10000);last=now}requestAnimationFrame(tick)}
 requestAnimationFrame(tick);
})();
</script>`;
    saveBlob(new Blob([common,content,'</html>'],{type:'text/html'}),key+'-'+kind+'.html');
    return 'In OBS add a Browser Source, enable Local file and use '+(scene?'1920 × 1080':width+' × '+height)+' px. Place it above your '+(scene?'scene.':'masked camera.');
}
