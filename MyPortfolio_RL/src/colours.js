(() => {
  'use strict';
  const week=window.RLWeek;
  const toggle=$('#colour-toggle'),panel=$('#colour-options');
  const nameBox=$('#colour-name');
  const timestamp=$('#local-time'),dateNode=$('#date-today'),dayNode=$('#weekday'),clockNode=$('#clock');
  const title=s=>s[0].toUpperCase()+s.slice(1);
  let choice=root.dataset.colourMode==='manual'?root.dataset.colour:'auto';
  let current='',lastDate='',timer;

  // Nine tonal stops for the illustration, from the deepest shadows to
  // specular white. The original blue artwork needs no colour conversion.
  const ramps={
    red:    '09020a 490313 89061e c40f2c ef263c ff5b59 ff9890 ffd2cd ffffff',
    orange: '0e0605 401005 812806 bc3f06 f2640b ff8e3b ffba78 ffdfbd ffffff',
    yellow: '0e0902 382001 714000 a56400 e29802 ffc515 ffe665 fff4b5 ffffff',
    green:  '020e0a 003023 005340 00754d 00a461 03d67b 5cf3aa bdfbdd ffffff',
    indigo: '050523 10104f 20188e 3628ce 5146fc 706aff 9a9dff cdd2ff ffffff',
    violet: '0f021b 300453 580597 810bd0 a533f6 c35afe da95ff f0caff ffffff'
  };
  // The portrait and decorative graphics share one filter. Campaigns always
  // show the original photography, including during animation and in dialogs.
  const ns='http://www.w3.org/2000/svg';
  function svg(parent,tag,attrs){
    const el=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    parent.append(el);return el;
  }
  const defs=svg(svg(document.body,'svg',{width:0,height:0,'aria-hidden':true,style:'position:absolute;pointer-events:none'}),'defs',{});
  function transfer(id,weights){
    const filter=svg(defs,'filter',{id,'color-interpolation-filters':'sRGB',x:'0%',y:'0%',width:'100%',height:'100%'});
    svg(filter,'feColorMatrix',{type:'matrix',values:(weights+' 0 0 ').repeat(3)+'0 0 0 1 0'});
    const target=svg(filter,'feComponentTransfer',{});
    const channels=['R','G','B'].map(ch=>svg(target,'feFunc'+ch,{type:'table'}));
    return stops=>{
      channels.forEach((node,i)=>{
        const levels=stops.map(s=>(parseInt(s.slice(2*i,2*i+2),16)/255).toFixed(4));
        node.setAttribute('tableValues',levels.join(' '));
      });
    };
  }
  const illustration=transfer('portrait-tones','.23 .47 .30');
  function colourArt(key){
    if(ramps[key])illustration(ramps[key].split(' '));
    root.style.setProperty('--art-filter',ramps[key]?'url(#portrait-tones)':'none');
  }

  // The favicon, browser chrome and picker use the same colours as the page.
  const icon=$('link[rel="icon"]');
  function chromeColour(){
    const css=getComputedStyle(root);
    const token=key=>css.getPropertyValue(key).trim();
    $('meta[name="theme-color"]').content=token('--paper');
    const art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><rect width="72" height="72" rx="14" fill="'+token('--deep')+'"/><path fill="#fff" d="M9 17h14c10 0 15 3 15 10 0 6-4 10-10 11l11 14h4V20h-4v-3h16v3h-5v31h5l2-5h3v9H33L21 39h-2v13h4v3H9v-3h3V20H9zm10 3v16h3c6 0 9-3 9-9s-3-7-9-7Z"/><circle cx="64" cy="52" r="3.5" fill="'+token('--pastel')+'"/></svg>';
    icon.href='data:image/svg+xml,'+encodeURIComponent(art);
  }
  new MutationObserver(chromeColour).observe(root,{attributes:true,attributeFilter:['data-theme']});

  for(const key of week){
    const item=document.createElement('button');
    item.type='button';item.dataset.pick=key;
    const sample=document.createElement('span');
    sample.className='colour-dot';sample.dataset.colour=key;sample.setAttribute('aria-hidden','true');
    item.append(sample,title(key));
    if(key==='blue'){
      const caption=document.createElement('span');
      caption.textContent='Default';
      item.append(caption);
    }
    panel.querySelector('.spectrum').append(item);
  }
  const items=[...panel.querySelectorAll('[data-pick]')];
  function paint(now){
    const auto=choice==='auto',colour=auto?week[now.getDay()]:choice;
    if(colour!==current){
      current=colour;root.dataset.colour=colour;
      colourArt(colour);
      chromeColour();
      nameBox.textContent=title(colour);
    }
    root.dataset.colourMode=auto?'auto':'manual';
    toggle.setAttribute('aria-label','Change colour, '+title(colour)+(auto?', daily rainbow':''));
    toggle.title='Change colour · '+title(colour)+(auto?' · Daily rainbow':'');
    for(const item of items)item.setAttribute('aria-pressed',String(item.dataset.pick===choice));
  }
  function open(show){
    panel.hidden=!show;
    toggle.setAttribute('aria-expanded',String(show));
    if(show){
      const selected=items.find(item=>item.dataset.pick===choice);
      selected.focus({preventScroll:true});
      panel.scrollTop=selected.offsetTop-panel.clientHeight/2;
    }
  }
  toggle.addEventListener('click',()=>open(panel.hidden));
  for(const item of items)item.addEventListener('click',()=>{
    choice=item.dataset.pick;
    try{
      localStorage.setItem('rl-colour',choice);
    }catch{}
    paint(new Date());open(false);toggle.focus({preventScroll:true});
  });
  panel.addEventListener('keydown',event=>{
    const at=items.indexOf(event.target);
    const keys={ArrowDown:(at+1)%items.length,ArrowUp:(at+items.length-1)%items.length,Home:0,End:items.length-1};
    if(Object.hasOwn(keys,event.key)){
      event.preventDefault();
      items[keys[event.key]].focus();
    }
  });
  document.addEventListener('keydown',e=>{
    if(!panel.hidden&&e.key==='Escape'){
      e.preventDefault();open(false);toggle.focus({preventScroll:true});
    }
  });
  const closeOutside=e=>{if(!panel.hidden&&!e.target.closest('.colours'))open(false)};
  document.addEventListener('pointerdown',closeOutside);
  document.addEventListener('focusin',closeOutside);
  addEventListener('storage',e=>{
    if(e.key!==null&&e.key!=='rl-colour')return;
    choice=e.newValue==='auto'||week.includes(e.newValue)?e.newValue:'blue';paint(new Date());
  });

  // Schedule at the next real second. Always recompute from local time
  // after sleep, a date change or restoring a page from the back/forward cache.
  function tick(){
    clearTimeout(timer);
    const now=new Date(),{day,date,time}=localTime(now);
    if(lastDate!==date){
      dayNode.textContent=day;dateNode.textContent=date;lastDate=date;paint(now);
    }
    if(clockNode.textContent!==time)clockNode.textContent=time;
    timestamp.dateTime=now.toISOString();
    if(!document.hidden)timer=setTimeout(tick,1005-now.getMilliseconds());
  }
  document.addEventListener('visibilitychange',tick);
  addEventListener('pageshow',tick);
  addEventListener('pagehide',()=>clearTimeout(timer));
  tick();
  root.classList.remove('palette-pending');
})();
