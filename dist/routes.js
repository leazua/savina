import { seo, caseIds } from '../scripts/seo.mjs';

// Profile tabs and older archive entries still use fragments. The public case
// studies each have their own HTML page, but share the same navigation history.
export function currentRoute(){
  const id=location.pathname.match(/^\/(?:vi\/)?projects\/([\w-]+)\/?$/)?.[1];
  return location.hash || (id?'#project/'+id:'');
}
export function pageUrl(route,vi){
  const home=vi?'/vi/':'/';
  const id=route.startsWith('#project/')?route.slice(9):null;
  return home+(caseIds.includes(id)?'projects/'+id:route);
}
export function syncHead(route,vi){
  const lang=vi?'vi':'en';
  const key=route.startsWith('#project/')?route.slice(9):null;
  const id=caseIds.includes(key)?key:null;
  const path=pageUrl(id?'#project/'+id:'',vi);
  const canonical=document.querySelector('link[rel="canonical"]');
  if(canonical&&new URL(canonical.href).pathname===path){
    document.title=document.querySelector('meta[property="og:title"]').content;
    return;
  }
  const {head}=seo({id,lang,image:'/share/'+(id||'home')+'.jpg',article:false});
  const prev=document.head.querySelectorAll('title, meta[name="description"],link[rel="canonical"],link[hreflang],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]');
  prev.forEach(el=>el.remove());
  document.head.insertAdjacentHTML('beforeend',head);
}
