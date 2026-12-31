import { createJourney } from './journey.js';

// Native scrolling handles touch, the menu, modified gestures and reduced motion.
export function wheelMotion(interrupt,limits){
  const journey=createJourney();
  const detail=document.getElementById('detail-view');
  const html=document.documentElement;
  addEventListener('wheel',e=>{
    if(e.defaultPrevented){journey.cancel();return}
    interrupt();
    if(!e.cancelable||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||
       Math.abs(e.deltaY)<=Math.abs(e.deltaX)||html.classList.contains('reduced')||
       document.getElementById('nav').classList.contains('open')){journey.cancel();return}

    const inDetail=html.classList.contains('detail-open');
    const el=inDetail?detail:document.scrollingElement;
    if(el.scrollHeight<=el.clientHeight){journey.cancel();return}
    const unit=e.deltaMode===1?18:e.deltaMode===2?el.clientHeight:1;
    const fine=e.deltaMode===0&&Math.abs(e.deltaY)<40;
    journey.push(el,e.deltaY*unit,performance.now(),{detail:inDetail,fine,...limits()});
    e.preventDefault();
  },{passive:false});
  return {cancel:journey.cancel,step:journey.frame};
}
