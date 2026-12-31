import * as T from './vendor/three.module.min.js';
import {batch,METAL,SKIN} from './meeting-model.js';

const {sin,cos,sqrt,PI,max}=Math;
const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
function pivot(parent,x=0,y=0,z=0){
  const joint=new T.Group();
  joint.position.set(x,y,z);parent.add(joint);return joint;
}

// All three sit facing local +Z. Hands have independent targets on the table
// so leaning forward moves the shoulders without sliding the listening hands.
function arm(actor,material,side,shirt,skin,cuff){
  const upper=pivot(actor),lower=pivot(actor),hand=pivot(actor);
  const b=batch(upper,material),f=batch(lower,material),h=batch(hand,material);
  b.loft([[-.331,.034,.032],[-.316,.058,.056],[-.29,.059,.061],
    [-.241,.054,.052],[-.235,.062,.061],[-.17,.064,.069],[-.078,.07,.075],
    [.004,.068,.068],[.04,.053,.055],[.054,.018,.028]],shirt,0,12);
  b.finish();
  f.loft([[-.26,.042,.035],[-.215,.043,.041],[-.21,.052,.048],[-.183,.05,.046],
    [-.109,.061,.057],[-.096,.057,.052],[-.057,.064,.062],[-.01,.058,.059],
    [.02,.044,.043],[.044,.021,.027]],shirt,0,12);
  f.tube(0,-.255,0,.039,.037,.038,cuff);
  f.finish();
  h.oval(0,.002,.034,.042,.023,.064,skin,SKIN);
  h.oval(-side*.035,.001,.055,.014,.014,.045,skin,SKIN,0,-side*.46);
  for(let k=0;k<4;k++){
    const x=side*(k-1.5)*.018;
    const length=[.04,.045,.042,.034][k];
    h.oval(x,-.003,.071+length,.0094,.0095,length+.008,skin,SKIN,.056,x*2.7,0,8);
  }
  h.finish();
  const shoulder=new T.Vector3(),elbow=new T.Vector3(),axis=new T.Vector3();
  const pole=new T.Vector3(),down=new T.Vector3(0,-1,0),dir=new T.Vector3();
  function align(bone,a,b){
    bone.position.copy(a);
    bone.quaternion.setFromUnitVectors(down,dir.subVectors(b,a).normalize());
  }
  return (torso,lift,reach,spread,tilt)=>{
    shoulder.set(side*.177,.439,0).applyQuaternion(torso.quaternion).add(torso.position);
    const wrist=hand.position.set(side*(.136+spread),.784+lift,.367+reach);
    axis.subVectors(wrist,shoulder);
    const d=axis.length(),along=(.307**2-.263**2+d*d)/(2*d);
    axis.normalize();
    pole.set(side*.39,-1,-.12);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(pole,sqrt(max(0,.307**2-along**2)));
    align(upper,shoulder,elbow);align(lower,elbow,wrist);
    hand.rotation.set(.088-tilt,-side*(.36+spread*2),side*tilt*2.93,'YXZ');
  };
}

