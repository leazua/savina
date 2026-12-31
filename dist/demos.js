// Projection in a shared 610 × 320 plane. Geometry is local, including the point samples.
const ice='#f4f7ff', silver='#b3bcd5', steel='#7985a4', dark='#060910';
const glass='url(#dm-glass)', mesh='url(#dm-points)', cyan='currentColor';
const shape=(d,fill='none',stroke=ice,w=1.35)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const rect=(x,y,w,h,fill=glass,stroke=ice,r=0,l=1.35)=>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+l+'"/>';
const dot=(x,y,r,fill=ice,stroke='none',l=1.35)=>
  '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+l+'"/>';
const group=(transform,svg,cls='')=>'<g transform="'+transform+'" class="'+cls+'">'+svg+'</g>';
const move=(x,y,svg,cls)=>group('translate('+x+' '+y+')',svg,cls);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const definitions='<defs>'+
  '<linearGradient id="dm-glass" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#323c57"/><stop offset=".32" stop-color="#111828"/><stop offset=".82" stop-color="#060912"/><stop offset="1" stop-color="#162137"/></linearGradient>'+
  '<pattern id="dm-points" width="11" height="10" patternUnits="userSpaceOnUse">'+dot(1,1,.85,'#8a99af')+dot(6,6,.68,'#afb8cc')+dot(6,1,.55,'#56637f')+dot(1,6,.55,'#576883')+'</pattern>'+
  '<linearGradient id="dm-light" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#58dfff" stop-opacity="0"/><stop offset=".85" stop-color="#58dfff" stop-opacity=".11"/><stop offset="1" stop-color="#b0f6ff" stop-opacity=".48"/></linearGradient>'+
  '</defs>';
