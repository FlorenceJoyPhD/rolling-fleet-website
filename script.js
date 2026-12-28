
{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:900px)'),roomy=matchMedia('(min-width:760px) and (min-height:600px)');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,soft=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const see=(els,fn,o)=>{if(calm||!window.IntersectionObserver)return els.forEach(fn);const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){fn(e.target);io.unobserve(e.target)}}),o);els.forEach(e=>io.observe(e))};

// ---------- Scroll engine: every moving part reads one position, follows it with a little weight, and runs backwards when the page does
let dir=1,lastY=scrollY,vh=innerHeight,raf=0,then=0;const parts=[];
const part=(goal,draw,tau=95)=>parts.push({goal,draw,tau,cur:null});
const beat=t=>{raf=0;const dt=then?Math.min(90,t-then):16;let busy=false;then=t;
 for(const k of parts){const g=k.goal();if(k.cur===null||calm){if(k.cur!==g){k.cur=g;k.draw(g)}continue}if(k.cur===g)continue;
  const d=g-k.cur;k.cur=Math.abs(d)<4e-4?g:k.cur+d*(1-Math.exp(-dt/k.tau));k.draw(k.cur);if(k.cur!==g)busy=true}
 if(busy)raf=requestAnimationFrame(beat);else then=0};
const kick=()=>{if(!raf)raf=requestAnimationFrame(beat)};
const place=e=>{const r=e.getBoundingClientRect();return{top:r.top+scrollY,h:r.height}};
root.dataset.dir='down';

const surveys=[];let travel=()=>{},remeasure=()=>{},roll=()=>{},turned=()=>{},page=1;

if($('.hero')){
// ---------- Logo: start once the picture is ready, then swap the pieces for the original
const logo=$('.logo'),pic=$('.logo img'),done=()=>root.classList.remove('build','go');
if(scrollY>200)done();
if(!calm&&root.classList.contains('build')){const start=()=>{if(root.classList.contains('go'))return;$('.parts').style.setProperty('--pic',`url("${pic.currentSrc||pic.src}")`);setTimeout(()=>{root.classList.add('go');setTimeout(done,3700)},500)};
 (pic.decode?pic.decode():Promise.reject()).then(start,start);setTimeout(()=>{if(!pic.complete)done()},6000)}

// The logo travels from the opening screen to the left of the header. Its bottom edge moves with the page, so it never covers the text under it.
const slot=$('.slot'),bar=$('header'),inner=$('header .in');let G,cur=null,goal=0,lr=0,lt=0;
const measure=()=>{const r=slot.getBoundingClientRect(),n=inner.getBoundingClientRect(),dw=parseFloat(getComputedStyle(root).getPropertyValue('--dock')),dh=dw*9/16,top=(bar.offsetHeight-dh)/2,b0=r.top+scrollY+r.width*9/16;G={x:r.left,w:r.width,b0,dw,dx:n.left-dw*.025,b1:top+dh,far:Math.max(1,b0-top-dh)}};
const put=()=>{const t=cur,w=G.w+(G.dw-G.w)*t,x=G.x+(G.dx-G.x)*t,b=t>=1?G.b1:Math.max(G.b1,G.b0-scrollY),y=b-w*9/16;
 if(t>=1){logo.style.width=G.dw+'px';logo.style.transform=`translate(${G.dx.toFixed(1)}px,${y.toFixed(1)}px)`}else{logo.style.width=G.w+'px';logo.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${(w/G.w).toFixed(4)})`}
 logo.classList.toggle('docked',t>=1);bar.style.setProperty('--k',clamp((t-.86)/.14).toFixed(3));logo.classList.add('set')};
const glide=t=>{lr=0;const d=goal-cur;cur=Math.abs(d)<.002?goal:cur+d*(1-Math.exp(-Math.min(60,t-lt||16)/70));lt=t;put();if(cur!==goal)lr=requestAnimationFrame(glide)};
travel=()=>{const t=clamp(scrollY/G.far);goal=calm?+(t>=1):t;if(cur===null||calm){cur=goal;put()}else{put();if(!lr&&cur!==goal){lt=performance.now();lr=requestAnimationFrame(glide)}}};

remeasure=()=>{measure();cur=null;travel()};

// ---------- Opening screen: the truck arrives, then the scroll drives it past the camera and out of view
const intro=$('.hero .in'),run=$('.run'),exit=$('.exit'),view=$('.view'),veil=$('.veil'),wake=$$('.wake b'),glows=$$('.glow'),streaks=$('.streaks'),lights=[];let hs=0,hl=1;
{const VX=3195,VY=811,NS='http://www.w3.org/2000/svg',add=(t,a,o)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);o.append(e);return e};streaks.replaceChildren();
 const defs=add('defs',{},streaks),lane=(y,w,c,away,sec,wait)=>{const id='g'+streaks.childElementCount,pt=(yy,s,o)=>{const dx=600-VX,dy=yy-VY;return`${(VX+dx*s).toFixed(1)} ${(VY+dy*s+o).toFixed(1)}`};
  const gr=add('linearGradient',{id,x1:away?0:1,x2:away?1:0,y1:0,y2:0},defs);for(const[o,p]of[[0,0],[.7,.55],[1,1]])add('stop',{offset:o,'stop-color':c,'stop-opacity':p},gr);
  const g=add('g',{},streaks);for(const k of[0,20])add('path',{d:`M${pt(y+k,.84,-w*.2)}L${pt(y+k,1,-w/2)}L${pt(y+k,1,w/2)}L${pt(y+k,.84,w*.2)}Z`,fill:`url(#${id})`},g);
  g.style.cssText=`transform-origin:${VX}px ${VY}px;opacity:0`;if(calm)return;const a=[.33,1.75];if(away)a.reverse();
  const k=[];for(let i=0;i<=10;i++){const u=i/10,z=away?mix(1/a[0],1/a[1],u):mix(1/a[0],1/a[1],u),t=sec/(sec+wait);k.push({offset:u*t,transform:`scale(${(1/z).toFixed(4)})`,opacity:i===0||i===10?0:1})}k.push({offset:1,transform:k[10].transform,opacity:0});
  lights.push(g.animate(k,{duration:(sec+wait)*1e3,iterations:Infinity,delay:2600+wait*380}))};
 lane(1318,8,'#ff2027',true,1.5,3.4);lane(1204,6,'#d8e8ff',false,2.1,4.2);lane(1420,10,'#ff2027',true,1.15,5.1);
 if(window.IntersectionObserver)new IntersectionObserver(l=>l.forEach(e=>lights.forEach(a=>e.isIntersecting?a.play():a.pause()))).observe($('.hero'));
 if(!calm&&scrollY<200&&$('.semi').animate){const f=[];for(let i=0;i<=20;i++){const u=i/20,z=1+8.5*Math.pow(1-u,2.1),s=1/z;f.push({offset:u,opacity:i?1:0,transform:`translate(${(222.5*(1-s)).toFixed(2)}%,${(-27.9*(1-s)).toFixed(2)}%) scale(${s.toFixed(4)})`})}
  $('.semi').animate(f,{duration:3300,delay:150,fill:'backwards',easing:'linear'});glows.forEach(g=>g.animate([{opacity:.72,scale:1},{opacity:1,scale:1.9,offset:.35},{opacity:.72,scale:1}],{duration:900,delay:3350,easing:'ease-out'}))}}
if(!calm)part(()=>clamp((scrollY-hs)/hl),p=>{const u=clamp(p/.86),s=1+.58*Math.pow(u,1.5);
 exit.style.transform=`scale(${s.toFixed(4)})`;exit.style.visibility=p>.9?'hidden':'';view.style.transform=`scale(${(1+.05*p).toFixed(4)})`;
 for(const g of glows){g.style.opacity=(.72+.28*soft(0,.3,p)).toFixed(3);g.style.scale=(1+1.5*soft(.02,.7,p)).toFixed(3)}
 intro.style.opacity=(1-soft(.06,.36,p)).toFixed(3);intro.style.visibility=p>.37?'hidden':'';veil.style.opacity=(1-.62*soft(.1,.5,p)).toFixed(3);
 wake.forEach((b,i)=>{const w=soft(.32+i*.09,.72+i*.09,p);b.style.clipPath=`inset(-10% -4% -20% ${((1-w)*100).toFixed(1)}%)`;b.style.transform=`translateX(${((1-w)*7).toFixed(2)}%)`})},80);

 surveys.push(()=>{root.style.setProperty('--sh',Math.ceil(intro.offsetHeight)+'px');hs=Math.max(0,intro.offsetHeight-vh);hl=Math.max(1,run.offsetHeight)});
}

