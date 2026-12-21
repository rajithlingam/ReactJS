(() => {
  'use strict';
  const select=s=>document.querySelector(s);
  const root=document.documentElement, control=select('.motion-toggle'), spin=select('.spin');
  const hero=select('.hero'), portrait=select('.portrait'), progress=select('.page-progress');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const mouse=matchMedia('(hover:hover) and (pointer:fine)');
  const serviceArt=select('.service-shape'), sea=select('.tide');
  const {cos,sin,min,max,PI}=Math, clamp=(n,low=-1,high=1)=>min(high,max(low,n));
  let enabled=root.dataset.motion==='on', night=root.dataset.theme==='dark';
  let last=0,elapsed=0,ticket=0,travel=0,rotation=0,velocity=0,wanted=0;
  let targetX=0,targetY=0,x=0,y=0,drag=null,automaticSpin=false,scrollTicket=0;
  const active=new Set(),media=window.RLMedia;
  const canRun=()=>enabled&&!media.scrolling&&!document.hidden&&!document.querySelector('dialog[open]');
  const jobs=[];
  function fit(canvas,ratio=1.7){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=min(ratio,devicePixelRatio||1);
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width; canvas.height=height;
    }
    canvas.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
  }
  // Each service has a different wire sculpture. The particles keep their
  // identities as the selected service changes, even during a transition.
  function serviceScene(canvas) {
    const c=canvas.getContext('2d');
    if(!c)return;
    const paths={
      ads:'M46 11 A39 39 0 1 0 85 50 M46 27 A23 23 0 1 0 69 50 M46 43 a7 7 0 1 0 7 7 M46 50 L86 10 M68 28 L69 14 L83 1 L83 13 L96 13 L82 27 Z',
      video:'M20 15H80Q92 15 92 27V74Q92 86 80 86H20Q8 86 8 74V27Q8 15 20 15Z M39 33 L68 50 L39 67 Z',
      web:'M34 27L8 50L34 73 M66 27L92 50L66 73 M60 13L40 87',
      automation:'M22 20H78Q90 20 90 32V65Q90 78 77 78H47L27 92V78H22Q10 78 10 65V32Q10 20 22 20Z M50 20V6 M34 39V48 M66 39V48 M37 60Q50 69 63 60',
      email:'M18 19H82Q94 19 94 31V69Q94 81 82 81H18Q6 81 6 69V31Q6 19 18 19Z M8 26L46 56Q50 59 54 56L92 26 M9 76L35 52 M91 76L65 52',
      search:'M66 63L90 87 M75 41A33 33 0 1 1 9 41A33 33 0 1 1 75 41 M24 53V45 M41 53V34 M58 53V24',
      social:'M50 85C42 76 6 58 6 33C6 9 36 3 50 25C64 3 94 9 94 33C94 58 58 76 50 85Z',
      strategy:'M50 9A41 41 0 1 1 49.999 9 M28 72L41 41L72 28L59 59Z M41 41L59 59'
    };
    const count=innerWidth<800?660:960,cache=new Map();
    function points(key){
      if(cache.has(key))return cache.get(key);
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',paths[key]||paths.ads);
      const length=path.getTotalLength(), out=new Float32Array(count*3);
      // Sample SVG geometry once, then place the rest by interpolation.
      // Ignore gaps at moves between distinct strokes in a symbol.
      const steps=Math.ceil(length/2);
      const samples=Array.from({length:steps+1},(_,i)=>path.getPointAtLength(i*length/steps));
      for(let i=0;i<count;i++){
        const q=i*steps/count,n=Math.floor(q),p=samples[n],b=samples[n+1];
        const dx=b.x-p.x,dy=b.y-p.y,portion=dx*dx+dy*dy<5?q-n:0;
        const a=Math.atan2(dy,dx),v=i*2.399963;
        const radius=2.05+.65*sin(1.48*i);
        out[3*i]=p.x+dx*portion-50+sin(a)*radius*cos(v);
        out[3*i+1]=p.y+dy*portion-50-cos(a)*radius*cos(v);
        out[3*i+2]=radius*sin(v)*2.3;
      }
      cache.set(key,out);return out;
    }
    let previous=points('ads'),next=previous,current=next.slice(),start=-5;
    let burst=-5, preview=0, selected='ads';
    canvas.dataset.shape=selected;
    function react(){
      if(enabled&&!media.scrolling&&elapsed-burst>.28){burst=elapsed;refresh()}
    }
    canvas.addEventListener('pointerenter',react);
    canvas.addEventListener('pointerdown',react);
    function change(key){
      if(!paths[key])return;
      canvas.dataset.shape=key;
      const target=points(key);
      if(next===target)return;
      previous=current.slice();next=target; start=elapsed;
      if(!enabled){current.set(next);previous=next;start=-5}
      refresh();
    }
    document.querySelectorAll('.service').forEach(item=>{
      const title=item.querySelector('summary');
      const enter=()=>{
        if(!enabled||!mouse.matches)return;
        clearTimeout(preview);
        preview=setTimeout(()=>{if(enabled&&!media.scrolling){if(next===cache.get(item.id))react();else change(item.id)}},135)
      };
      const leave=()=>{
        clearTimeout(preview);
        if(enabled)preview=setTimeout(()=>change(selected),130);
      };
      title.addEventListener('pointerenter',enter);
      title.addEventListener('pointerleave',leave);
      title.addEventListener('focus',enter);
      title.addEventListener('blur',leave);
      item.addEventListener('toggle',()=>{
        if(item.open){clearTimeout(preview);selected=item.id;change(selected)}
      });
      if(item.open&&paths[item.id]){selected=item.id;canvas.dataset.shape=selected;next=points(selected);previous=next;current=next.slice()}
    });
    function paint(t) {
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      c.clearRect(0,0,w,h);
      if(!enabled){clearTimeout(preview);burst=-5;previous=next=points(selected);start=-5}
      const k=clamp((t-start)/1.04,0,1);
      const phase=k*k*(3-2*k),lift=k===1?0:sin(PI*phase);
      const beat=clamp((t-burst)/1.48,0,1),wave=beat===1?0:sin(PI*beat);
      const kick=sin(beat*PI*2)*Math.exp(-beat*3);
      const scale=h/116*(1+.125*kick),ry=.35*sin(t*1.09)+lift*.64+kick*.81,rx=.13*cos(t*.94)+.29*kick;
      const cy=cos(ry),sy=sin(ry),cx=cos(rx),sx=sin(rx);
      const colours=night?['#2877df','#489aff','#7ec9ff','#bcf5ff']:['#8dbaf0','#508fea','#154ccd','#052e8b'];
      c.save();c.translate(w*.5,h*.5);
      if(!lift&&!wave)current.set(next);
      for(let i=0;i<count;i++){
        const j=i*3;
        if(lift||wave){
          const arc=lift*(12+13*cos(i*1.445))+
            wave*(i%6===0?13:3.1)*sin(beat*9+next[j]*.056+next[j+1]*.095);
          current[j]=previous[j]*(1-phase)+next[j]*phase+arc*sin(i*1.62);
          current[j+1]=previous[j+1]*(1-phase)+next[j+1]*phase+arc*cos(i*1.62);
          current[j+2]=previous[j+2]*(1-phase)+next[j+2]*phase+arc;
        }
        const u=current[j],v=current[j+1],z=current[j+2];
        const depth=z*cy-u*sy;
        const zoom=scale*205/(205-depth);
        const size=max(.84,zoom*(.91+.46*(1+sin(i*3.12+t*1.8))*.5));
        c.fillStyle=wave>.04&&Math.abs(u+v*.42-112*(beat-.5))<9 ? (night?'#dbfcff':'#009cda') :
          colours[clamp(Math.floor(1.85+depth*.084+sin(t*1.6+i*.029)),0,3)];
        c.fillRect((u*cy+z*sy)*zoom,(v*cx-depth*sx)*zoom,size,size);
      }
      c.restore();
    }
    return {paint,resize:()=>fit(canvas)};
  }
  function tide(canvas){
    const c=canvas.getContext('2d');
    if(!c)return;
    const paint=t=>{
      const w=canvas.clientWidth,h=canvas.clientHeight;
      c.clearRect(0,0,w,h);
      c.strokeStyle='#68adff';c.lineWidth=.85;
      for(let i=0;i<18;i++){
        const f=i/17;
        c.globalAlpha=.06+sin(PI*f)*.16;
        c.beginPath();
        for(let j=0;j<=88;j++) {
          const u=j/88;
          const yy=h*(.33+.07*f+.049*sin(u*9-f*3.7-t*.51)+.038*cos(u*6+f*4.8+t*.43)-.16*pow6(u))*2;
          c.lineTo(u*w,yy);
        }
        c.stroke();
      }
      c.globalAlpha=1;
    };
    const pow6=x=>x*x*x*x*x*x;
    return {paint,resize:()=>fit(canvas,1.2)};
  }
  // The page has a single clock. Invisible sections, hidden tabs and dialogs
  // do not run a background rendering loop.
  function job(node,create){
    let instance=null;
    const handler={node,resize(){instance?.resize()},draw(){
      if(!instance) {
        try {instance=create();instance?.resize()} catch{instance=null}
        if(!instance){active.delete(handler);node.classList.add('no-renderer');return}
      }
      instance.paint(elapsed);
    }};
    jobs.push(handler);return handler;
  }
  let orbitReady=false;
  const primary=job(portrait,()=>{
    const orbit=window.RLScene?.(select('.stage'));
    if(!orbit)return;
    spin.hidden=false;
    return {resize:orbit.resize,paint:t=>orbit.paint(t,rotation,x,y,travel,night)};
  });
  job(serviceArt,()=>serviceScene(serviceArt));job(sea,()=>tide(sea));
  // Allow the initial HTML and portrait to reach the screen before creating
  // a WebGL context. Loading Three.js never holds up the enquiry controls.
  function allowOrbit(){
    const begin=()=>{orbitReady=true;refresh()};
    if('requestIdleCallback' in window)requestIdleCallback(begin,{timeout:800});
    else requestAnimationFrame(()=>requestAnimationFrame(begin));
  }
  if(document.readyState!=='loading')allowOrbit();
  else document.addEventListener('DOMContentLoaded',allowOrbit,{once:true});
  function paintVisible(){
    for(const scene of active)if(scene!==primary||orbitReady)scene.draw();
  }
  function frame(now){
    ticket=0;
    if(!canRun()||!active.size){last=0;return}
    const interval=drag||Math.abs(velocity)>.15?15.5:active.has(primary)?29:32;
    if(last&&now-last<interval){ticket=requestAnimationFrame(frame);return}
    const dt=last?min((now-last)/1000,.067):.016;
    elapsed+=dt;last=now;
    const ease=1-Math.exp(-dt*6.4);
    x+=(targetX-x)*ease;y+=(targetY-y)*ease;
    if(!drag){wanted+=velocity*dt;velocity*=Math.exp(-dt*2.1)}
    rotation+=(wanted-rotation)*(1-Math.exp(-dt*(drag?20:9)));
    paintVisible();
    if(active.size)ticket=requestAnimationFrame(frame);
  }
  function refresh(){
    if(root.dataset.view==='2d'||media.scrolling||document.hidden)return;
    if(!enabled){paintVisible();return}
    if(canRun()&&active.size&&!ticket)ticket=requestAnimationFrame(frame);
  }
  function suspend(){
    cancelAnimationFrame(ticket);last=ticket=0;
  }
  function resetCards(){
    for(const el of document.querySelectorAll('.example.tilting')){
      el.classList.remove('tilting');el.removeAttribute('style');
    }
  }
  function label(){
    const text=enabled?'Pause animations':'Play animations';
    control.title=text;control.setAttribute('aria-label',text);
  }
  function motion(on,store){
    on=on&&root.dataset.view==='3d';
    suspend();enabled=on;root.dataset.motion=enabled?'on':'off';
    if(store)try{localStorage.setItem('rl-motion',on?'on':'off')}catch{}
    if(!on){
      velocity=0;wanted=rotation;drag=null;spin.classList.remove('grabbing');
      resetCards();
    }
    label();refresh();
  }
  control.hidden=false;label();
  addEventListener('rl:view',()=>{
    motion(root.dataset.motion==='on',false);
    if(root.dataset.view==='3d')resized();
  });
  control.addEventListener('click',()=>motion(!enabled,true));
  reduce.addEventListener?.('change',e=>{
    let allow=!e.matches;try{allow=allow&&localStorage.getItem('rl-motion')!=='off'}catch{}
    motion(allow,false);
  });
  new MutationObserver(()=>{night=root.dataset.theme==='dark';refresh()})
    .observe(root,{attributes:true,attributeFilter:['data-theme']});
  const modal=new MutationObserver(()=>{if(canRun())refresh();else suspend()});
  document.querySelectorAll('dialog').forEach(d=>modal.observe(d,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():refresh());
  addEventListener('pagehide',suspend);addEventListener('pageshow',refresh);
  addEventListener('rl:scroll',suspend);
  addEventListener('rl:rest',refresh);
  function scrollUpdate(){
    scrollTicket=0;
    if(root.dataset.view==='2d')return;
    const h=root.scrollHeight-innerHeight;
    if(enabled&&active.has(primary))travel=clamp(-hero.getBoundingClientRect().top/max(1,hero.clientHeight),0,1);
    progress.style.transform='scaleX('+clamp(scrollY/max(1,h),0,1)+')';
  }
  addEventListener('scroll',()=>{if(enabled&&!scrollTicket)scrollTicket=requestAnimationFrame(scrollUpdate)},{passive:true});
  function resized(){
    if(root.dataset.view==='2d')return;
    for(const item of active)item.resize();
    scrollUpdate();refresh();
  }
  addEventListener('resize',resized,{passive:true});
  if('ResizeObserver' in window){
    const sizeObserver=new ResizeObserver(resized);
    for(const item of jobs)sizeObserver.observe(item.node);
    sizeObserver.observe(document.body);
  }
  if('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries){
        const target=jobs.find(job=>job.node===e.target);
        if(e.isIntersecting){active.add(target);if(root.dataset.view==='3d')target.resize()}
        else active.delete(target);
      }
      scrollUpdate();
      if(active.size)refresh();else suspend();
    },{rootMargin:'36px'});
    for(const item of jobs)observer.observe(item.node);
  }else {jobs.forEach(item=>active.add(item));refresh()}
  scrollUpdate();
  hero.addEventListener('pointermove',e=>{
    if(!enabled||media.scrolling||e.pointerType==='touch')return;
    const bounds=portrait.getBoundingClientRect();
    targetX=clamp((e.clientX-bounds.left-bounds.width/2)/bounds.width*1.55);
    targetY=clamp((e.clientY-bounds.top-bounds.height/2)/bounds.height*1.55);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{targetX=targetY=0});
  // Vertical touch movement is owned by the browser, horizontal movement by the sculpture.
  spin.addEventListener('pointerdown',e=>{
    if(!enabled||!e.isPrimary||e.button!==0)return;
    automaticSpin=false;velocity=0;
    drag={id:e.pointerId,x:e.clientX,first:e.clientX,time:e.timeStamp,width:max(1,spin.clientWidth)};
    spin.setPointerCapture(e.pointerId);spin.classList.add('grabbing');
  });
  spin.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    const delta=clamp(dx/drag.width*5.7,-.55,.55);
    wanted+=delta;
    velocity=clamp(velocity*.46+.54*delta*1000/max(9,e.timeStamp-drag.time),-7,7);
    if(Math.abs(e.clientX-drag.first)>5)automaticSpin=true;
    drag.x=e.clientX;drag.time=e.timeStamp;
  });
  function stopDrag(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(e.timeStamp-drag.time>105||e.type==='pointercancel')velocity=0;
    spin.classList.remove('grabbing');
    if(automaticSpin)spin.classList.add('tried');
    drag=null;
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>spin.addEventListener(name,stopDrag));
  spin.addEventListener('click',e=>{
    if(!enabled)return;
    if(!automaticSpin||e.detail===0){velocity=4.25;spin.classList.add('tried')}
    automaticSpin=false;
  });
  document.querySelectorAll('.example').forEach(el=>{
    const card=el.querySelector('.creative');
    el.addEventListener('pointermove',ev=>{
      if(!enabled||media.scrolling||!mouse.matches||ev.pointerType==='touch')return;
      const r=card.getBoundingClientRect();
      const u=clamp((ev.clientX-r.left)/r.width,0,1),v=clamp((ev.clientY-r.top)/r.height,0,1);
      el.classList.add('tilting');
      el.style.setProperty('--rx',((.5-v)*10).toFixed(2)+'deg');
      el.style.setProperty('--ry',((u-.5)*13).toFixed(2)+'deg');
      el.style.setProperty('--sx',(u*100).toFixed(1)+'%');
      el.style.setProperty('--sy',(v*100).toFixed(1)+'%');
    },{passive:true});
    el.addEventListener('pointerleave',resetCards);
    el.addEventListener('click',resetCards);
  });
  // Decorate the steps without hiding or delaying any copy during scroll.
  if('IntersectionObserver' in window) {
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        entry.target.classList.add('drawn');
        reveal.unobserve(entry.target);
      }
    },{rootMargin:'60px'});
    document.querySelectorAll('.steps article').forEach(el=>reveal.observe(el));
  }
})();
