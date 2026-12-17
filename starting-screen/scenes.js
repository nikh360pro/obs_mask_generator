// Coordinates are in a 960 × 540 artboard. Phase is always in [0,1).
// Each drawing is self-contained so offline HTML needs only the selected art.
function artboard(ctx, phase, ink, base) {
    const {sin, cos, PI, floor, abs, min, max, sqrt, pow} = Math;
    const tau = 2 * PI, a = tau * phase;
    const wrap = n => n - floor(n);
    const noise = n => wrap(sin(n * 91.87 + 3.1) * 13241.56);
    const ease = n => { n = max(0, min(1, n)); return n*n*(3-2*n); };
    function box(x,y,w,h,color,r=0) {
        ctx.fillStyle=color;
        if (!r) return ctx.fillRect(x,y,w,h);
        ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill();
    }
    function oval(x,y,rx,ry,color,angle=0) {
        ctx.fillStyle=color; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,angle,0,tau); ctx.fill();
    }
    function line(x,y,X,Y,color,w=1) {
        ctx.strokeStyle=color; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(X,Y); ctx.stroke();
    }
    function path(d,fill,stroke,w=1) {
        const p=new Path2D(d);
        if(fill){ctx.fillStyle=fill;ctx.fill(p);}
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p);}
    }
    function stops(g,colors) {
        colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v)); return g;
    }
    const grad=(x,y,X,Y,...colors)=>stops(ctx.createLinearGradient(x,y,X,Y),colors);
    const light=(x,y,r,...colors)=>stops(ctx.createRadialGradient(x,y,0,x,y,r),colors);
    function group(x,y,angle,draw,sx=1,sy=sx) {
        ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(sx,sy);draw();ctx.restore();
    }
    function type(text,x,y,size,color,align='left',font='monospace') {
        ctx.font='bold '+size+'px '+font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y);
    }
    return {ctx,phase,a,tau,ink,base,sin,cos,PI,floor,abs,min,max,sqrt,pow,wrap,noise,ease,box,oval,line,path,grad,light,group,type};
}

function readingWindow({ctx,a,phase,ink,base,sin,cos,noise,wrap,box,oval,line,path,grad,light,group}) {
    const wood='#241c29', brass='#d07646', cream='#ffe4a7';
    box(0,0,960,540,grad(0,0,0,415,base,'#396477','#e08b70'));
    for(let i=0;i<33;i++){
        const x=i*32-20, y=238+noise(i)*132;
        box(x,y,38,190,'#233949');
        box(x+8,y-12,4,12,'#233949');
        for(let j=0;j<8;j++) if(noise(i*54+j)>.6)
            box(x+6+j%2*15,y+10+Math.floor(j/2)*22,7,11,'#ffbc76a0');
    }
    for(let i=0;i<84;i++){
        const x=960*noise(34+i),y=240+170*noise(130+i);
        oval(x,y,3+noise(i)*8,3+noise(i)*8,i%2?'#ffbd7128':'#9ae6ff25');
    }
    box(0,0,960,440,grad(0,0,720,30,base,base+'dc','#15233825'));
    for(let i=0;i<226;i++){
        const f=wrap(phase*(1+i%3)+noise(i+611)), x=noise(i)*992-25, y=f*510-50;
        const d=i%6===0?16:4;
        line(x-y*.055,y,x-y*.055+d*.06,y-d,'#b3ddf73a',.65);
    }
    for(let i=0;i<67;i++){
        const x=noise(i+121)*960,y=noise(i+233)*410,f=wrap(phase+noise(i+23));
        const h=96*f*f*f;
        ctx.globalAlpha=sin(f*Math.PI);
        line(x,y,x,y+h,'#bde4fb4a',1.3);
        oval(x,y+h,1.3+f,2+f,'#bde4fb94');
        if(h<80)oval(x,y+80,1.2,1.6,'#bde4fb77');
    }
    ctx.globalAlpha=1;
    for(const x of [14,487,879]){
        box(x,0,26,423,grad(x,0,x+26,0,'#0f1522',wood,'#533238'));
        box(x+23,0,1,420,'#ffa86870');
    }
    box(0,72,960,12,wood);box(0,84,960,2,'#bc715f77');
    box(0,411,960,129,grad(0,410,0,540,'#6d3b36',wood,'#161623'));
    box(0,415,960,43,grad(0,410,0,458,'#ae5e39','#39212a'));
    for(let i=0;i<53;i++)box(noise(i)*960,417+noise(i+171)*77,noise(i+876)*181,1,'#f5984d38');
    // Hanging vines and copper fairy lights
    for(let j=0;j<11;j++)group(j<6?j*26:968-(j-6)*18,-12,.038*sin(a+j),()=>{
        const h=44+noise(j)*146;
        line(0,0,0,h,'#253539',2);
        for(let y=12;y<h;y+=17) {
            const sign=y%2?1:-1;
            oval(sign*7,y,8,15,y%3?'#182e32':'#315044',-.68*sign);
            line(0,y-7,sign*9,y+6,'#c9ae6238');
        }
    });
    path('M55 0 Q303 130 560 -12',null,'#141823',2);
    for(let i=1;i<12;i++){
        const f=i/12,x=55+496*f+9*f*f,y=260*f-272*f*f;
        oval(x,y,18,18,light(x,y,18,'#ffbe7266','#ffbe7200'));
        oval(x,y,2.5,3,cream);
    }
    // Reading lamp
    path('M860 425 L860 196 Q860 115 781 115 L757 115 Q701 115 701 162',null,wood,13);
    path('M857 425 L857 195 Q857 119 778 119 L759 119 Q705 119 705 162',null,brass,2);
    oval(849,425,60,10,wood);
    box(682,145,39,35,brass,9);
    path('M605 224 Q625 157 699 157 Q772 157 795 224Z',grad(618,182,787,207,'#793f32','#ef9454','#813d30','#3b2228'));
    oval(700,224,95,14,'#ffc56f');
    oval(700,224,76,9,'#fff4c1');
    path('M609 224 L443 439 L925 439 L791 224Z',grad(0,226,0,435,'#ffbc5169','#ffae4208'));
    oval(700,232,216,216,light(700,232,216,'#ffdb8dbb','#ff981d42','#ff981d00'));
    // Clothbound books
    function book(x,y,w,h,c){
        box(x,y,w,h,wood,7);box(x+1,y+1,w-4,h-4,c,5);
        box(x+13,y+5,w-13,h-11,grad(x,y,x+w,y,'#794431','#ffc27a','#ab6443'),3);
        for(let i=0;i<4;i++)box(x+17,y+7+i*3,w-28,.7,'#9d513e');
        box(x+6,y+2,2,h-6,cream);
    }
    book(559,439,305,32,'#593549');book(589,412,289,29,'#aa5132');book(570,387,268,28,'#235357');
    // Sleeping tabby
    group(717,389,0,()=>{
        path('M-99 -7 Q-95 -79 -9 -83 Q91 -92 105 -24 Q108 2 68 1 L-71 1Z',grad(0,-86,0,3,'#ffcf77','#e77c42','#81332a'),'#54262a',3);
        for(let i=0;i<4;i++)oval(-17+i*23,-67+i*i,6,17-i,'#a74c30',-.35+i*.17);
        path('M81 -42 C136 -12 97 9 40 5 Q-2 3 9 -12 Q16 -20 53 -15 Q96 -10 81 -42Z','#bd562e','#662c25',3);
        oval(19,-6,14,9,'#ffe0ac');
    },1,1+.043*sin(a*2));
    group(637,357,-.13,()=>{
        path('M-50 5 L-48 -49 L-16 -31 Q3 -36 20 -29 L50 -48 L47 3 C45 55 -52 46 -50 5Z','#ed8e4a','#6a3029',3);
        path('M-42 -38 l18 12 -17 11Z M42 -38 l-17 14 15 10Z','#a04835');
        path('M-46 11 Q-20 2 0 15 Q26 2 46 12 C35 47 -36 48 -46 11','#ffe0ad');
        path('M-34 1 q9 10 18 0 M14 1 q9 10 18 0 M-5 18 q4 4 6 -2 q2 6 6 2',null,wood,2.4);
        oval(1,14,4,2,wood);
        for(let i=-1;i<2;i++) oval(i*11,-23,3,9,'#af4b31',i*.24);
        for(let i=0;i<3;i++)for(const k of [-1,1])line(k*27,13+i*4,k*60,10+i*7,'#ffe8bc');
    });
    oval(659,384,19,8,'#ffe1aa');
    // Glazed cup and drifting steam
    oval(484,456,77,9,wood);
    oval(476,452,62,6,brass);
    oval(431,412,26,24,'#e59e56');oval(431,412,18,16,wood);
    path('M434 380 L518 380 Q521 450 489 452 H465 Q436 451 434 380',grad(434,0,518,0,'#603339','#b45a38','#ffb457'));
    oval(476,380,42,7,cream);oval(476,381,38,4,wood);
    for(let i=0;i<3;i++)group(459+i*16,372,0,()=>{
        const d=sin(a*2+i)*14;
        path('M0 0 C-17 -22 '+(24+d)+' -38 3 -60 Q'+(-24+d)+' -82 7 -104',null,grad(0,0,0,-104,'#fff2c570','#fff2c500'),3.2);
    });
    for(let i=0;i<33;i++){
        const f=wrap(phase+noise(i+92));
        ctx.globalAlpha=sin(f*Math.PI)*.7;
        oval(579+noise(i+62)*225+6*cos(a+i),312-79*f,1,1,cream);
    }
    ctx.globalAlpha=1;
    box(0,0,960,540,light(622,250,665,'#140e1900','#140e1900','#100b214d'));
}

