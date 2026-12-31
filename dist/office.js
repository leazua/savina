import * as T from './vendor/three.module.min.js';
import {createTracker} from './tracker.js';
import {createWorker} from './worker.js';
import {room} from './floor.js';
import {createWorkbench} from './workbench.js';
import {createProjection} from './projection.js';
import {createNotebook} from './notebook.js';
import {enclose,approachLens} from './studio.js';
import {createMeeting} from './meeting.js';

const {PI,sin,cos,max,min,abs}=Math;
const ramp=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);

// Each device has an emissive display. A source, an agent and a
// destination respond in sequence, all animated on the same timebase.
function screen(id){
  const c=document.createElement('canvas');c.width=352;c.height=198;
  const g=c.getContext('2d'),texture=new T.CanvasTexture(c);
  texture.colorSpace=T.SRGBColorSpace;
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const path=(pts,col,w)=>{
    g.beginPath();g.strokeStyle=col;g.lineWidth=w;
    pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  };
  const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()};
  const ice='#b9faff',peak='#ffffff',aqua='#77dbff';
  g.lineJoin='round';g.lineCap='round';
  let prev=-1;
  return {texture,update(t,q,mode,arrival){
    const k=Math.floor(t*16);if(k===prev)return;prev=k;
    rect(0,0,352,198,mode>.55?'#040917':'#021633');
    rect(0,0,352,14,'#193d5a');
    for(let i=0;i<3;i++)rect(10+i*10,4,5,5,i===0?peak:aqua);
    if(id===1){
      // At desk height the monitor shows a work queue. At room scale the
      // camera reads its lighter, larger scan marks.
      g.save();
      rect(0,14,352,184,'#0b182a');
      rect(0,14,65,184,'#10223a');
      for(let i=0;i<4;i++){
        rect(8,54+13*i,43-i*4,3,i===1?'#86caed':'#3e5a71');
        rect(8,128+13*i,31+i*6,3,'#395875');
      }
      rect(12,24,27,10,'#408dc1');
      rect(78,29,65,5,ice);rect(150,29,29,5,'#42617b');
      for(let i=0;i<3;i++)dot(307+12*i,31,3,i?'#557296':ice);
      for(let i=0;i<5;i++){
        const y=52+i*28;
        const k=1.-Math.min(1,abs(q*6.-i-.6));
        rect(75,y-6,260,24,'#122c45');
        g.globalAlpha=k*.77;
        rect(75,y-6,260,24,'#205885');g.globalAlpha=1;
        dot(89,y+6,6,i===2?'#a47e66':'#406986');
        rect(102,y+1,76+(i*49)%43,3.5,'#a5cfe3');
        rect(102,y+9,97+(i*26)%37,2,'#597995');
        rect(261,y+4,35,3,'#637e97');
        g.lineWidth=1.5;g.beginPath();g.arc(314,y+6,5,0,2*PI);g.strokeStyle=i<2?'#7be4d6':'#dfb48a';g.stroke();
        if(i<2)path([[311,y+6],[313,y+8],[317,y+4]],ice,1.4);
        else path([[314,y+2],[314,y+6],[317,y+7]],'#f1bd8e',1.);
      }
      g.globalAlpha=1.-arrival;
      rect(0,14,352,184,mode>.55?'#040917':'#021633');
      for(let i=0;i<5;i++){
        const w=78+117*(.5+.5*sin(i*12+1.1*t));
        rect(40,46+i*29,13,10,aqua);
        rect(70,46+i*29,w,10,(i+4)%5===Math.floor(q*6)?peak:ice);
      }
      rect(63,39+(q*6%5)*29,222,2,peak);
      g.restore();
    }else{
      for(let i=0;i<3;i++){
        const y=41+i*51;
        g.strokeStyle=aqua;g.lineWidth=4;g.strokeRect(54,y,29,29);
        rect(106,y+9,157-i*20,10,ice);
        if(q>.762||i<2)path([[57,y+12],[67,y+22],[86,y]],peak,7);
      }
    }
    texture.needsUpdate=true;
  }};
}

