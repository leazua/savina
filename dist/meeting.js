import * as T from './vendor/three.module.min.js';
import {batch,roomLight,WOOD,GLASS,LIT,FLOOR,METAL,WALL} from './meeting-model.js';
import {conversation} from './colleagues.js';
import {meetingLens} from './studio.js';

const {PI,sin,cos}=Math;
const mix=T.MathUtils.lerp, clamp=T.MathUtils.clamp;
const ease=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
const frame=0x1b2433,steel=0x677991,oak=0x81543b;

// Draw only the ink on a physical surface. Neither the people nor the
// transition are textures. The board and plaque stay fixed to the walls.
function print(parent,x,y,z,w,h,paint){
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=Math.round(768*h/w);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  obj.position.set(x,y,z);parent.add(obj);
  function draw(){
    paint(canvas.getContext('2d'),canvas.width,canvas.height);
    map.needsUpdate=true;
  }
  draw();return draw;
}

function board(g,w,h){
  g.fillStyle='#0f2335';g.fillRect(0,0,w,h);
  for(let x=26;x<w;x+=21)for(let y=27;y<h;y+=21){
    g.fillStyle='#27475c';g.fillRect(x,y,2,2);
  }
  const ice='#81b1c9',gold='#e8ae79',mint='#84d2cb';
  g.lineCap='round';g.lineJoin='round';
  const line=(pts,c=ice,d=4)=>{
    g.beginPath();g.strokeStyle=c;g.lineWidth=d;
    pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  };
  function node(x,y,c){
    g.fillStyle='#172d40';g.strokeStyle=c;g.lineWidth=4;
    g.beginPath();g.roundRect(x-47,y-31,94,62,8);g.fill();g.stroke();
    line([[x-26,y-7],[x+26,y-7]],c,6);
    line([[x-26,y+8],[x+8,y+8]],c,5);
  }
  const cy=h*.51;
  line([[113,cy],[256,cy],[256,cy-77],[344,cy-77]]);
  line([[256,cy],[256,cy+76],[344,cy+76]]);
  line([[344,cy-77],[483,cy-77],[483,cy+76],[344,cy+76]]);
  line([[483,cy],[654,cy]]);
  node(123,cy,ice);node(347,cy-77,ice);node(347,cy+76,gold);
  g.beginPath();g.arc(630,cy,43,0,PI*2);g.fillStyle='#143940';g.fill();
  g.strokeStyle=mint;g.lineWidth=4;g.stroke();
  line([[610,cy],[624,cy+14],[651,cy-13]],mint,6);
  g.beginPath();g.ellipse(347,cy+76,79,51,-.13,-.22,6.34);g.strokeStyle=gold;g.lineWidth=3;g.stroke();
}