if($('.gate')){
// ---------- Three trailers: scroll down and all the doors swing shut together, scroll up and they open again
const rears=$$('.rear').map(e=>({e,l:e.querySelector('.l'),r:e.querySelector('.r')})),gate=$('.gate');let g0={top:0,h:1};
const face=(leaf,a,sign)=>{const x=Math.abs(a);leaf.style.setProperty('--a',(sign*a).toFixed(2)+'deg');leaf.style.setProperty('--shade',(x>90?.10+(x-90)/13*.12:.5*Math.pow(Math.sin(x*Math.PI/180),1.4)).toFixed(3))};
const swing=(o,c)=>{face(o.r,103*(1-soft(0,.93,c)),1);face(o.l,103*(1-soft(.07,1,c)),-1);o.e.style.setProperty('--dim',(.62*soft(.35,1,c)).toFixed(3));o.e.style.setProperty('--lit',soft(.93,1,c).toFixed(3))};
part(()=>roomy.matches?clamp((clamp((scrollY-g0.top)/Math.max(1,g0.h-vh))-.08)/.78):-1,c=>{if(c>=0)rears.forEach(o=>swing(o,c))},75);
rears.forEach(o=>part(()=>roomy.matches?-1:clamp((vh*.60-(o.mid-scrollY))/(vh*.44)),c=>{if(c>=0)swing(o,c)},75));

 surveys.push(()=>{g0=place(gate);rears.forEach(o=>{const r=place(o.e);o.mid=r.top+r.h/2})});
}

// ---------- Text settles into place
see($$('.rv'),e=>e.classList.add('seen'),{threshold:.2,rootMargin:'0px 0px -6% 0px'});

// ---------- Big numbers count up when they come into view
if(!calm)see($$('[data-count]'),e=>{const end=e.textContent,m=end.match(/[\d,.]+/)[0],n=parseFloat(m.replace(/,/g,'')),d=(m.split('.')[1]||'').length,t0=performance.now();
 const tick=t=>{const u=clamp((t-t0)/1200),v=n*(1-Math.pow(1-u,3));e.textContent=u<1?end.replace(m,v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})):end;if(u<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)},{threshold:.4});

