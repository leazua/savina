// SAVINA • flight from the outer disk to the Saigon river.
// Cook the distant gas and galaxies once on the GPU. Foreground stars,
// gravitational lens, accretion disk, solar system and camera move in real time.
import * as T from './vendor/three.module.min.js';
import { createCockpit } from './cockpit.js';
import { createAsteroids } from './asteroids.js';
import { buildEarth } from './earth.js';
import { atlas, accretion } from './arc.js';
import { createWake } from './wake.js';
import { innerStars, horizon } from './limb.js';

const common=`
varying vec2 v;
uniform float screen, phone, clockTime, scroll, height;
uniform sampler2D grain;
uniform vec2 eye;
float sat(float f){return clamp(f,0.,1.);}
float sq(float x){return x*x;}
float glow(float d){return exp(-d*d);}
float hash(vec2 p){
  vec3 q=fract(p.xyx*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec2 hash2(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.xx+q.yz)*q.zy);
}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float n(vec2 x){return textureLod(grain,(x+.5)/256.,0.).r;}
float gas(vec2 x){
  float t=0.;
  float w=.52;
  for(int i=0;i<6;i++){
    t+=w*n(x);
    x=mat2(1.7,1.23,-1.23,1.7)*x+7.;
    w*=.5;
  }
  return t;
}
`;
const vertexShader=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;

// Spiral arms have two scales of molecular clouds, blue stars and dust lanes.
const galaxies=`
vec3 spiral(vec2 p,float incl,float mode){
  p.y*=incl;
  float dist=length(p);
  if(dist>1.6)return vec3(0.);
  float warp=gas(p*2.4)*.65;
  float a=atan(p.y,p.x)+log(dist+.07)*1.88+warp;
  float density=.5+.5*sin(2.*a);
  vec2 arm=turn(1.5*log(.17+dist))*p;
  float curl=gas(arm*5.2), gas2=gas(arm*11.+10.);
  float bar=exp(-dist*dist*2.);
  float burst=(.24+1.4*density)*smoothstep(.26,.82,curl+.25*gas2-.11);
  float lane=.36+.76*smoothstep(.08,.8,density+.35*gas2);
  vec3 edge=mix(vec3(.22,.38,.78),vec3(.38,.49,.96),mode);
  vec3 middle=mix(vec3(.96,.49,.78),vec3(.28,.57,.83),mode);
  vec3 neb=mix(edge,middle,smoothstep(.48,.84,gas2))*burst*1.9;
  float flecks=hash(floor(p*56.));
  neb+=(.13+.8*pow(flecks,7.))*vec3(.67,.78,1.)*density;
  neb+=vec3(1.,.792,.73)*.87*glow(dist*3.)*lane;
  neb+=vec3(1.,.94,.86)*glow(dist*9.);
  return neb*lane*bar;
}`;
const backdrop=common+galaxies+`
void main(){
  vec2 f=(v-.5)*1.6;
  vec2 p=f*vec2(screen,1.);
  vec2 w=turn(-.58)*(p-vec2(-.33,-.02));
  vec2 dust=vec2(gas(w*2.85+2.),gas(w*2.-4.));
  vec2 warp=w+.25*(dust-.5);
  float clouds=gas(warp*6.+3.14);
  float haze=gas(3.35*w+.86*dust);
  float smoke=gas(warp*vec2(3.2,15.)+.36*clouds);
  float filaments=pow(1.-abs(2.*smoke-1.),3.);
  float ridge=exp(-5.*sq(warp.y-.23*sin(5.*warp.x+1.2)-.28));
  float band=glow((w.y-.30)/.61);
  float wide=.5*clouds+.5*smoke;
  float dark=smoothstep(.16,.68,haze*.49+clouds*.51);
  float structure=(.28+haze)*(.2+.8*dark)*(.45+wide);
  float bloom=pow(smoothstep(.19,.86,wide),2.5)*(.4+.6*filaments);
  vec3 polar=mix(vec3(.253,.093,.211),vec3(.123,.171,.365),smoothstep(-.16,.36,w.x+.43*clouds));
  vec3 cold=mix(vec3(.072,.12,.251),vec3(.047,.255,.363),clouds);
  float high=smoothstep(-.31,.03,p.y+.46*(smoke-.52));
  vec3 hue=mix(cold,polar,high);
  vec3 c=vec3(.008,.009,.014)+hue*structure*(.047+.242*band+.105*ridge);
  c+=hue*bloom*(.19+.34*ridge)+.010*vec3(.37,.65,1.)*smoke;
  vec2 mist=turn(-.59)*(p-vec2(-.35*screen,-.262));
  float streak=gas(mist*vec2(3.,17.)+1.18*dust);
  c+=vec3(.057,.231,.29)*glow(length(mist*vec2(1.84,4.)))*smoothstep(.29,.73,streak)*.62;
  c+=vec3(.094,.093,.21)*pow(1.-smoothstep(.1,1.4,length(p-vec2(.93,-.43))),2.)*haze;
  c+=.74*(1.-phone)*spiral(turn(.39)*(p-vec2(-.271*screen,.247))/.086,1.31,0.);
  vec2 core=(p-vec2(mix(.298*screen,-.01,phone),-.35+phone*.111))/.087;
  float dustLane=gas(core*vec2(1.47,3.9)+clouds);
  float clouds2=gas(core*2.+vec2(.12,.35*dustLane));
  vec3 blueCloud=vec3(.29,.42,.86)*pow(dustLane*clouds2*3.,2.)*glow(length(core)*1.08);
  c+=blueCloud+vec3(.34,.45,.61)*glow(length(core)*1.82)*smoothstep(.42,.68,clouds2);
  c+=vec3(.71,.81,1.)*glow(length(core-vec2(-.31,.31))*18.);
  c+=.34*spiral(turn(-.45)*(p-vec2(.08,-.28))/.023,2.83,0.);
  c+=.25*spiral(turn(.48)*(p-vec2(-.18,.406))/.021,1.6,1.);
  c+=.32*vec3(.66,.87,1.)*glow(length(p-vec2(.175*screen,-.392))/.017);
  // Let the central lettering sit over an almost-black dust lane.
  c*=1.-.47*glow(length(p*vec2(2.4,4.)));
  gl_FragColor=vec4(c,1.);
}`;