function scanner(x,y,w,h){
  const corners=shape('M0 14V0H14M'+(w-14)+' 0H'+w+'V14M0 '+(h-14)+'V'+h+'H14M'+(w-14)+' '+h+'H'+w+'v-14','none',cyan,2.5);
  const beam=rect(0,-23,w,23,'url(#dm-light)','none')+shape('M0 0H'+w,'none',cyan,1.35);
  return move(x,y,corners+'<g class="dm-beam" style="--range:'+h+'px">'+beam+'</g>','dm-scan');
}
function page(filled){
  const cut='M0 0H92L115 23V158H0Z';
  return shape(cut,glass,filled?ice:silver)+shape(cut,mesh,'none')+
    shape('M92 0V23H115','#334057',ice)+
    shape('M17 26h49','none',ice,4)+
    repeat(7,i=>shape('M17 '+(51+i*13)+'h'+[67,79,61,78,76,55,60][i],'none',i===3?cyan:silver,i===3?3.5:1.8));
}
function retrieval(){
  const sheets=group('matrix(.94 .2 0 1 0 0)',move(-14,-10,page(false))+move(-7,-5,page(false))+page(true));
  const lens=move(0,-7,
    shape('M36 41L71 76 78 69 43 34Z',glass)+shape('M42 41L74 73','none',silver,.85)+
    dot(-2,0,57,dark,silver)+dot(-6,-4,57,glass)+dot(-6,-4,57,mesh,ice)+dot(-6,-4,50,'none',silver,1)+
    shape('M-39-21h54M-37 12h63M-23 27h30','none',silver,1.8)+
    shape('M-44-5H31','none',cyan,5)+shape('M-49-10A45 45 0 0 1-22-46','none',ice,2));
  const message=group('matrix(.95 -.13 0 1 0 0)',
    rect(-69,-51,143,116,glass,steel,3)+rect(-76,-57,143,116,glass,ice,3)+rect(-76,-57,143,116,mesh,'none')+
    shape('M-57-35h48','none',ice,3.5)+shape('M-57-12h102M-57 19h81M-57 34h57','none',silver,1.8)+
    shape('M-57 3h101','none',cyan,3.3)+shape('M33 42V78L43 70 53 78V42Z',dark,cyan,2));
  return [
    move(-45,-85,sheets)+scanner(-74,-107,149,215),
    lens+scanner(-54,-29,92,36),
    message+scanner(-80,-74,161,165)
  ];
}
function random(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
// Sample the same volume at both ends of the feature pipeline.
function tree(){
  const rand=random(47),bins=['','','',''];
  for(let i=0;i<820;i++){
    const angle=rand()*Math.PI*2, radius=Math.sqrt(rand()),v=rand();
    const width=(4+v*24)*(1+.17*Math.sin(v*34));
    const x=radius*width*Math.cos(angle),z=radius*width*Math.sin(angle);
    const y=-57+v*81-z*.15;
    const k=Math.floor(Math.min(3,rand()*2.8+(z-x)/29));
    bins[Math.max(0,k)]+='M'+x.toFixed(1)+' '+y.toFixed(1)+'h.1';
  }
  return shape('M-1 5V48M2 12V47M0 22L9 9M-1 26L-10 16','none',silver,1.4)+
    bins.map((d,i)=>shape(d,'none',['#4c6088','#93a5c6','#dbe4fe',ice][i],.86+i*.23)).join('');
}
function vision(){
  const pine=tree();
  const shot=rect(-75,-69,150,138,glass,ice,1)+rect(-75,-69,150,138,mesh,'none')+
    shape('M-73 51L-31 30 14 39 73 28V68H-73Z','#121929',steel,.8)+
    shape('M-73 51L-31 30 14 39 73 28V68H-73Z',mesh,'none')+
    group('translate(-46 4) scale(.52)',pine)+group('translate(41 4) scale(.46)',pine)+move(0,-3,pine);
  const features=repeat(4,i=>move(-64+i*28,-52-i*6,
    group('matrix(.93 .39 0 1 0 0)',rect(0,0,48,117,glass,i===3?ice:silver)+rect(0,0,48,117,mesh,'none')+
      repeat(7,j=>shape('M1 '+(14+j*15)+'H47','none',steel,.7))+
      repeat(3,j=>shape('M'+(12+j*12)+' 0v116','none',steel,.7))+
      rect(12,29,24,30,'#255571',cyan,0,1.5))));
  return [
    shot+scanner(-33,-63,66,114),
    features+scanner(-72,-82,146,173),
    rect(-75,-69,150,138,'none',steel)+move(0,-3,pine)+scanner(-32,-63,64,114)+
      shape('M-32-63H32V51H-32Z','none',cyan,.7)
  ];
}
function software(){
  const panel=symbol=>rect(-68,-58,142,122,glass,steel,4)+rect(-74,-64,142,122,glass,ice,4)+
    rect(-74,-64,142,122,mesh,'none')+shape('M-74-41H68','none',silver,1.25)+
    repeat(3,i=>dot(-62+i*9,-52,2.3,ice))+symbol;
  const body=repeat(3,i=>move(-70,47-i*50,
    shape('M0 0L37-26H140L103 0Z',glass)+shape('M0 0L37-26H140L103 0Z',mesh,'none')+
    shape('M0 0H103V30H0Z',glass)+shape('M103 0L140-26V4L103 30Z','#10162a',silver)+
    repeat(10,k=>shape('M'+(10+k*5)+' 9V21','none',silver,1.35))+
    repeat(5,k=>shape('M'+(109+k*6)+' '+(4-k*4.15)+'v15','none',steel,.85))+
    dot(82,15,3,cyan)+dot(93,15,2,ice)));
  return [
    group('matrix(.96 .13 0 1 0 0)',panel(shape('M-21-10L-42 9-21 29M16-10L37 9 16 29M7-17L-12 35','none',cyan,3)))+scanner(-58,-32,111,78),
    body+scanner(-81,-89,162,178),
    group('matrix(.96 -.13 0 1 0 0)',panel(shape('M-21-19Q-33-19-33-5V0Q-33 9-42 9Q-33 9-33 18V23Q-33 37-21 37M16-19Q28-19 28-5V0Q28 9 37 9Q28 9 28 18V23Q28 37 16 37','none',cyan,3)+dot(-2,9,3.7,cyan)))+scanner(-58,-32,111,78)
  ];
}
function analysis(){
  const speech='M-71-60H71V36H-5L-41 68V36H-71Z';
  const decision='M0-47L48 0 0 47 -48 0Z';
  const flow=shape('M0-47V-78M0 47V78M-48 0H-68V-94H-34M48 0H68V94H34','none',silver)+
    rect(-35,-109,70,31,glass,ice,16)+rect(-35,78,70,31,glass,ice,16)+
    shape(decision,glass,ice)+shape(decision,mesh,'none')+shape('M-16 1l12 12 21-27','none',cyan,3);
  const checks=rect(-55,-67,119,151,glass,steel)+rect(-61,-73,119,151)+rect(-61,-73,119,151,mesh,'none')+
    rect(-26,-81,49,16,dark)+repeat(3,i=>move(-45,-41+i*38,
      rect(0,0,18,18,dark,silver)+shape('M31 9h52','none',silver,2)+shape('M3 8l6 7 13-18','none',cyan,2.4)));
  return [
    move(7,6,shape(speech,glass,steel))+shape(speech,glass)+shape(speech,mesh,'none')+
      shape('M-52-33h86M-52 10h74','none',silver,2.4)+shape('M-52-12H50','none',cyan,3.5)+scanner(-78,-67,157,115),
    flow+scanner(-54,-53,108,106),
    group('matrix(.97 -.15 0 1 0 0)',checks)+scanner(-72,-95,146,191)
  ];
}

// Static depth samples keep the silver grain crisp even when motion is reduced.
function atmosphere(canvas){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const rand=random(19),{sin,cos,exp,pow}=Math;
  ctx.scale(2,2);
  for(let j=0;j<94;j++)for(let i=0;i<170;i++){
    const a=i*3.88-21,b=j*3.8-16;
    const z=12*sin(a*.025+b*.009)+22*cos(a*.008-b*.025)+7*sin(a*.031+b*.074);
    const x=a+z*.34+rand()*1.9,y=b+z*.5+rand()*1.7;
    const density=exp(-pow((x-305)/282,6)-pow((y-160)/110,4));
    const s=.68+.96*rand();
    ctx.globalAlpha=density*(.07+rand()**3*.74)*(.58+.43*sin(a*.025+b*.03));
    ctx.fillStyle=rand()>.24?'#cad6f7':'#7ba4ff';
    ctx.fillRect(x,y,s,s);
  }
}
const specs=[
  [retrieval,['Documents','Search','Answer'],['Tài liệu','Truy xuất','Trả lời']],
  [vision,['Image','Features','Detection'],['Hình ảnh','Đặc trưng','Nhận diện']],
  [software,['Request','Model API','Response'],['Yêu cầu','API mô hình','Phản hồi']],
  [analysis,['User needs','Workflow','Test cases'],['Nhu cầu','Quy trình','Kiểm thử']]
];
const stages=[0,0,0,0];
let stopTour=()=>{};
export function demo(index,lang){
  stopTour();
  const host=document.getElementById('diagram');
  if(!host)return;
  host.removeAttribute('aria-hidden');
  const spec=specs[index],labels=spec[lang?2:1],elements=spec[0]();
  const arrow=x=>move(x,160,shape('M0 0H26M20-5L26 0 20 5','none',silver,1.5));
  // The previous illustration is still visible while its row is closing.
  const art=definitions+arrow(190)+arrow(394)+elements.map((el,i)=>move(101+i*204,160,'<g class="dm-part">'+el+'</g>')).join('');
  host.innerHTML='<div class="dm"><div class="dm-art"><canvas width="1220" height="640" aria-hidden="true"></canvas><svg viewBox="0 24 610 268" stroke-linecap="round" aria-hidden="true" fill="none" stroke-linejoin="round">'+
    art.replace(/(id="|url\(#)dm-/g,'$1dm-'+index+'-')+
    '</svg></div><div class="dm-controls" role="group" aria-label="'+(lang?'Các bước xử lý':'Process steps')+'">'+
    labels.map(s=>'<button type="button" aria-pressed="false">'+s+'</button>').join('')+'</div></div>';
  atmosphere(host.querySelector('canvas'));
  const graph=host.querySelector('.dm-art');
  const buttons=[...host.querySelectorAll('button')],parts=[...host.querySelectorAll('.dm-part')];
  function show(n){
    stages[index]=n;
    graph.style.setProperty('--focus',((n+.5)/3*100)+'%');
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-pressed', String(i===n));
      parts[i].classList.toggle('dm-on',i===n);
    });
  }
  let timeout,observer,manual=false;
  stopTour=()=>{
    clearTimeout(timeout);
    observer?.disconnect();
    graph.classList.remove('dm-live');
  };
  function takeControl(){manual=true;clearTimeout(timeout)}
  buttons.forEach((btn,i)=>{
    btn.onclick=parts[i].onclick=()=>{
      takeControl();
      show(i);
      parts[i].querySelector('.dm-beam').getAnimations?.().forEach(a=>{a.currentTime=0});
    };
    btn.onfocus=takeControl;
  });
  show(stages[index]);
  const reduced=()=>document.documentElement.classList.contains('reduced')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  if('IntersectionObserver' in window){
    // Show one pass, handing control over immediately on user input.
    const advance=()=>{
      if(manual||reduced()||stages[index]===2)return;
      show(stages[index]+1);
      if(stages[index]!==2)timeout=setTimeout(advance,1260);
    };
    observer=new IntersectionObserver(([entry])=>{
      clearTimeout(timeout);
      const active=entry.intersectionRatio>=.5;
      graph.classList.toggle('dm-live',active);
      if(active&&!manual&&!reduced()&&stages[index]!==2)timeout=setTimeout(advance,1260);
    },{threshold:.5});
    observer.observe(host.firstElementChild);
  }else graph.classList.add('dm-live');
}

