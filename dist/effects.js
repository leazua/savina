const $=s=>document.querySelector(s);
const TAU=2*Math.PI, {sin,cos,pow,abs,floor,max,min}=Math;
const clamp=v=>min(1,max(0,v));
function surface(canvas,ratio){
  const c=canvas.getContext('2d');
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=min(devicePixelRatio||1,ratio);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
  }
  c.setTransform(dpr,0,0,dpr,0,0);
  return [c,w,h];
}
// A Bayer threshold field makes the transition cut through live text and imagery together.
function footerGrid(){
  const history=[];
  let lastT=-1,cached;
  const canvas=$('#trails');
  return (s,t)=>{
    if(!s.reduced&&t-lastT<.025)return;
    lastT=t;
    const [c,w,h]=surface(canvas,1.25);
    const x=s.clientX,y=s.clientY-s.foot;
    const last=history[history.length-1];
    if(!s.reduced&&x>0&&y>=0&&y<=h&&(!last||Math.hypot(last.x-x,last.y-y)>2)){
      if(last){
        const count=Math.min(15,Math.floor(Math.hypot(x-last.x,y-last.y)/32));
        for(let i=1;i<count;i++)history.push({x:last.x+(x-last.x)*i/count,y:last.y+(y-last.y)*i/count,t});
      }
      history.push({x,y,t});
    }
    while(history.length&&(history[0].t<t-1.7||history.length>47||s.reduced))history.shift();
    if(!history.length&&cached===w+h)return;
    c.clearRect(0,0,w,h);
    const size=w<640?42:64;
    c.strokeStyle='rgba(169,180,184,.125)';
    c.lineWidth=.75;c.beginPath();
    for(let j=0;j<h;j+=size){c.moveTo(0,j);c.lineTo(w,j)}
    for(let i=0;i<w;i+=size){c.moveTo(i,0);c.lineTo(i,h)}
    c.stroke();cached=w+h;
    if(!history.length)return;
    cached=-1;
    const radius=Math.min(115,w*.19),step=4;
    let x1=w,x2=0,y1=h,y2=0;
    for(const pt of history){
      x1=min(x1,pt.x);x2=max(x2,pt.x);y1=min(y1,pt.y);y2=max(y2,pt.y);
      pt.energy=(1-(t-pt.t)/1.7)*1.18;
    }
    c.fillStyle='#dc1e32';c.globalAlpha=.83;
    for(let i=floor((x1-radius)/step);i<(x2+radius)/step;i++){
      for(let j=floor((y1-radius)/step);j<(y2+radius)/step;j++){
        let power=0;
        for(const pt of history){
          const a=i*step-pt.x, b=j*step-pt.y;
          power=max(power,pt.energy-(a*a+b*b)/(radius*radius));
        }
        if(power<.04)continue;
        const r=step*min(1,power*(.7+.44*(i%2===j%2)));
        c.fillRect(i*step,j*step,r,r);
      }
    }
    c.globalAlpha=1;
  };
}
// Keep the door between the discussion and the typing shot on devices
// without a WebGL context, including when scrolling back up the page.
function stillFrame({chapter,approach,leaveRoom,progress}){
  if(chapter===0){
    if(approach<.27)return 'hero';
    if(approach<.65)return 'orbit';
    if(approach<.78)return 'planet';
    if(approach<.94)return 'landmark';
    if(leaveRoom<.26)return 'meeting';
    if(leaveRoom<.68)return 'door';
    if(approach<1)return 'desk';
    return progress<.51?'agents':'software';
  }
  if(chapter===1)return progress<.54?'search':'source';
  if(chapter===2)return progress<.72?'city':'zoom';
  if(chapter===3)return progress<.5?'vision':'tracking';
  return progress<.58?'engineering':'serving';
}
export function createEffects(s){
  const trail=footerGrid();
  const canvas=$('#world'),still=$('#still');
  let space,failed=false,booting=false,rendered=false;
  async function prepare(){
    booting=true;
    try {
      const module=await import('./space.js');
      canvas.addEventListener('webglcontextlost',()=>{
        space=null;failed=true;canvas.style.opacity=0;still.style.opacity='1';
      });
      space=module.createSpace(canvas);
      space.resize(s.width,s.height);
      if(!s.reduced&&s.width&&s.height&&document.getElementById('prelude'))space.prime();
    }catch(e){failed=true;space=null; console.info('Using the 2D motion layer.',e.message)}
  }
  // Start the module request during page setup, before the first animation tick.
  // Direct links and reduced motion keep their existing on-demand behaviour.
  if(!s.reduced&&!document.documentElement.classList.contains('detail-open')&&(!location.hash||location.hash==='#home'))prepare();
  function resize(){
    space?.resize(s.width,s.height);
  }
  return {resize,
    get initialized(){return !!space||failed||s.reduced},
    get progress(){return failed||s.reduced?1:space?.progress??0},
    get ready(){return rendered||failed||s.reduced},
    frame(t){
    if(s.light>0&&!s.reduced&&!booting)prepare();
    if(!s.reduced&&s.light>0){

      if(space){
        try{
          space.render(s,t);
          canvas.style.opacity=s.intensity;
          still.style.opacity='0';
          rendered=true;
        }catch(err){
          console.warn('Rendering stopped',err);
          space=null;failed=true;canvas.style.opacity=0;
        }
      }
      if(!space){
        still.className=stillFrame(s)+'-still';still.style.opacity='1';
      }
    }
    if(s.foot<s.height)trail(s,t);
  }};
}