// Stars sample different depths, a bent ray passes around the shadow and
// encounters the far side of the luminous disk both above and below it.
const starField=`
vec3 starlight(vec2 p,float cells,float gain){
  vec2 id=floor(p*cells);
  vec2 seed=hash2(id);
  vec2 pos=fract(p*cells)-.1-.8*seed;
  float lum=hash(id+31.74);
  float energy=pow(lum,7.);
  float scale=(.32+.93*energy)*gain*max(1.,height/1000.);
  float d=length(pos)*height/cells/max(.5,scale);
  float brightness=(.28*lum+.72*energy)*(.83+.17*sin(clockTime*(.24+seed.x)+seed.y*31.4));
  vec3 color=mix(vec3(1.,.847,.692),vec3(.64,.8,1.),seed.x);
  return color*(glow(d*1.3)+.24*energy*glow(d*.35))*brightness*gain;
}`;
const cosmos=common+starField+innerStars+galaxies+`
uniform sampler2D stars;
uniform vec2 origin;
uniform float radius, zoom, solar;
vec3 sky(vec2 p,float z){
  vec2 d=p/z;
  vec3 c=texture2D(stars,.5+(d+eye*.017)/vec2(screen,1.)/1.6).rgb;
  vec2 drift=vec2(.00065,-.00047)*clockTime;
  c+=starlight(d+eye*.016+drift*.3,191.,.53);
  c+=starlight(d*1.053+eye*.019-drift*.24,93.,.77);
  c+=starlight(d*1.083+eye*.029+drift*.67,49.,1.12);
  c+=starlight(d*1.1+eye*.031-drift,19.,1.74);
  return c;
}
${accretion}
void main(){
  vec2 p=(v-.5)*vec2(screen,1.);
  vec3 c;
  if(solar<.5){
    c=singularity(p);
    float f=scroll/.09;
    if(f>17.)c+=interlude(p,f)*smoothstep(17.,23.,f);
  }
  else{
    c=sky(turn(.38-zoom*.38)*(p+vec2(-.045*(scroll-4.),.06)),zoom);
    float haze=gas(p*2.8+vec2(1.3,.5)+zoom*.4);
    c=c*vec3(.94,.98,1.09)+vec3(.081,.069,.158)*haze*haze;
    c*=.58-.25*glow(length(p*vec2(1.65,2.78)));
  }
  c*=1.-.52*smoothstep(.39,.77,length(v-.5))*(solar>.5?1.:1.-smoothstep(19.,24.,scroll/.09));
  float noise=hash(gl_FragCoord.xy);
  c+=vec3(.023*(noise-.45));
  gl_FragColor=vec4(c,1.);
}`;
const moon=common+starField+innerStars+horizon;
// Screen-facing solar corona and a rotating photosphere.
const sunlight=common+`
uniform vec2 sun;
uniform float size, strength;
void main(){
  vec2 delta=(v-.5)*vec2(screen,1.)-sun;
  vec2 q=delta/size;
  float r=length(q);
  vec2 dir=q/max(.0001,r);
  float r2=length(delta);
  float t=clockTime*.17;
  float gran=n(dir*29.+t);
  vec3 c=vec3(.946,.701,.391)*(.39*exp(-.43*r)+.53*exp(-1.55*r));
  c+=vec3(.492,.256,.124)*(.104*glow(r*.29)+.032*glow(r*.14));
  c+=vec3(.98,.817,.526)*exp(-r*1.8)*gran;
  if(r<1.52){
    vec2 p=q*vec2(1.36,1.)*(1.+.28*r*r);
    float cloud=gas(11.*p+vec2(t,2.17));
    float flow=gas(41.*p+vec2(t,.61*cloud));
    float flare=gas(dir*8.+t*.21+vec2(r*3.,.12));
    float e=r-1.-.12*(flare-.42)-.036*gran;
    float flux=pow(sat(.73*cloud+.54*flow),2.);
    vec3 color=vec3(1.,.699,.331)*(.74+flux)*mix(1.44,.67,smoothstep(.13,.29,size));
    color+=vec3(.619,.293,.12)*flux;
    color+=vec3(.804,.832,.92)*glow(size*8.);
    c=mix(c,color,1.-smoothstep(-.01,.006,e));
    c+=vec3(1.,.47,.13)*glow((e-.01)*21.)*flare;
    c+=vec3(1.,.255,.071)*glow((e-.03)*6.)*pow(flare,3.);
  }
  gl_FragColor=vec4(c*strength,(1.-smoothstep(.923,1.05,r))*strength);
}`;
const handoff=common+`
uniform sampler2D lastShot;
uniform float mixValue;
void main(){
  vec2 p=(v-.5)*vec2(screen,1.);
  float r=length(p);
  float w=mixValue;
  vec2 uv=v-.5;
  vec3 c=texture2D(lastShot,uv/(1.+w*.14)+.5).rgb;
  float edge=r/max(.6,length(vec2(screen,1.)*.5))-w*1.7;
  c+=vec3(.05,.16,.27)*glow((edge+.36)*5.)*sin(w*3.141593);
  gl_FragColor=vec4(c,smoothstep(-.7,.0,edge));
}`;
function screenPass(fragmentShader,uniforms,mode=T.NormalBlending){
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    vertexShader,fragmentShader,uniforms,transparent:true,depthTest:false,depthWrite:false,blending:mode
  }));
  plane.frustumCulled=false;
  return plane;
}