function face(torso,material,id,skin,hair){
  const head=pivot(torso,0,.57,0),b=batch(head,material);
  b.loft([[.003,.03,.032,.048],[.018,.05,.052,.034],
    [.051,.068,.075,.017],[.091,.078,.087,.009],[.112,.079,.082,.008],
    [.139,.081,.087,.007],[.171,.08,.09,.002],[.2,.069,.08],
    [.219,.046,.054],[.227,.022,.03]],skin,SKIN,24,(v,s,c,i)=>{
      if(i===4)v[2]-=.003*c;
      if(i===1)v[2]+=.012*c*c*c;
    });
  b.loft([[.071,.012,.008,.096],[.081,.014,.015,.097],
    [.104,.007,.009,.089],[.127,.008,.005,.086]],skin,SKIN,10);
  const eyes=pivot(head,0,.11,.086),lids=batch(eyes,material);
  for(const s of [-1,1]){
    b.oval(s*.078,.09,0,.013,.025,.017,skin,SKIN,-.18);
    if(id!==1)b.oval(s*.081,.069,.011,.006,.006,.006,0xfed2a0,METAL);
    b.oval(s*.034,.132,.085,.023,.0046,.004,hair,0,0,s*.4,-s*.062);
    lids.oval(s*.032,0,-.004,.014,.005,.004,0x30242a,0,0,s*.39);
    lids.oval(s*.031,0,-.001,.005,.006,.004,0x171622);
    if(id===1){
      const ring=new T.TorusGeometry(.025,.0023,6,20);
      b.shape(ring.scale(1.13,.79,1),s*.034,.112,.096,0x262536,METAL,0,s*.18);
      b.box(s*.073,.118,.043,.004,.005,.098,0x302e37,METAL,0,-s*.18);
    }
  }
  if(id===1)b.box(0,.114,.1,.019,.004,.005,0x272836,METAL);
  lids.finish();
  const lips=batch(head,material);
  lips.oval(0,0,0,.019,.004,.004,0x702e32);
  const mouth=lips.finish();mouth.position.set(0,.048,.092);
  // Swept fringe, sideburns, crown and a different outline at the nape.
  b.loft([[.032,.057,.055,-.038],[.075,.075,.074,-.029],
    [.131,.088,.084,-.019],[.177,.09,.105,-.001],
    [.21,.08,.096,-.006],[.235,.057,.076,-.01],[.248,.021,.031,-.015]],hair,0,28,
    (v,s,c,i)=>{
      if(i<4)v[1]+=[.137,.106,.057,.025][i]*smooth(.0,.88,c)+s*.013;
      if(i>2)v[0]+=sin(c*4.9+i*.58)*.004;
    });
  if(id===0){
    b.oval(0,.181,-.11,.073,.07,.07,hair);
    b.oval(-.044,.193,.062,.046,.037,.056,hair,0,.14,.12,-.54);
    for(const s of [-1,1])b.oval(s*.074,.131,.039,.012,.052,.02,hair,0,.44);
  }else if(id===1){
    for(let k=-3;k<4;k++)b.oval(k*.018,.212-.003*k*k,.059,.022,.041,.058,
      hair,0,-.53,.05,.59);
  }else{
    b.loft([[-.116,.095,.044,-.091],[-.07,.109,.061,-.077],[.027,.095,.062,-.062],
      [.123,.09,.083,-.027],[.167,.086,.079,-.013]],hair,0,24,
      (v,s,c,i)=>{v[1]+=.009*sin(9*s+i);v[2]+=.026*s*s});
    for(const s of [-1,1])b.oval(s*.077,.056,.016,.018,.113,.038,hair,0,.19);
  }
  b.finish();
  return (t,yaw,pitch,talk)=>{
    head.rotation.set(pitch,yaw,.026*sin(.93*t+id),'YXZ');
    const blink=max(0,cos(1.73*t+2.9*id));
    eyes.scale.y=1-.95*blink**125;
    mouth.scale.y=.8+talk*(1.15+.72*sin(18.4*t)+.54*sin(24.2*t));
    mouth.position.y=.048-.0017*mouth.scale.y;
  };
}

