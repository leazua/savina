import { demo } from './demos.js';
import { closePage, connectPages, populate } from './gallery.js';
import { outline, stopFollowing } from './people.js';
import { createEffects } from './effects.js';
import { flightPosition, setTravel, travelSpeed, marks, lastFrame as pathEnd } from './pace.js';
import { glide } from './journey.js';
import { wheelMotion } from './scroll.js';
import { pageUrl, currentRoute } from './routes.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const html = document.documentElement;
const nav = $('#nav'), toggle = $('#toggle'), links = $('#links'), cover = $('.hero');
const home=$('#home'), stage=$('#stage');
const range = (v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const running = new Map();
const reduceMedia=matchMedia('(prefers-reduced-motion: reduce)');
let lang = Number(html.lang==='vi');
let reduced = html.classList.contains('reduced');
let activelyScrolling=false, menu=false;
const state = {skill:0, width:0, height:0, y:scrollY, chapter:-1, progress:0, mouseX:0, mouseY:0, clientX:-500, clientY:-500, reduced};
const effects = createEffects(state);
const beats = $$('.beat');
let lightTop,footTop,total,unit,dirty=true;
function measure(){
  state.height=stage.offsetHeight;
  state.width=stage.offsetWidth;
  if(!reduced)unit=setTravel(home,state.height);
  lightTop=$('#light').offsetTop; footTop=$('#contact').offsetTop;
  total=home.offsetHeight-state.height;
  $('#skills').style.setProperty('--nav-height',nav.offsetHeight+'px');
  effects.resize();
  dirty=true;
}
function cancel(el){
  const fn=running.get(el); if(fn)fn();
}
// Reserve the original line breaks while a narrow band of glyphs resolves in place.
function morph(el, delay=0, hover=false){
  if(!el)return;
  cancel(el);
  if(reduced||el.childElementCount)return;
  const txt=el.textContent;
  const visible=document.createElement('span');
  const original=document.createElement('span');
  original.setAttribute('aria-hidden','true');
  original.style.opacity='0';
  original.textContent=txt;
  const wrap=document.createElement('span');
  wrap.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);min-width:0';
  visible.style.gridArea=original.style.gridArea='1/1';
  visible.setAttribute('aria-hidden','true');
  const label=el.getAttribute('aria-label');
  if(label===null)el.setAttribute('aria-label',txt);
  wrap.append(original,visible); el.replaceChildren(wrap);
  let id; const duration=hover?330:720, chars=hover?3:6;
  const start=performance.now()+delay;
  const glyphs='YXWSTCMNHFOZKUV01234567%#@+*';
  const clear=()=>{
    clearTimeout(id);
    el.textContent=txt;
    if(label===null)el.removeAttribute('aria-label');
    running.delete(el);
  };
  running.set(el,clear);
  function tick(){
    const u=range((performance.now()-start)/duration);
    if(u>=1){clear();return}
    const eased=u<.5?8*u**4:1-(-2*u+2)**4/2;
    const front=Math.floor(eased*(txt.length+chars));
    const left=Math.max(0,front-chars);
    let out=txt.slice(0,left);
    for(let i=left;i<Math.min(front,txt.length);i++){
      const c=txt[i];
      out+=/[\s.,'’]/.test(c)?c:'ilI'.includes(c)?'1':glyphs[Math.random()*glyphs.length|0];
    }
    visible.textContent=out+(hover?txt.slice(front):'');
    id=setTimeout(tick,hover?28:40);
  }
  tick();
}
function stopMorphs(){for(const fn of [...running.values()])fn()}
function prepLanguage(){
  stopMorphs();
  html.lang=lang?'vi':'en';
  $$('[data-vi]').forEach(el=>{
    if(!el.dataset.en)el.dataset.en=el.textContent;
    el.textContent=lang?el.dataset.vi:el.dataset.en;
  });
  toggle.firstElementChild.textContent=menu?(lang?'Đóng':'Close'):'Menu';
  outline(lang,n=>{state.skill=n;demo(n,lang);dirty=true});
  populate(lang);
  updateMotion();
  measure();
}
function updateMotion(){
  state.reduced=reduced;
  html.classList.toggle('reduced',reduced);
  const softwareAnchor=$('#software');
  const host=reduced?$('[data-poster="software"]'):$('#home');
  if(softwareAnchor.parentElement!==host)host.append(softwareAnchor);
  $$('.motion').forEach(btn=>{
    btn.textContent=lang?(reduced?'Bật chuyển động':'Giảm chuyển động'):(reduced?'Enable motion':'Reduce motion');
    btn.setAttribute('aria-pressed',reduced);
  });
  if(reduced){stopMorphs(); $('#still').className='hero-still';}
  if(reduced){
    cover.removeAttribute('style');about.removeAttribute('style');about.inert=false;
    stage.style.setProperty('--shade',0);
  }
  cover.style.visibility='';
  cover.inert=false;
  lastBeat=-2;
  dirty=true;
}
function changeMotion(on){
  stopTravel();
  const area=['#contact','#team','#projects','#backgrounds','#capabilities','#story','#about'].map($).find(el=>el.getBoundingClientRect().top<innerHeight*.48);
  const software=$('[data-poster="software"]');
  const inShot=area?.id==='story'&&(reduced
    ?software.getBoundingClientRect().top<innerHeight*.5&&software.getBoundingClientRect().bottom>innerHeight*.3
    :software.classList.contains('active'));
  const relative=area?area.getBoundingClientRect().top:0;
  reduced=on;
  updateMotion(); measure();
  if(inShot)scrollTo(0,scrollY+$('#software').getBoundingClientRect().top);
  else if(area)scrollTo(0,scrollY+area.getBoundingClientRect().top-(['story','about'].includes(area.id)?0:relative));
  else scrollTo(0,0);
}
function showMenu(open){
  if(open===menu)return;
  if(open)stopTravel();
  menu=open;
  nav.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',open);
  const label=toggle.querySelector('span');
  cancel(label);
  label.textContent=open?(lang?'Đóng':'Close'):'Menu';
  links.inert=!open;
  if(open){
    const items=$$('#links>a');
    const detail=html.classList.contains('detail-open');
    const current=detail?(location.hash.startsWith('#profile/')?'#team':'#projects'):
      items.filter(item=>$(item.hash).getBoundingClientRect().top<=innerHeight*.42).at(-1)?.hash;
    links.scrollTop=0;
    items.forEach(item=>{
      if(item.hash===current)item.setAttribute('aria-current','location');
      else item.removeAttribute('aria-current');
    });
  }
}
$$('#links>a').forEach((el,n)=>el.style.setProperty('--order',n));
toggle.onclick=()=>showMenu(!menu);
$('.scrim').onclick=()=>showMenu(false);
nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget)&&e.relatedTarget)showMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu){showMenu(false);toggle.focus()}
  if(e.key==='Tab'&&!e.shiftKey&&menu&&document.activeElement===$('.options .motion')){e.preventDefault();toggle.focus()}
});
$$('.lang').forEach(btn=>btn.onclick=()=>{
  lang=1-lang;
  try{localStorage.setItem('savina-language',lang?'vi':'en')}catch{}
  const next=new URL(pageUrl(currentRoute(),lang),location.origin);
  next.search=location.search;
  history.replaceState(history.state,'',next);
  prepLanguage();
  showMenu(false);
});
$$('.motion').forEach(btn=>btn.onclick=()=>{
  changeMotion(!reduced);showMenu(false);
  try{localStorage.setItem('savina-motion',reduced?'reduce':'full')}catch{}
});
reduceMedia.addEventListener?.('change',e=>{try{if(localStorage.getItem('savina-motion'))return}catch{}changeMotion(e.matches)});
let travel=0;
function interrupt(){travel++;activelyScrolling=false;stopFollowing()}
function stopTravel(){interrupt();wheel.cancel()}
function go(to){
  const fromDetail=html.classList.contains('detail-open');
  stopTravel();showMenu(false);closePage();dirty=true;
  const token=travel;
  const dest=$(to), from=scrollY;
  // Capture the departure position before scrolling for browser Back/Forward.
  if(currentRoute()!==to)history.pushState({},'',pageUrl(to,lang));
  const y=Math.min(document.documentElement.scrollHeight-innerHeight,Math.max(0,dest.getBoundingClientRect().top+from));
  const cinema=!reduced&&['#about','#story'].includes(to)&&Math.max(y,from)<unit*(marks.story+1.5);
  const skipFlight=!cinema&&Math.min(from,y)<total&&Math.abs(y-from)>3*unit;
  const duration=(reduced||fromDetail||skipFlight)?0:cinema?Math.min(22000,380+Math.abs(y-from)/unit*1940)/travelSpeed:Math.min(1120,475+Math.abs(y-from)*.05);
  let previous=performance.now(),elapsed=0;
  activelyScrolling=true;
  function step(time){
    if(travel!==token)return;
    elapsed+=Math.min(cinema?50:120,Math.max(0,time-previous));
    previous=time;
    const t=duration?range(elapsed/duration):1;
    const easing=cinema?glide(elapsed,duration):(t<.5?4*t*t*t:1-(-2*t+2)**3/2);
    scrollTo(0,from+(y-from)*easing);
    if(t<1)requestAnimationFrame(step);
    else {
      activelyScrolling=false;
      dest.tabIndex=-1;
      dest.focus({preventScroll:true});
    }
  }
  if(duration)requestAnimationFrame(step);
  else step(previous);
}
$$('a[href^="#"]').filter(a=>!a.closest('#detail-view')).forEach(a=>a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();go(a.getAttribute('href'));
}));
const wheel=wheelMotion(interrupt,()=>({flightEnd:total,readingStart:lightTop}));
for(const ev of ['pointerdown','touchstart','keydown','resize','blur'])addEventListener(ev,stopTravel,{passive:true});
addEventListener('scroll',()=>{dirty=true;if(menu)showMenu(false)},{passive:true});
addEventListener('pointermove',e=>{
  state.clientX=e.clientX;state.clientY=e.clientY;
  state.pointerAt=e.pointerType==='mouse'&&!menu?performance.now()/1000:-Infinity;
  state.mouseX=e.clientX/innerWidth*2-1;
  state.mouseY=e.clientY/innerHeight*2-1;
  dirty=true;
},{passive:true});
addEventListener('resize',()=>{
  const previous=unit,y=scrollY;
  const flying=!reduced&&y>0&&y<=total&&!html.classList.contains('detail-open');
  measure();
  if(flying&&previous&&unit!==previous)scrollTo(0,y*unit/previous);
});
document.addEventListener('visibilitychange',()=>{dirty=true});
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    if(!activelyScrolling)morph(entry.target);
    observer.unobserve(entry.target);
  }
},{threshold:.25});
$$('[data-reveal]').forEach(el=>observer.observe(el));
let lastBeat=-2, lastFrame=-100;
const progress=(v,a,b)=>range((v-a)/(b-a));
// The meeting-room camera covers the full gap in the outdoor flight.
const about=$('.about'),rail=$('.flight-path');
const ease=(f,a,b)=>{const r=progress(f,a,b);return r*r*(3-2*r)};
function flight(f){
  const show=f<.73;
  const alpha=ease(f,4.22,4.69)*(1-ease(f,5.42,5.96));
  cover.style.visibility=show?'visible':'hidden';
  cover.inert=f>.76;
  if(show){
    const drift=ease(f,0,.86);
    cover.style.setProperty('--drift',drift);
    cover.style.setProperty('--size',1+.184*drift);
    cover.style.setProperty('--title',1-ease(f,.105,.635));
    cover.style.setProperty('--hint',1-ease(f,.02,.52));
  }
  about.style.visibility=f>3.5&&f<6.5?'visible':'hidden';
  about.style.opacity=alpha;
  about.inert=alpha<.35;
  if(alpha)about.style.transform='scale('+(1-.063*(1-ease(f,4.22,4.8))+.121*ease(f,5.42,6))+')';
  stage.style.setProperty('--rail',ease(f,4.,4.6)*(1-ease(f,6,6.63)));
  const remaining=1-range(f/7);
  stage.style.setProperty('--voyage',100*remaining+'%');
  rail.style.setProperty('--marker',remaining*state.height*.62+'px');
  stage.style.setProperty('--shade',ease(f,7.51,8.95));
}
// Give the glass and the close-up room their own space on the scroll path.
// All distances use the stable height of the sticky stage.
const meetingAt=9.565, roomTravel=1.94;
const deskAt=10.4+roomTravel, shift=deskAt-1.13;
const limits=[1.13,3.7,5.76,7.73,9.56,pathEnd-shift];
const titles=[9.11-shift,11.11-shift,1.13+(3.7-1.13)*.51,...limits.slice(1,5)];
function move(y){
  state.y=y;
  const h=state.height;
  state.foot=footTop-y;
  state.light=lightTop-y;
  const f=reduced?0:flightPosition(y/unit);
  nav.classList.toggle('launch',reduced?y<h*.9:f<1.0944);
  if(reduced){
    beats.forEach(beat=>{beat.removeAttribute('aria-hidden');beat.removeAttribute('style')});
    return;
  }
  const v=f-shift;
  const travel=f-range(f-meetingAt,0,roomTravel);
  const leg=progress(travel,7.5,deskAt-roomTravel);
  state.leaveRoom=progress(f,meetingAt,meetingAt+roomTravel);
  const time=f<=7.5?f:7.5+1.5*(leg+.69*leg*(1-leg)*(1-leg));
  flight(time);
  const scene=v<3.7?0:v<5.76?1:v<7.73?2:v<9.56?3:4;
  state.approach=time/9;
  const p=progress(v,limits[scene],limits[scene+1]);
  let n=titles.length-1;
  while(n>=0 && v<titles[n])n--;
  state.chapter=scene;state.progress=p;
  state.blend=null;
  if(!activelyScrolling){
    for(let i=1;i<5;i++){
      const seam=limits[i],length=i===3?.245:.272;
      if(Math.abs(v-seam)<length){
        state.blend={from:i-1,before:progress(v,limits[i-1],seam),
          after:progress(v,seam,limits[i+1]),mix:ease(v,seam-length,seam+length)};
        break;
      }
    }
  }
  state.intensity=1;
  state.skip=activelyScrolling;
  if(lastBeat!==n){
    beats.forEach((el,i)=>{
      el.classList.toggle('active',i===n);el.setAttribute('aria-hidden',i!==n);
      if(i!==n)el.removeAttribute('style');
    });
    lastBeat=n;
  }
  if(n>=0){
    const incoming=ease(v,titles[n]-.015,titles[n]+.195);
    const outgoing=n===0?ease(f,9.92,10.26):n===titles.length-1?0:ease(v,titles[n+1]-.18,titles[n+1]+.01);
    const style=beats[n].style;
    style.opacity=incoming*(1-outgoing);
    style.transform='translate3d(0,'+((1-incoming-outgoing)*1.86)+'svh,0)';
  }
}
const prelude=$('#prelude');
function loop(t){
  requestAnimationFrame(loop);
  if(document.hidden)return;
  if(t-lastFrame<7.6)return;
  const y=wheel.step(t);
  if(html.classList.contains('detail-open')||(!dirty&&reduced))return;
  const changed=dirty||y!==null;
  if(!changed&&prelude?.isConnected&&effects.ready&&effects.progress===1)return;
  if(!changed&&t-lastFrame<15)return;
  if(changed)move(y??scrollY);
  effects.frame(t*.001);
  lastFrame=t;
  dirty=false;
}
connectPages(go,()=>{stopTravel();showMenu(false);dirty=true});
// The reduced-motion version has seven large posters below the opening.
// Start each original-resolution image roughly one viewport before it enters.
if('IntersectionObserver' in window){
  const posters=new IntersectionObserver(entries=>{
    for(const {isIntersecting,target} of entries)if(isIntersecting){
      target.classList.add('nearby');posters.unobserve(target);
    }
  },{rootMargin:'900px 0px'});
  const watch=()=>{
    posters.disconnect();
    if(reduced)for(const el of beats)posters.observe(el);
  };
  new MutationObserver(watch).observe(html,{attributes:true,attributeFilter:['class']});
  watch();
}
prepLanguage();
new ResizeObserver(measure).observe($('#light'));
let fontsReady=false;
document.fonts.ready.then(()=>{measure();fontsReady=true});
requestAnimationFrame(loop);