function solarSystem(grain,rand){
  const sky=new T.Scene(), view=new T.PerspectiveCamera(40,1,.01,240);
  const earth=buildEarth();
  sky.add(earth.object);
  const orbit=new T.Group();
  sky.add(orbit);
  const ash=new Float32Array(42000*3), dust=new Float32Array(ash.length);
  for(let i=0;i<ash.length;i+=3){
    const b=rand()*Math.PI*2,r=2.86+(rand()+rand()+rand()-1.5)*.48;
    ash[i]=r*Math.sin(b);ash[i+1]=(rand()-.5)*(.012+.19*rand()**3);ash[i+2]=Math.cos(b)*r;
    const light=.21+.78*rand()**4;
    dust[i]=light*.46; dust[i+1]=light*.77; dust[i+2]=light;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(ash,3));
  g.setAttribute('color',new T.BufferAttribute(dust,3));
  const rim=new T.Points(g,new T.PointsMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,opacity:.6,size:.0045,depthWrite:false}));
  orbit.add(rim);
  const planets=[];
  // Low-frequency bands and the changing terminator on the four near planets.
  for(let i=0;i<4;i++){
    const mat=new T.ShaderMaterial({
      uniforms:{grain:{value:grain},tone:{value:new T.Vector3(...[[.93,.624,.399],[.389,.526,.72],[.83,.75,.688],[.62,.528,.906]][i])},age:{value:0},amount:{value:1}},
      transparent:true,
      vertexShader:`varying vec3 N;varying vec2 tex;void main(){N=normalMatrix*normal;tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 N;varying vec2 tex;uniform sampler2D grain;uniform float age,amount;uniform vec3 tone;
      void main(){
        vec3 normal=normalize(N);
        float energy=max(0.,dot(normal,normalize(vec3(.85,.45,-.23))));
        float line=texture2D(grain,vec2(age*.006+tex.x*.11,tex.y*.267)).r;
        float belt=texture2D(grain,vec2(tex.x*.44+age*.008,tex.y*1.3+.012*line)).r;
        vec3 c=tone*(.44*line+.43*belt+.46)*energy+vec3(.004,.005,.011);
        c+=tone*pow(1.-abs(normal.z),3.)*(.33+energy);
        gl_FragColor=vec4(c,amount);
      }`
    });
    const m=new T.Mesh(new T.SphereGeometry(1,40,24),mat);
    sky.add(m);planets.push(m);
  }
  return {sky,view,orbit,rim,planets,earth};
}