function midnightRadio({ctx,phase,a,base,ink,sin,cos,floor,noise,box,oval,line,grad,group,type,wrap,ease}) {
    const black='#161127', dark='#382245', violet='#8960ac', pink='#ee83ac', white='#fff2ce', blue='#62deda';
    box(0,0,960,540,grad(0,0,0,540,base,'#3e265e','#824470'));
    group(0,0,0,()=>{
        const p=(x,y,w,h,c)=>box(Math.round(x),Math.round(y),w,h,c);
        function panel(x,y,w,h,c,b){
            p(x+1,y,w-2,h,black);p(x,y+1,w,h-2,black);
            p(x+1,y+1,w-2,h-2,b);p(x+2,y+2,w-4,h-4,c);
        }
        for(let i=0;i<77;i++){
            const x=floor(noise(i)*320),y=floor(noise(i+136)*124);
            if(x>43 && x<277 && y>12 && y<64)continue;
            p(x,y,1,1,white);
            if(sin(a*2+i*21)>.78){p(x-1,y,3,1,pink);p(x,y-1,1,3,pink);}
        }
        for(let i=0;i<33;i++){
            const h=floor(14+noise(i)*39),x=i*10;
            p(x,146-h,11,h,dark);
            for(let j=0;j<h/5-1;j++)for(let k=0;k<2;k++)p(x+2+k*4,149-h+j*5,2,2,noise(i*74+j+k)>.7?pink:violet);
        }
        p(0,143,320,37,dark);p(0,144,320,2,pink);
        for(let i=0;i<10;i++)p(0,146+i*3,320,1,'#583154');
        for(let j=0;j<4;j++)for(let i=0;i<7;i++){
            p(32+40*i+j*4,152+j*6,21-j*4,1,'#b5557a');
        }
        p(30,150,19,2,black);p(30,150,2,10,black);p(14,158,18,2,black);
        p(12,158,3,6,black);p(0,163,14,2,black);p(41,148,6,5,blue);
        p(266,145,4,6,black);p(270,149,18,2,black);
        p(45,151,230,6,black);
        panel(46,68,228,85,violet,pink);p(49,71,222,3,white);p(49,146,222,5,dark);
        panel(53,76,214,13,dark,black);
        for(let i=0;i<62;i++)p(57+i*3,80,1,i%5?3:6,i%5?pink:white);
        p(127+floor(23*sin(a)),78,2,9,ink);
        type('FM 98',262,82,6,blue,'right');
        for(const x of [78,242]){
            panel(x-24,92,48,51,dark,black);
            for(let j=-19;j<=19;j++) {
                const d=floor(Math.sqrt(400-j*j));
                p(x-d,117+j,d*2,1,black);
                if(j%2===0)p(x-d+1,117+j,2*d-2,1,violet);
                const q=floor(8+sin(16*a)*1.2);
                if(Math.abs(j)<=q){
                    const b=floor(Math.sqrt(q*q-j*j));
                    p(x-b,117+j,b*2,1,j<-4?blue:dark);
                }
            }
            p(x-3,115,6,5,black);
        }
        panel(105,92,110,51,dark,black);
        const lift=Math.round(4*ease((cos(a)-.86)*8));
        group(0,-lift,0,()=>{
            panel(110,95,100,36,ink,white);p(115,99,90,25,pink);p(115,103,90,5,white);
            p(122,103,76,18,dark);p(140,107,40,10,black);
            for(let i=0;i<15;i++){
                const h=floor(2+6*(.5+.5*sin(i*13+a*10))*sin(Math.PI*i/15));
                p(145+i*2,116-h,1,h,i%3?blue:ink);
            }
            for(const x of [132,188]) {
                for(let j=-8;j<=8;j++){
                    const r=floor(Math.sqrt(72-j*j));
                    p(x-r,112+j,r*2,1,black);
                }
                for(let i=0;i<6;i++){
                    const t=a*3+i*Math.PI/3;
                    p(x+5*cos(t)-1,111+5*sin(t),2,2,white);
                }
                p(x-2,110,4,4,ink);
            }
            for(let i=0;i<2;i++)for(let j=0;j<2;j++)p(113+i*91,98+j*27,2,2,dark);
            for(let i=0;i<4;i++)p(114,118+i*2,7,1,violet);
            type('A',202,112,6,black,'center');
        });
        for(let i=0;i<7;i++){
            const y=132+(i===2&&lift>0?2:0);
            panel(112+i*14,y,13,9,i===2?pink:violet,white);
            p(117+i*14,y+3,3,2,black);
        }
        for(const x of [24,282])for(let i=0;i<6;i++){
            const h=2+floor(8*(1+sin(a*6+i+x)));
            for(let j=0;j<h;j+=3)p(x+i*3,140-j,2,2,j>11?ink:blue);
        }
        type('00'+(cos(8*a)>0?':':' ')+'0'+floor(phase*8),160,148,6,white,'center');
    },3);
}

function glassEclipse({ctx,base,ink,box,light,oval},video) {
    box(0,0,960,540,base);
    oval(683,262,420,420,light(683,262,420,ink+'25',ink+'00'));
    ctx.globalCompositeOperation='screen';
    ctx.drawImage(video,420,0,540,540);
    ctx.globalCompositeOperation='source-over';
}