function furnish(parent,material){
  const b=batch(parent,material);
  b.box(-1.38,1.54,-2.85,7.69,3.18,.17,0x493633,WALL);
  b.box(-2.69,1.53,-2.735,4.88,3.06,.05,0x294760,GLASS);
  for(let i=0;i<6;i++)b.box(-.24-.977*i,1.53,-2.66,.047,3.09,.102,frame);
  for(const y of [.14,2.54])b.box(-2.7,y,-2.66,4.96,.054,.091,frame);
  for(let i=0;i<37;i++)b.box(-.173+i*.072,1.51,-2.68,.046,3.04,.12,i%3?oak:0x906045,WALL);
  b.box(1.09,1.545,-2.537,1.939,1.059,.092,frame,METAL);
  print(parent,1.09,1.545,-2.489,1.879,1.003,board);
  b.box(.99,.349,-2.381,2.61,.63,.432,0x533a31,WOOD);
  b.box(.99,.688,-2.38,2.64,.041,.46,0x916548,WOOD);
  for(let i=0;i<4;i++)b.box(-.29+.656*i,.35,-2.16,.013,.63,.014,frame);
  for(let i=0;i<11;i++)b.box(2.31,1.5,-2.54+i*.113,.065,3.03,.056,oak,WALL);
  b.box(-1.32,2.95,-2.62,7.49,.035,.038,0xffc28d,LIT);
  for(const x of [-.81,.81])b.tube(x,2.727,-.68,.004,.004,1.08,frame);
  b.box(0,2.182,-.68,2.32,.065,.098,frame,METAL);
  b.box(0,2.145,-.68,2.281,.016,.096,0xffe7bd,LIT);
  // A potted plant against the glazing and a smaller one on the credenza.
  for(const [x,y,z,s] of [[-1.98,0,-2.26,1],[2.029,.71,-2.364,.39]]){
    b.tube(x,y+.209*s,z,.18*s,.136*s,.418*s,0x59606a);
    b.tube(x,y+.417*s,z,.174*s,.174*s,.008,0x191e24);
    for(let i=0;i<17;i++){
      const a=i*2.4,d=s*(.06+.14*(i%5)/4),r=s*(.34+.22*cos(i*1.7));
      b.oval(x+d*sin(a),y+.39*s+r*.78,z+d*cos(a),s*.071,r,s*.022,
        [0x236158,0x284637,0x44715f][i%3],0,.28+(i%5)*.133,a,.07,10);
    }
  }
  b.tube(0,.043,0,.384,.408,.054,frame,METAL);
  b.tube(0,.373,0,.169,.131,.663,frame);
  const top=new T.CylinderGeometry(1,1,.064,68);
  const v=top.attributes.position;
  for(let i=0;i<v.count;i++){
    const round=a=>Math.sign(a)*Math.abs(a)**.59;
    v.setXYZ(i,.654*round(v.getX(i)),v.getY(i),.759*round(v.getZ(i)));
  }
  b.shape(top,0,.718,0,0x986b4f,WOOD);
  // Shared speakerphone, stationery, and three separate place settings.
  b.tube(0,.766,0,.092,.103,.031,frame,METAL);
  b.tube(0,.783,0,.067,.067,.006,0x62d4d4,LIT);
  b.tube(0,.787,0,.062,.062,.005,frame);
  for(const [x,z,a] of [[-.405,-.08,.31],[.337,.06,-.42],[.074,-.53,-.12]]){
    b.box(x,.754,z,.261,.006,.19,0x213047,0,0,a);
    b.box(x,.762,z,.249,.009,.182,0xe3dcca,0,0,a);
    for(let j=0;j<6;j++){
      const width=j%3?.135:.093;
      b.box(x+.019*sin(a)*j,.768,z+.019*cos(a)*j-.053,width,.0018,.004,0x767f8a,0,0,a);
    }
    b.tube(x-.076,.773,z,.004,.004,.135,0x192932,METAL,PI/2,a-.19);
  }
  for(const [x,z] of [[-.327,-.462],[.498,-.266],[-.302,.409]]){
    b.tube(x,.808,z,.048,.041,.115,0xc4c4c0);
    b.tube(x,.866,z,.042,.042,.002,0x302326);
    b.shape(new T.TorusGeometry(.032,.006,8,18),x+.052,.811,z,0xc4c4c0);
  }
  for(const [i,c] of [0xebaf5e,0x7fb6c9,0xe9b167].entries()){
    b.box(.184+.096*i,.752,.353-.034*i,.089,.003,.085,c,0,0,.17*i);
  }
  b.finish();
  const shadows=new T.Group();parent.add(shadows);
  const blob=new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial({
    depthWrite:false,transparent:true,
    vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(.014,.013,.028,.71*exp(-23.*dot(v,v)));}`
  }));
  for(const [x,y,z,w,d] of [[-.96,0,.18,1.46,1.43],[.94,0,.26,1.46,1.46],[0,0,-1.04,1.27,1.69],
    [0,0,0,2.22,2.27],[-1.98,0,-2.25,1.19,1.19],[0,.751,0,.48,.45],
    [-.324,.751,-.46,.279,.24],[.494,.751,-.28,.28,.25],[-.307,.751,.403,.26,.23],
    [-.594,.751,.02,.51,1.44],[.61,.751,.13,.51,1.44],[0,.751,-.685,1.1,.53]]){
    const o=blob.clone();o.position.set(x,y,z);o.rotation.x=-PI/2;o.scale.set(w,d,1);shadows.add(o);
  }
}

function doorway(parent,material){
  const front=new T.Group();parent.add(front);
  const b=batch(front,material);
  b.box(-1.34,2.781,0,7.49,.617,.134,0x2d3544,WALL);
  b.box(-1.34,2.459,0,7.49,.066,.133,frame,METAL);
  b.box(-.49,.009,0,2.37,.018,.109,steel,METAL);
  b.box(1.575,1.22,0,1.667,2.45,.114,0x302931,WALL);
  for(let i=0;i<22;i++)b.box(.797+.075*i,1.223,.075,.047,2.441,.064,oak,WOOD);
  b.box(1.586,2.412,.116,1.589,.013,.033,0xffd7a1,LIT);
  for(const x of [-4.99,-3.4,-1.25,.721,2.406])b.box(x,1.216,0,.061,2.44,.145,frame,METAL);
  b.box(-3.12,.031,.004,3.74,.062,.106,frame,METAL);
  b.box(-1.364,1.119,.084,.026,.564,.035,0xa6b3c6,METAL);
  for(const y of [.88,1.36])b.box(-1.364,y,.042,.021,.019,.086,steel,METAL);
  b.box(1.545,1.481,.129,.538,.422,.04,frame,METAL);
  b.box(1.545,1.681,.154,.502,.008,.008,0xffb46f,LIT);
  b.finish();
  let lang=document.documentElement.lang;
  const sign=print(front,1.545,1.48,.151,.519,.389,(g,w,h)=>{
    g.fillStyle='#132135';g.fillRect(0,0,w,h);
    g.fillStyle='#deedf8';g.font='500 298px Inter, sans-serif';g.fillText('01',54,337);
    g.font='500 54px Inter, sans-serif';
    g.fillStyle='#b8d2e3';g.fillText(lang==='vi'?'PHÒNG HỌP':'MEETING ROOM',71,486);
    g.fillStyle='#f5b275';g.beginPath();g.arc(655,103,21,0,PI*2);g.fill();
  });
  const glass=new T.Mesh(new T.PlaneGeometry(3.74,2.42),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;void main(){
      float frost=1.-smoothstep(.045,.047,abs(v.y-.47));
      float reflection=smoothstep(.45,.49,fract(v.x+.24*v.y))*.12;
      gl_FragColor=vec4(.34,.56,.72,.104+.38*frost+reflection);
    }`
  }));
  glass.position.set(-3.12,1.21,0);front.add(glass);
  return (z,visible)=>{
    front.position.z=z;
    front.visible=visible;
    if(visible&&lang!==document.documentElement.lang){lang=document.documentElement.lang;sign()}
  };
}

