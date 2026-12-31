import * as T from './vendor/three.module.min.js';

// The station's near edge runs along +Z. The screen, keyboard and case use
// the same physical units as the desk. No lights are added to the room.
export function createNotebook(displayTexture) {
  const object=new T.Group();
  const {PI,sin,cos,abs,max,min,sqrt}=Math;
  const c=cos(.34),s=sin(.34);
  const lid=(u,v,d)=>[.81+s*v-c*d,.95+c*v+s*d,u];
  const deck=(u,v,d)=>[v,d,u];
  const black=0, shell=1, silver=2, lip=3, glass=4, pad=5, key=6, paint=7,
    speaker=8, port=9, camera=10, glint=11, keys=12, seam=13, grill=14;
  const coords=[],finish=[],tex=[],indices=[],dust=[];
  const uniforms={solid:{value:1},detail:{value:0},clock:{value:0},px:{value:1},scan:{value:0}};
  const image=typeof OffscreenCanvas==='function'
    ?new OffscreenCanvas(1536,640):document.createElement('canvas');
  image.width=1536;image.height=640;
  const ink=image.getContext('2d');
  ink.fillStyle='white';
  ink.textAlign='center';
  ink.textBaseline='middle';
  let seed=27126,glyphs=0;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const vertex=(p,m,u=0,v=0)=>{
    coords.push(...p);finish.push(m);tex.push(u,v);return finish.length-1;
  };
  // Each cross-section is a rounded rectangle. The changing inset around
  // the perimeter cuts both the rolled edges and the polished chamfers.
  function loop(x,y,w,h,r,n,fn){
    const points=[];
    r=min(r,w*.5,h*.5);
    for(let i=0;i<4;i++){
      const cx=x+(w*.5-r)*(i===0||i===3?1:-1);
      const cy=y+(h*.5-r)*(i<2?1:-1);
      for(let j=0;j<=n;j++){
        const angle=(i+j/n)*PI*.5;
        points.push(fn(cx+cos(angle)*r,cy+sin(angle)*r));
      }
    }
    return points;
  }
  function connect(A,B,m){
    const a=A.map(p=>vertex(p,m)),b=B.map(p=>vertex(p,m));
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      indices.push(a[i],a[j],b[j],a[i],b[j],b[i]);
    }
  }
  function cap(ring,m,uv){
    const run=ring.map((p,k)=>vertex(p,m,...(uv?uv[k]:[0,0])));
    for(let i=2;i<run.length;i++)indices.push(run[0],run[i-1],run[i]);
  }
  function plate(P,x,y,w,h,r,profile,top,n=7,code=-1){
    let last,uv;
    for(const [z,k,m] of profile){
      uv=code>=0?[]:null;
      const ring=loop(x,y,w-k*2,h-k*2,max(.00012,r-k),n,(a,b)=>{
        if(uv)uv.push([((code%16)+.5+(a-x)/w)/16,1-((code>>4)+.5-(b-y)/h)/8]);
        return P(a,b,z);
      });
      if(P===chassis){
        const contour=Array.from({length:25},(_,j)=>P((j-12)*.010,y-h*.5+k,z));
        ring.splice(3*(n+1),0,...contour);
      }
      if(last)connect(last,ring,m);
      else cap(ring,black);
      last=ring;
    }
    if(P===chassis){
      const center=vertex(P(x,y,profile.at(-1)[0]),top);
      const edges=last.map(p=>vertex(p,top));
      edges.forEach((i,j)=>indices.push(center,i,edges[(j+1)%edges.length]));
    }else cap(last,top,uv);
  }
  function disc(P,x,y,r,d,h,m,n=22){
    const ring=z=>Array.from({length:n},(_,k)=>P(x+r*cos(2*PI*k/n),y+r*sin(2*PI*k/n),z));
    const rim=ring(h);connect(ring(d),rim,m);cap(rim,m);
  }
  function slab(P,x,y,w,h,r,d,z,m,n=4){
    plate(P,x,y,w,h,r,[[d,0],[z,0,m]],m,n);
  }
  function chassis(u,v,d){
    // Sculpt a shallow crescent for the fingertip grip.
    const gap=max(0,1-(u/.117)**2);
    return [v+.0065*gap**2*max(0,1-(v-.275)/.027)*max(0,(d-.739)/.014),d,u];
  }
  // Full-width body surface, seam, machined edge, and satin upper deck.
  plate(chassis,0,.522,.718,.494,.026,[
    [.7308,.011],[.7319,.006,shell],[.7344,.002,shell],[.737,.0008,shell],
    [.738,.0006,seam],[.739,0,silver],[.7508,0,shell],
    [.7519,.00042,lip],[.7527,.00136,silver],[.753,.0025,silver]
  ],silver,12);
  for(const side of [-1,1]){
    for(const x of [.337,.713])
      disc(deck,side*.293,x,.026,.72855,.7314,black,16);
    const wall=(u,v,d)=>[u,v,side*(.359+d)];
    for(const x of [.694,.648]){
      slab(wall,x,.7446,.028,.009,.0043,-.0004,.00027,lip);
      slab(wall,x,.7446,.025,.0067,.0031,.00028,.00059,black);
      slab(wall,x,.7446,.016,.0016,.0007,.00061,.00081,port);
    }
    disc(wall,.597,.7446,.0059,.0001,.00046,lip);
    disc(wall,.597,.7446,.0046,.0005,.00075,black);
    slab(deck,side*.331,.581,.027,.225,.005,.75304,.75321,speaker);
    const hinge=(x,y,z)=>[x,y,side*z];
    disc(hinge,.747,.752,.0107,.205,.308,black,26);
    disc(hinge,.747,.752,.011,.305,.316,lip,26);
    disc(hinge,.747,.752,.0095,.316,.321,shell,22);
  }

  slab(deck,0,.727,.432,.015,.004,.753,.7534,grill);
  // Trackpad with a hairline gasket, polished perimeter and matte glass.
  plate(deck,0,.362,.289,.138,.012,[
    [.75304,0],[.75326,.0009,seam],[.75354,.0017,lip],[.75365,.0026,shell]
  ],pad,10);
  // The key bed is one dark well. The individual island keys have a slight
  // overhang and a fine grey bevel. Legends use a shared mipmapped atlas.
  plate(deck,0,.581,.608,.251,.013,[
    [.75305,0],[.75337,.0015,shell],[.75363,.0035,seam]
  ],keys,9);
  const layouts=[
    ['esc','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','◉'],
    ['~','1','2','3','4','5','6','7','8','9','0','-','=','delete:2'],
    ['tab:1.5','Q','W','E','R','T','Y','U','I','O','P','[',']','\\:1.5'],
    ['caps:1.85','A','S','D','F','G','H','J','K','L',';','’','return:2.15'],
    ['shift:2.28','Z','X','C','V','B','N','M',',','.','/','shift:2.72'],
    ['fn','ctrl','opt:1.25','cmd:1.3',':5.4','cmd:1.3','opt:1.25','←','↑','→']
  ];
  function keycap(u,v,w,h,label){
    const code=glyphs++;
    const cx=(code%16)*96+48,cy=(code>>4)*80+40;
    ink.save();
    ink.translate(cx,cy);
    ink.scale(h/w,1);
    ink.font=(label.length>1?'500 21px':'500 28px')+' Arial, sans-serif';
    ink.fillText(label,0,.5);
    ink.restore();
    plate(deck,u,v,w,h,.005,[
      [.75367,.00037],[.75565,0,black],[.7589,.0007,seam],
      [.7602,.0015,paint],[.7607,.0027,key]
    ],key,3,code);
    if(label==='F'||label==='J')
      slab(deck,u,v-.011,.0105,.0016,.0007,.76065,.76096,paint,2);
    if(label==='caps')disc(deck,u-.024,v+.009,.0015,.7608,.761,glint,9);
  }
  for(const [j,row] of layouts.entries()){
    let u=-.295;
    const v=j===0?.685:.649-(j-1)*.0409;
    const units=row.map(str=>Number(str.split(':')[1])||1);
    const pitch=.59/units.reduce((a,b)=>a+b,0);
    row.forEach((keyName,i)=>{
      const length=units[i]*pitch,label=keyName.split(':')[0];
      if(label==='↑'){
        for(const dir of [-1,1])keycap(u+length*.5,v+dir*.010,length-.0037,.017,dir>0?'↑':'↓');
      }else keycap(u+length*.5,v,length-.0037,j===0?.0265:.0368,label);
      u+=length;
    });
  }
  // A 19.48° hinge. All lid dimensions are relative to the active area.
  plate(lid,0,.0008,.712,.429,.020,[
    [-.0155,.008],[-.0146,.0036,shell],[-.0128,.0014,shell],
    [-.0098,0,silver],[-.004,0,shell],[-.0026,.0006,lip],
    [-.0021,.0014,lip],[-.00177,.0022,seam]
  ],glass,14);
  slab(lid,0,0,.683,.402,.0095,-.00167,-.00076,black,10);
  disc(lid,0,.207,.00425,-.00175,-.00082,port);
  disc(lid,0,.207,.00331,-.0008,-.00046,black);
  disc(lid,0,.207,.00194,-.0004,-.00021,camera);
  disc(lid,-.00057,.2079,.00063,-.0002,.00008,glint,12);
  for(const sign of [-1,1])disc(lid,.016*sign,.207,.001,-.0012,-.00068,black,12);
  // Sparse surface returns appear only in the scanned office.
  const a=new T.Vector3(),b=new T.Vector3(),q=new T.Vector3(),n=new T.Vector3();
  for(let i=0;i<indices.length;i+=3){
    const index=indices[i];
    a.fromArray(coords,index*3);
    b.fromArray(coords,indices[i+1]*3).sub(a);
    q.fromArray(coords,indices[i+2]*3).sub(a);
    const area=.5*n.crossVectors(b,q).length();
    if(finish[index]===glass||finish[index]===black)continue;
    const count=Math.floor(area*4700+rand());
    for(let j=0;j<count;j++){
      const k=sqrt(rand()),v=k*rand(),u=k-v;
      dust.push(a.x+u*b.x+v*q.x,a.y+u*b.y+v*q.y,a.z+u*b.z+v*q.z);
    }
  }
  const make=(xyz,idx=[],uv=[])=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(idx.length)g.setIndex(idx);
    return g;
  };
  const shellGeometry=make(coords,indices,tex);
  shellGeometry.setAttribute('finish',new T.Float32BufferAttribute(finish,1));
  const legends=new T.CanvasTexture(image);
  legends.anisotropy=4;
  uniforms.legendMap={value:legends};
  uniforms.panelMap={value:displayTexture};
  const metal=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms,
    vertexShader:`
      attribute float finish;
      varying vec3 p,eye;
      varying vec2 atlas;
      varying float materialId;
      void main(){
        p=position;atlas=uv;materialId=finish;
        vec4 world=modelMatrix*vec4(p,1.);
        eye=(cameraPosition-world.xyz)*mat3(modelMatrix);
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying vec3 p,eye;
      varying vec2 atlas;
      varying float materialId;
      uniform sampler2D legendMap;
      uniform float detail,solid,clock,scan;
      uniform sampler2D panelMap;
      float band(float x,float w){float a=x/w;return exp(-a*a);}
      float insetLine(vec2 point,vec2 halfSize,float radius,float width){
        vec2 d=abs(point)-halfSize+radius;
        float dist=length(max(d,0.))+min(0.,max(d.x,d.y))-radius;
        float w=max(width,.66*fwidth(dist));
        return band(dist,w)*width/w;
      }
      // Brushing follows the width of the sheet. Fade both scales before
      // sub-pixel grooves start scintillating on the way down to the desk.
      float brush(vec2 xy){
        vec2 a=xy*vec2(436.,22.);
        vec2 b=xy*vec2(1190.,51.);
        float first=fract(52.982*fract(dot(floor(a),vec2(.06711,.00584))))-.5;
        float fine=fract(52.982*fract(dot(floor(b),vec2(.06711,.00584))))-.5;
        float width=fwidth(xy.x);
        return .018*first*(1.-smoothstep(.65,2.,436.*width))
              +.019*fine*(1.-smoothstep(.75,2.1,1190.*width));
      }
      // A rough, perspective-correct reflection of the actual display.
      // The ray is intersected with the same 19.48-degree plane as the lid.
      vec3 reflectedScreen(vec3 ray,float blur){
        vec2 normal=vec2(-.942755,.333487);
        vec3 offset=p-vec3(.81,.95,0.);
        float cosine=-dot(ray.xy,normal);
        float depth=dot(offset.xy,normal)/max(.05,cosine);
        vec3 hit=offset+depth*ray;
        vec2 surface=vec2(hit.z,dot(hit.xy,vec2(normal.y,-normal.x)))/vec2(.681,.4);
        vec2 inside=1.-smoothstep(vec2(.36),vec2(.59),abs(surface));
        float mask=inside.x*inside.y*smoothstep(.01,.13,depth)*smoothstep(.04,.33,cosine);
        vec3 glow=texture2D(panelMap,clamp(surface+.5,.048,.952),blur).rgb;
        return sqrt(max(glow,vec3(0.)))*mask;
      }
      void main(){
        vec3 V=normalize(eye);
        vec3 N=normalize(cross(dFdx(p),dFdy(p)));
        vec3 R=reflect(-V,N);
        float nv=clamp(dot(V,N),0.,1.);
        float edge=(1.-nv)*(1.-nv)*(1.-nv);
        float up=max(N.y,0.);
        int kind=int(materialId+.5);
        // Static softboxes in local space move across the bevels as the
        // camera turns. Their reflections narrow on polished edges.
        vec3 ice=vec3(.62,.86,1.);
        vec3 blue=vec3(.11,.52,.91);
        vec3 violet=vec3(.48,.28,.90);
        float across=p.z+R.z*.095+.43*(p.x-.42);
        float keyLight=band(across+.19,.174);
        float kicker=band(across-.31,.100);
        float strip=band(R.z-.26*R.x-.50,.088);
        float wall=band(R.z+.58*R.x+.115,.18);
        float face=.46+.41*up+.17*max(0.,N.z)-.13*N.x;
        float rim=.15+.64*keyLight+.38*kicker+.33*strip+.25*wall;
        float brushed=brush(p.xz);
        vec3 white=vec3(.91,.952,1.);
        // Follow the workbench inspection cursor. The reflected strip
        // softens near both ends of the pass before the graph rolls over.
        float gate=smoothstep(0.,.07,min(scan,1.-scan));
        float x=p.z+.26*(p.x-.568)-.86*(scan-.5);
        float pass=band(x,.084)*gate;
        float hairline=band(x,.012)*gate;
        float pulse=.78+.22*sin(clock*.817);
        float light=smoothstep(.313,.741,p.x);
        float fall=1.-smoothstep(.165,.434,abs(p.z));
        vec3 panel=mix(violet,blue,smoothstep(-.24,.04,p.z));
        panel=mix(panel,violet,smoothstep(.10,.35,p.z)*.85);
        vec3 spill=panel*light*(.52+.48*fall)*pulse;
        vec3 silver=vec3(.15,.18,.23)+ice*(.58*rim+.31*edge);
        // The cyan projection above the left bank appears as a long
        // softbox in the top finish and a sharp glint in the cut edge.
        float streak=p.z+.19+.31*R.z+.36*(p.x-.48)+.10*sin(clock*.75);
        vec3 bounce=vec3(.15,.77,.88)*detail;
        silver+=bounce*(.38*band(streak,.052)+.16*pass);
        vec3 graphite=vec3(.127,.152,.188)*(.57+.82*keyLight+.47*kicker+.21*wall);
        vec3 rgb=vec3(.012,.017,.032);
        if(kind==1||kind==2||kind==5||kind==8){
          rgb=graphite*face+ice*(.096*edge+.036*strip)+brushed;
          if(kind==1){
            // Satin sidewall and the recessed rim in the palm rest.
            rgb+=ice*(.075*wall+.065*kicker);
            rgb*=.72+.3*up;
            rgb+=ice*(.11+.19*rim)*band(p.y-.7499,.00122);
          }
          if(kind==2&&up<.987)rgb=silver*(.53+.47*face);
          if(kind==2||kind==5||kind==8){
            float well=band(max(0.,.456-p.x),.015)*band(max(0.,abs(p.z)-.302),.012);
            vec3 room=reflectedScreen(R,kind==5?2.65:4.1);
            if(kind==5){
              // Smoked glass is less diffuse than the surrounding metal.
              rgb=graphite*.56+vec3(.006,.012,.023)+ice*(.06*edge+.026*wall);
              rgb+=room*(.32+.22*edge)+brushed*.14;
              float edgePad=insetLine(p.zx-vec2(0.,.362),vec2(.1416,.0661),.009,.00096);
              rgb+=ice*(.17+.31*rim)*edgePad;
            }else{
              rgb+=room*.184*up;
              rgb*=1.-.39*well;
            }
            rgb+=spill*.26*up+ice*pass*.049*up;
            rgb+=bounce*(.060*band(streak,.158)+.023*band(streak,.033))*up;
            // A fine highlight rolls off the upper edge of the titanium.
            float outside=min(min(p.x-.275,.769-p.x),.359-abs(p.z));
            if(kind==2)rgb+=ice*rim*.36*band(outside-.002,.0017);
            if(p.y<.74)rgb*=.24;
          }
        }
        if(kind==3){
          rgb=silver*(.70+.32*rim)+white*(.12*strip+.13*wall);
          if(p.x<.445&&abs(p.z)<.15)rgb*=.45;
        }
        if(kind==4){
          float glare=band(R.z+.43*R.y-.04,.21);
          rgb=vec3(.012,.018,.031)+ice*(.053*glare+.033*edge);
          rgb+=blue*.063*band(p.y-.763,.058);
          float h=dot(p.xy-vec2(.81,.95),vec2(.333487,.942755));
          float glassRim=insetLine(vec2(p.z,h-.0008),vec2(.3534,.2119),.0174,.00112);
          rgb+=glassRim*ice*(.20+.38*rim);
        }
        if(kind==6||kind==7){
          // Low-gloss keycaps catch the screen at a grazing angle. The
          // bright legends and the sculpted lips have separate responses.
          vec3 room=reflectedScreen(R,4.1);
          float trim=1.-smoothstep(.84,.995,N.y);
          float bezel=(kind==7?.78:trim)*(.50+.50*rim);
          rgb=vec3(.034,.042,.062)*(.81+.52*keyLight+.32*strip)+brushed*.22;
          rgb+=spill*(.153+.15*bezel)+room*.12*up;
          rgb+=bounce*(.066+.10*bezel)*band(streak+.078,.126);
          rgb+=ice*(.029*edge+.207*bezel+.024*kicker);
          rgb+=blue*(pass*(.144+.23*bezel)+.083*hairline*bezel);
          if(kind==6){
            float glyph=texture2D(legendMap,atlas).a;
            vec3 legend=mix(vec3(.86,.88,.97),vec3(.61,.945,1.),.44*light+.56*pass);
            rgb=mix(rgb,legend*(.81+.13*detail+.1*pass),min(1.,glyph*1.22));
          }
        }
        if(kind==8||kind==14){
          vec2 f=p.zx/(kind==8?.0037:.0054);
          float holes=kind==8?length(fract(f)-.5):abs(fract(f.x)-.5);
          float aa=max(.01,(kind==8?max(fwidth(f.x),fwidth(f.y)):fwidth(f.x))*.46);
          float ink=1.-smoothstep(.36-aa,.36+aa,holes);
          rgb=mix(rgb,vec3(.007,.012,.021),mix(ink,.46,smoothstep(.49,1.2,aa)));
        }
        if(kind==9)rgb=vec3(.045,.06,.088)+ice*.083*rim;
        if(kind==10)rgb=vec3(.043,.141,.26);
        if(kind==11)rgb=vec3(.68,.92,1.);
        if(kind==12)rgb=vec3(.012,.019,.031)+panel*(.025+.046*light)+blue*(pass*.12+hairline*.06);
        if(kind==13)rgb=vec3(.016,.021,.035)+spill*.042+ice*.034*pass;
        rgb*=.74+.26*detail;
        float level=kind==2?.382:kind==3?.605:kind==1?.235:kind==5?.327:kind==8?.36:.065;
        float sweep=band(p.z-.28*p.x+.17-.85*sin(clock*1.11),.093);
        vec3 signal=vec3(.012,.043,.091)+vec3(.11,.65,.98)*(.26*level+.31*edge+.1*sweep);
        gl_FragColor=vec4(mix(signal,rgb,solid),1.);
      }`
  });
  object.add(new T.Mesh(shellGeometry,metal));

  // The emissive artwork has its own sRGB pass, independent of case lighting.
  const screen=[],screenUV=[],triangles=[];
  loop(0,0,.681,.4,.0082,10,(x,y)=>{
    screen.push(...lid(x,y,0));
    screenUV.push(.5+x/.681,.5+y/.4);
  });
  for(let i=2;i<screen.length/3;i++)triangles.push(0,i-1,i);
  const display=new T.Mesh(make(screen,triangles,screenUV),
    new T.MeshBasicMaterial({map:displayTexture,toneMapped:false}));
  object.add(display);

  const returns=new T.Points(make(dust),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float px,clock;
      varying float intensity;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        intensity=.3+.65*fract(sin(dot(position,vec3(20.,9.,17.)))*4829.);
        gl_PointSize=clamp(px*(1.08+.84*intensity),1.,3.);
        gl_Position=projectionMatrix*view;
        gl_Position.z-=.000012*gl_Position.w;
      }`,
    fragmentShader:`
      uniform float solid;
      varying float intensity;
      void main(){
        float a=1.-smoothstep(.1,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(vec3(.43,.83,1.)*intensity,a*(1.-solid));
      }`
  }));
  object.add(returns);

  const shadow=new T.Mesh(new T.PlaneGeometry(.603,.848),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 st;
      uniform float solid;
      void main(){
        vec2 d=abs(st-.5)*vec2(.603,.848)-vec2(.219,.332);
        float r=length(max(d,0.))-.026;
        gl_FragColor=vec4(.002,.005,.011,solid*(.31*(1.-smoothstep(.0,.054,r))+.56*(1.-smoothstep(-.004,.011,r))));
      }`
  }));
  shadow.rotation.x=-PI/2;
  shadow.position.set(.524,.72895,0);
  object.add(shadow);
  function update(t,arrival,detail,px=1,scan=.5-.5*Math.cos(Math.PI*t*.217)){
    uniforms.solid.value=min(1,max(0,arrival,detail));
    uniforms.detail.value=detail;
    uniforms.clock.value=t;
    uniforms.scan.value=scan;
    uniforms.px.value=px;
    returns.visible=uniforms.solid.value<.995;
    shadow.visible=uniforms.solid.value>.005;
  }
  update(0,1,0,1);
  return {object,update};
}