const scenes = [
    // x, y, safe width, type size, alignment, two-line title
    {id:'window',name:'Rainy Reading Window',pack:'rainy-cottage',font:'Fraunces',ink:'#ffce8f',base:'#112338',layout:[65,219,390,71,'left',true],sub:'Settle in for a while',draw:readingWindow},
    {id:'radio',name:'Midnight Radio',pack:'pocket-stereo',font:'Silkscreen',ink:'#ffc768',base:'#170e34',layout:[480,80,820,66],sub:'Tuning in',draw:midnightRadio},
    {id:'eclipse',name:'Glass Eclipse',pack:'prism-glass',font:'Space Grotesk',ink:'#c2b5ff',base:'#090916',layout:[65,240,385,74,'left',true],sub:'The broadcast begins shortly',draw:glassEclipse,video:'eclipse.webm'}
];

// The original eight IDs and typography, with individual animated backdrops.
scenes.push(
    {id:'cyberpunk',name:'Cyberpunk Neon',pack:'neon-arcade',font:'Orbitron',ink:'#00ffff',base:'#0a0a2e',layout:[480,232,732,70],effect:'glow',
    draw:function({ctx,phase,box,grad,light,base,ink,noise,wrap,line,path,oval}){
        box(0,0,960,540,grad(0,0,0,540,base,'#140e38','#080922'));
        oval(480,310,368,212,light(480,310,217,'#872c9744','#28193800'));
        for(const sign of [-1,1]){
            for(let i=0;i<18;i++){
                const f=wrap(phase+i/18),k=.05+f*f;
                const x=480+sign*k*600,y=308+k*240;
                line(480+sign*24,310,x,y,'#ff5dcd46');
                line(480,y,x,y,ink+'60',k);
            }
            for(let i=0;i<7;i++){
                const k=wrap(i/7+phase);
                const x=480+sign*(326+260*k*k);
                ctx.globalAlpha=Math.sin(k*Math.PI);
                const d='M'+x+' 388 v-303 l'+(-sign*120)+' -106';
                path(d,null,ink,5);path(d,null,'#ffffff',1.5);
                box(x-4,366,8,16,'#ff64dc');
                for(let j=0;j<5;j++)box(x+sign*9,93+8*j,6,4,'#ff54ce');
            }
            ctx.globalAlpha=1;
        }
        box(0,400,960,140,grad(0,400,0,540,'#09081b00','#09081b'));
        for(let i=0;i<48;i++)box(noise(i)*960,wrap(phase+noise(i+43))*540,1,7,ink+'55');
    }},
    {id:'lofi',name:'Cozy Lofi',pack:'rainy-cottage',font:'Poppins',ink:'#eba366',base:'#281b22',sub:'grab a coffee & relax',layout:[58,245,377,72,'left',true],
    draw:function({a,ink,base,box,oval,grad,group,line,cos,sin,path,type}){
        box(0,0,960,540,grad(0,0,960,460,base,'#603439','#df8954'));
        for(let i=0;i<16;i++)line(353+i*51,0,40+i*51,540,'#28131630',18);
        group(723,260,-.13,()=>{
            box(-225,-209,450,450,'#411e29',28);box(-225,-223,450,450,'#e7a06b',25);
            box(-214,-213,428,423,'#9a4940',22);
            box(-201,-196,400,390,'#482930',17);
            oval(-18,-6,174,174,'#191521');
            for(let i=0;i<44;i++){
                const r=78+i*2;
                oval(-18,-6,r,r,'#282032');oval(-18,-6,r-.7,r-.7,'#161523');
            }
            group(-18,-6,a*3,()=>{
                for(let i=0;i<2;i++) group(0,0,i*Math.PI,()=>{
                    path('M0 0 L-28 -163 Q10 -171 39 -160Z','#ad8cab2b');
                });
                oval(0,0,64,64,ink);
                path('M-54 25 Q-4 -66 57 16 Q10 64 -54 25','#ce5540');
                type('SIDE A',0,-34,10,base,'center');oval(0,0,7,7,'#f8ddb2');
            });
            oval(165,-154,26,26,'#ebb775');
            group(165,-154,.34+.075*sin(a),()=>{
                path('M0 0 L0 201 L-35 236',null,'#261c25',14);
                path('M0 0 L0 201 L-35 236',null,'#edd4a2',7);
                box(-46,224,25,30,'#ea764a',5);
            });
            for(let i=0;i<3;i++)oval(112+32*i,168,9,9,i?'#d39567':'#fff49a');
        });
        box(0,0,523,540,grad(0,0,523,0,base,base+'aa',base+'00'));
    }},
    {id:'retro',name:'Retro Arcade',pack:'neon-arcade',font:'Press Start 2P',base:'#050816',ink:'#57ff81',layout:[480,232,786,55],sub:'Insert coin to continue',effect:'glitch',
    draw:function({a,phase,ink,box,group,noise,wrap,sin,floor,type}){
        const ship=['00100','01110','01110','11111','10101'];
        const bug=['10001','01110','10101','11111','01010'];
        function sprite(rows,x,y,c,k){
            rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')box(x+i*k,y+j*k,k,k,c);}));
        }
        for(let i=0;i<105;i++)box(floor(noise(i)*960),floor(wrap(noise(i+12)+phase)*540),2,2,'#e9fdff88');
        for(let i=0;i<11;i++){
            const y=64+4*floor(4*sin(i+a));
            if(i===5&&phase>.48&&phase<.82){
                for(let j=0;j<9;j++)box(470+(noise(j)-.5)*(phase-.48)*230,y+noise(j+27)*70,6,6,ink);
            }else sprite(bug,76+i*76+floor(31*sin(a)),y,i%2?'#fe8bc0':ink,7);
        }
        const dx=floor(258*sin(2*a));
        sprite(ship,458+dx,411,'#61caff',9);
        box(476+dx,456,9,12+4*floor(2*sin(a*13)),'#ffb749');
        for(let i=0;i<3;i++){
            const f=wrap(phase*2+i/3);
            const y=405-f*320;
            if(y>330||y<165)box(477+floor(258*sin(2*a-f*6.283)),y,5,16,ink);
        }
        for(let j=0;j<540;j+=4)box(0,j,960,1,'#09092352');
    }},
    {id:'minimal',name:'Clean Minimal',pack:'obsidian-wave',font:'Inter',ink:'#dedee1',base:'#111111',layout:[62,264,600,67,'left'],
    draw:function({a,ink,base,ctx,box,oval,line,PI,sin,cos,group}){
        for(let i=0;i<4;i++){
            const r=208-i*42;
            ctx.beginPath();ctx.arc(831,270,r,-PI,PI);ctx.strokeStyle=ink+'40';ctx.stroke();
            const f=a*(i+1);
            oval(831+r*cos(f),270+r*sin(f),5,5,ink);
        }
        oval(831,270,40+9*sin(a),40+9*sin(a),ink);
        line(64,66,64,142,ink,2);line(64,66,140,66,ink,2);
        for(let i=0;i<12;i++)box(64+14*i,461,8,4,cos(i*.52+a)>.64?ink:ink+'33');
    }},
    {id:'valorant',name:'Valorant Tryhard',pack:'obsidian-wave',font:'Russo One',base:'#0f1923',ink:'#ff4555',sub:'Ranked grind begins shortly',layout:[74,235,450,86,'left',true],
    draw:function({a,base,ink,box,line,group,sin,path,noise,phase,wrap}){
        for(let i=0;i<18;i++)line(560+i*36,0,266+i*36,540,'#83b5b52e');
        for(let i=0;i<3;i++)group(570+126*i,0,0,()=>{
            const d=sin(a+i*1.7)*64;
            path('M0 590 L214 '+(84+d)+' L320 '+(84+d)+' L106 590Z',i===1?'#eae6db':ink);
            for(let j=0;j<10;j++)box(235-j*3,90+d+j*8,36,2,base);
        });
        for(let i=0;i<32;i++){
            const f=wrap(phase*2+noise(i+27));
            box(511+noise(i)*614-f*159,540*f,4,14,ink);
        }
        box(48,44,8,450,ink);
        for(let i=0;i<6;i++)box(80+23*i,52,13,6,ink);
        for(let i=0;i<39;i++)box(79+i*6,451,1+i%3,28,ink+'88');
    }},
    {id:'ocean',name:'Ocean Wave',pack:'prism-glass',font:'Righteous',base:'#0a1937',ink:'#64ffda',layout:[480,198,764,77],effect:'wave',
    draw:function({a,ctx,ink,base,sin,cos,box,grad,oval,phase,noise,wrap}){
        box(0,0,960,540,grad(0,0,0,540,base,'#155782','#188889'));
        for(let j=0;j<8;j++){
            ctx.beginPath();ctx.moveTo(0,540);
            for(let x=0;x<=964;x+=4){
                const y=327+j*24+sin(.009*x+a+j)*24+cos(x*.024-2*a+j)*10;
                ctx.lineTo(x,y);
            }
            ctx.lineTo(964,540);ctx.fillStyle=grad(0,303+j*23,0,540,ink+'66',base);ctx.fill();
            ctx.lineWidth=2;ctx.strokeStyle=ink+'84';ctx.stroke();
        }
        for(let i=0;i<37;i++){
            const f=wrap(phase+noise(i+200)),r=noise(i)*6+1;
            oval(noise(i+8)*970+sin(a+i)*18,545-f*576,r,r,ink+'36');
        }
    }},
    {id:'pastel',name:'Pastel Cute',pack:'peach-desktop',font:'Poppins',base:'#392b60',ink:'#ffadcd',layout:[480,158,770,68],sub:'Hi cuties! Be right there~',
    draw:function({a,ink,base,box,grad,oval,sin,cos,group,noise,path,phase,wrap}){
        box(0,0,960,540,grad(0,0,0,520,base,'#725491','#ffb2c5'));
        function cloud(y,c,n){
            for(let i=-1;i<14;i++)oval(i*82+30*sin(a+n),y+noise(i+n)*60,91,95,c);
            box(0,y+42,960,140,c);
        }
        for(let i=0;i<24;i++)group(noise(i)*960,wrap(phase+noise(i+34))*500,a+i,()=>{
            path('M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z','#ffe3a9');
        });
        cloud(419,ink,0);
        group(486,429+25*cos(a*2),.08*sin(a),()=>{
            for(const i of [-1,1]){
                oval(i*40,-67,22,67,'#fff7eb',i*.28);
                oval(i*43,-70,11,48,ink,i*.28);
            }
            oval(0,0,87,68,'#fff7eb');
            for(const i of [-1,1]){
                oval(i*35,-4,5,cos(a*3)>.97?1:8,base);
                oval(i*50,11,12,6,ink);
            }
            path('M-9 6 q4 6 9 0 q4 6 9 0',null,base,3);
        });
        cloud(538,'#ffe5eb',31);
    }},
    {id:'elite',name:'Dark Elite',pack:'liquid-chrome',font:'Bebas Neue',base:'#0b0c10',ink:'#d4af37',layout:[480,242,756,81],sub:'Premium content loading',
    draw:function({a,base,ink,box,oval,light,grad,sin,cos,group,line,path,PI}){
        box(0,0,960,540,light(480,277,536,'#39302a',base));
        for(const x of [0,960])for(const y of [0,540])group(x,y,0,()=>{
            for(let i=0;i<18;i++)group(0,0,i*PI/34+.018*sin(a+i*.24),()=>{
                const h=174+37*cos(a+i*.66);
                path('M0 0 L'+h+' -3 L'+(h+20)+' 0 L'+h+' 3Z',grad(0,0,h,0,'#443324',ink,'#fff2bd'));
            });
        },x?-1:1,y?-1:1);
        for(const y of [93,445])group(480,y,0,()=>{
            for(const i of [-1,1]){
                line(i*25,0,i*(133+22*sin(a)),0,ink);
                line(i*34,5,i*97,5,ink);
            }
            group(0,0,PI/4+a,()=>box(-9,-9,18,18,ink));
        });
    }}
);

