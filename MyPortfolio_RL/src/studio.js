(() => {
  'use strict';
  const root=document.documentElement;
  const media=window.RLMedia;
  const active=()=>root.dataset.motion==='on'&&!document.hidden&&!media.scrolling;
  const narrow=matchMedia('(hover:none), (pointer:coarse)');
  const svgNS='http://www.w3.org/2000/svg';

  // Give each of the original vector drawings its own articulated parts.
  // The anchor, summary or button retains its original activation behaviour.
  function rig(icon){
    const type=Array.from(icon.classList).find(n=>n.startsWith('icon-'))?.slice(5);
    const original=Array.from(icon.children);
    function shape(tag,cls,attrs={},parent=icon){
      const el=document.createElementNS(svgNS,tag);
      el.setAttribute('class',cls);
      for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
      parent.append(el);return el;
    }
    const path=(cls,d,attrs={})=>shape('path',cls,{d,...attrs});
    const part=(name,indices)=>{
      const el=shape('g',name);
      for(const ix of indices)if(original[ix])el.append(original[ix]);return el;
    };
    if(type==='mappin'){
      part('pin',[0,1]);shape('ellipse','echo',{cx:12,cy:22.7,rx:9,ry:2.7,'stroke-width':1.5});
    }else if(type==='megaphone'){
      part('horn',[0,1,2]);
      path('voice v1','M23.8 6.9Q26.3 10 23.8 13.1');
      path('voice v2','M26.6 4.3Q31.6 10 26.6 15.7');
    }else if(type==='clapperboard'){
      part('hinge',[0,1,3]);path('spark-triangle','M10 13.1l5 2.9-5 2.9z',{fill:'currentColor',stroke:'none'});
      path('snap','M21 6l4-3M23 9.6h4');
    }else if(type==='search'){
      part('glass',[0,1]);path('found','M7 11l2.4 2.4L15 8.1',{'stroke-width':2.1});
    }else if(type==='mail'||type==='mailopen'){
      part('lid',[type==='mail'?0:1]);
      path('dispatch','M-2 9h-4M-1 13h-7M-2 17h-3');
      path('outgoing','M9 11l3.1-3.1 3.1 3.1M12.1 8v8');
    }else if(type==='panelstopleft'){
      part('pane-v',[2]);part('pane-h',[1]);
      path('page-lines','M12 13h5M12 16h3');
    }else if(type==='messagessquare'||type==='messagecircle'){
      if(type==='messagessquare')part('chat-reply',[1]);
      for(let n=0;n<3;n++)shape('circle','typing t'+n,{cx:(type==='messagecircle'?8:5)+4*n,cy:type==='messagecircle'?12:7,r:1.18,fill:'currentColor',stroke:'none'});
    }else if(type==='chartnoaxescombined'){
      part('graph',[0,1,3,4]);
      original[2].setAttribute('class','trend');
    }else if(type==='usersround'){
      part('buddy',[2]);part('hello',[1]);
    }else if(type==='target'){
      original[2].setAttribute('class','bull');
      path('hit','M12 12L26-2M20 4V0M20 4h4');
    }else if(type==='copy'){
      part('sheets',[0]);
    }else if(type==='phone'){
      path('call-wave v1','M14 6q4 .3 4 4');
      path('call-wave v2','M14 2q7.6 0 8 8');
    }else if(type==='languages'){
      part('swap-left',[0,1,2,3]);part('swap-right',[4,5]);
    }
    const hit=icon.closest('a, button, summary, .steps article, .connect span, .social-text span');
    if(!hit)return;
    icon.classList.add('responsive-icon');
    const sparks=shape('g','fizz',{fill:'currentColor',stroke:'none'});
    for(let i=0;i<6;i++){
      const d=i*Math.PI/3+.34;
      const r=shape('circle','fleck',{cx:12,cy:12,r:i%2?1.3:.93},sparks);
      r.style.setProperty('--fx',Math.round(Math.cos(d)*17)+'px');
      r.style.setProperty('--fy',Math.round(Math.sin(d)*16)+'px');
    }
    let timer,last=-1000;
    function react(e){
      if(!active())return;
      const now=performance.now();
      if((e.type==='focusin'||e.type==='pointerenter')&&now-last<235)return;
      if(e.type==='pointerenter'&&e.pointerType==='touch')return;
      last=now;
      clearTimeout(timer);
      if(icon.classList.contains('respond')){
        for(const effect of icon.getAnimations?.({subtree:true})||[]){
          if(effect.animationName)effect.currentTime=0;
        }
      }else icon.classList.add('respond');
      timer=setTimeout(()=>icon.classList.remove('respond'),1200);
    }
    hit.addEventListener('pointerenter',react);
    hit.addEventListener('focusin',react);
    hit.addEventListener('pointerdown',react);
  }
  document.querySelectorAll('svg.icon:not(.icon-x,.icon-sun,.icon-moon,.icon-menu,.icon-chevrondown,.icon-check)').forEach(rig);

  const art=window.RLArtwork;
  if(!art)return;
  const cards=[...document.querySelectorAll('.example')];
  const views=new Map(),wants=new Set(),listeners=new Map();
  let starting,worker,disabled=false;
  function fallback(){
    disabled=true;worker?.terminate();worker=null;
    for(const view of views.values())view.stop(true);
    document.querySelector('.hover-tip').textContent='Open a concept';
  }
  async function launch(atlas){
    if(!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap||
      !HTMLCanvasElement.prototype.transferControlToOffscreen||
      atlas.naturalWidth!==1774||atlas.naturalHeight!==887){fallback();return}
    let url,image;
    try{
      image=await createImageBitmap(atlas);
      url=URL.createObjectURL(new Blob([art.workerSource()],{type:'text/javascript'}));
      worker=new Worker(url,{name:'RL campaigns'});
      worker.onerror=fallback;
      worker.onmessage=({data})=>{
        if(data.error){fallback();return}
        listeners.get(data.id)?.(data.epoch);
      };
      worker.postMessage({type:'atlas',image},[image]);
    }catch{image?.close();fallback()}
    finally{if(url)URL.revokeObjectURL(url)}
  }
  function mount(photo,key,modal){
    let frame=0,run=false,stamp=0,time=0,generation=0,x=0,y=0,dx=0,dy=0,canvas,stopping=-1;
    let pending=false;
    const id=(modal?'detail-':'card-')+key;
    const offset=art.starts[key];
    const parent=photo.closest(modal?'dialog':'article');
    const isVisible=()=>!document.hidden&&(modal?parent.open:!document.querySelector('dialog[open]'));
    listeners.set(id,epoch=>{
      pending=false;
      if(epoch===generation&&run&&active()&&isVisible()&&!photo.classList.contains('playing'))photo.classList.add('playing');
    });
    function surface(atlas){
      if(canvas)return;
      canvas=document.createElement('canvas');
      canvas.className='cinema';canvas.setAttribute('aria-hidden','true');
      canvas.width=art.W;canvas.height=art.H;
      const pos=key==='coffee'?.0015:key==='interiors'?.50:.9985;
      const ratio=offset/atlas.naturalWidth;
      canvas.style.setProperty('--strip-start',(ratio*301-201*pos)+'%');
      canvas.style.setProperty('--strip-full',ratio*100+'%');
      const target=canvas.transferControlToOffscreen();
      worker.postMessage({type:'surface',id,canvas:target},[target]);
      photo.append(canvas);
    }
    function finish(){
      cancelAnimationFrame(frame);frame=0;stamp=0;time=0;stopping=-1;
      photo.classList.remove('playing');
    }
    function tick(now){
      frame=0;
      if(!active()||!isVisible()||!worker){run=false;finish();return}
      if(!run&&stopping===-1){finish();return}
      if(pending||stamp&&now-stamp<30){frame=requestAnimationFrame(tick);return}
      const dt=stamp?Math.min((now-stamp)*.001,.078):0;
      stamp=now;time+=dt;
      x+=(dx-x)*(1-Math.exp(-5*dt));y+=(dy-y)*(1-Math.exp(-5*dt));
      const release=stopping<0?1:Math.max(0,1-(time-stopping)/.36);
      const amount=release*release*(3-2*release);
      if(release<=0){finish();return}
      pending=true;
      try{worker.postMessage({type:'paint',key,id,epoch:generation,t:time,x,y,strength:amount})}
      catch{fallback();return}
      frame=requestAnimationFrame(tick);
    }
    async function start(){
      if(disabled||!active()||!isVisible()||run)return;
      run=true;
      const epoch=++generation;
      const atlas=await media.atlas;
      if(epoch!==generation||!run)return;
      if(!atlas||!active()||!isVisible()){run=false;return}
      await (starting??=launch(atlas));
      if(epoch!==generation||!run)return;
      if(!worker||!active()||!isVisible()){run=false;return}
      try{surface(atlas)}catch{fallback();return}
      if(stopping>=0)finish();
      if(!frame)frame=requestAnimationFrame(tick);
    }
    function stop(immediate=false){
      if(!run&&!frame)return;
      generation++;run=false;x=0;y=0;dx=0;dy=0;
      if(immediate||!active()||!isVisible()||!frame||!photo.classList.contains('playing')){finish();return}
      if(stopping<0)stopping=time;
    }
    const view={start,stop,key,parent,modal,photo};
    views.set(photo,view);
    let intent;
    const request=()=>{
      wants.add(view);
      clearTimeout(intent);
      intent=setTimeout(()=>{if(wants.has(view))start()},65);
    };
    const withdraw=()=>{clearTimeout(intent);wants.delete(view);stop()};
    if(modal){
      parent.addEventListener('close',()=>{wants.delete(view);stop(true)});
    }else{
      let hover=false,focus=false;
      parent.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;request()}});
      parent.addEventListener('pointerleave',()=>{hover=false;if(!focus)withdraw()});
      parent.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){focus=true;request()}});
      parent.addEventListener('focusout',()=>{focus=false;if(!hover)withdraw()});
    }
    parent.addEventListener('pointermove',e=>{
      if(!run||e.pointerType==='touch')return;
      const b=photo.parentElement.getBoundingClientRect();
      dx=Math.max(-1,Math.min(1,2*(e.clientX-b.left)/b.width-1));
      dy=Math.max(-1,Math.min(1,2*(e.clientY-b.top)/b.height-1));
    },{passive:true});
    return view;
  }
  for(const key of Object.keys(art.starts)){
    mount(document.querySelector('.example .photo.'+key),key,false);
    mount(document.querySelector('.case-dialog .photo.'+key),key,true);
  }
  function check(){
    const dialog=document.querySelector('dialog[open]');
    for(const view of views.values()){
      if(view.modal){
        if(dialog===view.parent)wants.add(view);else wants.delete(view);
      }
      if(!active()||dialog&&dialog!==view.parent||!wants.has(view))view.stop(true);
      else view.start();
    }
  }
  const changed=new MutationObserver(check);
  for(const d of document.querySelectorAll('dialog'))changed.observe(d,{attributes:true,attributeFilter:['open']});
  changed.observe(root,{attributes:true,attributeFilter:['data-motion']});
  document.addEventListener('visibilitychange',check);
  addEventListener('rl:scroll',()=>views.forEach(view=>view.stop(true)));
  addEventListener('rl:rest',check);
  addEventListener('pagehide',()=>views.forEach(view=>view.stop(true)));
  addEventListener('pageshow',check);
  if('IntersectionObserver' in window){
    const visible=new Map();
    let mobileView;
    const onScreen=new IntersectionObserver(entries=>{
      for(const e of entries){
        const view=views.get(e.target.querySelector('.photo'));
        visible.set(view,e.intersectionRatio);
        if(!e.isIntersecting){
          wants.delete(view);
          view.stop(true);
        }
      }
      if(narrow.matches){
        // A phone has no hover. Let the most visible ad play, one at a time.
        const winner=Array.from(visible).filter(v=>v[1]>.46).sort((a,b)=>b[1]-a[1])[0]?.[0];
        if(mobileView!==winner){
          if(mobileView){wants.delete(mobileView);mobileView.stop()}
          if(winner){wants.add(winner);winner.start()}
          mobileView=winner;
        }
      }
    },{threshold:[0,.14,.28,.46,.54,.62,.78,.92,1]});
    cards.forEach(el=>onScreen.observe(el.querySelector('.creative')));
  }
})();
