import * as T from './vendor/three.module.min.js';

// The river is at y=0. The central viaducts share their vertical alignment,
// but each has its own deck, bearings, piers and opposing stream of traffic.
export function buildBridge(){
  const object=new T.Group(), clock={value:0}, viewport={value:new T.Vector2(1280,720)};
  object.name='Cầu Sài Gòn';
  let seed=784;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tint=(hex,s=1)=>[(hex>>16)*s/255,((hex>>8)&255)*s/255,(hex&255)*s/255];
  const grade=x=>11.15+7.35*Math.cos(x*Math.PI/590);
  const cyan=0x62c9f4,ice=0xc4e1f7,amber=0xffac6c;
  function batch(kind,moving=false,light=false){
    const pos=[],rgb=[],index=[],size=[],motion=[];
    let offset;
    function point(p,c,r=1){
      pos.push(...p);rgb.push(...c);
      if(moving)motion.push(...offset);
      if(kind==='points')size.push(r);
    }
    function quad(a,b,c,d,u,v=u){
      const n=pos.length/3;
      point(a,u);point(b,v);point(c,v);point(d,u);
      index.push(n,n+1,n+2,n,n+2,n+3);
    }
    function line(a,b,c,d=c){point(a,c);point(b,d)}
    function finish(){
      const g=new T.BufferGeometry();
      const attr=(key,array,n=3)=>g.setAttribute(key,new T.Float32BufferAttribute(array,n));
      attr('position',pos);attr('tint',rgb);
      if(moving)attr('route',motion);
      if(kind==='points')attr('diameter',size,1);
      if(index.length)g.setIndex(index);
      const program=new T.ShaderMaterial({
        uniforms:{clock,viewport},
        defines:{FLEET:+moving,SPRITES:+(kind==='points')},
        transparent:light,side:T.DoubleSide,depthWrite:!light,
        blending:light?T.AdditiveBlending:T.NoBlending,
        vertexShader:`
          attribute vec3 tint;
          uniform float clock;
          uniform vec2 viewport;
          varying vec3 radiance;
          #if FLEET
            attribute vec3 route;
          #endif
          #if SPRITES
            attribute float diameter;
            varying float glow;
          #endif
          void main(){
            vec3 p=position;
            radiance=tint;
            #if FLEET
              float x=mod(route.x+clock*route.y,1180.)-590.;
              p.x=x+p.x*sign(route.y);
              p.z+=route.z;
              p.y+=11.15+7.35*cos(p.x*.005324733311);
              radiance*=1.-smoothstep(561.,590.,abs(x));
            #endif
            vec4 q=modelViewMatrix*vec4(p,1.);
            gl_Position=projectionMatrix*q;
            #if SPRITES
              float scale=projectionMatrix[1][1]*viewport.y*.5*length(modelViewMatrix[0].xyz)/max(.1,-q.z);
              glow=step(2.,diameter);
              gl_PointSize=clamp(scale*diameter,1.16+glow*2.3,mix(2.25,38.,glow));
              radiance*=mix(.56,1.,smoothstep(.22,1.34,scale));
              radiance*=mix(.91+.09*sin(position.x*4.09+clock*1.74),1.,glow);
            #endif
          }`,
        fragmentShader:`
          varying vec3 radiance;
          #if SPRITES
            varying float glow;
          #endif
          void main(){
            vec3 col=radiance;
            #if SPRITES
              vec2 d=gl_PointCoord-.5;
              float r=dot(d,d);
              float halo=exp(-r*302.)+.245*exp(-r*68.)+.056*exp(-r*17.);
              col*=mix(1.-smoothstep(.021,.25,r),halo,glow);
            #endif
            gl_FragColor=vec4(col,1.);
          }`
      });
      program.forceSinglePass=true;
      const Type=kind==='points'?T.Points:kind==='lines'?T.LineSegments:T.Mesh;
      const draw=new Type(g,program);
      draw.frustumCulled=!moving;
      draw.renderOrder=light?4:0;
      if(kind==='points')draw.onBeforeRender=r=>r.getDrawingBufferSize(viewport.value);
      object.add(draw);
    }
    return {line,point,quad,finish,route:(x,v,z)=>{offset=[x,v,z]}};
  }
  const concrete=batch('mesh'),steel=batch('lines',false,true),dots=batch('points',false,true);
  const vehicles=batch('mesh',true),beams=batch('mesh',true,true),bulbs=batch('points',true,true);
  const {line}=steel,{point}=dots,{quad}=concrete;
  function pier(x,z,w,d,b,h,color){
    const a=x-w*.5,f=x+w*.5,c=z-d*.5,e=z+d*.5;
    quad([a,b,c],[a,h,c],[a,h,e],[a,b,e],tint(color,.39),tint(color,.94));
    quad([f,b,c],[f,h,c],[f,h,e],[f,b,e],tint(color,.34),tint(color,.74));
    for(const j of [c,e]){
      quad([a,b,j],[a,h,j],[f,h,j],[f,b,j],tint(color,.43),tint(color));
      line([a,b,j],[a,h,j],tint(cyan,.044),tint(ice,.19));
      for(let n=0;n<w*(h-b)*1.9;n++)point([a+random()*w,b+(h-b)*random(),j+(j>z?.05:-.05)],tint(ice,.12+.26*random()),.26);
    }
    quad([a,h,c],[f,h,c],[f,h,e],[a,h,e],tint(color,1.12));
  }
  const supports=[44.6,133.8,199.5];
  for(let i=1;i<=12;i++)supports.push(199.5+i*24.5);
  supports.push(526,558,590);
  const axis=supports.slice().reverse().map(x=>-x).concat(supports);
  for(const side of [-1,1]){
    const center=side*13.25;
    for(const x of axis){
      const h=grade(x),main=Math.abs(x)<200,r=h-(main?4.66:1.96);
      pier(x,center,main?6.7:4,20.6,-1,.96,0x152a41);
      for(const z of [-7,0,7])pier(x,center+z,main?3.2:2,main?3.1:1.89,.95,r-.8,0x2f526c);
      pier(x,center,main?4.7:2.93,21.5,r-.86,r+.024,0x325069);
      point([x,r-.55,center+side*10.83],tint(cyan,.51),8.2);
      if(main)point([x,.95,center+side*10.54],tint(ice,.42),6.2);
    }
    for(let j=1;j<axis.length;j++){
      const left=axis[j-1],right=axis[j],span=right-left,main=span>60,N=main?12:3;
      const thickness=k=>main?3.05+1.61*(2*k/N-1)**2:1.96;
      for(let i=0;i<N;i++){
        const x=left+i*span/N,x2=x+span/N;
        const A=(z,h=0)=>[x,grade(x)+h,center+z*side],B=(z,h=0)=>[x2,grade(x2)+h,center+z*side];
        quad(A(-11.75),B(-11.75),B(11.75),A(11.75),tint(0x091322));
        const a=thickness(i),b=thickness(i+1);
        quad(A(-9.5,-a),B(-9.5,-b),B(9.5,-b),A(9.5,-a),tint(0x030912));
        for(const sign of [-1,1]){
          const edge=11.72*sign,flange=9.5*sign;
          quad(A(edge,-.78),B(edge,-.78),B(edge,.45),A(edge,.45),tint(0x263f58));
          quad(A(edge,-.78),B(edge,-.78),B(flange,-.84),A(flange,-.84),tint(0x12273c));
          quad(A(flange,-.84),B(flange,-.84),B(flange,-b),A(flange,-a),tint(0x1a3249));
          line(A(edge,1.18),B(edge,1.18),tint(ice,.29));
          line(A(edge,-.46),B(edge,-.46),tint(cyan,.27));
          line(A(flange,-a),B(flange,-b),tint(cyan,.12));
        }
        line(A(3.12,.1),B(3.12,.1),tint(0xb2daff,.21));
      }
      for(let i=0;i<Math.round(span*3.6);i++){
        const x=left+random()*span,edge=random()>.5?1:-1;
        point([x,grade(x)-.51+1.86*random(),center+edge*11.79],tint(random()<.84?ice:cyan,.08+.29*random()),.29);
      }
    }
    for(let x=-589;x<589;x+=4){
      const y=grade(x);
      for(const z of [-11.71,11.71]){
        line([x,y+.42,center+z],[x,y+1.22,center+z],tint(ice,.21));
        if((x+589)%24===0)point([x,y+1.22,center+z],tint(cyan,.39),1.3);
      }
      for(const k of [-7.2,-3.76,-.32,6.3,8.85]){
        const z=center+k*side;
        if((x+589)%8===0)line([x,y+.05,z],[x+3.1,grade(x+3.1)+.05,z],tint(ice,.21));
      }
    }
    // Paired curved light standards, pools of light on the pavement.
    for(const dir of [-1,1])for(let i=-13;i<=13;i++){
      const x=i*42+10.5*dir*side;
      const y=grade(x),z=center+dir*10.82,p=(dz,h)=>[x,y+h,z-dir*dz];
      line(p(0,.25),p(0,8.22),tint(ice,.095),tint(ice,.25));
      line(p(0,8.22),p(.68,9.34),tint(ice,.29));
      line(p(.68,9.34),p(2.65,9.57),tint(ice,.4));
      const color=(i+2*side+dir)%9===0?0xffd8b4:ice;
      point(p(2.65,9.57),tint(color,.89),10.5);
      point(p(2.65,9.57),tint(0xeaffff,.54),.88);
      for(let i=0;i<30;i++){
        const s=(random()+random()-1)*9;
        point([x+s,grade(x+s)+.095,z-dir*(random()*8)],tint(color,random()*.15),.41);
      }
    }
    // Chainage in metres, grouped by lane. Fixed lane speeds preserve the
    // long gaps through the wrap, including on both narrow motorcycle lanes.
    const starts=side>0
      ? [[44,384,675,969],[167,519,1012],[101,460,723,1124],[278,632,911],[333,837],[1095]]
      : [[77,301,706,1070],[195,536,871],[130,422,665,993],[249,489,809],[380],[763,1118]];
    const lanes=[-8.92,-5.48,-2.04,1.40,4.71,7.575];
    const speeds=[16.1,14.6,13.5,12.5,10.3,9.6];
    for(let k=0;k<lanes.length;k++){
      const bike=k>=4,v=side*(speeds[k]+.36*side);
      for(const phase of starts[k]){
        const z=center+side*lanes[k];
        for(const b of [vehicles,beams,bulbs])b.route(phase,v,z);
        const w=bike?.29:.93,d=bike?1:1.92+random()*.74,h=bike?.88:1.13+.44*random();
        const body=tint(random()>.32?0x1c3a5a:0x445f78,.52+.45*random());
        vehicles.quad([-d,.79,-w],[d,.79,-w],[d,.79,w],[-d,.79,w],body);
        vehicles.quad([-.62*d,h,-w*.84],[.32*d,h,-w*.84],[.32*d,h,w*.84],[-.62*d,h,w*.84],tint(0x62839e,.16+random()*.36));
        for(const s of [-1,1]){
          vehicles.quad([-d,.25,w*s],[d,.25,w*s],[d,.8,w*s],[-d,.8,w*s],tint(0x153149));
          const x=d*s,b=s===1?d*.32:-d*.62,t=s>0?ice:amber;
          vehicles.quad([x,.8,-w],[b,h,-w*.84],[b,h,w*.84],[x,.8,w],tint(0x122943));
          const gain=(bike?.63:1)*(s>0?1:.72)*(.48+random()*.24);
          for(const u of bike?[0]:[-.71,.71]){
            const zp=u*w;
            bulbs.point([x,.735,zp],tint(t,gain*1.09),bike?3.15:4.36);
            bulbs.point([x,.735,zp],tint(t,.83*gain),.43);
            const length=(s>0?.57:.48)*Math.abs(v)*(.61+random()*.36);
            beams.quad([x,.69,zp-.078],[x-.66*length,.65,zp-.025],[x-.66*length,.65,zp+.025],[x,.69,zp+.078],tint(t,.53*gain),[0,0,0]);
            beams.quad([x,.12,zp-.24],[x+s*length,.12,zp-.81],[x+s*length,.12,zp+.81],[x,.12,zp+.24],tint(t,gain*(s>0?.19:.085)),[0,0,0]);
          }
        }
      }
    }
  }
  for(const b of [concrete,steel,dots,vehicles,beams,bulbs])b.finish();
  return {object,update(t){clock.value=t}};
}