// Illustrated scenes
scenes.push(
    {id:'greenhouse',name:'Garden Conservatory',pack:'bloom-room',font:'Fraunces',base:'#103530',ink:'#fada89',layout:[480,218,650,72],sub:'Come in, take a seat',
    draw:function({a,base,ink,box,grad,light,oval,noise,group,sin,cos,path,line,PI}){
        box(0,0,960,540,light(480,220,530,base,'#23524b','#94ab75'));
        for(const k of [-1,1])group(480,0,0,()=>{
            path('M433 540 V231 Q433 54 0 -34 L550 -77 V540Z','#e0cb7966','#18392c',9);
            path('M390 540 V244 Q390 46 0 0',null,'#173d32',3);
            for(let i=0;i<4;i++)line(40+i*115,0,160+i*115,121,'#1d4939',5);
            line(0,96,480,96,'#2b4739',8);
            for(let j=0;j<15;j++){
                const x=480-j*33,h=80+noise(j+12)*108+Math.max(0,6-j)*51;
                group(x,550,.04*sin(a+j)-.12,()=>{
                    path('M0 0 Q-22 '+(-h*.52)+' 0 '+(-h),null,'#6a9c63',3);
                    for(let i=0;i<h/25;i++){
                        const side=i%2?1:-1;
                        group(-9,-i*23,side*(.77+sin(a+i+j)*.12),()=>{
                            path('M0 0 Q-32 -31 0 -65 Q32 -31 0 0',i%3?'#245745':'#68924d');
                            line(0,0,0,-57,'#b6bc694d');
                        });
                    }
                    group(0,-h,0,()=>{
                        const s=.62+.25*sin(a+j*.75);
                        for(let i=0;i<8;i++)group(0,0,i*PI/4,()=>oval(0,-16*s,10*s,19*s,j%3?'#fee3ac':'#ff956d'));
                        oval(0,0,9,9,'#bc5426');oval(-1,-2,5,5,ink);
                    });
                });
            }
        },k,1);
        for(let i=0;i<39;i++){
            const x=noise(i)*960+17*sin(a+i),y=10+noise(i+20)*510+12*cos(a+i);
            oval(x,y,1.6,1.6,'#ffdb9c96');
        }
    }},
    {id:'paper',name:'Paper Current',pack:'moonlit-library',font:'Fraunces',ink:'#fad4a1',base:'#183351',layout:[310,167,527,56],sub:'Drifting into the evening',
    draw:function({a,base,ink,box,grad,oval,noise,group,sin,cos,path,line,phase,wrap,PI}){
        box(0,0,960,540,grad(0,0,0,310,base,'#505781','#dd7a75'));
        oval(744,189,96,96,ink);
        for(let i=0;i<3;i++)group(0,248+28*i,0,()=>{
            for(let x=-20;x<1000;x+=24){
                const h=30+34*cos(x*.012+i*2.5)+15*sin(x*.047+i);
                oval(x,67-h,77,86,['#8d6071','#564360','#292e54'][i]);
            }
        });
        box(0,314,960,226,grad(0,314,0,540,'#8e5b77','#304569',base));
        for(let i=0;i<175;i++){
            const y=317+noise(i)*221;
            const x=i%3?735+sin(i*13)*(y-280)*.71:960*noise(i+28);
            line(x+sin(a+i)*18,y,x+20+noise(i+76)*62,y,i%3?'#ffbd9182':'#8597c773',1.6);
        }
        for(let j=0;j<2;j++){
            const x=1150*wrap(phase+.19+j*.53)-95;
            group(x,389+66*j+6*sin(a*4+j),.061*cos(a*4+j),()=>{
                oval(0,27,106,6,'#171b464f');
                path('M-95 -27 L-62 25 H52 L94 -27 L-12 3Z','#ffa374');
                path('M-56 -11 L1 -68 L51 -11 L0 3Z','#fff4cd');
                path('M1 -68 L-8 1 L51 -11Z','#ec9778');
                path('M-62 25 L94 -27 L52 25Z','#ffdf9d');
                path('M-62 25 L-95 -27 L-9 6Z','#ffbe7c');
            },.7+j*.3);
        }
        for(let i=0;i<6;i++)group(620+i*34,78+16*sin(a+i)+i*8,.1,()=>{
            const d=6*sin(a*5+i);
            path('M-10 '+d+' Q-3 -4 0 1 Q4 -4 10 '+d,null,base,2);
        });
    }},
    {id:'rail',name:'Snowbound Express',pack:'rainy-cottage',font:'DM Sans',ink:'#fec683',base:'#16273f',layout:[480,204,693,69],sub:'Next stop, the stream',
    draw:function({ctx,a,phase,wrap,noise,base,ink,box,grad,path,oval,line,sin,group}){
        box(0,0,960,540,'#312334');
        box(36,19,888,457,'#aa6045',100);
        box(44,27,872,441,'#442d38',94);
        ctx.save();ctx.beginPath();ctx.roundRect(56,42,848,411,88);ctx.clip();
        box(50,40,860,420,grad(0,27,0,450,base,'#46628a','#f8ccd3'));
        oval(762,120,41,41,'#fff3d9');
        for(let j=0;j<3;j++){
            for(let i=-2;i<10;i++){
                const x=i*158-(phase*(j+1)%1)*158,y=277+j*42;
                group(x,y,0,()=>{
                    path('M-180 128 L0 0 L180 128Z',['#8b98b5','#566985','#243c5a'][j]);
                    path('M-71 51 L0 0 L57 41 L11 26 L19 44 L-16 29Z','#d7e8ff');
                });
            }
        }
        for(let j=0;j<2;j++)for(let i=0;i<23;i++){
            const x=1050*wrap(i/23-phase*(1+j))-38,y=432+j*44;
            group(x,y,0,()=>{
                path('M-43 0 L-18 -44 H-31 L-11 -74 H-20 L0 -121 L20 -74 H11 L31 -44 H18 L43 0Z',j?'#17273b':'#334761');
            },.46+noise(i)*.81);
        }
        for(let i=0;i<162;i++)oval(wrap(noise(i)-phase*3)*966,wrap(noise(i+91)+phase)*470,2.8,1.3,'#ffffffa3',-.25);
        for(let i=0;i<2;i++)box(wrap(phase*4+i*.5)*1150-60,0,7,540,base+'70');
        box(56,42,848,410,grad(0,42,0,400,base+'25',base+'ac',base+'00'));
        ctx.restore();
        box(0,465,960,75,grad(0,465,0,540,'#c37e58','#4a2d33'));
        for(let i=0;i<3;i++)box(0,471+i*20,960,2,'#4425309f');
        group(747,410,.012*sin(a*8),()=>{
            box(-34,-49,68,120,'#8a3033',11);box(-37,-86,74,45,'#d8b59b',7);
            for(let i=0;i<6;i++)line(-28+11*i,-80,-28+11*i,-46,'#886661',3);
            oval(0,0,17,17,ink);path('M-11 4 L0 -10 L10 4Z',base);
        });
        for(const x of [15,854])box(x,351,92,232,'#8e4144',33);
    }},
    {id:'herbs',name:'Hanging Garden',pack:'bloom-room',font:'Space Grotesk',ink:'#eece82',base:'#17332f',layout:[62,264,423,74,'left',true],sub:'Take a moment to breathe',
    draw:function({a,ink,base,box,grad,oval,group,sin,cos,path,line,noise,PI}){
        box(0,0,960,540,grad(248,0,960,0,base,'#96b898'));
        for(let i=0;i<7;i++)line(540+i*119,0,218+i*119,540,'#fceab936',46);
        for(let j=0;j<3;j++)group(568+j*151,-12,.047*sin(a+j),()=>{
            const y=[233,364,189][j];
            for(const i of [-1,0,1])line(0,0,i*66,y,'#d4bb8d',2);
            for(let i=0;i<12;i++)group(0,y,2.6*noise(i)-1.3+.09*sin(a+i),()=>{
                const h=53+noise(i+21)*79;
                path('M0 0 Q-45 -56 0 '+(-h)+' Q46 -46 0 0',i%3?'#174a3e':'#509054');
                line(0,0,0,-h+6,'#93ae66',1.4);
            });

            group(0,y,0,()=>{
                path('M-66 0 L-47 85 Q0 103 47 85 L66 0Z',grad(-66,0,66,0,'#934437','#e68955','#ffc278'));
                box(-72,-6,144,19,'#ea9459',5);
                for(let k=0;k<7;k++)oval(-43+k*14,45,4,7,ink);
            });
            for(let i=0;i<2;i++)group(i?40:-39,y,-.05,()=>{
                const h=91+70*noise(j+i);
                line(0,0,0,h,'#295736',2);
                for(let k=0;k<h;k+=14)oval(k%4?8:-8,k,8,16,k%3?'#347858':'#94b663',k%4?-.67:.67);
            });
        });
    }},
    {id:'tea',name:'Tea Ceremony',pack:'rainy-cottage',font:'Fraunces',ink:'#ffc17b',base:'#402135',layout:[62,226,380,74,'left',true],sub:'Brewing something good',
    draw:function({a,ink,base,sin,cos,box,oval,group,grad,path,line,ease,noise}){
        box(0,0,960,540,grad(0,0,960,420,base,'#894357'));
        oval(714,265,219,219,grad(0,50,0,480,ink,'#df765a'));
        for(let i=0;i<40;i++)box(0,456+i*3,960,2,i%2?base:'#512538');
        const tilt=ease((.6-cos(a))*.8);
        oval(617,451,128,13,'#32192c');
        group(639,198,-.5*tilt,()=>{
            oval(219,-34,66,68,base);oval(219,-34,51,53,'#ef9264');
            path('M0 0 Q38 -18 76 12 C100 -141 270 -111 244 8 Q234 77 182 80 H108 Q66 75 50 27 L0 9Z',grad(0,-95,0,80,'#33505a','#123840','#0f2433'));
            path('M85 -57 Q143 -141 217 -67Z','#24464d');
            oval(146,-100,13,9,base);line(85,-58,217,-68,ink,4);
            for(let i=0;i<3;i++)oval(143+i*14,22,5,21,ink,i-.7);
        },.83);
        if(tilt>.35){
            const h=ease((tilt-.35)*1.6);
            path('M642 201 Q608 215 613 '+(201+150*h),null,'#a24927',6*h);
        }
        for(let i=0;i<2;i++){
            const x=584+i*45;
            path('M'+x+' 351 q'+(24*sin(a+i))+' -25 0 -43 t0 -47',null,'#ffe5b8a6',3);
        }
        path('M536 349 Q552 469 617 439 Q687 467 697 349Z',grad(536,349,699,349,'#672e39','#b8533a','#ffd195'));
        oval(617,349,81,11,'#fff1c5');oval(617,350,74,7,'#8c3c22');
        box(575,435,82,13,'#ec8d54',4);oval(617,446,111,6,'#f3ab63');
    }},
    {id:'fireflies',name:'Firefly Hollow',pack:'bloom-room',font:'Fraunces',ink:'#f6fa99',base:'#111c32',layout:[480,210,612,68],sub:'Stay a little longer',
    draw:function({a,base,ink,sin,cos,box,oval,group,light,grad,noise,path,line}){
        box(0,0,960,540,grad(0,0,0,480,base,'#195662','#e3aa6b'));
        for(let j=0;j<3;j++)for(let i=0;i<22;i++){
            const x=noise(i+j*31)*960;
            const y=410+64*j-126*Math.abs(x/480-1);
            oval(x,y,98,109*noise(i)+30,['#22505a','#163c46','#10272e'][j]);
        }
        for(const k of [-1,1])group(480,0,0,()=>{
            path('M480 0 H129 Q411 29 397 201 L361 540 H480Z','#091924');
            for(let i=0;i<17;i++)oval(108+i*22,-15,69,noise(i)*111,'#091924');
        },k,1);
        for(let i=0;i<116;i++)group(noise(i)*960,540,.09*sin(a+i)+noise(i+83)-.5,()=>{
            const h=28+noise(i)*160;
            path('M0 0 Q-5 -67 8 '+(-h)+' Q17 -50 0 0',i%2?base:'#0a242d');
            if(i%9===0)oval(8,-h,6,26,'#122529');
        });
        for(let i=0;i<60;i++){
            const x=960*noise(i+3)+37*sin(a+i),y=354+noise(i+17)*151+48*cos(a*2+i);
            const l=1+sin(a*(i%3+1)+i*24);
            if(y<301)continue;
            oval(x,y,14,14,light(x,y,14,ink+'87',ink+'00'));
            oval(x,y,l+1,l+1,ink);
        }
    }},
    {id:'dome',name:'Observatory',pack:'moonlit-library',font:'Space Grotesk',base:'#111730',ink:'#bfb7ff',layout:[62,232,403,73,'left',true],sub:'Eyes on the sky',
    draw:function({a,phase,ink,base,ease,noise,cos,sin,box,oval,light,grad,path,line,group,PI,wrap}){
        box(0,0,960,540,grad(0,0,0,500,base,'#303370','#c7779a'));
        for(let j=0;j<154;j++){
            const x=noise(j)*960,y=noise(j+157)*370;
            if(x>470||y<98)oval(x,y,1+.6*sin(a+j),1+.6*sin(a+j),'#fff5cc');
        }
        const f=wrap(phase+.28);
        line(960-1260*f,376*f,1050-1260*f,376*f-27,'#efe5ff92',2);
        oval(689,345,153,142,'#252752');
        group(693,325,.55+.43*sin(a),()=>{
            box(-28,-240,56,274,'#cfc9fa',9);box(-35,-240,70,23,base);
            box(-36,-212,72,12,'#806ec0');box(-39,-41,78,93,base,12);
        });
        const shift=68*ease(.5-.5*cos(a));
        for(const k of [-1,1])group(691+k*shift,336,0,()=>{
            path('M9 0 V-163 Q154 -152 157 0Z',grad(0,-117,122,-12,'#dec6ec','#846aab','#44386e'));
            path('M21 0 V-154 Q116 -148 119 0',null,'#312959',4);
        },k,1);
        box(501,329,377,175,'#3d3266',6);box(480,330,420,23,base,9);
        for(let j=0;j<6;j++)box(530+j*58,383,24,54,'#ffcf88',11);
        path('M0 430 Q253 344 525 467 Q806 498 960 394 V540 H0Z',base);
        for(let j=0;j<47;j++)group(noise(j)*960,534,0,()=>{
            path('M0 -108 L-32 17 H32Z','#090e25');
        },.21+noise(j+519));
    }}
);