const step=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
const mix=T.MathUtils.lerp;
const limit=x=>Math.min(1,Math.max(0,x));

// The path swings around the pole, crossing the centre line twice before
// entering the shadow. Use an increasing angular radius through the last turn.
function flyBy(u,f,t,aspect,x,y){
  const compact=aspect<=1.1;
  const bank=step(f,2.8,15.2), dive=step(f,10.5,23.5);
  const pull=step(f,0,22);
  const sx=compact?0:.242*aspect, sy=compact?.164:.022;
  const early=compact?Math.min(.126,.173*aspect):Math.min(.161,.0805*aspect);
  const slip=Math.sin(Math.PI*bank);
  const far=Math.sqrt(1+aspect*aspect);
  // The idle orbit lives in camera space, so scrolling never needs to
  // cancel a looping timeline or snap to a precomputed departure pose.
  const sway=(1-step(f,4,17))*Math.min(1,aspect);
  const driftX=-.013*Math.sin(.347*t-.92);
  const driftY=-.01*Math.sin(.441*t+.02);
  u.origin.value.set(
    sx*(1-bank)-.17*slip*Math.min(1,aspect)+.045*Math.sin(6.283*dive)+x*.019*(1-pull)+sway*driftX,
    sy*(1-bank)+.168*slip-.105*Math.sin(Math.PI*dive)-y*.016*(1-pull)+sway*driftY);
  const distance=1.+.015*Math.sin(.376*t+.46)*sway;
  u.radius.value=early*(1+.021*f+.0029*f*f)*distance+(.72*far)*Math.pow(Math.max(0,f/23.5),5.86);
}
export function createUniverse(renderer,initialAspect){
  let seed=124567;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const bits=new Uint8Array(256*256);
  for(let j=0;j<bits.length;j++)bits[j]=rand()*256|0;
  const grain=new T.DataTexture(bits,256,256,T.RedFormat);
  grain.magFilter=grain.minFilter=T.LinearFilter;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true;
  const uniform=x=>({value:x});
  const u={grain:uniform(grain),clockTime:uniform(0),scroll:uniform(0),screen:uniform(1),height:uniform(1),phone:uniform(0),
    eye:uniform(new T.Vector2()),origin:uniform(new T.Vector2()),stars:uniform(null),chart:uniform(null),radius:uniform(.08),
    zoom:uniform(1),solar:uniform(0),sun:uniform(new T.Vector2()),size:uniform(.07),strength:uniform(1),lastShot:uniform(null),mixValue:uniform(0)};
  const camera=new T.Camera(),fog=screenPass(backdrop,u),night=screenPass(cosmos,u),eclipse=screenPass(moon,u),sun=screenPass(sunlight,u,T.CustomBlending),exit=screenPass(handoff,u);
  sun.material.blendSrc=T.OneFactor;
  sun.material.blendDst=T.OneMinusSrcAlphaFactor;
  const map=screenPass(common+galaxies+atlas,u);
  let cache,chart,oldAspect=0,image,rocks,bridge,wake,paintMaps=true;
  function allocateMaps(aspect){
    oldAspect=aspect;
    cache?.dispose();
    chart?.dispose();
    cache=new T.WebGLRenderTarget(Math.min(2420,Math.ceil(1550*aspect)),Math.min(2048,Math.ceil(2050/aspect)),{depthBuffer:false});
    cache.texture.wrapS=cache.texture.wrapT=T.MirroredRepeatWrapping;
    chart=cache.clone();
    paintMaps=true;
  }
  if(initialAspect){
    // Compile each pass for the actual output colour space. Binding the
    // cache matters even though these two targets use identical dimensions.
    allocateMaps(initialAspect);
    const destination=renderer.getRenderTarget();
    renderer.setRenderTarget(cache);
    try{
      renderer.compile(fog,camera);
      renderer.compile(map,camera);
    }finally{renderer.setRenderTarget(destination)}
    for(const pass of [night,eclipse,sun,exit])renderer.compile(pass,camera);
  }
  const {sky,view,orbit,rim,planets,earth}=solarSystem(grain,rand);
  if(initialAspect)renderer.compile(sky,view);
  function drawSystem(v,t,aspect,x,y,mobile){
    const approach=step(v,3.86,4.93);
    const glide=step(v,4.71,5.86);
    const target=step(v,5.48,6.42);
    const dive=limit((v-5.72)/1.55);
    const pass=step(v,5.58,6.14);
    const radius=(.023+approach*.062+glide*.28)*(1.-mobile*.32);
    const clearing=1-step(v,3.02,3.6);
    const sX=(mix(.091,.445,approach)-.467*step(v,5.19,5.72)+.129*clearing)*aspect;
    const sY=.043+.48*approach-1.33*glide+.107*clearing;
    const sunX=sX-.12*pass*aspect+.016*x;
    const sunY=sY-.32*pass+.02*y;
    u.sun.value.set(sunX,sunY);u.size.value=radius;
    u.strength.value=(1.-pass)*(1.-.20*approach)*(1.-.67*Math.exp(-(((glide-.434)/.166)**2)));
    if(u.strength.value>0)renderer.render(sun,camera);

    // Inverse projection keeps the same geographic target while the view descends.
    const z0=mix(89,23.1,approach)-10.5*glide;
    const altitude= (z0-1)*Math.exp(-5.59*dive);
    const z=1+altitude;
    const cX=(mix(.01,.126,approach)+.183*glide)*aspect*(1.-target)+(1.-target)*x*.016;
    const cY=(.015+.31*approach-.012*glide)*(1.-target)+(1.-target)*y*.012;
    view.position.set(0,0,z);
    view.setViewOffset(aspect,1,-cX,cY,aspect,1);
    view.updateProjectionMatrix();
    const fov=2*Math.tan(view.fov*Math.PI/360);
    earth.object.rotation.set(-.15*(1.-target),(-.84+.09*Math.sin(t*.057))*(1.-step(v,5.58,6.61)),.211*(1.-target));
    earth.update(t);
    const dustZoom=step(v,4.05,5.73);
    const depth=mix(13,6.7,dustZoom);
    orbit.position.set((sunX-cX)*fov*depth,(sunY-cY)*fov*depth,z-depth);
    orbit.rotation.set(.19-.09*dustZoom,.32+t*.017+v*.1,.14-.42*dustZoom,'ZXY');
    rim.renderOrder=-1;
    rim.material.opacity=(1.-step(v,4.99,5.33))*(.265-.174*approach)*(1.-.68*clearing);
    orbit.visible=rim.material.opacity>.001;
    const layout=[[-.32,.292,.054],[.47,.06,.078],[-.08,.39,.013],[-.42,-.226,.044]];
    planets.forEach((mesh,i)=>{
      const [lx,ly,r]=layout[i];
      const k=.21+.79*approach+glide*1.31;
      const d=6+i;
      const xx=((lx*aspect*k+.063*Math.cos(v*.41+i))+.012*Math.sin(t*.025+i));
      const yy=(ly*k+.022*Math.sin(t*.033+v*.17*i));
      mesh.position.set((xx-cX)*fov*d,(yy-cY)*fov*d,z-d);
      mesh.scale.setScalar(k*r*fov*d*(1.-mobile*.29));
      mesh.rotation.z=i*1.44+v*.08;
      mesh.material.uniforms.age.value=t;
      mesh.material.uniforms.amount.value=1.-step(v,5.12,5.96);
      mesh.visible=v<5.96;
    });
    renderer.clearDepth();
    renderer.render(sky,view);
  }
  function render(v,t,aspect,x,y,city){
    const mobile=1.-step(aspect,.74,1.22), canvas=renderer.domElement;
    const w=canvas.width,h=canvas.height;
    u.screen.value=aspect;u.height.value=h;u.phone.value=mobile;
    u.clockTime.value=t;u.scroll.value=v;u.eye.value.set(x,-y);
    if(!cache||Math.abs(oldAspect-aspect)>.005)allocateMaps(aspect);
    if(paintMaps){
      renderer.setRenderTarget(cache);renderer.render(fog,camera);
      renderer.setRenderTarget(chart);renderer.render(map,camera);
      renderer.setRenderTarget(null);
      u.chart.value=chart.texture;
      u.stars.value=cache.texture;
      paintMaps=false;
    }
    const shot=v/.09;
    const solar=shot>=28.4;
    if(shot<24)flyBy(u,shot,t,aspect,x,y);
    u.solar.value=+solar;
    u.zoom.value=solar?1+.36*step(v,3.1,6.6):1;
    renderer.autoClear=true;
    if(shot<24||solar)renderer.render(night,camera);
    else renderer.clear();
    renderer.autoClear=false;
    if(solar){
      drawSystem(v,t,aspect,x,y,mobile);
      if(v<4.57){
        rocks??=createAsteroids(renderer);
        rocks(limit((v-3.12)/1.45),t,aspect,x,y,1);
      }
    }else if(shot>=24)u.sun.value.set(.22*aspect+.016*x,.15+.02*y);
    if(shot>=24&&shot<39.6)renderer.render(eclipse,camera);
    if(shot>14.4&&shot<35.6){
      wake??=createWake(renderer);
      wake(shot,t,aspect,x,y);
    }
    if(shot>34&&v<4.65){
      bridge??=createCockpit(renderer);
      bridge(step(shot,34,40)*(1.-step(v,4.06,4.65)),t,aspect,x,y,step(v,3.12,4.47));
    }
    renderer.autoClear=true;
    if(v>=6.9){
      if(!image||image.image.width!==w||image.image.height!==h){
        image?.dispose();image=new T.FramebufferTexture(w,h);
      }
      renderer.copyFramebufferToTexture(new T.Vector2(),image);
      u.lastShot.value=image;u.mixValue.value=limit((v-6.9)/.375);
      city();
      renderer.autoClear=false;renderer.render(exit,camera);renderer.autoClear=true;
    }
  }
  // A failed map must also release the startup screen.
  earth.ready.then(()=>{render.texturesSettled=true});
  return render;
}

