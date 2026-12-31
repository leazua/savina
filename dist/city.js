import * as T from './vendor/three.module.min.js';
const {sin,cos,PI,max,min,abs,hypot,pow,exp}=Math;
const ramp=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
const mix=T.MathUtils.lerp, tau=PI*2;

// The same metre-scale survey can be placed in a distant office view.
// The hidden surface pass only rejects rays on the back of each building.
export function district(backdrop=false,landmark=false){
  const root=new T.Group(),rooftops=[];
  const uniforms={clock:{value:0},beam:{value:-100},gain:{value:backdrop?.74:1},
    predict:{value:0},pixel:{value:1},narrow:{value:0},dive:{value:0}};
  let seed=1997;
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const jitter=()=>random()-.5;
  const fog=[],trail=[],mask=[];
  let survey=new Float32Array((backdrop?140000:355000)*7),count=0;
  function hit(x,y,z,power,hue=.2,size=1){
    if(count+7>survey.length){
      const next=new Float32Array(survey.length*1.25);
      next.set(survey);survey=next;
    }
    survey[count++]=x;survey[count++]=y;survey[count++]=z;
    survey[count++]=power;survey[count++]=hue;survey[count++]=size;survey[count++]=random();
  }
  function glow(x,y,z,power,hue,width){
    fog.push(x,y,z,power,hue,width,random());
  }
  function seam(a,b,step,power,hue=.3,noise=.19){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const n=hypot(dx,dy,dz)/step;
    for(let i=random();i<n;i++){
      const t=i/n;
      hit(a[0]+dx*t+jitter()*noise,a[1]+dy*t+jitter()*noise,a[2]+dz*t+jitter()*noise,
        power*(.29+.99*random()),hue,.95+.28*random());
    }
  }
  // Ease the street grid around the old centre. Keep the last 26 metres
  // straight so the central crossing aligns with the next camera.
  const shiftX=z=>17*(1-cos(z*.016))*ramp(8,52,abs(z));
  const shiftZ=x=>16*sin(x*.019)*ramp(26,141,abs(x));
  const bendX=(x,z)=>x+shiftX(z);
  const bendZ=(x,z)=>z+shiftZ(x);

  function tree(x,z,h,detail=1){
    seam([x,0,z],[x,h*.69,z],detail*.46,.61,.12);
    for(let i=0;i<77/detail;i++){
      const a=tau*random(),u=2*jitter(),m=h*.33*pow(random(),.48)*Math.sqrt(1-u*u);
      hit(x+m*cos(a),h*(.77+u*.37),z+m*sin(a),(.18+random()*.19)*(1+.48*u),
        .08+.28*random(),.71+random()*.27);
    }
  }
  function building(x,z,w,d,h,kind,density){
    const radius=hypot(x,z);
    const step=(.91+max(0,radius-76)*.008)*density;
    const base=.88+.49*random(), hue=random()>.84?.63:.13+random()*.24;
    const taper=kind===1?.27:kind===2?.12:.03;
    const corners=kind===1?16:kind===2?8:4;
    const spin=jitter()*.31;
    const ring=(y,shrink)=>{
      let order=[];
      const angle=spin+(kind===1?.28:0)*y/h;
      for(let i=0;i<corners;i++){
        const t=(i+.5)*tau/corners;
        const radius=kind===1?1:max(abs(sin(t)),abs(cos(t)));
        const a=w*.5*shrink*cos(t)/radius,b=d*.5*shrink*sin(t)/radius;
        order.push([x+a*cos(angle)+b*sin(angle),y,z+b*cos(angle)-a*sin(angle)]);
      }
      return order;
    };
    const levels=h>40&&kind!==1?[0,.63,.85,1]:h>23&&kind===2?[0,.81,1]:[0,1];
    let cap;
    for(let level=1;level<levels.length;level++){
      const low=levels[level-1]*h,high=levels[level]*h;
      const radius=1-.158*(level-1);
      const bottom=ring(low,radius);cap=ring(high,radius*(1-taper*(high-low)/h));
      for(let k=0;k<corners;k++){
        const a=bottom[k],b=bottom[(k+1)%corners],c=cap[(k+1)%corners],e=cap[k];
        mask.push(...a,...b,...e,...e,...b,...c,x,high,z,...c,...e);
        const length=hypot(b[0]-a[0],b[2]-a[2]);
        const light=max(.12,.51+(.21*(b[2]-a[2])-.46*(b[0]-a[0]))/length);
        const intensity=base*(.56+.55*light);
        seam(e,c,.49*step,.87*base,hue+.18);
        if(k%max(1,corners/4)===0)seam(a,e,.77*step,.86*intensity,hue,.26);
        // Each pass samples one course. Shared gaps from neighbouring
        // laser returns break up the silhouette instead of painting windows.
        if(light<.18)continue;
        const rows=(high-low)/step,cols=length/step;
        const phase=random()*tau;
        for(let r=random();r<rows;r++){
          const ratio=r/rows,y=mix(low,high,ratio);
          const cx=mix(a[0],e[0],ratio),cz=mix(a[2],e[2],ratio);
          const dx=mix(b[0],c[0],ratio)-cx,dz=mix(b[2],c[2],ratio)-cz;
          const row=.72+.26*sin(phase+r*.46)+.19*sin(y*1.66+phase);
          for(let s=random();s<cols;s++){
            const t=(s+jitter()*.34)/cols;
            const burst=.54+.29*cos(.63*s+.37*y+phase)+.22*sin(.71*s-.33*y);
            if(random()>.47+.46*burst)continue;
            const strength=(.33+.63*burst+.3*random())*intensity*row;
            hit(cx+dx*t+jitter()*.21,y+jitter()*.27,cz+dz*t+jitter()*.21,
              strength+(random()>.971?.46:0),hue+.20*jitter(),.87+.54*random());
          }
        }
      }
    }
    const roofRadius=(kind===1?.62:.82)*(1-.16*(levels.length-2));
    for(let i=0;i<w*d*roofRadius*roofRadius/(step*step);i++){
      hit(x+jitter()*w*roofRadius,h+random()*.5,z+jitter()*d*roofRadius,
        (.16+.55*random())*base,hue,1.13);
    }
    if(h>21){
      const ringA=ring(h+1.7,roofRadius*.52);
      for(let j=0;j<corners;j++)seam(ringA[j],ringA[(j+1)%corners],step*.66,base*.69,hue);
      if(random()<.55){
        const top=h+4+random()*7;
        seam([x,h,z],[x,top,z],.47,1.13,.39);
        hit(x,top,z,1.74,.82,1.74);glow(x,top,z,.88,.38,13);
      }
      glow(x,h*.64,z+d*.47,.152,.08,w*2.6);
    }
    if(landmark)rooftops.push(new T.Vector3(x,h+3,z));
  }
  const detail=backdrop?1.69:1;
  for(let a=-5;a<=5;a++)for(let b=-5;b<=3;b++){
    if(landmark&&a===0&&b===-1)continue;
    const bx=a*60,bz=b*60+30;
    const dist=hypot(bx,bz);
    if(dist>324)continue;
    const dense=exp(-((bx+4)**2+(bz+99)**2)/13700);
    const sparse=dist>188;
    const wide=random()<(sparse?.47:.145)&&dist>78;
    const rows=wide?1:2,cols=wide?1:2;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=bx+((i+.5)/cols-.5)*47+jitter()*3,v=bz+((j+.5)/rows-.5)*47+jitter()*3;
      const x=bendX(u,v),z=bendZ(u,v);
      let h=7+pow(random(),1.95)*(27+61*dense);
      if(z>0)h=6+random()*min(18,4+abs(x)*.13);
      if(abs(x)<36&&v>-49)h*=.42;
      const skip=random()<.15||(abs(x)<46&&abs(z)<23);
      if(skip){
        for(let j=0;j<7;j++)tree(x+jitter()*16,z+jitter()*13,3.5+random()*4,detail);
      }else{
        const width=42/cols*(.6+.34*random()),depth=43/rows*(.59+.32*random());
        building(x,z,width,depth,h,Math.floor(random()*4),detail);
      }
    }
  }

  // Scans are progressively denser near the pedestrian crossing. The
  // headlights remain on the same deformed lane as the static road points.
  function avenue(center,along){
    const main=along&&center===0;
    const sign=along?1:-1;
    const stamp=(u,y,r,light,hue,size)=>{
      const a=along?u:center+r,b=along?center+r:u;
      hit(bendX(a,b),y,bendZ(a,b),light,hue,size);
    };
    for(let x=-276;x<276;){
      const scale=detail*(.57+min(1.03,hypot(x,center)/147));
      const step=scale*(main?.46:.59);
      const rim=main?4.26:4.63;
      const cross=along?abs((x+600)%60-30):min((x+600)%60,60-(x+600)%60);
      if(cross>4.7){
        for(let s of [-1,1]){
          stamp(x,.14,s*(rim+jitter()*.18),.52+.5*random(),.41,.95);
          stamp(x,.1,s*(rim+.47+jitter()*.14),.2+.25*random(),.28,1);
        }
      }
      if(x%4>1.86||x%4<-2.1)stamp(x,.07,0,.79,.56,.87);
      const count=main?5:4;
      for(let j=0;j<count;j++){
        const r=jitter()*14;
        stamp(x+jitter()*step,random()*.1,r,.1+.32*random(),.29,.88);
      }
      x+=step*(.61+random()*.72);
    }
    for(let x=-254;x<=254;x+=12){
      const cross=along?abs((x+600)%60-30):min((x+600)%60,60-(x+600)%60);
      if(cross<7.5)continue;
      for(let side of [-1,1]){
        const v=center+side*5.65;
        const a=along?x:v,b=along?v:x;
        const u=bendX(a,b),z=bendZ(a,b);
        if(random()<.64){
          const ht=3.7+random()*1.3;
          seam([u,0,z],[u,ht,z],.46,.66,.2);
          hit(u,ht,z,1.4,.71,1.44);
          glow(u,ht,z,.83,random()<.67?.56:.87,10);
          glow(u,0,z,.19,.26,19);
        }
        if(random()<.63&&hypot(u,z)<150)tree(u+(along?0:side*1.9),z+(along?side*1.9:0),3.7+random()*3,detail);
      }
    }
    const count=main?16:9;
    for(let n=0;n<count;n++){
      const dir=n%2?1:-1,offset=(n+random()*.82)/count;
      const speed=dir*(7+random()*3);
      for(let j=0;j<11;j++){
        for(const lamp of [-1,1]){
          const pos=offset*554-j*.51*dir;
          const r=center+dir*sign*(1.95+.61*lamp);
          trail.push(along?pos:r,.64,along?r:pos,
            (j===0?2.38:1.18)*pow(.79,j),dir>0?.85:.48,j===0?1.56:1.,random(),speed,+along);
        }
      }
    }
  }
  for(let n=-4;n<=4;n++){
    avenue(n*60,true);avenue(n*60+30,false);
  }
  if(!backdrop){
    // The striping and lane dimensions agree with vision.js.
    for(let i=-358;i<=358;i++)for(let j=-83;j<=83;j++){
      if(abs(i)>86&&((i+5999)%2+(j+8686)%2>0&&random()<.56))continue;
      const x=i*.092+jitter()*.045,z=j*.092+jitter()*.045;
      const stripe=abs(x)<1.68&&abs(z)<3.9&&(z*1.36+10.28)%1<.54;
      const stop=abs(abs(x)-2.12)<.12&&abs(z)<3.85&&x*z<0;
      const edge=abs(abs(z)-3.84)<.044;
      const lit=stripe||stop||edge;
      const fade=1-ramp(8,32.9,abs(x));
      const scatter=.75+.18*sin(x*.46-z*1.02)+.12*cos(z*3.4+x*1.23);
      hit(x,random()*.025,z,(lit?.97:.275*scatter)*(.31+random())*fade,lit?.91:.22,lit?-1.09:-.84);
    }
  }
  // Airborne returns collect in patches, with small variations in altitude
  // and orientation. Sparse low glows connect the detected traffic flows.
  for(let n=0;n<248;n++){
    const x=440*jitter(),z=346*jitter()-24;
    const y=pow(random(),2)*65;
    for(let j=0;j<54;j++){
      hit(x+jitter()*19,y+pow(random(),2)*34,z+jitter()*14,.12+.47*random(),.18*random(),1.19);
    }
    glow(x,y,z,.15+random()*.15,.06,62+67*random());
  }
  for(let x=-206;x<=206;x+=7.7){
    for(let i=-2;i<=2;i++){
      const z=i*60;
      glow(bendX(x,z),1.5,bendZ(x,z),i===0?.39:.19,.41,25);
    }
  }
  // Low returns under the street lamps and on the sidewalk become visible
  // during the dive. Their screen-space sweep continues into vision.js.
  if(!backdrop){
    for(const x of [-9.45,2.76,10.2]){
      seam([x,.12,-4.92],[x,4.74,-4.92],.11,.71,.41,.04);
      seam([x,4.74,-4.92],[x,4.74,-3.36],.11,.59,.62,.03);
      hit(x,4.63,-3.36,1.7,.95,1.9);
      glow(x,4.63,-3.36,1.13,.64,8);
      glow(x,4.63,-3.36,.46,.26,24);
      glow(x,.01,-3.36,.37,.45,40);
    }
    for(const side of [-1,1]){
      for(let x=-22;x<=22;x+=.104){
        const z=side*(4.27+jitter()*.058);
        hit(x,.133,z,.9,.76,-1.03);
        if(abs(x)>2){
          for(let j=0;j<7;j++){
            hit(x+jitter()*.27,.1+random()*.15,z+side*random()*3.5,.41*random(),.39,-1.08);
          }
        }
      }
      for(let x=-17;x<17;x+=3.3){
        glow(x,.78,side*2.13,.32,.13,25);
        for(let k=0;k<67;k++){
          hit(x+jitter()*4,.14+pow(random(),2)*3.1,side*(2.13+jitter()*7),
            .14+.56*random(),.16+.2*random(),-.96);
        }
      }
    }
  }
  // Narrow shopfronts along the main street. Each plot has a shaded
  // ground floor, setback balconies and a small service roof behind a parapet.
  function terrace(x0,x1,side){
    for(let a=x0;a<x1-2.9;){
      const width=min(x1-a,3.7+random()*1.08);
      const x=a+width*.5,w=width*.47;
      const front=side*(9.18+random()*.76),depth=12.5+random()*6;
      const floors=(side<0?3:2)+Math.floor(random()*(side<0?3:2));
      const h=3.29*floors+.35;
      const tilt=shiftZ(x),tint=.11+.23*random(),strength=.44+random()*.28;
      const at=(u,y,d)=>[x+u,y,front+side*d+tilt];
      const along=(y,d,energy,hue=tint)=>seam(at(-w,y,d),at(w,y,d),.285,energy,hue,.085);
      const fill=(A,B,C,D)=>mask.push(...A,...B,...C,...C,...D,...A);
      fill(at(-w,h,0),at(w,h,0),at(w,h,depth),at(-w,h,depth));
      fill(at(-w,0,0),at(w,0,0),at(w,h,0),at(-w,h,0));
      for(const u of [-w,w]){
        fill(at(u,0,0),at(u,h,0),at(u,h,depth),at(u,0,depth));
        seam(at(u,0,0),at(u,h+.28,0),.39,strength*.84,tint);
        seam(at(u,h,0),at(u,h,depth),.52,strength*.63,tint);
      }
      along(h+.25,0,strength,.54);
      along(h,depth,strength*.84);
      for(let f=1;f<floors;f++){
        const slab=3.29*f;
        along(slab,-.81,strength,.28);
        along(slab+.89,-.78,strength*.8,.59);
        for(let k=0;k<15;k++)hit(...at(jitter()*w*2,slab+random()*2.82,-random()*.1),.23+.22*random(),tint);
      }
      // Shop awning and lines of light just inside the recessed doorway.
      along(2.77,-1.26,.68,.49);along(2.4,-.24,.69,.71);
      for(let i=0;i<42;i++){
        const rise=random();
        hit(...at(jitter()*width,2.75+rise*.42,rise*1.24-1.26),strength*.79,tint,.96);
      }
      glow(x,2.31,front-side*.74+tilt,.28,tint+.21,12);
      for(let j=0;j<78;j++){
        const d=random()*depth;
        hit(...at(jitter()*w*2,h+.18+random()*.06,d),strength*(.34+.46*random()),tint,.96);
      }
      for(let j=0;j<4;j++){
        const u=w*((j+.5)*.5-1);
        seam(at(u,.2,-.12),at(u,2.35,-.12),.22,.4,tint);
      }
      for(let j=0;j<93;j++)hit(...at(jitter()*width,3.24+random()*(h-3.24),-random()*.06),
        (.29+.47*random())*strength,tint,.81);
      if(random()>.52){
        const shift=jitter()*1.5,d=3.7+random()*4;
        for(let j=0;j<46;j++){
          const theta=tau*j/23;
          hit(...at(shift+.6*cos(theta),h+(j<23?.61:1.89),d+.6*sin(theta)),
            .31+.34*random(),.41,.84);
        }
        for(let side of [-1,1]){
          seam(at(shift+side*.6,h,d),at(shift+side*.6,h+1.89,d),.16,.51,.31,.04);
        }
        for(let j=0;j<103;j++){
          const theta=tau*random();
          hit(...at(shift+.595*cos(theta),h+.61+1.28*random(),d+.595*sin(theta)),
            .29+.31*random(),.34,.85);
        }
      }
      if(landmark)rooftops.push(new T.Vector3(x,h+2,front+side*4+tilt));
      a+=width+.08;
    }
  }
  if(!backdrop&&!landmark){
    terrace(-22.5,-1.7,-1);terrace(1.75,22.5,-1);
    terrace(-23,-12.8,1);terrace(13.5,22.5,1);
  }
  const occlusion=new T.BufferGeometry();
  occlusion.setAttribute('position',new T.Float32BufferAttribute(mask,3));
  root.add(new T.Mesh(occlusion,new T.MeshBasicMaterial({
    colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.15,polygonOffsetUnits:2
  })));
  const vertexShader=`
    uniform float beam,clock,predict,gain,pixel,narrow,dive;
    attribute vec4 echo;
    #ifdef CAR
      attribute vec2 lane;
    #endif
    varying vec3 signal;
    void main(){
      vec3 p=position;
      float energy=echo.x;
      #ifdef CAR
        if(lane.y>.5)p.x=mod(p.x+lane.x*clock,554.)-277.;
        else p.z=mod(p.z+lane.x*clock,554.)-277.;
        p.xz+=vec2(17.*(1.-cos(p.z*.016))*smoothstep(8.,52.,abs(p.z)),
                   16.*sin(p.x*.019)*smoothstep(26.,141.,abs(p.x)));
        energy*=1.-smoothstep(.47,.76,dive);
      #endif
      vec4 eye=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*eye;
      vec2 uv=.5+.5*gl_Position.xy/gl_Position.w;
      float depth=max(1.,-eye.z/length(modelMatrix[0].xyz));
      float dist=length(p.xz);
      float rim=length((uv-vec2(.52,.56))*vec2(1.08,.98));
      float range=(1.-smoothstep(97.,298.,dist))*(1.-smoothstep(.26,.76,rim)*.93);
      range*=mix(.15,1.,smoothstep(.115,.56,uv.y+.38*uv.x-.21*narrow*(1.-dive)));
      range*=1.-smoothstep(.66,.897,dive)*smoothstep(4.,17.,dist)*.56;
      float sensor=fract(clock*.206+.384)*1.4-.2-uv.x-(uv.y-.5)*.083;
      // Crossfade the two scan intensities, not their wrapped clocks.
      // A wrap in one clock used to teleport a bright stripe during the dive.
      float pulse=beam-p.x+.255*p.z-.143*p.y;
      float street=218.*sensor;
      float handoff=smoothstep(.19,.78,dive);
      if(echo.z<0.){
        float lod=clamp(pow((24.+narrow*12.)/depth,2.04),.003,1.);
        energy*=lod*mix(.89,1.3,smoothstep(.36,.81,dive));
      }
      float front=mix(exp(-.135*abs(pulse)),exp(-.135*abs(street)),handoff);
      float band=mix(smoothstep(-17.,3.,pulse)*(1.-smoothstep(6.,73.,pulse)),
                     smoothstep(-17.,3.,street)*(1.-smoothstep(6.,73.,street)),handoff);
      float gate=sin(.051*p.x+.106*p.z+.091*p.y+.44*clock)+.42*sin(.074*p.x-.05*p.y+.16*p.z);
      float shine=smoothstep(.21,1.21,gate)*.79;
      float shimmer=.95+.13*sin(.76*clock+echo.w*32.);
      float laneGlow=(1.-smoothstep(1.,6.1,abs(p.z)))*(.54+.46*cos(.096*p.x-clock*1.1));
      float flow=laneGlow*predict;
      vec3 deep=vec3(.035,.215,.625);
      vec3 ice=vec3(.028,.712,1.26);
      vec3 white=vec3(.895,.926,1.);
      vec3 col=mix(deep,ice,smoothstep(.11,.54,echo.y));
      col=mix(col,white,smoothstep(.61,.94,echo.y));
      col=mix(col,vec3(.71,.80,.98),.43*shine*smoothstep(.38,.87,echo.w));
      col=mix(col,ice,.68*band);
      col+=vec3(.025,.44,.72)*front+vec3(.028,.51,.86)*flow;
      col+=vec3(.19,.25,.28)*smoothstep(.73,1.85,energy);
      float zoom=pow(236./depth,.52);
      float sparkle=.76+.35*shine+.57*band+.31*front+.2*flow;
      float strength=energy*gain*shimmer*range*sparkle;
      float dia=pixel*abs(echo.z)*zoom;
      #ifdef GLOW
        gl_PointSize=clamp(dia*2.63,3.,210.);
        strength*=1.44-.87*smoothstep(.33,.85,dive);
      #else
        gl_PointSize=clamp(dia*(2.24+.53*echo.w+.34*band),1.2,4.35);
        gl_Position.z-=gl_Position.w*.0000016;
        strength*=min(1.,dia*1.58);
      #endif
      signal=col*strength;
    }
  `;
  const fragmentShader=`
    varying vec3 signal;
    void main(){
      float d=length(gl_PointCoord-.5)*2.;
      #ifdef GLOW
        float alpha=exp(-5.65*d)*(1.-smoothstep(.64,1.,d));
      #else
        float alpha=1.-smoothstep(.24,1.,d);
      #endif
      gl_FragColor=vec4(signal,alpha);
    }
  `;
  function cloud(data,defines={}){
    const buffers=new T.InterleavedBuffer(data instanceof Float32Array?data:new Float32Array(data),defines.CAR?9:7);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.InterleavedBufferAttribute(buffers,3,0));
    geometry.setAttribute('echo',new T.InterleavedBufferAttribute(buffers,4,3));
    if(defines.CAR)geometry.setAttribute('lane',new T.InterleavedBufferAttribute(buffers,2,7));
    const material=new T.ShaderMaterial({uniforms,defines,vertexShader,fragmentShader,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const p=new T.Points(geometry,material);
    p.frustumCulled=false;root.add(p);
  }
  cloud(survey.subarray(0,count));cloud(fog,{GLOW:1});cloud(trail,{CAR:1});
  return {root,uniforms,rooftops};
}

