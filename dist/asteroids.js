import * as T from './vendor/three.module.min.js';

const tau=2*Math.PI;
const distance=p=>75*p*(.92+.08*p);

// A tile of small-scale mineral ridges. Store its slopes next to the
// height field, so the bump lighting stays attached to a tumbling body.
function rockGrain(random){
  const size=256, field=new Float32Array(size*size);
  for(let n=4;n<=256;n*=2){
    const grid=new Float32Array(n*n);
    for(let i=0;i<grid.length;i++)grid[i]=random()*2-1;
    const weight=.43*Math.pow(4/n,.37);
    const at=(x,y)=>grid[(x%n)+(y%n)*n];
    for(let y=0;y<size;y++){
      const v=y*n/size,j=Math.floor(v),b=(v-j);
      for(let x=0;x<size;x++){
        const u=x*n/size,i=Math.floor(u),a=u-i;
        const h=(at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;
        field[x+y*size]+=weight*(Math.abs(h)-.36);
      }
    }
  }
  const pixels=new Uint8ClampedArray(size*size*4);
  const height=(i,j)=>field[((j+size)%size)*size+(i+size)%size];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(x+y*size)*4;
    pixels[i]=128+583*(height(x+1,y)-height(x-1,y));
    pixels[i+1]=128+583*(height(x,y+1)-height(x,y-1));
    pixels[i+2]=128+540*height(x,y);
    pixels[i+3]=255;
  }
  const map=new T.DataTexture(new Uint8Array(pixels.buffer),size,size,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

// Build a continuous angular shell. Weld shared vertices before deforming
// them so the large impact bowls and fracture planes have no seams.
function shape(detail,random){
  const src=new T.IcosahedronGeometry(1,detail);
  const p=src.attributes.position,positions=[],indices=[],shade=[],seen=new Map();
  const q=new T.Vector3(),phase=random()*tau;
  const direction=()=>{
    const z=random()*2-1,az=random()*tau,r=Math.sqrt(1-z*z);
    return new T.Vector3(r*Math.cos(az),r*Math.sin(az),z);
  };
  const dents=Array.from({length:16},(_,i)=>[direction(),i<3?.039+.031*random():.003+.024*random()]);
  const cuts=Array.from({length:7},()=>[direction(),.76+random()*.195]);
  for(let i=0;i<p.count;i++){
    q.fromBufferAttribute(p,i).normalize();
    const {x,y,z}=q;
    const key=(Math.round(x*1000)+1000)*4200000+(Math.round(y*1000)+1000)*2049+Math.round(z*1000)+1000;
    if(seen.has(key)){indices.push(seen.get(key));continue;}
    seen.set(key,shade.length);indices.push(shade.length);
    let radius=1+.137*Math.sin(x*3.2+y*2+phase)*Math.cos(z*4.2-x*2.1)
      +.066*Math.sin(6.1*z-5*x+phase)*Math.cos(5*y+2*z)
      -.072*Math.abs(Math.sin(6.2*y+3.5*x+phase))+.062*(random()-.5);
    for(const [plane,d] of cuts)radius=Math.min(radius,d/Math.max(.01,plane.dot(q)));
    let occlusion=.87+random()*.23;
    for(const [axis,r] of dents){
      const u=(1-axis.dot(q))/r;
      if(u>1.45)continue;
      const floor=Math.max(0,1-u),rim=Math.max(0,1-Math.abs(u-.87)*2.55);
      radius+=Math.sqrt(r)*(.19*rim-.55*floor);
      occlusion-=.49*floor;
    }
    positions.push(x*radius,y*radius,z*radius);
    shade.push(Math.max(.23,occlusion));
  }
  src.dispose();
  const geometry=new T.InstancedBufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('crater',new T.Float32BufferAttribute(shade,1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const vertexShader=`
  uniform float clock, travel, aspect, smaller, crossing;
  attribute vec4 center;
  attribute vec4 spin;
  attribute vec4 shape;
  attribute float crater;
  varying vec3 coord, face, eyeP, surface;
  varying vec3 tint;
  varying float contrast;
  vec3 rotate(vec3 p,vec3 a,float phase){
    float c=cos(phase),s=sin(phase);
    return c*p+s*cross(a,p)+(1.-c)*a*dot(a,p);
  }
  void main(){
    float angle=spin.w+shape.w*clock;
    vec3 axis=normalize(spin.xyz);
    vec3 local=rotate(position*shape.xyz,axis,angle);
    float depth=center.z<0.?crossing*30.+center.z:travel-center.z;
    vec3 origin=vec3(center.x*aspect,center.y,depth);
    vec3 point=origin+local*center.w*smaller;
    face=rotate(normal/shape.xyz,axis,angle);
    surface=normal;
    coord=position+spin.xyz;
    contrast=crater;
    tint=mix(vec3(.329,.4,.47),vec3(.262,.338,.424),spin.y*.5+.5);
    eyeP=(modelViewMatrix*vec4(point,1.)).xyz;
    gl_Position=projectionMatrix*vec4(eyeP,1.);
  }
`;

const fragmentShader=`
  uniform sampler2D grain;
  uniform float aspect,crossing;
  varying vec3 coord, face, eyeP, surface;
  varying vec3 tint;
  varying float contrast;
  void main(){
    vec3 axis=abs(surface);
    axis=axis*axis;
    axis/=max(.001,axis.x+axis.y+axis.z);
    vec3 p=coord*.78;
    vec3 chisel=texture2D(grain,p.zy,-.98).rgb*axis.x+
      texture2D(grain,p.xz,-.98).rgb*axis.y+texture2D(grain,p.xy,-.98).rgb*axis.z;
    vec3 flatN=normalize(cross(dFdx(eyeP),dFdy(eyeP)));
    vec3 normal=normalize(mix(normalize(face),flatN,.42));
    vec3 view=normalize(-eyeP);
    vec3 tangent=normalize(cross(normal,vec3(.15,1.,.13)));
    vec3 bitangent=cross(normal,tangent);
    vec3 n=normalize(normal+1.14*(tangent*(chisel.r-.5)+bitangent*(chisel.g-.5)));
    vec3 sun=normalize(vec3(-eyeP.x*.11/min(1.,aspect)+.038,.12-eyeP.y*.149,-.53));
    float lit=max(0.,dot(n,sun));
    float glancing=pow(clamp(1.-dot(view,normal),0.,1.),3.);
    float key=max(0.,dot(n,normalize(vec3(-.58,.64,.47))));
    float fill=max(0.,dot(n,vec3(.63,-.35,.67)));
    float variation=(.37+1.04*chisel.b)*contrast;
    vec3 color=tint*(.20+.54*key)*variation;
    color+=vec3(.071,.089,.116)*fill*variation;
    color+=vec3(.541,.791,.98)*variation*(lit*.91+.43*glancing*sqrt(lit));
    color+=vec3(.052,.081,.125)*glancing*(1.-lit);
    color+=vec3(.064,.152,.23)*glancing*smoothstep(-.24,.5,dot(normal,sun));
    float haze=smoothstep(15.,68.,-eyeP.z);
    color=mix(color,vec3(.021,.03,.056),haze*.58);
    float light=1.-smoothstep(.44,1.,crossing);
    color+=light*vec3(.245,.312,.405)*variation*(glancing*.88+lit*.65+.16*key);
    gl_FragColor=vec4(color,1.);
  }
`;

export function createAsteroids(renderer){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.055,105);
  let seed=390108;
  const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const slope=Math.tan(26*Math.PI/180);
  const uniforms={clock:{value:0},travel:{value:0},aspect:{value:1},crossing:{value:1},
    smaller:{value:1},grain:{value:rockGrain(random)}};
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,toneMapped:false});
  const batches=Array.from({length:8},()=>({center:[],spin:[],shape:[]}));

  // Set encounter distances in the camera's frame, then leave all centres
  // in world space. Forward motion and off-axis parallax come from depth.
  function place(group,at,x,y,range,size){
    const data=batches[group];
    data.center.push(x*range*slope,y*range*slope,distance(at)+range,size*range*slope);
    data.spin.push(random()*2-1,random()*2-1,random()*2-1,random()*tau);
    data.shape.push(.76+.52*random(),.74+.55*random(),.67+.53*random(),
      (random()<.5?-1:1)*(.068+.154*random()));
  }
  const large=[
    [0,-.81,.45,7.4,.204],[0,.70,.065,8.3,.136],[0,.31,.67,11,.18],
    [.046,-.32,-.23,7.9,.085],[.081,.65,.59,10,.14],
    [.11,-.52,.18,11,.125],[.132,.36,-.21,7,.105],
    [.19,-.88,.65,11.8,.23],[.24,.73,.20,10.7,.134],
    [.273,-.55,-.16,9.8,.13],[.335,.64,.61,13,.186],
    [.39,-.69,.353,14,.177],[.425,.39,-.15,11.7,.103],
    [.56,.67,.15,14,.16],[.625,-.78,.60,13.5,.193],
    [.726,-.56,-.06,13.6,.089],[.74,.78,.45,12.8,.13]
  ];
  for(let i=0;i<large.length;i++)place(i%4,...large[i]);
  for(let i=0;i<91;i++){
    const at=.774*random()**2.1;
    const x=(.24+.86*random())*(random()<.5?-1:1);
    const y=random()*1.34-.52;
    const range=6+11*random(),size=.014+.071*random()**1.8;
    place(4+i%2,at,x,y,range,size);
    for(let j=0;j<3;j++){
      const dx=(random()-.5)*.28,dy=(random()-.5)*.36;
      place(6+j%2,at,x+dx,y+dy,range*(.77+.32*random()),size*(.09+.32*random()));
    }
  }
  const geometryList=batches.map((_,i)=>shape(i<4?9:i<6?3:1,random));
  const counts=batches.map(batch=>batch.center.length/4);
  // The first cloud occupies a short stretch of the route. Negative Z marks
  // its instances, so the subsequent belt retains its own distance and timing.
  function debris(group,z,x,y,r){
    const range=z-12.35;
    const batch=batches[group];
    batch.center.push(x*range*slope,y*range*slope,-z,r*range*slope);
    batch.spin.push(random()*2-1,random()*2-1,random()*2-1,random()*tau);
    batch.shape.push(.84+.36*random(),.76+.54*random(),.68+.58*random(),(random()-.5)*.55);
  }
  debris(0,27.2,-.203,.131,.076);
  debris(1,28.4,.166,.063,.071);
  debris(2,23.7,.015,.204,.080);
  debris(3,26.1,-.084,-.143,.056);
  for(let i=0;i<438;i++){
    const a=random()*tau, drift=.045+.77*random()**1.23;
    const x=Math.cos(a)*drift*.66,y=Math.sin(a)*drift;
    const r=Math.min(drift*.171,.004+.053*random()**3.51);
    debris((r>.04?2:r>.021?4:6)+i%2,17.4+11.1*random(),x,y,r);
  }
  for(let i=0;i<batches.length;i++){
    const batch=batches[i],geometry=geometryList[i];
    for(const name of Object.keys(batch)){
      geometry.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(batch[name]),4));
    }
    geometry.instanceCount=batch.center.length/4;
    const mesh=new T.Mesh(geometry,material);
    mesh.frustumCulled=false;
    scene.add(mesh);
  }

  return function drawAsteroids(progress,t,aspect,mouseX=0,mouseY=0,crossing=1){
    if(progress>=1)return;
    const p=T.MathUtils.clamp(progress,0,1);
    uniforms.clock.value=t;
    uniforms.travel.value=distance(p);
    uniforms.crossing.value=crossing;
    geometryList.forEach((g,i)=>{g.instanceCount=crossing>=1?counts[i]:batches[i].center.length/4});
    uniforms.aspect.value=aspect;
    uniforms.smaller.value=Math.min(1,Math.sqrt(aspect*.87));
    camera.aspect=aspect;
    camera.position.set((.122*mouseX+.103*Math.sin(p*10))*aspect,.095*mouseY+.067*Math.sin(p*7),0);
    camera.updateProjectionMatrix();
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

