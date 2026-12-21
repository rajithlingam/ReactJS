// Each stage has its own world coordinates, anchored to the original campaign
// artwork. A frame is drawn only while that scene is in use. No video requests.
function RLFilms(){
  'use strict';
  const W=592,H=887,TAU=2*Math.PI;
  const {cos,sin,abs,sqrt,max,min,exp,floor}=Math;
  const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x));
  const smooth=x=>x*x*(3-2*x);
  const fade=(a,b,x)=>smooth(clamp((x-a)/(b-a)));
  function sheet(w=W,h=H){
    if(typeof document==='undefined')return new OffscreenCanvas(w,h).getContext('2d');
    const element=document.createElement('canvas');
    element.width=w;element.height=h;
    return element.getContext('2d');
  }
  function seeded(seed){
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  }
  // Warm reflected light projected on a plane.
  function light(c,x,y,rx,ry,angle,colour,amount){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
    const f=c.createRadialGradient(0,0,0,0,0,1);
    f.addColorStop(0,colour);f.addColorStop(1,'transparent');
    c.globalAlpha=clamp(amount);c.fillStyle=f;c.fillRect(-1,-1,2,2);c.restore();
  }
  function flecks(c,t,group){
    for(const p of group){
      const age=(p.age+t*p.speed)%1;
      const a=age*6+p.phase;
      const z=cos(a)*26;
      const x=p.x+sin(a)*12+age*19,y=p.y-age*64;
      const scale=560/(560-z);
      c.globalAlpha=p.alpha*sin(age*Math.PI)**2;
      c.beginPath();c.arc(x,y,p.size*scale,0,TAU);c.fill();
    }
    c.globalAlpha=1;
  }
  function airspace(x,y,w,h,count){
    const rnd=seeded(447);
    return Array.from({length:count},()=>({x:x+rnd()*w,y:y+rnd()*h,phase:rnd()*TAU,
      speed:.13+rnd()*.23,age:rnd(),alpha:.23+.59*rnd(),size:.52+rnd()*1.47}));
  }
  // The vapour consists of eight turbulent streams advected upwards. Varying
  // their depth, curl radius and opacity leaves soft translucent gaps.
  function cafe(base){
    const vapour=sheet(190,193);
    const pixels=vapour.createImageData(190,193),data=pixels.data;
    const rnd=seeded(607),bubbles=[],dust=airspace(332,70,224,260,24);
    for(let i=0;i<42;i++){
      const a=TAU*rnd(),r=sqrt(rnd());
      bubbles.push([376+123*r*cos(a),407+31*r*sin(a),.94+rnd()*3,rnd(),.33+rnd()*.52]);
    }
    const field=new Float32Array(190*193);
    const swirl=new Float32Array(512);
    for(let i=0;i<512;i++)swirl[i]=rnd();
    function noise(n){
      const i=floor(n),f=smooth(n-i);
      return swirl[i&511]*(1-f)+swirl[(i+1)&511]*f;
    }
    function steam(t,drift){
      field.fill(0);
      for(let j=0;j<193;j++){
        const h=j/192,age=(sqrt(1+7*h)-1)*1.12,u=t-age;
        const gust=sin(2.65*u+h*2.12)+.54*cos(4.51*u-h*3.1);
        const spin=sin(u*2.02-.6*h)*h*24;
        const body=(.14+.86*fade(0,.14,h))*(1-fade(.37,.985,h))*(.7+.19*sin(3.4*u)+.13*noise(u*4+11.7));
        const anchor=79+drift*h*19+14*h+24*h*gust+spin;
        for(let i=0;i<8;i++){
          const a=i*2.39996,z=sin(a+u*1.4+h*8),angle=a+u*2.4+i*.11*h;
          const r=12+17*h;
          const x=anchor+cos(angle)*r+cos(a*2.4)*15+5*z+sin(u*5.2+a)*h*9
            +(noise(5.6*u+i*28+h)-.5)*(4+14*h);
          const width=(2.1+2.25*(1+z)+h*6.1)*(1+.51*sin(3*u+5*h+a));
          const power=body*(.44+.45*noise(3.6*u+19*i))*(1.12-z*.32)*min(1.35,4.85/width);
          const line=(192-j)*190;
          for(let k=max(0,floor(x-2.6*width));k<min(190,x+2.6*width);k++){
            const q=(k-x)/width;
            field[line+k]+=power/((1+q*q)*(1+q*q));
          }
        }
      }
      for(let i=0,q=0;i<field.length;i++,q+=4){
        data[q]=255;data[q+1]=238;data[q+2]=208;data[q+3]=183*field[i]/(1+field[i]);
      }
      vapour.putImageData(pixels,0,0);
    }
    return (c,time,dx)=>{
      c.drawImage(base,0,0);
      steam(time,dx);
      c.save();
      c.globalCompositeOperation='screen';
      c.drawImage(vapour.canvas,214,-4,380,394);
      c.fillStyle='#ffdfb3';flecks(c,time,dust);
      const a=time*1.68;
      light(c,370+92*cos(a),410+5*sin(a),61,16,.07,'#fff4b2',.26);
      light(c,417+41*sin(a),557,13,102,.16,'#fff3bf',.41);
      light(c,394+97*sin(a),638,65,5,-.114,'#fff6b1',.64);
      for(const [x,y,size,phase,speed] of bubbles){
        const i=(phase+time*speed)%1;
        if(i>.64)continue;
        const r=size*sqrt(i/.64);
        c.globalAlpha=.72*sin(i/.64*Math.PI);
        c.beginPath();c.arc(x+sin(i*4)*.84,y-i*4,r,3.42,5.62);
        c.strokeStyle='#fff1c9';c.lineWidth=1.16;c.stroke();
      }
      c.restore();
    };
  }

  // Individual leaf whorls pivot on flexible branches. Each is a separate
  // textured object. Texture coordinates stay fixed as the canopy turns.
  // The window, pottery, furnishings and wall remain stationary.
  function room(base){
    const sizeW=424,sizeH=489,crown=sheet(sizeW,sizeH);
    crown.drawImage(base,0,0);
    const rgb=crown.getImageData(0,0,sizeW,sizeH);
    const cut=new Uint8Array(sizeW*sizeH);
    const rnd=seeded(491),dust=airspace(106,91,435,373,42);
    const clusters=[
      [119,105],[109,159],[166,125],[203,103],[228,130],[277,123],[325,180],[375,181],
      [252,212],[155,196],[219,179],[100,209],[133,269],[206,254],[267,266],
      [316,250],[249,306],[172,322],[142,383],[106,316],[210,338],[107,428]
    ].map(([x,y],i)=>({x,y,i,phase:rnd()*TAU,depth:rnd()*110-55,x1:sizeW,x2:0,y1:sizeH,y2:0}));
    const owner=new Uint8Array(sizeW*sizeH);
    for(let y=76;y<sizeH;y++){
      const left=85,right=y<152?320:y<293?415:y<332?295:y<361?236:y<416?203:160;
      for(let x=left;x<right;x++){
        const k=y*sizeW+x,n=k*4,r=rgb.data[n],g=rgb.data[n+1],b=rgb.data[n+2];
        // Leaf pigments and woody stems sit in front of a warm plaster wall.
        const score=max((161-r)*.68+(69-b)*.48,(g-r+16)*2.3+(g-b-68)*.77);
        if(score<0)continue;
        const edge=fade(0,7,x-85)*(1-fade(456,487,y));
        const a=clamp(score/17)*edge;
        if(a<.02)continue;
        let best=1e7,group;
        for(const obj of clusters){
          const d=(x-obj.x)**2+(y-obj.y)**2;
          if(d<best){group=obj;best=d}
        }
        cut[k]=Math.round(a*255);owner[k]=group.i;
        group.x1=min(x,group.x1);group.x2=max(x,group.x2);
        group.y1=min(y,group.y1);group.y2=max(y,group.y2);
      }
    }
    // Fill the very small disoccluded areas from adjacent wall illumination.
    // Summed colour tables keep this linear in the size of the installation.
    const width=sizeW+1,N=width*(sizeH+1);
    const sums=Array.from({length:4},()=>new Int32Array(N));
    for(let y=0;y<sizeH;y++)for(let x=0;x<sizeW;x++){
      const k=y*sizeW+x,i=(y+1)*width+x+1;
      const keep=x>91&&cut[k]<16&&rgb.data[k*4]>152&&rgb.data[k*4+2]>64;
      for(let q=0;q<4;q++){
        const s=sums[q];
        s[i]=s[i-1]+s[i-width]-s[i-width-1]+(keep?q===3?1:rgb.data[k*4+q]:0);
      }
    }
    const wall=sheet();wall.drawImage(base,0,0);
    const cleaned=wall.getImageData(0,0,sizeW,sizeH),stem=crown.createImageData(sizeW,sizeH);
    // Overscan the mask slightly so the edges revealed by the breeze are clean.
    const cover=cut.slice();
    for(let i=sizeW+1;i<cut.length-sizeW-1;i++) {
      if(cut[i]<36)continue;
      for(const j of [-sizeW,0,sizeW])cover[i+j-1]=cover[i+j]=cover[i+j+1]=255;
    }
    for(let y=72;y<sizeH;y++)for(let x=82;x<sizeW;x++){
        const k=y*sizeW+x;
        if(!cover[k])continue;
        const alpha=cover[k]/255*fade(110,146,x)*(1-fade(409,473,y));
        let l,r,t,b,n=0;
        for(const margin of [4,9,17,31,63,120]){
          l=max(0,x-margin);r=min(sizeW,x+margin+1);
          t=max(0,y-margin)*width;b=min(sizeH,y+margin+1)*width;
          const s=sums[3];n=s[b+r]-s[t+r]-s[b+l]+s[t+l];
          if(n>=20)break;
        }
        for(let ch=0;ch<3;ch++){
          const s=sums[ch],value=rgb.data[k*4+ch];
          const behind=(s[b+r]-s[t+r]-s[b+l]+s[t+l])/max(1,n);
          stem.data[k*4+ch]=value;
          cleaned.data[k*4+ch]=value+alpha*(behind-value);
        }
        stem.data[k*4+3]=cut[k]*fade(88,108,x);
    }
    crown.putImageData(stem,0,0);
    for(const obj of clusters){
      if(obj.x2<obj.x1||obj.y>389)continue;
      const layer=sheet(obj.x2-obj.x1+1,obj.y2-obj.y1+1);
      const tex=layer.createImageData(layer.canvas.width,layer.canvas.height);
      for(let y=obj.y1;y<=obj.y2;y++)for(let x=obj.x1;x<=obj.x2;x++){
        const k=y*sizeW+x;
        if(!cut[k]||owner[k]!==obj.i)continue;
        const p=((y-obj.y1)*layer.canvas.width+x-obj.x1)*4;
        for(let ch=0;ch<3;ch++)tex.data[p+ch]=rgb.data[k*4+ch];
        tex.data[p+3]=stem.data[k*4+3]*(1-fade(17,44,Math.hypot(x-obj.x,y-obj.y)));
      }
      layer.putImageData(tex,0,0);
      obj.mesh=layer.canvas;
    }
    wall.putImageData(cleaned,0,0);
    clusters.sort((a,b)=>a.depth-b.depth);
    // Intermittent dappled light and shadows travel across the back wall.
    const shadows=Array.from({length:36},()=>[rnd()*178+274,rnd()*264+142,rnd()*13+6,rnd()*TAU]);
    return (c,t,dx,dy,contact,strength=1)=>{
      c.drawImage(wall.canvas,0,0);
      const wind=strength*(.77*sin(2.48*t)+.39*sin(3.9*t+.7)+.24*cos(6.08*t-1.7)+.38*dx);
      c.save();
      c.beginPath();c.moveTo(267,98);c.lineTo(456,166);c.lineTo(455,413);
      c.lineTo(407,464);c.lineTo(251,418);c.closePath();c.clip();
      for(const [x,y,l,a] of shadows){
        const swing=wind*9+sin(a+t*3.4)*3;
        light(c,x+swing,y+sin(a+wind)*4,l*1.66,l*.63,a+wind*.2,'#633619',.144);
      }
      c.restore();
      const pivotX=108,pivotY=487;
      const bend=.028*wind;
      c.save();c.translate(pivotX,pivotY);c.rotate(bend);c.translate(-pivotX,-pivotY);
      c.drawImage(crown.canvas,0,0);
      for(const leaf of clusters){
        if(!leaf.mesh)continue;
        const factor=strength*clamp((456-leaf.y)/260);
        const flutter=sin(t*4.63+leaf.phase)+.42*sin(7.13*t+leaf.phase*.64);
        // Project yaw and displacement from the tip's distance to the camera.
        const yaw=factor*(.18*wind+.157*flutter);
        const depth=(leaf.depth*wind+23*flutter)*factor;
        const scale=1350/(1350-.23*depth);
        const offset=factor*(.97*flutter+leaf.depth*.022*wind);
        c.save();c.translate(leaf.x+offset,leaf.y+factor*(1.26*sin(t*3.19+leaf.phase)+.12*dx));
        c.rotate(factor*(.042*flutter+.052*wind));
        c.scale(cos(yaw)*scale,scale);
        c.drawImage(leaf.mesh,leaf.x1-leaf.x,leaf.y1-leaf.y);
        c.restore();
      }
      c.restore();
      c.save();c.globalCompositeOperation='screen';c.fillStyle='#fff9d2';
      light(c,226+28*wind,164,326,61,.45,'#ffe9aa',.087+.039*sin(t*2.2));
      light(c,375+19*wind,345,280,71,.59,'#fff1b9',.075+.05*cos(t*2));
      flecks(c,t,dust);c.restore();
    };
  }

  // A spring-loaded takeoff, a gravity-driven arc, and a soft, damped landing.
  // The object, its highlights and the shadow move independently of the set.
  function trainer(base){
    const cutout=sheet(),background=sheet();
    cutout.drawImage(base,0,0);
    const fg=cutout.getImageData(0,0,W,H);
    const plate=background.createImageData(W,H);
    const pixels=fg.data,sky=plate.data;
    const rnd=seeded(297);
    for(let y=0;y<H;y++){
      const row=y*W,hasShoe=y>180&&y<636;
      for(let x=0;x<W;x++){
        const i=(row+x)*4;
        const weight=fade(635,693,y)*(1-fade(726,770,y));
        const gap=pixels[i+2]-pixels[i];
        const alpha=hasShoe&&x>18&&x<582 ? 1-fade(9,93,gap) : 0;
        const fraction=x/W;
        for(let j=0;j<3;j++){
          const left=pixels[(row+12)*4+j],right=pixels[(row+586)*4+j];
          const back=left+(right-left)*fraction+(2+5*weight)*sin(fraction*Math.PI);
          const amount=max(weight,fade(133,184,y)*(1-fade(639,661,y)));
          sky[i+j]=pixels[i+j]+amount*(back-pixels[i+j]+(rnd()-.5)*2.86);
        }
        sky[i+3]=255;pixels[i+3]=255*alpha;
      }
    }
    cutout.putImageData(fg,0,0);background.putImageData(plate,0,0);
    const polished=sheet(),shadow=sheet(560,92);
    const g=shadow.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(17,57,121,.97)');g.addColorStop(.36,'rgba(25,65,138,.89)');
    g.addColorStop(.68,'rgba(32,76,147,.48)');g.addColorStop(1,'rgba(49,83,166,0)');
    shadow.translate(280,46);shadow.scale(280,29);shadow.fillStyle=g;shadow.fillRect(-1,-1,2,2);
    let last=0;
    return (c,t,dx,dy,contact,strength=1)=>{
      const cycle=t%4.3;
      const crest=clamp((cycle-.09)/.76);
      const h=strength*4*crest*(1-crest),land=max(0,cycle-.85);
      const bounce=strength*sin(land*17.6)*exp(-land*5.8);
      const push=strength*sin(Math.PI*clamp(cycle/.18));
      const rest=strength*fade(.88,1.6,cycle)*(1-fade(3.6,4.3,cycle));
      const aim=strength*fade(0,.25,t);
      const up=58*h-11*push-17*bounce+rest*(16+10*sin(3.4*t))-dy*7*aim;
      const move=8*sin(TAU*crest)*h+rest*3.2*sin(2.8*t)+dx*5.5*aim;
      const pitch=(.123*h-.026*push-.046*bounce+rest*.034*sin(3.4*t)+dx*.036*aim);
      const yaw=.20*h+.12*dx*aim;
      const scale=1-.072*h-.016*rest+.012*bounce;
      c.drawImage(background.canvas,0,0);
      c.save();
      c.translate(300+move*.73+up*.22,707+4*bounce);c.rotate(-.067+pitch*.22);
      c.globalAlpha=clamp(.90-.0068*up);
      c.scale(.99-up*.0028,1+up*.012);
      c.drawImage(shadow.canvas,-280,-46);
      c.restore();
      if(cycle>.85&&last<=.85&&t<1.24)contact?.();
      last=cycle;
      // A travelling softbox reflection is restricted to the upper and laces.
      polished.clearRect(0,0,W,H);polished.drawImage(cutout.canvas,0,0);
      polished.globalCompositeOperation='source-atop';
      const beam=polished.createLinearGradient(0,0,460,224);
      const pos=clamp((cycle-.1)/1.05)*1.77-.39;
      for(const [at,a] of [[-.3,0],[-.06,.09],[0,.21],[.09,.08],[.27,0]]){
        beam.addColorStop(clamp(pos+at),'rgba(255,242,215,'+a+')');
      }
      polished.fillStyle=beam;polished.fillRect(0,0,W,H);polished.globalCompositeOperation='source-over';
      c.save();c.translate(295+move,433-up);
      c.rotate(pitch);c.scale(scale*cos(yaw),scale*(1-.039*push-.028*bounce));
      c.drawImage(polished.canvas,-295,-433);c.restore();
    };
  }
  const recipes={coffee:cafe,interiors:room,shoe:trainer};
  const starts={coffee:0,interiors:591,shoe:1182};
  return {create(key,atlas){
    const original=sheet(),offset=starts[key];
    original.drawImage(atlas,offset,0,W,H,0,0,W,H);
    return recipes[key](original.canvas);
  },W,H,starts};
}
// One worker shares the prepared layers between each ad and its detail view.
// Only a requested frame is painted. The page waits for its acknowledgement
// before allowing another frame for that view into the queue.
function RLFilmWorker(factory){
  const art=factory(),surfaces=new Map(),draws=new Map();
  let atlas;
  self.onmessage=({data:m})=>{
    const {id,key,epoch}=m;
    try{
      if(m.type==='atlas'){atlas=m.image;return}
      if(m.type==='surface'){
        const c=m.canvas.getContext('2d',{alpha:false});
        if(!c)throw Error('No surface');
        surfaces.set(id,c);
        return;
      }
      if(m.type==='paint'){
        if(!draws.has(key))draws.set(key,art.create(key,atlas));
        draws.get(key)(surfaces.get(id),m.t,m.x,m.y,null,m.strength);
        self.postMessage({id,epoch});
      }
    }catch{self.postMessage({id,epoch,error:true})}
  };
}
window.RLArtwork=RLFilms();
window.RLArtwork.workerSource=()=> '('+RLFilmWorker.toString()+')('+RLFilms.toString()+');';