function buildStation(id){
  let seed=733;
  const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const faces=[],intensity=[],edges=[],points=[],lighting=[];
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3();
  // Bake the fixed office objects into one depth surface, a return cloud
  // and a sparse contour pass. Measurements use metres.
  function add(g,x,y,z,weight=.4,rx=0,ry=0,rz=0,outline=true){
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(outline){
      const line=new T.EdgesGeometry(g,39),v=line.attributes.position.array;
      for(let i=0;i<v.length;i++)edges.push(v[i]);line.dispose();
    }
    const geo=g.index?g.toNonIndexed():g;
    const v=geo.attributes.position;
    for(let k=0;k<v.count;k+=3){
      a.fromBufferAttribute(v,k);b.fromBufferAttribute(v,k+1);c.fromBufferAttribute(v,k+2);
      faces.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
      intensity.push(weight,weight,weight);
      ab.subVectors(b,a);ac.subVectors(c,a);
      const size=ab.clone().cross(ac).length()*.5;
      const n=Math.min(26000,Math.floor(size*(weight<=.11?200:weight<.3?2420:4390)+rnd()));
      for(let i=0;i<n;i++){
        let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}
        points.push(a.x+u*ab.x+v*ac.x,a.y+u*ab.y+v*ac.y,a.z+u*ab.z+v*ac.z);
        lighting.push((.19+.87*rnd()**1.6)*Math.sqrt(weight));
      }
    }
    if(geo!==g)geo.dispose();g.dispose();
  }
  const box=(x,y,z,w,h,d,...args)=>add(new T.BoxGeometry(w,h,d),x,y,z,...args);
  const cylinder=(x,y,z,r,h,w=.5,rx=0,rz=0)=>add(new T.CylinderGeometry(r,r,h,28),x,y,z,w,rx,0,rz);
  const cable=(list,r=.006,w=.38)=>{
    const curve=new T.CatmullRomCurve3(list.map(p=>new T.Vector3(...p)));
    add(new T.TubeGeometry(curve,36,r,8,false),0,0,0,w,0,0,0,false);
  };
  if(id===0){
    // Round meeting table. The hinged laptop is rendered independently.
    cylinder(.57,.705,0,.739,.047,.31);
    cylinder(.57,.36,0,.052,.66,.32);cylinder(.57,.028,0,.35,.039,.31);
    for(let k=0;k<2;k++)box(.47,.738+k*.01,-.535,.26,.009,.176,.42,0,-.06+k*.12);
    add(new T.CylinderGeometry(.05,.044,.108,34,1,true),.852,.783,.48,.62);
    add(new T.TorusGeometry(.031,.006,8,24),.852,.788,.529,.54,0,PI/2);
    cylinder(.852,.826,.48,.049,.002,.1);
  }else if(id===2){
    // The shared task board stands on twin rails and four locking casters.
    for(const sign of [-1,1]){
      const z=sign*.472;
      box(.888,.66,z,.048,1.21,.041,.59);box(.883,.071,z,.62,.036,.038,.46);
      for(const center of [.612,1.14])cylinder(center,.035,z,.035,.036,.52,PI/2);
    }
    box(.861,1.335,0,.075,.794,1.367,.59);
    box(.92,1.314,0,.042,.528,1.02,.35);
    box(.751,.902,0,.178,.018,.83,.69);
    cylinder(.716,.921,.204,.016,.182,.79,PI/2);
  }else{
  // Table, inset keyboard, mouse, monitor mount and cable loom.
  box(.681,.716,0,.91,.038,1.93,.34);
  box(.681,.69,0,.88,.021,1.89,.22);
  for(const k of [-1,1]){
    box(.69,.36,k*.84,.082,.689,.069,.22);
    box(.69,.031,k*.84,.69,.032,.066,.18);
  }
  box(.82,.747,0,.22,.024,.32,.49);box(.865,.882,0,.039,.26,.069,.43);
  box(.841,1.119,0,.04,.482,.83,.28);
  box(.868,1.12,0,.029,.289,.54,.15);
  cable([[.878,1.02,.05],[.95,.786,-.03],[.936,.75,-.23],[1.14,.716,-.37],[1.169,.43,-.275]]);
  box(.475,.745,.007,.16,.02,.443,.38);
  for(let j=0;j<5;j++)for(let i=0;i<15;i++){
    if(j===0&&i>3&&i<11)continue;
    box(.413+j*.03,.759,-.195+i*.028+(i===3&&j===0?.1:0),.023,.008,j===0&&i===3?.21:.022,.7,0,0,0,false);
  }
  box(.49,.739,.381,.244,.007,.22,.16);
  const mouse=new T.SphereGeometry(1,18,12);mouse.scale(.062,.027,.035);add(mouse,.466,.75,.363,.55);
  // Adjustable office chair and casters.
  cylinder(.0,.244,0,.031,.31,.22);
  for(let i=0;i<5;i++){
    const u=PI*i*.4;
    cable([[0,.104,0],[cos(u)*.12,.094,sin(u)*.12],[cos(u)*.282,.061,sin(u)*.282]],.017,.31);
    cylinder(cos(u)*.282,.039,sin(u)*.282,.034,.032,.28,PI/2);
  }
  const seat=new T.SphereGeometry(1,28,14);seat.scale(.286,.055,.26);add(seat,.0,.401,0,.21);
  const back=new T.SphereGeometry(1,28,18);back.scale(.05,.26,.226);
  add(back,-.206,.707,0,.29,0,0,.11,false);
  for(const k of [-1,1]){
    cable([[0,.372,k*.12],[-.045,.4,k*.239],[-.03,.62,k*.24]],.013,.33);
    box(.012,.626,k*.241,.198,.023,.05,.25);
    cable([[-.16,.442,k*.072],[-.235,.534,k*.12],[-.247,.835,k*.19],[-.215,.928,k*.143]],.011,.3);
  }
  // Cantilever lamp with a weighted foot and a narrow opal diffuser.
  cylinder(.939,.751,.736,.09,.024,.28);
  cylinder(.939,.95,.736,.011,.384,.42);
  box(.752,1.147,.736,.408,.029,.055,.32);
  box(.716,1.131,.736,.317,.008,.044,.998);
  // A notebook, pen and cup.
  box(.59,.751,-.46,.262,.025,.179,.46,0,-.14,0);
  box(.59,.766,-.46,.267,.003,.182,.28,0,-.14,0);
  cylinder(.58,.775,-.467,.0045,.138,.74,0,1.04);
  add(new T.CylinderGeometry(.05,.04,.108,32,1,true),.749,.79,.604,.68);
  add(new T.TorusGeometry(.031,.006,8,24),.749,.787,.652,.54,0,PI/2);
  cylinder(.749,.829,.604,.048,.001,.1);
  }
  const make=(arr,weights)=>{
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));
    if(weights)g.setAttribute('brightness',new T.Float32BufferAttribute(weights,1));return g;
  };
  const geo=make(faces,intensity);geo.computeVertexNormals();
  return [geo,make(points,lighting),make(edges)];
}