if($('.tour')){
// ---------- Our Services: a filmed walk around the lorry. The scroll position is the play head.
const FILM={"L":[[7.6,0.7254,0.7178,0.1123,0.6629],[7.7,0.6977,0.698,0.0819,0.6266],[7.75,0.6859,0.6902,0.0705,0.6109],[7.8,0.6754,0.6835,0.0611,0.5966],[7.85,0.666,0.6779,0.0533,0.5835],[7.9,0.6576,0.6732,0.0469,0.5711],[7.94,0.6513,0.67,0.0425,0.5611],[7.98,0.6454,0.6673,0.0386,0.5511]],"S":[["a",[0.0,0.3,0.6414,0.6812,0.7065,0.7287,0.7495,0.7698,0.7903,0.8119,0.8599,0.9196,1.05],1],["b",[1.62,1.7579,1.8164,1.8621,1.9005,1.9328,1.962,1.9901,2.0207,2.0385],1],["i",[2.0385,2.0657,2.093,2.1202,2.1475,2.1747,2.202,2.2292,2.2565,2.2837,2.311,2.3382,2.3655,2.3927,2.42],1],["c",[2.6,2.7517,2.8121,2.8569,2.8926,2.9231,2.9578,2.9963,3.08],1],["d",[4.0,4.084,4.1383,4.2767,4.415],1],["e",[4.42,4.632,4.7,4.844,4.95],1],["f",[4.955,4.9941,5.0332,5.0723,5.1114,5.1505,5.1895,5.2286,5.2677,5.3068,5.3459,5.385],1],["g",[6.0,6.42,6.5,6.84,6.8566,6.8731,6.8897,6.9062,6.9228,6.9394,6.9559,6.9725,6.9891,7.0056,7.0222,7.0388,7.0553,7.0719,7.0884,7.105],1],["h",[7.122,7.1729,7.2079,7.2415,7.2776,7.2979,7.3204,7.3464,7.3775,7.4171,7.4703,7.5011,7.5318,7.5626,7.5934,7.6241,7.6549,7.6856,7.7164,7.75,7.7823,7.8153,7.8482,7.8811,7.9141,7.9471,7.98],1]],"s":[["a",[0.0,0.3,0.6812,0.7287,0.7698,0.8119,0.8599,0.9196,1.05],1],["b",[1.62,1.7579,1.8164,1.8621,1.9005,1.9328,1.962,1.9901,2.0207,2.0385],1],["i",[2.0385,2.0657,2.093,2.1202,2.1475,2.1747,2.202,2.2292,2.2565,2.2837,2.311,2.3382,2.3655,2.3927,2.42],1],["c",[2.6,2.7517,2.8121,2.8569,2.8926,2.9231,2.9578,2.9963,3.08],1],["d",[4.0,4.084,4.1383,4.2767,4.415],1],["e",[4.42,4.632,4.7,4.844,4.95],1],["f",[4.955,4.9941,5.0332,5.0723,5.1114,5.1505,5.1895,5.2286,5.2677,5.3068,5.3459,5.385],1],["g",[6.0,6.42,6.5,6.84,6.8566,6.8731,6.8897,6.9062,6.9228,6.9394,6.9559,6.9725,6.9891,7.0056,7.0222,7.0388,7.0553,7.0719,7.0884,7.105],1],["h",[7.122,7.1729,7.2079,7.2415,7.2776,7.2979,7.3204,7.3464,7.3775,7.4171,7.4703,7.5011,7.5318,7.5626,7.5934,7.6241,7.6549,7.6856,7.7164,7.75,7.7823,7.8153,7.8482,7.8811,7.9141,7.9471,7.98],1]],"F":{"w":52,"h":30,"c":16,"m":[0.07417,0.18017,0.06295,0.04984,0.06878,0.04409,0.06735,0.06947,0.05094,0.1045,0.11713,0.09195,0,0.07516,0.07035,0.06673,0.074,0.0806,0.07795,0.08053,0.09581,0.05701,0,0.0691,0.05312,0.02542,0.02339,0.02792,0.02928,0.03727,0.03115,0.03241,0.0286,0.02232,0.02533,0.01613,0.00707,0,0.08318,0.09826,0.08155,0.08623,0.08993,0.09487,0.10069,0.06587,0,0.10826,0.08752,0.1491,0.17384,0,0.02504,0.02605,0.04071,0.01796,0,0.01169,0.02687,0.02871,0.02894,0.04086,0.03873,0.03599,0.03278,0.02457,0.01661,0.01003,0,0.05058,0.01443,0.05248,0.00354,0.01212,0.01705,0.01938,0.02515,0.02961,0.03659,0.04433,0.0221,0.02259,0.02353,0.01841,0.01194,0.03029,0.01222,0.00135,0,0.0826,0.07788,0.08494,0.08424,0.04385,0.03929,0.04725,0.04283,0.05041,0.05129,0.02284,0.01941,0.01898,0.01561,0.01758,0.01209,0.01102,0.01072,0.01017,0.00898,0.00822,0.00719,0.00647,0.00607,0.0054,0.00524,0],"p":["0","a","b","c","d","e","f","g","h","i"]},"M":{"w":30,"h":30,"c":16,"m":[0.03239,0.0826,0.15368,0.1748,0.07745,0.11636,0.14047,0.18685,0,0.09609,0.08794,0.08579,0.09179,0.0946,0.09329,0.11939,0.13054,0.0891,0,0.12227,0.07649,0.04474,0.04949,0.0713,0.06104,0.06352,0.05613,0.0664,0.05687,0.04103,0.04913,0.04425,0.01156,0,0.09267,0.0933,0.09006,0.13127,0.1394,0.0668,0.06623,0.08054,0,0.18647,0.13619,0.11314,0.03883,0,0.03555,0.0572,0.09214,0.03185,0,0.0123,0.03613,0.0532,0.06688,0.07884,0.08356,0.0792,0.07059,0.05766,0.03957,0.01518,0,0.06805,0.02858,0.03447,0.03303,0.02396,0.03457,0.03652,0.0512,0.0626,0.0687,0.0581,0.03576,0.02064,0.04196,0.03453,0.02774,0.06559,0.03153,0.00311,0,0.09849,0.09379,0.10598,0.11831,0.06798,0.07647,0.09546,0.07745,0.09171,0.08763,0.04431,0.0401,0.03128,0.02852,0.03116,0.02353,0.02033,0.01749,0.01638,0.01413,0.01296,0.01116,0.01199,0.01009,0.01023,0.00895,0],"p":["0","a","b","c","d","e","f","g","h","i"]},"T":[["s1","Maintenance operation",0.4416,0.4914,26,-128,26,-74,0.248],["s1","Records",0.5739,0.3054,-26,-92,-10,-62,0.4832],["s1","Daily routines",0.8327,0.3099,26,-78,0,-52,0.9433],["s2","Communication",0.868,0.232,66,-120,-10,-58,0.8579],["s2","Parts",0.7031,0.4819,-196,-40,-96,-52,0.5648],["s2","Shop delays",0.7275,0.7754,-190,46,-96,34,0.6081],["s2","Scheduling",0.7343,0.4224,64,-168,20,-108,0.6202],["s3","Schedules",0.9138,0.1952,-96,-74,-36,-40,0.9764],["s3","Follow-through",0.6862,0.3973,-128,-150,-70,-104,0.5718],["s3","Service intervals",0.8313,0.8015,118,64,14,46,0.8297],["s4","Pre-trip",0.5352,0.3651,70,-176,40,-92,0.3478],["s4b","Post-trip",0.6354,0.4707,104,-176,56,-96,0.5555],["s5","Repeat repairs",0.5479,0.5076,-88,-150,-40,-96,0.2415],["s5","Missed warranty claims",0.5928,0.507,48,-236,34,-142,0.3213],["s5","Parts delays",0.7679,0.4286,120,-132,30,-72,0.6326],["s5","Vendor costs",0.8675,0.7846,20,104,-6,52,0.8096],["s7","Prioritized plan",0.822,0.962,150,-14,-86,-6,0.8528],["s7","Clear next steps",0.757,0.866,160,-22,-92,-10,0.7373],["s7","Check-ins",0.7135,0.803,150,-34,-78,-14,0.66]]},tour=$('.tour'),stick=$('.stick'),filmBox=$('.film'),steps=$$('.step'),cards=$$('.card'),lane=$('.lane'),cab=$('.cab'),shots={},frames=[];
(innerWidth<700&&innerHeight>innerWidth?FILM.s:FILM.S).forEach(([n,g,warp])=>{shots[n]={n,g,base:frames.length,warp};g.forEach((_,i)=>frames.push({n,i,s:0,used:0,src:null}))});
const seek=(n,g)=>{const a=shots[n].g;let i=0;while(i<a.length-2&&g>a[i+1])i++;return clamp(i+(g-a[i])/(a[i+1]-a[i]),0,a.length-1)};
// [from, to, shot, first moment, last moment] in steps of the page. Two equal moments: the picture rests while its card is read.
const REEL=[[-.7,.02,'a',0,.3],[.02,.58,'a',.3,.3,'s0'],[.58,1.1,'a',.3,1.05],[1.1,1.6,'a',1.05,1.05,'s1'],[1.6,1.98,'b',1.62,2.42],[1.98,2.24,'i',0,2.42],[2.24,2.64,'i',2.42,2.42,'s2'],[2.64,3.14,'c',2.6,3.08],[3.14,3.8,'c',3.08,3.08,'s3'],[3.8,3.94],[3.94,4.06,'d',4,4.084],[4.06,4.36,'d',4.084,4.084,'s4'],[4.36,4.62,'d',4.084,4.415],[4.62,4.72],[4.72,4.79,'e',4.42,4.7],[4.79,4.92,'e',4.7,4.7,'s4b'],[4.92,5.02,'e',4.7,4.95],[5.02,5.26,'f',4.955,5.385],[5.26,5.8,'f',5.385,5.385,'s5'],[5.8,5.94],[5.94,6.14,'g',6,6.5],[6.14,6.7,'g',6.5,6.5,'s6'],[6.7,7.06,'g',6.5,7.105],[7.06,7.44,'h',7.122,7.75],[7.44,7.86,'h',7.75,7.75,'s7'],[7.86,8.34,'h',7.75,7.98],[8.34,9.5,'h',7.98,7.98]].map(([a,b,n,g0,g1,k])=>({a,b,n,k,g0,g1,t0:n&&seek(n,g0),t1:n&&seek(n,g1)}));
const spot_=P=>{let i=0;while(i<REEL.length-1&&P>=REEL[i].b)i++;const r=REEL[i],u=clamp((P-r.a)/(r.b-r.a));
 const z=r.k?1+.035*u:REEL[i-1]&&REEL[i-1].k?mix(1.035,1,soft(0,1,u)):1;                       // slow push in while a picture rests
 if(r.n){const s=shots[r.n],e=r.k?0:u*u*(3-2*u),t=r.n==='h'?seek('h',mix(r.g0,r.g1,e)):mix(r.t0,r.t1,e),j=Math.min(s.g.length-1,Math.floor(t)),f=t-j;return{a:s.base+j,b:f>.001?s.base+j+1:s.base+j,m:f,warp:s.warp,z,k:r.k,on:u}}
 const p=REEL[i-1],q=REEL[i+1];return{a:shots[p.n].base+Math.round(p.t1),b:shots[q.n].base+Math.round(q.t0),m:soft(0,1,u),cut:1,z,on:u}};
const small=innerWidth<700&&innerHeight>innerWidth,dirp='assets/film/'+(small?'m/':''),FW=small?1:16/9,flows=small?FILM.M:FILM.F;
const stills={},still=k=>{if(!stills[k]){const i=new Image;i.alt='';i.decoding='async';i.src=dirp+k+'.webp';filmBox.append(i);stills[k]=i}return stills[k]};stills.s0=$('.film picture img');
let tops=[],W=1,H=1,left=0,P=0,cv=$('#stage'),gl=null,ctx=null,prog,U,live=false,off=calm||!!(navigator.connection&&navigator.connection.saveData),begun=false,flowPx=null,clock=0,busyL=0,busyD=0,drawn='';
const AX=.72;
// ---- drawing: neighbouring frames are bent towards each other along the measured motion, so few pictures give a smooth move
const boot=()=>{gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl){ctx=cv.getContext('2d',{alpha:false});return!!ctx}
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};prog=gl.createProgram();
 gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 q;varying vec2 p;void main(){p=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}'));
 gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 p;uniform sampler2D A,B,F;uniform float t,w;uniform vec2 m;uniform vec4 c;void main(){vec2 u=c.xy+p*c.zw;vec2 d=(texture2D(F,u).xy-.50196)*m;gl_FragColor=mix(texture2D(A,u-d*t),texture2D(B,u+d*(1.-t)),w);}'));
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){gl=null;return false}gl.useProgram(prog);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const q=gl.getAttribLocation(prog,'q');gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);
 U={};for(const n of['A','B','F','t','w','m','c'])U[n]=gl.getUniformLocation(prog,n);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform1i(U.F,2);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();off=true;live=false;tour.classList.remove('live');show(P)});return true};
