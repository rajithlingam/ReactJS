(() => {
  'use strict';
  const root=document.documentElement;
  const portrait=document.querySelector('.portrait-core');
  const logo=document.querySelector('.navbar .logo');
  const adAreas=[...document.querySelectorAll('.creative,.case-photo')];
  const cards=adAreas.filter(box=>box.classList.contains('creative'));
  const stamp=document.querySelector('#campaign-mark').content;
  // If the portrait takes several seconds, the same two-sided mark turns
  // inside its space too. The picture replaces it as soon as it is ready.
  const badge=portrait.querySelector('.monogram');
  badge.replaceChildren(logo.querySelector('.brand-coin').cloneNode(true));
  const on=()=>root.dataset.motion==='on'&&!document.hidden;
  let scrolling=false,idleTimer;
  // One signal for all of the optional drawing. Scrolling itself stays native.
  addEventListener('scroll',()=>{
    if(!scrolling){
      scrolling=true;
      window.dispatchEvent(new Event('rl:scroll'));
    }
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      scrolling=false;
      window.dispatchEvent(new Event('rl:rest'));
    },110);
  },{passive:true});
  function light(box){
    const band=document.createElement('span');
    band.className='rl-light';
    band.setAttribute('aria-hidden','true');
    box.append(band);
    band.addEventListener('animationend',()=>box.classList.remove('glint'));
  }
  for(const box of [portrait,...adAreas])light(box);
  logo.addEventListener('animationend',event=>{
    if(event.animationName==='rlInk')logo.classList.remove('glint');
  });
  function glint(box){
    if(!on()||box.dataset.media)return;
    box.classList.add('glint');
  }
  function welcome(){glint(logo);glint(portrait)}
  logo.addEventListener('click',welcome);
  function state(box,phase){
    if(phase==='ready')delete box.dataset.media;
    else box.dataset.media=phase;
    box.classList.remove('glint');
    box.setAttribute('aria-busy',String(phase==='loading'));
    if(box===portrait)return;
    const mark=box.querySelector('.media-stamp');
    if(phase==='ready')mark?.remove();
    else if(!mark){
      box.append(stamp.cloneNode(true));
    }
  }
  // Read the already selected CSS background once per asset. This works with
  // the embedded preview, local offline texture and hosted image URLs alike.
  async function decode(el,priority){
    const value=getComputedStyle(el).backgroundImage;
    const url=value.startsWith('url("')?value.slice(5,-2):value.match(/^url\(['"]?(.*?)['"]?\)$/)?.[1];
    if(!url)return null;
    const img=new Image();
    img.decoding='async';img.fetchPriority=priority;
    try{
      if(img.decode){
        img.src=url;
        await img.decode();
      }else{
        await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url});
      }
    }catch{if(!img.naturalWidth)return null}
    return img.naturalWidth?img:null;
  }
  let token=0,displayedTheme='';
  const portraits=new Map();
  async function showFace(){
    const theme=root.dataset.theme;
    if(theme===displayedTheme&&portrait.dataset.media!=='unavailable')return;
    displayedTheme=theme;
    const version=++token;
    if(!portraits.has(theme)){
      state(portrait,'loading');
      portraits.set(theme,decode(portrait.querySelector('.portrait-picture'),'high'));
    }
    const img=await portraits.get(theme);
    if(version!==token)return;
    state(portrait,img?'ready':'unavailable');
    if(!img)portraits.delete(theme);
    welcome();
  }
  let campaignReady=false;
  const near=new Set();
  function reveal(box){
    if(!campaignReady||!near.has(box))return;
    glint(box);
    near.delete(box);
    observer?.unobserve(box);
  }
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){near.add(entry.target);reveal(entry.target)}
      else near.delete(entry.target);
    }
  },{threshold:.08}):null;
  for(const box of cards)observer?.observe(box);
  function loadStrip(){
    adAreas.forEach(box=>state(box,'loading'));
    return decode(cards[0].querySelector('.photo'),'auto').then(img=>{
      campaignReady=!!img;
      adAreas.forEach(box=>state(box,img?'ready':'unavailable'));
      if(img)cards.forEach(reveal);
      return img;
    });
  }
  showFace();
  window.RLMedia={get scrolling(){return scrolling},atlas:loadStrip()};
  new MutationObserver(changes=>{
    if(changes.some(r=>r.attributeName==='data-theme'))showFace();
    if(!on())for(const box of [logo,portrait,...cards])box.classList.remove('glint');
  }).observe(root,{attributes:true,attributeFilter:['data-theme','data-motion']});
  addEventListener('online',()=>{
    if(portrait.dataset.media==='unavailable')showFace();
    if(cards[0].dataset.media==='unavailable')window.RLMedia.atlas=loadStrip();
  });
})();