const deskV=`
  uniform float px;
  attribute float brightness;
  varying vec3 wp,lp;
  varying float power,kind;
  void main(){
    lp=position; kind=brightness;
    wp=(modelMatrix*vec4(position,1.)).xyz;
    vec4 view=viewMatrix*vec4(wp,1.);
    power=brightness;
    #ifdef HITS
      gl_PointSize=clamp(px*(.96+.88*brightness)*clamp(9./-view.z,.72,1.35),1.,3.2);
      gl_Position=projectionMatrix*view;
      gl_Position.z-=.000012*gl_Position.w;
    #else
      vec3 N=mat3(modelMatrix)*normal;
      power*=.016+.082*max(0.,N.y)+.15*pow(1.-abs(dot(normalize(N),normalize(wp-cameraPosition))),2.);
      gl_Position=projectionMatrix*view;
    #endif
  }`;
const deskF=`
  uniform float t,scan,mode,arrival,isPhone,detail;
  varying vec3 wp,lp; varying float power,kind;
  void main(){
    float d=abs(scan-wp.x-wp.z*.46-.12*sin(wp.z*2.)+.22*wp.y);
    float spot=exp(-d*1.12);
    vec3 color=mix(vec3(.42,.45,.71),vec3(.86,.92,1.),mode);
    color=mix(color,vec3(.04,.7,1.),clamp(.45+spot*.9-mode*.54,.0,1.));
    #ifdef HITS
      float a=1.-smoothstep(.15,.51,length(gl_PointCoord-.5));
      gl_FragColor=vec4(power*color*(.95+1.37*spot),a*(1.-.947*arrival)*(1.-.976*detail));
    #else
      
      vec3 raw=vec3(.003,.005,.014)+power*color*(.96+.56*spot);
      vec3 N=normalize(cross(dFdx(wp),dFdy(wp)));
      vec3 L=normalize(vec3(.75,1.19,.02)-lp);
      float key=clamp(N.y*.72+.24*abs(N.z)+.14,.05,1.);
      float edge=pow(1.-abs(dot(N,normalize(cameraPosition-wp))),2.);
      float lightFall=max(dot(N,L),0.)*exp(-1.9*abs(lp.z));
      vec3 shaded=vec3(.023,.032,.064)+(.29+.5*kind)*vec3(.18,.2,.27)*key;
      shaded+=vec3(.11,.22,.29)*lightFall+vec3(.19,.16,.12)*edge;
      if(abs(kind-.34)<.001 || abs(kind-.31)<.001){
        float grain=sin(lp.x*162.+.6*sin(lp.z*7.))*sin(lp.x*381.+lp.z);
        shaded=vec3(.265,.198,.163)*(.27+.73*key)*(.96+.05*grain);
        shaded+=vec3(.036,.15,.211)*lightFall;
        shaded*=1.-.65*exp(-10.*length((lp.xz-vec2(.48,0.))*vec2(1.,.37)));
      }
      shaded*=.62+.38*smoothstep(0.,.94,lp.y);
      float pool=exp(-9.*dot(lp.xz-vec2(.706,.739),lp.xz-vec2(.706,.739)));
      shaded+=vec3(.44,.28,.144)*pool*key*max(0.,1.-abs(lp.y-.742)*5.);
      if(kind>.99)shaded=vec3(1.,.86,.66);
      vec3 finalColor=mix(raw,shaded,arrival);
      if(detail>.0){
        vec3 lacquer=shaded*.51;
        if(abs(kind-.31)<.001){
          float footprint=length(max(abs(lp.xz-vec2(.527,0.))-vec2(.23,.352),vec2(0.)));
          float lit=exp(-4.*length((lp.xz-vec2(.64,.0))*vec2(1.1,.74)));
          float spill=exp(-19.*length(lp.xz-vec2(.858,.478)));
          float heightMask = step(.69,lp.y);
          vec3 satin=vec3(.019,.026,.048)+vec3(.19,.31,.43)*lit+vec3(.085,.043,.022)*exp(-6.*abs(lp.z-.61));
          satin+=vec3(.07,.066,.11)*edge+.014*sin(512.*lp.x)*sin(430.*lp.z);
          lacquer=satin*(1.-.97*exp(-27.*footprint)-spill)*(.25+.75*heightMask);
        }
        finalColor=mix(finalColor,lacquer,detail);
      }
      gl_FragColor=vec4(finalColor,1.);
    #endif
  }`;

