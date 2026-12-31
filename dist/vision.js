import * as THREE from './vendor/three.module.min.js';
import { createPedestrian } from './humans.js';

// A small, animated street, measured in metres. The same geometry feeds
// the shaded objects and their corresponding scan returns.
export function createVision(renderer) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48,1,.12,85);
  const {sin,cos,PI,hypot} = Math;
  const TAU=2*PI;
  const smooth=(a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };
  let seed=734;
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const uniforms = {
    hero:{value:0}, t:{value:0}, scan:{value:0}, px:{value:1},
    viewport:{value:new THREE.Vector2(1,1)},
    cars:{value:Array.from({length:6},()=>new THREE.Vector2())},
    walkers:{value:Array.from({length:4},()=>new THREE.Vector2())},
    signals:{value:new THREE.Vector3()},
  };
  const common=`
    uniform float t,scan,px,hero;
    uniform vec2 viewport;
    uniform vec3 signals;
    #ifdef PASS
      // The travelling beam brings out a second, violet set of returns.
      float beam(){
        vec2 uv=gl_FragCoord.xy/viewport;
        return scan*1.16-.08-uv.x*.82-uv.y*.18;
      }
      #define heat smoothstep(-.04,.04,beam())
      #define fringe (1.-smoothstep(.0,.027,abs(beam())))
      // The front travels left to right. A soft sensor afterglow remains
      // on the measured surfaces as the per-object brackets close.
      float sensor(){
        vec2 uv=gl_FragCoord.xy/viewport;
        return fract(.206*t+.384)*1.40-.20-uv.x-(uv.y-.5)*.083;
      }
      float exposure(){
        float x=sensor();
        return smoothstep(-.098,.015,x)*(1.-smoothstep(.084,.43,x));
      }
      float beamEdge(){
        return 1.-smoothstep(0.,.024,abs(sensor()));
      }
    #else
      #define heat scan
    #endif
    float hash(vec2 p) {
      vec3 a=fract(vec3(p.xyx)*.1031);
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    mat2 spin(float a) {
      return mat2(cos(a),sin(a),-sin(a),cos(a));
    }
    float sweep(vec3 p) {
      float s=fract((length(p.xz-vec2(1.5,1.))-t*1.57)*.077);
      return smoothstep(.0,.044,s)*(1.-smoothstep(.044,.19,s));
    }
    vec3 tint(float category,float l){
      vec3 haze=mix(vec3(.43,.42,.69),vec3(.55,.42,.76),heat);
      vec3 steel=mix(vec3(.85,.878,1.),vec3(.865,.79,1.),heat);
      vec3 light=mix(haze,steel,step(.5,category));
      if(category>2.5)light=mix(steel,vec3(1.),.48);
      if(category>3.5)light=vec3(1.);
      if(category>4.5)light=vec3(.66,.56,.81);
      if(category>5.5) {
        if(category<6.5) return vec3(1.,.19,.17)*l*(.026+signals.r);
        if(category<7.5) return vec3(1.,.62,.15)*l*(.026+signals.g);
        return vec3(.13,1.,.56)*l*(.026+signals.b);
      }
      return light*l;
    }
    float vignette(vec2 uv) {
      float falloff=1.-smoothstep(.32,.75,length(uv-.5));
      float space=smoothstep(.025,.36,uv.y+.22*uv.x);
      return (.2+.8*falloff)*(.22+.78*space);
    }
    vec3 base() {
      return mix(vec3(.002,.002,.009),vec3(.012,.006,.024),heat);
    }
  `;
  const pass='#define PASS\n'+common;
  const vertex=`
    attribute vec4 params;
    varying vec3 world;
    varying vec3 data;
    void main(){
      vec3 p=position;
      if(abs(params.z)>.01){
        // Wheel angle is derived from signed world displacement, so it
        // freezes at the stop line and reverses correctly for the far lane.
        vec2 axle=vec2(params.z,.347);
        float travel=modelMatrix[3].x*modelMatrix[0].x;
        p.xy=spin(-travel/.347)*(p.xy-axle)+axle;
      }
      world=(modelMatrix*vec4(p,1.)).xyz;
      data=vec3(params.xy,params.w);
      vec4 view=viewMatrix*vec4(world,1.);
      gl_Position=projectionMatrix*view;
      gl_PointSize=clamp(px*params.w*16.7/max(2.,-view.z),1.,480.);
    }
  `;
  const surface=new THREE.ShaderMaterial({
    uniforms,side:THREE.DoubleSide,vertexShader:common+vertex,
    fragmentShader:pass+`
      varying vec3 world,data;
      void main(){
        vec3 N=normalize(cross(dFdx(world),dFdy(world)));
        vec3 V=normalize(cameraPosition-world);
        float rim=pow(1.-min(1.,abs(dot(N,V))),2.);
        float diffuse=.36+.56*max(0.,dot(N,normalize(vec3(-.6,1.,.29))));
        float strength=mix(diffuse+.63*rim,1.,step(3.6,data.y));
        float l=data.x*strength;
        float mask=vignette(gl_FragCoord.xy/viewport)*(1.-smoothstep(12.,19.,abs(world.x)));
        float lit=.82+sweep(world)*.33+fringe*.73;
        float noise=hash(gl_FragCoord.xy);
        float reflectance=data.y<1.5?.22:data.y<2.5?.153:data.y<3.5?.37:.92;
        vec3 color=tint(data.y,l*lit*reflectance)+vec3((noise-.5)*.016);
        if(data.y>1.5&&data.y<3.5)
          color+=vec3(.77,.78,1.)*(.32*rim+pow(diffuse,6.)*.051);
        if(data.y>5.5){
          gl_FragColor=vec4(base()+mask*tint(data.y,data.x),1.);
          return;
        }
        float scanLight=exposure();
        color=mix(color,color*vec3(.06,1.11,1.82),scanLight*.88);
        color+=vec3(.005,.33,.56)*(beamEdge()*.56+scanLight*.21)*l;
        gl_FragColor=vec4(base()+mask*color,1.);
      }
    `
  });
  const dotMaterial=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:common+vertex,fragmentShader:pass+`
      varying vec3 world,data;
      void main(){
        vec2 uv=gl_FragCoord.xy/viewport;
        float falloff=1.-smoothstep(.22,.52,length(gl_PointCoord-.5));
        float wave=sweep(world);
        float power=data.x*(.76+wave*.67+fringe*1.33);
        float mask=vignette(uv)*(1.-smoothstep(8.,20.,length(world.xz)));
        if(world.y<.17) {
          float edge=max((abs(world.x)-9.45)*.34,(world.z-6.28)*.56);
          mask*=1.-smoothstep(.0,1.,edge);
        }
        vec3 color=tint(data.y,power);
        if(data.z<5.&&data.y<.5) {
          float cloud=sin(world.x*.71+world.z*1.8+sin(world.y*2.65))
                     +.59*sin(world.z*4.61+world.y*1.49+world.x*.74+.27*t)
                     +.31*sin(world.x*6.7-world.z*3.84);
          float glint=smoothstep(.16,1.52,cloud+wave*.35);
          color=mix(color*.71,vec3(.96,.94,1.)*power*1.74,glint);
        } else if(data.z>5.) {
          vec2 uv=gl_PointCoord-.5;
          if(data.z>160.)uv.y*=1.91;
          falloff=exp(-dot(uv,uv)*16.);
          color*=.82;
        } else {
          color=mix(color,vec3(power),.54);
        }
        if(data.y>5.5){
          gl_FragColor=vec4(color,falloff*mask);
          return;
        }
        float cyan=exposure();
        color=mix(color,vec3(.028,1.08,1.61)*power,cyan*.93);
        color+=vec3(.09,.81,1.13)*beamEdge()*power;
        gl_FragColor=vec4(color,falloff*mask);
      }
    `
  });

  // Assemble each reusable subject into one surface batch and one point set.
  let vertices=[],attrs=[],hits=[],intensity=[],axleX=0;
  function dot(x,y,z,l,c=0,r=2) {
    hits.push(x,y,z);intensity.push(l,c,axleX,r);
  }
  function tri(a,b,c,l,kind=0) {
    vertices.push(...a,...b,...c);
    for(let i=0;i<3;i++)attrs.push(l,kind,axleX,1);
  }
  function quad(a,b,c,d,l,kind=0){
    tri(a,b,c,l,kind);tri(c,d,a,l,kind);
  }
  function trace(a,b,l,c=0,step=.049,size=1.95){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const n=Math.ceil(hypot(dx,dy,dz)/step);
    for(let j=0;j<n;j++)dot(a[0]+dx*j/n,a[1]+dy*j/n,a[2]+dz*j/n,l*(.54+.67*random()),c,size);
  }
  function box(x,y,z,w,h,d,l,c=0){
    const a=x-w/2,b=x+w/2,k=z-d/2,f=z+d/2,T=y+h;
    const lo=[[a,y,k],[b,y,k],[b,y,f],[a,y,f]],hi=lo.map(p=>[p[0],T,p[2]]);
    quad(...hi,l,c);quad(...lo,l*.6,c);
    for(let j=0;j<4;j++){
      let next=(j+1)%4;
      quad(lo[j],lo[next],hi[next],hi[j],l,c);
    }
  }
  function oval(x,y,z,w,h,d,l,c=3,n=12){
    function ring(a,b){return [x+w*cos(a)*cos(b),y+h*sin(b),z+d*sin(a)*cos(b)]}
    const rows=Math.ceil(n*.56);
    for(let j=0;j<n;j++){
      let a=j*TAU/n,b=a+TAU/n;
      for(let k=0;k<rows;k++){
        const lo=PI*(k/rows-.5), hi=lo+PI/rows;
        quad(ring(a,lo),ring(b,lo),ring(b,hi),ring(a,hi),l,c);
      }
    }
  }
  function bundle(){
    const group=new THREE.Group();
    for(let [v,p,isPoint] of [[vertices,attrs,false],[hits,intensity,true]]){
      if(!v.length)continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
      g.setAttribute('params',new THREE.Float32BufferAttribute(p,4));
      const obj=isPoint?new THREE.Points(g,dotMaterial):new THREE.Mesh(g,surface);
      obj.frustumCulled=false;
      group.add(obj);
    }
    vertices=[];attrs=[];hits=[];intensity=[];axleX=0;
    return group;
  }

  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(110,110),new THREE.ShaderMaterial({
    uniforms,side:THREE.DoubleSide,
    vertexShader:common+`
      varying vec2 street;
      void main(){
        street=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(street.x,0.,street.y,1.);
      }
    `,
    fragmentShader:pass+`
      varying vec2 street;
      uniform vec2 cars[6];
      uniform vec2 walkers[4];
      float glow(vec2 d){
        vec2 q=vec2(d.x-2.4,abs(d.y)-.64);
        return step(-.32,q.x)*exp(-q.x*.58)*exp(-abs(q.y)*2.3);
      }
      void main(){
        vec2 uv=gl_FragCoord.xy/viewport;
        vec2 q=abs(street);
        float r=length(street);
        float intensity=.042;
        float bright=0.;
        if(q.y<4.28) {
          intensity=.072;
          if(q.y>4.02)intensity=.18;
          if(abs(q.y-3.84)<.04)bright=.46;
          if(q.x<1.68 && q.y<3.9 && fract(street.y*1.36+.28)<.54)bright=.68;
          if(q.y<.042 && q.x>2.8 && fract(q.x*.34)<.62)bright=.41;
          if(abs(q.x-2.12)<.12 && q.y>.13 && street.x*street.y<0.)bright=.63;
        } else {
          vec2 tiles=fract(street*1.35);
          intensity=.13+.074*hash(floor(street*1.35));
          intensity*=step(.017,min(tiles.x,tiles.y))*.4+.6;
        }
        float grain=hash(floor(street*74.));
        float shine=.72+.57*grain;
        float a=0., shadow=100.;
        for(int i=0;i<6;i++) {
          vec2 d=street-cars[i];
          if(abs(d.x)<12.) {
            a+=glow(d*sign(cars[i].y));
            shadow=min(shadow,max(abs(d.x)*.46,abs(d.y)));
          }
        }
        float lamps=exp(-length(street-vec2(3.,-4.))*.4)+exp(-length(street-vec2(-6.,4.))*.5);
        float wave=sweep(vec3(street.x,0.,street.y));
        vec3 body=tint(.0,intensity*(.34+.19*wave)+lamps*.14);
        body+=tint(1.,bright*(.25+.059*wave))+tint(0.,a*.34);
        body+=fringe*vec3(.09,.072,.126);
        body+=tint(2.,.023*wave);
        body=mix(body,body*vec3(.04,.93,1.53),.91*exposure());
        body+=vec3(.008,.29,.475)*(.28*exposure()+beamEdge()*.55);
        body*=.26+.74*smoothstep(.87,1.27,shadow);
        if(q.x<1.9) {
          for(int i=0;i<4;i++) {
            vec2 d=(street-walkers[i])*vec2(1.45,.96);
            body*=.32+.68*smoothstep(.0,.38,dot(d,d));
          }
        }
        float fade=1.-smoothstep(5.,13.7,r);
        fade*=1.-smoothstep(5.2,7.62,street.y);
        vec3 color=base()+body*shine*fade*vignette(uv);
        gl_FragColor=vec4(color,1.);
      }
    `
  }));
  scene.add(asphalt);
  scene.background=new THREE.Color(0x010307);

  // Sidewalks, curbs, stop lines, windows and the horizontal scan grid.
  // Both the point samples and the pedestrian roots use this curb cut.
  function ground(x,z){
    const ramp=smooth(4.26,5.25,Math.abs(z));
    return Math.abs(z)<4.26 ? 0 : .124*(ramp+(1-ramp)*smooth(1.64,2.25,Math.abs(x)));
  }
  for(let side of [-1,1]){
    box(0,0,side*6.455,46,.124,2.41,.125);
    for(let i=0;i<2;i++)box((i?1:-1)*12.625,0,side*4.755,20.75,.124,.99,.125);
    for(let i=-18;i<18;i++){
      const at=(u,v)=>[u,ground(u,v),v*side];
      const a=i/8,b=(i+1)/8;
      for(let j=0;j<8;j++){
        const c=4.26+j*.99/8,d=c+.99/8;
        quad(at(a,c),at(a,d),at(b,d),at(b,c),.125);
      }
      quad([a,0,4.26*side],at(a,4.26),at(b,4.26),[b,0,4.26*side],.125);
    }
    for(let i=-26;i<27;i++){
      let x=i*.75;
      trace([x,ground(x,4.26)+.006,side*4.255],[x+.74,ground(x+.74,4.26)+.006,side*4.255],.79,1,.038);
      trace([x,ground(x,4.313)+.006,side*4.313],[x,ground(x,4.54)+.006,side*4.54],.38,1);
    }
    for(let i=-22;i<22;i++) {
      let x=i*.91;
      if(Math.abs(x)<2.2)continue;
      trace([x,.132,side*4.31],[x,.132,side*7.54],.23,1,.09);
    }
    for(let i=-5;i<=5;i++){
      let x=3.22*i;
      if(Math.abs(x)<1.8)continue;
      box(x,.12,side*4.63,.077,.71,.077,.42);
      box(x,.73,side*4.63,.086,.052,.086,.81,1);
    }
  }
  for(let i=-183;i<=183;i++)for(let j=-146;j<=115;j++){
    let x=i*.071+(random()-.5)*.028,z=j*.070+(random()-.5)*.023;
    let y=ground(x,z)+.005+random()*.016;
    let mark=Math.abs(x)<1.68&&Math.abs(z)<3.90&&((z*1.36+.28+10)%1)<.54;
    if(random()<.12)continue;
    dot(x,y,z,(mark?.38:.093)+random()**2*(mark?.62:.52),mark?1:0,1.53+random()*1.21);
  }
  for(let block=-5;block<=5;block++){
    const x=block*4.64+1.3, z=-8.6-random()*2.2,h=5+random()*13;
    box(x,.0,z-2.,4.57,h,4.,.042);
    for(let row=0;row<h-1.2;row+=1.34){
      trace([x-2.25,row+.26,z+.04],[x+2.25,row+.26,z+.04],.16,.0,.08,1.45);
      for(let col=0;col<5;col++){
        let x0=x+col*.87-1.98;
        let brightness=random()**3*.37+.026;
        box(x0+.32,row+.41,z+.019,.64,.78,.03,brightness,1);
        for(let i=0;i<46;i++)dot(x0+.64*random(),row+.42+random()*.78,z+.046,brightness*1.4,.0,1.35);
      }
    }
    for(let n=0;n<3500;n++){
      let a=random(),b=random();
      dot(x+(a-.5)*4.56,b*h,z+.06,.07+random()*.36,0,1.82);
    }
  }
  for(let i=0;i<3100;i++){
    const x=(random()-.5)*27,z=(random()-.65)*14;
    dot(x,random()*8,z,.10+random()**3*.57,0,.9+random()*1.9);
  }
  function tree(x,z,h){
    const trunkHeight=h*.53;
    for(let i=0;i<490;i++){
      const a=random()*TAU;
      dot(x+cos(a)*.106,random()*trunkHeight,z+sin(a)*.106,.19+random()*.46,0,2.36);
    }
    for(let branch=0;branch<13;branch++){
      const a=branch*2.4;
      let cx=x+cos(a)*(random()*.54+.53),cz=z+sin(a)*1.06,cy=h*(.52+.36*random());
      trace([x,trunkHeight*.68,z],[cx,cy,cz],.40,0,.029,2);
      for(let k=0;k<272;k++){
        let yaw=random()*TAU,sy=random()*2-1,r=.9*Math.sqrt(1-sy*sy)*Math.sqrt(random());
        dot(cx+cos(yaw)*r,cy+sy*1.05,cz+sin(yaw)*r,random()**2*.59+.065,0,1.74+random()*1.49);
      }
    }
  }
  for(let x of [-14,-9,-4.9,4.5,10,14])tree(x,-6.25,4.8+random()*1.2);
  for(let x of [-13,13])tree(x,6.45,4.5);
  for(let x of [-9.45,2.76,10.2]){
    box(x,.12,-4.92,.084,4.62,.084,.46,0);
    box(x,4.71,-4.14,.081,.074,1.62,.41,0);
    box(x,4.69,-3.38,.39,.05,.65,1.,4);
    trace([x,.12,-4.87],[x,4.77,-4.87],.76,.0,.033);
    dot(x,4.62,-3.35,.53,1,116);
    dot(x,4.64,-3.35,.82,4,35);
  }
  scene.add(bundle());
  // Approach signals angle toward their respective oncoming lanes.
  for(let side of [-1,1]){
    box(0,.12,0,.09,2.2,.09,.51,0);
    box(0,2.03,.03,.39,1.02,.19,.19,0);
    for(let j=0;j<3;j++){
      const y=2.23+j*.31;
      oval(0,y,.15,.119,.119,.041,1.14,8-j,12);
      dot(0,y,.215,.63,8-j,47);
      dot(0,y,.221,.45,8-j,19);
    }
    const pole=bundle();
    pole.position.set(2.29*side,0,-4.51);
    pole.rotation.y=side*(side<0?.74:1.14);
    scene.add(pole);
  }
  // Thin, overlapping billboards scatter light through the scan volume.
  // The centres sit at different depths so parallax keeps the haze in place.
  for(let i=0;i<69;i++){
    const x=random()*21-10.5;
    const z=(i%3-1)*3.42+1.12*sin(x*.69)+random()*1.35;
    dot(x,.24+random()*.63,z,.057+random()*.091,0,183+random()*253);
    for(let j=0;j<64;j++){
      let a=random()*TAU,r=random()**.7;
      dot(x+cos(a)*r*1.34,.13+random()**3*.54,z+sin(a)*r*.46,
        .106+random()**3*.66,random()>.65?1:0,.9+random()*1.85);
    }
  }
  scene.add(bundle());

  // Longitudinal sections define bumper, bonnet, glasshouse and trunk.
  // +X points towards the headlamps. All street users share two mesh sets.
  function saloon() {
    const profiles=[
      [-2.18,.73,.72,.80,.57],[-1.97,.89,.80,.93,.69],
      [-1.44,.92,.86,.99,.76],[-.93,.93,.88,1.38,.64],
      [-.63,.93,.89,1.465,.67],[.18,.93,.88,1.45,.67],
      [.38,.92,.87,1.395,.659],[1.14,.937,.83,.961,.76],
      [1.93,.88,.73,.84,.69],[2.18,.77,.63,.72,.6]
    ];
    for(let side of [-1,1]){
      let prev;
      for(let i=0;i<profiles.length;i++){
        const [x,w,h,r,a]=profiles[i];
        const ridge=[[x,.221,side*(w-.11)],[x,.34,side*w],[x,h,side*w],
          [x,h+.047,side*(w-.045)],[x,r-.041,a*side],[x,r,a*.81*side],[x,r+.015,0]];
        if(prev){
          for(let j=0;j<6;j++){
            const glass=(j===3&&i>2&&i<=7)||(j>=4&&(i===3||i===7));
            const shine=[.21,.39,.76,.69,.91,.67][j];
            const A=prev[j],B=ridge[j],C=ridge[j+1],D=prev[j+1];
            quad(A,B,C,D,glass?.078:shine,2);
            if(j===2||j===4||j===1)trace(A,B,j===4?1.04:.72,1,.016,1.79);
            if(j===3&&i!==4&&i!==6)trace(B,C,.94,1,.015,1.6);
            const density=Math.max(3,Math.floor((B[0]-A[0])*.45*355));
            for(let k=0;k<density;k++){
              const u=random(),v=random();
              const sample=n=>(A[n]*(1-u)+B[n]*u)*(1-v)+(D[n]*(1-u)+C[n]*u)*v;
              const shine=(glass?.088:.68)*random()+.041;
              dot(sample(0),sample(1)+.012,sample(2)+.011*side,shine,2,1.68);
            }
          }
        }
        if(i===0||i===profiles.length-1){
          const rear=i===0;
          const z=side*w;
          quad([x,.22,0],[x,h,0],[x,h,z],[x,.22,z],.36,2);
          tri([x,h,0],[x,h,z],[x,r+.013,0],.48,2);
          trace([x,h,z],[x,h,0],.63,2,.023,2.2);
          const aim=rear?-1:1;
          trace([x+.02*aim,.255,0],[x+.02*aim,.255,z],.69,1,.017,1.54);
          trace([x+.02*aim,.255,z],[x+.02*aim,h,z],.89,1,.016,1.65);
          for(let k=0;k<93;k++)
            dot(x+.019*aim,.24+random()*(h-.24),z*random(),.2+random()*.37,2,1.44);
          const color=rear?5:4;
          box(x+.009*aim,h-.114,z*.75,.024,.107,.376,1.14,color);
          dot(x+.038*aim,h-.065,z*.76,.81,color,26);
          dot(x+.048*aim,h-.059,z*.76,.39,color,89);
          box(x+.012*aim,.324,z*.37,.026,.143,.47,.09,0);
          for(let m=0;m<3;m++){
            trace([x+.036*aim,.331+m*.041,z*.19],[x+.036*aim,.331+m*.041,z*.59],.37,1,.02,1.35);
          }
        }
        prev=ridge;
      }
      // Side windows, mirror, handles and body shut lines.
      for(let x of [-1.08,-.13,.91]){
        box(x,.395,side*.934,.016,.453,.012,.083,0);
        trace([x,.39,side*.949],[x,.847,side*.949],.64,1,.024,1.25);
      }
      for(let x of [-.9,.016])box(x,.784,side*.936,.17,.026,.027,.86,1);
      oval(.77,.977,side*.979,.147,.077,.124,.66,2,9);
      for(let x of [-1.396,1.38]){
        axleX=x;
        const z=side*.965;
        oval(x,.347,z,.347,.347,.084,.073,0,20);
        oval(x,.347,z+side*.078,.228,.228,.022,.39,1,16);
        oval(x,.347,z+side*.10,.17,.17,.01,.076,0,12);
        for(let j=0;j<70;j++){
          const a=j*TAU/70;
          dot(x+cos(a)*.323,.347+sin(a)*.323,z+.054*side,.55,2,1.76);
          if(j%14===0)trace([x,.347,z+.114*side],[x+cos(a)*.211,.347+sin(a)*.211,z+.114*side],.82,1,.022,1.54);
        }
        dot(x+.222,.347,z+.105*side,.97,2,2.5);
        axleX=0;
      }
    }
    for(let x of [-1.44,-.93,.38,1.14]){
      const p=profiles.find(r=>r[0]===x);
      trace([x,p[3]+.012,-p[4]],[x,p[3]+.012,p[4]],.96,1,.031,1.8);
    }
    return bundle();
  }
  // Traffic is a function of elapsed seconds only. Scrubbing the camera
  // must never reverse an actor, change speed or roll a wheel on the spot.
  const cycle=24.5, amber=1.28, red=4.75, green=16.35;
  const mod=(n,m)=>n-m*Math.floor(n/m);
  // Integral of a linear speed ramp into constant cruising speed.
  function travel(t,v,ramp){
    t=Math.max(t,0);
    return v*(t<ramp?t*t/(2*ramp):t-.5*ramp);
  }
  const timing=[
    // Stop distance, time stopped, reaction after green, cruise speed.
    [5.02,4.78,.25,8.45], [5.31,5.22,.57,8.19],
    [11.51,5.59,1.15,8.39],[11.65,5.93,1.48,8.08],
  ];
  function drive(i,phase){
    if(i>=4) {
      // Through traffic takes the gap while both approaches are green.
      const centre=i===4?22.68:24.94;
      return (mod(phase-centre+.5*cycle,cycle)-.5*cycle)*(i===4?8.11:8.89);
    }
    const [stop,arrive,reaction,cruise]=timing[i];
    return -stop-travel(arrive-phase,cruise,3.65)+travel(phase-green-reaction,cruise,3.24);
  }
  // Two alternating pairs come up the sidewalks, turn towards the
  // crossing and briefly wait. Their route wraps far beyond the scan.
  const routes=[
    // Crossing X, direction Z, walk signal + reaction, speed, wait.
    [-.90, 1, 6.22,1.415,2.21], [.90,-1, 7.34,1.258,2.76],
    [-.90, 1, 6.71+cycle,1.338,2.81], [.90,-1, 7.08+cycle,1.46,1.62],
  ];
  function footpath(i,clock,out){
    if(i>=4){
      // Offset the foot traffic so one person remains in the field of
      // view at the green-to-amber change, even on a portrait display.
      const dir=i===4?-1:1,speed=(i===4?58:64)/(2*cycle);
      const run=2*cycle*speed;
      const d=clock*speed+(i===4?run*.5-2.4:.8);
      out.x=dir*(mod(d,run)-run*.5);
      out.z=dir*7.08;
      out.yaw=dir<0?PI:0; out.speed=speed; out.distance=d;
      return;
    }
    const [lane,dir,depart,v,wait]=routes[i];
    const t=mod(clock-depart+cycle,2*cycle)-cycle;
    const entering=t<0, moving=entering?-t-wait:t;
    const ramp=.76, length=9.54, radius=.83;
    const s=(entering?-1:1)*travel(moving,v,ramp);
    const outside=Math.max(0,-s,s-length);
    const turn=Math.min(.5*PI,outside/radius);
    const side=Math.sign(lane);
    const dx=side*(entering?-1:1)*sin(turn),dz=dir*cos(turn);
    out.x=lane+side*(radius*(1-cos(turn))+Math.max(0,outside-.5*PI*radius));
    out.z=dir*(outside>0?(entering?-1:1)*(.5*length+radius*sin(turn)):s-.5*length);
    out.yaw=-Math.atan2(dz,dx);
    out.speed=v*Math.min(1,Math.max(0,moving/ramp));
    out.distance=40+s;
  }
  const vehicle=saloon();
  const cars=uniforms.cars.value.map((_,i)=>{
    const body=vehicle.clone();
    body.position.z=i%2?-1.96:1.96;
    body.rotation.y=i%2?PI:0;
    scene.add(body);
    return body;
  });
  const people=Array.from({length:6},(_,i)=>{
    const actor=createPedestrian(i,i<4 ? {...uniforms,ground,stopDistance:40} : uniforms);
    scene.add(actor.object);
    return actor;
  });
  const step={};
  // Overlay in screen space. The projected bounds drive both the label
  // and the corner lights, so an angled vehicle is still framed tightly.
  const screen=new THREE.PlaneGeometry(1,1);
  function tracker(subject,kind,number,w,h,d){
    const edges=new THREE.EdgesGeometry(new THREE.BoxGeometry(w,h,d));
    edges.translate(0,h*.5,0);
    const v=edges.attributes.position;
    const word='S-'+String(number).padStart(2,'0')+' · '+kind;
    const c=document.createElement('canvas');
    c.width=616;c.height=86;
    const g=c.getContext('2d');
    g.font='500 48px monospace';
    g.fillStyle='#f1fcff';g.textAlign='center';g.textBaseline='middle';
    g.shadowColor='#00030f';g.shadowBlur=8;
    [...word].forEach((letter,i)=>g.fillText(letter,308+(i-(word.length-1)*.5)*35,42));
    const texture=new THREE.CanvasTexture(c);
    const local={...uniforms,label:{value:texture},centre:{value:new THREE.Vector2()},
      halfSize:{value:new THREE.Vector2()},acquired:{value:1},pulse:{value:0},fontSize:{value:1}};
    const material=new THREE.ShaderMaterial({
      uniforms:local, transparent:true,depthWrite:false,depthTest:false,
      vertexShader:common+`
        uniform vec2 centre,halfSize;
        uniform float fontSize;
        varying vec2 pixel;
        void main(){
          vec2 range=max(halfSize+vec2(22.,31.)*fontSize,vec2(75.,0.)*fontSize);
          pixel=position.xy*range*2.;
          gl_Position=vec4(centre+pixel*2./viewport,0.,1.);
        }
      `,
      fragmentShader:pass+`
        uniform sampler2D label;
        uniform vec2 halfSize;
        uniform float acquired,pulse,fontSize;
        varying vec2 pixel;
        void main(){
          vec2 p=pixel/fontSize;
          vec2 ext=halfSize/fontSize;
          vec2 dist=abs(p)-ext;
          float border=abs(max(dist.x,dist.y));
          float c=clamp(min(ext.x,ext.y)*.49,7.,19.);
          float corner=smoothstep(-c-1.,-c,min(dist.x,dist.y));
          float wire=1.-smoothstep(.12+.91*corner,1.04+corner,border);
          float spread=exp(-border*.25)*(.34+.32*corner+.52*pulse);
          float glow=exp(-border*.094)*.091;
          float ledger=step(abs(p.x),ext.x)*max(.0,1.-abs(p.y+ext.y+4.));
          vec2 tc=(p-vec2(0.,ext.y+12.))/vec2(143.,20.)+.5;
          vec4 ink=texture2D(label,clamp(tc,.0,1.));
          float hot=min(1.,wire+.51*ledger);
          float alpha=clamp(hot+spread+glow,0.,1.);
          vec3 color=mix(vec3(.04,.615,.98),vec3(.67,1.,1.),hot);
          color=mix(color,vec3(.86,.995,1.),ink.a);
          gl_FragColor=vec4(color,max(alpha,ink.a)*acquired);
        }
      `
    });
    const cage=new THREE.Mesh(screen,material);
    cage.renderOrder=6;cage.frustumCulled=false;scene.add(cage);
    return {subject,cage,local,v,kind,visibility:0};
  }
  const treeRef=new THREE.Group();treeRef.position.set(-4.9,0,-6.25);scene.add(treeRef);
  const personBox=(i,n)=>tracker(people[i].object,'PERSON',n,1.12,people[i].height+.045,.68);
  const carBox=(i,n)=>tracker(cars[i],'CAR',n,4.51,1.55,2.12);
  const trackers=[
    personBox(0,1),personBox(2,5),carBox(1,2),carBox(0,3),
    personBox(1,6),personBox(3,7),carBox(4,8),carBox(5,9),carBox(2,10),carBox(3,11),
    personBox(4,12),personBox(5,13),tracker(treeRef,'TREE',4,1.69,4.84,1.74)
  ];
  const worldPoint=new THREE.Vector3();
  return (p,time,aspect,mouseX=0,mouseY=0,hero=0)=>{
    hero=hero*hero*(3-2*hero);
    uniforms.hero.value=hero;
    uniforms.t.value=time;
    uniforms.scan.value=smooth(.416,.604,p);
    const viewport=renderer.getDrawingBufferSize(uniforms.viewport.value);
    const phone=aspect<.83;
    uniforms.px.value=Math.min(2.1,viewport.y/(phone?910:840));
    const aerial=(1.-hero)*(1.-smooth(.08,.30,p));
    const yaw=.45*aerial+(1.-aerial)*(hero*(.33+.14*sin(time*.32))+.702-1.26*p+.045*sin(time*.147)+.044*mouseX);
    const elevation=PI/3*aerial+(1.-aerial)*(hero*(.074+.074*cos(time*.26))+.41+.26*sin(PI*p)+.036*mouseY);
    const distance=(18.2-hero*(phone?2.9:3.65)+hero*.73*sin(time*.31)-2.77*sin(p*PI)+2.1*smooth(.81,1.,p))*Math.max(1,.865/aspect)*(phone?1.285:1.27);
    const shift=phone?1.97:1.14, offset=phone?2.45-.82*smooth(.49,.88,p):0;
    camera.aspect=aspect;
    camera.setViewOffset(aspect*1000,1000,-(phone?0:192)*hero*aspect,-(phone?202:143)*hero,aspect*1000,1000);
    camera.updateProjectionMatrix();
    camera.position.set(offset+distance*cos(elevation)*sin(yaw),distance*sin(elevation)-shift,distance*cos(elevation)*cos(yaw));
    camera.lookAt(offset,-shift,.06);
    camera.updateMatrixWorld();
    const clock=time+5.18, phase=mod(clock,cycle);
    uniforms.signals.value.set(+(phase>=red&&phase<green),+(phase>=amber&&phase<red),+(phase<amber||phase>=green));
    cars.forEach((body,i)=>{
      const x=(i%2?-1:1)*drive(i,phase);
      body.position.x=x;
      body.visible=Math.abs(x)<21.3;
      uniforms.cars.value[i].set(x,body.position.z);
    });
    people.forEach(({object,pose},i)=>{
      footpath(i,clock,step);
      if(i<4)uniforms.walkers.value[i].set(step.x,step.z);
      object.visible=Math.abs(step.x)<18.5;
      if(!object.visible)return;
      object.position.set(step.x,ground(step.x,step.z),step.z);
      object.rotation.y=step.yaw;
      pose(step.distance,step.speed,time);
    });
    trackers.forEach((entry,i)=>{
      const {subject,cage,local,v,kind}=entry;
      const walking=kind==='PERSON',vehicle=kind==='CAR';
      entry.visibility=0;
      cage.visible=false;
      const radius=Math.abs(subject.position.x);
      if(!subject.visible||radius>(walking?6:12))return;
      subject.updateMatrixWorld(true);
      let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
      for(let j=0;j<v.count;j++){
        worldPoint.fromBufferAttribute(v,j).applyMatrix4(subject.matrixWorld).project(camera);
        left=Math.min(left,worldPoint.x);right=Math.max(right,worldPoint.x);
        top=Math.max(top,worldPoint.y);bottom=Math.min(bottom,worldPoint.y);
      }
      const x=(left+right)*.5,y=(top+bottom)*.5;
      if(hero>.62&&left<-.14&&!phone||phone&&!walking&&!vehicle)return;
      const font=uniforms.px.value*(phone?.94:1.);
      const u=2*font/viewport.x,vv=2*font/viewport.y;
      const bounds=entry.bounds||(entry.bounds={});
      bounds.left=Math.min(left,x-53*u); bounds.right=Math.max(right,x+53*u);
      bounds.top=top+19*vv; bounds.bottom=bottom;
      let visibility=(1-smooth(.88,.99,Math.max(bounds.right,-bounds.left,bounds.top)))*
        smooth(-.99,-.76,bottom)*(1-smooth(walking?3.1:8.,walking?6.:12.,radius));
      // Fade a lower-priority lock as its screen footprint approaches
      // another label. This also avoids overlapping boxes on narrow screens.
      for(let j=0;j<i&&visibility>.005;j++){
        const previous=trackers[j],b=previous.bounds;
        if(previous.visibility<.005)continue;
        const separation=Math.max((bounds.left-b.right)/u,(b.left-bounds.right)/u,
          (bounds.bottom-b.top)/vv,(b.bottom-bounds.top)/vv);
        visibility*=1-(1-smooth(-6,9,separation))*previous.visibility;
      }
      if(visibility<.005)return;
      cage.visible=true;
      entry.visibility=visibility;
      const front=((time*.206+.384)%1)*1.4-.20;
      const age=front-(x*.5+.5+y*.0415);
      const lock=smooth(-.032,.055,age);
      const reopen=smooth(-.19,-.033,age);
      local.centre.value.set(x,y);
      local.fontSize.value=font;
      local.pulse.value=Math.exp(-Math.abs(age-.04)*19.);
      local.acquired.value=visibility*(.96-.72*reopen*(1-lock))*smooth(.0,.23,time);
      const pad=font*(2.+(1.-lock)*reopen*(phone?4.:9.));
      local.halfSize.value.set((right-left)*viewport.x*.25+pad,(top-bottom)*viewport.y*.25+pad);
    });
    scene.background.setRGB(.002+.010*uniforms.scan.value,.002+.004*uniforms.scan.value,.009+.015*uniforms.scan.value,THREE.SRGBColorSpace);
    renderer.render(scene,camera);
  };
}
