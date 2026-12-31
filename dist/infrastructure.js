import * as T from './vendor/three.module.min.js';

// An inference hall. Cabinet surfaces occlude the scan behind them, and
// every routing endpoint is on a real blade in the corresponding cabinet.
export function createInfrastructure(renderer){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,.1,95);
  const size=new T.Vector2(),focus=new T.Vector3();
  const {sin,cos,PI,abs,min,max,exp}=Math;
  const {smoothstep}=T.MathUtils;
  let seed=72604;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const u={
    t:{value:0},phase:{value:0},res:{value:size},beam:{value:0},targetId:{value:0},
    packet:{value:0},impact:{value:0},spot:{value:new T.Vector3()},
    rect:{value:new T.Vector4()},strength:{value:0}
  };
  const shared=`
    uniform float t,phase,beam,targetId,packet,impact,strength;
    uniform vec2 res;
    uniform vec3 spot;
    uniform vec4 rect;
    float band(vec3 p){
      float d=p.x+.18*p.z-.12*p.y-beam;
      return .32*exp(-d*d*1.1)+.68*exp(-d*d*83.);
    }
    float mask(vec2 q){
        float edge=smoothstep(.0,.41,q.y+.38*q.x);
      float vignette=1.-smoothstep(.23,.77,length(q-vec2(.53,.54)));
      return (.06+.94*edge)*(.17+.83*vignette);
    }
    float hot(float id){return 1.-step(.1,abs(id-targetId));}
    vec3 base=vec3(.004,.005,.011);
    vec3 silver=vec3(.854,.892,1.);
    vec3 blue=vec3(.18,.80,1.);
    vec3 ice=vec3(.72,.96,1.);
    float hash(vec2 p){
      vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
  `;
  const screen=`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,.999,1.);}`;
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthTest:false,depthWrite:false,vertexShader:screen,fragmentShader:shared+`
      varying vec2 q;
      void main(){
        vec2 x=q-vec2(.57,.60);
        x.x+=.07*sin(5.*q.y+t*.14);
        float d=dot(x,x);
        float drape=.68+.24*sin(11.*x.x-4.*x.y+t*.15)+.08*cos(7.*x.y+18.*x.x);
        float mist=exp(-d*8.5)*drape;
        float grain=(hash(gl_FragCoord.xy)-.5)*.013;
        vec3 c=base+mist*vec3(.085,.087,.19)+grain;
        gl_FragColor=vec4(c,1.);
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-8;scene.add(sky);

  // Collect the hall into shared buffers, including all vents, front panels,
  // cooling apertures, latches, LED returns and the fine raised-floor grid.
  const triangles=[],tones=[],edges=[],edgeLight=[],pts=[],returns=[];
  function quad(a,b,c,d,k,id){
    triangles.push(...a,...b,...c,...a,...c,...d);
    for(let n=0;n<6;n++)tones.push(k,id);
  }
  function rule(a,b,k=.7,id=-1){edges.push(...a,...b);edgeLight.push(k,id,k,id)}
  function sample(x,y,z,k,r,id=-1,kind=0){pts.push(x,y,z);returns.push(k,r,id,kind)}
  function box(x,y,z,w,h,d,k,id=-1,outline=0){
    const l=x-w/2,r=x+w/2,b=y-h/2,a=y+h/2,f=z+d/2,n=z-d/2;
    const A=[l,b,n],B=[r,b,n],C=[r,b,f],D=[l,b,f];
    const E=[l,a,n],F=[r,a,n],G=[r,a,f],H=[l,a,f];
    quad(D,C,G,H,k*.77,id);quad(B,A,E,F,k*.51,id);quad(A,D,H,E,k*.7,id);
    quad(C,B,F,G,k*.48,id);quad(H,G,F,E,k*1.45,id);
    if(outline){
      rule(H,G,outline,id);rule(G,F,outline*.81,id);rule(F,E,outline*.83,id);rule(E,H,outline*.74,id);
      rule(H,D,outline,id);rule(G,C,outline,id);rule(E,A,outline*.56,id);rule(F,B,outline*.69,id);
      rule(D,C,outline*.65,id);rule(A,D,outline*.48,id);rule(B,C,outline*.45,id);
    }
  }
  function circle(x,y,z,r,k,id){
    for(let i=0;i<24;i++){
      let a=PI*i/12,b=PI*(i+1)/12;
      rule([x+r*cos(a),y,z+r*sin(a)],[x+r*cos(b),y,z+r*sin(b)],k,id);
    }
  }
  // The floor dissolves into a denser silver cloud along the perimeter.
  for(let j=0;j<210;j++)for(let i=0;i<295;i++){
    const x=(i-147)*.077+rnd()*.035,z=(j-101)*.077+rnd()*.036;
    const field=exp(-((x*.098)**4+(z*.137)**4));
    const rails=abs(x*.5-Math.round(x*.5))<.026||abs(z*.5-Math.round(z*.5))<.023;
    const rim=max(0,min(1,max(abs(x)-5.6,abs(z)-4.15)*.4));
    const drift=.38+.31*cos(.55*z+1.2*x)+.29*sin(1.9*z-.8*x);
    const y=-.025-rnd()*.019+rim*(.88*drift+.3*sin(x*1.84+z)+rnd()*.28);
    sample(x,y,z,field*(.076+rnd()**3*.53+(rails?.18:0)+drift*.26),1.12+rnd()*1.46,-1,0);
  }
  for(let i=-6;i<=6;i++)rule([i,-.015,-4.5],[i,-.015,4.5],.087);
  for(let i=-4;i<=4;i++)rule([-6,-.015,i],[6,-.015,i],.087);
  for(let i=0;i<4100;i++){
    const x=(rnd()-.5)*22,y=rnd()**2*7,z=(rnd()-.5)*12;
    sample(x,y,z,.032+.25*rnd()**2,.7+rnd()*1.3,-1,1);
  }
  // Fainter returns from the two long overhead cable trays and suspended
  // conduits. Their samples trail off at the ends of the visible aisle.
  for(const row of [-2.09,.56]){
    const back=row-.94;
    for(let i=0;i<7800;i++){
      const x=(rnd()-.5)*16;
      const z=back+(rnd()-.5)*.39;
      const y=2.90+rnd()*.12+.023*cos(x*4.4);
      const intensity=smoothstep(abs(x),.65,1.68)*(1-smoothstep(abs(x),4.3,7.7));
      sample(x,y,z,(.07+.37*rnd()**3)*intensity,.88+rnd()*.83,-1,2);
    }
    for(const side of [-1,1]){
      for(let line=0;line<4;line++){
        const z=back-.15+line*.1;
        rule([side*1.1,2.97,z],[side*4.58,2.97,z],.23);
      }
      for(let i=0;i<3;i++){
        const x=side*(1.54+1.17*i);
        for(let j=0;j<4;j++){
          let start;
          for(let k=0;k<10;k++){
            const f=k/9;
            const end=[x+j*.04,.34*cos(f*PI*.5)+2.64,back+.36*sin(f*PI*.5)+j*.018];
            if(start)rule(start,end,.275);
            start=end;
          }
        }
      }
    }
  }
  const racks=[];
  function cabinet(x,z,id){
    const f=z+.65;
    racks.push({x,z,id,front:f,port:1.66});
    box(x,.07,z,1.08,.14,1.35,.095,id,.35);
    box(x,1.37,z,1.024,2.48,1.28,.077,id,.62);
    // The front uprights stand proud of each of the fourteen blade slots.
    for(let s of [-1,1]){
      box(x+s*.49,1.4,f,.061,2.51,.09,.16,id,.41);
      const xx=x+s*.514;
      for(let i=0;i<19;i++)for(let j=0;j<40;j++){
        const zz=z-.59+.065*i,yy=.17+j*.061;
        const sheen=.11+.22*cos(zz*6+x*3+yy*.4)**2;
        sample(xx,yy,zz,sheen*(.34+.91*rnd()),.84+rnd()*.6,id,2);
      }
      for(let i=0;i<5;i++)rule([xx,.26+i*.53,z-.56],[xx,.26+i*.53,z+.56],.12,id);
      rule([xx,.21,z+.48],[xx,2.57,z+.48],.33,id);
      rule([xx,.21,z-.45],[xx,2.57,z-.45],.26,id);
    }
    for(let i=0;i<14;i++){
      const y=.26+i*.163;
      box(x,y,f,.906,.134,.075,i%4===0?.137:.092,id);
      const front=f+.041;
      rule([x-.45,y+.066,front],[x+.45,y+.066,front],i%4===1?.58:.35,id);
      for(let j=0;j<11;j++){
        const a=x-.335+j*.042;
        rule([a,y-.039,front],[a,y+.038,front],.18+rnd()*.2,id);
      }
      for(let j=0;j<5;j++)sample(x+.172+j*.048,y,front+.009,.35+.6*rnd(),1.08+rnd()*.86,id,3);
      for(let s of [-1,1])rule([x+s*.425,y-.043,front],[x+s*.425,y+.043,front],.56,id);
    }
    box(x,2.588,z,1.056,.11,1.34,.11,id,.72);
    for(let i=0;i<18;i++)for(let j=0;j<22;j++){
      sample(x-.491+i*.057,2.645,z-.592+j*.057,.22+.37*rnd(),.86+rnd()*.5,id,2);
    }
    for(let s of [-1,1]){
      const cz=z+s*.295;
      circle(x,2.651,cz,.24,.55,id);circle(x,2.652,cz,.184,.32,id);circle(x,2.654,cz,.069,.53,id);
      for(let i=0;i<7;i++){
        const a=2*PI*i/7;
        rule([x+.072*cos(a),2.65,cz+.072*sin(a)],[x+.176*cos(a+.56),2.65,cz+.176*sin(a+.56)],.41,id);
      }
    }
  }
  for(const z of [-2.09,.56])for(const side of [-1,1])for(let i=0;i<3;i++)cabinet(side*(1.54+1.17*i),z,racks.length);
  // Incoming requests meet a shallow switch at the end of the central aisle.
  for(let j=0;j<3;j++){
    const y=.085+j*.17;
    box(0,y,2.76,1.44,.145,.86,.118,-2,.65);
    for(let k=0;k<16;k++)sample(-.609+k*.081,y,3.198,.9,1.85,-2,3);
    for(let s of [-1,1])rule([s*.73,y,2.46],[s*.73,y,3.06],.4);
  }
  for(let i=0;i<11;i++)rule([-.56+i*.109,.503,2.51],[-.56+i*.109,.503,3],.36,-2);
  for(let s of [-1,1])for(let r=0;r<2;r++){
    const z=1.8-2.65*r;
    for(const d of [-.076,.076]){
      rule([s*(.18+r*.24)+d,.02,2.35],[s*(.18+r*.24)+d,.02,z],.33);
      rule([s*(.18+r*.24)+d,.02,z],[s*4.14,.02,z],.33);
    }
  }
  function geometry(vertices,data,name,width){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute(name,new T.Float32BufferAttribute(data,width));
    return geo;
  }
  const vertex=`
    attribute vec2 tone;varying vec2 shade;varying vec3 point;
    void main(){shade=tone;point=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `;
  const face=new T.Mesh(geometry(triangles,tones,'tone',2),new T.ShaderMaterial({
    side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.25,polygonOffsetUnits:1.1,
    uniforms:u,vertexShader:vertex,fragmentShader:shared+`
    varying vec2 shade;varying vec3 point;
    void main(){
      vec2 q=gl_FragCoord.xy/res;
      float gate=hot(shade.y)*strength;
      float reading=band(point);
      float led=exp(-40.*pow(abs(point.y-1.66),2.));
      float k=shade.x*(.6+.4*point.y/2.66)+.025*hash(gl_FragCoord.xy);
      vec3 color=vec3(.64,.72,.98)*k+blue*(.075*reading+.037*gate);
      color+=gate*blue*led*(.11+.25*impact);
      color+=gate*vec3(.015,.057,.09)*exp(-pow(abs(point.y-2.64),2.)*12.);
      gl_FragColor=vec4(base+color*mask(q),1.);
    }`
  }));
  scene.add(face);
  const lines=new T.LineSegments(geometry(edges,edgeLight,'tone',2),new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:vertex,fragmentShader:shared+`
      varying vec2 shade;varying vec3 point;
      void main(){
        float focus=hot(shade.y)*strength;
        vec2 uv=gl_FragCoord.xy/res;
        float light=shade.x*(.88+.18*sin(1.7*point.x+.6*point.z));
        vec3 tone=mix(silver,blue,.75*focus+.25*band(point));
        gl_FragColor=vec4(tone*light*(1.+.48*focus+.44*band(point))*mask(uv),1.);
      }`
  }));
  lines.renderOrder=1;scene.add(lines);
  const dust=new T.Points(geometry(pts,returns,'info',4),new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:shared+`
      attribute vec4 info;varying vec3 rgb;
      void main(){
        vec3 pt=position;
        float noise=hash(pt.xz+pt.y*3.);
        if(info.w==1.){pt.x+=.08*cos(t*.25+pt.z);pt.y+=.15*sin(t*.4+pt.x);}
        vec4 eye=modelViewMatrix*vec4(pt,1.);
        gl_Position=projectionMatrix*eye;
        float s=band(pt),focus=hot(info.z)*strength;
        float scale=clamp(res.y/820.,.79,1.8)*clamp(21./-eye.z,.67,1.32);
        float lum=info.x;
        vec3 tint=mix(vec3(.37,.41,.69),silver,smoothstep(.1,.5,lum));
        if(info.w==3.){
          float on=step(.5,fract(noise*5.+floor(t*(.8+noise))*.28));
          lum*=.28+.78*on+focus*.69;
          tint=mix(silver,blue,.44+focus*.51);
        }
        float radial=length(pt.xz-vec2(0.,2.77));
        float wave=fract(radial*.112-t*.26);
        float pulse=.6*(1.-smoothstep(.0,.066,wave));
        float local=exp(-radial*radial*.77);
        lum*=.92+.11*cos(t*.42+noise*4.)+s*1.9+pulse+.61*focus+local*.57;
        gl_PointSize=max(1.,scale*info.y*(1.+s*.45+focus*.4));
        rgb=lum*mix(tint,blue,min(1.,s*.78+.54*focus+local*.64));
      }`,
    fragmentShader:shared+`
      varying vec3 rgb;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(rgb*mask(gl_FragCoord.xy/res),1.-smoothstep(.24,.54,r));
      }`
  }));
  dust.renderOrder=2;scene.add(dust);
  triangles.length=tones.length=edges.length=edgeLight.length=pts.length=returns.length=0;

  // The phase of a packet follows distance along an actual 3D cable run.
  // At the selected port, the outbound wave turns into a white reply.
  const flows=[],flowData=[],glints=[],glintInfo=[];
  function fibre(points,id,bias){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),false,'centripetal');
    const count=id===-2?160:260;
    curve.getSpacedPoints(count).forEach((a,i)=>{
      flows.push(a.x,a.y,a.z);flowData.push(i/count,id,bias);
      if(i%4===0){
        glints.push(a.x,a.y,a.z);glintInfo.push(i/count,id,bias);
      }
    });
  }
  for(let i=-2;i<=2;i++){
    const x=i*.15;
    fibre([[x-.38,.08,8],[x-.31,.16,6.3],[x,.23,5.4],[x,.29,3.5],[x,.42,3.2]],-2,(i+2)*.17);
  }
  for(const rack of racks){
    const {x,front,id,port}=rack,side=Math.sign(x);
    const a=side*(front<0?.41:.18),z=front+.58;
    fibre([
      [a,.52,2.44],[a,.53,2.24],[a,.34,z+.19],[a+side*.13,.32,z],
      [x-side*.18,.32,z],[x,.38,z-.052],[x,port-.22,front+.23],[x,port,front+.055]
    ],id,(id*.381)%1);
  }
  const pathways=new T.Points(geometry(flows,flowData,'pathInfo',3),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:shared+`
      attribute vec3 pathInfo;varying vec3 tint;varying float power;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*eye;
        float s=pathInfo.x,seed=pathInfo.z;
        float mainLine=hot(pathInfo.y),route=pathInfo.y;
        float inbound=fract(.48*t+seed);
        float distanceToHead=fract(inbound-s);
        float dist=abs(s-packet);
        float brightness=exp(-dist*8.);
        float flare=exp(-dist*dist*320.);
        float guide=.32+.72*exp(-distanceToHead*17.);
        float radius=1.;
        if(route<0.){
          power=guide*smoothstep(.12,.69,s);
          tint=mix(blue,ice,s);
          radius=1.85+3.4*exp(-distanceToHead*44.);
        }else{
          float activePower=(.45+.24*step(s,packet)+.51*brightness+.69*flare)*strength;
          power=mix(guide*.35,activePower,mainLine);
          tint=mix(vec3(.38,.67,.96),mix(blue,ice,step(.6,phase)),mainLine);
          radius=mix(1.47,2.43+1.12*brightness+3.8*flare,mainLine);
        }
        gl_PointSize=max(1.,radius*clamp(res.y/850.,.76,2.)*clamp(17./-eye.z,.65,1.44));
      }`,
    fragmentShader:shared+`
      varying vec3 tint;varying float power;
      void main(){
        float a=1.-smoothstep(.16,.55,length(gl_PointCoord-.5));
        gl_FragColor=vec4(tint*mask(gl_FragCoord.xy/res),power*a);
      }`
  }));
  pathways.renderOrder=3;scene.add(pathways);
  const flashes=new T.Points(geometry(glints,glintInfo,'parameters',3),new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:shared+`
      attribute vec3 parameters;
      varying float intensity;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*eye;
        float s=parameters.x;
        float pulse=exp(-abs(s-packet)*14.);
        float fade=hot(parameters.y)*strength;
        intensity=fade*(.13+pulse);
        if(parameters.y<0.){
          float dist=fract(.48*t+parameters.z-s);
          intensity=smoothstep(.12,.69,s)*(.076+exp(-dist*26.)*.92);
        }
        gl_PointSize=(15.+26.*intensity)*clamp(res.y/860.,.7,2.)*clamp(16./-eye.z,.48,1.38);
      }`,
    fragmentShader:shared+`
      varying float intensity;
      void main(){
        float halo=pow(max(0.,1.-2.*length(gl_PointCoord-.5)),2.);
        gl_FragColor=vec4(vec3(.122,.60,1.)*intensity*.49*mask(gl_FragCoord.xy/res),halo);
      }`
  }));
  flashes.renderOrder=4;scene.add(flashes);

  // A screen-space scanner fitted to the projected corners of the cabinet.
  const overlay=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,transparent:true,
    vertexShader:screen,fragmentShader:shared+`
      varying vec2 q;
      void main(){
        vec2 v=q*res;
        vec2 lo=rect.xy, hi=rect.zw, extent=hi-lo;
        vec2 d=min(v-lo,hi-v);
        float sz=clamp(res.y/920.,.78,1.78);
        float lengthOfCorner=min(19.*sz,.23*extent.x);
        float edge=min(d.x,d.y);
        float corner=1.-smoothstep(lengthOfCorner,lengthOfCorner+sz,max(d.x,d.y));
        float outline=(1.-smoothstep(.4*sz,1.5*sz,abs(edge)));
        float lock=outline*(.175+.79*corner);
        float halo=exp(-abs(edge)*.23/sz)*(.12+.18*corner);
        float sweepY=mix(hi.y,lo.y,smoothstep(.12,.7,phase));
        float lum=exp(-abs(v.y-sweepY)/sz*1.08)*smoothstep(.0,2.,edge);
        float sweep=lum*smoothstep(.1,.28,phase)*(1.-smoothstep(.55,.74,phase));
        float charge=exp(-length((v-spot.xy)/vec2(34.,24.))/sz);
        float mist=exp(-max(-edge,0.)*.048/sz);
        vec3 color=(ice*lock+blue*(halo+sweep*.82+.042*mist)+blue*impact*charge*.95)*strength;
        float vignette=mask(q);
        gl_FragColor=vec4(color*vignette,1.);
      }`
  }));
  overlay.frustumCulled=false;overlay.renderOrder=5;scene.add(overlay);

  // The destination follows both the time-based routing sequence and the
  // scroll-driven camera. The array order alternates the two banks of racks.
  const destinations=[7,9,0,11,6,3,10,8,1,6,4,9];
  const project = new T.Vector3();
  let previousCycle=-1,selected;
  return (p,t,aspect,mouseX=0,mouseY=0)=>{
    const phone=aspect<.91;
    p=max(0,min(1,p));
    const transition=smoothstep(p,0,1),approach=sin(PI*p);
    const turn=-.65+1.29*transition+.034*sin(.27*t)+.07*mouseX;
    const pitch=.76-.24*approach+.075*p+.037*mouseY;
    const distance=max(17.35-2.18*approach,(18.72+.48*cos(transition*2*PI))/aspect);
    focus.set(0,.91+.28*approach,.06+.49*approach);
    camera.position.set(distance*cos(pitch)*sin(turn),distance*sin(pitch),distance*cos(pitch)*cos(turn)).add(focus);
    camera.lookAt(focus);camera.aspect=aspect;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8]-=phone?0:.14;
    camera.projectionMatrix.elements[9]-=phone?.19:.148;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    renderer.getDrawingBufferSize(size);
    const cycle=t*.35+p*1.15+.13;
    const elapsed=cycle-Math.floor(cycle);
    // A packet keeps its destination as the viewer changes perspective.
    if(previousCycle!==Math.floor(cycle)){
      previousCycle=Math.floor(cycle);
      const next=destinations[previousCycle%destinations.length];
      selected=racks[next<6 && pitch<.7?next+6:next];
    }
    u.t.value=t;u.phase.value=elapsed;
    u.beam.value=-7+14*((.139*t+.55*p+.13)%1);
    u.targetId.value=selected.id;
    u.strength.value=smoothstep(elapsed,.012,.15)*(1-smoothstep(elapsed,.87,1));
    u.packet.value=smoothstep(elapsed,.05,.47)*(1-smoothstep(elapsed,.64,.96));
    u.impact.value=smoothstep(elapsed,.345,.49)*(1-smoothstep(elapsed,.62,.77));
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    const {x,z,front,port}=selected;
    for(const sx of [-.55,.55])for(const sy of [0,2.65])for(const sz of [-.68,.68]){
      project.set(x+sx,sy,z+sz).project(camera);
      const xx=(project.x+1)*.5*size.x,yy=(project.y+1)*.5*size.y;
      x0=min(x0,xx);x1=max(x1,xx);y0=min(y0,yy);y1=max(y1,yy);
    }
    const pad=max(3,size.y*.0055);
    u.rect.value.set(x0-pad,y0-pad,x1+pad,y1+pad);
    project.set(x,port,front+.056).project(camera);
    u.spot.value.set((project.x+1)*size.x*.5,(project.y+1)*size.y*.5,0);
    renderer.render(scene,camera);
  };
}
