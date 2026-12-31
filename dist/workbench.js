import * as T from './vendor/three.module.min.js';

// Unit-height trace shared by the notebook display and its spatial extension.
// u=0..1 maps to x=572..1224, positive sample height rises from pixel 564.
const levels=[.18,.27,.23,.30,.48,.46,.36,.39,.57,.66,.59,.45,.51,.62,.53,.43,.45,.57,.68,.67,.61,.67,.76,.81,.75,.65,.68,.74,.66,.59,.65,.74];
export function forecast(u,t){
  const x=Math.min(1,Math.max(0,u));
  // Slide the signal along a continuous, cubic-interpolated history. The
  // forecast is smoother than the measured values before the current point.
  const h=1+x*22+.64*Math.sin(t*.46)+.28*Math.sin(1.13*t+x*3);
  const i=Math.floor(h),f=h-i;
  const a=levels[Math.max(0,i-1)],b=levels[i],c=levels[i+1],d=levels[i+2];
  const base=b+.5*f*((c-a)+f*((2*a-5*b+4*c-d)+f*(3*b-a-3*c+d)));
  const motion=Math.sin(25*x+1.35*t)*.034+Math.cos(16*x-.82*t)*.028;
  const detail=.022*Math.sin(123*x+t*2.2)+.011*Math.cos(206*x+t*2.5)+.007*Math.sin(319*x-t);
  return base+motion+detail*(1-.91*T.MathUtils.smoothstep(x,.47,.56));
}

