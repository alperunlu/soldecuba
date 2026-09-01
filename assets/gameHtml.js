export default `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>SOL DE CUBA — Light Up Cuba</title>
<style>
:root{
  --ink:#101E27;
  --ink2:#1B3140;
  --sea:#0E7C9B;
  --palm:#2E7D32;
  --sun:#FFC847;
  --coral:#E8503A;
  --sand:#F2E3C2;
  --mint:#7FD1C1;
  --line:rgba(255,255,255,.14);
  /* Ships with the OS: no network request, works offline, no privacy disclosure.
     Display weight comes from 900 (SF Pro Black on iOS), not a second family. */
  --font:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
html,body{margin:0;height:100%;overflow:hidden;background:var(--ink);
  font-family:var(--font);color:var(--sand);
  user-select:none;-webkit-user-select:none;touch-action:none;}
canvas{display:block;position:fixed;inset:0;}

.disp{font-family:var(--font);font-weight:900;letter-spacing:.01em;}

/* ---------- HUD ---------- */
#hud{position:fixed;inset:0;pointer-events:none;display:flex;flex-direction:column;
  padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);}

#top{margin:8px 8px 0;background:linear-gradient(180deg,#16293580,#162935e0);
  border:2px solid var(--line);border-radius:10px;backdrop-filter:blur(6px);
  padding:7px 8px;pointer-events:auto;}
/* Nothing here may wrap: once the day hit two digits the clock used to wrap
   inside its own cell and stretch the whole row, flipping back and forth every
   in-game hour as the digit widths changed. */
#stats{display:flex;gap:4px;flex-wrap:nowrap;align-items:stretch;}
.stat{flex:1 1 0;min-width:0;overflow:hidden;background:#0b161ec7;border-radius:7px;padding:5px 5px;
  border-left:3px solid var(--v,var(--sun));}
.stat:nth-child(1){flex-grow:1.2}   /* Peso and Day carry two values each, */
.stat:nth-child(5){flex-grow:1.25}  /* so give them a little more room */
.stat .k{font-size:8px;text-transform:uppercase;letter-spacing:.08em;opacity:.62;font-weight:700;}
.stat .n{font-size:13px;line-height:1.15;margin-top:1px;white-space:nowrap;font-variant-numeric:tabular-nums;}
.stat .n small{font-size:7.5px;opacity:.55;font-weight:600;}

#bars{display:flex;gap:6px;margin-top:6px;align-items:flex-end;}
.gauge{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0;}
.gauge b{font-size:7.5px;letter-spacing:.08em;font-weight:700;text-transform:uppercase;
  color:#fff;opacity:.78;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.bar{height:7px;background:#0b161e;border-radius:99px;overflow:hidden;position:relative;}
.bar i{position:absolute;inset:0 100% 0 0;border-radius:99px;transition:right .3s;}

/* ---------- ticker / toasts ---------- */
#toasts{pointer-events:none;margin:8px auto 0;display:flex;flex-direction:column;gap:5px;align-items:center;width:100%;padding:0 10px;}
.toast{pointer-events:none;background:var(--tb,#101E27ee);border:2px solid var(--tc,var(--sun));
  color:var(--tc,var(--sun));padding:5px 12px;border-radius:99px;font-size:11.5px;font-weight:700;
  animation:pop .3s cubic-bezier(.2,1.6,.4,1);max-width:92%;text-align:center;}
@keyframes pop{from{transform:translateY(-8px) scale(.9);opacity:0}}

/* ---------- bottom ---------- */
#bottom{margin-top:auto;padding:0 8px 8px;pointer-events:auto;}
#tip{font-size:10.5px;opacity:.75;text-align:center;margin-bottom:6px;min-height:13px;font-weight:600;}
#dock{display:flex;gap:6px;overflow-x:auto;padding:2px;scrollbar-width:none;}
#dock::-webkit-scrollbar{display:none}
.card{flex:1 1 0;min-width:0;max-width:96px;background:linear-gradient(180deg,#1c333fdd,#0e1b23ee);
  border:2px solid var(--line);border-radius:10px;padding:6px 5px;text-align:center;
  transition:transform .1s,border-color .15s;cursor:pointer;}
.card:active{transform:scale(.94)}
.card.on{border-color:var(--c);background:linear-gradient(180deg,var(--c),#0e1b23);}
.card.no{opacity:.4}
.card .ic{height:26px;display:flex;align-items:center;justify-content:center;}
.card .ic svg{width:26px;height:26px}
.card .nm{font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.02em;margin-top:2px;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.card .ct{font-size:9.5px;font-weight:700;color:var(--sun);margin-top:1px}
.card.on .ct{color:#fff}
.card .sub{font-size:7.5px;opacity:.6;font-weight:600}

#zoom{position:fixed;right:8px;bottom:calc(112px + env(safe-area-inset-bottom));display:flex;
  flex-direction:column;gap:5px;pointer-events:auto;}
#zoom button{width:34px;height:34px;border-radius:9px;border:2px solid var(--line);
  background:#101E27cc;color:var(--sand);font-size:16px;font-family:var(--font);font-weight:900;backdrop-filter:blur(4px);}

/* ---------- modal ---------- */
#modal{position:fixed;inset:0;background:#050d12e8;display:flex;align-items:center;justify-content:center;
  padding:18px;pointer-events:auto;z-index:5;}
#modal.hide{display:none}
.sheet{max-width:400px;width:100%;background:var(--ink);border:3px solid var(--sun);border-radius:16px;
  padding:20px 18px;text-align:center;max-height:88vh;overflow:auto;}
.sheet h1{font-family:var(--font);font-weight:900;font-size:30px;margin:0;line-height:.95;letter-spacing:-.02em;}
.sheet h1 em{font-style:normal;color:var(--coral)}
.sheet .flag{display:flex;gap:3px;justify-content:center;margin-bottom:12px}
.sheet .flag i{width:22px;height:5px;border-radius:99px}
.sheet p{font-size:12.5px;line-height:1.55;opacity:.85;margin:10px 0}
.sheet ul{text-align:left;font-size:12px;line-height:1.6;padding-left:16px;margin:10px 0;opacity:.9}
.sheet b{color:var(--sun)}
.go{margin-top:14px;width:100%;padding:13px;border:0;border-radius:11px;background:var(--coral);
  color:#fff;font-family:var(--font);font-weight:900;font-size:15px;letter-spacing:.06em;text-transform:uppercase;}
.go:active{transform:scale(.97)}
</style>
</head>
<body>
<canvas id="c"></canvas>

<div id="hud">
  <div id="top">
    <div id="stats">
      <div class="stat" style="--v:var(--sun)"><div class="k">Peso</div><div class="n disp" id="sPeso">500</div></div>
      <div class="stat" style="--v:var(--mint)"><div class="k">Supply</div><div class="n disp" id="sProd">0<small> MW</small></div></div>
      <div class="stat" style="--v:var(--coral)"><div class="k">Demand</div><div class="n disp" id="sDem">0<small> MW</small></div></div>
      <div class="stat" style="--v:#9BD3E8"><div class="k">People</div><div class="n disp" id="sPop">0</div></div>
      <div class="stat" style="--v:#C8A2FF"><div class="k">Day</div><div class="n disp" id="sDay">1<small> 06:00</small></div></div>
    </div>
    <div id="bars">
      <div class="gauge"><b id="tHap">HAPPINESS 50%</b><div class="bar"><i id="bHap" style="background:var(--sun)"></i></div></div>
      <div class="gauge"><b id="tRen">GREEN 0%</b><div class="bar"><i id="bRen" style="background:var(--mint)"></i></div></div>
      <div class="gauge" style="flex:.62"><b id="tBat">BATTERY 0%</b><div class="bar"><i id="bBat" style="background:#9BD3E8"></i></div></div>
    </div>
  </div>

  <div id="toasts"></div>

  <div id="bottom">
    <div id="tip"></div>
    <div id="dock"></div>
  </div>
</div>

<div id="zoom">
  <button id="mute" aria-label="Sound">🔊</button>
  <button id="zin" aria-label="Zoom in">+</button><button id="zout" aria-label="Zoom out">−</button>
</div>

<div id="modal">
  <div class="sheet" id="sheet"></div>
</div>

<script>
(()=>{
'use strict';
/* ============================================================
   SOL DE CUBA — isometric renewable energy RTS
   ============================================================ */
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const fmt=n=>Math.round(n).toLocaleString('en-US');
// Compact form for the two HUD counters that can run into six digits.
const fmtShort=n=> n<10000 ? fmt(n)
  : n<1e6 ? (n/1000).toFixed(n<1e5?1:0)+'k'
  : (n/1e6).toFixed(1)+'M';

const cv=document.getElementById('c'); const rawCtx=cv.getContext('2d'); let ctx=rawCtx;
let DPR=1,W=0,H=0;

/* ---------- map ---------- */
const MW=22, MH=22, TW=64, TH=32;
const T={
  deep :{z:0 ,top:'#0a5f7d',l:'#084a61',r:'#063d51',land:0},
  sea  :{z:0 ,top:'#1090b4',l:'#0c7292',r:'#0a6180',land:0},
  reef :{z:1 ,top:'#3fc0cf',l:'#2a9aab',r:'#238795',land:0},
  sand :{z:5 ,top:'#f0dfae',l:'#cfbb85',r:'#bda874',land:1},
  grass:{z:9 ,top:'#69b04a',l:'#4e8c38',r:'#427a2f',land:1},
  cane :{z:9 ,top:'#a8c93f',l:'#84a02f',r:'#728c28',land:1},
  jung :{z:11,top:'#2f8340',l:'#226431',r:'#1c5629',land:2},
  hill :{z:19,top:'#8fa04f',l:'#6c7a3b',r:'#5c6832',land:1},
  mount:{z:30,top:'#9a8f7e',l:'#786f61',r:'#665e51',land:2},
};
let map=[], props=[], order=[];
const hex2rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
for(const k in T){const d=T[k];d.cTop=hex2rgb(d.top);d.cL=hex2rgb(d.l);d.cR=hex2rgb(d.r);}

function noise2(scale){
  const gw=Math.ceil(MW/scale)+3, gh=Math.ceil(MH/scale)+3, g=[];
  for(let j=0;j<gh;j++){const r=[];for(let i=0;i<gw;i++)r.push(Math.random());g.push(r);}
  return (x,y)=>{
    const fx=x/scale+1, fy=y/scale+1;
    const i=Math.floor(fx), j=Math.floor(fy), tx=fx-i, ty=fy-j;
    const sx=tx*tx*(3-2*tx), sy=ty*ty*(3-2*ty);
    return lerp(lerp(g[j][i],g[j][i+1],sx), lerp(g[j+1][i],g[j+1][i+1],sx), sy);
  };
}

function genIsland(){
  const n1=noise2(4.2), n2=noise2(2.1), nj=noise2(3.0);
  const cx=(MW-1)/2, cy=(MH-1)/2;
  map=[];props=[];
  for(let y=0;y<MH;y++){
    const row=[];
    for(let x=0;x<MW;x++){
      const dx=x-cx, dy=y-cy;
      const U=(dx-dy)/2, V=(dx+dy)/2;          // horizontal/vertical screen axes
      const d=Math.sqrt((U/9.6)**2+(V/3.9)**2); // long and thin like Cuba
      const h=1-d + (n1(x,y)-.5)*.62 + (n2(x,y)-.5)*.22;
      let t;
      if(h<-0.10) t='deep';
      else if(h<0.05) t='sea';
      else if(h<0.11) t='reef';
      else if(h<0.20) t='sand';
      else if(h<0.66) t=(nj(x,y)>0.60)?'jung':(nj(x,y)<0.34?'cane':'grass');
      else if(h<0.84) t='hill';
      else t='mount';
      row.push({t,x,y,b:null,h});
    }
    map.push(row);
  }
  order.length=0;
  for(let d=0;d<MW+MH-1;d++) for(let x=Math.max(0,d-MH+1);x<Math.min(MW,d+1);x++) order.push(map[d-x][x]);
  // coastline detection + palm/decor
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    const c=map[y][x];
    c.coast=false;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const n=at(x+dx,y+dy);
      if(!n||!T[n.t].land){c.coast=true;break;}
    }
    // how enclosed the tile is by taller ground -- cheap ambient occlusion
    let occ=0;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
      const n=at(x+dx,y+dy); if(n&&T[n.t].z>T[c.t].z) occ+=Math.min(3,(T[n.t].z-T[c.t].z)/7);
    }
    c.ao=clamp(1-occ*.055,.70,1);
    // water that touches land gets a surf line
    c.shore=false;
    if(!T[c.t].land) for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const n=at(x+dx,y+dy); if(n&&T[n.t].land){c.shore=true;break;}
    }
    c.depth=(x+y)/(MW+MH-2);                       // 0 far horizon .. 1 near camera
    // a side face is only visible when the tile in front of it is lower
    const fl=at(x,y+1), fr=at(x+1,y);
    c.needL=!fl||T[fl.t].z<T[c.t].z;
    c.needR=!fr||T[fr.t].z<T[c.t].z;
    if(c.t==='jung'&&Math.random()<.85) props.push({x,y,k:'palm',s:rnd(.8,1.15),o:rnd(-8,8)});
    else if(c.t==='sand'&&c.coast&&Math.random()<.25) props.push({x,y,k:'palm',s:rnd(.7,1),o:rnd(-8,8)});
    else if(c.t==='mount'&&Math.random()<.3) props.push({x,y,k:'rock',s:rnd(.8,1.2),o:rnd(-6,6)});
    else if(c.t==='cane'&&Math.random()<.9) props.push({x,y,k:'cane',s:1,o:0});
  }
}
const at=(x,y)=>(x<0||y<0||x>=MW||y>=MH)?null:map[y][x];
const land=c=>c&&T[c.t].land>0;

/* ---------- buildings ---------- */
const DEFS={
  solar :{nm:'Solar',   sub:'Panel',   cost:130, c:'#f0b429', peak:4,  info:'Produces by day. +15% on sand (no shade), +10% on hills.'},
  wind  :{nm:'Wind',    sub:'Turbine', cost:245, c:'#7FD1C1', peak:7,  info:'+30% on coast, +35% on hills/mountains. Adjacent turbines reduce each other.'},
  batt  :{nm:'Battery', sub:'Storage', cost:200, c:'#9BD3E8', cap:45,  info:'Stores surplus by day, feeds cities at night.'},
  tree  :{nm:'Palm',    sub:'Park',    cost:45,  c:'#2E7D32', peak:0,  info:'Absorbs pollution, makes people happy.'},
  sell  :{nm:'Demolish',sub:'50% refund',cost:0, c:'#E8503A', info:'Removes a building. Tearing down a diesel plant makes people very happy.'},
};
const NAMES=['La Habana','Viñales','Trinidad','Cienfuegos','Santiago','Varadero','Baracoa','Camagüey','Holguín','Matanzas','Remedios','Gibara'];

/* ---------- chapters ---------- */
const CHAPTERS=[
  {name:'Puerto Vista', flavor:'A small coastal town, dark and diesel-choked. A gentle start to prove clean energy works.',
   startPeso:500, startVillages:3, startDiesels:2, targetHappy:90, targetGreen:.95, maxDiesels:0,
   eventMods:{stormMul:1, demandMul:1}},
  {name:'Bahía Verde', flavor:'A busier bay with more mouths to feed. Demand is rising and the storms come sooner.',
   startPeso:450, startVillages:4, startDiesels:3, targetHappy:92, targetGreen:.96, maxDiesels:0,
   eventMods:{stormMul:.85, demandMul:1.15}},
  {name:'Sierra Alta', flavor:'High in the hills, the wind is fierce and so are the hurricanes. Build wisely.',
   startPeso:400, startVillages:4, startDiesels:3, targetHappy:94, targetGreen:.97, maxDiesels:0,
   eventMods:{stormMul:.7, demandMul:1.25}},
  {name:'Habana Libre', flavor:'The capital. Every soul on the island is watching — light it up for good.',
   startPeso:350, startVillages:5, startDiesels:4, targetHappy:96, targetGreen:.98, maxDiesels:0,
   eventMods:{stormMul:.55, demandMul:1.4}},
];
const curMods=()=>(CHAPTERS[G.chapter]||CHAPTERS[CHAPTERS.length-1]).eventMods;

/* ---------- game state ---------- */
const G={
  peso:500, hour:6, day:1, speed:1,
  happy:50, pollution:0, battery:0,
  villages:[], diesels:[], builds:[],
  wind:.5, windT:0, cloud:.15, cloudT:0,
  storm:0, stormNext:rnd(90,150),
  prod:0, dem:0, ren:0, greenDay:.0,
  dayGreen:{g:0,t:0},
  tool:'solar', won:false, started:false,
  nameI:0, blackout:0,
  chapter:0, chapterUnlocked:0, mode:'campaign', campaignDone:false,
  endlessScore:0, endlessBest:0,
};

function loadProgress(){
  try{
    const raw=localStorage.getItem('soldecuba.progress');
    if(!raw) return;
    const p=JSON.parse(raw);
    G.chapterUnlocked=clamp(p.chapterUnlocked|0,0,CHAPTERS.length-1);
    G.chapter=G.chapterUnlocked;
    G.endlessBest=p.endlessBest|0;
    G.campaignDone=!!p.campaignDone;
    // The campaign is over: come back into Endless, not the last chapter again.
    if(G.campaignDone) G.mode='endless';
  }catch(e){}
}
function saveProgress(){
  try{
    localStorage.setItem('soldecuba.progress', JSON.stringify({
      chapterUnlocked:G.chapterUnlocked, endlessBest:G.endlessBest,
      campaignDone:G.campaignDone,
    }));
  }catch(e){}
}

function spawnVillage(){
  // far apart, on flat ground
  let best=null,bs=-1;
  for(let k=0;k<400;k++){
    const x=ri(1,MW-2), y=ri(1,MH-2), c=at(x,y);
    if(!c||c.b||(c.t!=='grass'&&c.t!=='cane'&&c.t!=='sand')) continue;
    let dmin=99;
    for(const v of G.villages) dmin=Math.min(dmin,Math.hypot(v.x-x,v.y-y));
    if(dmin>bs){bs=dmin;best={x,y};}
  }
  if(!best) return null;
  const c=at(best.x,best.y);
  const v={x:best.x,y:best.y,pop:ri(7,11),name:NAMES[G.nameI++%NAMES.length],lit:1,k:'village'};
  c.b=v; G.villages.push(v); return v;
}
function spawnDiesel(){
  let best=null,bs=-1;
  for(let k=0;k<400;k++){
    const x=ri(1,MW-2), y=ri(1,MH-2), c=at(x,y);
    if(!c||c.b||!land(c)||c.t==='jung'||c.t==='mount') continue;
    let d=99; for(const v of G.villages) d=Math.min(d,Math.hypot(v.x-x,v.y-y));
    const s=(d>1.5&&d<5)?d:-1;
    if(s>bs){bs=s;best={x,y};}
  }
  if(!best){
    for(let y=1;y<MH-1&&!best;y++)for(let x=1;x<MW-1&&!best;x++){
      const c=at(x,y); if(c&&!c.b&&land(c)&&c.t!=='jung') best={x,y};
    }
  }
  if(!best) return;
  const c=at(best.x,best.y);
  const b={x:best.x,y:best.y,k:'diesel',mw:0,smoke:0};
  c.b=b; G.diesels.push(b);
}

function newGame(){
  // regenerate until a habitable island appears
  for(let tries=0;tries<40;tries++){
    genIsland();
    let ok=0;
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const t=map[y][x].t;if(t==='grass'||t==='cane'||t==='sand')ok++;}
    if(ok>=60) break;
  }
  const ch=CHAPTERS[G.chapter]||CHAPTERS[CHAPTERS.length-1];
  G.peso=ch.startPeso;G.hour=6;G.day=1;G.happy=50;G.pollution=0;G.battery=0;
  G.villages=[];G.diesels=[];G.builds=[];G.nameI=0;G.won=false;G.blackout=0;
  G.dayGreen={g:0,t:0};G.greenDay=0;G.storm=0;G.stormNext=rnd(90,150)*curMods().stormMul;
  for(let i=0;i<ch.startVillages;i++) spawnVillage();
  for(let i=0;i<ch.startDiesels;i++) spawnDiesel();
  centerCam();
}

/* ---------- camera ---------- */
const cam={x:0,y:0,s:1};
function centerCam(){
  // Frame the land, not the whole map diamond -- the ocean border is filler --
  // into the band left between the HUD and the dock.
  let minU=1e9,maxU=-1e9,minV=1e9,maxV=-1e9,any=false;
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    if(!land(map[y][x])) continue;
    any=true;
    const u=(x-y)*TW/2, v=(x+y)*TH/2;
    if(u<minU)minU=u; if(u>maxU)maxU=u;
    if(v<minV)minV=v; if(v>maxV)maxV=v;
  }
  if(!any){ maxU=(MW+MH)*TW/4; minU=-maxU; minV=0; maxV=(MW+MH)*TH/2; }
  const top=($('top')?$('top').offsetHeight:96)+14;
  const bot=($('bottom')?$('bottom').offsetHeight:112)+10;
  const availW=Math.max(160,W-14), availH=Math.max(200,H-top-bot);
  const spanU=(maxU-minU)+TW*1.5, spanV=(maxV-minV)+TH*4; // pad: tile depth + town labels
  // Never shrink below a tappable tile size -- a long, thin Cuba will not fit a
  // phone width at a playable zoom, so it pans instead (and stays land-centred).
  cam.s=clamp(Math.min(availW/spanU, availH/spanV), .44, 1.15);
  cam.ts=cam.s;
  cam.x=W/2-(minU+maxU)/2*cam.s;
  cam.y=top+availH/2-(minV+maxV)/2*cam.s;
}
function iso(x,y){ return {x:cam.x+(x-y)*TW/2*cam.s, y:cam.y+(x+y)*TH/2*cam.s}; }
function pickTile(px,py){
  for(let s=MW+MH-2;s>=0;s--){
    for(let x=Math.min(s,MW-1);x>=0;x--){
      const y=s-x; if(y<0||y>=MH) continue;
      const c=map[y][x], p=iso(x,y), z=zOf(c)*cam.s;
      const cxp=p.x, cyp=p.y+TH/2*cam.s-z;
      const dx=Math.abs(px-cxp)/(TW/2*cam.s), dy=Math.abs(py-cyp)/(TH/2*cam.s);
      if(dx+dy<=1) return c;
    }
  }
  return null;
}
function zOf(c){
  if(T[c.t].land) return T[c.t].z;
  return T[c.t].z + Math.sin(now/560 + (c.x+c.y)*.8)*1.6;
}

/* ---------- placement rules ---------- */
function canBuild(c,tool){
  if(!c) return {ok:false,why:'—'};
  if(tool==='sell'){
    if(!c.b) return {ok:false,why:'No building here'};
    if(c.b.k==='village') return {ok:false,why:"Can't demolish a city!"};
    return {ok:true,why:c.b.k==='diesel'?'Shut down diesel':'Demolish for 50% refund'};
  }
  if(!land(c)) return {ok:false,why:"Can't build on water"};
  if(c.b) return {ok:false,why:'Occupied'};
  if(tool!=='tree'&&(c.t==='jung')) return {ok:false,why:"Don't touch the jungle"};
  if(tool==='tree'&&(c.t==='mount'||c.t==='hill')) return {ok:false,why:"Palm won't grow here"};
  const d=DEFS[tool];
  if(G.peso<d.cost) return {ok:false,why:'Not enough pesos'};
  return {ok:true,why:''};
}
function solarFactor(c){
  let f=1;
  if(c.t==='sand') f+=.15;
  if(c.t==='hill'||c.t==='mount') f+=.10;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
    const n=at(c.x+dx,c.y+dy); if(n&&n.t==='jung') f-=.05;
  }
  return clamp(f,.5,1.4);
}
function windFactor(c){
  let f=1;
  if(c.coast) f+=.30;
  if(c.t==='hill') f+=.20;
  if(c.t==='mount') f+=.35;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
    const n=at(c.x+dx,c.y+dy); if(n&&n.b&&n.b.k==='wind') f-=.16;
  }
  return clamp(f,.35,1.7);
}
function build(c){
  const t=G.tool, chk=canBuild(c,t);
  if(!chk.ok){ toast(chk.why||'Not allowed','#E8503A'); beep(160,.06); return; }
  if(t==='sell'){
    const wasD=c.b.k==='diesel';
    if(wasD){
      G.diesels=G.diesels.filter(d=>d!==c.b);
      G.happy=clamp(G.happy+7,0,100);
      toast('Diesel plant shut down! Air is clearing 🌬️','#7FD1C1');
      burst(c,'🎉',7);
    }else{
      G.peso+=Math.round(DEFS[c.b.k].cost*.5);
      G.builds=G.builds.filter(b=>b!==c.b);
      popup(c,'+'+Math.round(DEFS[c.b.k].cost*.5)+'₱','#FFC847');
      dust(c,9,'#a89a80');
      toast('Demolished, half refunded','#FFC847');
    }
    c.b=null; beep(300,.05); render(); return;
  }
  const d=DEFS[t];
  G.peso-=d.cost;
  const b={x:c.x,y:c.y,k:t,spin:rnd(0,6.3),out:0,eff:t==='wind'?windFactor(c):t==='solar'?solarFactor(c):1,age:0,grow:0};
  c.b=b; G.builds.push(b);
  sfxPlace();
  ring(c, DEFS[t].c); dust(c,7);
  burst(c, t==='wind'?'💨':t==='solar'?'☀️':t==='batt'?'🔋':'🌴',3);
  if(t==='wind'&&b.eff>1.35) toast('Great wind spot! +%'+Math.round((b.eff-1)*100),'#7FD1C1');
  if(t==='solar'&&b.eff>1.2) toast('Sunny spot! +%'+Math.round((b.eff-1)*100),'#FFC847');
  render();
}

/* ---------- simulation ---------- */
function sunNow(){
  const h=G.hour;
  if(h<5.5||h>18.5) return 0;
  return Math.max(0,Math.sin(Math.PI*(h-5.5)/13))*(1-G.cloud*.75);
}
function tickHour(dt){
  // weather
  G.windT-=dt; if(G.windT<=0){ G.windTarget=rnd(.18,1.0); G.windT=rnd(3,9); }
  G.wind=lerp(G.wind,G.windTarget??.5,dt*.35);
  G.cloudT-=dt; if(G.cloudT<=0){ G.cloudTarget=Math.random()<.3?rnd(.4,.9):rnd(0,.25); G.cloudT=rnd(4,12); }
  G.cloud=lerp(G.cloud,G.cloudTarget??.15,dt*.3);

  // hurricane
  G.stormNext-=dt;
  if(G.stormNext<=0&&G.storm<=0){ G.storm=rnd(4,7); G.stormNext=rnd(110,190)*curMods().stormMul;
    G.shake=1;
    toast('⚠️ HURRICANE INCOMING — turbines stopped!','#E8503A','#3a0f0f'); beep(90,.3); }
  if(G.storm>0){ G.storm-=dt; G.wind=1.6; if(G.storm<=0) toast('Storm cleared ☀️','#7FD1C1'); }
  G.shake=Math.max(0,(G.shake||0)-dt*.55);

  const sun=sunNow();
  // production
  let prod=0;
  for(const b of G.builds){
    if(b.k==='solar'){ b.out=DEFS.solar.peak*b.eff*sun; prod+=b.out; }
    else if(b.k==='wind'){
      const w=G.storm>0?0:clamp((G.wind-.08)*1.15,0,1);
      b.out=DEFS.wind.peak*b.eff*w; prod+=b.out;
      b.spin+=(b.out/DEFS.wind.peak)*dt*22;
    } else b.out=0;
  }
  // demand
  let pop=0; for(const v of G.villages) pop+=v.pop;
  const nightMul=(G.hour<6||G.hour>19)?1.18:1;
  const dem=pop*.42*nightMul*curMods().demandMul + (G.storm>0?pop*.05:0);
  G.prod=prod; G.dem=dem;

  const cap=G.builds.filter(b=>b.k==='batt').length*DEFS.batt.cap;
  const rate=G.builds.filter(b=>b.k==='batt').length*9;
  let net=prod-dem, greenUsed=Math.min(prod,dem), diesel=0;

  if(net>0){ // store surplus
    const store=Math.min(net,rate,cap-G.battery);
    G.battery+=store*dt;
  }else{
    const need=-net;
    const give=Math.min(need,rate,G.battery/Math.max(dt,.001));
    G.battery-=give*dt; greenUsed+=give;
    diesel=need-give;
  }
  G.battery=clamp(G.battery,0,cap);

  // diesel active?
  let dcap=G.diesels.length*16, dUsed=Math.min(diesel,dcap);
  let short=diesel-dUsed;
  let left=dUsed;
  for(const d of G.diesels){ d.mw=Math.min(16,left); left-=d.mw; d.smoke+=d.mw*dt*.1; }
  G.peso-=dUsed*.15*dt;
  G.pollution=clamp(G.pollution+dUsed*.05*dt - G.pollution*.012*dt - treeCount()*.02*dt,0,100);

  // blackout
  G.blackout=lerp(G.blackout, dem>0?clamp(short/dem,0,1):0, dt*.6);
  for(const v of G.villages) v.lit=lerp(v.lit, 1-G.blackout, dt*.8);

  // green ratio (daily)
  G.dayGreen.g+=greenUsed*dt; G.dayGreen.t+=(greenUsed+dUsed)*dt;
  G.ren=G.dayGreen.t>0?G.dayGreen.g/G.dayGreen.t:0;

  // happiness
  const target=clamp(42 + 52*G.ren - .26*G.pollution - 50*G.blackout + Math.min(8,treeCount()*.7), 0, 100);
  G.happy=lerp(G.happy,target,dt*.035);

  // income
  G.peso += pop*.16*(.4+G.happy/100)*dt;

  // clock
  G.hour+=dt;
  if(G.hour>=24){ G.hour-=24; G.day++; endOfDay(); }
}
const treeCount=()=>G.builds.filter(b=>b.k==='tree').length;

function endOfDay(){
  G.greenDay=G.ren;
  let pop=0; for(const v of G.villages) pop+=v.pop;
  if(G.happy>58){
    for(const v of G.villages) if(Math.random()<.6) v.pop=Math.min(34,v.pop+ri(1,2));
  }else if(G.happy<28){
    for(const v of G.villages) if(Math.random()<.4) v.pop=Math.max(4,v.pop-1);
  }
  if(G.happy>66 && G.villages.length<10 && G.day%2===0){
    const v=spawnVillage();
    if(v){ toast('🏘️ New town founded: '+v.name,'#9BD3E8'); }
  }
  if(G.day%3===0 && G.diesels.length){
    toast('Diesel fuel bill paid 💸','#E8503A');
  }
  if(G.villages.length){
    let big=G.villages[0];
    for(const v of G.villages) if(v.pop>big.pop) big=v;
    const take=Math.round(pop*.16*(.4+G.happy/100)*24);
    popup({x:big.x,y:big.y},'+'+fmtShort(take)+'₱','#FFD778');
    sfxCoin();
  }
  // victory / endless scoring
  if(G.mode==='campaign'){
    const ch=CHAPTERS[G.chapter];
    if(!G.won && G.happy>=ch.targetHappy && G.greenDay>=ch.targetGreen && G.diesels.length<=ch.maxDiesels){
      G.won=true; chapterComplete();
    }
  }else if(G.mode==='endless'){
    if(G.happy>=90 && G.greenDay>=.95) G.endlessScore++; else G.endlessScore=0;
    if(G.endlessScore>G.endlessBest){
      G.endlessBest=G.endlessScore; saveProgress();
      toast('🏆 New record: '+G.endlessBest+' days!','#FFC847');
    }
  }
  G.dayGreen={g:0,t:0};
}

/* ---------- effects ---------- */
const fx=[];
function burst(c,txt,n){
  for(let i=0;i<n;i++) fx.push({k:'t',x:c.x,y:c.y,t:txt,life:1,vy:rnd(18,34),dx:rnd(-16,16),s:rnd(.8,1.3)});
}
function ring(c,col){ fx.push({k:'r',x:c.x,y:c.y,life:1,col:col||'#FFE9A8'}); }
function dust(c,n,col){
  for(let i=0;i<n;i++) fx.push({k:'d',x:c.x,y:c.y,life:1,col:col||'#e8dcc0',
    dx:rnd(-20,20),dy:rnd(-4,4),vy:rnd(6,20),s:rnd(1.1,2.6)});
}
function popup(c,txt,col){ fx.push({k:'p',x:c.x,y:c.y,t:txt,col:col||'#FFC847',life:1,vy:26}); }
function drawFx(dt){
  for(let i=fx.length-1;i>=0;i--){
    const f=fx[i];
    f.life-=dt*(f.k==='r'?1.7:f.k==='d'?1.15:.55);
    if(f.life<=0){fx.splice(i,1);continue;}
    const p=iso(f.x,f.y), z=zOf(map[f.y][f.x])*cam.s;
    const bx=p.x, by=p.y+TH/2*cam.s-z;
    const a=clamp(f.life,0,1);
    ctx.globalAlpha=a;
    if(f.k==='r'){                                  // expanding ground ring
      const e=1-f.life;
      ctx.globalAlpha=a*.7;
      ctx.strokeStyle=f.col; ctx.lineWidth=2.2*cam.s;
      dia(bx,by,TW/2*cam.s*(.35+e*.95),TH/2*cam.s*(.35+e*.95));ctx.stroke();
    }else if(f.k==='d'){                            // dust kicked up on placement
      ctx.fillStyle=f.col;
      const e=1-f.life;
      ctx.beginPath();
      ctx.arc(bx+f.dx*cam.s*e, by+f.dy*cam.s-e*f.vy*cam.s, f.s*cam.s*a, 0, 7);
      ctx.fill();
    }else if(f.k==='p'){                            // floating number
      ctx.fillStyle=f.col;
      ctx.font='800 '+(11*cam.s+7)+'px system-ui,-apple-system,sans-serif';
      ctx.textAlign='center';
      ctx.fillText(f.t, bx, by-(1-f.life)*f.vy*2.2);
    }else{
      ctx.font=(13*f.s*cam.s+6)+'px serif'; ctx.textAlign='center';
      ctx.fillText(f.t, bx+f.dx*cam.s, by-(1-f.life)*f.vy*2.4);
    }
    ctx.globalAlpha=1;
  }
}

/* ---------- sound ---------- */
/* Everything is synthesised at runtime: no audio files, so the app stays
   offline and small. The graph is only built on the first user gesture,
   which is what iOS requires. */
const SND={on:true,ready:false,step:0,next:0};
function mkNoise(type,freq,q,gain){
  const A=SND.ac, src=A.createBufferSource();
  src.buffer=SND.noise; src.loop=true;
  const f=A.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q;
  const g=A.createGain(); g.gain.value=gain;
  src.connect(f); f.connect(g); g.connect(SND.amb); src.start();
  return {f,g};
}
function audioInit(){
  if(SND.ready) return;
  try{
    const A=new (window.AudioContext||window.webkitAudioContext)();
    SND.ac=A;
    if(A.state==='suspended') A.resume();
    SND.master=A.createGain(); SND.master.gain.value=SND.on?.9:0; SND.master.connect(A.destination);
    SND.sfx=A.createGain(); SND.sfx.gain.value=.55; SND.sfx.connect(SND.master);
    SND.amb=A.createGain(); SND.amb.gain.value=.9;  SND.amb.connect(SND.master);
    SND.mus=A.createGain(); SND.mus.gain.value=.30; SND.mus.connect(SND.master);
    // one brown-noise buffer, reused for sea, wind and rain
    const len=A.sampleRate*3, buf=A.createBuffer(1,len,A.sampleRate), d=buf.getChannelData(0);
    let v=0;
    for(let i=0;i<len;i++){ const w=Math.random()*2-1; v=(v+.021*w)/1.021; d[i]=v*3.4; }
    SND.noise=buf;
    SND.sea =mkNoise('lowpass',430,.7,.13);
    SND.wind=mkNoise('bandpass',620,1.9,0);
    SND.rain=mkNoise('highpass',1500,.7,0);
    SND.ready=true;
    SND.next=A.currentTime+.2;
  }catch(e){}
}
function audioTick(){
  if(!SND.ready) return;
  const A=SND.ac, t=A.currentTime;
  SND.wind.g.gain.setTargetAtTime(clamp(G.wind,0,1.5)*.085, t, .7);
  SND.wind.f.frequency.setTargetAtTime(420+clamp(G.wind,0,1.5)*820, t, .9);
  SND.rain.g.gain.setTargetAtTime(G.storm>0?.17:0, t, 1.1);
  SND.sea.g.gain.setTargetAtTime(.11+(G.storm>0?.09:0), t, 1.4);
  music();
}
/* a plucked voice */
function pluck(when,freq,dur,gain,type){
  const A=SND.ac, o=A.createOscillator(), g=A.createGain(), f=A.createBiquadFilter();
  o.type=type||'triangle'; o.frequency.value=freq;
  f.type='lowpass'; f.frequency.setValueAtTime(freq*7,when);
  f.frequency.exponentialRampToValueAtTime(Math.max(220,freq*1.6),when+dur);
  g.gain.setValueAtTime(.0001,when);
  g.gain.exponentialRampToValueAtTime(gain,when+.008);
  g.gain.exponentialRampToValueAtTime(.0001,when+dur);
  o.connect(f);f.connect(g);g.connect(SND.mus);
  o.start(when);o.stop(when+dur+.02);
}
function clave(when){
  const A=SND.ac, o=A.createOscillator(), g=A.createGain();
  o.type='sine'; o.frequency.setValueAtTime(2100,when);
  o.frequency.exponentialRampToValueAtTime(1200,when+.05);
  g.gain.setValueAtTime(.22,when);
  g.gain.exponentialRampToValueAtTime(.0001,when+.07);
  o.connect(g);g.connect(SND.mus);o.start(when);o.stop(when+.09);
}
// 3-2 son clave under a sparse pentatonic montuno
const CLAVE=[1,0,0,1,0,0,1,0,0,0,1,0,1,0,0,0];
const PENT=[0,2,4,7,9,12,14,16];
const HZ=n=>261.63*Math.pow(2,n/12);
function music(){
  const A=SND.ac, spb=60/96/2;                    // 96 BPM, eighth notes
  while(SND.next < A.currentTime+.25){
    const st=SND.step%16, bar=Math.floor(SND.step/16);
    if(CLAVE[st]) clave(SND.next);
    if(st%2===0 && Math.random()<.55){
      const deg=PENT[(Math.floor(bar*1.7)+st/2)%PENT.length];
      pluck(SND.next,HZ(deg-12),.42,.10,'triangle');
    }
    if(st===0||st===6) pluck(SND.next,HZ(PENT[bar%4]-24),.55,.13,'sine');
    SND.next+=spb; SND.step++;
  }
}
/* one-shot effects */
function beep(f,d,type='square'){
  if(!SND.ready) return;
  try{
    const A=SND.ac, t=A.currentTime, o=A.createOscillator(), g=A.createGain(), fl=A.createBiquadFilter();
    o.type=type; o.frequency.setValueAtTime(f,t);
    fl.type='lowpass'; fl.frequency.value=Math.max(700,f*4);
    g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(.07,t+.006);
    g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(fl);fl.connect(g);g.connect(SND.sfx);
    o.start(t);o.stop(t+d+.02);
  }catch(e){}
}
function sfxPlace(){
  if(!SND.ready) return;
  const A=SND.ac,t=A.currentTime;
  beep(220,.10,'sine');
  const n=A.createBufferSource(); n.buffer=SND.noise;
  const f=A.createBiquadFilter(); f.type='lowpass'; f.frequency.value=900;
  const g=A.createGain();
  g.gain.setValueAtTime(.20,t); g.gain.exponentialRampToValueAtTime(.0001,t+.16);
  n.connect(f);f.connect(g);g.connect(SND.sfx); n.start(t); n.stop(t+.2);
}
function sfxCoin(){ if(!SND.ready)return;
  const t=SND.ac.currentTime; pluckSfx(t,880,.10); pluckSfx(t+.07,1320,.14); }
function pluckSfx(when,freq,dur){
  const A=SND.ac,o=A.createOscillator(),g=A.createGain();
  o.type='triangle';o.frequency.value=freq;
  g.gain.setValueAtTime(.0001,when);
  g.gain.exponentialRampToValueAtTime(.09,when+.005);
  g.gain.exponentialRampToValueAtTime(.0001,when+dur);
  o.connect(g);g.connect(SND.sfx);o.start(when);o.stop(when+dur+.02);
}
function setMuted(m){
  SND.on=!m;
  if(SND.ready) SND.master.gain.setTargetAtTime(SND.on?.9:0, SND.ac.currentTime, .05);
  const el=$('mute'); if(el) el.textContent=SND.on?'🔊':'🔇';
  try{ localStorage.setItem('soldecuba.muted', m?'1':'0'); }catch(e){}
}

/* ---------- drawing helpers ---------- */
function dia(cx,cy,hw,hh){ ctx.beginPath();ctx.moveTo(cx,cy-hh);ctx.lineTo(cx+hw,cy);ctx.lineTo(cx,cy+hh);ctx.lineTo(cx-hw,cy);ctx.closePath(); }
const SKY=[[0,[7,18,35]],[4.6,[9,22,44]],[6.0,[58,64,112]],[6.9,[196,116,96]],
           [8.2,[36,116,156]],[12,[15,124,166]],[16.5,[22,116,158]],
           [18.2,[214,120,86]],[19.4,[92,62,104]],[20.6,[20,32,66]],
           [22,[8,20,38]],[24,[7,18,35]]];
function skyRGB(h){
  for(let i=1;i<SKY.length;i++){
    if(h<=SKY[i][0]){
      const a=SKY[i-1],b=SKY[i],t=(h-a[0])/(b[0]-a[0]);
      return [lerp(a[1][0],b[1][0],t),lerp(a[1][1],b[1][1],t),lerp(a[1][2],b[1][2],t)];
    }
  }
  return SKY[SKY.length-1][1].slice();
}
const rgb=c=>'rgb('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+')';

/* ---------- lighting ---------- */
const LIGHT={bucket:null};
function updateLight(force){
  const h=G.hour;
  const key=Math.round(h*6)+'|'+(G.storm>0?1:0)+'|'+(G.cloud>.5?1:0);
  if(!force&&key===LIGHT.bucket) return false;
  LIGHT.bucket=key;
  // Sun elevation: +1 at noon, 0 on the horizon at 06:00/18:00, negative at night.
  // The light fades across a wide band around the horizon so dusk stays golden
  // instead of snapping to black a few minutes after six.
  const elev=Math.sin(Math.PI*(h-6)/12);
  const above=clamp((elev+.34)/.58,0,1);                     // 0 night .. 1 high sun
  const t=clamp(elev,0,1);                                   // noon-ness
  const isDay=above>.02;
  const storm=G.storm>0?.5:lerp(1,.82,clamp(G.cloud,0,1));
  LIGHT.t=t; LIGHT.isDay=isDay; LIGHT.above=above; LIGHT.elev=elev;
  LIGHT.day=clamp(above*2.0,0,1);
  LIGHT.az=clamp((h-6)/12,0,1);                              // 0 sunrise .. 1 sunset
  // key light: deep orange raking the horizon, white-gold overhead
  LIGHT.key=[255,lerp(132,248,t),lerp(58,214,t)];
  LIGHT.keyI=above*lerp(.32,.88,t)*storm;
  const sky=skyRGB(h); LIGHT.sky=sky;
  // Ambient is the sky itself, softened toward neutral daylight, falling back to
  // moonlight after dark. This is what lets a sunset warm the whole island.
  LIGHT.amb=[lerp(78,150*.55+sky[0]*.45,LIGHT.day),
             lerp(96,175*.55+sky[1]*.45,LIGHT.day),
             lerp(140,200*.55+sky[2]*.45,LIGHT.day)];
  LIGHT.ambI=lerp(.55,.30,LIGHT.day)*lerp(1,.86,G.storm>0?1:0);
  // Sky bounce: a little of the sky lands on every surface. Without it a purely
  // multiplicative model crushes dusk and night into silhouette.
  LIGHT.bounce=.10*(1-LIGHT.day);          // lifts dusk and night only; zero at noon
  // how much of the key each face catches
  LIGHT.fTop  = .42+.58*t;
  LIGHT.fLeft = .22+.74*clamp(1-LIGHT.az*2,0,1)*(1-t*.55);
  LIGHT.fRight= .22+.74*clamp(LIGHT.az*2-1,0,1)*(1-t*.55);
  // cast shadows stretch out at dawn and dusk
  LIGHT.shLen=lerp(3.2,.40,t);
  LIGHT.shDir=1-2*LIGHT.az;                                  // +1 shadows fall right
  LIGHT.shA=above*lerp(.16,.30,t)*storm;
  return true;
}
function faceCol(alb,f,ao,hz){
  const L=LIGHT,sky=L.sky;
  let r=(alb[0]*(L.amb[0]/255*L.ambI+L.key[0]/255*L.keyI*f)+sky[0]*L.bounce)*ao;
  let g=(alb[1]*(L.amb[1]/255*L.ambI+L.key[1]/255*L.keyI*f)+sky[1]*L.bounce)*ao;
  let b=(alb[2]*(L.amb[2]/255*L.ambI+L.key[2]/255*L.keyI*f)+sky[2]*L.bounce)*ao;
  // moonlight desaturates and cools rather than just going dark
  const n=(1-L.day)*.50;
  if(n>0){
    const lum=r*.3+g*.6+b*.1;
    r=lerp(r,lum*.52+14,n); g=lerp(g,lum*.70+22,n); b=lerp(b,lum*1.02+42,n);
  }
  return rgb([lerp(r,sky[0],hz),lerp(g,sky[1],hz),lerp(b,sky[2],hz)]);
}
// Colours that are their own light source keep their value: lit windows, the
// glint on a panel, the little readouts over a building.
const EMISSIVE=new Set(['#FFE79A','#FFF3B0','#FFC847','#E8503A','#9BD3E8','#7FD1C1','#F2E3C2']);
let toneCache=new Map(), toneBucket=null;
function tone(v){
  if(typeof v!=='string'||v.charCodeAt(0)!==35) return v;    // gradients / rgba() pass through
  if(EMISSIVE.has(v)) return v;
  if(toneBucket!==LIGHT.bucket){toneCache=new Map();toneBucket=LIGHT.bucket;}
  const hit=toneCache.get(v); if(hit) return hit;
  const h6=v.length===4?'#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3]:v;
  const out=faceCol(hex2rgb(h6),LIGHT.fTop*.60+.40,1,0);
  toneCache.set(v,out); return out;
}
// Props and buildings carry ~45 hardcoded colours. Rather than touch every call
// site, the decor pass runs through this proxy so they all pick up the light.
const litCtx=new Proxy(rawCtx,{
  get(t,k){ const v=t[k]; return typeof v==='function'?v.bind(t):v; },
  set(t,k,v){ t[k]=(k==='fillStyle'||k==='strokeStyle')?tone(v):v; return true; }
});

// Recomputed only when the light bucket changes, never per frame.
function shadeAll(){
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    const c=map[y][x],d=T[c.t];
    const hz=(1-c.depth)*(.02+LIGHT.day*.07);      // distance haze toward the horizon
    c.kTop=faceCol(d.cTop,LIGHT.fTop,c.ao,hz);
    c.kL  =faceCol(d.cL,LIGHT.fLeft,c.ao*.95,hz);
    c.kR  =faceCol(d.cR,LIGHT.fRight,c.ao*.95,hz);
    // Swell is a colour ramp on the tile itself, not a diamond drawn on top of
    // it -- overlaid diamonds read as a tiled grid rather than as water.
    if(!d.land){
      c.wave=[];
      for(let i=0;i<10;i++){
        const k=(i/9-.5)*2;                                  // -1 trough .. +1 crest
        c.wave.push(faceCol([d.cTop[0]+k*2.5,d.cTop[1]+k*4,d.cTop[2]+k*5],
                            LIGHT.fTop*(1+k*.04),c.ao,hz));
      }
    }
  }
}

/* ---------- building drawings ---------- */
function drawPalm(cx,cy,s,seed){
  const sw=Math.sin(now/700+seed)*2*s;
  ctx.strokeStyle='#7a5230';ctx.lineWidth=2.2*s;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.quadraticCurveTo(cx+sw*.6,cy-11*s,cx+sw,cy-20*s);ctx.stroke();
  const tx=cx+sw, ty=cy-20*s;
  for(let i=0;i<5;i++){
    const a=-Math.PI/2 + (i-2)*.62 + sw*.02;
    ctx.strokeStyle=i%2?'#2E7D32':'#3f9c45';ctx.lineWidth=2.6*s;
    ctx.beginPath();ctx.moveTo(tx,ty);
    ctx.quadraticCurveTo(tx+Math.cos(a)*8*s, ty+Math.sin(a)*8*s-3*s, tx+Math.cos(a)*13*s, ty+Math.sin(a)*13*s+4*s);
    ctx.stroke();
  }
  ctx.fillStyle='#c98b2e';ctx.beginPath();ctx.arc(tx,ty+1*s,1.8*s,0,7);ctx.fill();
}
function drawCane(cx,cy){
  ctx.strokeStyle='#c8e04a';ctx.lineWidth=1.2;
  for(let i=0;i<7;i++){
    const ox=(i-3)*4.2, sw=Math.sin(now/500+i+cx*.1)*1.6;
    ctx.beginPath();ctx.moveTo(cx+ox,cy);ctx.lineTo(cx+ox+sw,cy-9);ctx.stroke();
  }
}
function drawRock(cx,cy,s){
  ctx.fillStyle='#7d7466';ctx.beginPath();
  ctx.moveTo(cx-6*s,cy);ctx.lineTo(cx-2*s,cy-8*s);ctx.lineTo(cx+3*s,cy-6*s);ctx.lineTo(cx+7*s,cy);ctx.closePath();ctx.fill();
  ctx.fillStyle='#9a9184';ctx.beginPath();
  ctx.moveTo(cx-2*s,cy-8*s);ctx.lineTo(cx+3*s,cy-6*s);ctx.lineTo(cx+1*s,cy-3*s);ctx.closePath();ctx.fill();
}
function drawSolar(cx,cy,b){
  const sun=sunNow();
  ctx.fillStyle='rgba(0,0,0,.22)';dia(cx,cy+1,17,8.5);ctx.fill();
  ctx.strokeStyle='#8a95a1';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(cx-9,cy+3);ctx.lineTo(cx-9,cy-6);ctx.moveTo(cx+9,cy+3);ctx.lineTo(cx+9,cy-6);ctx.stroke();
  const py=cy-10;
  const pg=ctx.createLinearGradient(cx-18,py-9,cx+18,py+9);
  pg.addColorStop(0,'#2f6ea8'); pg.addColorStop(.55,'#1b3f66'); pg.addColorStop(1,'#12293f');
  dia(cx,py,18,9); ctx.fillStyle=pg; ctx.fill();
  ctx.strokeStyle='#cdb27a';ctx.lineWidth=1.5;ctx.stroke();     // warm frame lifts it off the grass
  ctx.strokeStyle='#4d86bd';ctx.lineWidth=.9;
  for(const t of [.25,.5,.75]){
    ctx.beginPath();ctx.moveTo(cx-18+18*t,py-9*t);ctx.lineTo(cx+18*t,py+9-9*t);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx-18+18*t,py+9*t);ctx.lineTo(cx+18*t,py-9+9*t);ctx.stroke();
  }
  if(sun>.05){
    ctx.globalAlpha=.16+sun*.5;ctx.fillStyle='#FFF3B0';
    ctx.beginPath();ctx.moveTo(cx-18,py);ctx.lineTo(cx-6,py-6);ctx.lineTo(cx+2,py-2);ctx.lineTo(cx-10,py+4);ctx.closePath();ctx.fill();
    ctx.globalAlpha=1;
  }
}
function drawWind(cx,cy,b){
  const th=36;
  ctx.fillStyle='rgba(0,0,0,.22)';dia(cx,cy+1,9,4.5);ctx.fill();
  const grd=ctx.createLinearGradient(cx-3,0,cx+3,0);
  grd.addColorStop(0,'#f4f6f8');grd.addColorStop(1,'#c3ccd4');
  ctx.fillStyle=grd;
  ctx.beginPath();ctx.moveTo(cx-3.2,cy);ctx.lineTo(cx+3.2,cy);ctx.lineTo(cx+1.5,cy-th);ctx.lineTo(cx-1.5,cy-th);ctx.closePath();ctx.fill();
  ctx.fillStyle='#e9eef2';ctx.fillRect(cx-4,cy-th-4,8,5.5);
  const spd=clamp((b.out||0)/DEFS.wind.peak,0,1);
  if(spd>.25){                                     // sweep blur at speed
    ctx.save();ctx.globalAlpha=spd*.22;ctx.fillStyle='#eef4fa';
    ctx.beginPath();ctx.arc(cx+2.5,cy-th-1.4,18,0,7);ctx.fill();ctx.restore();
  }
  ctx.save();ctx.translate(cx+2.5,cy-th-1.4);ctx.rotate(b.spin);
  for(let i=0;i<3;i++){
    ctx.rotate(Math.PI*2/3);
    ctx.fillStyle=i===0?'#E8503A':'#fbfdff';
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(3.4,-9,1.3,-19);ctx.quadraticCurveTo(-1.4,-9,0,0);ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle='#43505c';ctx.beginPath();ctx.arc(cx+2.5,cy-th-1.4,1.5,0,7);ctx.fill();
}
function drawBatt(cx,cy,b){
  const cap=DEFS.batt.cap, per=G.builds.filter(x=>x.k==='batt').length;
  const lvl=per?clamp(G.battery/(per*cap),0,1):0;
  ctx.fillStyle='rgba(0,0,0,.22)';dia(cx,cy+1,15,7.5);ctx.fill();
  ctx.fillStyle='#33424e';
  ctx.beginPath();ctx.moveTo(cx-14,cy-1);ctx.lineTo(cx,cy+6);ctx.lineTo(cx+14,cy-1);ctx.lineTo(cx+14,cy-12);ctx.lineTo(cx,cy-19);ctx.lineTo(cx-14,cy-12);ctx.closePath();ctx.fill();
  ctx.fillStyle='#26333d';ctx.beginPath();ctx.moveTo(cx-14,cy-1);ctx.lineTo(cx,cy+6);ctx.lineTo(cx,cy-5);ctx.lineTo(cx-14,cy-12);ctx.closePath();ctx.fill();
  ctx.fillStyle='#1c2730';ctx.beginPath();ctx.moveTo(cx+14,cy-1);ctx.lineTo(cx,cy+6);ctx.lineTo(cx,cy-5);ctx.lineTo(cx+14,cy-12);ctx.closePath();ctx.fill();
  for(let i=0;i<3;i++){
    const on=lvl>(i+.2)/3;
    ctx.fillStyle=on?'#7FD1C1':'#0e1a22';
    ctx.fillRect(cx-9+i*6.5,cy-9,4,4.2);
  }
  ctx.fillStyle='#FFC847';ctx.font='bold 8px system-ui,-apple-system,sans-serif';ctx.textAlign='center';
  ctx.fillText('⚡',cx,cy-13);
}
function drawDiesel(cx,cy,b){
  ctx.fillStyle='rgba(0,0,0,.25)';dia(cx,cy+1,18,9);ctx.fill();
  ctx.fillStyle='#6b5b4a';
  ctx.beginPath();ctx.moveTo(cx-16,cy-2);ctx.lineTo(cx,cy+6);ctx.lineTo(cx+16,cy-2);ctx.lineTo(cx+16,cy-13);ctx.lineTo(cx,cy-21);ctx.lineTo(cx-16,cy-13);ctx.closePath();ctx.fill();
  ctx.fillStyle='#54463a';ctx.beginPath();ctx.moveTo(cx-16,cy-2);ctx.lineTo(cx,cy+6);ctx.lineTo(cx,cy-5);ctx.lineTo(cx-16,cy-13);ctx.closePath();ctx.fill();
  ctx.fillStyle='#3f342b';ctx.beginPath();ctx.moveTo(cx+16,cy-2);ctx.lineTo(cx,cy+6);ctx.lineTo(cx,cy-5);ctx.lineTo(cx+16,cy-13);ctx.closePath();ctx.fill();
  ctx.fillStyle='#8a7a66';ctx.fillRect(cx-9,cy-32,5,13);ctx.fillRect(cx+3,cy-29,5,10);
  if(b.mw>.3){
    for(let i=0;i<4;i++){
      const t=((now/700)+i*.25)%1;
      ctx.globalAlpha=(1-t)*.45;ctx.fillStyle='#5b5b5b';
      ctx.beginPath();ctx.arc(cx-6.5+Math.sin(t*5+i)*5, cy-33-t*26, 2+t*6.5,0,7);ctx.fill();
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='#E8503A';ctx.font='bold 8px system-ui,-apple-system,sans-serif';ctx.textAlign='center';
    ctx.fillText(b.mw.toFixed(0)+' MW',cx,cy+15);
  }
}
function drawVillage(cx,cy,v){
  const lit=v.lit, night=(G.hour<6.5||G.hour>18.5);
  ctx.fillStyle='rgba(0,0,0,.22)';dia(cx,cy+1,19,9.5);ctx.fill();
  const houses=[[0,-2,1.15],[-11,2,.85],[11,2,.85],[0,-11,.7]];
  const cols=[['#E8503A','#c23c2b'],['#3FA9D6','#2c85ab'],['#FFC847','#d19f2c'],['#7FD1C1','#57a396']];
  houses.forEach((h,i)=>{
    if(i>=2 && v.pop<14) return;
    if(i>=3 && v.pop<24) return;
    const x=cx+h[0], y=cy+h[1], s=h[2];
    const w=9*s, hh=9*s;
    // body
    ctx.fillStyle='#f3ead6';ctx.fillRect(x-w/2,y-hh,w,hh);
    ctx.fillStyle='#d8cdb6';ctx.fillRect(x-w/2,y-hh,w/2,hh);
    // roof
    ctx.fillStyle=cols[i%4][0];
    ctx.beginPath();ctx.moveTo(x-w/2-1.5,y-hh);ctx.lineTo(x,y-hh-6*s);ctx.lineTo(x+w/2+1.5,y-hh);ctx.closePath();ctx.fill();
    // window
    ctx.fillStyle=night?(lit>.4?'#FFE79A':'#2a3540'):'#5d6b78';
    ctx.fillRect(x-1.6*s,y-hh*.65,3.2*s,3.2*s);
    if(night&&lit>.4){ ctx.globalAlpha=.16*lit;ctx.fillStyle='#FFE79A';ctx.beginPath();ctx.arc(x,y-hh*.65,9*s,0,7);ctx.fill();ctx.globalAlpha=1; }
  });
  // name
  ctx.font='700 8.5px system-ui,-apple-system,sans-serif';ctx.textAlign='center';
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(cx-19,cy+7,38,11);
  ctx.fillStyle=lit>.5?'#F2E3C2':'#E8503A';
  ctx.fillText(v.name.slice(0,10),cx,cy+15);
  ctx.font='700 7px system-ui,-apple-system,sans-serif';ctx.fillStyle='#9BD3E8';
  ctx.fillText('👤'+v.pop,cx,cy-24);
  if(lit<.45&&night){ ctx.font='11px serif';ctx.fillText('😠',cx,cy-33); }
  else if(G.happy>72){ ctx.font='11px serif';ctx.fillText(G.happy>88?'🎉':'🙂',cx,cy-33); }
}

/* ---------- main render ---------- */
let hover=null, now=0, DT=0;
let gradKey='', skyGrad=null, vigGrad=null;
function render(){
  const shk=(G.shake||0)*(G.storm>0?1:.4);
  const sx=shk?Math.sin(now/47)*shk*5:0, sy=shk?Math.cos(now/39)*shk*4:0;
  ctx.setTransform(DPR,0,0,DPR,sx*DPR,sy*DPR);
  if(updateLight()) shadeAll();
  const L=LIGHT, sky=L.sky;

  /* ---- sky ---- */
  const gkey=L.bucket+'|'+W+'x'+H;
  if(gkey!==gradKey){
    gradKey=gkey;
    skyGrad=ctx.createLinearGradient(0,0,0,H);
    skyGrad.addColorStop(0,rgb([sky[0]*.72,sky[1]*.78,sky[2]*.92]));
    skyGrad.addColorStop(.55,rgb(sky));
    skyGrad.addColorStop(1,rgb([lerp(sky[0],14,.45),lerp(sky[1],44,.45),lerp(sky[2],62,.45)]));
    vigGrad=ctx.createRadialGradient(W*.5,H*.5,Math.min(W,H)*.42,W*.5,H*.5,Math.max(W,H)*.78);
    vigGrad.addColorStop(0,'rgba(0,0,0,0)');
    vigGrad.addColorStop(1,'rgba(2,10,18,'+(.16+(1-L.day)*.14).toFixed(3)+')');
  }
  ctx.fillStyle=skyGrad;ctx.fillRect(0,0,W,H);

  /* ---- stars, fading out as the day comes up ---- */
  const starA=clamp(1-L.day*2.2,0,1);
  if(starA>.02){
    ctx.fillStyle='#fff';
    for(let i=0;i<70;i++){
      const x=(i*137.5)%W, y=(i*79.3)%(H*.55);
      ctx.globalAlpha=starA*(.22+.55*Math.abs(Math.sin(now/900+i)));
      ctx.fillRect(x,y,1.6,1.6);
    }
    ctx.globalAlpha=1;
  }

  /* ---- sun / moon, with bloom ---- */
  let sunX=W*.5, sunY=-999;
  if(L.isDay){
    sunX=W*(.06+.88*L.az);
    sunY=H*.68-Math.max(0,L.elev)*H*.42;   // stays clear of the HUD at noon
    const glow=ctx.createRadialGradient(sunX,sunY,4,sunX,sunY,86);
    glow.addColorStop(0,'rgba(255,240,190,.34)');
    glow.addColorStop(.35,'rgba(255,200,110,.12)');
    glow.addColorStop(1,'rgba(255,190,90,0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(sunX,sunY,86,0,7);ctx.fill();
    ctx.fillStyle=rgb([255,lerp(214,246,L.t),lerp(150,214,L.t)]);
    ctx.beginPath();ctx.arc(sunX,sunY,15,0,7);ctx.fill();
  }else{
    sunX=W*.78; sunY=H*.15;
    const glow=ctx.createRadialGradient(sunX,sunY,2,sunX,sunY,52);
    glow.addColorStop(0,'rgba(214,230,255,.30)');
    glow.addColorStop(1,'rgba(214,230,255,0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(sunX,sunY,52,0,7);ctx.fill();
    ctx.fillStyle='#DCE7F5';ctx.beginPath();ctx.arc(sunX,sunY,11,0,7);ctx.fill();
  }

  /* ---- ground ---- */
  const hw=TW/2*cam.s, hh=TH/2*cam.s, base=8*cam.s;
  const vis=[];
  for(const c of order){
    const p=iso(c.x,c.y), z=zOf(c)*cam.s;
    const cx=p.x, cy=p.y+hh-z;
    if(cx<-hw-60||cx>W+hw+60||cy<-90||cy>H+140) continue;
    vis.push(c); c._x=cx; c._y=cy;
    const depth=(z>0?z:0)+base;
    // side faces, but only the ones the tile in front does not already cover
    if(c.needL){
      ctx.fillStyle=c.kL;
      ctx.beginPath();ctx.moveTo(cx-hw,cy);ctx.lineTo(cx,cy+hh);ctx.lineTo(cx,cy+hh+depth);ctx.lineTo(cx-hw,cy+depth);ctx.closePath();ctx.fill();
    }
    if(c.needR){
      ctx.fillStyle=c.kR;
      ctx.beginPath();ctx.moveTo(cx+hw,cy);ctx.lineTo(cx,cy+hh);ctx.lineTo(cx,cy+hh+depth);ctx.lineTo(cx+hw,cy+depth);ctx.closePath();ctx.fill();
    }
    if(c.wave){
      const ph=now/1150+(c.x-c.y)*.42+(c.x+c.y)*.17;
      const w=(Math.sin(ph)+Math.sin(ph*1.63+1.3))*.5;       // two periods, so it never tiles
      ctx.fillStyle=c.wave[clamp(Math.round((w+1)*4.5),0,9)];
    }else ctx.fillStyle=c.kTop;
    dia(cx,cy,hw+.6,hh+.35);ctx.fill();     // slight overlap hides hairline seams
  }
  // The soft edge the flat-iso look depends on. Stroking each tile separately
  // cost half the frame rate, so every outline goes into one path and one call.
  if(cam.s>.34){
    ctx.strokeStyle='rgba(0,0,0,.10)';ctx.lineWidth=1;
    ctx.beginPath();
    for(const c of vis){
      if(c.wave) continue;                // open water reads better with no grid on it
      const cx=c._x, cy=c._y;
      ctx.moveTo(cx,cy-hh);ctx.lineTo(cx+hw,cy);ctx.lineTo(cx,cy+hh);ctx.lineTo(cx-hw,cy);ctx.closePath();
    }
    ctx.stroke();
  }

  /* ---- surf along the shore, and a glitter path under the sun ---- */
  ctx.save();
  const glitter=L.isDay&&L.above>.05;
  for(const c of vis){
    if(!c.wave) continue;
    const cx=c._x, cy=c._y;
    if(c.shore){
      ctx.globalAlpha=(.12+.12*Math.sin(now/640+(c.x+c.y)*.85))*(.35+.65*L.day);
      ctx.fillStyle='#eafcff';
      dia(cx,cy,hw*.94,hh*.94);ctx.fill();
    }
    if(glitter){
      const gl=Math.max(0,1-Math.abs(cx-sunX)/(W*.30))*L.above;
      if(gl>.03){
        ctx.globalAlpha=gl*.18*(.30+.70*Math.abs(Math.sin(now/380+(c.x+c.y)*.9)));
        ctx.fillStyle='#fff6d2';
        dia(cx,cy,hw*.30,hh*.30);ctx.fill();
      }
    }
  }
  ctx.restore();

  /* ---- drifting cloud shadows: makes G.cloud (which already cuts solar) visible ---- */
  if(L.isDay&&G.cloud>.06){
    ctx.save();
    for(let i=0;i<3;i++){
      const t2=now/(11000+i*3900)+i*2.1;
      const px=(((t2%1.9)/1.9)*1.5-.25)*W, py=H*(.40+i*.13)+Math.sin(t2*2)*18;
      const rx=W*(.30+i*.07);
      const cg=ctx.createRadialGradient(px,py,0,px,py,rx);
      const a=(clamp(G.cloud,0,1)*.26*L.day).toFixed(3);
      cg.addColorStop(0,'rgba(8,32,50,'+a+')');
      cg.addColorStop(.6,'rgba(8,32,50,'+(a*.55).toFixed(3)+')');
      cg.addColorStop(1,'rgba(8,32,50,0)');
      ctx.fillStyle=cg;
      ctx.beginPath();ctx.ellipse(px,py,rx,rx*.36,0,0,7);ctx.fill();
    }
    ctx.restore();
  }

  /* ---- cast shadows, then decor and buildings ---- */
  const propMap={};
  for(const q of props) (propMap[q.y*MW+q.x]=propMap[q.y*MW+q.x]||[]).push(q);

  if(L.shA>0){
    ctx.save();
    ctx.globalAlpha=L.shA;
    ctx.fillStyle='#08202e';
    for(const c of vis){
      const tall=c.b?(c.b.k==='wind'?26:c.b.k==='village'?15:c.b.k==='diesel'?18:8)
                    :(propMap[c.y*MW+c.x]?9:0);
      if(!tall) continue;
      const len=tall*L.shLen*cam.s*.42;
      const dx=L.shDir*len, dy=len*.30;
      ctx.beginPath();
      ctx.ellipse(c._x+dx*.5, c._y+dy*.5,
                  hw*.46+Math.abs(dx)*.5, hh*.54,
                  Math.atan2(dy,dx)*.30, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx=litCtx;                         // everything below picks up the light
  ctx.save();
  for(const c of vis){
    const cx=c._x, cy=c._y;
    ctx.save();ctx.translate(cx,cy);ctx.scale(cam.s,cam.s);ctx.translate(-cx,-cy);
    const pr=propMap[c.y*MW+c.x];
    if(pr&&!c.b) for(const q of pr){
      if(q.k==='palm') drawPalm(cx+q.o,cy+2,q.s,q.x+q.y);
      else if(q.k==='rock') drawRock(cx+q.o,cy+2,q.s);
      else if(q.k==='cane') drawCane(cx,cy+2);
    }
    if(c.b){
      const b=c.b;
      // buildings pop in with a little overshoot when first placed
      if(b.grow!==undefined&&b.grow<1){
        b.grow=Math.min(1,b.grow+DT*3.4);
        const e=1+Math.sin(b.grow*Math.PI)*.28;
        ctx.translate(cx,cy);ctx.scale(e,e);ctx.translate(-cx,-cy);
      }
      if(b.k==='village') drawVillage(cx,cy,b);
      else if(b.k==='diesel') drawDiesel(cx,cy,b);
      else if(b.k==='solar') drawSolar(cx,cy,b);
      else if(b.k==='wind') drawWind(cx,cy,b);
      else if(b.k==='batt') drawBatt(cx,cy,b);
      else if(b.k==='tree') drawPalm(cx,cy+2,1.1,c.x+c.y);
    }
    ctx.restore();
  }
  ctx.restore();
  ctx=rawCtx;

  /* ---- hover marker on top of everything it belongs to ---- */
  if(hover&&hover._x!==undefined){
    const ok=canBuild(hover,G.tool).ok;
    ctx.save();
    ctx.globalAlpha=.55+.20*Math.sin(now/220);
    ctx.fillStyle=ok?'rgba(127,209,193,.42)':'rgba(232,80,58,.42)';
    dia(hover._x,hover._y,hw,hh);ctx.fill();
    ctx.strokeStyle=ok?'#7FD1C1':'#E8503A';ctx.lineWidth=2.4;ctx.stroke();
    ctx.restore();
  }

  /* ---- rain ---- */
  if(G.storm>0){
    ctx.strokeStyle='rgba(180,220,255,.35)';ctx.lineWidth=1.2;
    ctx.beginPath();
    for(let i=0;i<90;i++){
      const x=(i*173+now*.9)%W, y=(i*97+now*1.6)%H;
      ctx.moveTo(x,y);ctx.lineTo(x-5,y+13);
    }
    ctx.stroke();
  }

  drawFx(DT);

  /* ---- vignette: only after dark, where it actually reads. A full-screen
     composite every frame is pure fill rate, and by day it was invisible. ---- */
  if(L.day<.8){ ctx.fillStyle=vigGrad;ctx.fillRect(0,0,W,H); }

  drawWindGauge();
}
function drawWindGauge(){
  const x=46, y=H-(H>640?176:158);
  ctx.save();
  ctx.globalAlpha=.85;
  ctx.fillStyle='#101E27cc';ctx.beginPath();ctx.arc(x,y,22,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='#7FD1C1';ctx.lineWidth=3;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(x,y,16,-Math.PI/2,-Math.PI/2+clamp(G.wind,0,1.2)/1.2*Math.PI*2);ctx.stroke();
  ctx.fillStyle='#F2E3C2';ctx.font='700 9px system-ui,-apple-system,sans-serif';ctx.textAlign='center';
  ctx.fillText('💨',x,y-1);
  ctx.fillText(Math.round(G.wind*100)+'%',x,y+11);
  ctx.restore();
}

/* ---------- HUD ---------- */
const $=id=>document.getElementById(id);
function setBar(bar,txt,v,label){
  $(bar).style.right=(100-clamp(v,0,100))+'%';
  $(txt).textContent=label;
}
function hud(){
  $('sPeso').textContent=fmtShort(G.peso);
  $('sProd').innerHTML=Math.round(G.prod)+'<small> MW</small>';
  $('sDem').innerHTML=Math.round(G.dem)+'<small> MW</small>';
  let pop=0;for(const v of G.villages)pop+=v.pop;
  $('sPop').textContent=fmtShort(pop);
  const hh=Math.floor(G.hour), mm=Math.floor((G.hour%1)*60);
  $('sDay').innerHTML=G.day+'<small> '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+'</small>';
  setBar('bHap','tHap',G.happy,'HAPPINESS '+Math.round(G.happy)+'%');
  setBar('bRen','tRen',G.ren*100,'GREEN '+Math.round(G.ren*100)+'%');
  const cap=G.builds.filter(b=>b.k==='batt').length*DEFS.batt.cap;
  setBar('bBat','tBat',cap?G.battery/cap*100:0,'BATTERY '+(cap?Math.round(G.battery/cap*100):0)+'%');
  $('sDem').parentElement.style.setProperty('--v', G.dem>G.prod?'var(--coral)':'var(--mint)');
  // card locks
  for(const k in DEFS){
    const el=document.querySelector('.card[data-k="'+k+'"]');
    if(!el)continue;
    el.classList.toggle('no', DEFS[k].cost>0 && G.peso<DEFS[k].cost);
  }
}
function buildDock(){
  const d=$('dock'); d.innerHTML='';
  const icons={
    solar:'<svg viewBox="0 0 24 24"><path d="M3 16l4-9h10l4 9z" fill="#16324f" stroke="#7FD1C1" stroke-width="1.2"/><path d="M5.6 13.5h13M9.5 7l-2.4 9M14.5 7l2.4 9" stroke="#3d7dab" stroke-width="1"/><circle cx="19" cy="4.5" r="2.6" fill="#FFC847"/></svg>',
    wind:'<svg viewBox="0 0 24 24"><path d="M11.2 21h1.6l-.5-11h-.6z" fill="#e9eef2"/><g stroke="#fbfdff" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M12 10V3"/><path d="M12 10l6 3.6"/><path d="M12 10L6 13.6"/></g><circle cx="12" cy="10" r="1.5" fill="#E8503A"/></svg>',
    batt:'<svg viewBox="0 0 24 24"><rect x="4" y="7" width="15" height="11" rx="2" fill="#33424e" stroke="#9BD3E8" stroke-width="1.2"/><rect x="19" y="10" width="2.5" height="5" rx="1" fill="#9BD3E8"/><path d="M12 8.5l-2.5 4.5h2.2l-.7 3.8 3.2-5h-2.2z" fill="#FFC847"/></svg>',
    tree:'<svg viewBox="0 0 24 24"><path d="M12 21c0-6 .6-9 1.4-11" stroke="#7a5230" stroke-width="2" fill="none" stroke-linecap="round"/><g stroke="#2E7D32" stroke-width="2" fill="none" stroke-linecap="round"><path d="M13.4 10C11 8 8 8.4 6 10.6"/><path d="M13.4 10C15.6 7.6 19 8 21 10.4"/><path d="M13.4 10C12.4 7 13 4.4 14.6 3"/><path d="M13.4 10c2.6.6 4 2.6 4.4 5"/></g></svg>',
    sell:'<svg viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7z" fill="#E8503A"/><path d="M4 6h16M10 4h4" stroke="#F2E3C2" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };
  for(const k in DEFS){
    const D=DEFS[k];
    const el=document.createElement('div');
    el.className='card'+(G.tool===k?' on':'');
    el.dataset.k=k; el.style.setProperty('--c',D.c);
    el.innerHTML=\`<div class="ic">\${icons[k]}</div><div class="nm">\${D.nm}</div>
      <div class="ct">\${D.cost?fmt(D.cost)+' ₱':'—'}</div><div class="sub">\${D.sub}</div>\`;
    el.onclick=()=>{ G.tool=k; buildDock(); $('tip').textContent=D.info; beep(420,.04,'sine'); };
    d.appendChild(el);
  }
  $('tip').textContent=DEFS[G.tool].info;
}
let toastT=[];
function toast(text,c='#FFC847',bg='#101E27ee'){
  const el=document.createElement('div');
  el.className='toast'; el.style.setProperty('--tc',c); el.style.setProperty('--tb',bg);
  el.textContent=text; $('toasts').appendChild(el);
  setTimeout(()=>{el.style.transition='opacity .4s';el.style.opacity=0;setTimeout(()=>el.remove(),400);},2600);
  while($('toasts').children.length>4) $('toasts').firstChild.remove();
}

/* ---------- input ---------- */
let drag=null, moved=0, pinch=null;
cv.addEventListener('pointerdown',e=>{
  if(pinch) return;
  drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y}; moved=0;
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{
  hover=pickTile(e.clientX,e.clientY);
  if(drag){
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    moved=Math.max(moved,Math.hypot(dx,dy));
    if(moved>7){ cam.x=drag.cx+dx; cam.y=drag.cy+dy; hover=null; }
  }
});
cv.addEventListener('pointerup',e=>{
  if(drag&&moved<8){
    const c=pickTile(e.clientX,e.clientY);
    if(c) build(c);
  }
  drag=null;
});
cv.addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('wheel',e=>{ e.preventDefault(); zoom(e.deltaY<0?1.12:1/1.12, e.clientX, e.clientY); },{passive:false});
cv.addEventListener('touchstart',e=>{ if(e.touches.length===2){ drag=null; pinch=dist(e.touches); } },{passive:false});
cv.addEventListener('touchmove',e=>{
  if(e.touches.length===2&&pinch){ e.preventDefault();
    const d=dist(e.touches); zoom(d/pinch,(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2); pinch=d; }
},{passive:false});
cv.addEventListener('touchend',e=>{ if(e.touches.length<2) pinch=null; });
const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
function zoom(f,px=W/2,py=H/2){
  cam.ts=clamp((cam.ts||cam.s)*f,.30,2.2); cam.zx=px; cam.zy=py;
}
// eased toward the target each frame, anchored on the point the player grabbed
function zoomTick(dt){
  if(cam.ts===undefined) return;
  if(Math.abs(cam.ts-cam.s)<1e-4){ cam.s=cam.ts; return; }
  const ns=lerp(cam.s,cam.ts,Math.min(1,dt*13)), k=ns/cam.s;
  cam.x=cam.zx-(cam.zx-cam.x)*k; cam.y=cam.zy-(cam.zy-cam.y)*k; cam.s=ns;
}
$('zin').onclick=()=>zoom(1.2);
$('zout').onclick=()=>zoom(1/1.2);
$('mute').onclick=()=>setMuted(SND.on);
addEventListener('keydown',e=>{
  const m={'1':'solar','2':'wind','3':'batt','4':'tree','5':'sell'};
  if(m[e.key]){G.tool=m[e.key];buildDock();}
  const sp=28;
  if(e.key==='ArrowLeft')cam.x+=sp; if(e.key==='ArrowRight')cam.x-=sp;
  if(e.key==='ArrowUp')cam.y+=sp; if(e.key==='ArrowDown')cam.y-=sp;
});

/* ---------- screens ---------- */
function intro(){
  const endless=G.mode==='endless';
  const ch=CHAPTERS[G.chapter]||CHAPTERS[CHAPTERS.length-1];
  $('sheet').innerHTML=\`
    <div class="flag"><i style="background:#0B4F8F"></i><i style="background:#F2E3C2"></i><i style="background:#E8503A"></i></div>
    <h1>SOL DE<br><em>CUBA</em></h1>
    <p style="opacity:.65;margin-top:-6px">\${endless?'Endless Mode':'Chapter '+(G.chapter+1)+': '+ch.name}</p>
    <p>\${endless?'Every chapter is lit. Keep the island shining as long as you can — chase your best streak.':ch.flavor}
    You are the new energy minister: harness <b>sun and wind</b>, light up the people and make them happy.</p>
    <ul>
      <li>Place <b>panels</b> on sand and hills — no shade, plenty of sun.</li>
      <li>Line <b>turbines</b> along the coast and on mountains — but don't put them side by side, they block the wind.</li>
      <li><b>Battery</b> stores surplus by day and feeds cities at night.</li>
      <li>Fail to meet demand and the lights go out, people get upset.</li>
      <li>Once green energy is enough, <b>tear down the diesels</b> — that's the real fiesta.</li>
    </ul>
    <p style="color:var(--mint)"><b>Goal:</b> \${endless?'No target — survive and beat your record ('+G.endlessBest+' days).':'Happiness '+ch.targetHappy+'% · Green '+Math.round(ch.targetGreen*100)+'% · Diesel ≤ '+ch.maxDiesels}</p>
    <button class="go" id="btnGo">\${endless?'Keep Shining':'Light Up '+ch.name}</button>\`;
  $('modal').classList.remove('hide');
  $('btnGo').onclick=()=>{
    $('modal').classList.add('hide'); G.started=true;
    audioInit();                                   // iOS only allows this from a gesture
    beep(660,.1,'sine'); setTimeout(()=>beep(880,.12,'sine'),90);
  };
}
function chapterComplete(){
  let pop=0;for(const v of G.villages)pop+=v.pop;
  const ch=CHAPTERS[G.chapter];
  const isLast=G.chapter>=CHAPTERS.length-1;
  $('sheet').innerHTML=\`
    <div class="flag"><i style="background:#0B4F8F"></i><i style="background:#F2E3C2"></i><i style="background:#E8503A"></i></div>
    <h1>¡VIVA LA<br><em>ENERGÍA!</em></h1>
    <p>\${ch.name} is now fully lit by renewable energy. Turbines are spinning, panels are shining,
    and there's music in the squares. The last diesel stack has fallen silent.</p>
    <ul>
      <li>Day: <b>\${G.day}</b></li>
      <li>People: <b>\${fmt(pop)}</b> · \${G.villages.length} settlements</li>
      <li>Happiness: <b>\${Math.round(G.happy)}%</b> · Green: <b>\${Math.round(G.greenDay*100)}%</b></li>
      <li>Treasury: <b>\${fmt(G.peso)} ₱</b></li>
    </ul>
    <button class="go" id="btnGo">\${isLast?'See Results':'Next Chapter'}</button>\`;
  $('modal').classList.remove('hide');
  $('btnGo').onclick=()=>{
    $('modal').classList.add('hide');
    if(isLast){ campaignComplete(); }
    else{
      G.chapter++; G.chapterUnlocked=Math.max(G.chapterUnlocked,G.chapter); saveProgress();
      newGame(); intro();
    }
  };
  for(const v of G.villages) burst(at(v.x,v.y),pick(['🎉','🎵','💃','⚡','🕺']),8);
  [660,880,990,1320].forEach((f,i)=>setTimeout(()=>beep(f,.18,'sine'),i*140));
}
function campaignComplete(){
  $('sheet').innerHTML=\`
    <div class="flag"><i style="background:#0B4F8F"></i><i style="background:#F2E3C2"></i><i style="background:#E8503A"></i></div>
    <h1>CAMPAIGN<br><em>COMPLETE</em></h1>
    <p>Every corner of Cuba now runs on sun and wind. Puerto Vista to Habana Libre — the whole island is shining.</p>
    <p style="color:var(--mint)"><b>Endless Mode</b> is unlocked. Keep the lights on as long as you can and chase your best streak.</p>
    <button class="go" id="btnGo">Enter Endless Mode</button>\`;
  $('modal').classList.remove('hide');
  $('btnGo').onclick=()=>{
    $('modal').classList.add('hide');
    G.mode='endless'; G.endlessScore=0; G.campaignDone=true; saveProgress();
    newGame(); intro();
  };
}

/* ---------- loop ---------- */
let last=0;
let audioT=0;
function loop(t){
  now=t; const dt=Math.min(.05,(t-last)/1000); last=t; DT=dt;
  zoomTick(dt);
  if(G.started&&!document.hidden) tickHour(dt*1.2); // 1 game day ~ 20 sec
  audioT-=dt;
  if(audioT<=0&&G.started&&!document.hidden){ audioT=.12; audioTick(); }
  render(); hud();
  requestAnimationFrame(loop);
}
function resize(){
  DPR=Math.min(2,window.devicePixelRatio||1);
  W=innerWidth;H=innerHeight;
  cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';
  ctx.setTransform(DPR,0,0,DPR,0,0);
}
addEventListener('resize',()=>{
  // Keep the player's zoom and whatever they were looking at. A mobile browser
  // hiding or showing its URL bar fires resize mid-drag, and re-framing here
  // would silently wipe out their zoom and position.
  const a=(W/2-cam.x)/cam.s, b=(H/2-cam.y)/cam.s;
  resize();
  cam.x=W/2-a*cam.s; cam.y=H/2-b*cam.s;
});
resize(); loadProgress(); newGame(); buildDock(); centerCam();
try{ if(localStorage.getItem('soldecuba.muted')==='1'){ SND.on=false; $('mute').textContent='🔇'; } }catch(e){}
intro();
requestAnimationFrame(loop);
})();
</script>
</body>
</html>
`;
