// Draws Khulna as dots: size and colour show how much hotter each spot was than the countryside.
{
const H=window.KHULNA_HEAT, root=document.documentElement, box=document.querySelector('.strip');
const zones={day:[5.20,3.61,2.10,0.85,-1.45],night:[0.40,-0.03,-0.08,-0.06,1.02]};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=v=>(v>0?'+':v<0?'\u2212':'')+Math.abs(v).toFixed(2)+' °C';
let time='day'; try{time=sessionStorage.getItem('time')||'day'}catch(e){}
let p=time==='night'?1:0, raf=0;
const buttons=[...document.querySelectorAll('.time button')], nums=[...document.querySelectorAll('[data-zone]')];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rampAt=(ramp,t)=>{const x=Math.min(.9999,Math.max(0,t))*(ramp.length-1),i=x|0;return mix(ramp[i],ramp[i+1],x-i)};
const DAY=[[214,160,186],[226,122,132],[214,66,74],[176,22,64],[116,12,62],[62,8,52]];
const NIGHT=[[92,78,168],[196,140,190],[255,166,128],[255,190,140],[255,214,170],[255,235,214]];
let cells=null, cv, cx;
if(H&&box){
  cv=box.querySelector('canvas'); cx=cv.getContext('2d');
  const dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)), D=dec(H.day), N=dec(H.night);
  const dayT=v=>31.5+(v-3)/252*10.5, nightT=v=>24+(v-3)/252*3;
  cells=[];
  for(let y=0;y<H.h;y++)for(let x=0;x<H.w;x++){const i=y*H.w+x,d=D[i],n=N[i]; if(!d)continue;
    cells.push({x,y,water:d===1,none:d===2,dt:d>2?dayT(d):null,nt:n>2?nightT(n):null,da:d>2?dayT(d)-33.86:0,na:n>2?nightT(n)-25.24:0})}
  const BINS=26;
  const draw=()=>{
    const r=cv.getBoundingClientRect(), q=Math.min(2,devicePixelRatio||1), w=Math.round(r.width*q), h=Math.round(r.width*H.h/H.w*q);
    if(!w)return; if(cv.width!==w){cv.width=w;cv.height=h}
    cx.clearRect(0,0,w,h); const s=w/H.w, river=mix([31,111,178],[143,188,255],p), paths=new Map();
    const add=(key,x,y,rad)=>{let P=paths.get(key);if(!P)paths.set(key,P=new Path2D());P.moveTo(x+rad,y);P.arc(x,y,rad,0,6.2832)};
    for(const c of cells){const X=(c.x+.5)*s,Y=(c.y+.5)*s;
      if(c.water){add('w',X,Y,s*.56);continue}
      const a=c.da+(c.na-c.da)*p, t=Math.max(0,Math.min(1,(a+1)/8));
      add(Math.round(t*BINS),X,Y,s*(.2+.42*Math.sqrt(t)))}
    for(const [k,P] of paths){const col=k==='w'?river:mix(rampAt(DAY,k/BINS),rampAt(NIGHT,k/BINS),p);cx.fillStyle=`rgb(${col.map(Math.round)})`;cx.fill(P)}
  };
  box.redraw=draw; new ResizeObserver(draw).observe(cv);
  const tip=box.querySelector('.tip');
  const show=e=>{const r=cv.getBoundingClientRect(),b=box.getBoundingClientRect(),s=r.width/H.w,x=(e.clientX-r.left)/s-.5,y=(e.clientY-r.top)/s-.5;
    let best=null,bd=6;for(const c of cells){const d=Math.hypot(c.x-x,c.y-y);if(d<bd){bd=d;best=c}}
    if(!best){tip.hidden=true;return}
    const t=time==='day'?best.dt:best.nt,a=time==='day'?best.da:best.na;
    tip.textContent=best.water?'Water: '+(time==='day'?'1.5 °C cooler than the countryside':'1.0 °C warmer than the countryside'):t==null?'No reading here':`About ${t.toFixed(1)} °C, ${a>=0?'+':'\u2212'}${Math.abs(a).toFixed(1)} against the countryside`;
    tip.hidden=false; const half=tip.offsetWidth/2, left=e.clientX-b.left; tip.style.left=Math.max(half,Math.min(b.width-half,left))+'px'; tip.style.top=(e.clientY-b.top)+'px'};
  cv.addEventListener('pointermove',show);cv.addEventListener('pointerdown',show);cv.addEventListener('pointerleave',()=>tip.hidden=true);addEventListener('keydown',e=>{if(e.key==='Escape')tip.hidden=true});
}
const paint=()=>{box&&box.redraw&&box.redraw();nums.forEach(n=>{const i=+n.dataset.zone;n.textContent=fmt(zones.day[i]+(zones.night[i]-zones.day[i])*p)})};
const set=(t,quick)=>{time=t;root.dataset.time=t;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.value===t)));
  document.querySelectorAll('[data-day]').forEach(e=>e.textContent=e.dataset[t]);
  try{sessionStorage.setItem('time',t)}catch(e){}
  const said=document.querySelector('#said');
  if(said&&!quick)said.textContent=(t==='day'?'Morning':'Night')+' readings: '+nums.map(n=>n.nextElementSibling.textContent+' '+fmt(zones[t][+n.dataset.zone])).join(', ');
  const to=t==='night'?1:0,from=p,t0=performance.now();cancelAnimationFrame(raf);
  if(quick||calm){p=to;paint();return}
  const step=now=>{const k=Math.min(1,(now-t0)/900);p=from+(to-from)*(k<.5?2*k*k:1-((-2*k+2)**2)/2);paint();if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
buttons.forEach(b=>b.addEventListener('click',()=>set(b.value)));
set(time,true);
}