function colleague(parent,material,id,x,z,yaw){
  const [shirt,skin,hair]=[
    [0xc2a182,0xcd8764,0x34242b],[0x789bbb,0xbc7555,0x1c1d2a],[0x27516a,0xdf9d7a,0x492d28]
  ][id];
  const actor=pivot(parent,x,0,z);actor.rotation.y=yaw;
  const seat=batch(actor,material),slate=0x202d43,frame=0x303b50;
  seat.oval(0,.417,0,.292,.048,.269,slate);
  seat.oval(0,.677,-.205,.27,.281,.058,slate,0,-.12);
  seat.oval(0,.681,-.234,.242,.243,.046,frame,0,-.12);
  seat.tube(0,.245,0,.034,.037,.334,frame,METAL);
  for(let i=0;i<5;i++){
    const a=i*PI*.4;
    seat.box(.141*sin(a),.076,.141*cos(a),.037,.027,.278,frame,METAL,.16,a);
    seat.tube(.263*sin(a),.034,.263*cos(a),.034,.034,.034,slate,0,PI/2,a);
  }
  for(const s of [-1,1]){
    seat.oval(s*.107,.532,.18,.087,.092,.292,slate);
    seat.tube(s*.115,.308,.404,.084,.054,.434,slate,0,.13);
    seat.oval(s*.115,.063,.436,.062,.058,.134,0x161923);
  }
  seat.finish();
  const torso=pivot(actor,0,id===1?.587:.563,0),b=batch(torso,material);
  const w=id===1?1:.92;
  b.loft([[-.053,.199,.154],[.038,.185,.148],[.155,.158,.118],[.27,.175,.13],
    [.35,.194,.137],[.45,.224,.119],[.48,.215,.103],[.527,.093,.081]],
    shirt,0,20,(p,s,c,i)=>{p[0]*=w;p[2]+=.004*cos(15.*s+i*.61)});
  b.tube(0,.536,0,.055,.062,.147,skin,SKIN);
  const collar=id===1?0xaac1d0:0xc3bbb5;
  b.loft([[.328,.014,.01,.131],[.412,.055,.024,.105],[.494,.089,.067,.036],
    [.523,.077,.09,.012],[.552,.068,.066]],collar);
  for(const s of [-1,1])b.box(s*.069,.415,.122,.042,.176,.012,shirt,0,-.294,0,-s*.421);
  if(id===1){
    b.box(0,.405,.141,.022,.18,.007,0x374d67);
    b.box(0,.492,.116,.032,.032,.028,0x374d67,0,0,0,.785);
  }else b.oval(.121,.414,.117,.009,.009,.006,0xf8cc94,METAL);
  b.finish();
  const look=face(torso,material,id,skin,hair);
  const hands=[-1,1].map(s=>arm(actor,material,s,shirt,skin,collar));
  return (t,turns)=>{
    const speak=turns[id];
    const beat=t*3.87+id*1.76;
    const glance=id===0?-.54+1.11*turns[2]+.12*sin(.9*t):
      id===1?.43-.98*turns[2]:-.39+.94*turns[1];
    const nod=(1-speak)*max(0,cos(2.03*t+id*2.89))**7;
    torso.rotation.set(.084+.068*speak+.023*sin(t*1.57+id),.16*glance,.023*cos(beat*.3),'YXZ');
    look(t,glance+.058*sin(t*1.8+id),-.12+.171*nod+.051*speak*sin(beat),speak);
    for(let i=0;i<2;i++){
      const active=(i===(id%2)?1:.37+.29*sin(beat*.42))*speak;
      const lift=active*(.138+.065*sin(beat+i)+.021*cos(beat*1.8));
      hands[i](torso,lift,active*(.018+.058*cos(beat+i)),active*(.049+.046*sin(beat*.8+i)),active*(.57+.18*sin(beat+i)));
    }
  };
}

export function conversation(parent,material){
  const people=[
    colleague(parent,material,0,.019,-1.049,.0),
    colleague(parent,material,1,-.959,.17,2.091),
    colleague(parent,material,2,.93,.26,-2.116)
  ];
  const turns=[0,0,0];
  return t=>{
    // Offset handovers give the listeners time to turn before a reply.
    const phase=(t+.76)%10;
    turns[0]=1-smooth(3.16,3.88,phase)+smooth(9.42,10,phase);
    turns[1]=smooth(3.72,4.32,phase)*(1-smooth(6.24,6.95,phase));
    turns[2]=smooth(6.85,7.46,phase)*(1-smooth(9.04,9.59,phase));
    for(let i=0;i<3;i++)people[i](t,turns);
  };
}
