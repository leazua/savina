import * as T from './vendor/three.module.min.js';

// Each member follows a different path around the same moving centre line.
// Parameter s is distance along the flight axis in world space, in front of
// the camera. Both the ribbon mesh and the dust field use these coordinates.
const course=`
uniform float age,tip,leave,amount,viewport,narrow;
vec3 spine(float s){
  float phase=.392*s-1.624;
  float lift=.468*s-3.43-1.31*cos(s*.221+.3)+.28*sin(.47*s-.86);
  return vec3(narrow*(2.61+.012*s)*cos(phase),lift,-s);
}
float advance(float k){return tip+1.11*sin(k*4.+.7)+.74*cos(k*3.+age*.2);}
vec3 strand(float s,float k,float j){
  vec3 point=spine(s);
  float phase=k*1.25664+.144*age+s*.513;
  float r=.71+.21*sin(.873*s+k*.44+.25*age);
  float spread=smoothstep(25.,39.,s)*leave;
  vec2 shift=vec2(cos(phase),sin(phase))*(r+spread*4.2);
  shift.y*=.68;
  float split=j*(.275+.18*sin(s*.76+k+.35*age+j));
  shift+=split*vec2(cos(j*6.1+.7*s+k),sin(j*2.1+.37*s+k));
  point.xy+=vec2(narrow,1.)*shift;
  return point;
}
vec3 pigment(float k){
  if(k<.5)return vec3(.11,.49,1.);
  if(k<1.5)return vec3(.18,.88,1.);
  if(k<2.5)return vec3(.41,.32,1.);
  if(k<3.5)return vec3(.37,.66,1.);
  return vec3(.04,.63,1.);
}
float nearFade(float depth){return smoothstep(.52,2.4,depth);}
`;

function pathGeometry(count){
  const geometry=new T.InstancedBufferGeometry();
  const vertex=[],indices=[];
  for(let i=0;i<=count;i++){
    const t=i/count;
    vertex.push(t,-1,0,t,1,0);
    if(i>0){const a=2*i;indices.push(a-2,a-1,a,a-1,a+1,a)}
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertex,3));
  return geometry;
}
const ribbonVertex=course+`
attribute vec4 lane;
varying float across,distanceToTip,energy,order,s;
varying vec3 tint;
void main(){
  float k=lane.x,j=lane.y;
  across=position.y;
  s=position.x*46.-2.;
  order=j;
  float head=advance(k);
  distanceToTip=head-s;
  vec4 p=modelViewMatrix*vec4(strand(s,k,j),1.);
  vec4 next=modelViewMatrix*vec4(strand(s+.01,k,j),1.);
  vec2 slope=next.xy*p.z-p.xy*next.z;
  vec2 side=normalize(vec2(-slope.y,slope.x)+vec2(.000001));
  float depth=-p.z;
  float width=lane.z*(1.+.13*sin(s*2.+j*4.+age*.56));
  float minWidth=max(0.,depth)*1.38/(viewport*projectionMatrix[1][1]);
  float edge=max(width,minWidth);
  p.xy+=side*edge*across;
  gl_Position=projectionMatrix*p;
  float fade=nearFade(depth)*smoothstep(-2.,2.,s)*(1.-smoothstep(36.,43.8,s));
  energy=amount*lane.w*min(1.,width/edge)*fade;
  tint=pigment(k);
}`;
const ribbonFragment=`
uniform float age;
varying float across,distanceToTip,energy,order,s;
varying vec3 tint;
void main(){
  float blur=smoothstep(-.17,.4,distanceToTip);
  float tail=exp(-max(0.,distanceToTip)*.067);
  float knots=.76+.17*sin(s*7.-age*2.5+order*39.)+.07*sin(s*14.-age*5.+order*12.);
  float intensity=energy*blur*exp(-4.65*across*across)*(.33+tail)*knots;
  vec3 c=tint;
  if(abs(order)<.001)c=mix(c,vec3(.8,.96,1.),.63);
  gl_FragColor=vec4(c,intensity);
}`;
const moteVertex=course+`
attribute vec4 scatter;
varying vec3 tint;
varying float energy,kind;
void main(){
  float k=scatter.x, seed=scatter.w;
  kind=scatter.y;
  float power=scatter.z;
  vec3 p;
  float size,lum;
  if(kind<.5){
    // Nearby debris has independent depth and drifts past the lens.
    p=vec3(position.xy,-position.z);
    p.y+=.41*position.z;
    size=.007+.025*power;
    lum=.23+.72*power;
    tint=mix(vec3(.22,.46,.91),vec3(.85,.93,1.),seed);
  }else if(kind<1.5){
    float s=mod(position.z+.34*age,46.)-2.;
    float offset=advance(k)-s;
    p=strand(s,k,seed*2.-1.);
    vec2 drift=position.xy*(.55+.31*sin(s*.71+seed*7.+age*.31));
    p.xy+=drift*vec2(narrow,1.);
    size=(.008+.025*power)*mix(.74,1.,narrow);
    lum=smoothstep(-1.,1.2,offset)*smoothstep(-2.,1.,s)*(1.-smoothstep(37.,43.,s));
    lum*=.3+power*.86;
    tint=mix(pigment(k),vec3(.96,.98,1.),power*.71);
  }else{
    p=strand(advance(k),k,0.);
    size=1.86*mix(.65,1.,narrow);
    lum=1.;
    tint=pigment(k);
  }
  vec4 view=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*view;
  float distance=-view.z;
  float pixels=viewport*size*projectionMatrix[1][1]/max(.31,distance);
  gl_PointSize=clamp(pixels,1.5,149.);
  energy=amount*nearFade(distance)*lum*min(1.,pixels/gl_PointSize);
  if(kind<1.5)energy*=.77+.23*sin(age*2.4+seed*24.);
}`;
const moteFragment=`
varying vec3 tint;
varying float energy,kind;
void main(){
  vec2 xy=gl_PointCoord-.5;
  float r=dot(xy,xy);
  vec3 c;
  if(kind>1.5){
    float x=xy.x*xy.x,y=xy.y*xy.y;
    float rays=exp(-54.*x-11230.*y)+exp(-24.*y-14240.*x);
    c=tint*(.33*exp(-18.*r)+.59*exp(-142.*r))+vec3(.87,.98,1.)*(1.6*exp(-980.*r)+.74*rays);
  }else c=tint*(exp(-19.*r)+.13*exp(-5.*r));
  gl_FragColor=vec4(c,energy);
}`;