const tex=(src,w,h,smooth)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);return t};
let nil=null;const flowTex={},flowOf=i=>{if(!flowPx)return null;if(!flowTex[i]){const n=flows.w*flows.h*4;flowTex[i]=tex(flowPx.subarray(i*n,i*n+n),flows.w,flows.h)}return flowTex[i]};
const paint=(a,b,m,warp)=>{const k=Math.max(W/FW,H),fw=k*FW,fh=k,ox=(W-fw)*AX,oy=(H-fh)*.5;clock++;a.used=b.used=clock;
 if(gl){gl.viewport(0,0,cv.width,cv.height);nil=nil||tex(new Uint8Array([128,128,0,255]),1,1);const f=warp&&flowOf(a.base);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,f||nil);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,b.tex);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,a.tex);
  const s=f?flows.m[a.base]*255/127:0;gl.uniform2f(U.m,s,s*FW);gl.uniform1f(U.t,m);gl.uniform1f(U.w,f?soft(.12,.88,m):m);gl.uniform4f(U.c,-ox/fw,-oy/fh,W/fw,H/fh);gl.drawArrays(gl.TRIANGLES,0,3)}
 else{const r=cv.width/W;ctx.globalAlpha=1;ctx.drawImage(a.bmp,ox*r,oy*r,fw*r,fh*r);if(m>.004&&b!==a){ctx.globalAlpha=m;ctx.drawImage(b.bmp,ox*r,oy*r,fw*r,fh*r)}}};
