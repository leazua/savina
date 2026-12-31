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
  // Prepare GPU resources in travel order. The loading screen can absorb
  // expensive constructors that would otherwise stall the visible animation.
  const queue=[
    [-1,1.82],[-1,2.42],[-1,2.93],[-1,3.38],[-1,4.22],[-1,5.08],
    [5,.295],[-1,7.08],[0,.13],[0,.0,1],[0,.415],[0,.84],[-2,0],
    [1,.16],[1,.87],[2,.43],[3,.2],[3,.6],[4,.4]
  ];
  const shots=queue.length;
  let working=false,pending=null,due=0,earthPending=false;
  const remaining=()=>queue.length+Number(working||!!pending);
  function prepare(s,t){
    if(working)return;
    // Only draw to the default framebuffer immediately before the live draw.
    // The tiny scissor preserves the same colour-space programs as the shot.
    if(pending){
      const draw=pending;pending=null;
      renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
      try{draw()}
      catch(err){console.warn('Warm frame skipped',err)}
      finally{renderer.autoClear=true;renderer.setScissorTest(false)}
      if(!document.getElementById('prelude'))return;
    }
    // If the first solar pass ran before its textures arrived, stage the
    // uploads once before the visitor reaches the planet.
    if(earthPending&&universe.texturesSettled){
      earthPending=false;
      if(s.approach*9<2.93)queue.unshift([-1,2.93]);
    }
    if(!queue.length)return;
    // Construction, shader compilation and upload get separate slices.
    // Keep the original deadline when idle time is scarce during long scrolls.
    const shot=queue[0];
    working=true;
    due||=performance.now()+160;
    const job=async deadline=>{
      try{
        if(document.hidden||s.reduced||s.light<=0||document.documentElement.classList.contains('detail-open'))return;
        if(deadline&&!deadline.didTimeout&&deadline.timeRemaining()<6&&performance.now()<due)return;
        due=0;
        const [id,p,focus=0]=shot;
        const active=id===5?s.approach>=.76:id>=0&&s.approach>=1&&s.chapter===id;
        if(id>=0&&!active&&!paint[id]){
          get(id);
          if(!document.getElementById('prelude'))return;
        }
        queue.shift();
        if(active)return;
        if(id===-2){pending=()=>renderer.render(transition,camera);return}
        const ratio=aspect;
        if(id===-1){
          if(universe&&s.approach*9<p)pending=()=>{
            if(ratio!==aspect)return;
            universe(p,t,ratio,0,0,()=>{});
            if(p>=2.93)earthPending=!universe.texturesSettled;
          };
          return;
        }
        const args=[p,id===3&&p>.3?7:12,ratio,0,0,focus];
        if(id===0&&focus===1)args.push(null,42,.44);
        const draw=paint[id];
        await draw.compile(args);
        pending=()=>{if(ratio===aspect)draw(...args)};
      }catch(err){
        if(queue[0]===shot)queue.shift();
        console.warn('Scene preparation skipped',err);
      }finally{working=false}
    };
    if(document.getElementById('prelude'))job();
    else if(window.requestIdleCallback)window.requestIdleCallback(job,{timeout:Math.max(1,due-performance.now())});
    else setTimeout(job,32);
  }
  function layer(id,p,t){
    get(id)(p,t,aspect,x,y,0);
  }
  return {
    get progress(){
      return Math.max(0,1-remaining()/shots);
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

