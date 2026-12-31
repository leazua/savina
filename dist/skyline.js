import * as T from './vendor/three.module.min.js';
import {createTracker} from './tracker.js';
import {buildTower} from './landmark.js';
import {buildBridge} from './bridge.js';
import {meetingLens} from './studio.js';
import {captureDistrict,reflection,paneMaterial} from './glazing.js';
import {banks,blocks,streets,lawns} from './saigon.js';

const {sin,cos,min,max,hypot,abs,floor,PI,sqrt}=Math;
const mix=T.MathUtils.lerp;
const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);

// The aerial scene is in local metres. The river, footprints and roads use
// a common coordinate system. Geometry occludes the lights on its far side.
function district(scene,u){
  let seed=1293;
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const noise=()=>random()-.5;
  const pos=[],energy=[],ground=[],uv=[],flares=[],intensities=[],moving=[],times=[];
  function hit(x,y,z,v,hue=0,size=1){
    pos.push(x,y,z);energy.push(v,hue,size,random());
  }
  function glow(x,y,z,v,hue,r){
    flares.push(x,y,z);intensities.push(v,hue,r,random());
  }
  function light(x,y,z,v,hue,r){
    hit(x,y,z,v,hue,1.73);glow(x,y,z,v*.39,hue,r);
  }
  function side(p,x,y){
    for(let k=1;k<p.length;k+=2)if(p[k-1]>x){
      const f=(x-p[k-3])/(p[k-1]-p[k-3]);
      return mix(p[k-2],p[k],f);
    }
    return y;
  }
  function inside(x,z){
    return x<970 && x>-1520 && z>side(banks[0],x,0) && z<side(banks[1],x,1);
  }
  function skin(a,b,c,du,dv,h,i){
    ground.push(...a,...b,...c);uv.push(0,0,h,i,du,0,h,i,du,dv,h,i);
  }
  // A terrace roof plus individual facade planes. Fine windows and floor bands
  // are evaluated on the GPU so they stay sharp while descending past them.
  function extrude(coords,h){
    const n=coords.length/2, high=h>47,hi=high?1:.25;
    const facade=.64+.43*random(),y0=.1;
    const footprint=[];
    let ax=0,az=0;
    for(let k=0;k<coords.length;k+=2){
      const x=coords[k],z=coords[k+1];
      const X=coords[(k+2)%coords.length],Z=coords[(k+3)%coords.length];
      const l=hypot(X-x,Z-z);
      const a=[x,y0,z],b=[X,y0,Z],c=[X,h,Z],d=[x,h,z];
      const st=facade*(.68+.35*random())+.0001*random();
      ax+=x/n;az+=z/n;
      footprint.push(new T.Vector2(x,z));
      if(l<.01)continue;
      skin(a,b,c,l,h,h,st);ground.push(...c,...d,...a);
      uv.push(l,h,h,st,0,h,h,st,0,0,h,st);
      if(high){
        const floors=Math.ceil(h/3.7),cols=max(1,Math.round(l/3.05));
        for(let j=0;j<cols;j++){
          const f=(j+.5)/cols,px=mix(x,X,f),pz=mix(z,Z,f);
          const offset=(random()-.5)*.42;
          for(let i=1;i<floors;i++){
            const y=(i+.31)*h/floors;
            const lit=random()+offset>.71;
            const v=lit?.32+.55*random():.055+.19*random();
            hit(px,y,pz,v*(.43+.85*st),lit&&random()<.056?1.85:random()*.5,lit?1.73:1.13);
            if(lit&&random()<.03)glow(px,y,pz,.07,random()*.46,12);
          }
        }
        for(let j=0;j<h;j+=1.55)hit(x,j,z,st*(.25+.41*random()),.35,1.03);
        if(l>14&&random()>.65)light(x,h+1,z,.84,.25,13);
      }
      for(let j=random();j<l;j+=high?1.25:3.3)
        hit(mix(x,X,j/l),h+.29,mix(z,Z,j/l),(.20+.68*random())*hi,.11,.9);
    }
    if(n<3)return;
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(footprint,[])){
      for(const k of [a,b,c]){
        const x=coords[2*k],z=coords[2*k+1];
        ground.push(x,h,z);uv.push(x,z,-h,facade);
      }
    }
    if(high) {
      // Bring out the parapets and roof plant against the downward camera.
      const roof=coords.map((v,i)=>mix(i%2?az:ax,v,.72));
      const floors=3+floor(random()*6);
      for(let k=0;k<roof.length;k+=2){
        const x=roof[k],z=roof[k+1],X=roof[(k+2)%roof.length],Z=roof[(k+3)%roof.length];
        for(let j=0;j<1;j+=1.1/hypot(X-x,Z-z)){
          hit(mix(x,X,j),h+floors,mix(z,Z,j),facade*(.18+.35*random()),.38,1.2);
          if(random()>.66)hit(mix(x,X,j),h+floors*random(),mix(z,Z,j),.19,.18,.9);
        }
      }
    }
  }
  for(const [h,...p] of blocks){
    // Omit the mapped mall across the tower origin. The architectural model
    // owns this site's footprint and the matching base used by the tracker.
    if(h<=30){
      let inside=false;
      for(let i=0,k=p.length-2;i<p.length;k=i,i+=2){
        const x=p[i],z=p[i+1],X=p[k],Z=p[k+1];
        if((z>0)!==(Z>0)&&x-z*(X-x)/(Z-z)>0)inside=!inside;
      }
      if(inside)continue;
    }
    extrude(p,h);
  }
  function bay(x,z,w,d,theta,h){
    const map=[];
    for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      map.push(x+(a*w*cos(theta)-b*d*sin(theta))/2,z+(a*w*sin(theta)+b*d*cos(theta))/2);
    }
    extrude(map,h);
  }
  // The Landmark residences between the mapped mall and Central Park.
  for(const b of [[-127,16,36,66,-.56,154],[-90,-73,34,59,-.72,159],
    [8,-124,68,35,-.64,174],[75,-73,32,59,-.57,160],
    [77,9,31,39,-.55,126],[-162,-79,40,62,-.66,162]])bay(...b);
  // The compact low roofs that recede into the distance behind the survey.
  for(let j=0;j<4700;j++){
    const x=noise()*5150,z=noise()*3350-1190;
    if(abs(x)<1010&&z>-1350 || inside(x,z) || (x>820&&z>110))continue;
    const size=6+26*random(),h=6+73*random()**2;
    for(let k=0;k<22;k++){
      const f=noise()*size;
      hit(x+f,h+noise(),z+noise()*size,(.08+.75*random()**4),.41*random(),1.36);
    }
    if(random()<.08)glow(x,h,z,.27,.35,60);
  }
  // Density on the ground is modulated by city blocks, parks and the scan.
  for(let k=0;k<178000;k++){
    const x=noise()*2920,z=noise()*1840-271;
    if(inside(x,z))continue;
    const v=(.63+.31*cos(.073*x-.108*z))*(.2+.78*random()**2);
    hit(x,.42+2.14*random(),z,v,.15+.56*random(),.94);
  }
  function tree(x,z,h){
    const s=h*.32;
    for(let j=0;j<18;j++){
      const a=random()*6.28,l=s*sqrt(random());
      hit(x+l*cos(a),h+(.4-l/s+noise())*s,z+l*sin(a),.14+.34*random(),.23+.44*random(),.98);
    }
  }
  for(const [type,...p] of lawns){
    if(type!==1)continue;
    const xs=p.filter((_,i)=>!(i%2)),zs=p.filter((_,i)=>i%2);
    const l=min(...xs),r=max(...xs),d=min(...zs),s=max(...zs);
    for(let j=0;j<(r-l)*(s-d)/141;j++){
      const x=mix(l,r,random()),z=mix(d,s,random());
      let ok=false;
      for(let a=0,b=xs.length-1;a<xs.length;b=a++){
        if(zs[a]>z!==zs[b]>z && x<(xs[b]-xs[a])*(z-zs[a])/(zs[b]-zs[a])+xs[a])ok=!ok;
      }
      if(ok&&!inside(x,z))tree(x,z,6+11*random());
    }
  }
  function road(x,z,X,Z,tier,y,bank=false){
    const length=hypot(X-x,Z-z);
    if(length<.3||length>700)return;
    const dx=(X-x)/length,dz=(Z-z)/length;
    const width=bank?1:[0,.78,2.7,4,5.6][tier];
    for(let j=random();j<length;j+=tier<2?2.3:1.22){
      for(let i=0;i<(tier>1?2:1);i++){
        const off=(i?1:-1)*width+.82*noise();
        const xx=x+dx*j-dz*off,zz=z+dz*j+dx*off;
        hit(xx,y+.28*noise(),zz,(.17+random()**1.8*.66)*(tier*.29+.25),bank?.63:.12+.35*random(),1.26);
      }
      if(tier>1&&random()<.055){
        const vx=x+j*dx-dz*(width+1.5),vz=z+j*dz+dx*(width+1.5);
        const tint=bank?.62:random()>.89?1.97:.21;
        light(vx,y+4.5,vz,.48+random()**2*.73,tint,4+6.8*random());
        if(bank||tier===2)tree(vx+3.1*dz,vz-3.1*dx,4+8*random());
      }
    }
    if(bank||tier<3)return;
    const fleet=floor(length/95+random());
    for(let j=0;j<fleet;j++){
      const direction=random()>.38?1:-1,offset=width*.68*direction;
      const time=random(),speed=(6+9*random())/length*direction;
      for(let k=0;k<3;k++){
        moving.push(x-offset*dz,y+1.1,z+offset*dx);
        times.push(X-x,Z-z,time-k*direction*1.1/length,speed,direction,k);
      }
    }
  }
  for(const [code,...p] of streets){
    const tier=code>4?code-4:code;
    for(let k=2;k<p.length;k+=2)
      road(p[k-2],p[k-1],p[k],p[k+1],tier,code>4?10:1.2);
  }
  for(const p of banks)for(let k=2;k<p.length;k+=2)
    road(p[k-2],p[k-1],p[k],p[k+1],3,1.9,true);
  // The river is an open strip between sampled banks. Its returns ripple
  // across the water, with bright, broken reflections below tall buildings.
  for(let i=0;i<68400;i++){
    const x=mix(-1190,950,random());
    const a=side(banks[0],x,0),b=side(banks[1],x,0);
    const frac=random(),z=mix(a,b,frac);
    const v=1.43*Math.exp(-((x-.382*z)**2)/4700)+.91*Math.exp(-((x-.185*z-309)**2)/530);
    const shade=.39+.53*abs(sin(x*.084+z*.006))+.41*cos(z*.21+x*.045);
    const shine=(.11+.93*random()**3)*shade*(.141+.62*v+.29*(1-frac));
    hit(x,.18*noise(),z,shine,1.28+random()*.26,1.43);
    if(shine>.17)for(let j=0;j<3;j++)hit(x+noise()*6,.3,z+noise(),shine,.94,1);
  }
  for(const y of [42,151,294,385,461]){
    const crown=y===461;
    glow(crown?-4.5:0,y,crown?-4.5:0,crown?.42:.15,.74,crown?47:137);
  }
  light(-4.5,461,-4.5,1.51,.34,27);
  // Soft backscatter in the atmosphere behind the lit spire.
  for(let k=0;k<9;k++)glow(-71,180+k*34,-141,.026,.79,278);
  for(let i=0;i<250;i++){
    const x=noise()*1940,z=noise()*1130-130;
    if(inside(x,z))continue;
    glow(x,random()*57+20,z,.02+.055*random(),.48+random()*.42,109+165*random());
  }
  const base=`
    uniform float clock,beam,level,px,closer;
    float sq(float x){return x*x;}
    float fade(vec3 v){
      float forecourt=mix(.09,1.,max(smoothstep(27.,77.,length(v.xz)),smoothstep(7.,31.,v.y)));
      return forecourt*(1.-smoothstep(645.,2200.,length(v.xz*vec2(.95,1.3))))*
       (1.-smoothstep(491.,1006.,v.z)*.78);
    }
    float wave(vec3 v){
      float d=abs(v.x+.44*v.z-.24*v.y-beam);
      return exp(-d*.007)+1.01*exp(-d*.072);
    }
    float hash(vec2 v){vec3 z=fract(v.xyx*vec3(.1031,.1030,.0973));z+=dot(z,z.yzx+33.33);return fract((z.x+z.y)*z.z);}
    vec3 tint(float hue,float l){
      vec3 c=mix(vec3(.75,.8,1.),vec3(.018,.61,1.),clamp(hue,0.,1.));
      if(hue>1.66)c=vec3(1.,.76,.56);
      return mix(c,vec3(.018,.81,1.),.71*min(l,1.));
    }`;
  function geo(p,info,name,n){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute(name,new T.Float32BufferAttribute(info,n));
    return g;
  }
  const walls=new T.Mesh(geo(ground,uv,'details',4),new T.ShaderMaterial({
    uniforms:u,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2,
    vertexShader:`
      varying vec3 w;attribute vec4 details;varying vec4 face;
      void main(){
        w=position;face=details;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
      }`,
    fragmentShader:base+`
      varying vec3 w;varying vec4 face;
      void main(){
        float st=face.w,cap=step(face.z,0.),depth=fade(w);
        vec2 size=face.xy/vec2(3.03,3.65);
        vec2 frac=fract(size);
        float band=wave(w);
        float high=smoothstep(20.,110.,abs(face.z));
        float rough=hash(floor(w.xz*2.)+floor(w.y*3.));
        float signal=hash(floor(size)+floor(st*300.));
        float lit=smoothstep(.79,.93,signal);
        float window=step(.21,frac.x)*step(.34,frac.y)*step(frac.x,.85)*step(frac.y,.87);
        float edge=step(.935,frac.y)+step(.965,frac.x);
        float mask=mix(.22,.81,high);
        float power=(.015+.022*high+.022*edge+.043*rough*rough+window*(.024+.53*lit)*mask)*st;
        power*=mix(.23,1.,smoothstep(0.,.36,w.y/max(1.,abs(face.z))));
        power=mix(power,.028+.028*rough+.034*edge,cap);
        power*=.94+.07*closer;
        vec3 tint=mix(vec3(.57,.72,1.),vec3(.007,.61,1.),min(1.,band*1.35));
        gl_FragColor=vec4(vec3(.002,.006,.015)+depth*tint*power*(1.+2.54*band),1.);
      }`
  }));walls.frustumCulled=false;scene.add(walls);
  function add(g,defines){
    const material=new T.ShaderMaterial({
      uniforms:u,defines,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:base+`
        attribute vec4 info;
        #ifdef ROAD
          attribute vec2 tail;
        #endif
        varying vec3 rgb;
        void main(){
          vec3 w=position;float hue=info.y,power=info.x,r=info.z;
          #ifdef ROAD
            w.xz+=info.xy*fract(info.z+clock*info.w);
            hue=tail.x>0.?.02:1.8;power=.62*exp(-tail.y*.78);
            r=tail.y<.01?1.98:1.36;
          #endif
          float band=wave(w);
          vec4 view=modelViewMatrix*vec4(w,1.);
          float res=clamp(1310./max(-view.z,10.),.51,2.36);
          vec3 c=tint(hue,band);
          float glint=.97+.065*cos(clock*2.1+info.w*99.);
          if(hue>1.26 && hue<1.6){
            float spec=abs(w.x-w.z*cameraPosition.x/max(cameraPosition.z,1.));
            power+=.66*exp(-.043*spec)*info.w*(.54+.46*sin(w.z));
            w.x+=1.3*sin(clock*2.+position.z*.71+w.x*.11);
            glint*=.9+.56*sin(w.z*.17+w.x*.09+info.w+2.14*clock);
            view=modelViewMatrix*vec4(w,1.);
          }
          float strength=power*fade(w)*glint*min(1.,.75+.28*res);
          #ifdef GLOW
            gl_PointSize=clamp(px*r*res,4.,281.);
            rgb=strength*c*(.83+.86*band);
          #else
            gl_PointSize=clamp(px*r*pow(res,.66)*(1.+.34*band),1.,3.55);
            rgb=strength*c*(.81+1.15*band);
            rgb+=vec3(.04,.25,.33)*strength*band*band;
          #endif
          gl_Position=projectionMatrix*view;
          gl_Position.z-=.000052*gl_Position.w;
        }`,
      fragmentShader:`
        varying vec3 rgb;
        void main(){
          vec2 f=gl_PointCoord-.5;
          #ifdef GLOW
            float a=max(0.,exp(-13.*dot(f,f))-.039);
          #else
            float a=1.-smoothstep(.06,.267,dot(f,f));
          #endif
          gl_FragColor=vec4(rgb,a);
        }`
    });
    const cloud=new T.Points(g,material);
    cloud.frustumCulled=false;cloud.renderOrder=defines.GLOW?6:4;
    scene.add(cloud);
  }
  add(geo(pos,energy,'info',4),{});
  add(geo(flares,intensities,'info',4),{GLOW:1});
  const g=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(times),6);
  g.setAttribute('position',new T.Float32BufferAttribute(moving,3));
  g.setAttribute('info',new T.InterleavedBufferAttribute(buf,4,0));
  g.setAttribute('tail',new T.InterleavedBufferAttribute(buf,2,4));
  add(g,{ROAD:1});
}

