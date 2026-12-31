import * as T from './vendor/three.module.min.js';

// The curved instrument glass uses one dynamic texture. Drawing in projected
// coordinates keeps the dials round as the canopy narrows on portrait screens.
const glassHeight=.236;
function flightDisplays() {
  const width=2048,h=160;
  const canvas=typeof OffscreenCanvas==='function'
    ? new OffscreenCanvas(width,h) : document.createElement('canvas');
  canvas.width=width;canvas.height=h;
  const g=canvas.getContext('2d',{alpha:false});
  const texture=new T.CanvasTexture(canvas);
  // Filter the fine markings as the panel recedes, especially on phones.
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.anisotropy=4;
  const {cos,sin,PI,min}=Math, tau=2*PI;
  const frost='#ebf6ff', cyan='#80e5ff', muted='#97b7cc', dim='#315067';
  function stroke(c,w=1.5){
    g.lineWidth=w;g.strokeStyle=c;g.stroke();
  }
  function line(x,y,u,v,c,w){
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);stroke(c,w);
  }
  function arc(x,y,r,c,w=1.5,a=0,b=tau){
    g.beginPath();g.arc(x,y,r,a,b);stroke(c,w);
  }
  function dot(x,y,r,c){
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill();
  }
  function light(x,y,r,c){
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,c);glow.addColorStop(1,'#208eff00');
    dot(x,y,r,glow);
  }
  function font(size,weight=500){
    g.font=weight+' '+size+'px Inter, Arial, sans-serif';
  }
  function type(str,x,y,size,c=frost,align='left',weight=500){
    font(size,weight);g.fillStyle=c;g.textAlign=align;
    g.fillText(str,x,y);
  }
  function scale(x,start,sweep,count){
    for(let i=0;i<=count;i++){
      const a=start+sweep*i/count, r=i%5?64:60;
      line(x+r*cos(a),80+r*sin(a),x+68*cos(a),80+68*sin(a),i%5?dim:muted,1.8);
    }
  }
  function radar(x,t){
    light(x,80,74,'#103b51');
    scale(x,0,tau,40);
    for(const r of [27,54])arc(x,80,r,dim);
    const a=.57*t;
    // A soft sweep with three persistent returns.
    g.save();g.translate(x,80);g.rotate(a);
    const sweep=g.createLinearGradient(0,-42,0,0);
    sweep.addColorStop(0,'#36ceff00');sweep.addColorStop(1,'#4cdcff55');
    g.beginPath();g.moveTo(0,0);g.arc(0,0,54,-1,0);g.fillStyle=sweep;g.fill();
    line(0,0,54,0,cyan,2);g.restore();
    for(const [dx,dy] of [[-31,-17],[26,-29],[18,19]]){
      light(x+dx,80+dy,11,'#44caff99');dot(x+dx,80+dy,3.5,frost);
    }
    dot(x,80,3,cyan);
  }
  function power(x,t){
    const start=.74*PI,span=1.52*PI,load=.83+.026*sin(.48*t);
    scale(x,start,span,40);
    arc(x,80,52,'#1c3548',5,start,start+span);
    arc(x,80,52,cyan,5,start,start+span*load);
    type(Math.round(load*100)+'%',x,91,33,frost,'center');
    type('PWR',x,140,20,muted,'center',600);
  }
  function readout(x,space,title,value,unit,fraction){
    const size=min(52,space*.305);
    const label=min(22,space*.17);
    type(title,x,44,min(space*.19,24),muted,'center',600);
    font(size);
    const number=g.measureText(value).width;
    font(label);
    const suffix=g.measureText(unit).width;
    // Units share the baseline, with the entire value optically centred.
    const gap=7,left=x-(number+gap+suffix)/2;
    type(value,left,102,size);
    type(unit,left+number+gap,102,label,muted);
    const span=min(214,space*.87),start=x-span/2,u=start+span*fraction;
    line(start,127,start+span,127,dim,2);
    line(start,127,u,127,cyan,2.5);dot(u,127,3.6,frost);
  }
  function orbit(cx,w,progress){
    g.save();g.translate(cx,0);
    g.beginPath();g.rect(-w/2,0,w,h);g.clip();
    const r=w*.49, peak=93;
    const horizon=(x)=>peak+81*(x/r)**2;
    // Latitude and meridian arcs fall away into the unlit side of the globe.
    const earth=g.createLinearGradient(0,peak,0,h);
    earth.addColorStop(0,'#1a6181');earth.addColorStop(.18,'#113a55');
    earth.addColorStop(1,'#050e19');
    g.beginPath();g.moveTo(-r,horizon(-r));g.quadraticCurveTo(0,peak-81,r,horizon(r));
    g.fillStyle=earth;g.fill();
    for(let j=-10;j<=10;j++){
      const x=r*j/10;
      g.beginPath();g.moveTo(x,horizon(x));
      g.quadraticCurveTo(x*1.19,126+78*(x/r)**2,x*1.28,164+80*(x/r)**2);
      stroke('#69cfff35',1.4);
    }
    for(const y of [8,22,43]){
      g.beginPath();g.moveTo(-r,peak+y+81);g.quadraticCurveTo(0,peak+y-81,r,peak+y+81);
      stroke('#71ccff2d',1.5);
    }
    const fade=g.createLinearGradient(-w*.5,0,w*.5,0);
    fade.addColorStop(0,'#050d17');fade.addColorStop(.26,'#050d1700');
    fade.addColorStop(.74,'#050d1700');fade.addColorStop(1,'#050d17');
    g.fillStyle=fade;g.fillRect(-w*.5,0,w,h);
    g.beginPath();g.moveTo(-r,horizon(-r));g.quadraticCurveTo(0,peak-81,r,horizon(r));
    stroke('#56baff38',9);stroke('#78ccee',1.8);

    // Project the vessel and the destination onto the same elliptical track.
    const x0=-r*.89,x1=r*.89;
    const y=x=>46+65*(x/r)**2-14*(x/r);
    const ship=r*(progress-.5)*1.32;
    function track(a,b){
      g.beginPath();g.moveTo(a,y(a));
      g.quadraticCurveTo((a+b)/2,y(a)+(b-a)*(130*a/r-14)/(2*r),b,y(b));
    }
    track(x0,ship);stroke('#43c9ff24',10);stroke(cyan,3.6);
    track(ship,x1);g.setLineDash([8,7]);stroke('#a1d9eb',2);g.setLineDash([]);
    dot(x0,y(x0),4,cyan);
    arc(x1,y(x1),9,cyan,2.2);dot(x1,y(x1),3.4,frost);
    light(ship,y(ship),39,'#47caff50');
    g.translate(ship,y(ship));g.rotate(Math.atan((130*ship/r-14)/r));
    g.beginPath();g.moveTo(17,0);g.lineTo(-13,-10);g.lineTo(-8,0);g.lineTo(-13,10);
    g.closePath();g.fillStyle=frost;g.fill();
    g.restore();
  }
  let last=-1,ratio=0;
  function update(t,aspect,progress){
    const frame=Math.floor(t*20);
    if(frame===last&&aspect===ratio)return;
    last=frame;ratio=aspect;
    const w=2.05*aspect*h/(glassHeight*consoleScale(aspect));
    const centre=w/2,side=w*.28,withDials=side>415;
    g.setTransform(width/w,0,0,1,0,0);
    g.fillStyle='#050d17';g.fillRect(0,0,w,h);
    g.lineCap='round';
    orbit(centre,w-2*side,progress);
    const edge=w*.044,area=side-edge;
    if(withDials){
      radar(edge+area*.22,t);
      power(w-edge-area*.22,t);
    }
    for(const x of [side,w-side])line(x,26,x,134,'#345066',1.5);
    const x=edge+area*(withDials?.72:.5),space=area*(withDials?.46:.87);
    const vi=document.documentElement.lang==='vi';
    readout(x,space,vi?'ĐỘ CAO':'ALTITUDE',String(Math.round(520+17*sin(.35*t))),'km',.62+.09*sin(.35*t));
    readout(w-x,space,vi?'VẬN TỐC':'VELOCITY',(7.8+.06*sin(.43*t)).toFixed(2),'km/s',.78+.06*sin(.43*t));
    texture.needsUpdate=true;
  }
  return {texture,update};
}

