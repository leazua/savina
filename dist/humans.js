import * as THREE from './vendor/three.module.min.js';
import { createWorker } from './worker.js';

// Local +X is forward, +Y is up. One continuous skin and its sampled returns
// share the same joint palette, including the support foot and the fingers.
export function createPedestrian(index = 0, environment = {}) {
  if (environment.desk) return createWorker(environment);
  const object = new THREE.Group();
  const { sin, cos, sqrt, PI, acos, atan2, hypot, min, max } = Math;
  const tau = 2 * PI, mix = THREE.MathUtils.lerp;
  const smooth = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
  const style = index % 6, slim = style === 1 || style === 3 || style === 5;
  const desk=!!environment.desk;
  const pack = style === 4;
  const coat = style === 2 || style === 5;
  const height = [1.814, 1.747, 1.839, 1.728, 1.787, 1.766][style];
  const scale = height / 1.8;
  const span = slim ? .178 : .198;
  const pelvis = .955, ankle = .078, thigh = .445, shin = .432;
  const shoulder = 1.477, upper = .303, lower = .253;
  const stride = (slim ? 1.355 : 1.45) * scale;
  const hipWidth = slim ? .09 : .095;
  let seed = 723 + 1947 * index;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const joints = Array.from({ length: 23 }, () => new THREE.Matrix4());
  const coordinates = [], skin = [], faces = [];
  // Cross-sections follow the cut of each garment. Each entry specifies
  // height, front and back extents, half-width, then optional lateral bias.
  function loft(rows, z, bind, tone, n = 16, shape) {
    let start = coordinates.length / 3;
    for (let i = 0; i < rows.length; i++) {
      const [y, front, back, w, side = 0] = rows[i];
      const link = typeof bind === 'number' ? [bind, bind, 0] : bind(y);
      for (let k = 0; k < n; k++) {
        const a = k / n * tau, c = cos(a), s = sin(a);
        const point = [mix(back, front, .5 + .5*c), y, z + side + s * w];
        if (shape) shape(point, c, s, i);
        coordinates.push(...point);
        skin.push(link[0], link[1], link[2], typeof tone === 'number' ? tone : tone(y,c,s,i));
        if (i) {
          const u = start + (i-1)*n + k, v = start + (i-1)*n + (k+1)%n;
          faces.push(u,u+n,v,v,u+n,v+n);
        }
      }
    }
    const end = start + (rows.length-1)*n;
    for (let k=1;k<n-1;k++) faces.push(start,start+k,start+k+1,end,end+k+1,end+k);
  }
  const torso = y => [0, 1, smooth(.97, 1.24, y)];
  const fit = slim ? .87 : 1, hem = coat ? .782 : .923;
  const shirt = style === 2 ? .58 : style === 3 ? .94 : .79;
  const trousers = coat ? .47 : .55;
  const fold = (p,c,s,i) => {
    const f = sin(i * 2.37 + c * 4 + s * 3.1);
    p[0] += .003 * f;
    p[1] += .003 * (s + f);
    p[2] += .002 * f;
    if(desk && p[1]>.94 && p[1]<1.48){
      const wrinkle=sin(69*p[1]+18*p[2]+1.8*sin(16*p[2]));
      const drape=sin(58*p[2]+3*p[1]+.66*sin(p[1]*15));
      const amount=(.0035*wrinkle+.003*drape)*(.62+.38*s);
      p[0]+=amount*c;
      p[2]+=amount*s;
    }
  };

  // Pelvis and the jacket overlap, as the jacket hem hangs over the hips.
  loft([[.86,.041,-.102,.123],[.90,.095,-.135,.165],[.97,.12,-.121,.17],
    [1.043,.111,-.095,.151]],0,0,trousers,20);
  loft([
    [hem,.134,-.161,.19],[hem+.027,.139,-.16,.191],[.989,.136,-.139,.178],
    [1.047,.135,-.119,.17],[1.078,.128,-.115,.168],
    ...(desk?[[1.092,.13,-.126,.172],[1.109,.129,-.117,.169],[1.127,.129,-.121,.164]]:[]),
    [1.151,.125,-.112,.158],
    [1.224,.135,-.125,.171],[1.33,.144,-.126,.193],[1.393,.135,-.124,.198],
    ...(desk?[[1.411,.132,-.119,.202],[1.418,.133,-.127,.204],[1.426,.132,-.122,.205]]:[]),
    [1.452,.127,-.104,.21],[1.487,.106,-.088,.21],[1.51,.096,-.081,.179],
    [1.54,.084,-.072,.107],[1.552,.077,-.071,.073]
  ].map(([y,x,b,w])=>[y,x*fit,b*fit,w*(slim && y>1 ? .87 : 1)]),
    0,torso,(y,c,s)=> shirt*(y<hem+.026 ? .73 : c>.996 ? .56 : .98),desk?40:24,fold);
  loft([[1.506,.068,-.053,.068],[1.55,.07,-.048,.061],[1.632,.08,-.05,.062]],
    0,1,.79,14);
  loft([[1.519,.079,-.086,.087],[1.546,.092,-.086,.091],
    [1.56,.089,-.073,.084],[1.562,.078,-.059,.071]],0,1,.64,20,
    (p,c,s,i)=>{p[1]-=.018*c+.006*(i===3?1:0);});
  if(desk){
    loft([[1.466,.085,-.099,.15],[1.497,.094,-.117,.142],[1.515,.093,-.109,.127],
      [1.543,.092,-.09,.105],[1.555,.082,-.08,.09]],0,1,.68,32,
      (p,c,s,i)=>{p[1]-=.036*c+.015*s*s; p[0]-=i===1?.004:0;});
  }
  // Skull, jaw, eyes and a projecting bridge. Hair and ears are separate
  // profiles so the silhouette stays readable at a high camera elevation.
  loft([
    [1.559,.085,.019,.029],[1.577,.11,-.028,.059],[1.604,.113,-.064,.067],
    [1.626,.119,-.078,.073],[1.645,.112,-.084,.079],[1.666,.114,-.089,.078],
    [1.681,.121,-.09,.076],[1.715,.114,-.086,.08],[1.744,.106,-.079,.073],
    [1.77,.082,-.063,.057],[1.789,.042,-.026,.031]
  ],0,2,(y,c,s)=> y>1.64&&y<1.68&&c>.78&&Math.abs(s)>.19 ? .49 : .91,24,
    (p,c,s,i)=>{
      if(c>.89) p[0]+=(i===4?.022:i===5?.011:i===6?.005:0)*Math.pow(c,38);
      if(i===5) p[0]-=.007*max(0,1-Math.abs(Math.abs(s)-.36)*5.5)*max(0,c);
      if(i===2 && c>.89) p[0]-=.003;
    });
  for(const side of [-1,1]) loft([[1.612,.012,-.004,.005],[1.643,.026,-.014,.016],
    [1.669,.015,-.007,.007]],side*.074,2,.77,10);
  loft([
    [1.592,-.046,-.075,.045],[1.632,.005,-.093,.078],[1.693,.07,-.096,.089],
    [1.725,.124,-.094,.088],[1.757,.116,-.083,.083],[1.781,.089,-.066,.064],
    [1.797,.055,-.033,.041],[1.80,.026,-.001,.017]
  ],0,2,(y,c,s,i)=> (slim?.3:.44)+.075*sin(c*13.7+i*.55+s*8.1),30,(p,c,s,i)=>{
    if(i===2||i===3) p[1]+=.018*s+.009*sin(s*6.1);
    if(i>2) p[0]+=.004*sin(s*7.3+c*3.);
    if(i>1){
      p[2]+=.0036*sin(13.6*s+8.42*c+1.45*i);
      p[1]+=.0028*sin(s*57.2+i*13.);
    }
  });
  if(!slim)for(let j=0;j<6;j++){
    const shift=(j-2.5)*.022;
    const depth=1-Math.abs(shift)*5.6;
    loft([[1.713,.103*depth,.058,.009],[1.75,.124*depth,.019,.018],
      [1.783,.079*depth,-.034,.021],[1.802,.03,-.011,.014]],
      shift,2,.46-j*.012,10,(p,c,s,i)=>{
        p[2]+=i*.006-.014;
        p[1]-=Math.abs(shift)*.39+.006*sin(j*1.39+c);
      });
  }
  if(slim) {
    const long = style===5;
    loft([[long?1.355:1.46,-.08,-.112,.029],[1.507,-.052,-.146,.067],
      [1.59,-.041,-.119,.078],[1.671,-.032,-.089,.067]],0,2,.31,14,
      (p,c,s,i)=>{ if(i<2)p[2]+=sin(i+1)*.019; });
  }
  if(pack) {
    loft([[1.022,-.119,-.208,.112],[1.057,-.113,-.242,.149],[1.24,-.108,-.262,.151],
      [1.36,-.11,-.242,.15],[1.427,-.102,-.217,.132],[1.461,-.107,-.177,.089]],
      0,1,.43,16);
    loft([[1.066,-.209,-.253,.112],[1.101,-.209,-.276,.132],[1.228,-.222,-.282,.126],
      [1.242,-.227,-.259,.112]],0,1,.54,14);
    for(const side of [-1,1]) loft([[1.172,.066,.041,.023,side*.041],[1.33,.129,.093,.023],
      [1.454,.106,.062,.025],[1.515,.064,-.071,.024],[1.526,.028,-.049,.018]],
      side*.127,1,.48,10);
  }

  for (let j=0;j<2;j++) {
    const side=j? -1:1, bone=3+6*j, z=side*hipWidth;
    const leg = y => y>.697 ? [bone,0,smooth(.857,.982,y)] :
      [bone+1,bone,smooth(.46,.56,y)];
    const fitLeg=slim?.86:1;
    loft([
      [.084,.053,-.054,.051],[.106,.063,-.057,.061],[.127,.06,-.062,.06],
      [.154,.052,-.06,.052],[.222,.053,-.068,.055],[.315,.061,-.087,.066],
      [.373,.058,-.09,.073],[.434,.06,-.073,.064],[.461,.063,-.068,.067],
      [.503,.078,-.066,.07],[.541,.074,-.064,.072],[.57,.073,-.07,.071],
      [.632,.087,-.074,.079],[.708,.096,-.09,.083],[.815,.11,-.109,.088],
      [.888,.116,-.128,.094],[.955,.102,-.118,.086]
    ].map(([y,x,b,w])=>[y,x*fitLeg,b*fitLeg,w*fitLeg,side*(y>.75?-.008:0)]),
      z,leg,(y)=>trousers*(y<.116?.78:1),16,fold);
    // The heel and toe of the sole are the two pivots used by the gait.
    loft([[0,.19,-.074,.049],[.012,.198,-.077,.056],[.027,.20,-.075,.056],
      [.041,.192,-.073,.056],[.057,.176,-.071,.053],[.068,.133,-.068,.048],
      [.091,.082,-.064,.046],[.115,.055,-.059,.043],[.138,.043,-.052,.04]],
      z,bone+2,(y)=>y<.027?.86:.45,20,(p,c,s,i)=>{
        p[2]+=s*.008*c;
        if(i===1&&c>.66) p[1]+=(c-.66)*.018;
      });
    const armZ=side*span, elbow=shoulder-upper, wrist=elbow-lower;
    const arm=y=>y>1.304 ? [bone+3,1,smooth(1.43,1.523,y)] :
      [bone+4,bone+3,smooth(elbow-.06,elbow+.064,y)];
    const armFit=slim?.83:1;
    loft([
      [wrist+.003,.039,-.037,.039],[wrist+.019,.046,-.044,.046],
      [wrist+.053,.044,-.043,.043],[1.044,.053,-.051,.05],[1.108,.058,-.057,.056],
      [1.15,.054,-.054,.053],[1.177,.056,-.061,.056],[1.213,.056,-.055,.057],
      [1.285,.066,-.057,.065],[1.359,.071,-.068,.064],[1.421,.076,-.071,.07],
      [1.458,.078,-.066,.065],[1.491,.063,-.056,.05],[1.512,.04,-.041,.028],
      [1.52,.021,-.022,.015]
    ].map(([y,x,b,w])=>[y,x*armFit,b*armFit,w*armFit,side*(y>1.43?-(y-1.43)*.37:0)]),
      armZ,arm,y=>y<wrist+.05?.48:shirt,14,fold);
    loft([[wrist-.106,.035,-.032,.011],[wrist-.089,.041,-.038,.017],
      [wrist-.066,.043,-.041,.020],
      [wrist-.034,.032,-.034,.024],[wrist+.018,.032,-.03,.027]],
      armZ,bone+5,.82,12);
    loft([[wrist-.096,.052,.044,.008],[wrist-.072,.059,.031,.014],
      [wrist-.03,.032,.014,.013]],armZ-side*.009,bone+5,.79,8);
    for(let k=0;k<4;k++){
      const x=.029-.019*k;
      const end=wrist-[.163,.17,.165,.15][k];
      loft([[end,x+.004,x-.004,.005],[end+.006,x+.007,x-.007,.008],
        [end+.027,x+.008,x-.008,.009],[wrist-.086,x+.0091,x-.0091,.01]],
        armZ,15+4*j+k,.84,7,(p,c,s,i)=>{
          p[2]-=side*[.018,.016,.004,0][i];
          p[0]+=(1.5-k)*.007*(1.-i/3);
        });
    }
  }

  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute('position',new THREE.Float32BufferAttribute(coordinates,3));
  mesh.setAttribute('binding',new THREE.Float32BufferAttribute(skin,4));
  mesh.setIndex(faces);
  mesh.computeVertexNormals();

  // Sample by triangle area with continuous barycentric coordinates. The dots
  // stay on the clothes rather than forming bands at each cross section.
  const normals=mesh.getAttribute('normal').array;
  const hits=[],vectors=[],links=[];
  const v0=new THREE.Vector3(),v1=new THREE.Vector3(),v2=new THREE.Vector3();
  const areas=[];
  let area=0;
  for(let i=0;i<faces.length;i+=3){
    v0.fromArray(coordinates,3*faces[i]);
    v1.fromArray(coordinates,3*faces[i+1]).sub(v0);
    v2.fromArray(coordinates,3*faces[i+2]).sub(v0);
    area+=v1.cross(v2).length();
    areas.push(area);
  }
  const count=desk?37500:4900;
  let triangle=0;
  for(let k=0;k<count;k++){
    const target=area*(k+random())/count;
    while(areas[triangle]<target)triangle++;
    const a=faces[3*triangle],b=faces[3*triangle+1],c=faces[3*triangle+2];
    const r=sqrt(random()),wa=1-r,wb=r*random(),wc=r-wb;
    const interpolate=(data,d,i)=>data[a*d+i]*wa+data[b*d+i]*wb+data[c*d+i]*wc;
    for(let i=0;i<3;i++){
      hits.push(interpolate(coordinates,3,i));
      vectors.push(interpolate(normals,3,i));
    }
    const central=wa>wb&&wa>wc?a:wb>wc?b:c;
    const first=skin[4*central],second=skin[4*central+1];
    const weight=v=>skin[4*v]===first?skin[4*v+2]:skin[4*v]===second?1:0;
    links.push(first,second,wa*weight(a)+wb*weight(b)+wc*weight(c),
      interpolate(skin,4,3)*(.33+.96*random()));
  }
  const points=new THREE.BufferGeometry();
  points.setAttribute('position',new THREE.Float32BufferAttribute(hits,3));
  points.setAttribute('normal',new THREE.Float32BufferAttribute(vectors,3));
  points.setAttribute('binding',new THREE.Float32BufferAttribute(links,4));
  const uniforms={
    joints:{value:joints}, stature:{value:scale}, sitting:{value:0},
    t:environment.t || {value:0}, px:environment.px || {value:1},
    viewport:environment.viewport || {value:new THREE.Vector2(1,1)}
  };
  const vertexShader=`
    uniform mat4 joints[23];
    uniform float px,stature,sitting;
    attribute vec4 binding;
    varying vec3 world, n, rest;
    varying float luminance;
    void main(){
      mat4 pose=joints[int(binding.x)]*(1.-binding.z)+joints[int(binding.y)]*binding.z;
      vec4 p=pose*vec4(position,1.);
      n=normalize(mat3(modelMatrix)*mat3(pose)*normal);
      p.xyz*=stature;
      world=(modelMatrix*p).xyz;
      luminance=binding.w;
      rest=position;
      #ifdef RETURNS
        world+=n*.0025;
      #endif
      vec4 view=viewMatrix*vec4(world,1.);
      gl_Position=projectionMatrix*view;
      #ifdef RETURNS
        gl_Position.z-=.00012*gl_Position.w;
        gl_PointSize=clamp(px*(1.21+.43*luminance)*12.7/max(2.,-view.z),1.,3.1*max(1.,px));
        luminance*=1.-.36*smoothstep(24.,35.,-view.z);
        #ifdef DESK
          gl_PointSize=clamp(px*(.78+.67*luminance+1.39/max(1.2,-view.z)),1.,2.65);
        #endif
      #endif
    }
  `;
  const fragmentShader=`
    uniform float t,sitting;
    uniform vec2 viewport;
    varying vec3 world, n, rest;
    varying float luminance;
    void main(){
      vec2 uv=gl_FragCoord.xy/viewport;
      float x=fract(.206*t+.384)*1.40-.20-uv.x-(uv.y-.5)*.083;
      float cyan=smoothstep(-.098,.015,x)*(1.-smoothstep(.084,.43,x))*(1.-sitting);
      float edge=(1.-smoothstep(0.,.024,abs(x)))*(1.-sitting);
      float visibility=1.-smoothstep(11.9,17.9,abs(world.x));
      vec3 N=normalize(n), V=normalize(cameraPosition-world);
      float rim=pow(1.-clamp(abs(dot(N,V)),.0,1.),2.45);
      float sky=clamp(dot(N,normalize(vec3(.4,.88,.24)))*.5+.5,.0,1.);
      vec3 silver=mix(vec3(.77,.797,1.),vec3(.97,.99,1.),sky);
      vec3 tint=mix(silver,vec3(.015,.82,1.38),cyan);
      float seam=0.;
      #ifdef DESK
        vec3 key=normalize(vec3(.807,1.08,0.)-world);
        float monitor=max(0.,dot(key,N));
        tint+=vec3(.008,.16,.27)*monitor;
        float back=(1.-smoothstep(-.05,-.02,rest.x))*smoothstep(.96,1.08,rest.y);
        float horizontal=abs(rest.y-1.417-.16*abs(rest.z));
        float vertical=abs(abs(rest.z)-.121-.11*(rest.y-1.19));
        seam=back*(exp(-horizontal*490.)+exp(-vertical*430.)*step(rest.y,1.417));
      #endif
      #ifdef RETURNS
        float alpha=1.-smoothstep(.23,.5,length(gl_PointCoord-.5));
        float e=(.42+.51*sky+.65*rim+.51*edge)*luminance;
        #ifdef DESK
          e*=.82+.21*rim;
          e+=.32*seam;
        #endif
        gl_FragColor=vec4(tint*e,alpha*visibility);
      #else
        float shine=.037+.21*sky*sky+.55*rim;
        vec3 color=tint*(shine*luminance+.32*rim+.12*edge);
        #ifdef DESK
          color=color*.42+tint*(.19*seam+.2*pow(rim,3.));
        #endif
        color+=vec3(.009,.011,.026);
        gl_FragColor=vec4(color*visibility,1.);
      #endif
    }
  `;
  for(const returns of [false,true]){
    const material=new THREE.ShaderMaterial({
      uniforms,vertexShader,fragmentShader,defines:{...(returns?{RETURNS:1}:{}),...(desk?{DESK:1}:{})},
      side:THREE.DoubleSide,transparent:returns,depthWrite:!returns,
      blending:returns?THREE.AdditiveBlending:THREE.NormalBlending
    });
    const part=returns?new THREE.Points(points,material):new THREE.Mesh(mesh,material);
    part.frustumCulled=false;
    if(!environment.viewport)part.onBeforeRender=renderer=>{
      const viewport=renderer.getDrawingBufferSize(uniforms.viewport.value);
      if(!environment.px)uniforms.px.value=Math.min(2.1,viewport.y/840);
    };
    object.add(part);
  }

  const rot = new THREE.Euler();
  const offset = new THREE.Vector3();
  const root = new THREE.Vector3(), knee = new THREE.Vector3();
  const hips=[new THREE.Vector3(),new THREE.Vector3()];
  const feet=[new THREE.Vector3(),new THREE.Vector3()];
  const soles=[0,0];
  // Each palette transform maps the rest-pose pivot to its new position.
  function bind(id, originY, originZ, target, pitch, yaw, roll, order='YXZ') {
    const m=joints[id].makeRotationFromEuler(rot.set(pitch,yaw,roll,order));
    offset.set(0,originY,originZ).applyMatrix4(m);
    m.setPosition(target.x-offset.x,target.y-offset.y,target.z-offset.z);
  }
  function transform(out,id,y,z=0){
    return out.set(0,y,z).applyMatrix4(joints[id]);
  }
  const clampCos=v=>min(1,max(-1,v));
  function legIK(j){
    const id=3+6*j, z=j?-hipWidth:hipWidth, foot=feet[j], hip=hips[j];
    const down=hip.y-foot.y, dx=foot.x-hip.x, dz=foot.z-hip.z;
    const distance=hypot(dx,down,dz), lateral=atan2(-dz,down);
    const a=atan2(dx,hypot(down,dz));
    const b=a+acos(clampCos((thigh*thigh+distance*distance-shin*shin)/(2*thigh*distance)));
    const c=a-acos(clampCos((shin*shin+distance*distance-thigh*thigh)/(2*shin*distance)));
    bind(id,pelvis,z,hip,lateral,0,b);
    transform(knee,id,pelvis-thigh,z);
    bind(id+1,pelvis-thigh,z,knee,lateral,0,c);
    bind(id+2,ankle,z,foot,0,0,soles[j]);
  }
  const socket=new THREE.Vector3(), elbow=new THREE.Vector3(), wrist=new THREE.Vector3();
  const localTurn=new THREE.Matrix4(),pivot=new THREE.Vector3();
  const direction=new THREE.Vector3(),pole=new THREE.Vector3();
  function aim(id,y,z,origin,target){
    const dx=target.x-origin.x,dy=origin.y-target.y,dz=target.z-origin.z;
    bind(id,y,z,origin,atan2(-dz,dy),0,atan2(dx,hypot(dy,dz)));
  }
  function arms(j, swing, bend, wristAngle, typing=false, time=0) {
    const id=6+6*j, side=j?-1:1, z=side*span;
    transform(socket,1,shoulder,z);
    const hand=joints[id+2];
    if(typing){
      // Solve shoulder to wrist independently of torso lean. The fingertips
      // stay at key height while the elbows swing out to accommodate reach.
      wrist.set(.349+.012*sin(time*3.7+j),.786+.0012*sin(time*7.8+j),side*(.109+.014*sin(time*2.99+j)));
      direction.subVectors(wrist,socket);
      const reach=direction.length();
      direction.normalize();
      const along=(upper*upper-lower*lower+reach*reach)/(2*reach);
      pole.set(0,-1,side*.72);
      pole.addScaledVector(direction,-pole.dot(direction)).normalize();
      elbow.copy(socket).addScaledVector(direction,along).addScaledVector(pole,sqrt(max(0,upper*upper-along*along)));
      aim(id,shoulder,z,socket,elbow);
      aim(id+1,shoulder-upper,z,elbow,wrist);
      hand.makeRotationZ(.04).multiply(localTurn.makeRotationY(side*.107))
        .multiply(localTurn.makeRotationX(-side*1.55)).multiply(localTurn.makeRotationZ(PI/2));
      offset.set(0,shoulder-upper-lower,z).applyMatrix4(hand);
      hand.setPosition(wrist.x-offset.x,wrist.y-offset.y,wrist.z-offset.z);
    }else{
      bind(id,shoulder,z,socket,-side*.091,side*.053,swing);
      transform(elbow,id,shoulder-upper,z);
      bind(id+1,shoulder-upper,z,elbow,side*.04,0,swing+bend);
      transform(wrist,id+1,shoulder-upper-lower,z);
      bind(id+2,shoulder-upper-lower,z,wrist,side*.082,0,wristAngle);
    }
    for(let k=0;k<4;k++){
      const digit=joints[15+4*j+k];
      if(!typing){digit.copy(hand); continue;}
      const tap=max(0,sin(time*(12.9+k*.81)+k*2.37+j*1.26));
      const bend=.042-.134*tap*tap;
      pivot.set(.029-.019*k,shoulder-upper-lower-.086,z).applyMatrix4(hand);
      digit.makeRotationZ(bend);
      offset.copy(pivot).applyMatrix4(digit);
      digit.setPosition(pivot.sub(offset)).multiply(hand);
    }
  }
  // A little over half a cycle is spent in stance. During stance, the sole's
  // travel exactly cancels the root's travel. At the two ends, the contact
  // point moves from the heel to the toe, and the ankle rotates around it.
  const hasStop=Number.isFinite(environment.stopDistance);
  function step(j, cycle, motion, stops){
    const side=j?-1:1, phase=(cycle+.5*j)%1;
    const air=min(1,max(0,(phase-.60)/.40));
    const lift=4*air*(1-air);
    const stridePosition=(.244-phase+air*air*(3-2*air))*stride/scale;
    let h=mix(.031*side,stridePosition,motion);
    let roll=motion*(.188*(1-smooth(0,.11,phase))-.52*smooth(.415,.602,phase)
      -.20*smooth(.60,.695,phase)+.908*smooth(.694,.945,phase));
    let lateral=side*mix(.119,.073+.025*lift,motion);
    let rise=motion*lift*(.059-.023*air);
    // At a signal, put the swing foot down alongside the planted foot.
    // Take the first half-step from that same foothold after the wait.
    if(hasStop && j!==index%2 && stops>-.144 && stops<.256){
      const arrival=stops<0;
      const k=arrival?1-sqrt(-stops/.144):sqrt(stops/.256);
      const advance=arrival?smooth(0,.88,k):smooth(.09,1,k);
      const length=stride/scale;
      h=(arrival?mix(-.5*length,-.062,advance):mix(-.062,.5*length,advance))-stops*length;
      roll=arrival?-.52*(1-smooth(.11,.79,k)):
        -.36*smooth(.06,.44,k)+.548*smooth(.44,.91,k);
      rise=.071*sin(PI*advance);
      lateral=side*(arrival?mix(.073,.104,advance):mix(.104,.073,advance));
    }
    const pivot=roll>0?-.074:.19;
    if(environment.ground){
      // Read the ramp at both ends of this shoe, in world coordinates.
      const a=object.rotation.y, c=cos(a),s=sin(a);
      const x=object.position.x+scale*(h*c+lateral*s);
      const z=object.position.z+scale*(-h*s+lateral*c);
      const heel=environment.ground(x-.074*scale*c,z+.074*scale*s);
      const toe=environment.ground(x+.19*scale*c,z-.19*scale*s);
      roll+=atan2(toe-heel,.264*scale);
      rise+=((pivot<0?heel:toe)-object.position.y)/scale;
    }
    const ankleX=h+pivot*(1-cos(roll))-ankle*sin(roll);
    const ankleY=ankle*cos(roll)-pivot*sin(roll)+rise;
    feet[j].set(ankleX,ankleY,lateral);
    soles[j]=roll;
  }
  const neck=new THREE.Vector3();
  function pose(distance=0,speed=0,time=0){
    if(!environment.t)uniforms.t.value=time;
    uniforms.sitting.value=0;
    uniforms.stature.value=scale;
    const motion=smooth(0,.48,speed);
    const stops=hasStop?(distance-environment.stopDistance)/stride:0;
    const gait=hasStop?stops+.244+(index%2)*.5:distance/stride + .239 + index*.487;
    const cycle=((gait%1)+1)%1;
    const phase=cycle*tau, stridePhase=cos(phase-.18)*motion;
    const breath=sin(time*1.86+index);
    const sway=.028*motion*sin(phase+.03)+.013*(1-motion)*sin(time*.94+index);
    let y=.939-.010*motion-.018*cos(phase*2-.46)*motion+.002*breath;
    root.set(0,0,sway);
    bind(0,pelvis,0,root,-.037*sin(phase)*motion,.137*stridePhase,-.024);
    for(let j=0;j<2;j++){
      step(j,cycle,hasStop?1:motion,stops);
      const hip=transform(hips[j],0,pelvis,j?-hipWidth:hipWidth);
      const dx=feet[j].x-hip.x, dz=feet[j].z-hip.z;
      const reach=thigh+shin-.003;
      y=min(y,feet[j].y+sqrt(max(0,reach*reach-dx*dx-dz*dz))-hip.y);
    }
    joints[0].elements[13]+=y;
    root.set(0,y,sway);
    const lean=-.018-.04*motion-.012*breath;
    bind(1,pelvis,0,root,.037*sin(phase)*motion,-.126*stridePhase,lean);
    transform(neck,1,1.554);
    const glance=.086*sin(.83*time+index*.94)+.076*(1-motion)*sin(1.7*time);
    bind(2,1.554,0,neck,0,glance,-.037+.017*cos(phase*2)*motion+.014*breath);
    for(let j=0;j<2;j++){
      hips[j].y+=y;
      legIK(j);
      const swing=(j?1:-1)*cos(phase-.16)*motion;
      const angle=-.095-.068*motion+.348*swing+.014*breath;
      const flex=.18+.155*motion+.128*swing;
      arms(j,angle,flex,angle+flex-.07);
    }
  }

  // Seat surface y=.455. The wrists hover over a keyboard at x=.48, y=.755.
  function sit(time=0){
    if(!environment.t)uniforms.t.value=time;
    uniforms.sitting.value=1;
    uniforms.stature.value=1;
    const tilt=.014*sin(time*1.4);
    const lean=-.158-.028*sin(time*.74)-.005*cos(time*1.66);
    root.set(0,.55,0);
    bind(0,pelvis,0,root,0,0,-.035);
    bind(1,pelvis,0,root,tilt,.01*sin(time*1.13),lean);
    transform(neck,1,1.554);
    bind(2,1.554,0,neck,tilt*.58,.08*sin(.74*time),-.106+.036*sin(time*1.23));
    for(let j=0;j<2;j++){
      const side=j?-1:1;
      transform(hips[j],0,pelvis,side*hipWidth);
      feet[j].set(j?.468:.339,ankle,side*.138);
      soles[j]=0;
      legIK(j);
      arms(j,0,0,0,true,time);
    }
  }
  pose();
  return { object,height,pose,sit };
}