export function createWake(renderer){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.2,105);
  let seed=101;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const step=T.MathUtils.smoothstep,mix=T.MathUtils.lerp;
  const uniforms={};
  for(const key of ['tip','leave','amount','age','viewport','narrow'])uniforms[key]={value:0};
  const make=(vertexShader,fragmentShader)=>new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,depthTest:false,
    blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true
  });
  const geometry=pathGeometry(384);
  const lanes=[];
  for(let k=0;k<5;k++){
    lanes.push(k,.005,1.47,.054,k,.005,.49,.133,k,.005,.106,.28,k,0,.023,.89);
    for(let i=0;i<16;i++)lanes.push(k,(i-7.5)/8,.009+.009*random(),.09+.18*random());
  }
  geometry.setAttribute('lane',new T.InstancedBufferAttribute(new Float32Array(lanes),4));
  geometry.instanceCount=lanes.length/4;
  const streams=new T.Mesh(geometry,make(ribbonVertex,ribbonFragment));
  streams.frustumCulled=false;
  scene.add(streams);
  const positions=[],scatter=[];
  for(let i=0;i<8900;i++){
    positions.push((random()-.5)*42,(random()-.5)*26,-18+random()*78);
    scatter.push(i%5,0,random()**4,random());
  }
  for(let i=0;i<35500;i++){
    const angle=random()*Math.PI*2, radius=.04+random()**2.1*2.85;
    positions.push(Math.cos(angle)*radius,Math.sin(angle)*radius,random()*46);
    scatter.push(i%5,1,random()**3,random());
  }
  for(let i=0;i<5;i++){positions.push(0,0,0);scatter.push(i,2,1,1)}
  const points=new T.BufferGeometry();
  points.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  points.setAttribute('scatter',new T.Float32BufferAttribute(scatter,4));
  const stars=new T.Points(points,make(moteVertex,moteFragment));
  stars.frustumCulled=false;
  scene.add(stars);
  return function wake(f,t,aspect,x,y){
    const launch=step(f,12,21),exit=step(f,28.7,35.5);
    const z=2.05*(f-25.45)-12*(1-launch);
    const follow=step(z,-5,4);
    const narrow=Math.min(1,aspect/1.28);
    const sway=.3*Math.sin(.392*z+.26)*follow;
    const lift=.468*z-3.43-1.31*Math.cos(z*.221+.3)+.28*Math.sin(.47*z-.86);
    const frame=step(f,21,29.5);
    camera.position.set(narrow*(sway*3.1+x*.36),mix(0,lift+1.26,follow)+.29*y,-z);
    camera.rotation.set(.349*frame-.039*(1-frame),-.045*sway,narrow*(
      .28*Math.sin(.405*z+.51)*follow-.105*(1-follow)+.23*exit),'YXZ');
    camera.aspect=aspect;
    camera.updateProjectionMatrix();
    uniforms.tip.value=mix(2.9+(f-14)*2.45,z+17.3,step(f,19,28))+exit*4.25;
    uniforms.amount.value=step(f,14.4,19.9)*(1-step(f,29.55,34.7))*mix(.69,1.,narrow);
    uniforms.leave.value=exit;
    uniforms.age.value=t;
    uniforms.viewport.value=renderer.domElement.height;
    uniforms.narrow.value=narrow;
    renderer.render(scene,camera);
  };
}
