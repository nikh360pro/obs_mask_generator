function readProject(raw){
    const p=JSON.parse(raw);
    if(p.version!==1||typeof p.name!=='string'||p.name.length>24||!/^#[0-9a-f]{6}$/i.test(p.color)
       ||!['circle','hexagon','wide','classic','square','portrait'].includes(p.shape)
       ||!Number.isFinite(p.strength)||p.strength<15||p.strength>100
       ||typeof p.logo!=='string'||p.logo.length>400000||(p.logo&&!/^data:image\/png;base64,[a-z0-9+/]+=*$/i.test(p.logo)))throw Error('Select a Studio project from the frame preview.');
    if(p.outline){
        const {w,h,angle,ops}=p.outline;
        if(![w,h,angle].every(Number.isFinite)||Math.min(w,h)<1||Math.max(w,h)>16384||Math.max(w/h,h/w)>3||!Array.isArray(ops)||!ops.length||ops.length>140)throw Error('Unsupported outline');
        const commands={lineTo:2,moveTo:2,ellipse:7,arcTo:5,closePath:0};
        for(const op of ops)if(!Array.isArray(op)||!Object.hasOwn(commands,op[0])||op.length!==1+commands[op[0]]||op.slice(1).some(v=>!Number.isFinite(v)||Math.abs(v)>65536))throw Error('Invalid outline');
    }
    return {version:1,minutes:Number.isInteger(p.minutes)&&p.minutes>=0&&p.minutes<=180?p.minutes:5,timerName:typeof p.timerName==='string'?p.timerName.slice(0,18):'',name:p.name,color:p.color,strength:p.strength,shape:p.shape,logo:p.logo,outline:p.outline||null};
}
async function rasterLogo(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Choose JPG, PNG or WebP under 8 MB.');
    const b=await createImageBitmap(file);
    const c=document.createElement('canvas');c.width=c.height=224;
    const s=224/Math.max(b.width,b.height);
    c.getContext('2d').drawImage(b,(224-b.width*s)/2,(224-b.height*s)/2,b.width*s,b.height*s);
    b.close();
    return c.toDataURL('image/png');
}
function saveBlob(data,name){
    const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
// Shared by the storefront, the offline editor and the exported OBS source.
function createFrame(canvas,design,settings,logo,atlas){
    const ctx=canvas.getContext('2d'),{sin,cos,PI,sqrt,min,max,abs,floor}=Math,T=2*PI;
    const id=design, theme=floor(id/3), cfg=settings, color=cfg.color;
    const ink=['#44202a','#193c33','#221739','#512241','#171339','#052736','#0b1620','#18171c','#16112e'][id];
    const light=['#fff0ce','#e6ffbc','#ffdfa0','#fff3b8','#5ffeff','#69ffe8','#effaff','#ffe2b2','#acfbff'][id];
    const spec=cfg.outline;
    const sizes={circle:[1000,1000],wide:[1600,900],classic:[1200,900],hexagon:[1154,1000],portrait:[900,1600],square:[1000,1000]};
    const [rw,rh]=spec?[spec.w,spec.h]:sizes[cfg.shape];
    const w=1000*rw/min(rw,rh), h=1000*rh/min(rw,rh), W=w+338,H=h+338;
    const path=new Path2D();
    if(spec){
        const p=new Path2D();
        for(const [command,...values] of spec.ops)p[command](...values);
        path.addPath(p,new DOMMatrix().scale(w/rw).translate(rw/2,rh/2).rotate(spec.angle).translate(-rw/2,-rh/2));
    }else if(cfg.shape==='circle')path.arc(w/2,h/2,w/2,0,T);
    else if(cfg.shape==='hexagon'){
        for(let i=0;i<6;i++)path.lineTo(w/2*(1+cos(i*T/6)),h/2+h/sqrt(3)*sin(i*T/6));
        path.closePath();
    }else path.roundRect(0,0,w,h,[50,20,10][theme]);
    // Trace the real perimeter once so beads and ornaments follow custom silhouettes.
    const samples=[],probe=document.createElement('canvas').getContext('2d');
    for(let i=0;i<640;i++){
        const a=i*T/640-PI/2,dx=cos(a),dy=sin(a);
        let lo=0,hi=w+h;
        for(let j=0;j<15;j++){
            const d=(lo+hi)/2;
            if(probe.isPointInPath(path,w/2+dx*d,h/2+dy*d))lo=d;else hi=d;
        }
        samples.push([w/2+dx*lo,h/2+dy*lo]);
    }
    function rim(u){
        const n=((u%1+1)%1)*640,i=floor(n)%640,s=samples[i],d=samples[(i+1)%640];
        return [s[0]+(n-floor(n))*(d[0]-s[0]),s[1]+(n-floor(n))*(d[1]-s[1])];
    }
    const top=min(...samples.map(a=>a[1])),bottom=max(...samples.map(a=>a[1])),cx=w/2;
    function fill(p,c){ctx.fillStyle=c;ctx.fill(p)}
    function stroke(p,c,d){ctx.strokeStyle=c;ctx.lineWidth=d;ctx.stroke(p)}
    function box(x,y,b,h,r,c){const p=new Path2D();p.roundRect(x,y,b,h,r);fill(p,c)}
    function dot(x,y,r,c,ry=r,a=0){const p=new Path2D();p.ellipse(x,y,r,ry,a,0,T);fill(p,c)}
    function line(x,y,X,Y,d,c){const p=new Path2D();p.moveTo(x,y);p.lineTo(X,Y);stroke(p,c,d)}
    function pin(x,y,scale,angle,paint){
        ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);paint();ctx.restore();
    }
    function star(x,y,r,c){
        pin(x,y,r,0,()=>fill(new Path2D('M0 -1 Q.1 -.1 .8 0 Q.1 .1 0 1 Q-.1 .1 -.8 0 Q-.1 -.1 0 -1'),c));
    }
    function grad(a,b,c,d,...cols){
        const g=ctx.createLinearGradient(a,b,c,d);
        cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g;
    }
    function mask(m){
        const c=m.getContext('2d');c.clearRect(0,0,m.width,m.height);c.save();
        c.scale(m.width/w,m.height/h);c.fillStyle='white';c.fill(path);c.restore();
    }
    function flower(x,y,r,a){
        pin(x,y,r,a,()=>{
            for(let i=0;i<5;i++){ctx.rotate(T/5);dot(0,-.54,.36,'#fff4eb',.56);dot(0,-.42,.23,color,.36)}
            dot(0,0,.3,'#ffc54b');
        });
    }
    function badge(){
        const text=cfg.name.trim();
        if(!text&&!logo)return;
        ctx.save();ctx.translate(cx,bottom+24);
        ctx.font=['bold 61px Georgia','bold 55px monospace','bold 54px Arial'][theme];
        const width=min(w*.9,max(125,ctx.measureText(text).width+90+(logo?85:0)));
        const r=[55,9,21][theme];
        box(-width/2-6,-59,width+12,118,r,ink);
        box(-width/2,-53,width,106,r,color);
        box(-width/2+6,-47,width-12,94,r,ink);
        if(logo){
            const x=text?-width/2+58:0;
            ctx.save();ctx.beginPath();ctx.arc(x,0,38,0,T);ctx.clip();
            ctx.drawImage(logo,x-38,-38,76,76);ctx.restore();
        }
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fffaf4';
        if(text)ctx.fillText(text,logo?41:0,2,width-65-(logo?82:0));
        if(theme===0){star(-width/2,0,21,light);star(width/2,0,21,light)}
        ctx.restore();
    }
    function paint(time){
        const t=time%1,a=t*T,amp=cfg.strength/100;
        ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.save();ctx.scale(canvas.width/W,canvas.height/H);ctx.translate(169,169);
        ctx.lineJoin='round';ctx.lineCap='round';
        const frame=grad(0,0,w,h,light,color,ink,color,light);
        if(id===0){
            // Strung bulbs, a resting kitten and little beads of rain that gather and fall.
            stroke(path,ink,49);stroke(path,frame,35);stroke(path,'#8e452b',19);stroke(path,'#f2a961',4);
            for(let i=0;i<19;i++){
                const u=(i-9)/53,[x,y]=rim(u);
                const length=26+13*cos(i*1.6)+amp*6*sin(a*2+i);
                line(x,y,x,y+length,4,ink);dot(x,y+length,12,ink,16);
                ctx.shadowColor=color;ctx.shadowBlur=14;
                dot(x,y+length,8+amp*2*cos(i+a*3),'#fff0ae',12);ctx.shadowBlur=0;
            }
            for(let i=0;i<16;i++){
                const phase=(i*.617+t*3)%1, [x,y]=rim((i%2?.71:.18)+.15*phase**2);
                ctx.globalAlpha=amp*sin(PI*phase);dot(x,y,6,'#a1deff',8+phase*13);dot(x-2,y-4,2,'white');
            }
            ctx.globalAlpha=1;
            pin(cx,top-3,1,0,()=>{
                const y=-35-amp*6*sin(a*3);
                dot(12,y,101,ink,53);dot(12,y,95,'#d87537',47);
                for(let i=0;i<3;i++)dot(8+i*25,y-31,7,'#9d4128',14,-.25);
                const tail=new Path2D('M91 -39 Q124 16 29 3 Q-9 1 0 -15');
                stroke(tail,ink,33);stroke(tail,'#ffb462',23);
                const ears=new Path2D('M-115 -43 L-118 -95 L-79 -76 L-53 -76 L-19 -95 L-22 -36 Z');
                stroke(ears,ink,12);fill(ears,'#e88a47');
                dot(-68,-37,54,ink,46);dot(-68,-37,49,'#ffa858',41);
                dot(-67,-20,23,'#fff1d5',14);
                stroke(new Path2D('M-98 -41 q9 12 18 0 M-57 -41 q9 12 18 0'),ink,5);
                dot(-68,-27,5,ink,3);
                for(let i=0;i<2;i++)dot(-103+i*72,0,16,'#ffdfb5',9);
                for(let i=0;i<3;i++){const f=(t*2+i/3)%1;ctx.globalAlpha=amp*sin(PI*f);star(130+26*f,-38-100*f,12+7*f,light)}
                ctx.globalAlpha=1;
            });
        }else if(id===1){
            stroke(path,ink,41);stroke(path,'#739356',27);stroke(path,light,7);
            for(let i=0;i<46;i++){
                const u=i/46,[x,y]=rim(u),r=1+amp*.28*cos(a*2-u*T*4);
                pin(x,y,r,T*u+amp*.17*sin(a*3+i),()=>{dot(-14,-17,12,i%2?'#5ea86d':'#9dc87b',29,-.86);line(0,0,-21,-26,2,light)});
                if(i%4===0)flower(x,y,r*31,u*16+amp*.2*sin(a*2+i));
            }
            for(let i=0;i<9;i++){
                const f=(t*2+i/9)%1;
                ctx.globalAlpha=amp*sin(f*PI);
                dot(i%2?w-40+55*sin(a*5+i):40+55*sin(a*5+i),h*f,11,color,21,f*T*2);
            }
            ctx.globalAlpha=1;
            pin(cx+amp*135*sin(a),top-60-amp*42*sin(a*3),1,.23*sin(a),()=>{
                for(const sign of [-1,1]){
                    ctx.save();ctx.scale(sign*(1-amp*.67*(.5+.5*cos(a*21))),1);
                    dot(36,-22,31,ink,53,.7);dot(36,-22,26,color,47,.7);dot(29,27,26,light,27,.3);dot(36,-25,10,'white',19,.7);ctx.restore();
                }
                dot(0,0,7,ink,36);
            });
        }else if(id===2){
            stroke(path,'#130f28',50);stroke(path,frame,38);stroke(path,ink,26);stroke(path,'#8567bc',5);
            for(let i=0;i<34;i++){const [x,y]=rim(i/34);star(x,y,7+amp*13*(.5+.5*sin(a*3+i*4)),i%3?light:color)}
            for(let i=0;i<18;i++){
                const f=(i/18+t*2)%1;ctx.globalAlpha=amp*sin(PI*f);
                star(cx+sin(i*54+f*2)*220*f,top-135*f,5+9*f,light);
            }
            ctx.globalAlpha=1;
            pin(cx,top-10+amp*9*cos(a*2),1,0,()=>{
                for(const side of [-1,1]){
                    ctx.save();ctx.scale(side,1);
                    const page=new Path2D('M0 0 Q56 -31 121 -18 L114 -99 Q36 -113 0 -74 Z');
                    stroke(page,ink,26);stroke(page,color,14);fill(page,'#ffdfad');
                    for(let j=0;j<4;j++)line(24,-32-j*13,94,-49-j*13,3,'#af714a');
                    ctx.restore();
                }
                const turn=(t*5)%1;ctx.globalAlpha=amp*sin(PI*turn);
                ctx.save();ctx.scale(cos(turn*PI),1);
                fill(new Path2D('M0 0 Q45 -39 115 -23 L112 -98 Q55 '+(-109-amp*60*sin(turn*PI))+' 0 -74 Z'),'#fff4d9');ctx.restore();ctx.globalAlpha=1;
                star(0,-83,29,light);
            });
        }else if(id===3){
            stroke(path,ink,53);stroke(path,color,39);stroke(path,light,15);stroke(path,'#ff719c',5);
            const popup=(x,y,d)=>{
                const z=1-amp*.96*(.5+.5*cos(a*2+d))**12;
                pin(x,y,z,0,()=>{
                    box(-94,-68,188,133,9,ink);box(-87,-61,174,119,4,'#fff4dd');
                    box(-87,-61,174,27,1,color);
                    for(let j=0;j<3;j++)box(-79+17*j,-52,10,10,0,ink);
                    box(-25,-14,10,25,0,ink);box(18,-14,10,25,0,ink);
                    box(-12,18,28,7,0,ink);box(-19,11,7,7,0,ink);box(16,11,7,7,0,ink);
                    for(const i of [-1,1])box(i*46-10,8,20,10,0,'#ff7599');
                });
            };
            popup(cx-43,top-45,2);popup(cx+26,top-12,.2);
            pin(cx+110+amp*46*sin(a*2),top+amp*42*cos(a*2),1,0,()=>{
                const p=new Path2D('M0 0 V74 H17 V56 H28 V76 H39 V90 H60 V69 H49 V49 H76 V40 H60 V30 H44 V20 H29 V10 H15 V0Z');
                stroke(p,ink,11);fill(p,'white');
            });
            for(let i=0;i<8;i++){const [x,y]=rim((i+.5)/8);box(x-12,y-12+amp*9*cos(a*4+i),24,24,2,ink);box(x-7,y-7+amp*9*cos(a*4+i),14,14,0,light)}
        }else if(id===4){
            ctx.shadowBlur=17;ctx.shadowColor=color;stroke(path,color,57);ctx.shadowBlur=0;stroke(path,ink,44);stroke(path,'#67449b',7);
            const u=t*2%1;
            for(let i=0;i<52;i++){
                const [x,y]=rim(i/52),dist=(u-i/52+1)%1;
                if(dist>.12)dot(x,y,i%5?6:10,i%5?light:color);
            }
            const [x,y]=rim(u),[x2,y2]=rim(u+.01);
            pin(x,y,.7+.3*amp,Math.atan2(y2-y,x2-x),()=>{
                const jet=new Path2D('M45 0 L18 -18 H-7 L-30 -39 H-40 L-33 -10 H-24 V10 H-33 L-40 39 H-30 L-7 18 H18 Z');
                stroke(jet,ink,10);fill(jet,light);dot(10,0,11,ink);dot(10,0,7,color);
                box(-45-amp*12*cos(a*12),-6,16+amp*12*cos(a*12),12,1,color);
            });
            pin(cx,top-39,1,0,()=>{
                box(-130,-47,260,95,12,ink);
                for(let i=0;i<3;i++){
                    const px=i*76-76;
                    const heart=new Path2D('M0 28 L-30 -2 V-22 H-10 L0 -12 L10 -22 H30 V-2 Z');
                    pin(px,0,1+amp*.09*sin(a*6+i),0,()=>fill(heart,i/3<=u?color:'#5b456a'));
                }
            });
        }else if(id===5){
            stroke(path,ink,52);stroke(path,light,33);stroke(path,color,15);
            for(let i=0;i<74;i++){
                const u=i/74,[x,y]=rim(u),r=10+amp*(10+10*sin(a*7+i*.8)+18*(.5+.5*cos(a*14+i*.2)));
                if(abs(u-.5)>.09&&abs(u-.5)<.43)line(x,y,x+r*sin(T*u),y-r*cos(T*u),13,i%3?light:color);
            }
            pin(cx,top-35,1,0,()=>{
                box(-139,-71,278,149,20,ink);box(-131,-63,262,132,14,color);
                box(-111,-49,222,93,12,'#fff8d8');box(-89,-32,178,65,28,ink);
                for(const x of [-57,57])pin(x,0,1,a*4,()=>{
                    dot(0,0,25,light);dot(0,0,12,ink);
                    for(let j=0;j<6;j++){ctx.rotate(T/6);box(-4,14,8,9,0,ink)}
                });
                for(let j=0;j<9;j++)box(-41+j*10,50,6,11,1,ink);
            });
        }else{
            const metal=ctx.createLinearGradient(0,0,w,h);
            for(let j=0;j<=36;j++){
                const v=.5+.5*cos(j*1.23+a*2+amp*sin(a)*2);
                metal.addColorStop(j/36,v>.92?'white':v>.6?color:v>.28?'#606579':ink);
            }
            if(id===6){
                stroke(path,ink,57);stroke(path,metal,49);stroke(path,'#ffffff90',8);
                for(let j=0;j<7;j++){
                    const [x,y]=rim(j/7+t);dot(x,y,14+amp*8*cos(a*4+j),grad(x-13,y-12,x+9,y+12,'white',color,ink,light));
                }
            }else if(id===7){
                stroke(path,'#080a10',55);stroke(path,color,18);
                for(let j=0;j<56;j++){
                    const u=j/56,[x,y]=rim(u),[X,Y]=rim(u+.014),d=amp*30*(.5+.5*cos(a*2-u*4*PI))**6;
                    pin(x+d*sin(u*T),y-d*cos(u*T),1,Math.atan2(Y-y,X-x),()=>{
                        const size=Math.hypot(X-x,Y-y);
                        box(0,-22,size,44,4,grad(0,-22,0,22,'#777985','#262834','#0d0e13'));
                        if(j%4===0)box(4,-13,6,24,1,color);
                    });
                }
            }else{
                stroke(path,ink,46);stroke(path,grad(0,0,w,h,'#95faff',color,'#ffd5e4','#8faaff',color),31);
                stroke(path,'#fffbff',5);
                for(let i=0;i<17;i++){
                    const u=i/17,[x,y]=rim(u);
                    pin(x,y,1,2*PI*u,()=>{
                        const p=new Path2D('M0 -46 L19 -7 L0 32 L-19 -7 Z');
                        fill(p,grad(-18,-16,12,21,light,color,'#7660b8'));
                        star(0,-18,10+amp*27*(.5+.5*cos(a*3+i))**8,'white');
                    });
                }
            }
            if(atlas?.naturalWidth){
                const f=(t*2%1)*120;
                for(let j=0;j<2;j++){
                    const k=(floor(f)+j)%120,b=atlas.naturalWidth/12;
                    ctx.globalAlpha=j?f%1:1;
                    ctx.drawImage(atlas,(k%12)*b,floor(k/12)*b,b,b,cx-123,top-157,246,246);
                }
                ctx.globalAlpha=1;
            }
        }
        badge();ctx.restore();
    }
    return {paint,mask,w,h,W,H};
}
