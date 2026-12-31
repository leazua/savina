import { createUniverse } from './universe.js';
import { preloadEarth } from './earth.js';
import { createSkyline } from './skyline.js';
import * as THREE from './vendor/three.module.min.js';
import { createOffice } from './office.js';
import { createVision } from './vision.js';
import { createRetrieval } from './retrieval.js';
import { createCity } from './city.js';
import { createInfrastructure } from './infrastructure.js';

export function createSpace(canvas) {
  if(document.getElementById('prelude'))preloadEarth();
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
  // Prepare GPU resources in travel order. The loading screen can absorb
  // expensive constructors that would otherwise stall the visible animation.
  // Reserve one solar pass for the textures. The other scenes can prepare
  // while the network is busy without adding new jobs to the progress bar.
  const earthPass=[-1,5.08];
  const queue=[
    [-1,1.82],[-1,2.42],[-1,2.93],[-1,3.38],[-1,4.22],
    [5,.295],[-1,7.08],[0,.13],[0,.0,1],[0,.415],[0,.84],[-2,0],
    [1,.16],[1,.87],[2,.43],[3,.2],[3,.6],[4,.4],earthPass
  ];
  const shots=queue.length;
  let working=false,due=0,complete=false;
  const started=new Set(),compiling=new Set();
  const remaining=()=>queue.length;
  function argsFor([id,p,focus=0]){
    const args=[p,id===3&&p>.3?7:12,aspect,0,0,focus];
    if(id===0&&focus===1)args.push(null,42,.44);
    return args;
  }
  // Three traverses the whole scene (including hidden meshes) on compile.
  // Link once per scene, then draw every original viewpoint for its uploads.
  async function link(shot){
    const id=shot[0];
    started.add(id);
    compiling.add(id);
    try{await get(id).compile(argsFor(shot))}
    catch(err){console.warn('Scene preparation skipped',err)}
    finally{compiling.delete(id)}
  }
  function idleLink(s,shot){
    working=true;
    due||=performance.now()+160;
    const job=deadline=>{
      working=false;
      if(document.hidden||s.reduced||s.light<=0||document.documentElement.classList.contains('detail-open'))return;
      if(deadline&&!deadline.didTimeout&&deadline.timeRemaining()<6&&performance.now()<due)return;
      due=0;
      // Split construction from linking during interactive scrolling.
      const id=shot[0];
      if(!paint[id]){
        try{get(id)}catch(err){started.add(id);console.warn('Scene preparation skipped',err)}
      }else link(shot);
    };
    if(window.requestIdleCallback)window.requestIdleCallback(job,{timeout:Math.max(1,due-performance.now())});
    else setTimeout(job,32);
  }
  function prepare(s,t){
    if(!queue.length||working)return;
    const loading=!!document.getElementById('prelude');
    const stop=performance.now()+7;
    // Start one independent scene per frame while the previous program
    // links. Keep the draw order and never count an in-flight shot as done.
    if(loading&&compiling.size<2){
      const next=queue.find(([id])=>id>=0&&!started.has(id));
      if(next)link(next);
    }
    for(let n=0;n<(loading?3:1)&&queue.length;n++){
      const shot=queue[0], [id,p]=shot;
      if(shot===earthPass&&universe&&!universe.texturesSettled)return;
      if(compiling.has(id))return;
      const active=id===5?s.approach>=.76:id>=0&&s.approach>=1&&s.chapter===id;
      if(!active&&id>=0&&!started.has(id)){
        if(!loading)idleLink(s,shot);
        return;
      }
      renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
      try{
        if(id===-2)renderer.render(transition,camera);
        else if(id===-1){
          if(universe&&s.approach*9<p)universe(p,t,aspect,0,0,()=>{});
        }else if(!active)paint[id]?.(...argsFor(shot));
      }catch(err){console.warn('Warm frame skipped',err)}
      finally{renderer.autoClear=true;renderer.setScissorTest(false)}
      queue.shift();
      if(performance.now()>=stop)return;
    }
  }
  function layer(id,p,t){
    get(id)(p,t,aspect,x,y,0);
  }
  return {
    prime(){
      if(universe||!renderer.extensions.has('KHR_parallel_shader_compile'))return;
      // Issue links before the first animation tick. The office constructs
      // CPU-side geometry while the GPU works on the opening programs.
      universe=createUniverse(renderer,aspect);
      renderer.compile(transition,camera);
      link(queue.find(([id])=>id===0));
    },
    get progress(){
      return complete?1:Math.max(0,(shots-remaining())/(shots+1));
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
      if(lastTime){
        prepare(s,t);
        // Don't shade the invisible full-screen disk between warm-up shots.
        // Always draw the final frame before revealing the canvas.
        if(remaining()&&s.y===0&&!s.skip&&document.getElementById('prelude'))return;
      }
      lastTime=t;
      x+=(s.mouseX-x)*follow;y+=(s.mouseY-y)*follow;
      if(s.chapter===0&&s.approach<1){
        const flight=s.approach*9;
        const city=()=>get(5)(THREE.MathUtils.clamp((flight-6.9)/2.1,0,1),t,aspect,x,y,
          (focus,entry,field)=>get(0)(0,t,aspect,x,y,focus,entry,field,s.leaveRoom));
        if(flight<7.275){
          universe??=createUniverse(renderer);
          universe(flight,t,aspect,x,y,city);
          // Only a real, full-size opening frame can complete startup.
          if(!remaining())complete=true;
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