// Start the real heading and nav mark exactly where the loading logo ended.
// Animate the children so the flight can keep positioning the hero on scroll.
function revealHero(loader){
  if(!cover.animate){loader.remove();return}
  const word=document.createRange();
  word.selectNodeContents(loader.firstElementChild.lastChild);
  const nameBox=word.getBoundingClientRect();
  const markBox=loader.querySelector('svg').getBoundingClientRect();
  const title=cover.querySelector('h1'), mark=nav.querySelector('.brand svg');
  const titleBox=title.getBoundingClientRect(), logoBox=mark.getBoundingClientRect();
  loader.remove();
  if(!nameBox.width||!titleBox.width||!logoBox.width)return;

  const motions=[];
  function enter(el,from,duration,delay=0,easing='cubic-bezier(.2,.75,.2,1)'){
    motions.push(el.animate([from,{transform:'none',opacity:1}],
      {duration,delay,easing,fill:'backwards'}));
  }
  function moveFrom(el,box,target){
    const x=box.left-target.left+(box.width-target.width)/2;
    const y=box.top-target.top+(box.height-target.height)/2;
    enter(el,{transform:`translate(${x}px,${y}px) scale(${box.width/target.width})`},
      850,0,'cubic-bezier(.65,0,.15,1)');
  }
  moveFrom(title,nameBox,titleBox);
  moveFrom(mark,markBox,logoBox);
  enter($('#visuals'),{opacity:0,transform:'scale(1.09)'},1050,0,'cubic-bezier(.35,.1,.18,1)');
  enter(nav.querySelector('.nav-corner'),{opacity:0,transform:'translateY(-10px)'},450,390);
  // In portrait the expanding title crosses the tagline on its way down.
  enter(cover.querySelector('.intro'),{opacity:0,transform:'translateY(-10px)'},410,590);
  enter(cover.querySelector('.meta'),{opacity:0,transform:'translateY(12px)'},420,630);

  const controller=new AbortController();
  const finish=()=>motions.forEach(motion=>motion.finish());
  for(const event of ['scroll','pointerdown','keydown','resize','pagehide']){
    addEventListener(event,finish,{signal:controller.signal,passive:true});
  }
  reduceMedia.addEventListener?.('change',finish,{signal:controller.signal});
  Promise.allSettled(motions.map(motion=>motion.finished)).then(()=>controller.abort());
}

// Each milestone is tied to actual work. Reveal the full-size frame as
// soon as fonts, textures and GPU preparation have finished.
function showProgress(loader){
  if(!loader)return;
  const bar=loader.querySelector('progress'), label=loader.querySelector('span');
  function update(){
    if(!loader.isConnected)return;
    if(reduced||scrollY>0||menu||html.classList.contains('detail-open')){
      loader.remove();
      return;
    }
    const value=Number(fontsReady)*5+Number(effects.initialized)*5+
      Number(effects.ready)*10+Math.floor(80*effects.progress);
    if(value!==bar.value){
      bar.value=value;
      label.textContent=value+'%';
    }
    if(value===100)revealHero(loader);
    else requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}
showProgress(prelude);
