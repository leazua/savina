// Scroll distance, camera position, optional page anchor. The camera clock
// also drives the captions and the blend between adjacent 3D scenes.
const path=[
  [0,0],
  [2.10,.90],           // align with the disk
  [3.65,1.80],          // cross its rim
  [6.65,3.60,'exit'],
  [8.50,5,'about'],
  [11.95,7.50],         // skyline
  [15,9.56,'story'],    // discovery meeting
  [19.1,12.34],         // office and AI agents
  [22.55,14.23,'software'],
  [23.8,14.91],         // search
  [27.05,16.97],        // prediction
  [30.15,18.94],        // vision and speech
  [33.1,20.77],         // infrastructure
  [35.65,22.31,'end']
];
// Give the cockpit and Earth approach more travel without changing the
// original camera curves, captions, or the speed of the surrounding shots.
// Each interval uses the original path coordinates and an extra scroll length.
const holds=[
  [5.79,8.04,.72],    // cockpit glass and asteroids
  [9.20,11.63,.78]    // Earth until the skyline takes over
];
function cameraUnits(distance){
  for(const [start,end,extra] of holds){
    if(distance<=start)break;
    if(distance>=end+extra){distance-=extra;continue}
    const t=(distance-start)/(end+extra-start);
    // Ramp into and out of a constant cruising speed over 16% at each end.
    const edge=.16;
    const area=t<edge?t*t/(2*edge):t>1-edge?1-edge-(1-t)**2/(2*edge):t-edge/2;
    return distance-extra*area/(1-edge);
  }
  return distance;
}
// Invert the distance once for links, including anchors inside either shot.
function scrollAt(u){
  let lo=u,hi=u+holds.reduce((sum,p)=>sum+p[2],0);
  for(let i=0;i<36;i++){
    const mid=(lo+hi)/2;
    if(cameraUnits(mid)<u)lo=mid;else hi=mid;
  }
  return +hi.toFixed(8);
}
export const marks=Object.fromEntries(path.filter(p=>p[2]).map(([u,,id])=>[id,scrollAt(u)]));
export const lastFrame=path.at(-1)[1];

// Use the same tangent on both sides of each waypoint, so the camera
// changes speed continuously and retraces the path on reverse scroll.
const slope=path.map((_,i)=>{
  const a=path[Math.max(i-1,0)],b=path[Math.min(i+1,path.length-1)];
  return (b[1]-a[1])/(b[0]-a[0]);
});
export function flightPosition(units){
  if(units<=0)return 0;
  if(units>=marks.end)return lastFrame;
  units=cameraUnits(units);
  let i=0;
  while(path[i+1][0]<units)i++;
  const [start,a]=path[i],[end,b]=path[i+1];
  const span=end-start,t=(units-start)/span;
  return a+(b-a)*t*t*(3-2*t)+span*t*(1-t)*((1-t)*slope[i]-t*slope[i+1]);
}

// Increase travel per pixel uniformly for mouse, keyboard and touch.
// Gesture smoothing and the positions of the shots stay independent of it.
export const travelSpeed=1.2;
export function setTravel(home,height){
  const unit=Math.max(1.8*height,Math.min(1500,2.5*height))/travelSpeed;
  for(const id of ['about','story','software','end']){
    home.style.setProperty('--'+id+'-at',marks[id]*unit+'px');
  }
  return unit;
}