export function createMeeting(world){
  const room=new T.Group();
  world.add(room);
  const material=roomLight(room.position);
  furnish(room,material);
  const front=doorway(room,material);
  const speak=conversation(room,material);
  // The two rooms share a corridor. Resize the meeting bay to the portrait
  // lens while keeping the doorway at the same world-space threshold.
  const shell=batch(room,material);
  shell.box(-5.15,1.605,-.5,.13,3.31,1,0x3a424e,WALL);
  shell.box(2.397,1.605,-.5,.119,3.31,1,0x37404e,WALL);
  shell.box(-1.32,3.29,-.5,7.53,.06,1,0x212a38);
  const walls=shell.finish();
  const floor=batch(room,material);
  floor.box(-1.399,-.065,4.66,7.62,.116,17.79,0x393b4b,FLOOR);
  const hall=batch(room,material);
  hall.box(7.94,-.085,5.72,11.11,.11,2.8,0x393b4b,FLOOR);
  const corridor=hall.finish();
  floor.finish();
  const eye=new T.Vector3(),aim=new T.Vector3();
  const sightLine=meetingLens();
  return (t,aspect,mx,my,exit,entry,camera,target,offset)=>{
    room.visible=exit<1;
    if(!room.visible)return;
    const phone=aspect<.9,lens=sightLine(aspect);
    const doorZ=-lens.gaze.z+.28;
    room.position.set(-6.96,0,3.15-doorZ);
    walls.position.z=doorZ;
    walls.scale.z=doorZ+2.89;
    corridor.position.z=-room.position.z;
    // The incoming facade is the cutaway side. Once inside, the door is
    // behind the lens and its jambs enter only when we pull back into the hall.
    front(doorZ,exit>0);
    speak(t);
    const back=ease(0,.381,exit),slide=ease(.306,.975,exit);
    const settle=ease(.42,1,exit);
    const inside=1-ease(.09,Math.min(.85,1.3/aspect),entry?.z||0);
    const drift=inside*(1-back);
    aim.copy(room.position);aim.y=1.005;
    eye.copy(aim).add(lens.eye).sub(lens.gaze);
    if(entry)eye.add(entry);
    eye.x+=drift*(.046*sin(t*.39)+.053*mx);
    eye.y+=drift*(.026*sin(t*.44)+.036*my);
    // The camera and the look target travel at different times. The timber
    // return crosses the lens before the operator comes into view.
    eye.x=mix(mix(eye.x,room.position.x-.52,back),camera.position.x,slide);
    eye.y=mix(mix(eye.y,1.39,back),camera.position.y,slide);
    eye.z=mix(mix(eye.z,6.69,back),camera.position.z,settle);
    aim.x=mix(aim.x,target.x,ease(.312,.828,exit));
    aim.y=mix(aim.y,1.17,back);
    aim.y=mix(aim.y,target.y,settle);
    aim.z=mix(aim.z,target.z,slide);
    camera.position.copy(eye);target.copy(aim);
    const lateral=phone?0:clamp((aspect-.93)*.21,0,.136);
    offset.x=mix(-1000*aspect*lateral*drift,offset.x,settle);
    offset.y=mix((phone?79:23)*drift,offset.y,settle);
    camera.fov+=back*(1-settle)*(phone?15:3);
  };
}
