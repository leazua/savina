import { createUniverse } from './universe.js';
import { createSkyline } from './skyline.js';
import * as THREE from './vendor/three.module.min.js';
import { createOffice } from './office.js';
import { createVision } from './vision.js';
import { createRetrieval } from './retrieval.js';
import { createCity } from './city.js';
import { createInfrastructure } from './infrastructure.js';

export function createSpace(canvas) {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const scenes=[createOffice,createRetrieval,createCity,createVision,createInfrastructure,createSkyline];
  const paint=[];
  let aspect=1,x=0,y=0,universe,lastTime=0;
  const transition=new THREE.Scene(),camera=new THREE.Camera();
  const frame={value:null},percent={value:0},push={value:0};
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms:{frame,percent,push},depthTest:false,depthWrite:false,transparent:true,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D frame;
    uniform float percent,push;
    varying vec2 v;
    void main(){
      vec2 ray=v-.5;
      float soft=4.*percent*(1.-percent);
      vec2 uv=.5+ray*(1.-.061*push*percent);
      vec2 offset=ray*(.012*push*soft);
      vec3 c=texture2D(frame,uv).rgb*.38;
      c+=(texture2D(frame,uv+offset).rgb+texture2D(frame,uv-offset).rgb)*.21;
      c+=(texture2D(frame,uv+2.*offset).rgb+texture2D(frame,uv-2.*offset).rgb)*.1;
      gl_FragColor=vec4(c*(1.-.22*push*soft),1.-percent);
    }`
  }));
  plane.frustumCulled=false;transition.add(plane);

  // Ask Three for the programs used by each live camera before its entrance.
  // Each renderer facade captures draw calls only during its own preparation.
  function get(id){
    if(paint[id])return paint[id];
    let inspect;
    const facade=new Proxy(renderer,{get:(obj,key)=>key==='render'&&inspect?inspect:obj[key]});
    const draw=scenes[id](facade);
    draw.compile=(args)=>{
      const work=[];
      if(!renderer.compileAsync)return Promise.resolve();
      inspect=(scene,cam)=>{if(scene.isScene)work.push(renderer.compileAsync(scene,cam))};
      const clear=renderer.autoClear;
      try{draw(...args)}finally{inspect=null;renderer.autoClear=clear}
      return Promise.all(work);
    };
    return paint[id]=draw;
  }
  // Warm one shot at a time. Using a 1px scissor on the same framebuffer
  // avoids both a full second frame and a different set of color-space programs.
  // Exercise each shader branch behind the loading screen, including the
  // eclipse on its own, the first solar frame and the close-up laptop.
  const queue=[
    [-1,1.82],[-1,2.42],[-1,2.93],[-1,3.38],[-1,4.22],[-1,5.08],
    [5,.295],[-1,7.08],[0,.13],[0,.0,1],[0,.415],[0,.84],[-2,0],
    [1,.16],[1,.87],[2,.43],[3,.2],[3,.6],[4,.4]
  ];
  // Include the first render and the Earth texture requests in the total.
  const count=queue.length+2;
  let working=false,pending=null,lastInput=-Infinity,previous=-1;
  function prepare(s,t){
    if(!queue.length&&!pending)return;
    const where=s.chapter+s.progress+(s.approach||0)+(s.leaveRoom||0);
    if(previous<0){previous=where;return}
    if(previous!==where){lastInput=t;previous=where}
    if(s.skip||t-lastInput<.22||working)return;
    if(pending){
      const draw=pending;pending=null;
      renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
      try{draw()}finally{renderer.autoClear=true;renderer.setScissorTest(false)}
    }
    if(!queue.length)return;
    const [id,p,focus=0]=queue.shift();
    if(id===-2){
      pending=()=>renderer.render(transition,camera);
      return;
    }
    if(id===-1){
      if(universe){
        const ratio=aspect;
        pending=()=>{if(ratio===aspect)universe(p,t,ratio,0,0,()=>{})};
      }
      return;
    }
    if((id===s.chapter&&s.approach>=1)||(id===5&&s.approach>=.76))return;
    working=true;
    const job=()=>{
      const args=[p,id===3&&p>.3?7:12,aspect,0,0,focus];
      if(id===0&&focus===1)args.push(null,42,.44);
      const draw=get(id);
      draw.compile(args).then(()=>{pending=()=>draw(...args)})
        .catch(()=>{}).finally(()=>{working=false});
    };
    if(document.getElementById('prelude'))job();
    else if(window.requestIdleCallback)window.requestIdleCallback(job,{timeout:600});
    else setTimeout(job,32);
  }
  function layer(id,p,t){
    get(id)(p,t,aspect,x,y,0);
  }
  return {
    get prepared(){
      const remaining=queue.length+Number(working||!!pending)+Number(!universe?.texturesSettled);
      return 1-remaining/count;
    },
    resize(w,h){
      if(!w||!h)return;
      const ratio=Math.min(window.devicePixelRatio||1,1.55,1800/Math.max(w,h));
      if(aspect===w/h&&renderer.getPixelRatio()===ratio&&canvas.width===Math.floor(w*ratio)&&canvas.height===Math.floor(h*ratio))return;
      aspect=w/h;
      if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
      renderer.setSize(w,h,false);
      if(frame.value&&(frame.value.image.width!==canvas.width||frame.value.image.height!==canvas.height)){
        frame.value.dispose();frame.value=null;
      }
    },
    render(s,t){
      const follow=1-Math.exp(-5*Math.min(.05,Math.max(0,t-lastTime)));
      lastTime=t;
      x+=(s.mouseX-x)*follow;y+=(s.mouseY-y)*follow;
      prepare(s,t);
      if(s.chapter===0&&s.approach<1){
        const flight=s.approach*9;
        const city=()=>get(5)(THREE.MathUtils.clamp((flight-6.9)/2.1,0,1),t,aspect,x,y,
          (focus,entry,field)=>get(0)(0,t,aspect,x,y,focus,entry,field,s.leaveRoom));
        if(flight<7.275){
          universe??=createUniverse(renderer);
          universe(flight,t,aspect,x,y,city);
        }else city();
        return;
      }
      // Re-render both sides of the cut as the visitor scrolls. The blend
      // weight belongs to the path so reversing direction retraces it exactly.
      const m=s.blend;
      if(!m){
        if(s.chapter===0)get(0)(s.progress,t,aspect,x,y,0,null,42,1,s);
        else layer(s.chapter,s.progress,t);
        return;
      }
      layer(m.from,m.before,t);
      frame.value??=new THREE.FramebufferTexture(canvas.width,canvas.height);
      renderer.copyFramebufferToTexture(new THREE.Vector2(),frame.value);
      layer(m.from+1,m.after,t);
      percent.value=m.mix;
      push.value=m.from===2?0:1;
      renderer.autoClear=false;
      renderer.render(transition,camera);
      renderer.autoClear=true;
    }
  };
}