function illuminate(tower,u,probe){
  for(const item of tower.children){
    const mat=item.material;
    if(item.isPoints)mat.opacity*=.79;
    if(item.name==='Facade lighting')mat.opacity*=.73;
    const pane=item.name==='Glass recesses', metal=item.name==='Steel and curtain wall';
    // Use shader variants for the key. Colours, brightness and point size
    // vary by material, while the two line sets and two light sets share GLSL.
    mat.customProgramCacheKey=()=>pane?'tower-glass':metal?'tower-steel':'tower-scan';
    mat.onBeforeCompile=shader=>{
      if(pane)Object.assign(shader.uniforms,probe);
      shader.uniforms.plane=u.level;shader.uniforms.beam=u.beam;shader.uniforms.atWindow=u.closer;
      shader.vertexShader='varying vec3 scanAt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nscanAt=position;');
      shader.fragmentShader=(pane?reflection:'')+'uniform float plane,beam,atWindow;varying vec3 scanAt;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float y=abs(plane-scanAt.y);
        float node=exp(-.008*abs(beam-scanAt.x+.24*scanAt.y));
        float edge=(exp(-.043*y)+1.47*exp(-.54*y))*(1.-atWindow)*smoothstep(13.2,32.,scanAt.y);
        float rib=smoothstep(18.,233.,scanAt.y);
        float baseDim=.21+.79*smoothstep(11.,75.,scanAt.y);
        outgoingLight*=mix((.71+.34*node+.68*edge)*mix(.61,1.,rib),1.,atWindow);
        outgoingLight*=baseDim;
        outgoingLight+=vec3(.016,.45,.68)*edge*(.21+node*.19);
        ${pane?`
          vec3 view=normalize(scanAt-cameraPosition);
          vec3 N=normalize(cross(dFdx(scanAt),dFdy(scanAt)));
          vec3 r=reflectDistrict(scanAt,view);
          float facing=abs(dot(N,view));
          float clear=smoothstep(.72,.95,N.z);
          float natural=1.-smoothstep(.035,.27,max(outgoingLight.r,outgoingLight.g));
          float fade=smoothstep(38.,90.,scanAt.y);
          float occ=1.-natural;
          float vert=fract((scanAt.y-244.5)/4.0625);
          float side=abs(fract((scanAt.x-4.5)/2.05)-.5);
          float inset=smoothstep(.03,.17,vert)*(1.-smoothstep(.78,.98,vert));
          float depth=.57+.36*(1.-smoothstep(.19,.49,side));
          float shadow=mix(.61,depth*inset,atWindow);
          float interiorLight=mix(1.,.22+.49*shadow,atWindow);
          float curtain=smoothstep(.22,.94,glazingHash(vec2(floor((scanAt.x-4.5)/2.05),floor(scanAt.y/4.0625))));
          float cord=.5+.5*sin((scanAt.x+view.x*.43)*52.);
          float fabric=.57+.43*cord*cord;
          outgoingLight*=mix(.59,interiorLight,occ);
          outgoingLight*=mix(1.,fabric,.88*occ*atWindow*curtain);
          float reflectivity=(.03+.13*(1.-facing)+.088*natural)*fade*clear;
          outgoingLight+=reflectivity*pow(max(r,vec3(.0)),vec3(1.74));
          outgoingLight+=vec3(.009,.016,.025)*(1.-facing)*fade;
        `:metal?`
          vec3 V=normalize(cameraPosition-scanAt);
          vec3 N=normalize(cross(dFdx(scanAt),dFdy(scanAt)));
          float spec=pow(1.-clamp(dot(N,V),0.,1.),3.);
          float reflectionLight=.43+.52*abs(N.z)+.28*max(0.,N.y);
          float streak=exp(-abs(V.x+.33+.08*V.y)*13.);
          float shine=sin(2.13*scanAt.x+1.17*scanAt.z);
          float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
          outgoingLight*=mix(1.,reflectionLight*(.55+.41*streak+.12*shine+.11*jitter),atWindow);
          outgoingLight+=atWindow*(vec3(.027,.046,.081)*spec+.00078*jitter);
        `:''}
        #include <opaque_fragment>`);
    };
  }
}
export function createSkyline(renderer){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,2,6200);
  const viewport=new T.Vector2(),aim=new T.Vector3();
  const u={clock:{value:0},beam:{value:0},level:{value:0},px:{value:1},closer:{value:0}};
  scene.background=new T.Color(0x010308);
  const city=new T.Group();
  district(city,u);
  const tower=buildTower(),bridge=buildBridge();

  bridge.object.rotation.y=-1.389;
  bridge.object.position.set(408,0,574);
  city.add(bridge.object);
  scene.add(city,tower);
  const office=tower.userData.office;
  const landmark={center:new T.Vector3(),size:[0,0,0],title:'LANDMARK 81',alpha:0,pad:5};
  const pane={center:new T.Vector3(office.x,office.y,office.z),size:[office.width,office.height,.08],alpha:0,pad:2};
  const probe=captureDistrict(renderer,city,pane,u);
  illuminate(tower,u,probe);
  const targets=[landmark],opening=[pane],track=createTracker(renderer);
  const fixedCamera=new T.Camera(),projected=new T.Vector3();
  // Project the actual base, roof steps and spire first. A fixed world box
  // would project empty top corners at the wider bottom footprint.
  function followTower(t){
    let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
    for(const vertex of tower.userData.hull){
      projected.copy(vertex).project(camera);
      left=min(left,projected.x);right=max(right,projected.x);
      low=min(low,projected.y);high=max(high,projected.y);
    }
    landmark.center.set((left+right)*.5,(high+low)*.5,0);
    landmark.size[0]=right-left;landmark.size[1]=high-low;
    track(fixedCamera,targets,t);
  }

  // Render one continuous meeting view through the physical aperture. The
  // exterior is depth-tested against the glass, leaving the live room visible
  // behind the near window frame without copying or dissolving a still.
  const glass=new T.Mesh(new T.PlaneGeometry(office.width+.016,office.height+.012),
    paneMaterial(probe));
  glass.position.copy(pane.center);
  const outside=scene.background;
  const viewportSize=new T.Vector2(),entry=new T.Vector3();
  const sightLine=meetingLens();
  function windowPass(distance,lens,aspect,drawInterior){
    entry.copy(camera.position).sub(pane.center).sub(lens.eye);
    if(distance<Math.min(.85,1.3/aspect)){drawInterior(1,entry,camera.fov);return}
    // Bound an oblique view of the opening in projection, including the
    // nearer jamb. The same FOV, eye and gaze project both halves of the shot.
    renderer.getSize(viewportSize);
    let l=1,b=1,r=-1,h=-1;
    for(const sx of [-1,1])for(const sy of [-1,1]){
      projected.set(office.x+sx*office.width*.5,office.y+sy*office.height*.5,office.z).project(camera);
      if(projected.z>1||projected.z< -1){l=b=-1;r=h=1;break}
      l=min(l,projected.x);r=max(r,projected.x);b=min(b,projected.y);h=max(h,projected.y);
    }
    const w=viewportSize.x*.5,y=viewportSize.y*.5;
    const x0=max(0,w*(l+1)-3), y0=max(0,y*(b+1)-3);
    renderer.setClearColor(outside);
    renderer.clear();
    renderer.setScissor(x0,y0,min(w*2,w*(r+1)+3)-x0,min(y*2,y*(h+1)+3)-y0);
    renderer.setScissorTest(true);
    drawInterior(1,entry,camera.fov);
    renderer.setScissorTest(false);
    renderer.autoClear=false;
    renderer.clearDepth();
    scene.background=null;
    glass.material.uniforms.veil.value=.62*ease(23,79,distance)+.38*ease(1,6,distance);
    renderer.render(glass,camera);
    renderer.render(scene,camera);
    scene.background=outside;
    renderer.autoClear=true;
  }

  return (progress,t,aspect,mx,my,drawInterior)=>{
    const focus=1.-ease(.823,1.,progress);
    if(progress>=.823){drawInterior(focus);return;}
    const phone=aspect<.88;
    const altitude=1.-ease(0,.248,progress);
    const turn=ease(.329,.56,progress);
    const lens=sightLine(aspect);
    const aimAtGlass=ease(.311,.528,progress);
    const q=T.MathUtils.clamp((progress-.344)/(.823-.344),0,1);
    // Traverse equal ratios of distance per scroll interval, easing out of
    // the aerial hold. Finish at an angle so the depth of each bay is visible.
    const flight=q*q*(3-2*q);
    const wide=(phone?965:1080)+17*sin(t*.147);
    const start=wide+altitude*(708-wide);
    const behind=3.4;
    const range=(start+behind)*Math.pow(behind/(start+behind),flight)-behind;
    const yaw=(.59+.088*sin(t*.134)+.033*mx+.49*altitude)*(1.-turn);
    const pitch=(.28+.009*cos(.152*t)+.008*my+2.66*altitude)*(1.-turn);
    aim.set(office.x*aimAtGlass,mix(212-144*altitude,office.y,aimAtGlass),office.z*aimAtGlass);
    const slope=turn/lens.gaze.z;
    camera.position.set(aim.x+range*(sin(yaw)+slope*lens.gaze.x),
      aim.y+range*(pitch+slope*(lens.gaze.y-lens.eye.y))+turn*lens.eye.y,aim.z+range*cos(yaw));
    aim.addScaledVector(lens.gaze,turn);
    camera.near=.045+1.9*(1-ease(.477,.665,progress));
    camera.fov=mix(phone?49:37.6,42,ease(.436,.72,progress))+altitude*5;
    camera.aspect=aspect;
    camera.lookAt(aim);
    camera.updateProjectionMatrix();

    renderer.getDrawingBufferSize(viewport);
    u.px.value=max(.72,min(phone?1.05:1.54,viewport.y/(phone?1150:844)));
    u.clock.value=t;
    u.closer.value=ease(.46,.598,progress);
    u.beam.value=(((t*.115+.248)%1)-.5)*1950;
    u.level.value=474-((t*.188+.16)%1)*525;
    bridge.update(t);
    city.visible=range>1.8;
    if(range<79){
      windowPass(range,lens,aspect,drawInterior);
    }else{
      renderer.render(scene,camera);
      renderer.autoClear=false;
      glass.material.uniforms.veil.value=1;
      renderer.render(glass,camera);
      renderer.autoClear=true;
    }
    const cross=Math.exp(-Math.pow(u.beam.value/210,2));
    landmark.alpha=(.58+.35*cross)*ease(.145,.23,progress)*(1-ease(.35,.411,progress));
    pane.alpha=.66*ease(.47,.547,progress)*(1-ease(.565,.635,progress));
    if(landmark.alpha>=.015)followTower(t);
    else if(pane.alpha>=.015)track(camera,opening,t);

  };
}