// ---- loading: a light pack with every fourth picture first, then the shots nearest to the visitor
const byName={},asked={};frames.forEach((f,i)=>{f.base=i;byName[f.n+String(f.i).padStart(2,'0')]=f});
const bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Blob([u],{type:'image/webp'})};
const open_=blob=>{const pic=()=>new Promise((y,n)=>{const i=new Image,u=URL.createObjectURL(blob);i.onload=()=>{URL.revokeObjectURL(u);y(i)};i.onerror=n;i.src=u});return window.createImageBitmap?createImageBitmap(blob).catch(pic):pic()};
window.RFLfilm=(k,o)=>{for(const n in o)if(n!=='flow'&&byName[n]){byName[n].src=o[n];byName[n].s=2}
 if(o.flow)open_(bytes(o.flow)).then(i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,i.width,i.height).data,n=flows.w*flows.h*4,q=new Uint8Array(n*frames.length);
  for(let f=0;f<frames.length;f++){const cx=(f%flows.c)*flows.w,cy=Math.floor(f/flows.c)*flows.h;for(let r=0;r<flows.h;r++){const s=((cy+r)*i.width+cx)*4;q.set(d.subarray(s,s+flows.w*4),f*n+r*flows.w*4)}}flowPx=q;drawn='';show(P)}).catch(()=>{});
 wish()};
const pack=()=>{while(busyL<(asked[0]?2:1)){const c=frames[spot_(P).a].n,far=k=>k==='0'?-1:Math.abs('abicdefgh'.indexOf(k)-'abicdefgh'.indexOf(c)),k=flows.p.filter(k=>!asked[k]).sort((a,b)=>far(a)-far(b))[0];if(!k)return;asked[k]=1;busyL++;
 const t=document.createElement('script');t.async=true;t.src=dirp+'film-'+k+'.js';t.onload=t.onerror=()=>{busyL--;t.remove();pack()};document.head.append(t)}};
