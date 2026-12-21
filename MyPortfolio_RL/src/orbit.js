/* The portrait is an ordinary image. Only the rings and satellites are rendered. */
(() => {
  'use strict';
  const {sin,cos,PI,abs,min,max,pow}=Math, TAU=PI*2, span=3.6;
  const tracks=[
    {radius:1.405,tilt:-.901,roll:.39,rate:.39},
    {radius:1.515,tilt:-.895,roll:.39,rate:.39},
    {radius:1.222,tilt:-.315,roll:-.62,rate:-.22},
    {radius:1.363,tilt:-.51,roll:-.65,rate:.17}
  ];
  // [track, phase, angular speed, radius, cut, colour]
  const gems=[
    [2,2.90,1.45,.106,1,0],[2,3.26,1.45,.031,0,1],
    [2,5.89,1.45,.058,0,0],[2,.64,1.45,.025,0,1],
    [3,.94,1.33,.096,1,1],[3,1.19,1.33,.028,0,0],
    [3,4.18,1.33,.063,1,0],[3,4.49,1.33,.018,0,1],
    [1,3.35,1.31,.047,0,1],[1,5.91,1.31,.033,0,0]
  ];
  const angle=(p,t,spin)=>p[1]+t*tracks[p[0]].rate*p[2]+spin*(p[0]===2?-.78:1);
  function planes(t,spin,x,y,scroll) {
    return tracks.map((track,i)=>{
      const band=i<2;
      const tilt=track.tilt + (band?.043:.072)*sin(t*.51+i*(band?0:1))+.069*y+.076*scroll;
      const roll=track.roll+(band?.065:.19)*sin(t*.34+spin*1.2)+x*.14+scroll*.21+.12*sin(spin);
      const c=cos(roll),s=sin(roll),b=cos(tilt),d=sin(tilt);
      const point=(a,r=track.radius,z=0)=>{
        const u=r*cos(a),v=r*sin(a);
        return [u*c-(v*b-z*d)*s,u*s+(v*b-z*d)*c,v*d+z*b];
      };
      return {tilt,roll,point};
    });
  }
  function makeCanvas(parent) {
    const canvas=document.createElement('canvas');
    parent.append(canvas);
    return canvas;
  }
  // A swept, half-twisted rounded rectangle. Giving the strip a solid edge
  // produces a different silhouette and reflection at every viewing angle.
  function forge(T) {
    const verts=[],uv=[],idx=[],N=240,M=20;
    const rect=v=>Math.sign(v)*pow(abs(v),.52);
    for(let i=0;i<=N;i++) {
      const a=TAU*i/N, twist=a*1.5+.25*sin(a*3);
      for(let j=0;j<=M;j++) {
        const b=TAU*j/M, u=.098*rect(cos(b)),v=.028*rect(sin(b));
        const r=tracks[0].radius+u*cos(twist)-v*sin(twist);
        verts.push(cos(a)*r,sin(a)*r,u*sin(twist)+v*cos(twist));
        uv.push(i/N,j/M);
        if(i<N&&j<M) {
          const p=i*(M+1)+j,q=p+M+1;
          idx.push(p,q,p+1,q,q+1,p+1);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(idx);
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    const attr=geo.attributes.normal;
    function weld(i,j){
      const normal=new T.Vector3().fromBufferAttribute(attr,i).add(new T.Vector3().fromBufferAttribute(attr,j)).normalize();
      for(const k of [i,j])attr.setXYZ(k,normal.x,normal.y,normal.z);
    }
    for(let i=0;i<=N;i++)weld(i*(M+1),i*(M+1)+M);
    for(let j=0;j<M;j++)weld(j,N*(M+1)+(j+M/2)%M);
    for(const i of [0,N])weld(i*(M+1),i*(M+1)+M);
    return geo;
  }
  // An analytic studio environment keeps the metal bright without an HDR download.
  const vs=[
    'varying vec3 vN; varying vec3 vP; varying vec2 vUv;',
    'void main(){vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;vN=normalMatrix*normal;',
    'vUv=uv;gl_Position=projectionMatrix*p;}'
  ].join('\n');
  const fs=[
    'varying vec3 vN; varying vec3 vP; varying vec2 vUv;',
    'uniform float tint; uniform float night; uniform float clockTime; uniform float isBand;',
    'float lamp(float x, float pos, float w){float a=(x-pos)/w;return exp(-a*a);}',
    'void main(){',
    ' vec3 n=normalize(vN); if(!gl_FrontFacing)n=-n;',
    ' vec3 e=normalize(vec3(-vP.xy*.15,1.0));vec3 r=reflect(-e,n);',
    ' float f=pow(1.-clamp(dot(e,n),0.,1.),2.35);',
    ' float u=dot(r,normalize(vec3(.44,.89,-.23)))+.08*sin(vP.x*3.+clockTime*.83);',
    ' float w=dot(r,normalize(vec3(-.71,.27,.62)));',
    ' float h=.5+.5*sin(u*5.+r.x*2.);',
    ' vec3 base=mix(vec3(.021,.083,.32),vec3(.08,.29,.71),tint);',
    ' vec3 blue=mix(vec3(.019,.31,.96),vec3(.25,.73,1.),tint);',
    ' vec3 ice=vec3(.49,.87,1.);',
    ' vec3 col=mix(base,blue,clamp(.15+.58*h+.33*u+.12*night,0.,1.));',
    ' col=mix(col,ice,.8*lamp(u,.63,.24)+.52*lamp(u,-.79,.15));',
    ' col=mix(col,vec3(.91,.99,1.),.94*lamp(u,.71,.09)+.86*lamp(u,-.73,.042));',
    ' col*=.62+.38*smoothstep(-.78,-.03,w);',
    ' col+=vec3(.12,.51,.73)*lamp(w,.67,.16)+vec3(.58,.8,.92)*lamp(w,.62,.034);',
    ' col+=vec3(.19,.66,.93)*f+vec3(.18,.34,.46)*tint;',
    ' float edge=pow(abs(cos(vUv.y*6.2831853)),11.0);',
    ' col+=isBand*(edge*.42*ice+vec3(.45,.64,.7)*pow(.5+.5*cos(vUv.x*12.56637+clockTime*1.7),60.));',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');
  function gpu(stage, onLoss) {
    const T=window.THREE;
    if(!T)return null;
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});
    if(!gl)return null;
    const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
    renderer.setClearColor(0,0);
    renderer.debug.onShaderError=()=>{throw Error('Orbital material unavailable')};
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,.1,14);
    camera.position.z=6;
    const night={value:0},clockTime={value:0};
    const metal=(tint,isBand=0)=>new T.ShaderMaterial({
      uniforms:{tint:{value:tint},isBand:{value:isBand},night,clockTime},
      vertexShader:vs,fragmentShader:fs,side:T.FrontSide
    });
    const mat=[metal(0),metal(1)];
    function put(parent,geom,material) {
      const obj=new T.Mesh(geom,material);
      parent.add(obj);
      return obj;
    }
    // Occlude the back half against the portrait without sampling its pixels.
    const mask=put(scene,new T.CircleGeometry(1,128),new T.MeshBasicMaterial({colorWrite:false}));
    mask.renderOrder=-10;
    const groups=tracks.map(()=>{const g=new T.Group();scene.add(g);return g});
    const band=put(groups[0],forge(T),metal(.04,1));
    const rings=tracks.slice(1).map(({radius},i)=>put(groups[i+1],new T.TorusGeometry(radius,i===0?.0034:.0026,5,192),
        new T.MeshBasicMaterial({transparent:true,opacity:i===0?.74:.47,depthWrite:false})));
    const stone=[new T.SphereGeometry(1,28,16),new T.IcosahedronGeometry(1,0)];
    const planets=gems.map(([i,,,r,type,col])=>{
      const mesh=put(groups[i],stone[type],mat[col]);
      mesh.scale.set(r,type?r*1.19:r,r);return mesh;
    });
    canvas.addEventListener('webglcontextlost',onLoss,{once:true});
    stage.append(canvas);
    return {
      resize(s){ renderer.setSize(s,s,false) },
      paint(t,spin,bases,nightValue) {
        night.value=nightValue;clockTime.value=t;
        for(let i=0;i<bases.length;i++){
          const {tilt,roll}=bases[i];
          groups[i].rotation.set(tilt,0,roll,'ZXY');
        }
        band.rotation.z=t*.245+spin;
        rings.forEach((m,i)=>m.material.color.setHex(nightValue?(i===0?0x83eaff:0x89bfff):(i===0?0x3c8cfa:0x4585e8)));
        for(let i=0;i<planets.length;i++){
          const g=gems[i],a=angle(g,t,spin),r=tracks[g[0]].radius;
          planets[i].position.set(cos(a)*r,sin(a)*r,0);
          planets[i].rotation.set(.25*t+i,.68*t+spin+.56*i,-.35*t+i);
        }
        renderer.render(scene,camera);
      },
      dispose(){
        canvas.removeEventListener('webglcontextlost',onLoss);
        canvas.remove();
        const resources=new Set();
        scene.traverse(obj=>{if(obj.isMesh){resources.add(obj.geometry);resources.add(obj.material)}});
        resources.forEach(item=>item.dispose());renderer.dispose();
      }
    };
  }
  // Software renderer for devices without WebGL2. Project the same orbit planes,
  // depth-sort the moons and clip the backs of the rings to the circular disc.
  function software(c,bases,t,spin,night) {
    const hues=night?['#80ceff','#b3e6ff']:['#216be2','#348aff'];
    const seq=gems.map(g=>({g,p:bases[g[0]].point(angle(g,t,spin))})).sort((a,b)=>a.p[2]-b.p[2]);
    const offset=t*.245+spin;
    for(let h=0;h<2;h++) {
      c.save();
      if(!h){ c.beginPath();c.rect(-2,-2,4,4);c.arc(0,0,1,0,TAU);c.clip('evenodd') }
      const start=h?PI:0;
      for(let i=1;i<tracks.length;i++){
        c.beginPath();for(let j=0;j<=96;j++){const [x,y]=bases[i].point(start+j*PI/96);c.lineTo(x,y)}
        c.strokeStyle=hues[i%2];c.globalAlpha=i===1?.75:.46;c.lineWidth=i===1?.0065:.004;c.stroke();
      }
      c.globalAlpha=1;
      // Extruded facets and a continuously changing highlight on the bevel.
      let prev;
      for(let j=0;j<=126;j++){
        const a=start+j*PI/126,twist=(a-offset)*1.5+.25*sin((a-offset)*3);
        const r=tracks[0].radius,dr=.095*cos(twist),dz=.095*sin(twist);
        const width=Math.hypot(dr,dz*.6);
        const p1=bases[0].point(a,r+width*.81,dz*.43);
        const p2=bases[0].point(a,r-width*.81,-dz*.43);
        if(prev) {
          const grad=c.createLinearGradient(p1[0],p1[1],p2[0],p2[1]);
          const shine=.5+.34*sin(3*a+t*.7+spin);
          grad.addColorStop(0,'#9fe5ff');grad.addColorStop(.08,'#1857e7');
          grad.addColorStop(shine-.06,'#428eff');grad.addColorStop(shine,'#c8f8ff');
          grad.addColorStop(shine+.07,'#246af9');grad.addColorStop(.94,'#052889');grad.addColorStop(1,hues[0]);
          c.fillStyle=c.strokeStyle=grad;c.lineWidth=.0035;
          c.beginPath();c.moveTo(prev[0][0],prev[0][1]);c.lineTo(p1[0],p1[1]);c.lineTo(p2[0],p2[1]);c.lineTo(prev[1][0],prev[1][1]);c.closePath();c.fill();c.stroke();
        }
        prev=[p1,p2];
      }
      for(const {g,p:[x,y,z]} of seq) {
        if((z>=0)!==!!h)continue;
        c.save();c.translate(x,y);c.rotate(.68*t+x+spin);
        const r=g[3];c.scale(r,r);
        if(g[4]){
          const col=g[5]?['#2984e1','#91eaff','#e5fbff','#55baff','#85edff','#2570db']:['#10318b','#1d70ee','#99e4ff','#469efd','#0647d5','#001f91'];
          const cx=.31*cos(t+spin),cy=.38*sin(t+spin);
          for(let j=0;j<6;j++){c.fillStyle=col[j];c.beginPath();c.moveTo(cx,cy);for(let k=j;k<=j+1;k++)c.lineTo(cos(k*PI/3),sin(k*PI/3)*1.2);c.closePath();c.fill()}
        }else{
          const gradient=c.createRadialGradient(-.35,.46,.06,0,0,1);
          gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.26,'#a4f0ff');gradient.addColorStop(.72,'#277fee');gradient.addColorStop(1,'#073c98');
          c.fillStyle=gradient;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();
        }
        c.restore();
      }
      c.restore();
    }
  }
  function orbit(stage) {
    const body=stage.parentElement;
    const field=makeCanvas(stage),c=field.getContext('2d');
    if(!c)return null;
    let size=0,device=null;
    const dropGPU=()=>{device?.dispose();device=null;body.dataset.renderer='canvas'};
    try {device=gpu(stage,dropGPU)} catch {dropGPU()}
    body.dataset.renderer=device?'webgl':'canvas';
    let seed=5432;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const stars=Array.from({length:200},(_,i)=>[TAU*rand(),1.04+.73*rand(),.04+rand()*.17,.001+rand()*.005,i%24===0]);
    function resize(){
      const next=Math.min(1080,Math.max(1,Math.round(stage.clientWidth*Math.min(devicePixelRatio||1,1.55))));
      if(next===size)return;
      size=next;field.width=field.height=size;device?.resize(size);
    }
    function glow(x,y,r,alpha) {
      const grad=c.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,'#fff');grad.addColorStop(.12,'#acfeff');grad.addColorStop(.45,'#359bff72');grad.addColorStop(1,'#2f83ff00');
      c.fillStyle=grad;c.globalAlpha=alpha;c.fillRect(x-r,y-r,2*r,2*r);
    }
    function paint(t,spin,x,y,scroll,night){
      const bases=planes(t,spin,x,y,scroll);
      c.setTransform(size/span,0,0,-size/span,size/2,size/2);
      c.clearRect(-1.81,-1.81,3.62,3.62);
      for(const [a,r,f,s,star] of stars) {
        const theta=a+t*f+spin*.41;
        const u=r*cos(theta)+x*f*.35,v=r*sin(theta)+y*f*.35;
        const fade=Math.min(1,Math.max(0,(1.78-r)*3));
        const pulse=.6+.38*sin(a*5+t*1.6);
        c.globalAlpha=fade*pulse*(night?.92:.76);
        c.fillStyle=night?'#b9e6ff':'#3987d6';
        if(star) {
          const k=s*4.8+.007;
          c.beginPath();c.moveTo(u-k,v);c.quadraticCurveTo(u,v,u,v+k*1.5);c.quadraticCurveTo(u,v,u+k,v);
          c.quadraticCurveTo(u,v,u,v-k*1.5);c.quadraticCurveTo(u,v,u-k,v);c.fill();
        }else {c.beginPath();c.arc(u,v,s,0,TAU);c.fill()}
      }
      // Two short comet trails share the exact transforms of their 3D guides.
      for(let i=1;i<=3;i++){
        const theta=(i===1?.85:i===2?-.58:.38)*t+i*.9+spin*(i===2?-.78:1);
        for(let j=0;j<46;j++){
          const [u,v,z]=bases[i].point(theta-j*.015*(i===2?-1:1));
          if(z<0&&u*u+v*v<1.01)continue;
          const k=1-j/46;
          c.globalAlpha=.98*k*k;c.fillStyle=night?'#c7ffff':'#3185ff';
          c.beginPath();c.arc(u,v,.011*k+.001,0,TAU);c.fill();
          if(j===0)glow(u,v,.095,.92);
        }
      }
      c.globalAlpha=1;
      if(device) {try {device.paint(t,spin,bases,night?1:0)}catch{dropGPU()}}
      if(!device)software(c,bases,t,spin,night);
      if(!body.classList.contains?.('rendered'))body.classList.add('rendered');
    }
    return {resize,paint};
  }
  window.RLScene=orbit;
})();