const labelSize=32;
function caption(title,color){
  const c=document.createElement('canvas');c.width=512;c.height=96;
  const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const font='560 '+labelSize+'px Inter';
  function paint(){
    ctx.clearRect(0,0,c.width,c.height);
    ctx.font=font+', Arial, sans-serif';
    ctx.letterSpacing='1.25px';ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.shadowColor='#020916';ctx.shadowBlur=5;
    ctx.lineJoin='round';ctx.lineWidth=2.8;ctx.strokeStyle='#020916bf';
    ctx.strokeText(title,c.width/2,c.height/2);
    ctx.fillStyle=color;ctx.fillText(title,c.width/2,c.height/2);
    map.needsUpdate=true;
  }
  paint();
  if(!document.fonts.check(font,title))document.fonts.load(font,title).then(paint,()=>{});
  const s=new T.Sprite(new T.SpriteMaterial({map,sizeAttenuation:false,transparent:true,depthTest:false,depthWrite:false}));
  s.renderOrder=15;return s;
}
export function createCity(renderer){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.16,830);
  scene.background=new T.Color(0x010105);
  const {root,uniforms:u}=district();scene.add(root);
  const viewport=new T.Vector2();
  // Compare past counts against a widening interval of future estimates.
  const curve=new T.Group();scene.add(curve);
  const hist=[],future=[],fan=[],walls=[],zvals=[];
  for(let i=0;i<=160;i++){
    const q=i/160,x=(q-.5)*188;
    const y=26+4*sin(q*24)+6*cos(4+q*12)+q*13+2*sin(q*49)*(1-ramp(.33,.64,q));
    const v=new T.Vector3(x,y,0);zvals.push(v);
    if(i<=80)hist.push(v);
    if(i>=80){
      future.push(v);
      const spread=6*Math.sqrt((i-80)/80)+.065*(i-80);
      fan.push(x,y-spread,0,x,y+spread,0);
    }
    if(i%4===0)walls.push(x,1,0,x,y,0);
  }
  const line=(arr,color,opacity,dash=false)=>{
    const mat=dash?new T.LineDashedMaterial({color,opacity,transparent:true,depthTest:false,dashSize:2.3,gapSize:1.4}):new T.LineBasicMaterial({color,transparent:true,opacity,depthTest:false});
    const line=new T.Line(new T.BufferGeometry().setFromPoints(arr),mat);
    line.computeLineDistances();line.renderOrder=3;curve.add(line);return line;
  };
  // A shared continuous cutoff keeps the line, interval and samples attached
  // to the cursor, even when the visitor scrolls backward a fraction of a step.
  const edge={value:0},opacity={value:1};
  function reveal(shader){
    shader.uniforms.chartEnd=edge;
    shader.uniforms.chartOpacity=opacity;
    shader.vertexShader='varying float chartX;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nchartX=position.x;');
    shader.fragmentShader='varying float chartX;uniform float chartEnd,chartOpacity;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      'diffuseColor.a*=chartOpacity*smoothstep(0.,1.14,chartEnd-chartX);\n#include <opaque_fragment>');
  }
  const stems=new T.BufferGeometry();stems.setAttribute('position',new T.Float32BufferAttribute(walls,3));
  const samples=new T.LineSegments(stems,new T.LineBasicMaterial({color:0x88cfff,transparent:true,depthTest:false,opacity:.26}));
  curve.add(samples);
  const history=line(hist,0xffffff,1), forecast=line(future,0x91f8ff,1,true);
  const band=new T.BufferGeometry(),ix=[];
  band.setAttribute('position',new T.Float32BufferAttribute(fan,3));
  for(let i=0;i<160;i+=2)ix.push(i,i+1,i+2,i+1,i+2,i+3);
  band.setIndex(ix);
  const interval=new T.Mesh(band,new T.MeshBasicMaterial({color:0x23ceff,transparent:true,opacity:.29,depthWrite:false,depthTest:false,side:T.DoubleSide}));
  interval.material.forceSinglePass=true;
  curve.add(interval);
  const marker=new T.Mesh(new T.SphereGeometry(1.02,20,12),new T.MeshBasicMaterial({color:0xcfffff,transparent:true,depthTest:false}));
  marker.renderOrder=8;curve.add(marker);
  // A small falloff around the advancing measurement keeps the cursor
  // distinct from the traffic streaks beneath the interval.
  const flare=document.createElement('canvas');flare.width=flare.height=128;
  const context=flare.getContext('2d'),light=context.createRadialGradient(64,64,0,64,64,64);
  light.addColorStop(0,'#b8fcff');light.addColorStop(.06,'#3ddfffeb');
  light.addColorStop(.26,'#02c3ff76');light.addColorStop(1,'#017aff00');
  context.fillStyle=light;context.fillRect(0,0,128,128);
  const aura=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(flare),depthWrite:false,depthTest:false,
    transparent:true,blending:T.AdditiveBlending}));
  aura.renderOrder=7;curve.add(aura);
  const glowGeometry=new T.BufferGeometry().setFromPoints(zvals);
  const curveGlow=new T.Points(glowGeometry,new T.ShaderMaterial({
    uniforms:{pixel:u.pixel,chartEnd:edge,chartOpacity:opacity},transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float pixel,chartEnd,chartOpacity;
      varying float strength;
      void main(){
        strength=chartOpacity*smoothstep(0.,1.8,chartEnd-position.x);
        vec4 camera=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*camera;
        gl_PointSize=clamp(pixel*4400./max(1.,-camera.z),7.,31.);
      }`,
    fragmentShader:`
      varying float strength;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.12,.72,1.,strength*.37*exp(-23.*r*r));
      }`
  }));
  curveGlow.renderOrder=1;curve.add(curveGlow);
  const readings=new T.BufferGeometry().setFromPoints(hist.filter((v,i)=>i%8===0));
  const dots=new T.Points(readings,new T.PointsMaterial({color:0xecfaff,transparent:true,depthTest:false,size:1.36}));dots.renderOrder=5;curve.add(dots);
  for(const item of [history,forecast,samples,interval,dots])item.material.onBeforeCompile=reveal;
  const past=caption('OBSERVED','#e3e7fa'),pred=caption('FORECAST','#83f0ff');
  past.position.set(-50,55,0);pred.position.set(55,55,0);
  curve.add(past,pred);
  return (p,t,aspect,mx,my)=>{
    const mobile=aspect<.83;
    const dive=ramp(.59,1,p),a=.33+.12*sin(t*.19)+mx*.046;
    const yaw=T.MathUtils.lerp(a,.45,dive),elev=T.MathUtils.lerp(.63+.45*sin(p*PI)+my*.036,PI/3,dive);
    const r=(252-42*ramp(0,.49,p))*max(1,.97/aspect);
    const d=r*Math.pow(23.1*max(1,.865/aspect)/r,dive);
    const camY=19*(1-dive)-(mobile?1.97:1.14)*dive;
    const offset=mobile?dive*2.45:0;
    cam.position.set(offset+d*sin(yaw)*cos(elev),camY+d*sin(elev),d*cos(yaw)*cos(elev));
    cam.lookAt(offset,camY,0);
    cam.aspect=aspect;cam.setViewOffset(aspect*1000,1000,0,-85*(1-dive),aspect*1000,1000);
    cam.updateProjectionMatrix();
    renderer.getDrawingBufferSize(viewport);
    u.pixel.value=max(.66,min(1.68,viewport.y/898));
    u.narrow.value=mobile?1:0;
    u.dive.value=dive;
    u.clock.value=t;
    u.predict.value=.88*(1-dive);
    u.beam.value=((t*.118+.37)%1)*470-225;
    u.gain.value=.94+.07*dive;
    // Let the finished chart recede before the camera accelerates into the
    // crosswalk. Retracing the entire curve here made the marker jump back.
    opacity.value=1-ramp(.527,.655,p);
    curve.visible=opacity.value>0;
    if(curve.visible){
      const cursor=160*(.32+.68*ramp(.012,.32,p)),i=min(159,Math.floor(cursor));
      marker.position.lerpVectors(zvals[i],zvals[i+1],cursor-i);
      edge.value=marker.position.x;
      marker.scale.setScalar(1+sin(t*5)*.14);
      aura.position.copy(marker.position);aura.scale.setScalar(22+3*sin(t*4));
      marker.material.opacity=aura.material.opacity=opacity.value;
      past.material.opacity=ramp(51.2,64,cursor)*opacity.value;
      pred.material.opacity=ramp(110,126,cursor)*opacity.value;
      curve.rotation.y=yaw;
      curve.scale.set(mobile?.77:1,1,1);
      // Keep both labels at the same screen size as the camera moves. The
      // portrait layout narrows the chart, but the letters keep their aspect.
      const height=viewport.y/renderer.getPixelRatio();
      const fontPx=min(18,max(13,height*.017));
      const unit=2*Math.tan(cam.fov*PI/360)*fontPx/(height*labelSize);
      const image=past.material.map.image;
      past.scale.set(image.width*unit/curve.scale.x,image.height*unit,1);
      pred.scale.copy(past.scale);
    }
    renderer.render(scene,cam);
  };
}
