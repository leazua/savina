// Ease for a short, fixed time at either end. The middle is linear.
export function glide(t,duration){
  if(t<=0)return 0;
  if(t>=duration)return 1;
  const r=Math.min(200,duration/2);
  if(t<r)return .5*t*t/r/(duration-r);
  if(t>duration-r)return 1-.5*(duration-t)**2/r/(duration-r);
  return (t-r*.5)/(duration-r);
}

// One destination and velocity per gesture, even when it crosses the last
// camera shot into the reading sections or back again.
export function createJourney(){
  let motion=null;
  function cancel(){motion=null}
  function push(el,delta,now,{detail,fine,flightEnd,readingStart}){
    const y=el.scrollTop;
    if(!motion||el!==motion.el||Math.abs(y-motion.last)>1){
      motion={el,last:y,position:y,target:y,velocity:0,active:false};
    }
    const m=motion;
    if(!m.active){
      m.time=now-8;
      m.detail=detail;
      m.rate=detail ? (fine ? .022 : .016) : (fine ? .014 : .0095);
    }
    m.flightEnd=flightEnd;
    m.fade=Math.max(1,readingStart-flightEnd);
    // Reverse immediately when reading. In the flight, preserve signed travel.
    if((detail||y>flightEnd)&&delta*(m.target-m.position)<0){
      m.target=m.position;
      m.velocity=0;
    }
    const bottom=el.scrollHeight-el.clientHeight;
    m.target=Math.max(0,Math.min(bottom,m.target+delta));
    if((m.target-m.position)*m.velocity<=0)m.velocity=0;
    m.active=true;
  }
  function frame(now){
    const m=motion;
    if(!m?.active)return null;
    // A link, scrollbar drag or native scroll takes control immediately.
    if(Math.abs(m.el.scrollTop-m.last)>1){cancel();return null}
    // Split long frames into short steps. After a suspended tab, resume the
    // glide instead of showing the entire missed movement in one frame.
    const elapsed=Math.min(64,Math.max(0,now-m.time));
    m.time=now;
    const steps=Math.max(1,Math.ceil(elapsed/8)),dt=elapsed/steps;
    for(let i=0;i<steps;i++){
      // Blend damping while the sticky stage leaves the viewport. A continuous
      // spin reaches the same reading pace as a fresh gesture on Capabilities.
      const t=m.detail?1:Math.min(1,Math.max(0,(m.position-m.flightEnd)/m.fade));
      const blend=t*t*(3-2*t);
      const k=.013+(m.rate-.013)*blend,decay=Math.exp(-k*dt);
      const remaining=m.target-m.position;
      const threshold=120+400*blend,softness=45+135*blend;
      const extra=Math.abs(remaining)-threshold;
      const pull=m.detail||extra<=0?remaining:Math.sign(remaining)*(threshold+softness*Math.log1p(extra/softness));
      const c=m.velocity-k*pull;
      m.position+=pull+(c*dt-pull)*decay;
      m.velocity=(m.velocity-k*c*dt)*decay;
      if(Math.abs(m.target-m.position)<.2||(m.target-m.position)*remaining<=0){
        m.position=m.target;
        m.velocity=0;
        m.active=false;
        break;
      }
    }
    m.el.scrollTop=m.position;
    m.last=m.el.scrollTop;
    return m.position;
  }
  return {push,frame,cancel};
}