// Retro hardware and arcades
scenes.push(
    {id:'receipt',name:'Night Shift',pack:'peach-desktop',font:'Silkscreen',ink:'#ffbb90',base:'#2e2137',layout:[48,239,446,74,'left',true],sub:'Your order is in the queue',
    draw:function({ctx,phase,ink,base,box,line,grad,group,noise,ease,sin,a,type,floor,path}){
        box(0,0,960,540,grad(0,0,960,520,base,'#65445f'));
        for(let i=0;i<21;i++)for(let j=0;j<12;j++)box(20+47*i,20+j*47,2,2,'#e1b5d956');
        group(723,134,.09,()=>{
            box(-171,-73,346,205,base,23);box(-176,-88,346,206,'#c9787a',23);
            box(-176,-88,346,179,ink,23);box(-166,-78,325,113,'#ffdbc2',17);
            box(-139,6,273,33,base,9);
            for(let i=0;i<6;i++)box(-138+i*8,-43,4,24,'#a76963');
            box(47,-48,80,29,base,4);
            type('01   /  01',87,-33,11,'#9cffbd','center');
            box(135,-42,10,14,sin(a*8)>0?'#79bf88':'#aa6854',4);
            const length=46+floor(21*ease(phase/.79))*11-231*ease((phase-.86)/.14);
            ctx.save();ctx.beginPath();ctx.rect(-120,18,240,311);ctx.clip();
            group(0,length,0,()=>{
                box(-111,-310,222,310,'#ffefda');
                for(let i=0;i<22;i++)path('M'+(-111+10*i)+' 0 l5 6 5 -6Z','#ffefda');
                type('NIGHT MARKET',0,-236,22,base,'center');
                for(let j=0;j<6;j++){
                    box(-90,-200+j*18,48+noise(j)*58,5,base);box(57,-201+j*18,30,6,base);
                }
                for(let j=0;j<16;j++)box(-94+j*12,-79,6,2,base);
                for(let j=0;j<48;j++)box(-93+j*4,-61,1+floor(3*noise(j)),32,base);
            });ctx.restore();
        });
    }},
    {id:'keys',name:'Keycap Club',pack:'peach-desktop',font:'DM Sans',ink:'#ffb88b',base:'#243242',layout:[480,100,734,73],sub:'Getting the crew together',
    draw:function({a,phase,ink,base,box,grad,group,sin,cos,noise,type,PI,max,floor}){
        box(0,0,960,540,grad(0,0,0,540,base,'#526a81'));
        group(41,246,-.043,()=>{
            box(-14,17,900,321,'#161d33',21);
            box(-18,4,904,316,'#909ba6',21);
            box(-18,0,904,301,'#ffdbc0',21);
            box(-7,10,882,280,base,14);
            const labels=['1234567890-=','QWERTYUIOP[]','ASDFGHJKL','ZXCVBNM'];
            for(let j=0;j<4;j++)for(let i=0;i<labels[j].length;i++){
                const letter=labels[j][i], active='STREAMON'.indexOf(letter);
                const hit=active<0?0:Math.pow(max(0,cos(a*2-active*PI/4)),32);
                const x=1+72*i+j*j*8,y=19+j*68;
                const c=active>=0?ink:j===0?'#8ba8c0':'#ffebd8';
                box(x,y,66,65,active>=0?'#9f5b4b':'#62647a',9);
                box(x,y+hit*11,66,51,hit>.7?'#fe8067':c,8);
                box(x+4,y+3+hit*11,58,4,'#ffffff55',3);
                type(letter,x+33,y+26+hit*11,23,base,'center');
            }
            for(let j=0;j<2;j++){
                box(686,156+j*69,173,62,'#875063',8);
                box(686,156+j*69,173,50,j?ink:'#de7781',8);
                type(j?'SHIFT':'ENTER',768,181+j*69,21,base,'center');
            }
        });
    }},
    {id:'drive',name:'Floppy Boot',pack:'peach-desktop',font:'Silkscreen',base:'#282745',ink:'#9ae1ce',layout:[50,244,437,75,'left',true],sub:'Loading the good stuff',
    draw:function({a,phase,ink,base,grad,box,group,cos,ease,floor,type,line,oval}){
        box(0,0,960,540,grad(0,0,960,540,base,'#4c5083'));
        for(let j=0;j<14;j++)line(530,0,530+j*72,540,'#b3aaf226');
        const y=116*ease((1-cos(a))*.69);
        group(707,80+y,0,()=>{
            box(-115,0,230,230,'#0e1326',7);box(-110,5,220,219,'#ba7dca',6);
            box(-85,5,142,70,'#fdc69f',4);box(8,11,28,58,base);
            box(-90,85,180,124,'#fff3d5',7);box(-90,85,180,19,ink);
            for(let i=0;i<4;i++)box(-82,129+i*20,162,1,'#25376178');
            type('DISK  01',0,122,19,base,'center');
            box(-103,199,10,13,base);box(94,199,10,13,base);
        });
        box(502,327,411,158,'#141830',19);box(502,310,411,153,'#afa2bb',16);
        box(509,311,398,132,'#ffdec6',15);box(540,335,333,22,base,6);
        box(543,338,326,8,'#070718',4);
        box(782,386,85,32,base,4);box(784,384+y/21,81,20,'#be98a1',4);
        oval(548,400,7,7,y>93&&floor(phase*32)%2?ink:base);
        for(let i=0;i<10;i++)box(573+18*i,393,12,14,i<y/12?'#408c81':'#c79b9c');
    }},
    {id:'cartridge',name:'Pocket Quest',pack:'neon-arcade',font:'Silkscreen',base:'#192648',ink:'#ffda5e',layout:[480,89,781,66],sub:'Choose your adventure',
    draw:function({a,phase,base,ink,cos,sin,box,group,wrap,floor,noise,grad,oval,type,line}){
        box(0,0,960,540,grad(0,0,0,510,base,'#484483','#f19781'));
        for(let j=0;j<3;j++)for(let i=0;i<24;i++){
            const x=1100*wrap(i/24-phase*(j+1))-55,h=46+floor(4*noise(i+j))*16+46*(2-j);
            const c=['#564378','#342e61',base][j];
            box(x,555-h,62,h,c);
            for(let n=0;n<3;n++)box(x+n*9,555-h-n*9,56-n*18,12,c);
        }
        for(let i=0;i<9;i++)group(70+102*i,261+20*sin(a*3+i),0,()=>{
            oval(0,0,4+11*Math.abs(cos(a*4+i)),20,ink);
            box(-2,-11,5,22,'#f48637');
        });
        group(480,339+13*sin(a*2),.12*sin(a),()=>{
            box(-120,-100,246,221,'#111631',13);box(-125,-111,244,221,'#afa6d5',12);
            box(-122,-108,238,209,'#eee4fb',10);box(-95,-78,185,144,base,11);
            for(let i=0;i<5;i++)for(let k of [-1,1])box(k*108-9,-69+11*i,19,5,'#9288b8');
            for(let i=0;i<15;i++)box(-89+i*12,87,8,16,'#c39552');
            const gem=['0111110','1212121','1111111','0111110','0011100','0001000'];
            gem.forEach((s,j)=>[...s].forEach((n,i)=>{if(+n)box(-56+i*16,-65+j*14,16,14,n==='2'?'#fff8c8':i<3?ink:'#ff8853');}));
            type('QUEST',0,44,20,'#fff8ef','center');
        });
    }},
    {id:'pinball',name:'Pinball Parade',pack:'neon-arcade',font:'Space Grotesk',base:'#211235',ink:'#f870a5',layout:[59,247,387,72,'left',true],sub:'One more round',
    draw:function({a,phase,ink,base,box,oval,light,grad,group,path,cos,sin,line,floor,PI,wrap}){
        box(0,0,960,540,grad(0,0,960,0,base,'#471f64'));
        const blue='#55e1f3',cream='#ffe4ad';
        for(let i=0;i<4;i++){
            path('M'+(506+i*12)+' 540 V208 C'+(506+i*12)+' 3 920 3 920 208 V545',null,i%2?ink:blue,4);
        }
        const nodes=[[655,420],[706,224],[654,182],[755,170],[859,255],[770,420],[679,325],[655,420]];
        const u=phase*7,i=floor(u),f=u-i;
        const [x,y]=nodes[i],[X,Y]=nodes[i+1];
        for(const [cx,cy] of [[612,145],[766,227],[623,315],[832,134]]){
            const r=34+3*sin(a*7+cx);
            oval(cx,cy,r+8,r+8,base);oval(cx,cy,r,r,ink);oval(cx,cy,r-5,r-5,base);
            oval(cx,cy,19,19,cream);oval(cx,cy,12,12,ink);
        }
        for(let j=0;j<5;j++)oval(719,278+24*j,5,5,j===i%5?cream:blue);
        for(const k of [-1,1])group(716+k*110,422,0,()=>{
            group(0,0,.32-.48*Math.pow(Math.max(0,cos(a-(k>0?4.488:0))),18),()=>{
                box(-12,-13,115,29,ink,16);box(-9,-10,109,17,cream,10);
            });
        },-k,1);
        const bx=x+(X-x)*f,by=y+(Y-y)*f-12*sin(PI*f);
        oval(bx,by,14,14,light(bx-4,by-5,19,'white',blue,'#331d62'));
        for(let j=0;j<4;j++)line(42,48+j*8,264-j*31,48+j*8,j%2?blue:ink,3);
    }},
    {id:'forecast',name:'Weather Station',pack:'pocket-stereo',font:'Silkscreen',base:'#142e4c',ink:'#ffda9b',layout:[65,247,426,73,'left',true],sub:'Checking the forecast',
    draw:function({a,phase,ink,base,box,oval,group,grad,light,sin,cos,wrap,noise,floor,type,PI,line}){
        box(0,0,960,540,grad(0,0,960,540,base,'#36668b'));
        box(520,52,377,432,'#0d1b30',16);box(516,44,377,432,'#b3cccb',16);
        box(532,60,345,395,base,12);box(540,68,329,319,'#7399be',6);
        type('LOCAL WEATHER',558,96,18,'#fff7db');
        for(let i=0;i<3;i++)box(799+i*16,99-i*7,10,9+i*7,ink);
        const rain=.5-.5*cos(a);
        group(673+49*sin(a),202+38*rain,a,()=>{
            oval(0,0,54,54,ink);
            for(let i=0;i<12;i++)group(0,0,i*PI/6,()=>box(-4,65,8,22,ink,4));
        });
        for(let i=0;i<2;i++)group(651+109*i+(i?1:-1)*26*cos(a),255+20*i,0,()=>{
            for(let j=0;j<4;j++)oval(-54+j*34,4-14*sin(j),30,29,i?'#fff9eb':'#ccdaec');
            box(-77,0,148,31,i?'#fff9eb':'#ccdaec',12);
        });
        for(let i=0;i<37;i++){
            const f=wrap(noise(i)+phase*5);
            box(574+noise(i+79)*246-f*22,313+56*f,4,11*rain,'#bff2ff');
        }
        type((24-Math.round(5*rain))+'°C',552,418,28,ink);
        for(let j=0;j<12;j++)box(681+j*14,433,9,-15-9*sin(a+j*.6),'#9be3db');
    }}
);

