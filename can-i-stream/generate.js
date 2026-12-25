// Keep existing bookmarks working. Only maintain routes that already exist.
const fs = require('node:fs');
const path = require('node:path');
const db = require('./db.json');
const aliases = {'counter-strike-2':'cs2', 'grand-theft-auto-v':'gta-v'};
const folders = dir => fs.readdirSync(dir, {withFileTypes:true}).filter(item=>item.isDirectory()).map(item=>item.name);
for (const gameDir of folders(__dirname)) {
    const game = db.games.find(g=>g.id===(aliases[gameDir] || gameDir));
    if (!game) throw new Error('Unknown game '+gameDir);
    for (const gpuDir of folders(path.join(__dirname, gameDir))) {
        const gpu = db.gpus.find(g=>g.id===gpuDir);
        if (!gpu) throw new Error('Unknown GPU '+gpuDir);
        const file = path.join(__dirname, gameDir, gpuDir, 'index.html');
        const dest = '/can-i-stream/#'+game.id+'/'+gpu.id;
        const title = game.name+' on '+gpu.name;
        const page = [
            '<!doctype html><html lang="en"><head><meta charset="utf-8">',
            '<meta name="viewport" content="width=device-width,initial-scale=1">',
            '<meta name="robots" content="noindex">',
            '<link rel="canonical" href="https://obsmaskgenerator.com/can-i-stream/">',
            '<meta http-equiv="refresh" content="0;url='+dest+'">',
            '<title>'+title+' | OBS compatibility calculator</title></head>',
            '<body><a href="'+dest+'">Check OBS settings for '+title+'</a></body></html>'
        ].join('\n');
        fs.writeFileSync(file,page+'\n');
    }
}
