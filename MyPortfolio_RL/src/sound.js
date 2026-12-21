// An original, quiet instrumental score and small action sounds.
// The instrument is generated locally. No noise generator, loops of field
// recordings, microphone input or requests to an audio service are used.
(() => {
  'use strict';
  const rate=24000, bar=6.8, tau=2*Math.PI;
  const soft=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  // One mono sample per pitch and instrument, panned at playback. The short
  // envelopes meet zero at both ends, including the wooden clapper transients.
  function sample(kind,note,ms){
    const values=new Float32Array(Math.round(rate*ms/1000));
    const fundamental=440*2**((note-69)/12),step=tau*fundamental/rate;
    const [attack,decay,h2,h3,h4,bend]=({
      velvet:[1.85,.96,.26,.092,.028,0],
      felt:  [.011,5.1,.28,.09,.034,0],
      glass: [.009,5.2,.12,.21,.095,0],
      wood:  [.0017,6.5,0,0,0,.06],
      ripple:[.008,5.8,.20,.047,0,-.27],
      pulse: [.012,5.6,.32,.14,.052,.27],
      lift:  [.021,4.7,.129,.126,.054,-.13]
    })[kind];
    const sustain=kind==='velvet';
    let angle=0;
    for(let i=0;i<values.length;i++){
      const t=i/rate, part=i/(values.length-1);
      const amp=soft(t/attack) * soft((1-part)/(sustain? .53 : .27)) * Math.exp(-part*decay);
      const shine=sustain? .8 : Math.exp(-part*6);
      const first=Math.sin(angle),second=2*first*Math.cos(angle);
      const third=first*(3-4*first*first),fourth=2*second*(1-2*first*first);
      const tone=(first+shine*(h2*second+h3*third+h4*fourth))/(1+.42*(h2+h3+h4));
      if(kind==='wood'){
        const strike=.58*first+.41*Math.sin(angle*1.72)+.39*Math.sin(angle*2.45)
          +(.42*Math.sin(angle*3.62)+.32*Math.sin(angle*4.19)+.19*Math.sin(angle*6.11))*shine;
        values[i]=amp*strike*.54;
      }else if(kind==='felt'){
        // The attack is slightly brighter than the body, like a felted hammer.
        const shimmer=.39*Math.sin(angle*2.004)+.15*Math.sin(angle*3.012);
        const hammer=shine*shine*(.14*Math.sin(angle*5.042)+.12*Math.sin(angle*6.071));
        values[i]=amp*(tone*.91+shine*shimmer+hammer);
      }else if(sustain){
        values[i]=amp*(tone*.81+.18*Math.sin(angle*1.002)+.13*Math.sin(angle*1.999));
      }else values[i]=amp*tone;
      angle+=step*(1+(bend?bend*Math.exp(-t*41):0));
    }
    return values;
  }

  // Sustained chord tones, then hand-spaced notes on a felt keyboard.
  // Each chord overlaps the last by a few seconds. No hard loop boundaries.
  const harmony=[
    [50,57,66], [47,54,62], [43,55,59], [45,52,59],
    [50,54,61], [47,57,62], [43,50,59], [45,52,62],
    [40,52,59], [42,54,57], [43,50,59], [45,52,61]
  ];
  const melody=[
    [[0,62],[1760,69],[3280,66]], [[1060,64],[2670,62]],
    [[910,59],[1970,66],[3780,64]], [[2650,57]],
    [[680,66],[2350,69],[4510,64]], [[1220,62],[2940,59]],
    [[1760,57],[3270,62]], [[840,64],[3310,59]],
    [[920,55],[2410,62],[3890,66]], [[1590,64],[3190,62]],
    [[580,59],[2840,57],[4350,62]], [[1230,64],[3760,57]]
  ];
  // Voice tuples are start in ms, instrument, MIDI pitch, length in ms,
  // level in thousandths and stereo position.
  function phrase(index){
    const i=index%harmony.length,[bass,mid,high]=harmony[i];
    const voices=[
      [0,'velvet',bass,10500,7.45,-.08],
      [280,'velvet',mid,9350,7.26,.27],
      [670,'velvet',high,8600,4.95,-.32]
    ];
    for(const [j,[at,key]] of melody[i].entries()){
      const pan=(i+j)%2? .32 : -.33;
      voices.push([at,'felt',key,3830,j===0?12.8:9.45,pan]);
      voices.push([at+464,'felt',key,3830,2.31,-pan]);
    }
    return voices;
  }

  // Small, distinct gestures share a key with the music. One cue per click.
  const sounds={
    start:[[0,'glass',69,455,24,.16],[96,'felt',76,530,15,-.16]],
    mappin:[[0,'pulse',69,142,31,0],[95,'ripple',62,275,33,0]],
    languages:[[0,'felt',66,245,31,-.42],[99,'felt',71,245,30,.42]],
    megaphone:[[0,'felt',57,265,28,0],[53,'lift',64,344,29,.08],[120,'felt',69,306,20,.24]],
    clapperboard:[[0,'wood',78,78,44,.12],[78,'wood',64,137,54,-.12],[81,'wood',56,95,19,.08]],
    panelstopleft:[[0,'wood',66,137,39,-.21],[65,'glass',73,249,28,.24]],
    messagessquare:[[0,'ripple',64,200,36,-.18],[104,'ripple',71,206,31,.18]],
    messagecircle:[[0,'ripple',69,277,37,.12]],
    mail:[[0,'felt',62,180,29,-.16],[61,'lift',69,279,31,.06],[143,'glass',74,296,16,.28]],
    mailopen:[[0,'wood',62,124,33,-.11],[52,'felt',69,275,32,.21]],
    search:[[0,'lift',71,184,28,-.07],[84,'glass',78,390,23,.07]],
    usersround:[[0,'ripple',66,182,31,-.36],[62,'ripple',69,185,28,0],[142,'ripple',74,200,23,.36]],
    target:[[0,'pulse',52,225,47,0],[19,'wood',69,119,29,0]],
    chartnoaxescombined:[[0,'felt',62,197,30,-.27],[86,'felt',66,219,27,0],[164,'felt',71,275,27,.27]],
    copy:[[0,'wood',71,115,38,0],[55,'wood',74,145,38,.15]],
    phone:[[0,'felt',66,230,27,-.12],[24,'felt',69,243,25,.12],[146,'felt',66,178,23,0]],
    linkedin:[[0,'glass',62,252,30,-.24],[95,'felt',66,286,27,.24]],
    coffee:[[0,'glass',76,528,24,-.24],[13,'glass',69,520,20,-.16],[155,'ripple',62,286,27,.03]],
    interiors:[[0,'felt',59,621,30,-.32],[92,'felt',66,640,23,0],[218,'felt',71,734,19,.32]],
    shoe:[[0,'pulse',55,199,46,-.2],[52,'lift',66,210,25,.11],[155,'wood',62,195,34,.31]],
    orbit:[[0,'felt',62,390,24,-.45],[79,'glass',69,410,21,-.06],[161,'felt',74,440,19,.4]],
    light:[[0,'felt',69,335,25,0],[78,'glass',76,392,19,.12]],
    dark:[[0,'felt',66,294,28,.09],[97,'felt',57,436,31,-.09]],
    play:[[0,'ripple',62,254,31,0],[64,'felt',69,239,22,0]],
    pause:[[0,'wood',57,153,38,0],[67,'wood',57,153,34,0]],
    close:[[0,'felt',59,197,24,.08],[64,'felt',54,240,24,-.08]],
    link:[[0,'felt',64,185,24,0]],
    menu:[[0,'wood',57,136,30,0],[39,'wood',64,131,26,0]]
  };

  const Context=window.AudioContext||window.webkitAudioContext;
  const speaker=document.querySelector('.tools .sound');
  if(!Context||!speaker)return;
  // Keep the switch reachable when the page behind a dialog is inert.
  document.querySelectorAll('.case-close, #enquiry .close').forEach(close=>{
    const control=speaker.cloneNode(true);
    control.classList.add('dialog-sound');
    close.after(control);
  });
  const controls=Array.from(document.querySelectorAll('.sound,.listen'));
  const level=document.querySelector('.mix-level');
  const samples=new Map();
  let ac,bus,requested=false,version=0,interval,suspendId;
  let nextTime=0,barIndex=0,lastClick=-1,lastKind='';
  const live=new Set();
  const loudness=()=>Number(level?.value??30)/30;
  function play(voices,start){
    for(const [at,kind,pitch,duration,level,pan] of voices){
      const key=kind+'-'+pitch+'-'+duration;
      if(!samples.has(key)){
        const data=sample(kind,pitch,duration);
        const buffer=ac.createBuffer(1,data.length,rate);
        buffer.getChannelData(0).set(data);
        samples.set(key,buffer);
      }
      const src=ac.createBufferSource(),gain=ac.createGain();
      src.buffer=samples.get(key);
      gain.gain.value=level*.001;
      src.connect(gain);
      if(ac.createStereoPanner){
        const position=ac.createStereoPanner();
        position.pan.value=pan;
        gain.connect(position);position.connect(bus);
      }else gain.connect(bus);
      live.add(src);src.onended=()=>live.delete(src);
      src.start(Math.max(ac.currentTime,start+at/1000));
    }
  }
  function pump(){
    if(!requested||!bus||document.hidden||ac.state!=='running')return;
    // Only queue the next chord. Skip elapsed time after a stalled tab.
    nextTime=Math.max(nextTime,ac.currentTime);
    if(nextTime<=ac.currentTime+1.4){
      play(phrase(barIndex++),nextTime);
      nextTime+=bar;
    }
  }
  function cue(key){
    if(!requested||!bus||document.hidden||ac.state!=='running')return;
    const t=ac.currentTime;
    if(t-lastClick<(key===lastKind? .135 : .075))return;
    lastClick=t;lastKind=key;
    play(sounds[key]||sounds.link,t+.004);
  }
  function paint(){
    document.querySelector('.scene-hint').hidden=false;
    level.hidden=!requested;
    for(const b of controls){
      b.hidden=false;
      b.title=requested?'Mute music and click sounds':'Play soft music and click sounds';
      b.setAttribute('aria-pressed',String(requested));
      const label=b.querySelector('span');
      if(label)label.textContent=requested?'Sound on':'Sound off';
    }
  }
  function silence(){
    clearInterval(interval);clearTimeout(suspendId);
    if(!ac)return;
    if(bus){
      const t=ac.currentTime;
      if(bus.gain.cancelAndHoldAtTime)bus.gain.cancelAndHoldAtTime(t);
      else bus.gain.cancelScheduledValues(t);
      bus.gain.setTargetAtTime(0,t,.016);
      for(const voice of live)voice.stop(t+.12);
      live.clear();bus=null;
    }
    suspendId=setTimeout(()=>{if(!bus)ac.suspend().catch(()=>{})},165);
  }
  async function sync(confirmation=false){
    const ticket=++version;
    if(!requested||document.hidden){silence();return}
    if(bus&&ac.state==='running')return;
    clearTimeout(suspendId);
    try{
      if(!ac)ac=new Context({latencyHint:'interactive'});
      await ac.resume();
      if(ticket!==version||!requested||document.hidden)return;
      if(!bus){
        bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);
        bus.gain.setTargetAtTime(loudness(),ac.currentTime,confirmation? .016 : .19);
        lastClick=-1;
        if(confirmation)cue('start');
        nextTime=ac.currentTime+(confirmation? .33 : .09);
        barIndex=0;
      }
      clearInterval(interval);interval=setInterval(pump,675);pump();
    }catch{
      if(ticket!==version)return;
      requested=false;silence();paint();
      if(typeof notify==='function')notify('Sound is unavailable in this browser.');
    }
  }
  for(const b of controls)b.addEventListener('click',()=>{
    requested=!requested;paint();sync(requested);
  });
  level.addEventListener('input',()=>{
    if(bus)bus.gain.setTargetAtTime(loudness(),ac.currentTime,.025);
    level.setAttribute('aria-valuetext',level.value+'%');
  });
  paint();
  addEventListener('rl:view',()=>{
    if(document.documentElement.dataset.view==='2d'&&requested){
      requested=false;paint();sync();
    }
  });
  document.addEventListener('visibilitychange',()=>sync());
  addEventListener('pagehide',()=>{version++;silence()});
  addEventListener('pageshow',()=>{if(requested)sync()});

  // Delegate on activation, never on hover, scroll, typing or keyboard focus.
  // Keep click sounds independent of the animation pause setting.
  const shapes={ads:'megaphone',video:'clapperboard',web:'panelstopleft',
    automation:'messagessquare',email:'mailopen',search:'search',social:'usersround',strategy:'target'};
  function action(el){
    if(el.dataset.concept)return el.dataset.concept.replace('brief-','');
    if(el.matches('.theme'))return document.documentElement.dataset.theme==='dark'?'light':'dark';
    if(el.matches('.motion-toggle'))return document.documentElement.dataset.motion==='on'?'pause':'play';
    if(el.matches('.spin'))return 'orbit';
    if(el.matches('.service-shape'))return shapes[el.dataset.shape]||'target';
    if(el.matches('.case-close,.close'))return 'close';
    if(el.matches('.menu'))return 'menu';
    const ico=el.querySelector('svg.icon');
    const name=ico&&Array.from(ico.classList).find(c=>c.startsWith('icon-'))?.slice(5);
    if(name&&sounds[name])return name;
    if(el.matches('[data-enquire]'))return 'messagecircle';
    if(el.matches('[href^="mailto:"]'))return 'mail';
    if(el.matches('[href^="tel:"]'))return 'phone';
    return 'link';
  }
  document.addEventListener('click',e=>{
    if(!requested)return;
    const el=e.target.closest('button,a,summary,.service-shape,.connect span,.social-text span,.steps article');
    if(!el||el.matches('.sound,.listen,[data-view-choice],:disabled'))return;
    cue(action(el));
  },true);
})();