// Kinetic geometry
scenes.push(
    {id:'fold',name:'Alloy Fold',pack:'liquid-chrome',font:'DM Sans',base:'#121720',ink:'#a3e5ff',layout:[61,248,402,81,'left',true],sub:'The show begins shortly',
    draw:function({a,ink,base,box,grad,path,group,sin,cos,PI,line}){
        box(0,0,960,540,grad(0,0,864,387,base,'#2a3541'));
        group(706,272,-.36,()=>{
            for(let j=0;j<10;j++){
                const y=(j-5)*38;
                const t=a+j*.49, u=cos(t)*64, v=cos(t+.49)*64;
                const shift=sin(t)*56;
                const x=-169+u,X=-169+v;
                const shade=grad(x,y,x+327,y+35,'#374153','#c0d0d9','#44505c',ink,'#f6fafb','#384658');
                path('M'+x+' '+y+'h330 l'+(X-x+shift)+' 22 h-330Z',shade);
                group(X,y+22,0,()=>{
                    path('M'+shift+' 0 h330 l'+(-shift)+' 16 h-330Z',grad(0,0,0,16,'#152331','#8797aa'));
                    line(shift,0,shift+330,0,'#d4f3ff',1);
                });
            }
        },.86);
        for(let i=0;i<7;i++)line(67+i*13,82,81+i*13,53,ink,2);
    }},
    {id:'cradle',name:'Newton’s Cradle',pack:'liquid-chrome',font:'Space Grotesk',base:'#141318',ink:'#edbf86',layout:[480,390,776,62],sub:'A moment of balance',
    draw:function({a,ink,base,box,oval,light,grad,group,sin,cos,line,max}){
        box(0,0,960,540,light(480,210,405,'#383039',base));
        for(let j=-2;j<=2;j++){
            const f=sin(3*a);
            const angle=j===-2?max(0,f)*.83:j===2?-max(0,-f)*.83:0;
            const x=480+j*84;
            oval(x-244*sin(angle),305,45*cos(angle),6,light(x-244*sin(angle),305,45,'#000b','#0000'));
            group(x,0,angle,()=>{
                line(-19,-15,-5,231,ink,1.1);line(19,-15,5,231,'#c9c6c2',.84);
                const color=j===0?ink:'#b9cfde';
                oval(0,243,42,42,grad(0,200,0,285,color,'#526270','#080916','#656578',color));
                oval(0,243,41,41,light(-13,221,58,'#ffffffee','#ececff00','#14121e60'));
                oval(-13,216,15,4,'#ffffff93',-.22);
            });
        }
    }},
    {id:'ribbon',name:'Silk Contours',pack:'obsidian-wave',font:'Fraunces',base:'#190e24',ink:'#e894b7',layout:[480,235,684,77],sub:'Make yourself comfortable',
    draw:function({ctx,a,ink,base,box,grad,group,sin,cos,PI}){
        box(0,0,960,540,grad(0,0,960,540,base,'#512941',base));
        for(const side of [-1,1])group(480,270,side===1?0:PI,()=>{
            for(let j=0;j<54;j++){
                ctx.beginPath();
                for(let i=0;i<=80;i++){
                    const x=i*12-480;
                    const y=215+47*sin(x*.008+a+side)+31*cos(x*.012-a+j*.04)+
                        (j-27)*(1.6+1.38*cos(x*.007-a*2+side));
                    ctx.lineTo(x,y);
                }
                ctx.lineWidth=1.5;
                ctx.strokeStyle=grad(-480,0,480,0,ink+'44','#ffa3ad',base,ink,'#71344f');
                ctx.globalAlpha=.42+.44*(.5+.5*sin(j*.15+a));
                ctx.stroke();
            }
        });
    }},
    {id:'iris',name:'Aperture',pack:'prism-glass',font:'Space Grotesk',base:'#080f1a',ink:'#89ffd8',layout:[60,252,386,74,'left',true],sub:'Focus locked',
    draw:function({ctx,a,ink,base,box,oval,sin,cos,grad,light,line,path,group,PI,tau}){
        box(0,0,960,540,light(703,270,484,'#17404c',base));
        group(705,270,0,()=>{
            for(let i=0;i<120;i++)group(0,0,i*tau/120,()=>{
                line(0,218,0,i%5===0?238:225,i%5===0?ink:ink+'5c',1.4);
            });
            oval(0,0,208,208,'#233039');oval(0,0,200,200,'#080d18');
            oval(0,0,162,162,light(26,-18,156,'#061019','#164652',ink));
            ctx.save();ctx.beginPath();ctx.arc(0,0,198,0,tau);ctx.clip();
            const r=84+47*sin(a);
            for(let j=0;j<12;j++)group(0,0,j*tau/12+.36*cos(a),()=>{
                group(r,0,0,()=>{
                    const y=r*Math.tan(PI/12);
                    path('M0 '+(-y)+' L0 '+y+' L189 '+(y+109)+' L240 '+(-y)+'Z',
                        grad(0,-y,146,103,ink,'#405764','#172332','#0d1420'),'#182331',1.5);
                });
            });
            ctx.restore();
            group(0,0,a,()=>box(-5,-241,10,24,ink,3));
        });
    }},
    {id:'field',name:'Magnetic Field',pack:'prism-glass',font:'DM Sans',base:'#110d2b',ink:'#b498ff',layout:[480,250,694,72],sub:'Pull up a chair',
    draw:function({a,ink,base,box,oval,light,grad,group,sin,cos,sqrt,PI,max,tau}){
        box(0,0,960,540,light(480,250,563,base,'#261d52'));
        for(let j=0;j<7;j++){
            for(let i=0;i<78;i++){
                const f=i*tau/78;
                const u=f+sin(a)*.13*(j%2?1:-1);
                const z=sin(3*u+j*.43+a);
                const x=480+(390+21*j+z*38)*cos(u);
                const y=265+(156+22*j+z*38)*sin(u);
                const r=2.8+2.1*(1+cos(u*4+j+a))+.47*j;
                oval(x,y,r,r,light(x-r*.4,y-r*.5,r*1.54,'#fffbfe',j%3?ink:'#82dff9','#261a4c'));
            }
        }
    }},
    {id:'ridge',name:'Signal Ridge',pack:'obsidian-wave',font:'Space Grotesk',base:'#141415',ink:'#ff9965',layout:[480,139,725,73],sub:'Stand by for the broadcast',
    draw:function({ctx,a,ink,base,box,grad,cos,sin,PI,line,group}){
        box(0,0,960,540,grad(0,140,0,540,base,'#342328'));
        for(let j=0;j<42;j++){
            ctx.beginPath();ctx.moveTo(-8,550);
            for(let i=0;i<100;i++){
                const x=i*10-8, z=j*.09;
                const y=317+5.5*j+(43+23*cos(a+z))*sin(.008*x-z+a)+25*sin(.021*x+z-2*a);
                ctx.lineTo(x,y);
            }
            ctx.lineTo(972,551);ctx.fillStyle=base;ctx.fill();
            ctx.lineWidth=j%7===0?1.8:1;
            ctx.strokeStyle=j%7===0?ink:grad(0,0,960,0,'#765968',ink+'a6','#8d6b82');
            ctx.stroke();
        }
        for(let i=0;i<13;i++)box(403+i*13,56,6,3+9*(.5+.5*sin(i+a*6)),ink);
    }}
);