const decode=f=>{f.s=3;busyD++;open_(bytes(f.src)).then(b=>{if(gl){f.tex=tex(b);if(b.close)b.close()}else f.bmp=b;f.s=4;f.used=++clock;busyD--;trim();wish();show(P)},()=>{busyD--;f.s=9})};
const trim=()=>{const on=frames.filter(f=>f.s===4);if(on.length<=16)return;on.sort((a,b)=>a.used-b.used).slice(0,on.length-16).forEach(f=>{if(f.tex)gl.deleteTexture(f.tex);if(f.bmp&&f.bmp.close)f.bmp.close();f.tex=f.bmp=null;f.s=2})};
const wish=()=>{if(!begun||off)return;const s=spot_(P),order=[s.a,s.b];for(let k=1;k<=5;k++)order.push(s.b+dir*k);order.push(s.a-dir,s.a-2*dir);
 for(const i of order){const f=frames[i];if(busyD>=3)return;if(f&&f.s===2)decode(f)}
 if(!busyD&&frames[s.a].s<2){const c=frames.filter(f=>f.s===2&&f.n===frames[s.a].n).sort((x,y)=>Math.abs(x.base-s.a)-Math.abs(y.base-s.a))[0];if(c&&Math.abs(c.base-s.a)<5&&!frames.some(f=>f.s===4&&f.n===c.n&&Math.abs(f.base-s.a)<=Math.abs(c.base-s.a)))decode(c)}};
const pick=(i,step)=>{const n=frames[i].n;for(let k=0;k<24;k++){const f=frames[i+step*k];if(!f||f.n!==n)return null;if(f.s===4)return f}return null};
// ---- labels sit on fixed points of each resting picture
const svg=$('.tags svg'),NS='http://www.w3.org/2000/svg',tags=FILM.T.map(([k,t,x,y,dx,dy,mx,my,sx])=>{const e=document.createElement('div');e.className='tag';e.textContent=t;const l=document.createElementNS(NS,'line'),c=document.createElementNS(NS,'circle');c.setAttribute('r',5);svg.append(l,c);$('.tags').append(e);return{k,x:small?sx:x,y,d:small?[mx,my]:[dx,dy],e,l,c,on:false}});
const pin=(key,u,z)=>{let n=0;const k=Math.max(W/FW,H),fw=k*FW,fh=k,ox=(W-fw)*AX,oy=(H-fh)*.5,cx=W*(wide.matches?.72:.5),cy=H*(wide.matches?.52:.5),q=wide.matches?Math.min(1.1,H/860):1;
 for(const t of tags){const on=t.k===key&&u>.06+.10*n&&u<.985&&t.x!==null;if(t.k===key)n++;if(on!==t.on){t.on=on;for(const e of[t.e,t.l,t.c])e.classList.toggle('on',on)}if(t.k!==key||t.x===null)continue;
  const x=cx+(ox+t.x*fw-cx)*z,y=cy+(oy+t.y*fh-cy)*z,w=t.w||(t.w=t.e.offsetWidth),h=t.h||(t.h=t.e.offsetHeight),lx=clamp(x+t.d[0]*q-w/2,left+14,W-w-12),ly=clamp(y+t.d[1]*q-h/2,wide.matches?102:8,H-h-10);
  t.e.style.transform=`translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`;const ex=clamp(x,lx+10,lx+w-10),ey=ly+h/2<y?ly+h:ly;t.l.setAttribute('x1',x);t.l.setAttribute('y1',y);t.l.setAttribute('x2',ex);t.l.setAttribute('y2',ey);t.c.setAttribute('cx',x);t.c.setAttribute('cy',y)}};
// ---- one position in, one picture out
const flood=$('.flood'),flare=$('.flare'),STOPS=['s0','s1','s2','s3','s4','s5','s6','s7','s7'];let shownK='s0';
const show=p=>{P=p;const s=spot_(p),k=off?STOPS[clamp(Math.floor(p),0,8)]:s.k||'';
 filmBox.style.transform=off?'':`scale(${s.z.toFixed(4)})`;
 if(k&&begun)still(k);const ready=k&&stills[k]&&stills[k].complete&&stills[k].naturalWidth;
 const want=k&&(ready||off)?k:live?'':shownK;if(want!==shownK){if(stills[shownK])stills[shownK].classList.remove('on');if(want)still(want).classList.add('on');shownK=want}
 const nx=begun&&!off&&ready&&STOPS[STOPS.indexOf(k==='s4b'?'s4':k)+dir];if(nx)still(nx);
 if(k&&!ready&&stills[k]&&!stills[k].w){stills[k].w=1;stills[k].addEventListener('load',()=>show(P),{once:true})}
 pin(off?({s4:'s4'}[k]||k):s.k||'',off?.5:s.on,off?1:s.z);
 if(!off&&begun){let a=frames[s.a],b=frames[s.b],m=s.m,w=s.warp&&!s.cut;if(a.s!==4||b.s!==4){w=false;if(s.cut){a=a.s===4?a:pick(s.a,-1);b=b.s===4?b:pick(s.b,1);if(!a||!b){a=b=a||b;m=0}}else{const lo=pick(s.a,-1),hi=pick(s.b,1);if(lo&&hi&&lo!==hi){m=clamp((s.a+s.m-lo.base)/(hi.base-lo.base));a=lo;b=hi}else{a=b=lo||hi;m=0}}wish()}
  if(a&&b){const id=a.base+'|'+b.base+'|'+m.toFixed(3)+w+W+H;if(id!==drawn){drawn=id;paint(a,b,m,w)}if(!live){live=true;tour.classList.add('live')}}}
 const f=soft(8.08,8.5,p);let x=W*.6,y=H*.7,q0=.1;if(p>7.4){const h=shots[frames[s.a].n],t=clamp(s.a+s.m-h.base,0,h.g.length-1),j=Math.min(h.g.length-2,Math.floor(t)),g=mix(h.g[j],h.g[j+1],t-j),A=FILM.L;let i=0;while(i<A.length-2&&g>A[i+1][0])i++;const e=clamp((g-A[i][0])/(A[i+1][0]-A[i][0])),v=n=>mix(A[i][n],A[i+1][n],e),k=Math.max(W/FW,H),fw=k*FW,cx=W*(wide.matches?.72:.5),cy=H*(wide.matches?.52:.5);
  x=cx+((W-fw)*AX+v(small?4:1)*fw-cx)*s.z;y=cy+((H-k)*.5+v(2)*k-cy)*s.z;q0=v(3)*fw*(small?16/9:1)*s.z/(.24*.64*Math.min(innerWidth,vh))}
 flare.style.opacity=off?0:(soft(7.9,8.06,p)*(1-soft(.05,.5,f))).toFixed(3);
 if(!off){flare.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px) scale(${mix(q0,2,Math.pow(soft(8.02,8.48,p),1.6)).toFixed(3)})`;flood.style.opacity=soft(0,.4,f).toFixed(3);if(!wide.matches)tour.style.backgroundColor=f>0?`rgb(${[[10,225],[28,10],[64,18]].map(([a,b])=>Math.round(mix(a,b,soft(.25,1,f)))).join()})`:'';flood.style.display=f>0?'block':'none';if(f>0){const q=Math.pow(f,1.7)*Math.hypot(Math.max(x,W-x),Math.max(y,H-y))/(.26*Math.max(innerWidth,vh));flood.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px) scale(${(q*mix(2.3,1,f)).toFixed(4)},${(q*mix(.8,1,f)).toFixed(4)})`}}
 const i=clamp(p-1,0,6.99),c=clamp(Math.floor(i)+soft(.68,1,i%1),0,6);cab.style.top=`calc(12px + ${(c/6*100).toFixed(2)}% - ${(c/6*24).toFixed(1)}px)`;stops.forEach((e,k)=>e.classList.toggle('past',k<=c+.3))};
