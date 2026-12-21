(() => {
  'use strict';
  const root=document.documentElement;
  const picker=document.querySelector('.view-switch');
  const choices=picker.querySelectorAll('[data-view-choice]');
  const logos=document.querySelectorAll('a.logo');
  const homeLabel=logos[0].getAttribute('aria-label');
  const sheets=document.querySelectorAll('[data-effects]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sections=[...document.querySelectorAll('main>section,.service-strip')];
  let animate=root.dataset.motion==='on';
  let loaded=false;

  // The template is inert until someone uses 3D. Load each script once,
  // in dependency order, for both the hosted and self-contained copies.
  function enableEffects(){
    if(loaded)return;
    loaded=true;
    const template=document.querySelector('#effects');
    for(const source of template.content.querySelectorAll('script')){
      const script=document.createElement('script');
      script.async=false;
      if(source.hasAttribute('src'))script.src=source.getAttribute('src');
      else script.textContent=source.textContent;
      document.head.append(script);
    }
    template.remove();
  }

  function paint(){
    for(const logo of logos){
      logo.setAttribute('aria-label',root.dataset.view==='2d'?'Rajithlingam Anbumani, home':homeLabel);
    }
    for(const button of choices){
      button.setAttribute('aria-pressed',String(button.dataset.viewChoice===root.dataset.view));
    }
  }
  function preferredMotion(){
    if(reduced.matches)return false;
    try{return localStorage.getItem('rl-motion')!=='off'}catch{return true}
  }
  if(root.dataset.view==='2d')animate=preferredMotion();
  reduced.addEventListener?.('change',()=>{animate=preferredMotion()});

  function change(view){
    if(view===root.dataset.view)return;
    const flat=view==='2d';
    // Keep the reader's section in place as the hero and ad heights change.
    const marker=document.querySelector('#header').offsetHeight;
    const anchor=sections.find(el=>el.getBoundingClientRect().bottom>marker);
    const top=anchor?.getBoundingClientRect().top;
    if(flat)animate=root.dataset.motion==='on';
    root.dataset.view=view;
    root.dataset.motion=!flat&&animate?'on':'off';
    for(const sheet of sheets)sheet.media=flat?'not all':'all';
    paint();
    dispatchEvent(new Event('rl:view'));
    if(!flat)enableEffects();
    if(anchor){
      const delta=anchor.getBoundingClientRect().top-top;
      if(Math.abs(delta)>.5)scrollBy({top:delta,behavior:'instant'});
    }
  }
  // A fresh visit to the normal URL always starts in 3D. Preserve the
  // section, campaign parameters, open panels and unsent enquiry text.
  let lastQuery=location.search;
  for(const button of choices)button.addEventListener('click',()=>{
    const view=button.dataset.viewChoice;
    if(view===root.dataset.view)return;
    change(view);
    const url=new URL(location.href);
    if(view==='2d')url.searchParams.set('view','2d');
    else url.searchParams.delete('view');
    // Some local file viewers disallow rewriting their address.
    try{history.replaceState(history.state,'',url);lastQuery=location.search}catch{}
  });
  addEventListener('popstate',()=>{
    if(location.search===lastQuery)return;
    lastQuery=location.search;
    change(new URLSearchParams(lastQuery).get('view')==='2d'?'2d':'3d');
  });
  // Give the quote action its own row inside the menu on narrow screens.
  const small=matchMedia('(max-width: 540px)');
  const quote=document.querySelector('.quote');
  const menu=document.querySelector('.menu');
  const placeQuote=()=>small.matches?document.querySelector('#nav').append(quote):menu.before(quote);
  small.addEventListener?.('change',placeQuote);
  placeQuote();
  paint();
  picker.hidden=false;
  if(root.dataset.view==='3d')enableEffects();
})();
