import * as T from './vendor/three.module.min.js';

// Framing of the workstation at the end of the lateral move.
export function approachLens(phone){
  const depth=phone?3.21:2.48;
  return {
    eye:new T.Vector3(0,-.16,0),
    gaze:new T.Vector3(depth*(phone?.285:.36),-.81,-depth)
  };
}

// The exterior and meeting room use the same ray through the facade.
// A longer portrait sight line fits the group without moving the eye
// sideways into the sliding door. Cache the two vectors between resizes.
export function meetingLens(){
  const eye=new T.Vector3(0,-.16,0),gaze=new T.Vector3();
  const lens={eye,gaze};
  return aspect=>{
    const phone=aspect<.9;
    const depth=T.MathUtils.clamp((phone?3.12:4.14)/aspect,2.77,7.69);
    gaze.set(.92,eye.y-depth*(phone?.2025:.262),-depth);
    return lens;
  };
}

// One batched mesh for the envelope of the studio. Lighting is evaluated in
// metres so the light pools and their contact shadows stay put on the dolly.
export function enclose(scene,u){
  const pos=[],normal=[],albedo=[],mat=[];
  const unit=new T.BoxGeometry().toNonIndexed(),v=unit.attributes.position,n=unit.attributes.normal;
  const cube=(x,y,z,w,h,d,color,kind=0)=>{
    for(let i=0;i<v.count;i++){
      pos.push(x+w*v.getX(i),y+h*v.getY(i),z+d*v.getZ(i));
      normal.push(n.getX(i),n.getY(i),n.getZ(i));
      albedo.push(((color>>16)&255)/255,((color>>8)&255)/255,(color&255)/255);
      mat.push(kind);
    }
  };
  let seed=6913;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // The floor and ceiling terminate at the surrounding edge of the glazing.
  cube(0,-.072,0,12.6,.11,9.1,0x343340,1);
  cube(0,3.34,-.42,12.6,.16,9.15,0x212535,2);
  cube(0,1.62,-4.42,12.42,3.48,.25,0x504b52);
  for(const k of [-1,1]){
    cube(5.85*k,1.6,0,.2,3.5,9.4,0x32323a);
    cube(5.6*k,1.56,-.65,.27,3.21,.5,0x242633);
    cube(5.57*k,1.56,2.45,.33,3.2,.56,0x191e2c);
    for(let j=0;j<9;j++)cube(5.73*k,1.42,-4.1+j*.91,.07,2.84,.045,0x0c1524);
  }
  // Rear timber fins, split by a dark glass partition and a deep bookcase.
  for(let i=0;i<147;i++){
    const x=-5.76+.079*i;
    if((x>-4.7&&x<-.72)||(x>1.9&&x<4.85))continue;
    cube(x,1.47,-4.214,.046,2.92,.078+r()*.032,r()>.3?0x785646:0x513e36,3);
  }
  for(const x of [-2.715,3.395]){
    const w=x>0?2.98:3.95;
    cube(x,1.47,-4.236,w,2.94,.082,0x26324a,4);
    for(const sign of [-1,1])cube(x+sign*w*.493,1.52,-4.13,.081,3.04,.15,0x131928);
    for(let j=1;j<4;j++)cube(x+w*(j/4-.5),1.47,-4.153,.038,2.95,.068,0x101728);
    cube(x,2.44,-4.136,w,.038,.065,0x141a26);
  }
  cube(0,.064,-4.077,11.6,.132,.095,0x181922);
  cube(0,3.13,-4.2,11.75,.34,.64,0x2c2d3a);
  cube(0,2.94,-4.046,11.75,.016,.13,0xffba74,5);
  for(const [x,h,z] of [[-3.34,4,-3.61],[1.07,2,-3.33]]){
    const H=.055+h*.373;
    cube(x,H*.5,z-.18,2.13,H,.09,0x211f2b);
    for(const s of [-1,1])cube(x+s*1.05,H*.5,z-.03,.043,H,.4,0x382f31);
    for(let j=0;j<=h;j++){
      const y=.051+j*.373;
      cube(x,y,z-.046,2.145,.032,.413,0x544138);
      if(j===h)break;
      for(let dx=-.99;dx<.96;){
        const w=.03+.064*r(),height=.159+.161*r();
        if(r()>.24)cube(x+dx,y+.014+height*.5,z-.064,w,height,.19+.107*r(),[0x605252,0x494859,0x1d2234,0x75503e,0x99785e][Math.floor(r()*5)]);
        dx+=w+.009;
      }
    }
  }
  // Stepped ceiling pockets and independent linear pendant fixtures.
  for(let k=-6;k<=6;k++){
    cube(k*1.03,3.254,-.26,.018,.022,8.32,0x0c101a);
    if(k%2===0)cube(k*1.03,3.195,-.26,.06,.11,8.28,0x151829);
  }
  for(const z of [-3.12,-.28,2.43]){
    cube(0,3.229,z,11.8,.069,.142,0x101628);
    for(const x of [-4.4,-1.4,1.5,4.4]){
      cube(x,3.18,z,.16,.038,.125,0x383031);
      cube(x,3.158,z,.09,.008,.078,0xffe2bb,5);
    }
  }
  for(const [x,z,w,y] of [[-3.37,-1.1,2.45,2.55],[.35,.91,1.91,2.51],[3.37,-1.1,1.94,2.55],[0,-2.61,2.7,2.68]]){
    for(const s of [-1,1])cube(x+s*w*.381,(3.25+y)*.5,z,.008,3.25-y,.008,0x13192b);
    cube(x,y,z,w,.083,.125,0x1d2333);
    cube(x,y-.039,z,w-.031,.017,.127,0xffdfae,5);
    cube(x,y-.046,z,w-.061,.013,.104,0xfff5dc,5);
  }
  unit.dispose();
  const geo=new T.BufferGeometry();
  for(const [name,arr,size] of [['position',pos,3],['normal',normal,3],['albedo',albedo,3],['mat',mat,1]])
    geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
  const shell=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:u,
    vertexShader:`
      attribute vec3 albedo;
      attribute float mat;
      varying vec3 rgb,p,N; varying float m;
      void main(){
        rgb=albedo;p=position;N=normal;m=mat;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 rgb,p,N; varying float m;
      uniform float arrival,scan,isPhone,meetingBay;
      float rnd(vec2 a){vec3 r=fract(a.xyx*vec3(.1031,.11369,.13787));r+=dot(r,r.yzx+19.19);return fract((r.x+r.y)*r.z);}
      float gauss(vec2 a){return exp(-dot(a,a));}
      void main(){
        // The meeting suite occupies the bay to the left of the office.
        if(meetingBay>.5 && p.x< -4.55)discard;
        if(arrival<.994 && p.z> -2.92 && p.y>2.28)discard;
        vec2 st=p.xz-vec2(mix(.15,.78,isPhone),mix(1.1,.48,isPhone));
        float strip=exp(-abs(p.y-2.91)*3.6)*smoothstep(3.1,4.1,-p.z);
        float lamp=gauss(vec2(.56*st.x,.77*st.y));
        float key=gauss(vec2(.26*p.x,.53*(p.y-1.67)));
        vec3 ambient=vec3(.24,.32,.46) * (.78+.12*N.x+.15*N.z);
        vec3 lit=vec3(1.,.69,.45);
        vec3 color=rgb*(ambient+lit*(strip*1.21+.35*key+.17*lamp));
        if(m<.5 || (m>2.5 && m<3.5)){
          float light=gauss(vec2((mod(p.x+1.43,2.86)-1.43)/max(1.52-.38*p.y,.24),.71*(p.y-2.28)));
          color+=rgb*lit*(.10+.59*light)*(.22+.78*max(N.z,0.));
          color*=.57+.43*smoothstep(0.,.36,p.y);
          if(m>2.5)color*=.72+.3*N.z;
        }else if(m<1.5){
          vec2 seam=abs(fract(p.xz*1.25)-.5);
          float grain=.9+.2*rnd(floor(p.xz*409.));
          color*=grain*(1.-.29*smoothstep(.49,.5,max(seam.x,seam.y)));
          float seat=gauss((st+vec2(.38,-.25))*vec2(2.21,2.1));
          float desk=gauss((st-vec2(.2,-.1))*vec2(1.16,1.07));
          color+=vec3(.087,.219,.282)*lamp;
          color+=lit*.11*gauss((p.xz-vec2(-3.27,-1.62))*vec2(.65,.76));
          color+=lit*.055*gauss((p.xz-vec2(3.18,-.98))*vec2(.7,.77));
          color+=lit*.09*gauss((p.xz-vec2(.99,1.19))*vec2(1.19,.79));
          color*=1.-.68*gauss((p.xz-vec2(-3.075,-1.68))*vec2(2.48));
          color*=.54+.46*smoothstep(-4.2,-3.2,p.z);
          color*=1.-.61*seat-.36*desk;
          color+=lit*.074*gauss(vec2(p.x*.91,(p.z+3.5)*1.8));
        }else if(m<2.5){
          vec2 v=vec2(mod(p.x+1.47,2.94)-1.47,mod(p.z+1.68,2.8)-1.4);
          color+=lit*.20*gauss(v*vec2(1.9,3.5));
          color+=.11*lit*exp(-abs(p.z+3.8)*2.35);
        }else if(m>4.5){
          color=rgb*.93;
        }else{
          // Recessed glazing on the far side of the room.
          vec3 ray=normalize(p-cameraPosition);
          float band=mod(p.x+.15*ray.x,1.);
          vec2 uv=(p.xy+ray.xy*1.25)*vec2(11.,18.);
          float glow=gauss((fract(uv)-.5)*vec2(4.5,5.8))*pow(rnd(floor(uv)*27.56),11.)*(1.-smoothstep(.63,1.9,p.y));
          color=vec3(.023,.037,.074)+vec3(.065,.101,.159)*gauss(vec2(.38*p.x,.85*(p.y-1.47)));
          color+=vec3(.36,.53,.71)*glow;
          color+=vec3(.062,.086,.118)*smoothstep(.63,1.,band)*key;
          color+=.27*lit*exp(-64.*abs(p.y-2.48-.34*ray.y))*step(.35,band);
          color+=rgb*strip*.41;
        }
        if(m<4.5){
          float dis=length(vec3(p.x-.42,(p.y-1.14)*1.56,p.z-.64));
          color*=.55+.54*exp(-.15*dis);
          color+=vec3(.007,.025,.066)*exp(-.21*dis);
          color+=vec3(.035,.024,.014)*exp(-abs(p.y-2.9)*3.35);
        }
        if(m<4.5){
          float upper=1.-smoothstep(.46,1.37,abs(p.y-1.88));
          color+=lit*.082*upper*gauss(vec2(.97*(p.x+.18),p.z+4.13));
          color+=lit*.069*gauss(vec2(p.x+3.3,2.3*(p.y-1.76)))*smoothstep(2.9,3.6,-p.z);
        }
        color+=.014*(rnd(gl_FragCoord.xy)-.5);
        gl_FragColor=vec4(color*arrival,1.);
      }`
  }));
  scene.add(shell);
  return shell;
}