const stops=cards.map((c,i)=>{const a=document.createElement('a');a.href='#'+c.parentNode.id;a.tabIndex=-1;a.title=c.querySelector('h3').textContent;a.style.top=`calc(12px + ${(i/6*100).toFixed(2)}% - ${(i/6*24).toFixed(1)}px)`;lane.insertBefore(a,cab);return a});
const where=()=>{const line=scrollY+(wide.matches?vh*.5:mix(stickB,vh,.4));let i=0;while(i<steps.length-1&&line>=tops[i+1][0])i++;return clamp(i+(line-tops[i][0])/tops[i][1],-.7,9)};let stickB=0;
{let p=null,last=0,run=0;const go=t=>{run=0;const g=where(),el=last?Math.min(.3,(t-last)/1e3):.016;last=t;let d=g-p;if(Math.abs(d)>1.7){p=g-Math.sign(d)*.85;d=g-p}p=Math.abs(d)<.0005?g:p+d*(1-Math.exp(-el/.13));show(p);if(p!==g)run=requestAnimationFrame(go);else last=0};
 roll=now=>{if(p===null||now||calm){p=where();show(p)}else if(!run&&p!==where())run=requestAnimationFrame(go)}}
const begin=()=>{if(begun)return;begun=true;if(off){show(P);return}if(!boot()){off=true;show(P);return}
 cv.width=Math.round(W*DPR());cv.height=Math.round(H*DPR());
 pack();show(P)};
const DPR=()=>Math.min(devicePixelRatio||1,1600/Math.max(W,1),2);
if(!window.IntersectionObserver)begin();else{new IntersectionObserver((l,o)=>{if(l.some(e=>e.isIntersecting)){o.disconnect();begin()}},{rootMargin:'1100px 0px'}).observe(tour);if(!small&&(!navigator.connection||navigator.connection.effectiveType==='4g'))addEventListener('load',()=>setTimeout(begin,5200))}

turned=wish;
 surveys.push(()=>{cards.forEach(c=>c.style.setProperty('--h',c.offsetHeight/2+'px'));tops=steps.map(s=>{const r=place(s);return[r.top,Math.max(1,r.h)]});W=stick.clientWidth;H=stick.clientHeight;stickB=parseFloat(getComputedStyle(stick).top)+H||H;left=wide.matches?cards[0].getBoundingClientRect().right:0;if(begun&&!off){cv.width=Math.round(W*DPR());cv.height=Math.round(H*DPR());drawn=''}for(const t of tags)t.w=t.h=0});
}

if($('.wall')){
// ---------- The road keeps score: photos ride past, each with its own line
const wall=$('.wall'),hold=$('.hold'),reel=$('.reel'),strip=$('.strip'),figs=$$('.strip figure'),btns=$$('.arrows button'),N=figs.length-1;let h0={top:0,h:1},cw=1,at=0;
if(!calm){part(()=>clamp((clamp((scrollY-h0.top)/Math.max(1,h0.h-vh))-.05)/.9)*N,u=>{const i=Math.floor(u);at=i+soft(.2,.8,u-i);strip.style.transform=`translate3d(${(-at*cw).toFixed(1)}px,0,0)`;
 figs.forEach((f,k)=>{const d=clamp(k-at,-2.2,2.2),g=f.firstElementChild,c=f.lastElementChild,o=1-soft(.16,.6,Math.abs(d));f.style.zIndex=9-Math.round(Math.abs(d)*3);f.style.perspectiveOrigin=`${(50-d*100).toFixed(1)}% 50%`;g.style.transform=`translateX(${(-d*Math.abs(d)*7).toFixed(2)}%) translateZ(${(-150+Math.pow(Math.abs(d),1.7)*120).toFixed(1)}px) rotateY(${(-d*34).toFixed(2)}deg)`;c.style.opacity=o.toFixed(3);c.style.transform=`translateX(${(d*16).toFixed(1)}%)`});
 btns[0].disabled=at<.5;btns[1].disabled=at>N-.5});
 const turn=n=>{const i=clamp(Math.round(at)+n,0,N);scrollTo({top:h0.top+(i/N*.9+.05)*(h0.h-vh),behavior:'smooth'})};
 btns.forEach((b,i)=>b.addEventListener('click',()=>turn(i?1:-1)));reel.tabIndex=0;reel.addEventListener('keydown',e=>{const n={ArrowLeft:-1,ArrowRight:1}[e.key];if(n){e.preventDefault();turn(n)}});
 let sx=0,sy=0;reel.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});reel.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(t.clientY-sy)*1.4)turn(dx<0?1:-1)},{passive:true})}

 surveys.push(()=>{h0=place(hold);cw=figs[0].offsetWidth});
}