const consoleScale=aspect=>1-T.MathUtils.smoothstep(1.12-aspect,0,.54)*.38;

// Surface coordinates run from port to starboard, upper edge to lower edge.
// Offsets follow the normal of each bank, giving bezels and keys real relief.
function construct(aspect){
  const {sin,min,max}=Math;
  const narrow=T.MathUtils.smoothstep(1.12-aspect,0,.54);
  const low=-.589-.153*narrow;
  const step=consoleScale(aspect);
  const positions=[],cols=[],uvs=[],zones=[];
  let zone=0;
  const P=(x,y,d)=>new T.Vector3(x*d,y*d,-d);
  const rgb=new Map();
  function quad(a,b,c,d,color,e=0,x=0,x1=1){
    if(!rgb.has(color))rgb.set(color,[(color>>16)/255,((color>>8)&255)/255,(color&255)/255]);
    const col=rgb.get(color);
    for(const v of [a,b,c,a,c,d]){
      positions.push(v.x,v.y,v.z);
      cols.push(col[0],col[1],col[2],e);
      zones.push(zone);
    }
    uvs.push(x,1,x1,1,x1,0,x,1,x1,0,x,0);
  }
  function patch(a,b,c,d){
    const u=b.clone().sub(a),v=d.clone().sub(a);
    const normal=v.clone().cross(u).normalize();
    return (x,y,h=0)=>new T.Vector3().lerpVectors(a,b,x)
      .lerp(new T.Vector3().lerpVectors(d,c,x),y).addScaledVector(normal,h);
  }
  function panel(M,x,y,r,b,z,h,c,edge=0x101520,level=0){
    const points=(zz,k)=>[M(x+k,y+k,zz),M(r-k,y+k,zz),M(r-k,b-k,zz),M(x+k,b-k,zz)];
    const rear=points(z,0),top=points(z+h,min(.006,(b-y)*.08,(r-x)*.08));
    for(let i=0;i<4;i++)quad(rear[i],rear[(i+1)%4],top[(i+1)%4],top[i],edge);
    quad(...top,c,level);
  }
  const ice=0x8fddfb,metal=0x222d39,gun=0x131c29,lip=0x3c4c60,black=0x050910;
  // Sweep a cross section through the bow of the dashboard or canopy.
  function rail(fn,profile,n=58){
    for(let k=0;k<n;k++){
      const u=k/n,v=(k+1)/n;
      for(let j=1;j<profile.length;j++){
        const [s,z]=profile[j-1], [l,h,c,e]=profile[j];
        quad(fn(u,s,z),fn(v,s,z),fn(v,l,h),fn(u,l,h),c,e);
      }
    }
  }
  // A single piece of shaped glass with a machined lip. The glass tapers
  // towards the windscreen, sharing its curvature with the physical controls.
  const offset=.064;
  function consolePoint(u,s,d){
    const a=u*2-1;
    const x=a*(1.018+.016*(s-offset)/glassHeight);
    return P(aspect*x,low-step*(.049*a*a+s),d-.135*a*a);
  }
  const base=offset+glassHeight;
  rail(consolePoint,[
    [0,1.49],[.004,1.465,0x7a96ae],[.013,1.44,0x34445a],[.019,1.41,gun],
    [.039,1.363,0x0b111c],[.047,1.361,metal],[.05,1.35,lip],
    [.057,1.348,black],[offset,1.356,0x101a26],[base,1.211,black],
    [base+.005,1.196,0x243648],[base+.009,1.189,0x536c83],
    [base+.023,1.174,0x101621],[base+.04,1.155,gun],[.56,1.05,black],
    [.57,1.042,gun],[.59,1.037,black],[.82,.966,black]
  ]);
  const glass=(u,v)=>consolePoint(u,offset+v*glassHeight,1.352-.145*v);
  for(let i=0;i<64;i++){
    const a=i/64,b=(i+1)/64;
    quad(glass(a,0),glass(b,0),glass(b,1),glass(a,1),0xffffff,-1,a,b);
  }
  // Recessed rocker pairs leave the centre clear beneath the flight path.
  const sill=(u,s)=>consolePoint(u,base+s,1.15-.44*(s-.04));
  for(const side of [-1,1]){
    for(const k of [0,1]){
      const u=.5+side*(.254+.084*k),x=u-.038,r=u+.038;
      const M=patch(sill(x,.036),sill(r,.036),sill(r,.123),sill(x,.123));
      panel(M,0,0,1,1,0,.005,black,lip);
      panel(M,.038,.11,.962,.92,.005,.012,0x202b39,0x354252);
      panel(M,.34,.36,.66,.418,.017,.001,k?0x60758a:ice,gun,k?0:1);
    }
  }
  // A slim recessed light follows the curvature of the lower sill.
  const inset=(u,s,d)=>consolePoint(.39+.22*u,base+s,d);
  rail(inset,[[.042,1.147],[.05,1.14,black],[.054,1.137,ice,1],[.064,1.132,black]],18);
  // Overhead canopy arch.
  zone=1;
  const roof=(u,s,d)=>{
    const a=u*2-1;
    return P(a*aspect*1.2,1+(.02*a*a-s)*step,d-.18*a*a);
  };
  rail(roof,[[-.16,1.08],[.057,1.21,gun],[.065,1.28,black],[.069,1.34,0x394859],
    [.074,1.36,0x536c89],[.082,1.341,black],[.088,1.327,0x3a4758],[.11,1.336,metal],
    [.118,1.36,gun],[.121,1.38,0x4c6175]]);
  for(const side of [-1,1]){
    zone=1;
    const x0=aspect*.52*side,x1=aspect*.88*side;
    const A=min(x0,x1), B=max(x0,x1);
    const top=patch(P(A,1.058,1.01),P(B,1.058,1.01),P(B,.957,1.11),P(A,.957,1.11));
    panel(top,0,0,1,1,0,.008,metal,black);
    panel(top,.03,.19,.97,.8,.009,.007,gun,black);
    panel(top,.26,.5,.74,.55,.016,.001,0x5c758b);
    zone=side>0?2:3;
    const strut=(u,o,d)=>{
      const x=aspect*(.841+.171*u+.019*sin(Math.PI*u)+.057*narrow);
      return P(side*(x+o*min(1.45,aspect)*step),1.13-2*u,d-.19*u);
    };
    rail(strut,[[0,1.55],[.004,1.52,0x698ba4],[.015,1.451,0x243245],
      [.035,1.315,0x273244],[.043,1.269,gun],[.049,1.238,0x648095],
      [.064,1.225,black],[.073,1.223,metal],[.093,1.217,gun],
      [.098,1.232,0x55697d],[.127,1.24,gun],[.14,1.28,0x090f16]],19);
    for(let k=0;k<11;k++){
      const y=.14+k*.063;
      quad(strut(y,.051,1.222),strut(y,.089,1.215),strut(y+.004,.089,1.215),strut(y+.004,.051,1.222),lip);
      quad(strut(y,.054,1.212),strut(y,.062,1.212),strut(y+.003,.062,1.212),strut(y+.003,.054,1.212),0x9cb2c7);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [attr,data,size] of [['position',positions,3],['surface',cols,4],['uv',uvs,2],['bank',zones,1]])
    geo.setAttribute(attr,new T.Float32BufferAttribute(data,size));
  return geo;
}

export function createCockpit(renderer){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(90,1,.06,5);
  const hud=flightDisplays();
  const uniforms={screenMap:{value:hud.texture},opening:{value:0},time:{value:0},ratio:{value:1},flash:{value:0}};
  const paint=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms,
    vertexShader:`
      uniform float opening,ratio,flash;
      attribute float bank;
      attribute vec4 surface;
      varying vec4 pigment;
      varying vec3 pos;
      varying vec2 coord;
      void main(){
        vec3 p=position;
        float depth=-p.z,exit=1.-opening;
        float mobile=1.-smoothstep(.58,1.12,ratio);
        if(bank<.5) p.y-=exit*(.434-.162*mobile)*depth;
        else if(bank<1.5) p.y+=exit*(.126-.04*mobile)*depth;
        else p.x+=exit*(bank<2.5?1.:-1.)*.164*ratio*depth;
        // Pull back into the cockpit under the light from the opening.
        float push=opening*flash*(1.-.58*mobile);
        if(bank<.5) p.y+=push*(.19+.17*(p.y/depth+.59))*depth;
        else if(bank<1.5) p.y-=push*.081*depth;
        else p.x-=push*sign(p.x)*.051*ratio*depth;
        p.z+=.012*exit;
        pigment=surface;pos=p;coord=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform sampler2D screenMap;
      uniform float time,flash;
      varying vec4 pigment;
      varying vec3 pos;
      varying vec2 coord;
      void main(){
        vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
        vec3 V=normalize(cameraPosition-pos);
        float glancing=pow(1.-max(0.,dot(N,V)),3.);
        float sun=.5+.5*sin(.66*time+pos.x*.37);
        vec3 lit=mix(vec3(.44,.68,1.),vec3(.84,.91,1.),sun);
        vec3 key=normalize(vec3(.34*sin(.5*time),.71,-.9));
        float incidence=max(0.,dot(N,key));
        float glint=pow(max(0.,dot(N,normalize(V+key))),14.);
        vec3 base=pigment.rgb;
        vec3 color=base*(.5+.26*abs(N.y)+.4*incidence);
        color+=lit*(.036*glancing+.22*glint+.029*incidence);
        color*=.93+.16*sin(3.*pos.x+time*.55);
        float bevel=exp(-abs(pos.z+1.43)*26.)*smoothstep(.05,.62,abs(N.y));
        color+=lit*bevel*.12;
        if(pigment.w<-.5){
          vec3 display=texture2D(screenMap,coord).rgb;
          float x=coord.x-.5;
          float reflection=pow(max(0.,1.-abs(x+.06*coord.y-.39)*2.9),4.);
          color=display+lit*(.027*reflection+.026*pow(coord.y,5.));
          color+=vec3(.017,.046,.072)*exp(-5.*abs(x))*(1.-coord.y);
          color*=.91+.09*smoothstep(0.,.09,min(coord.y,1.-coord.y));
        }else if(pigment.w>.5){
          color=base*(.82+.06*sin(.74*time));
        }
        float sheen=.031+.073*glancing+.192*glint+.047*bevel;
        color+=flash*vec3(.47,.6,1.)*sheen*(.78+.22*sin(3.*time+pos.x));
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        gl_FragColor=vec4(color+(grain-.5)*.016,1.);
      }`
  });
  const cockpit=new T.Mesh(new T.BufferGeometry(),paint);
  cockpit.frustumCulled=false;
  scene.add(cockpit);
  let aspectWas=0;
  return function drawCockpit(amount,t,aspect,mouseX=0,mouseY=0,progress=.5,flash=0){
    if(!(amount>0)||!(aspect>0))return;
    if(aspectWas!==aspect){
      cockpit.geometry.dispose();
      cockpit.geometry=construct(aspect);
      aspectWas=camera.aspect=uniforms.ratio.value=aspect;
      camera.updateProjectionMatrix();
    }
    hud.update(t,aspect,progress);
    const opening=uniforms.opening.value=Math.min(1,amount);
    uniforms.flash.value=flash;
    uniforms.time.value=t;
    const {sin,cos}=Math;
    camera.position.set((-.014*mouseX+.003*sin(t*.71))*Math.min(aspect,1),
      (.009*mouseY+.0023*cos(t*1.48)+.00067*sin(t*11.4))*opening,0);
    camera.rotation.z=(.002*sin(t*.75)-.003*mouseX)*opening;
    const previous=renderer.autoClear;
    try{
      renderer.autoClear=false;
      renderer.clearDepth();
      renderer.render(scene,camera);
    }finally{
      renderer.autoClear=previous;
    }
  };
}