// One display texture inside the hinged screen, from the distant office view
// to the software close-up. The entered call and its preview share a clock.
export function createWorkbench(){
  const screen=document.createElement('canvas');
  screen.width=1280;screen.height=750;
  const g=screen.getContext('2d');
  const texture=new T.CanvasTexture(screen);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const {PI,sin,cos,max,min,floor}=Math;
  const ramp=(lo,hi,value)=>T.MathUtils.smoothstep(value,lo,hi);
  function rect(x,y,w,h,c,r=0){
    g.fillStyle=c;
    if(!r){g.fillRect(x,y,w,h);return}
    g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  }
  function dot(x,y,r,c){
    g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill();
  }
  function text(s,x,y,size,c,mono=false,bold=false){
    g.fillStyle=c;
    g.font=(bold?'600 ':'400 ')+size+'px '+(mono?'Consolas, monospace':'Inter, sans-serif');
    g.fillText(s,x,y);
    return g.measureText(s).width;
  }
  function line(coords,c,w=2){
    g.beginPath();coords.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  const white='#edf6ff',muted='#7d96b7',ice='#76e0fa',lilac='#bca3fc',peach='#ffd3a3';
  const mint='#81f4d2',lavender='#c7bbff',sky='#86c3ff';
  const code=[
    [['import ',lilac],['grid ',white],['as ',lilac],['ai',sky]],
    [],
    [['data ',white],['= ',sky],['ai.',sky],['read',mint],['(',white],['"power"',peach],[')',white]],
    [['trend ',white],['= ',sky],['ai.',sky],['model',white],['.predict',mint],['(',white]],
    [['    data',white],[',',muted]],
    [['    horizon',sky],['=',white],['"12h"',peach]],
    [[')',white]],
    [],
    [['ai.',sky],['plot',mint],['(data, trend)',white]]
  ];
  function application(t,detail,scan){
    const phase=t*.217%1,beat=.5+.5*sin(t*4.9);
    const progress=ramp(.43,.79,detail);
    const bg=g.createLinearGradient(0,30,1250,720);
    bg.addColorStop(0,'#131b2e');bg.addColorStop(.4,'#0b1121');bg.addColorStop(1,'#090e19');
    rect(0,0,1280,750,bg);
    const fog=(x,y,r,c)=>{
      const f=g.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,c);f.addColorStop(1,'transparent');
      rect(x-r,y-r,r*2,r*2,f);
    };
    fog(1130,355,620,'#353e8b66');
    fog(715,525,338,'#116bab31');
    g.lineCap='round';g.lineJoin='round';
    // Editor chrome
    rect(0,0,1280,66,'#192135');
    [0,1,2].forEach(i=>dot(37+25*i,33,7.5,['#ed948d','#ebc182','#79d4ab'][i]));
    line([[155,25],[147,33],[155,41]],'#93a4c2',3);
    line([[185,25],[193,33],[185,41]],'#687999',3);
    const title='Energy / forecast.py';
    g.textAlign='center';
    text(title,640,41,23,'#cfdbf0',true);
    g.textAlign='left';
    line([[1186,23],[1209,23],[1209,43],[1186,43],[1186,23]],muted,2.5);
    line([[1197,24],[1197,42]],muted,2.5);
    for(let j=0;j<3;j++)dot(1236+j*9,33,2.6,muted);
    rect(0,66,1280,1,'#36415c');
    rect(0,67,518,68,'#0c1221');rect(0,67,286,68,'#18223a');
    rect(0,67,286,3,sky);
    text('⟨⟩',26,109,25,sky,true,true);
    text('forecast.py',74,110,24,white,true);
    line([[248,94],[260,106]],muted);line([[260,94],[248,106]],muted);
    line([[459,90],[459,111],[477,100.5],[459,90]],mint,3);
    rect(0,135,518,1,'#2e3b56');
    const row=scan<.24?2:scan<.66?3:8;
    const y0=192,step=46;
    rect(0,y0+step*row-33,518,46,'#689eff1a');
    rect(0,y0+step*row-33,4,46,'#91b8ff');
    line([[80,y0+step*3+18],[80,y0+step*6-30]],'#30415a',1.5);
    for(const [j,parts] of code.entries()){
      const y=y0+j*step;
      text(String(j+1),29,y,23,j===row?sky:'#62799b',true);
      let x=76;
      for(const [s,c] of parts)x+=text(s,x,y,29,c,true);
      if(j===row&&t*1.6%1<.65)rect(x+5,y-24,2.7,31,white);
    }
    rect(0,611,518,139,'#0a101d');
    rect(0,611,518,1.4,'#2a3954');
    text('›',32,666,32,mint,true,true);text('python forecast.py',71,665,24,'#dee9ff',true);
    text('Sample stream',72,712,23,'#8ba3c2',true);
    for(let i=0;i<3;i++)dot(32+i*7,704,2.7,i===floor(phase*12)%3?mint:'#416073');
    for(let i=0;i<14;i++){
      const h=4+18*wave(i,t);
      rect(362+i*8,704-h/2,4,h,i<8?mint:sky,2);
    }
    function wave(i,q){return (.5+.5*cos(i*.94-q*4))*(.64+.36*sin(i*1.98-q*2))}
    rect(518,66,1.6,684,'#32425f');
    // Model preview. Timing and coordinates are shared with the raised trace.
    const left=572,right=1224,base=564,W=652,H=330;
    const split=.52,at=left+W*split;
    text('Energy demand',left,171,47,white,false,true);
    dot(1128,157,12+4*beat,'#78eace20');dot(1128,157,6,mint);
    text('Demo',1149,166,25,mint);
    const yAt=u=>base-H*forecast(u,t);
    const spread=u=>u<=split?0:57*Math.sqrt((u-split)/(1-split))*(.94+.05*cos(u*33+t));
    for(let i=0;i<6;i++){
      const yy=base-H*i/5;
      rect(left,yy,W,1.3,i?'#8aadd42b':'#8aadd45c');
      for(let k=0;k<11;k++)dot(left+W*k/10,yy,1.55,'#adc7de55');
    }
    for(let i=0;i<11;i++){
      const x=left+W*i/10;
      rect(x,base-H,1,H,'#adc7de12');
      rect(x-1,base,2,7,'#aacbef65');
    }
    const ribbon=(pts,c)=>{
      g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);
      g.closePath();g.fillStyle=c;g.fill();
    };
    const history=[],future=[],upper=[],lower=[];
    const seen=.25+.75*progress;
    for(let i=0;i<=250;i++){
      const u=i/250,x=left+u*W,y=yAt(u);
      if(i<=130)history.push([x,y]);
      if(i>=130){
        future.push([x,y]);upper.push([x,y-spread(u)]);lower.push([x,y+spread(u)]);
      }
    }
    g.save();
    g.beginPath();g.rect(left-6,190,W*seen+12,423);g.clip();
    const shade=g.createLinearGradient(0,298,0,base);
    shade.addColorStop(0,'#50f2d898');shade.addColorStop(.53,'#2fbbbb55');shade.addColorStop(1,'#0088c809');
    ribbon([[left,base],...history,[at,base]],shade);
    const shade2=g.createLinearGradient(0,236,0,base);
    shade2.addColorStop(0,'#986aff87');shade2.addColorStop(.56,'#5364f749');shade2.addColorStop(1,'#345fff03');
    ribbon([[at,base],...future,[right,base]],shade2);
    const range=g.createLinearGradient(at,0,right,0);
    range.addColorStop(0,'#aba5ff35');range.addColorStop(1,'#8671fc70');
    ribbon([...upper,...lower.slice().reverse()],range);
    line(upper,'#c1adff7f',1.5);line(lower,'#c1adff7f',1.5);
    g.setLineDash([5,7]);
    line([[at,218],[at,base+10]],'#ddfffc77',2.2);
    g.setLineDash([]);
    const here=yAt(split),next=yAt(1);
    fog(at,here,75,'#50fce248');
    fog(right,next,65,'#adc5ff50');
    for(const [pts,c] of [[history,mint],[future,lavender]]){
      line(pts,c+'11',24);line(pts,c+'2e',11);line(pts,c,5.3);
    }
    // A travelling inspection line reads the same signal without erasing it.
    const sx=left+W*scan,sy=yAt(scan);
    const beam=g.createLinearGradient(sx-75,0,sx,0);
    beam.addColorStop(0,'#7acbff00');beam.addColorStop(1,'#88e8ff28');
    rect(sx-75,base-H,75,H,beam);
    rect(sx-1,base-H,2,H,'#b9faff8a');
    fog(sx,sy,48,'#adf5ff72');
    dot(sx,sy,5.5,'#ffffff');
    for(let i=1;i<6;i++){
      const u=split+(1-split)*i/6;
      dot(left+W*u,yAt(u),5,'#dfdafe');
    }
    g.restore();
    if(seen>=split){
      dot(at,here,16+beat*5,'#70e6dd35');dot(at,here,10,mint);dot(at,here,4.6,'#071523');
    }
    if(seen>.994){dot(right,next,16+beat*3,'#b197ff45');dot(right,next,8.6,'#ebdeff')}
    const axis='#849cbd';
    text('−12h',left,609,22,axis,true);
    g.textAlign='center';text('Now',at,609,22,'#d9e3f8',true);
    g.textAlign='right';text('+12h',right,609,22,axis,true);g.textAlign='left';
    rect(left,647,W,1,'#accaff30');
    const key=(x,c,label)=>{
      line([[x,693],[x+35,693]],c,4.4);dot(x+18,693,6.2,c);
      text(label,x+52,702,25,'#dae6fc');
    };
    key(left,mint,'Observed');key(815,lavender,'Forecast');
    rect(1041,683,34,19,'#6357a5',3);text('Range',1090,702,25,'#b8c7df');
  }
  let last=-1;
  return {texture,update(t,q,mode,arrival,detail,scan=.5-.5*cos(PI*t*.217)){
    const tick=floor(t*(detail>.2?22:10));
    if(tick===last)return;
    last=tick;
    const a=ramp(.27,.72,detail);
    if(a<1){
      rect(0,0,1280,750,'#071a32');
      rect(0,0,1280,52,'#223d56');
      for(let i=0;i<3;i++)dot(42+i*32,26,8,i?ice:white);
      line([[338,213],[942,213],[942,596],[338,596],[338,213],[640,424],[942,213]],'#baf8ff',30);
      line([[345,581],[528,412]],'#baf8ff',18);line([[934,581],[750,412]],'#baf8ff',18);
      if(q<.31)rect(302,161+465*q/.31,676,19,white);
    }
    if(a>0){
      g.save();g.beginPath();g.rect(0,0,1280*a,750);g.clip();
      application(t,detail,scan);g.restore();
      if(a<1)rect(1280*a-8,0,8,750,ice);
    }
    texture.needsUpdate=true;
  }};
}

