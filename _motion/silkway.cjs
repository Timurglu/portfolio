// Offline renderer. Node 22, @napi-rs/canvas, svg-path-properties, ffmpeg and GT Eesti Pro Display.
// node _motion/silkway.cjs [preview seconds ...]  (without arguments writes the loop and poster)
const { createCanvas, loadImage, GlobalFonts, Path2D } = require('@napi-rs/canvas');
const { svgPathProperties } = require('svg-path-properties');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');
const base = path.resolve(__dirname, '../assets/cases/silkway/task2');
const componentStyles = fs.readFileSync(path.resolve(__dirname, '../css/silkway-kit-controls.css'), 'utf8');
const buttonTokens = Object.fromEntries(
  [...componentStyles.matchAll(/--kit-(action|surface|invert|disabled|ink):\s*(#[0-9a-f]{6});/gi)]
    .map(([, state, color]) => [state, color])
);
const fps = 60, duration = 30.15;
const cover = process.env.SILKWAY_COVER === '1';
const height = cover ? 720 : 540;
const density = cover ? 4/3 : 2;
const film = createCanvas(960*density,height*density), back = createCanvas(film.width,film.height);
const output = base + (cover ? '/cover' : '/ui-kit-motion');
let c = film.getContext('2d');
const white='#ffffff', red='#ff0011', ink='#232324', gray='#777878', light='#f5f7fa', blue='#0c73fe';
const clamp = x=>Math.max(0,Math.min(1,x));
const lerp = (a,b,p)=>a+(b-a)*p;
function ease(t,start,len=.35) {
  const p=clamp((t-start)/len);
  return p*p*p*(10+p*(6*p-15));
}
const bump=(t,start,len=.32)=>Math.sin(Math.PI*clamp((t-start)/len))**2;
const mix=(a,b,p)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),clamp(p))).toString(16).padStart(2,'0')).join('');
function group(x,y,s,opacity,fn,rotation=0) {
  if(opacity<=0 || s<=0) return;
  c.save(); c.translate(x,y); c.rotate(rotation); c.scale(s,s); c.globalAlpha*=clamp(opacity); fn(); c.restore();
}
const fade=(p,fn)=>group(0,0,1,p,fn);
function box(x,y,w,h,r,fill,border,lw=1) {
  c.beginPath(); c.roundRect(x-w/2,y-h/2,w,h,r);
  if(fill) {c.fillStyle=fill;c.fill()}
  if(border) {c.strokeStyle=border;c.lineWidth=lw;c.stroke()}
}
function shadow(fn,blur=36,offset=12,color='#20305017') {
  c.save();c.shadowColor=color;c.shadowBlur=blur;c.shadowOffsetY=offset;fn();c.restore();
}
function slab(x,y,w,h,r=28) {
  shadow(()=>box(x,y,w,h,r,white));box(x,y,w,h,r,null,'#1e2e4209');
}
function circle(x,y,r,fill,border,lw) { if(r>0) box(x,y,r*2,r*2,r,fill,border,lw) }
function line(pt,col=ink,w=2) {
  c.beginPath();for(const [x,y] of pt) c.lineTo(x,y);
  c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function text(str,x,y,size=20,weight=500,col=ink,align='center') {
  c.fillStyle=col;c.font=weight+' '+size+'px "GT Eesti Pro Display"';
  c.textAlign=align; c.textBaseline='alphabetic';c.fillText(str,x,y+size*.335);
}
const images={}, paths={};
const svg=(content,size=144)=>loadImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none">'+content+'</svg>'));
async function assets(){
  if(!GlobalFonts.has('GT Eesti Pro Display'))throw Error('Install GT Eesti Pro Display to render the film');
  for (const name of ['heart','heart-active','key']){
    const src=fs.readFileSync(path.join(base, 'components', name + '.svg'), 'utf8');
    images[name]=await loadImage(Buffer.from(src.replace(/width="\d+" height="\d+"/,'width="144" height="144"')));
  }
  const sprite=fs.readFileSync(base+'/iconography.svg','utf8');
  for(const [,id,body] of sprite.matchAll(/<symbol id="icon-(.*?)"[^>]*>([\s\S]*?)<\/symbol>/g)){
    images[id]=await svg(body);
    paths[id]=Array.from(body.matchAll(/ d="(.*?)"/g),v=>v[1]).join('');
  }
  images.boots=await loadImage(path.join(__dirname,'martins.svg'));
  c=back.getContext('2d');c.scale(density,density);
  const bg=c.createLinearGradient(0,0,960,height);
  bg.addColorStop(0,'#f4f6f9');bg.addColorStop(.53,'#edf0f5');bg.addColorStop(1,'#f6f7fa');
  c.fillStyle=bg;c.fillRect(0,0,960,height);
  for(let x=0;x<=960;x+=24) for(let y=6;y<height;y+=24) circle(x,y,.82,'#ccd3dd');
  c=film.getContext('2d');c.scale(density,density);c.lineCap='round';c.lineJoin='round';
}
function img(id,x,y,w){ c.drawImage(images[id],x-w/2,y-w/2,w,w) }
function check(x,y,s,p,col=white) {
  group(x,y,s,p>0?1:0,()=>{
    c.setLineDash([17*p,30]);line([[-5,0],[-1.6,3.5],[5.6,-4]],col,1.7);
  });
}
function choice(x,y,s,p,radio=false) {
  group(x,y,s,1,()=>{
    box(0,0,19,19,radio?9.5:4,mix(white,red,p),mix('#d2d2d2',red,p));
    if(radio)circle(0,0,4*p,white);else check(0,0,1,clamp(1.5*p-.45));
  });
}
function toggle(x,y,s,p){
  group(x,y,s,1,()=>{
    box(0,0,46,24,12,mix('#e9edf3',ink,p));
    shadow(()=>box(22*p-11,0,20+4*Math.sin(Math.PI*p),20,10,white),9,2,'#00000026');
  });
}
// The pointer travels along a shallow arc. Press times also drive the component state.
function pointer(t,keys) {
  const a=ease(t,keys[0][0],.32)-ease(t,keys.at(-1)[0],.28);
  if(!a)return;
  let [,x,y]=keys[0],press=0;
  for(const [time,X,Y,click=true] of keys.slice(1)){
    if(!click)continue;
    const p=ease(t,time-.47,.43);
    x=lerp(x,X,p);y=lerp(y,Y,p)-Math.sin(p*Math.PI)*18;
    press+=bump(t,time-.1,.24);
    const r=ease(t,time-.05,.44);
    fade(.42*Math.sin(r*Math.PI),()=>circle(X,Y,10+29*r,null,'#68748b',1.8));
  }
  group(x,y,1-.2*press,a,()=>{
    const arrow=new Path2D('M0 0 L1 27 L8 21 L14 33 L20 30 L14 18 L24 17 Z');
    c.lineWidth=4;c.strokeStyle=white;c.fillStyle='#16171b';
    shadow(()=>c.stroke(arrow),8,3,'#00000040');c.fill(arrow);
  },-.08);
}
function cart(w,h,r,fill,y,foreground=white){
  group(480,y,1,1,()=>{
    shadow(()=>box(0,0,w,h,r,fill),36,13,fill+'32');
    group(0,0,h/100,1,()=>{
      line([[-122,0],[-92,0]],foreground,3.8);line([[-107,-15],[-107,15]],foreground,3.8);
      text('В корзину',29,0,41,500,foreground);
    });
  });
}
function buttons(t){
  const variants = ['surface', 'invert', 'disabled', 'action'];
  const swatchX = index => 372 + index * 72;
  const swatchY = 367;
  const cursor = [[0, swatchX(0), 438]];
  let selected = 0;
  let fill = buttonTokens[variants[0]];
  const firstClick = .58;

  for (let index = 1; index < variants.length; index++) {
    const time = firstClick + (index - 1) * .77;
    const progress = ease(t, time, .24);
    selected = lerp(selected, index, progress);
    fill = mix(fill, buttonTokens[variants[index]], progress);
    cursor.push([time, swatchX(index) + 4, swatchY + 4]);
  }

  const darkText = 1 - ease(t, firstClick + .08, .1);
  const revealSize = ease(t, 2.73, .5);
  const shrink = ease(t, 3.32, .42);
  const small = ease(t, 4.08, .42);
  const medium = shrink - small;
  const width = 452 - 122 * medium - 214 * small;
  const heightPx = 40 - 6 * medium - 16 * small;
  const height = heightPx * 2.5;
  const radius = 30 + 10 * medium - 17 * small;
  const centerY = 245;
  cart(width, height, radius, fill, centerY, mix(white, buttonTokens.ink, darkText));

  group(0, 14 * revealSize, 1, 1 - revealSize, () => {
    slab(480, swatchY, 308, 76, 38);
    variants.forEach((token, index) => {
      const border = token === 'surface' ? '#d1d7e1' : null;
      circle(swatchX(index), swatchY, 17, buttonTokens[token], border);
    });
    circle(swatchX(selected), swatchY, 22.5, null, ink, 1.8);
    pointer(t, [...cursor, [2.45, swatchX(variants.length - 1), swatchY, false]]);
  });

  group(480, centerY, 1, revealSize, () => {
    const size = small >= .5 ? 'S' : shrink >= .5 ? 'M' : 'L';
    const rulerX = width / 2 + 24;
    text(size, -rulerX, 0, 21, 500, gray, 'right');
    const half = height / 2;
    line([[rulerX, -half], [rulerX, half]], gray, 1);
    for (const y of [-half, half]) line([[rulerX - 4, y], [rulerX + 4, y]], gray, 1);
    text(Math.round(heightPx) + ' px', rulerX + 17, 0, 21, 500, gray, 'left');
  });
}
function controls(t){
  const radio=ease(t,.55,.24);
  const tick = ease(t, 1.15, .24);
  const sw = ease(t, 1.79, .26);
  slab(480,284,556,342,38);
  text('Способ доставки',240,159,26,700,ink,'left');
  for (const [i,name] of ['Курьер','Самовывоз'].entries()){
    const x=256+209*i;
    choice(x,217,1.65,i?radio:1-radio,true);
    text(name,x+33,217,22,500,ink,'left');
  }
  line([[239,263],[721,263]],'#e9edf2',1.4);
  choice(256,312,1.65,tick);
  text('Проверить товар',290,312,22,500,ink,'left');
  text('Уведомления',240,386,22,500,ink,'left');
  toggle(682,386,1.63,sw);
  pointer(t,[[.04,583,268],[.55,470,222],[1.15,262,316],[1.79,679,392],[2.03,679,392,false]]);
}
function fields(t) {
  t*=1.27;
  group(480,280,1.13,1,()=>{
  c.translate(-480,-230);
  slab(480,230,534,310,38);
  const error=ease(t,1.28,.18)-ease(t,1.94,.2),ok=ease(t,2.18,.28);
  const focus=ease(t,.4,.18)-ease(t,1.22,.25);
  text('Электронная почта',251,131,18,500,gray,'left');
  box(480,182,458,65,20,mix(light,white,focus+error+ok),mix(mix(mix(light,ink,focus),'#dd3333',error),'#80c856',ok),2);
  const mail='tim@silkway.ru',n=Math.floor(11*clamp((t-.45)/.76))+Math.floor(3*clamp((t-1.84)/.39));
  const str=mail.slice(0,n);
  text(str||'Введите адрес',271,182,22,400,n?ink:'#9b9b9b','left');
  if(n&&t<2.28){
    const left=273+c.measureText(str).width;
    line([[left,170],[left,194]],blue,2);
  }
  fade(error,()=>text('Проверьте адрес',252,233,16,500,'#dd3333','left'));
  check(676,182,1.8,ok,'#549c30');
  text('Код подтверждения',251,266,18,500,gray,'left');
  for(let i=0;i<6;i++){
    const x=284.8+i*78;
    const p=ease(t,2.57+i*.17,.18),f=ease(t,2.38+i*.17,.15)-p;
    box(x,323,67,65,17,white,mix('#e9edf2',ink,f),2);
    fade(p,()=>text('528146'[i],x,333-10*p,28,500));
  }
  pointer(t,[[-.12,698,241],[.4,422,179],[.82,422,179,false]]);
  });
}
function password(t){
  const reveal=ease(t,.59,.23)-ease(t,1.41,.23);
  slab(480,280,554,182,36);
  text('Пароль',249,235,22,500,ink,'left');
  box(480,304,476,72,18,light);
  img('key',278,304,29);
  fade(1-reveal,()=>text('•••••••••••',314,304,25,500,ink,'left'));
  fade(reveal,()=>text('Silkway2026',314,304,25,500,ink,'left'));
  fade(1-reveal,()=>img('2-1-4',676,304,32));
  fade(reveal,()=>img('2-1-3',676,304,32));
  pointer(t,[[.04,755,368],[.59,683,308],[1.41,683,308],[1.61,702,330,false]]);
}
function upload(t){
  const load=ease(t,.57,.56);
  slab(480,280,520,196,38);
  box(480,280,436,112,19,mix(white,light,load),mix('#a1a5a9',light,load),1.5);
  fade(1-load,()=>{
    group(373,280,1-load,1,()=>img('2-2-6',0,0,36),load*Math.PI);
    text('Загрузить фото',514,280-load*12,25);
  });
  fade(load,()=>{
    img('boots',324,280,load*80);
    text('Мартинсы.svg',392,280+18*(1-load),24,500,ink,'left');
    circle(648,280,16,ink);
    line([[642,274],[654,286]],white);line([[642,286],[654,274]],white);
  });
  pointer(t,[[.03,510,342],[.57,379,284],[1,395,335,false]]);
}
function quantity(t){
  const plus=ease(t,.53,.2),minus=ease(t,1.1,.2),fav=ease(t,1.69,.23);
  slab(480,280,554,200,38);
  img('boots',315,280,130);
  text('Мартинсы чёрные',409,239,24,700,ink,'left');
  for(const i of [-1,1]){
    const x=511+i*75,down=bump(t,i>0?.46:1.03,.27);
    group(x,310,1-.12*down,1,()=>{
      box(0,0,54,54,14,mix(light,'#d1d7e1',down));line([[-11,0],[11,0]],ink,2.4);
      if(i>0)line([[0,-11],[0,11]],ink,2.4);
    });
  }
  box(511,310,74,54,14,light);
  fade(1-plus+minus,()=>text('1',511,310-(plus-minus)*13,23));
  fade(plus-minus,()=>text('2',511,323-(plus-minus)*13,23));
  group(685,310,1+.14*bump(t,1.69,.32),1,()=>{
    box(0,0,54,54,14,light);
    fade(1-fav,()=>img('heart',0,0,32));fade(fav,()=>img('heart-active',0,0,32));
  });
  pointer(t,[[.02,649,357],[.53,592,315],[1.1,441,315],[1.69,691,315],[1.91,714,337,false]]);
}

// Sample Figma paths by arc length, then match the winding and starting point of each contour.
// This keeps the outline continuous when a closed heart turns into a house or a star.
const star='M10.1 4.2Q12 .6 13.9 4.2L15.3 6.6L18.2 7.2Q22.6 8 19.6 11.5L17.8 13.8L18 17Q18.5 21 14.7 19.5L12 18.5L9.3 19.5Q5.5 21 6 17L6.2 13.8L4.4 11.5Q1.4 8 5.8 7.2L8.7 6.6Z';
const bubble='M3 10.2Q3 8 3.8 6.9L3.3 3.6Q3 2.5 4.4 2.9L7.8 3.7Q10 3 12 3C24 3 24 21 12 21C6.8 21 3 17 3 10.2Z';
function sample(d,previous,closed){
  const path=new svgPathProperties(d),n=96,len=path.getTotalLength();
  const pts=Array.from({length:n},(_,i)=>{
    const {x,y}=path.getPointAtLength(len*i/(closed?n:n-1)); return [x-12,y-12];
  });
  if(!previous)return pts;
  let best=Infinity,answer;
  for(const seq of [pts,pts.slice().reverse()]){
    for(let shift=0;shift<(closed?n:1);shift++){
      const rotated=seq.slice(shift).concat(seq.slice(0,shift));
      const dist=rotated.reduce((sum,[x,y],i)=>sum+(x-previous[i][0])**2+(y-previous[i][1])**2,0);
      if(dist<best){best=dist;answer=rotated}
    }
  }
  return answer;
}
let morphs;
function contours(){
  const home=paths['1-2-1'].split('ZM')[0]+'Z';
  const eye='M'+paths['2-1-4'].split('ZM')[1];
  const arrow=['M4 12H20','M12 4L20 12L12 20'];
  const close=['M5 5L19 19','M5 19L19 5'];
  const plus=['M12 3V21','M3 12H21'];
  const tick=['M3 12L9 18','M9 18L21 6'];
  const search=['M17 17L21 21','M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5'];
  const sets=[
    [plus,close,arrow,tick,[bubble,'M10 10V14','M14 10V14']],
    [[paths['2-1-2']],[home,'M8 16.5H16'],[eye,'M10 12A2 2 0 1 0 14 12A2 2 0 1 0 10 12'],[paths['2-1-2']],[star]],
    [search,arrow,close,plus,['M12 10L12 16','M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12','M12 6.8L12 7.2']]
  ];
  return sets.map((list,j)=>{
    const seq=[];
    for(const state of list)seq.push([0,1,2].map((i)=>sample(state[i]||'M12 12L12 12.001',seq.at(-1)?.[i],j===1&&i===0)));
    return seq;
  });
}
function icons(t) {
  t*=4.9/3.75;
  morphs??=contours();
  const names=Object.keys(paths);
  names.forEach((name,i)=>{
    const side=i%2?1:-1,k=Math.floor(i/2),col=k%10;
    const p=ease(t,.1+col*.044,.64)-ease(t,3.81+col*.028,.52);
    const row=Math.floor(k/10);
    group(480+(col-4.5)*78,276+side*(130+row*53)*p,p,.58*p,()=>img(name,0,0,25+5*bump(t,.7+col*.2,1)));
  });
  morphs.forEach((seq,i)=>{
    const q=t-i*.079;
    const phase=[.77,1.65,2.55,3.48].reduce((v,s)=>v+ease(q,s,.56),0);
    const idx=Math.min(seq.length - 2, Math.floor(phase)),p=phase-idx;
    const wave=Math.sin(p*Math.PI);
    group(480+(i-1)*214,276-7*wave,1-.09*wave,1,()=>{
      slab(0,0,178,178,43);
      group(0,0,lerp(4.65,178/46,ease(t,4.12,.63)),1,()=>{
        seq[idx].forEach((points,k)=>{
          const next=seq[idx+1][k];
          const stroke=points.map(([x,y],l)=>[lerp(x,next[l][0],p),lerp(y,next[l][1],p)]);
          const len=stroke.reduce((a,[x,y],l)=>l?a+Math.hypot(x-stroke[l-1][0],y-stroke[l-1][1]):0,0);
          fade(clamp(len*3),()=>line(stroke,mix(ink,red,wave*.82),1.55));
        });
      });
    },.06*wave*(i-1));
  });
}

function tag(str,w,col,fg=white){
  box(0,0,w,22,8,col);text(str,0,0,12,500,fg);
}
function action(name,join=1){
  shadow(()=>box(0,0,46,46,11+join,white),36*(1-join),12*(1-join),'#20305017');
  if(name==='info'){circle(0,0,9,null,ink,1.7);line([[0,-2],[0,4]],ink,1.7);circle(0,-5,.85,ink)}
  else {
    c.save();c.translate(-12,-12);c.lineWidth=1.7;c.strokeStyle='#141414';
    c.stroke(new Path2D(name==='star'?star:bubble+' M10 10V14 M14 10V14'));c.restore();
  }
}
const design = fs.readFileSync(path.resolve(__dirname, '../design.md'), 'utf8');
const orderExample = design.match(/```html\s*(<article class="order-card">[\s\S]*?<\/article>)\s*```/);
if (!orderExample) throw Error('Missing order-card example in design.md');
const codeLines = orderExample[1].split(/\r?\n/);

// Reveal each line as the moving edge reaches the corresponding part of the card.
function codePanel(progress) {
  const width = 592 + 122 * ease(progress, 0, .9);
  const left = 480 - width / 2;
  const edge = 77 + 406 * progress;
  c.save();
  c.beginPath();
  c.roundRect(left, 77, width, 406, 40 - 16 * progress);
  c.clip();
  c.fillStyle = '#191c23';
  c.fillRect(left, 77, width, edge - 77);
  if (progress > .04) {
    c.save();
    c.beginPath();
    c.rect(left, 77, width, edge - 77);
    c.clip();
    text('</>', left + 40, 106, 19, 700, '#ff7f88');
    text('design.md', left + 70, 106, 19, 500, white, 'left');
    line([[left, 134], [left + width, 134]], '#343944', 1);
    c.font = '18px Menlo, monospace';
    c.textAlign = 'left';
    codeLines.forEach((source, index) => {
      const y = 165 + index * 29;
      if (edge < y - 18) return;
      c.fillStyle = '#878e9f';
      c.fillText(String(index + 1).padStart(2), left + 24, y);
      let x = left + 74;
      const tokens = source.match(/<\/?[a-z0-9]+| class=|"[^"]*"|>|[^<>]+/g);
      for (const token of tokens) {
        let color = '#f2f4fa';
        if (token.startsWith('<') || token === '>') color = '#ff929e';
        if (token === ' class=') color = '#9acaff';
        if (token.startsWith('"')) color = '#b0e7ba';
        c.fillStyle = color;
        c.fillText(token, x, y);
        x += c.measureText(token).width;
      }
    });
    c.restore();
  }
  const glow = c.createLinearGradient(0, edge - 36, 0, edge);
  glow.addColorStop(0, '#ff536500');
  glow.addColorStop(1, '#ff53654d');
  fade(Math.sin(progress * Math.PI), () => {
    c.fillStyle = glow;
    c.fillRect(left, edge - 36, width, 36);
    line([[left, edge], [left + width, edge]], '#ff707d', 2);
  });
  c.restore();
}

const codeStart = 3.45;
function cards(t){
  const progress = ease(t, codeStart, 1.66);
  if (progress < 1) {
    c.save();
    if (progress > 0) {
      c.beginPath();
      c.rect(0, 77 + 406 * progress, 960, 540);
      c.clip();
    }
    drawCards(t);
    c.restore();
  }
  if (progress > 0) codePanel(progress);
}
function drawCards(t){
  t*=1.23;
  const panel=ease(t,1.2,1.38);
  group(480,280,.95+.05*panel,panel,()=>slab(0,0,592,406,40));
  // All coordinates below use the 343-point product card from the kit.
  group(480,280,1.5,1,()=>{
    const orderY=-55,productY=75;
    fade(panel,()=>{
      box(0,orderY,343,130,16,light);
      box(0,productY,343,94,16,light);
    });
    function atom(startX,startY,x,y,delay,scale,draw){
      const slot=[28,110,193].indexOf(startX);
      const join=ease(t,0,.75);
      const enter=slot<0?ease(t,.18+delay*.59,.63):1;
      if(slot>=0 && t<.75){
        const origin=(slot-1)*214/1.5;
        const size=lerp(178/(46*1.5),scale,join);
        group(lerp(origin,startX,join),lerp(-4/1.5,startY,join),size,1,
          ()=>action(['chat','star','info'][slot],join));
        return;
      }
      const p=ease(t,.96+delay,1.29);
      const bob=join*(1-p)*Math.sin(t*2.3+delay*12)*2.8;
      const X=lerp(startX,x,p),Y=lerp(startY,y,p)+bob;
      group(X,Y,lerp(scale,1,p)*(.62+.38*enter),enter,draw);
    }
    atom(-182,-105,-155.5,orderY-29,.18,1.26,()=>{
      text('Заказ от 11 июня',0,-19,16,700,ink,'left');
      text('№ 0006786886690',0,0,12,400,ink,'left');
    });
    atom(192,-119,121.5,orderY-34,.27,1.5,()=>tag('Оплатить',68,red));
    atom(-225,-46,-125.5,orderY+20,.01,1.06,()=>img('boots',0,0,60));
    atom(-135,-49,-87.5,orderY+7,.09,1.39,()=>{
      text('128 499 ¥',0,0,14,700,ink,'left');
      text('2 товара',0,19,13,400,ink,'left');
    });
    atom(28,-60,24.5,orderY+20,.32,1.37,()=>action('chat'));
    atom(110,-60,78.5,orderY+20,.36,1.37,()=>action('star'));
    atom(193,-60,132.5,orderY+20,.39,1.37,()=>action('info'));
    atom(-221,80,-120.5,productY,.62,1.06,()=>img('boots',0,0,70));
    atom(-99,36,-39,productY-24,.39,1.38,()=>tag('Отгружен',69,blue));
    atom(-130,86,-73.5,productY+5,.52,1.46,()=>text('Мартинсы чёрные',0,0,14,500,ink,'left'));
    atom(-129,120,-73.5,productY+27,.62,1.32,()=>text('9942444396',0,0,14,400,'#999999','left'));
    atom(147,108,123.5,productY+24,.32,1.57,()=>tag('128 499 ¥',64,white,ink));
    atom(205,33,145.5,productY-25,.69,1.75,()=>choice(0,0,1,0));
  });
}
const chapters=[
  [0,'Цвет и размер кнопки',buttons],[5.2,'Способ доставки',controls],
  [8.3,'Поля ввода',fields],[11.8,'Пароль',password],[14,'Загрузка файла',upload],
  [15.9,'Количество и избранное',quantity],[18.4,'Иконки',icons],[22.15,'Сборка карточек',cards]
];
function frame(t) {
  const loopAt=duration-.32;
  c.drawImage(back,0,0,960,height);
  for(const [i,[start,title,scene]] of [...chapters,[loopAt,...chapters[0].slice(1)]].entries()){
    const end=chapters[i+1]?.[0]??(i===chapters.length?duration+5.2:loopAt);
    if(t<start-.32||t>end+.32)continue;
    const v=(i===0?1:ease(t,start-.32,.64))+ease(t,end-.32,.64);
    const off=v-1;
    const shared=scene===icons&&off>=0 || scene===cards&&off<=0;
    c.save();
    if (cover) {
      const zoom = scene === cards || scene === icons ? 1.14 : 1.33;
      c.translate(480,370);
      c.scale(zoom,zoom);
      c.translate(-480,-270);
    }
    if(shared && (scene===icons?t<end:t>=start))scene(t-start);
    if(!shared)group(480-980*off,270,1-.12*Math.sin(Math.PI*v)**2,1,()=>{
      c.translate(-480,-270);scene(i===chapters.length?t-duration:t-start);
    });
    c.restore();
    const heading = scene === cards ? 1 - ease(t - start, codeStart, .32) : 1;
    const a = heading * clamp(1.55 - 3.1 * Math.abs(off));
    fade(a,()=>text(title,925,40-off*26,19,500,'#626b78','right'));
  }
}
async function main(){
  await assets();
  const previews=process.argv.slice(2);
  if(previews.length){
    previews.forEach((s,i)=>{
      frame(+s);fs.writeFileSync('shot'+i+'.png',film.toBuffer('image/png'));
    });
    return;
  }
  frame(25.25);
  fs.writeFileSync(output+'.jpg',film.toBuffer('image/jpeg',93));
  const ff=spawn(process.env.FFMPEG||'ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba',
    '-s',film.width+'x'+film.height,'-r',String(fps),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','15',
    '-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709',
    '-color_primaries','bt709','-movflags','+faststart',output+'.mp4'],{stdio:['pipe','inherit','inherit']});
  const done=once(ff,'close');
  for(let i=0;i<duration*fps;i++){
    frame(i/fps);
    if(!ff.stdin.write(film.data()))await once(ff.stdin,'drain');
    if(!(i%300))console.log(i/fps+' s');
  }
  ff.stdin.end();
  if((await done)[0]!==0)throw Error('Film encoding failed');
}
main().catch(err=>{console.error(err);process.exitCode=1});