export function createOffice(renderer){
  const world=new T.Scene(),scene=new T.Group(),camera=new T.PerspectiveCamera(42,1,.12,44);
  world.background=new T.Color(0x000105);
  world.add(scene);
  const meeting=createMeeting(world),offset=new T.Vector2();
  const track=createTracker(renderer);
  const viewport=new T.Vector2(),target=new T.Vector3();
  const u={detail:{value:0},arrival:{value:0},px:{value:1},isPhone:{value:0},scan:{value:-2},mode:{value:0},t:{value:0}};
  u.meetingBay={value:0};
  room(scene,u);
  const shell=enclose(scene,u);

  const surface=new T.ShaderMaterial({uniforms:u,vertexShader:deskV,fragmentShader:deskF,
    side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const trace=new T.ShaderMaterial({uniforms:u,vertexShader:deskV,fragmentShader:deskF,
    defines:{HITS:1},transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const pencil=new T.LineBasicMaterial({color:0xa8d5ff,transparent:true,opacity:.29,depthWrite:false});
  const sprite=document.createElement('canvas');sprite.width=sprite.height=128;
  const ctx=sprite.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  ['#fffffffe','#ffffffad','#ffffff54','#ffffff13','#ffffff00'].forEach((c,i)=>g.addColorStop([0,.14,.33,.66,1][i],c));
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const halo=new T.CanvasTexture(sprite);
  function glow(parent,x,y,z,w,h,color,power){
    const obj=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity:power,
      depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
    obj.position.set(x,y,z);obj.scale.set(w,h,1);parent.add(obj);return obj;
  }
  const stations=[];
  const names=['01   REQUEST','02   AI AGENT','03   TOOLS'];
  const task=['READ','PLAN','ACT'];
  for(let i=0;i<3;i++){
    const [solid,cloud,edge]=buildStation(i);
    const group=new T.Group();scene.add(group);
    group.add(new T.Mesh(solid,surface),new T.Points(cloud,trace),new T.LineSegments(edge,pencil));
    const active={value:0};
    const worker=i===1?createWorker({...u,active}):null;
    if(worker)group.add(worker.object);
    const desktop=i===0?createWorkbench():screen(i);
    const book=i===0?createNotebook(desktop.texture):null;
    const [w,h,x,y,tilt]=[[.681,.4,.81,.95,-.34],[.797,.446,.816,1.12,0],[1.3,.733,.82,1.335,0]][i];
    if(book)group.add(book.object);
    else{
      const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:desktop.texture,side:T.DoubleSide}));
      panel.rotation.order='ZYX';panel.rotation.y=-PI/2;panel.rotation.z=tilt;
      panel.position.set(x,y,0);group.add(panel);
    }
    const light=glow(group,x-.08,y,0,2.15,1.44,0x0cbaeb,.34);
    const field=glow(group,.42,.076,.01,4.72,2.7,0x0d67c3,.32);
    const mist=glow(group,.29,.88,.18,2.02,2.06,0x076cca,.28);
    const mark={center:new T.Vector3(),y,size:[i===0?.31:.069,h+.057,w+.045],title:names[i],sub:'',pad:4};
    stations.push({group,worker,desktop,book,light,field,mist,active,mark});
  }
  // Arc positions are recomputed only when the layout changes. The moving
  // packet and its light stay on the same curve as the dashed guide.
  const paths=[];
  const sweep=glow(scene,0,.14,.23,4.13,7.15,0x0278df,.37);
  const bounce=glow(scene,0,1.07,-2.15,4.36,3.32,0x0b59e9,.18);
  for(let i=0;i<2;i++){
    const guide=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0x80eaff,
      opacity:.38,transparent:true,depthWrite:false,dashSize:.046,gapSize:.041}));
    const mote=new T.Mesh(new T.SphereGeometry(.033,10,8),new T.MeshBasicMaterial({color:0xf1ffff}));
    scene.add(guide,mote);
    const halo=glow(mote,0,0,0,.63,.63,0x15d7ff,.84);
    const tail=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xbafaff,transparent:true,opacity:.8,depthWrite:false}));
    scene.add(tail);
    paths.push({guide,mote,halo,tail});
  }
  const lamp=glow(stations[1].group,.702,1.121,.737,.62,.23,0xffbd7e,.29);
  const wash=glow(stations[1].group,.719,.786,.718,.64,.29,0xffad6c,.075);
  const skylight=glow(scene,.44,2.46,.88,3.25,.69,0xffb278,.17);
  const A=stations.map(s=>s.mark);
  let narrow=null,lens,priorLayout=-1;
  function position(phone,layout=0){
    priorLayout=layout;
    lens=approachLens(phone);
    narrow=phone;u.isPhone.value=phone?1:0;
    const places=phone?[[-1.64,-1.57,1.13],[.46,.7,.666],[-.92,3.76,1.29]]:
      [[-3.32,-1.12,1.16],[-.24,1.4,.622],[3.19,-.17,1.98]];
    for(const [i,s] of stations.entries()){
      const [x,z,yaw]=places[i];
      s.group.position.set(x,0,z);
      if(phone&&i===2){
        // Move the task board around the outside of the camera path.
        s.group.position.x+=3.88*layout;
        s.group.position.z-=3.9*layout*layout;
      }
      s.group.rotation.y=yaw;
      s.mark.yaw=yaw;
      s.mark.center.set(.815,s.mark.y,0).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw).add(s.group.position);
    }
    for(const [i,v] of paths.entries()){
      const start=A[i].center.clone(),end=A[i+1].center.clone();
      start.y+=.146;end.y+=.153;
      const mid=start.clone().lerp(end,.5);
      mid.y=2.23;mid.z+=.15;
      v.curve=new T.QuadraticBezierCurve3(start,mid,end);
      v.guide.geometry.setFromPoints(v.curve.getPoints(96));v.guide.computeLineDistances();
      v.tail.geometry.setFromPoints(v.curve.getPoints(14));
    }
  }
  const point=new T.Vector3(),aimLaptop=new T.Vector3(),fromLaptop=new T.Vector3();
  const ink=glow(stations[0].group,1.09,.945,0,2.36,1.56,0x3957b9,.08);
  const projection=createProjection();
  stations[0].group.add(projection.object);
  const pearl=glow(stations[0].group,.965,1.05,-.31,1.3,1.03,0x4b9ee8,.09);
  function renderView(t,aspect,mx,my,exit,entry,field){
    camera.fov=field;
    camera.near=entry?max(.06,entry.z*.57):.08;
    camera.far=48+(entry?entry.z:0);
    camera.aspect=aspect;
    meeting(t,aspect,mx,my,exit,entry,camera,target,offset);
    camera.lookAt(target);
    camera.setViewOffset(1000*aspect,1000,offset.x,offset.y,1000*aspect,1000);
    renderer.render(world,camera);
    if(scene.visible)track(camera,A,t);
  }
  return (p,t,aspect,mx,my,focus=0,entry=null,field=42,exit=1,pointer=null)=>{
    const phone=aspect<.9;
    // No keyboard, displays or scan updates until the camera is in the hall.
    scene.visible=exit>.24;
    u.meetingBay.value=exit<1?1:0;
    if(!scene.visible)return renderView(t,aspect,mx,my,exit,entry,field);
    const layout=phone?ramp(.34,.69,focus):0;
    if(narrow!==phone||priorLayout!==layout)position(phone,layout);
    renderer.getDrawingBufferSize(viewport);
    const mode=ramp(.414,.61,p), orbit=ramp(.0,.98,p);
    const dive=ramp(.311,.604,p),detail=ramp(.365,.582,p);
    u.detail.value=detail;
    ink.material.opacity=.116*detail;
    pearl.material.opacity=.149*detail;
    // At the glass the room is a shaded interior. The scan takes over as
    // the shot rises above desk height to reveal the workflow.
    const arrival=ramp(.42,.99,focus);
    u.arrival.value=arrival;
    shell.visible=arrival>.0001;
    lamp.material.opacity=.27*arrival;
    wash.material.opacity=.098*arrival;
    skylight.material.opacity=.19*arrival;
    pencil.opacity=(.29-.233*arrival)*(1.-.82*detail);
    const phase=(.163*t+.162)%1;
    const sample=projection.update(t,p,min(1.72,max(.7,viewport.y/820)),phone,camera,pointer);
    const scan=phase*12.4-6.1;
    u.px.value=min(1.5,max(.74,viewport.y/886));u.t.value=t;
    u.mode.value=mode;u.scan.value=scan;
    sweep.material.rotation=-.42;sweep.position.x=scan;sweep.position.z=-scan*.26;
    bounce.position.x=scan+1.1;
    sweep.material.opacity=.51-.33*mode;
    bounce.material.opacity=.19-.06*mode;
    const soft=(1-.925*arrival)*(1-.978*detail);
    sweep.material.opacity*=soft;bounce.material.opacity*=soft;
    for(const [i,s] of stations.entries()){
      const diff=scan-s.mark.center.x-.46*s.mark.center.z+.245;
      const distance=Math.abs(phase-(.204+.29*i));
      const pulsed=Math.exp(-270*distance*distance);
      const amp=1-ramp(.1,2.28,abs(diff));
      s.active.value=min(1,.53+.68*amp+.69*pulsed);
      s.mark.alpha=(.905+.095*amp+.14*pulsed)*(1-ramp(.31,.421,p));
      s.mark.title=names[i];
      s.mark.sub=(phone||i===1)?'':task[i];
      s.light.material.opacity=.24+.25*amp+.29*pulsed;
      s.field.material.opacity=.41+.24*amp+.21*pulsed;
      s.mist.material.opacity=.15+.14*amp+.17*pulsed;
      s.mist.material.color.setRGB(.006+.074*mode,.144,.71);s.field.material.color.setRGB(.004+.09*mode,.128-.041*mode,.59-.14*mode);
      s.mist.material.opacity*=.32+.68*soft;s.field.material.opacity*=soft;s.light.material.opacity*=1-.33*arrival;
      s.worker?.sit(t*(1+.087*i)+i*1.92);
      s.mist.material.opacity*=1.-.965*detail;
      s.light.material.opacity*=1.-.952*detail;
      s.desktop.update(t,phase,mode,arrival,detail,sample);
      s.book?.update(t,arrival,detail,u.px.value,sample);
    }
    for(const [i,v] of paths.entries()){
      const a=.204+i*.29,q=(phase-a)/.29;
      v.mote.visible=v.tail.visible=q>=0&&q<=1&&arrival<.89&&detail<.13;
      v.guide.material.opacity=(1.-ramp(.30,.42,p))*(1.-arrival)*(.66+.29*mode)*(p<.18?ramp(.0,.18,p+.034):1);
      if(!v.mote.visible)continue;
      v.curve.getPoint(q,v.mote.position);
      v.halo.material.opacity=.68+.26*sin(q*PI);
      const line=v.tail.geometry.attributes.position;
      for(let j=0;j<line.count;j++){
        v.curve.getPoint(max(0,q-.098*(1-j/(line.count-1))),point);
        line.setXYZ(j,point.x,point.y,point.z);
      }
      line.needsUpdate=true;
    }
    // Wider overhead framing keeps the scene at the scale of a spatial scan.
    const yaw=(phone?.015+.058*orbit:.025-.14*orbit)+.038*sin(t*.204)+mx*(phone?.022:.033);
    const pitch=(phone?.81:.82)-.195*mode+my*.047+.032*sin(t*.176);
    const R=phone?max(11.55,6.53/aspect)*(1-.012*orbit):(11.36-1.27*ramp(.02,.5,p)-.92*mode)*max(1,1.38/aspect);
    target.set(phone?0:.15+.095*orbit,.62,phone?.51:-.08+.32*orbit);
    camera.position.set(target.x+R*sin(yaw)*cos(pitch),target.y+R*sin(pitch),target.z+R*cos(yaw)*cos(pitch));
    if(focus>0){
      const seat=stations[1].group.position;
      const close=target.clone().set(seat.x+(phone?.23:.31),.88,seat.z-.17);
      const vantage=close.clone().sub(lens.gaze).add(lens.eye);
      if(entry)vantage.add(entry);
      camera.position.lerp(vantage,focus);
      target.lerp(close,focus);
      for(const a of A)a.alpha*=1.-ramp(.28,.88,focus);
    }
    if(dive>0){
      // Keep a constant subject size change per unit of travel. The sight
      // line and camera move together from the overview onto the real lid.
      const laptop=stations[0].group;
      const drift=.068*sin(t*.275)+.056*mx+.265*(1-ramp(.56,1.,p));
      const bearing=laptop.rotation.y-PI/2+.394+drift;
      const elevation=.39+.029*my+.051*cos(t*.247)+.061*(1-ramp(.59,1.,p));
      const opening=ramp(.545,.83,p);
      const lensDistance=(1.58+(phone?.227:.168)*opening)*max(1,1.026/aspect);
      aimLaptop.set(.667,.871+(phone?.144:.081)*opening,.002-(phone?.041:.15)*opening).applyQuaternion(laptop.quaternion).add(laptop.position);
      const travel=1.-Math.pow(1.-dive,1.3);
      target.lerp(aimLaptop,travel);
      const tilt=T.MathUtils.lerp(pitch,elevation,dive);
      const pan=T.MathUtils.lerp(yaw,bearing,dive)+.17*sin(PI*dive);
      const radius=R*Math.pow(lensDistance/R,dive);
      fromLaptop.set(sin(pan)*cos(tilt),sin(tilt),cos(pan)*cos(tilt));
      camera.position.copy(target).addScaledVector(fromLaptop,radius);
    }
    // Frame the operator on the right as the AI agents chapter begins.
    const intro=ramp(.53,.99,focus)*(1-ramp(.11,Math.min(.85,1.3/aspect),entry?.z||0));
    const dx=phone?0:-aspect*((43+36*orbit)*(1-focus)+intro*151+(aspect<1.4?31:91)*dive);
    const dy=(phone?79:50+24*mode)*(1-focus)+intro*(phone?136:14)+dive*(phone?61:aspect<1.4?45:-28);
    offset.set(dx,dy);
    renderView(t,aspect,mx,my,exit,entry,field-3.4*dive);
  };
}
