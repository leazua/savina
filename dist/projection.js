import * as T from './vendor/three.module.min.js';
import { forecast } from './workbench.js';

// A chart starts on the glass, using the notebook's hinge angle and display UVs.
// Each subsequent slice samples an earlier moment of the same time series.
export function createProjection(){
  const group=new T.Group(), {sin,cos,PI}=Math;
  const nx=144,nz=42,vertices=(nx+1)*(nz+1);
  const positions=new Float32Array(vertices*3),uv=new Float32Array(vertices*2),faces=[];
  const index=(i,j)=>j*(nx+1)+i;
  for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){
    const k=index(i,j);
    uv[k*2]=i/nx;uv[k*2+1]=j/nz;
    if(i&&j)faces.push(k-nx-2,k-1,k,k,k-nx-1,k-nx-2);
  }
  const geom=new T.BufferGeometry();
  const pos=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position',pos);
  geom.setAttribute('uv',new T.BufferAttribute(uv,2));
  geom.setIndex(faces);
  const uniforms={time:{value:0},uPresence:{value:0},cursor:{value:0},scale:{value:1}};
  const vertex=`
    varying vec2 v;
    uniform float scale;
    void main(){
      v=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=clamp(scale*(1.55+v.y),1.1,4.);
    }
  `;
  const frag=`
    uniform float time,uPresence,cursor;
    varying vec2 v;
    float band(float d,float width){return 1.-smoothstep(width*.3,width,abs(d));}
    vec3 palette(float x){
      return mix(vec3(.14,.98,.92),mix(vec3(.29,.56,1.),vec3(.77,.55,1.),smoothstep(.56,1.,x)),smoothstep(.37,.63,x));
    }
    void main(){
      float f=fract(v.y*5.-time*.31);
      vec3 c=palette(v.x);
      float hit=band(v.x-cursor,.053);
      float sweep=1.-smoothstep(.0,.087,abs(f-.5));
      float fade=smoothstep(.0,.34,v.y);
      float alpha;
      #ifdef PARTICLES
        float a=1.-smoothstep(.24,.5,length(gl_PointCoord-.5));
        alpha=a*(.16+.38*sweep+.35*hit)*(.15+.85*smoothstep(.52,.8,v.y));
      #else
        float y=v.y*21.;
        float ly=abs(fract(y+.5)-.5);
        float fw=clamp(fwidth(y),.005,.5);
        float line=1.-smoothstep(.0,fw,ly);
        float lx=abs(fract(v.x*12.+.5)-.5);
        float grid=1.-smoothstep(.0,max(.001,fwidth(v.x*12.)),lx);
        alpha=(.039+line*.21+grid*.065+hit*.091+sweep*.098)*(.07+.93*smoothstep(.55,.80,v.y));
        alpha+=.21*band(v.x-.52,.006)+.09*sweep*band(v.x-.52,.013);
        alpha+=.94*band(1.-v.y,max(.005,2.45*fwidth(v.y)))+.105*band(1.-v.y,.069);
        c+=vec3(.35)*hit+vec3(.28)*smoothstep(.95,1.,v.y);
      #endif
      gl_FragColor=vec4(c,uPresence*alpha);
    }
  `;
  for(const isPoints of [false,true]){
    const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:frag,defines:isPoints?{PARTICLES:1}:{},
      uniforms,side:T.DoubleSide,depthWrite:false,transparent:true,blending:T.AdditiveBlending});
    mat.forceSinglePass=true;
    const data=isPoints?new T.BufferGeometry().setAttribute('position',pos).setAttribute('uv',geom.attributes.uv):geom;
    const obj=isPoints?new T.Points(data,mat):new T.Mesh(data,mat);
    obj.frustumCulled=false;obj.renderOrder=isPoints?8:7;group.add(obj);
  }
  // Fine vertical samples at the leading edge, and a luminous moving read head.
  const bars=new T.BufferGeometry(),segments=new Float32Array((nx+1)*6);
  bars.setAttribute('position',new T.BufferAttribute(segments,3).setUsage(T.DynamicDrawUsage));
  const ticks=new Float32Array((nx+1)*4);
  for(let i=0;i<=nx;i++)ticks.set([i/nx,0,i/nx,1],i*4);
  bars.setAttribute('uv',new T.BufferAttribute(ticks,2));
  const edge=new T.LineSegments(bars,new T.ShaderMaterial({
    uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,vertexShader:vertex,
    fragmentShader:`uniform float cursor,uPresence; varying vec2 v;
    void main(){
      float pulse=1.-smoothstep(.0,.038,abs(v.x-cursor));
      vec3 c=mix(vec3(.12,.93,1.),vec3(.6,.43,1.),v.x)+pulse*.6;
      float strength=.14+.56*pow(v.y,3.)+pulse*.36;
      gl_FragColor=vec4(c,uPresence*strength*(.29+.71*v.y));
    }`
  }));
  edge.frustumCulled=false;edge.renderOrder=9;group.add(edge);
  const mark=new T.Mesh(new T.SphereGeometry(.006,16,12),new T.MeshBasicMaterial({color:0xebffff,transparent:true,depthWrite:false}));
  mark.renderOrder=10;group.add(mark);
  const glow=new T.Mesh(new T.PlaneGeometry(.16,.16),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 v; void main(){v=uv-.5;vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);center.xy+=position.xy;gl_Position=projectionMatrix*center;}`,
    fragmentShader:`uniform float uPresence;varying vec2 v;
    void main(){float r=length(v);float a=exp(-11.*r)+.24*exp(-abs(r-.085)*350.)+.24*exp(-abs(v.y)*230.-abs(v.x)*7.);
      gl_FragColor=vec4(.47,.92,1.,a*uPresence); }`
  }));
  glow.renderOrder=11;group.add(glow);
  const scale=document.createElement('canvas');scale.width=1190;scale.height=106;
  const ctx=scale.getContext('2d');
  ctx.fillStyle='#96d3e9';ctx.fillRect(24,10,1142,2);
  for(let i=0;i<=60;i++){ctx.fillRect(24+19*i,12,2,i%5?6:17)}
  ctx.font='500 37px Consolas, monospace';
  ctx.fillStyle='#a0e9fa';ctx.fillText('−12h',24,74);
  ctx.textAlign='center';ctx.fillStyle='#e9fcff';ctx.fillText('NOW',615,74);
  ctx.textAlign='right';ctx.fillStyle='#d3c9ff';ctx.fillText('+12h',1166,74);
  const tape=new T.CanvasTexture(scale);tape.colorSpace=T.SRGBColorSpace;
  const axis=new T.Mesh(new T.PlaneGeometry(.67,.060),new T.MeshBasicMaterial({map:tape,transparent:true,depthWrite:false}));
  axis.rotation.order='YXZ';axis.rotation.y=-PI/2+.098;axis.rotation.x=-.10;axis.renderOrder=12;group.add(axis);
  // Test the cursor against the actual projected chart in the last frame.
  // Recover the sample coordinate from clip-space w so the tilted glass and
  // the much wider suspended trace both give the same point on the timeline.
  const clip=new T.Matrix4(),left=new T.Vector4(),right=new T.Vector4();
  const top=new T.Vector4(),bottom=new T.Vector4();
  function probe(x,y,front){
    const z=.681*(572/1280-.5),width=.681*652/1280;
    if(front){
      left.set(.2865,1.09,z-.705-.1455,1);
      right.set(.3495,1.09,z+width-.705+.1455,1);
    }else{
      left.set(.808,.95,z,1);
      right.set(.808,.95,z+width,1);
    }
    top.copy(left).lerp(right,.5);bottom.copy(top);
    top.y=front?1.31:1.056;bottom.y=front?.91:.836;
    for(const v of [left,right,top,bottom])v.applyMatrix4(clip);
    if(left.w<=0||right.w<=0)return -1;
    const u=(x*left.w-left.x)/(right.x-left.x-x*(right.w-left.w));
    if(!(u>=0&&u<=1))return -1;
    const slope=(right.y/right.w-left.y/left.w)*(u-.5);
    return y>=bottom.y/bottom.w+slope&&y<=top.y/top.w+slope?u:-1;
  }
  let last=-1,stamp=0,weight=0,held=0;
  function update(t,p,px,phone,camera,pointer){
    const f=T.MathUtils.smoothstep(p,.544,.77);
    group.visible=f>.001;
    const auto=.5-.5*cos(PI*t*.217);
    if(!group.visible){weight=0;return auto}
    const tick=Math.floor(t*32);
    if(tick===last&&f===uniforms.uPresence.value&&phone===group.userData.phone)return uniforms.cursor.value;
    group.userData.phone=phone;
    last=tick;
    const dt=T.MathUtils.clamp(t-stamp,0,.08);
    stamp=t;
    let selected=-1;
    if(f===1&&!phone&&pointer&&t-pointer.pointerAt<2.4){
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(group.matrixWorld);
      selected=probe(pointer.mouseX,-pointer.mouseY,true);
      if(selected<0)selected=probe(pointer.mouseX,-pointer.mouseY,false);
    }
    if(selected>=0)held=weight<.01?selected:T.MathUtils.damp(held,selected,26,dt);
    weight=T.MathUtils.damp(weight,selected>=0?1:0,selected>=0?14:6,dt);
    const cursor=T.MathUtils.lerp(auto,held,weight);
    uniforms.uPresence.value=f;uniforms.time.value=t;uniforms.cursor.value=cursor;uniforms.scale.value=px;
    const offset=phone?.24:.705;
    axis.material.opacity=T.MathUtils.smoothstep(f,.8,1)*.92;
    axis.scale.setScalar(phone?.79:1);
    const floorHeight=phone?1.234:.936;
    axis.position.set(.315,floorHeight-(phone?.022:.027),.137-offset);
    for(let j=0;j<=nz;j++){
      const v=j/nz*f, k=v*v*(3-2*v);
      for(let i=0;i<=nx;i++){
        const u=i/nx,pt=forecast(u,t-sin(v*PI)*1.55);
        const y=.4*(.5-(564-330*pt)/750);
        const z=.681*((572+652*u)/1280-.5);
        const x=.81+sin(.34)*y*(1-k)-.002-.49*v+.063*k*(u-.5);
        const h=.95+cos(.34)*y+.085*sin(v*PI)+((phone?.393:.096)+.202*pt)*k;
        const w=z-offset*k+((phone?.128:.291)*k)*(u-.5);
        const start=index(i,j)*3;positions[start]=x;positions[start+1]=h;positions[start+2]=w;
        if(j===nz){
          const b=6*i;segments[b]=segments[b+3]=x;segments[b+1]=h-(h-floorHeight)*f;segments[b+4]=h;segments[b+2]=segments[b+5]=w;
          if(i===Math.round(cursor*nx))mark.position.set(x,h,w);
        }
      }
    }
    glow.position.copy(mark.position);
    mark.material.opacity=f;pos.needsUpdate=bars.attributes.position.needsUpdate=true;
    return cursor;
  }
  return {object:group,update};
}