// Cards lean gently toward the pointer
const lean=(area,card,ay,ax,y0=0)=>{if(calm||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;area.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();card.style.setProperty('--ry',(y0+clamp((e.clientX-r.left-r.width/2)/r.width*ay,-ay,ay)).toFixed(2)+'deg');card.style.setProperty('--rx',clamp(-(e.clientY-r.top-r.height/2)/r.height*ax,-ax,ax).toFixed(2)+'deg')});area.addEventListener('pointerleave',()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry')})};

if($('.bill')){
// ---------- The bill prints itself line by line
const bill=$('.bill'),rows=$$('.bill dl div');let b0={top:0,h:1};
if(!calm)part(()=>clamp((vh*.86-(b0.top-scrollY))/(b0.h*.95)),q=>rows.forEach((r,k)=>{const o=soft((k+.6)/8,(k+2)/8,q);r.style.opacity=o.toFixed(3);r.style.transform=`translateY(${((1-o)*-14).toFixed(1)}px)`}));
lean($('.two'),bill,7,5,-3);

 surveys.push(()=>{b0=place(bill)});
}

if($('.meter')){
// ---------- Downtime meter: only the visitor's own numbers
{const usd=n=>'$'+Math.round(n).toLocaleString('en-US'),I=['#m1','#m2','#m3'].map($),O=['#o1','#o2','#o3'].map($),sum=$('#sum'),one=$('#one');
 const calc=()=>{const[a,b,c]=I.map(i=>+i.value);I.forEach(i=>i.style.setProperty('--v',((i.value-i.min)/(i.max-i.min)).toFixed(4)));O[0].textContent=a;O[1].textContent=b;O[2].textContent=usd(c);sum.textContent=usd(a*b*c);sum.style.setProperty('--len',sum.textContent.length);one.textContent=usd(a*c);I[2].setAttribute('aria-valuetext',usd(c)+' per day')};
 I.forEach(i=>i.addEventListener('input',calc));$('.meter form').addEventListener('submit',e=>e.preventDefault());calc()}

}

if($('.rig')){
// ---------- Two trucks, one of them pulling its weight
const rigs=$$('.rig');let r0=[];
if(!calm)rigs.forEach((r,k)=>part(()=>clamp((vh*.96-((r0[k]||{top:0}).top-scrollY))/(vh*.62)),q=>{r.querySelector('img').style.transform=k?`translateX(${((1-soft(0,.9,q))*-9).toFixed(2)}%)`:`translateX(${((1-soft(0,.82,q))*-104).toFixed(2)}%)`;r.style.setProperty('--g',soft(.42,1,q).toFixed(3))}));

 surveys.push(()=>{r0=rigs.map(place)});
}

if($('.talk')){
const talk=$('.talk'),fleet=$('.fleet');let t0={top:0,h:1};
if(!calm)part(()=>clamp((scrollY+vh-t0.top)/(vh+t0.h)),u=>{fleet.style.transform=`translateY(${((u-.5)*-9).toFixed(2)}%)`});
lean(talk,$('.desk'),7,6);
 surveys.push(()=>{t0=place(talk)});
}

// ---------- Contact: photo drifts behind the card. Footer: the last truck drives home as the page ends
const home=$('.home'),homeImg=$('.home img');let f0={top:0,h:1};
if(!calm)part(()=>clamp((scrollY+vh-f0.top)/Math.max(1,page-f0.top-6)),u=>{const w=home.clientWidth,i=homeImg.offsetWidth||w*.4;homeImg.style.transform=`translateX(${mix(-i,w-i-Math.max(16,w*.03),soft(0,1,u)).toFixed(1)}px)`});
surveys.push(()=>{f0=place($('footer'))});

// ---------- Sizes are read once here, never during the scroll
const reset=()=>{vh=innerHeight;for(const s of surveys)s();page=root.scrollHeight;remeasure();for(const k of parts)k.cur=null;beat(performance.now());roll(true)};
reset();
addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-lastY)>1){const d=y>lastY?1:-1;if(d!==dir){dir=d;root.dataset.dir=d>0?'down':'up';turned()}}lastY=y;travel();kick();roll()},{passive:true});
let rw=innerWidth,rt=0;addEventListener('resize',()=>{if(innerWidth!==rw||wide.matches||Math.abs(innerHeight-vh)>130){rw=innerWidth;clearTimeout(rt);rt=setTimeout(reset,60)}});addEventListener('load',reset);if(document.fonts)document.fonts.ready.then(reset);

if($('#copy')){
// ---------- Copy the address
const copy=$('#copy');
copy.addEventListener('click',async()=>{const a='jramirez@rollingfleetlogistics.com';try{await navigator.clipboard.writeText(a);copy.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents($('#mail'));const s=getSelection();s.removeAllRanges();s.addRange(r);copy.textContent='Address selected'}setTimeout(()=>copy.textContent='Copy email address',2400)});
}

}

