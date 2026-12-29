// Bewegte Szene im Einstieg von /workshop/avd27/: derselbe Mensch mit und ohne Entscheidung heute.
// Reines SVG ohne Bibliothek. Läuft einmal und bleibt auf dem Schlussbild stehen.
(function(){
'use strict';
const box=document.querySelector('.ws-scene');
if(!box||!window.IntersectionObserver)return;
const NS='http://www.w3.org/2000/svg',W='#FBFBFA',L='#DAFF00',D='#2A3533',G='#8B9492';
const el=(p,t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
const set=(e,a)=>{for(const k in a)e.setAttribute(k,a[k])};
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=t=>(t=cl(t),t*t*(3-2*t));
const pt=(o,d,a,l)=>({x:o.x+d*Math.sin(a)*l,y:o.y+Math.cos(a)*l});


/* Figur: Gelenke werden berechnet, dadurch altert sie fließend */
function walk(x,gy,ph,a,d,amp,bend=0){
  const A=mix(.52,.24,a)*amp,b=a*.16,o={};
  const leg=p=>{const t=A*Math.sin(p)+b,k=b*2+A*1.3*Math.max(0,Math.cos(p));return[t,t-k]};
  const l1=leg(ph),l2=leg(ph+Math.PI),h=q=>14*Math.cos(q[0])+14*Math.cos(q[1]);
  o.hip={x,y:gy-3-Math.max(h(l1),h(l2))};
  [['a',l1],['b',l2]].forEach(([n,q])=>{o['k'+n]=pt(o.hip,d,q[0],14);o['f'+n]=pt(o['k'+n],d,q[1],14);o['t'+n]={x:o['f'+n].x+d*5,y:o['f'+n].y}});
  const ln=mix(.05,.58,a*a*a)*(1-bend)+1.55*bend;
  o.sh={x:o.hip.x+d*Math.sin(ln)*24,y:o.hip.y-Math.cos(ln)*24};
  o.hd={x:o.sh.x+d*(Math.sin(ln)*8+a*3+1),y:o.sh.y-13+a*2.5};
  if(bend>0)o.hd={x:mix(o.hd.x,o.sh.x+d*12,bend),y:mix(o.hd.y,o.sh.y-1,bend)};
  const s=A*.95;
  [['a',ph+Math.PI],['b',ph]].forEach(([n,p])=>{const t=s*Math.sin(p);o['e'+n]=pt(o.sh,d,t,11);o['h'+n]=pt(o['e'+n],d,t+.35,10)});
  const c=ss((a-.76)/.16);
  o.ea={x:mix(o.ea.x,o.sh.x+d*6,c),y:mix(o.ea.y,o.sh.y+10,c)};
  o.ha={x:mix(o.ha.x,o.sh.x+d*15,c),y:mix(o.ha.y,gy-29,c)};
  return o}
function sit(x,gy,d){const h={x,y:gy-19},s={x:x-d*5,y:gy-43};return{hip:h,ka:{x:x+d*15,y:gy-20},fa:{x:x+d*17,y:gy-3},ta:{x:x+d*22,y:gy-3},kb:{x:x+d*14,y:gy-19},fb:{x:x+d*21,y:gy-4},tb:{x:x+d*26,y:gy-5},sh:s,hd:{x:s.x+d*2,y:s.y-13},ea:{x:s.x+d*7,y:s.y+11},ha:{x:s.x+d*17,y:s.y+8},eb:{x:s.x+d*5,y:s.y+12},hb:{x:s.x+d*14,y:s.y+15}}}
const lerpO=(p,q,t)=>{const o={};for(const k in p)o[k]={x:mix(p[k].x,q[k].x,t),y:mix(p[k].y,q[k].y,t)};return o};
/* Kopf im Halbprofil: Haare, Bart und Brille wechseln mit dem Alter */
class Man{constructor(p,c=W,hc='#A9B3B0',mouth='M3 5.6Q5.4 7.4 7.6 5.4'){this.g=el(p,'g',{fill:'none',stroke:c,'stroke-linecap':'round','stroke-linejoin':'round'});const m=(w,op=1)=>el(this.g,'path',{'stroke-width':w,opacity:op});
  this.ab=m(4,.55);this.lb=m(5,.55);this.bag=el(this.g,'path',{'stroke-width':2.5});this.la=m(5);this.to=m(9);this.cane=m(2.6);this.aa=m(4);
  const h=this.h=el(this.g,'g',{stroke:'none'}),I='#0E1514';el(h,'circle',{r:9.6,fill:c});
  this.old=el(h,'path',{fill:hc,d:'M-9.2 -3.4Q-11.4 -.6 -10.4 3Q-9 6.4 -6 6Q-4.6 2.6 -5.6 -1.4Q-6.8 -4 -9.2 -3.4Z'});
  this.beard=el(h,'path',{fill:hc,d:'M-4.6 3.4Q-1 5 1.6 3.4Q5 2 9.2 2.8Q10 7.6 6.2 10Q1.6 12.4 -2.4 9.8Q-5.4 7.4 -4.6 3.4Z'});
  this.hair=el(h,'path',{fill:'#5E6C68',d:'M-9.4 3Q-12.4 -4.6 -8 -9Q-3 -13 4 -11.6Q9.4 -10.4 9.6 -5Q5 -5.6 .6 -5.4Q-3.6 -5 -4.8 -2Q-5.2 1.4 -6.4 3.4Z'});
  el(h,'circle',{cx:5.4,cy:-1,r:1.25,fill:I});
  this.sm=el(h,'path',{d:mouth,fill:'none',stroke:I,'stroke-width':1.3});
  this.gl=el(h,'path',{d:'M2 -1a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0M2 -1.4L-6 -2.4',fill:'none',stroke:I,'stroke-width':1.4})}
 draw(o,a,d,gy,cane=1,tilt=0){const P=(...q)=>'M'+q.map(k=>o[k].x.toFixed(1)+' '+o[k].y.toFixed(1)).join('L');
  set(this.lb,{d:P('hip','kb','fb','tb')});set(this.la,{d:P('hip','ka','fa','ta')});set(this.ab,{d:P('sh','eb','hb')});set(this.aa,{d:P('sh','ea','ha')});set(this.to,{d:P('sh','hip')});
  set(this.h,{transform:`translate(${o.hd.x.toFixed(1)} ${(o.hd.y-1.5).toFixed(1)}) scale(${d} 1) rotate(${tilt.toFixed(1)})`});
  set(this.hair,{opacity:1-ss((a-.4)/.3)});set(this.old,{opacity:ss((a-.45)/.3)});set(this.beard,{opacity:ss((a-.5)/.3)});set(this.gl,{opacity:ss((a-.3)/.15)});
  const bg=ss((a-.25)/.1)*(1-ss((a-.68)/.07)),h=o.hb;set(this.bag,{d:`M${h.x-3} ${h.y+4}V${h.y+1}H${h.x+3}V${h.y+4}M${h.x-8} ${h.y+4}H${h.x+8}V${h.y+14}H${h.x-8}Z`,opacity:bg});
  const c=ss((a-.76)/.16)*cane,q=o.ha;set(this.cane,{d:`M${q.x-d*5} ${q.y+3}Q${q.x-d*4} ${q.y-3} ${q.x+d*1} ${q.y}L${q.x+d*4} ${gy-2}`,opacity:c})}}
function chair(p,x,gy,d){return el(p,'path',{d:`M${x-d*15} ${gy-46}L${x-d*10} ${gy-12}H${x+d*10}M${x-d*9} ${gy-12}L${x-d*13} ${gy-1}M${x+d*8} ${gy-12}L${x+d*11} ${gy-1}`,fill:'none',stroke:L,'stroke-width':4,'stroke-linecap':'round','stroke-linejoin':'round',opacity:0})}
function stack(p,x,gy,n){const c=[];for(let i=0;i<n;i++)c.push(el(p,'rect',{x:x-9,y:gy-6-i*5.6,width:18,height:4.2,rx:2,fill:L,opacity:0}));return k=>c.forEach((r,i)=>{const t=cl(k*(n+2)-i,0,1);set(r,{opacity:t,y:gy-6-i*5.6-(1-t)*12})})}
const cup=(p,x,y,d)=>{const g=el(p,'g',{opacity:0,fill:'none',stroke:W,'stroke-width':2,'stroke-linecap':'round'});el(g,'path',{d:`M${x-4} ${y-5}H${x+4}V${y}Q${x+4} ${y+3} ${x} ${y+3}Q${x-4} ${y+3} ${x-4} ${y}Z`,fill:W});el(g,'path',{d:`M${x-1.5} ${y-9}q-2 -2 0 -4t0 -4M${x+2.5} ${y-9}q-2 -2 0 -4t0 -4`,'stroke-width':1.4});return g};
const mk=(cls,vb)=>{const s=document.createElementNS(NS,'svg');set(s,{viewBox:vb,class:cls,'aria-hidden':'true'});return s};

const reach=(o,d,q,w)=>{o.ha={x:mix(o.ha.x,q.x,w),y:mix(o.ha.y,q.y,w)};o.ea={x:mix(o.ea.x,(o.sh.x+q.x)/2-d*2,w),y:mix(o.ea.y,(o.sh.y+q.y)/2+3,w)}};
const bottle=p=>{const g=el(p,'g',{});el(g,'path',{d:'M-1.6 -12H1.6V-8.6Q3.6 -7.4 3.6 -5V0H-3.6V-5Q-3.6 -7.4 -1.6 -8.6Z',fill:'#D5DAD8'});el(g,'path',{d:'M-3.6 -4.6H3.6V-2H-3.6Z',fill:'#6E7876'});return(x,y,r=0,o=1,k=1)=>set(g,{transform:`translate(${x} ${y}) rotate(${r}) scale(${k})`,opacity:o})};
function scene(){const s=mk('ws-scene-svg','0 10 350 107'),gy=94,C='#B4BBB9';
  el(s,'path',{d:`M4 ${gy}H346`,stroke:'#48524F','stroke-width':2,'stroke-linecap':'round'});
  const xs=[138,115,92],ns=[3,7,12],st=xs.map((x,i)=>stack(s,x,gy,ns[i]));
  /* Pfandautomat */
  const mc=el(s,'g',{opacity:0});el(mc,'rect',{x:313,y:36,width:31,height:gy-37,rx:4,fill:'#18211F',stroke:C,'stroke-width':2.4});const hole=el(mc,'circle',{cx:323,cy:55,r:6.5,fill:'#0E1514',stroke:C,'stroke-width':2.2});
  el(mc,'path',{d:'M335 50V60M319 72H338M319 79H338M319 86H338',stroke:'#6E7876','stroke-width':2,'stroke-linecap':'round'});
  const sum=el(s,'text',{x:329,y:29,opacity:0});sum.style.cssText='font-size:12.5px;font-weight:700;direction:ltr;fill:#FBFBFA';
  const ch=chair(s,40,gy,1),bag=el(s,'path',{fill:'#18211F',stroke:C,'stroke-width':2.2,'stroke-linejoin':'round'}),bin=[0,1].map(()=>bottle(s)),r=new Man(s,C,'#F1F4F2','M3.2 6.2H7.2'),bs=[0,1,2].map(()=>bottle(s)),l=new Man(s),cp=cup(s,60,gy-38,1);
  const tx=(x,c,f)=>{const e=el(s,'text',{x,y:112,opacity:0});e.style.fill=f;e.textContent=c;return e},a1=tx(288,'بدون قرار منك اليوم',C),a2=tx(58,'مع قرار اليوم',L),a0=tx(175,'إنت هلق','#FBFBFA');
  const bx=[214,244,272],SX=175,EX=273;let ph=0,lk=0,ph2=0,lx=SX;
  /* rechts: gehen, dreimal bücken, dann am Automaten einwerfen */
  const seg=[[1.2,2.4,SX,bx[0]-15],[3.2,4.1,bx[0]-15,bx[1]-15],[4.9,5.7,bx[1]-15,bx[2]-15],[6.5,7.3,bx[2]-15,EX]],pk=[2.4,4.1,5.7],fd=[7.6,8.5,9.4];
  return{s,dur:10.8,f(t,re){if(re){ph=ph2=lk=0;lx=SX}
    const k=cl((t-1.2)/5),a=cl(k*1.02);ph+=(k-lk)*130*Math.PI/(56*Math.sin(mix(.52,.24,a)));lk=k;const am=ss((t-1)/.3)*(1-ss((t-5.9)/.4)),xl=mix(SX,44,k),z=ss((t-6.3)/.9);
    let o=walk(xl,gy,ph,a,-1,am);if(z>0)o=lerpO(o,sit(40,gy,1),z);l.draw(o,a,z>.5?1:-1,gy,1-ss(z*3));
    let xr=SX,mv=0;seg.forEach(([p,q,m,n])=>{if(t>=p)xr=mix(m,n,ss((t-p)/(q-p)));if(t>p&&t<q)mv=Math.max(mv,Math.min(ss((t-p)/.2),ss((q-t)/.2)))});
    const ar=cl((t-1.2)/5.2);ph2+=(xr-lx)*Math.PI/(56*Math.sin(mix(.52,.24,ar)));lx=xr;
    let bd=0,hand=null;pk.forEach((p,i)=>{const u=(t-p)/.8;if(u>0&&u<1){bd=Math.sin(Math.PI*u);hand=[i,u]}});
    const q=walk(xr,gy,ph2,ar*.93,1,mv,bd*.92);
    q.hb={x:q.hip.x-10,y:q.hip.y-1};q.eb={x:(q.sh.x+q.hb.x)/2-4,y:(q.sh.y+q.hb.y)/2};
    if(hand){const[i,u]=hand;u<.5?reach(q,1,{x:bx[i],y:gy-9},bd):reach(q,1,{x:q.hb.x+4,y:q.hb.y},ss((u-.5)*2)*.9+.1*bd)}
    let fk=-1,fu=0;fd.forEach((p,i)=>{const u=(t-p)/.9;if(u>0&&u<1){fk=i;fu=u}});if(fk>=0)reach(q,1,{x:314,y:55},Math.sin(Math.PI*Math.min(1,fu*1.05)));
    r.draw(q,ar*.93,1,gy,0,bd*38);set(r.bag,{opacity:0});
    bs.forEach((b,i)=>{let y=gy-1,x=bx[i],op=ss((t-1.3-i*.12)/.3),rot=0;if(t>pk[i]+.4){const u=(t-pk[i]-.4)/.4;x=q.ha.x;y=q.ha.y+6;op=u<.95?1:0}
      const v=(t-fd[i])/.9;if(v>.05&&v<.75){op=1;x=q.ha.x+3+ss((v-.45)/.3)*7;y=mix(q.ha.y+5,55,ss((v-.2)/.25));rot=90*ss((v-.1)/.3)}
      else if(v>=.75)op=0;b(x,y,rot,op,v>.45?1-.55*ss((v-.45)/.3):1)});
    const got=pk.filter(p=>t>p+.75).length-fd.filter(p=>t>p+.1).length,n=pk.reduce((m,p)=>m+ss((t-p-.7)/.2),0)-fd.reduce((m,p)=>m+ss((t-p)/.3),0),w=6+n*1.3,hx=q.hb.x-1,hy=Math.min(q.hb.y,gy-20);
    const vis=ss((t-1.3)/.4);set(bag,{opacity:vis,d:`M${hx-w} ${hy+5}L${hx} ${hy-1}L${hx+w} ${hy+5}M${hx-w} ${hy+5}H${hx+w}L${hx+w-1.5} ${gy-3}H${hx-w+1.5}Z`});
    bin.forEach((b,i)=>b(hx-3+i*6,hy+10,i?14:-12,got>i?1:0,.85));
    set(hole,{stroke:fk>=0&&fu>.5?'#FBFBFA':C});const paid=fd.filter(p=>t>p+.65).length;sum.textContent=(paid*.25).toFixed(2).replace('.',',')+' €';set(sum,{opacity:paid?1:0});
    set(r.g,{opacity:ss((t-1.1)/.3)});set(mc,{opacity:ss((t-5.4)/.6)});set(ch,{opacity:ss((t-5)/.6)});set(cp,{opacity:ss((t-7.2)/.5)});st.forEach((q,i)=>q(cl((xs[i]-14-xl)/40)));
    set(a0,{opacity:ss(t/.4)*(1-ss((t-1.6)/.4))});set(a1,{opacity:ss((t-6.6)/.6)});set(a2,{opacity:ss((t-6.6)/.6)})}}}


const I=scene();box.appendChild(I.s);I.f(0,1);
if(matchMedia('(prefers-reduced-motion:reduce)').matches){for(let t=0;t<I.dur;t+=.02)I.f(t);I.f(I.dur);return}
new IntersectionObserver((e,ob)=>{if(!e[0].isIntersecting)return;ob.disconnect();
  let t=0,last=0;const fr=n=>{if(last)t+=Math.min(.05,(n-last)/1000);last=n;I.f(Math.min(t,I.dur));if(t<I.dur)requestAnimationFrame(fr)};requestAnimationFrame(fr)},{threshold:.5}).observe(box);
})();
