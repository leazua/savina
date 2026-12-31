import { showcasePage, connectShowcase } from './showcase.js';
import { team } from './people.js';
import { profiles, projects, schools, companies, wins } from './catalog.js';
import { currentRoute, pageUrl, syncHead } from './routes.js';

const $ = selector => document.querySelector(selector);
const view = $('#detail-view');
const root=document.documentElement;
const reduce=()=>root.classList.contains('reduced');
const easeOut='cubic-bezier(.2,.75,.2,1)';
function reveal(node,x=0,y=12,delay=0){
  if(reduce()||!node?.animate)return;
  node.animate([{opacity:0,translate:x+'px '+y+'px'},{opacity:1,translate:'0 0'}],
    {duration:340,delay,easing:easeOut,fill:'backwards'});
}
// Keep the indicator aligned with the selected profile tab.
function markSelection(rail){
  const button=rail?.querySelector('button[aria-selected="true"]');
  if(!button)return;
  rail.style.setProperty('--selected-x',button.offsetLeft+'px');
  rail.style.setProperty('--selected-width',button.offsetWidth+'px');
  markTabEdges(rail);
}
function markTabEdges(rail){
  const rest=rail.scrollWidth-rail.clientWidth-rail.scrollLeft;
  rail.classList.toggle('more-left',rail.scrollLeft>1);
  rail.classList.toggle('more-right',rest>1);
}
function fitIndicators(){
  markSelection($('.profile-switch'));
}
addEventListener('resize',fitIndicators);
document.fonts.addEventListener('loadingdone',fitIndicators);
const category = {AI:['AI','AI'],Product:['Product','Sản phẩm'],Business:['Business','Kinh doanh'],Software:['Software','Phần mềm'],Research:['Research','Nghiên cứu']};
const members = Object.fromEntries(team.map(person => [person.id,{...person, ...profiles[person.id]}]));
const arrow = '<svg class="diagonal" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 14 14 2M3 2h11v11"/></svg>';
const direction = side=>`<svg class="arr ${side}" aria-hidden="true"><use href="#arrow"/></svg>`;
const brackets = '<i class="scan-edges" aria-hidden="true"></i>';
const esc = val=>String(val??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function portrait(id){return '/assets/'+id+'.webp'}
function projectImage(name){return '/assets/projects/'+name}
function face(id) {
  return `<span class="face" data-face="${id}"><img src="${portrait(id)}" loading="lazy" decoding="async" alt=""></span>`;
}
let lang=0, expanded=false, activePerson=0;
const t = (en,vi)=>lang?vi:en;
const loc = data=>esc(Array.isArray(data)?data[lang]||data[0]:data);
const textLink = (url, label)=>/^https:\/\//.test(url)?`<a class="out-link" href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(label)} ${arrow}</a>`:'';
function rosterLink(id,role){
  const credit=role?`<span class="member-role">${loc(role)}</span>`:'';
  return `<a class="mini-person" href="#profile/${id}">${face(id)}<span>${members[id].name}${credit}</span>${arrow}</a>`;
}
const workLink = id=>projects.find(p=>p.id===id);
const memberWork = id=>projects.filter(p=>p.parts.some(c=>c.member===id));

const symbols={
  'RMIT University Vietnam':'rmit','HCMUT · VNU-HCM':'hcmut','MLIoT Lab, HCMUT':'mliot',
  'University of Economics Ho Chi Minh City':'ueh','VinUniversity':'vinuni',
  'Gradion':'gradion','Intel Products Vietnam':'intel','FPT Software':'fpt','Manulife':'manulife',
  'Viettel Solutions':'viettel','Dibee':'dibee','Vinmec Central Park':'vinmec','Sun Group':'sun',
  'Silicon Labs':'silabs','VPS Securities':'vps'
};
function track(list,heading,key){
  const items=list.map(name=>{
    const id=symbols[name];
    return `<span title="${esc(name)}"><img class="org-logo mark-${id}" loading="lazy" decoding="async" src="${archiveImage('logos/'+id+'.webp')}" alt="${esc(name)}">${id==='fpt'?'<img class="org-logo mark-fpt cut" alt="" loading="lazy" src="'+archiveImage("logos/fpt.webp")+'">':''}</span>`;
  }).join('');
  return `<div class="org-row ${key}">
    <h3>${heading}</h3>
    <div class="org-mask"><div class="org-track">
      <div>${items}</div><div aria-hidden="true">${items}</div>
    </div></div></div>`;
}
function backgrounds(){
  $('#institutions').innerHTML=track(schools,t('Universities <br>and Labs','Trường đại học và phòng thí nghiệm'),'schools')+track(companies,t('Companies','Doanh nghiệp'),'companies');
}
function roster(){
  const list=$('#members'), lens=$('#team-lens');
  list.innerHTML=team.map((p,i)=>`<a id="member-${p.id}" href="#profile/${p.id}">
    ${face(p.id)}<span class="identity"><span class="member-name">${p.name}</span>
    <span class="member-role">${loc(p.shortRole??p.role)}</span></span>${arrow}</a>`).join('');
  const show=(i,animate=true)=>{
    activePerson=i;
    [...list.children].forEach((el,n)=>el.classList.toggle('previewing',i===n));
    const person=team[i];
    lens.innerHTML=`<a tabindex="-1" href="#profile/${person.id}" class="capture">
      ${face(person.id)}${brackets}
      <span class="scope-label">${t('View profile','Xem hồ sơ')} ${arrow}</span>
    </a>`;
    if(animate&&!document.documentElement.classList.contains('reduced')){
      const target=lens.querySelector('.face');
      target.animate([{opacity:.35,scale:'1.035'},{opacity:1,scale:'1'}],{duration:405,easing:'cubic-bezier(.2,.7,.2,1)'});
    }
  };
  show(activePerson,false);
  [...list.children].forEach((el,i)=>{
    const preview=()=>{if(activePerson!==i)show(i)};
    el.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};
    el.onfocus=preview;
  });
}
// Projects without a public cover receive an original vector study of the method.
function archiveImage(name){return '/assets/'+name}
function figure(p,cover=false){
  const photo=cover&&(p.placement?.photo||(['pillars','scent'].includes(p.id)&&wins.find(w=>w.projects.includes(p.id))?.photo));
  if(photo)return '<img loading="lazy" decoding="async" src="'+archiveImage(photo)+'" alt="">';
  if(p.id==="minute")return '<img loading="lazy" src="'+projectImage("an-minute.webp")+'" alt="">';
  if(p.image)return `<img src="${projectImage(p.image)}" alt="" loading="lazy" decoding="async">`;
  const n=[...p.id].reduce((sum,c)=>sum+c.charCodeAt(0),0);
  const hue=[187,211,231,173,266][n%5];
  let svg='';
  if(/speech|asr|audio|mondaiy/.test(p.id)){
    for(let i=0;i<128;i++){
      const h=(.28+.72*Math.abs(Math.sin(i*.147)))*Math.sin(Math.PI*i/128)**1.1*(26+94*Math.abs(Math.cos(i*7.25)));
      svg+=`<path d="M${64+4*i} ${180-h}v${2*h}" stroke-width="2" opacity="${.4+h/210}"/>`;
    }
  }else if(/director|graph|flow|search|human|software|agent/.test(p.id)){
    for(let a=0;a<6;a++)for(let b=0;b<6;b++){
      svg+=`<path d="M95 ${52+a*50}C246 ${52+50*a} 248 ${52+50*b} 320 ${52+b*50}S435 ${52+50*a} 545 ${52+50*a}" opacity="${a===b?.7:.23}"/>`;
    }
    for(const x of [95,320,545])for(let y=52;y<315;y+=50)svg+=`<circle cx="${x}" cy="${y}" r="6" fill="#0b1828" stroke-width="2"/>`;
  }else{
    for(let i=0;i<44;i++){
      let path='';
      for(let j=0;j<=48;j++){
        const x=j*10+i*2+40, y=100+4*i+(52*Math.sin((j+n)*.24+i*.045)+21*Math.sin(j*.5-i*.104))*Math.sin(Math.PI*j/48);
        path+=`${j?'L':'M'}${x} ${y.toFixed(1)}`;
      }
      svg+=`<path d="${path}" opacity="${.27+i*.013}"/>`;
    }
  }
  return `<svg class="study" viewBox="0 0 640 360" fill="none" stroke="currentColor" style="--hue:${hue}" aria-hidden="true">${svg}</svg>`;
}
const coverOrder=['estagent','sundew','meetmate','pillars','savina','greenflow','minute','atoms','scent','software-factory'];
// Curate the opening rows separately from competition results.
const featured=[
  ...coverOrder.map(workLink).filter(Boolean),
  ...projects.filter(p=>!coverOrder.includes(p.id)&&p.id!=='boxup'&&
    (p.placement||wins.some(win=>win.projects.includes(p.id))))
].filter(p=>p.category!=='Research');
const awardMark='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M6 5H2c0 5 2.3 7.4 6.7 8M18 5h4c0 5-2.3 7.4-6.7 8" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/><path fill-rule="evenodd" d="M5 2h14c-.1 6.6-.7 12.5-6 13.2v2.2l2.7 1.7H8.3l2.7-1.7v-2.2C5.7 14.5 5.1 8.6 5 2Zm7 2.3-1.1 2.45-2.7.3 2 1.9-.58 2.68L12 10.27l2.38 1.36-.58-2.68 2-1.9-2.7-.3Z"/><path d="M5 2h14c0 1.1 0 1.2-.08 1.85H5.08Z" fill="#ffeac2"/><rect x="6.5" y="20" width="11" height="2" rx=".7"/></svg>';
const shortAwards={
  estagent:['2nd · Sea × OpenAI Codex','Giải nhì · Sea × OpenAI Codex'],
  sundew:['Best Anti-Fraud · MoMo','Chống gian lận xuất sắc · MoMo'],
  meetmate:['3rd · VNPT AI Hackathon','Giải ba · VNPT AI Hackathon'],
  pillars:['2nd · FPT IoT Challenge','Giải nhì · FPT IoT Challenge'],
  scent:['2nd · FPT IoT Challenge','Giải nhì · FPT IoT Challenge'],
  savina:['3rd · HumanLog','Giải ba · HumanLog'],
  minute:['1st in AI · SV.STARTUP UEH','Nhất bảng AI · SV.STARTUP UEH'],
  'fake-news':['1st · UEH BIT','Giải nhất · UEH BIT'],
  ultrasound:['Research award · BIT Genesis','Giải nghiên cứu · BIT Genesis'],
  boxup:['1st · UII Sandbox','Giải nhất · UII Sandbox'],
  pressure:['Honourable mention · UEH COBRP','Khuyến khích · UEH COBRP']
};
for(const id of ['rice','vaccination','recycling'])shortAwards[id]=['Honourable mention · UEH CELG','Khuyến khích · UEH CELG'];
function resultBadge(result){
  return '<span class="work-award">'+awardMark+'<span>'+loc(result)+'</span></span>';
}
function tile(p){
  const award=p.placement||wins.find(win=>win.projects.includes(p.id));
  const badge=award?resultBadge(shortAwards[p.id]||award.result):'';
  return `<a class="work" data-route="#project/${p.id}" href="${pageUrl('#project/'+p.id,lang)}">
     <span class="work-art">${figure(p,true)}${brackets}</span>
     <span class="work-line"><span class="work-name">${loc(p.name)}</span>${arrow}</span>
     <span class="work-caption">${loc(category[p.category])}${p.year?' · '+esc(p.year):''}<span class="work-owners" aria-hidden="true">${p.parts.map(c=>face(c.member)).join('')}</span></span>${badge}
  </a>`;
}
function revealButton(host,open,title,fn,controls){
  if(!host.firstElementChild)host.innerHTML=`<button type="button" class="all-link action" aria-controls="${controls}"><span><b></b></span><i aria-hidden="true"></i></button>`;
  const button=host.firstElementChild;
  button.setAttribute('aria-expanded',open);
  button.firstElementChild.dataset.size=title;
  button.querySelector('b').textContent=open?t('Show less','Thu gọn'):title;
  button.onclick=fn;
}
function showcase(change=''){
  const shelf=$('#project-index'), control=$('#project-more');
  const controlY=control.getBoundingClientRect().top;
  if(change==='expand')shelf.insertAdjacentHTML('beforeend',featured.slice(6).map(tile).join(''));
  else if(change==='collapse'){
    while(shelf.children.length>6)shelf.lastElementChild.remove();
  }else shelf.innerHTML=(expanded?featured:featured.slice(0,6)).map(tile).join('');
  if(featured.length<=6)control.replaceChildren();
  if(featured.length>6)revealButton(control,expanded,t('View all '+featured.length+' projects','Xem cả '+featured.length+' dự án'),e=>{
    expanded=!expanded;
    showcase(expanded?'expand':'collapse');
    if(expanded){
      if(e.detail===0)shelf.children[6].focus({preventScroll:true});
      shelf.children[6].scrollIntoView({behavior:reduce()?'instant':'smooth',block:'nearest'});
    }
  },shelf.id);
  if(change==='collapse'){
    // Keep the toggle in place even on phones with many rows above it.
    scrollBy({top:control.getBoundingClientRect().top-controlY,behavior:'instant'});
    control.firstElementChild.focus({preventScroll:true});
  }
  if(change){
    const cards=[...shelf.children].slice(change==='expand'?6:0);
    if(change==='collapse')cards.reverse();
    cards.forEach((card,i)=>reveal(card,0,change==='collapse'?-12:14,Math.min(i,4)*35));
    reveal(control.querySelector('span'),0,5);
  }
}
function record(title,rows){
  if(!rows?.length)return '';
  return `<section class="cv-list">
    <h2>${title}</h2>
    <div>${rows.map(row=>`<div class="cv-entry">
      <span>${esc(row.period).replace('Present',t('Present','nay'))}</span>
      <div><h3>${textLink(row.url,row.name)||loc(row.name)}</h3><p>${loc(row.detail)}</p></div>
    </div>`).join('')}</div></section>`;
}
function profilePage(p){
  const work=memberWork(p.id);
  const external=p.portfolio.includes('github.com')?'GitHub':t('Portfolio','Portfolio cá nhân');
  const panels=[
    ['experience',t('Experience','Kinh nghiệm'),p.experience],
    ['work',t('Projects','Dự án'),work],
    ['research',t('Research','Nghiên cứu'),p.research],
    ['recognition',t('Recognition','Thành tích'),p.awards],
    ['education',t('Education','Học vấn'),p.education]
  ].filter(([, ,entries])=>entries.length);
  const active=panels.some(([key])=>key===history.state?.panel)?history.state.panel:panels[0][0];
  return `<article class="profile-page">
    <aside class="profile-photo">
      <div class="bio-camera">${face(p.id)}${brackets}</div>
      <nav class="select-person" aria-label="${t('Switch team member','Xem thành viên khác')}">
        ${team.map(q=>`<a href="#profile/${q.id}" aria-label="${q.name}" title="${q.name}" ${q.id===p.id?'aria-current="page"':''}>${face(q.id)}</a>`).join('')}
      </nav>
    </aside>
    <div class="bio-summary">
      <div class="profile-name"><h1 id="detail-title">${p.name}</h1>${textLink(p.portfolio,external)}</div>
      <div class="role-line">${loc(p.role)}</div>
      <p>${loc(p.bio)}</p>
      <ul class="skill-line" aria-label="${t('Skills','Kỹ năng')}">${p.skills.map(skill=>`<li>${esc(skill)}</li>`).join('')}</ul>
    </div>
    <div class="profile-data">
      <div class="profile-switch" role="tablist" aria-label="${t('Profile sections','Nội dung hồ sơ')}">
        ${panels.map(([key,label,entries])=>`<button role="tab" id="switch-${key}" type="button" aria-controls="profile-${key}" aria-selected="${active===key}" tabindex="${active===key?0:-1}" data-panel="${key}">${label}${key==='work'?`<sup>${entries.length}</sup>`:''}</button>`).join('')}
      </div>
      <div class="profile-panes">
      ${panels.map(([key,label,entries])=>`<section id="profile-${key}" role="tabpanel" aria-labelledby="switch-${key}" tabindex="0" ${active===key?'':'hidden inert'}>
        ${key==='work'?`<div class="work-grid">${work.map(tile).join('')}</div>`:record(label,entries)}
      </section>`).join('')}
      </div>
    </div>
  </article>`;
}
function connectProfile(restoredTop){
  const rail=view.querySelector('.profile-switch');
  const panes=view.querySelector('.profile-panes');
  const tabs=[...rail.querySelectorAll('button')];
  // Keep the visible part of the panel in the layout. Otherwise the browser
  // clamps scrollTop as soon as a long project list becomes a short bio.
  function holdPosition(top){
    const padding=parseFloat(getComputedStyle(view.firstElementChild).paddingBottom);
    const above=panes.getBoundingClientRect().top+view.scrollTop-top;
    panes.style.minHeight=Math.max(0,Math.ceil(view.clientHeight-above-padding))+'px';
  }
  function keepInView(tab,instant=false){
    const left=tab.offsetLeft,right=left+tab.offsetWidth;
    const x=rail.scrollLeft,width=rail.clientWidth;
    const dest=left<x+22?left-22:right>x+width-22?right-width+22:x;
    if(dest!==x)rail.scrollTo({left:dest,behavior:instant||reduce()?'instant':'smooth'});
  }
  function select(tab){
    const before=tabs.find(b=>b.getAttribute('aria-selected')==='true');
    if(tab===before)return;
    const top=view.scrollTop;
    holdPosition(top);
    for(const b of tabs){
      const active=b===tab;
      b.tabIndex=active?0:-1;
      b.setAttribute('aria-selected',active);
      const panel=document.getElementById(b.getAttribute('aria-controls'));
      panel.inert=panel.hidden=!active;
    }
    history.replaceState({...history.state,panel:tab.dataset.panel,pageTop:top},'');
    tab.focus({preventScroll:true});
    markSelection(rail);
    keepInView(tab);
  }
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>select(tab);
    tab.onkeydown=e=>{
      const j={ArrowLeft:(i-1+tabs.length)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(j===undefined)return;
      e.preventDefault();
      const box=rail.getBoundingClientRect(),edge=$('#nav').offsetHeight;
      if(box.bottom<edge||box.top>view.clientHeight)view.scrollTop+=box.top-edge-14;
      select(tabs[j]);
    };
  });
  const start=tabs.find(b=>b.tabIndex===0);
  if(start){
    if(restoredTop)holdPosition(restoredTop);
    keepInView(start,true);
    markSelection(rail);
    rail.addEventListener('scroll',()=>markTabEdges(rail),{passive:true});
  }
}
function projectPage(p){
  // Research is accessible from profiles. Older work falls back to the archive layout.
  if(featured.includes(p)||p.category==='Research'){
    const page=showcasePage(p,{loc,t,esc,category,projectImage,archiveImage,figure,brackets,awardMark,wins});
    if(page)return page;
  }
  const linkLabel=p.id==='software-factory'?t('View project','Xem dự án'):t('View source','Xem nguồn');
  const projectLink=p.url==='#home'
    ? `<a class="out-link" href="#home">${t('Visit website','Xem website')} ${arrow}</a>`
    : textLink(p.url,t('View project','Xem dự án'));
  const prizes=wins.filter(w=>w.projects.includes(p.id));
  const pictures=[...new Set([...prizes.map(w=>w.photo),...p.parts.map(c=>c.image?'projects/'+c.image:null)].filter(src=>src&&src!=='projects/'+p.image))];
  return `<article class="case-page">
    <div class="case-head">
      <div><div class="role-line">${loc(category[p.category])}${p.year?' · '+esc(p.year):''}</div>
        <h1 id="detail-title">${loc(p.name)}</h1>
        ${p.placement?resultBadge(p.placement.result):''}
        <p>${loc(p.summary)}</p>
        <div class="stack">${p.tags.map(esc).join(' <i>·</i> ')}</div>
        ${projectLink?`<p>${projectLink}</p>`:''}
      </div>
      <div class="case-cover">${figure(p)}${brackets}</div>
    </div>
    <div class="contributions">
      ${p.parts.map(c=>`<div class="contribution">${rosterLink(c.member,c.role)}
        <div><p>${loc(c.detail)}</p>${textLink(c.url,/github\.com/.test(c.url)?'GitHub':linkLabel)}</div></div>`).join('')}
    </div>
    ${record(t('Awards','Giải thưởng'),prizes.map(w=>({name:w.name,period:w.year,detail:w.result,url:w.url})))}
    ${pictures.length?`<div class="case-gallery">${pictures.map(name=>`<img loading="lazy" src="${archiveImage(name)}" alt="${loc(p.name)}">`).join('')}</div>`:''}
    <div class="next-line"><a class="action" href="#projects">${direction('left')}${t('All projects','Tất cả dự án')}</a><a class="action" href="#team">${t('Our team','Đội ngũ')}${direction('right')}</a></div>
  </article>`;
}

const matchDetail=()=>currentRoute().match(/^#(project|profile)\/([a-z0-9-]+)$/);
let pageMotion=null,shown='',depth=0;
function focusPrevious(scope,href){
  if(!/^#(profile|project)\/[a-z0-9-]+$/.test(href))return;
  const link=scope.querySelector('a[data-route="'+href+'"],a[href="'+href+'"]:not([tabindex="-1"])');
  link?.focus({preventScroll:true});
}
export function closePage(){
  if(view.hidden||view.inert)return;
  pageMotion?.cancel();
  view.inert=true;
  root.classList.remove('detail-open');
  $('#nav .crumb')?.remove();
  $('main').inert=$('#contact').inert=false;
  syncHead('',lang);
  const finish=()=>{view.replaceChildren();view.hidden=true;view.inert=false;pageMotion=null};
  if(reduce()||!view.animate){finish();return}
  pageMotion=view.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 14px'}],
    {duration:240,easing:'cubic-bezier(.4,0,.2,1)'});
  pageMotion.onfinish=finish;
}
function visit(refresh=false,historyMove=false){
  const previous=shown;
  const nextDepth=history.state?.depth||0;
  const returning=historyMove&&nextDepth<depth;
  const entering=view.hidden||view.inert;
  const match=matchDetail();
  const profile=match?.[1]==='profile', id=match?.[2];
  const item=match&&(profile?team.some(p=>p.id===id)&&members[id]:workLink(id));
  depth=nextDepth;shown=item?currentRoute():'';
  syncHead(shown,lang);
  if(!item){
    closePage();
    root.classList.remove('detail-open');
    if(returning)focusPrevious($('main'),previous);
    return;
  }
  const oldScroll=refresh&&!view.hidden?view.scrollTop:(history.state?.pageTop??0);
  const trail=history.state?.origin;
  const backTo=trail?.startsWith('#profile/')?members[trail.slice(9)]:trail?.startsWith('#project/')?workLink(trail.slice(9)):null;
  const dest=backTo?trail:profile?'#team':'#projects';
  const label=backTo?loc(backTo.name):profile?t('Our team','Đội ngũ'):t('All projects','Tất cả dự án');
  $('main').inert=$('#contact').inert=true;
  root.classList.add('detail-open');
  $('#nav').classList.remove('launch');
  pageMotion?.cancel();pageMotion=null;
  view.hidden=false;view.inert=false;
  view.classList.toggle('show-person',profile);
  if(profile||(!featured.includes(item)&&item.category!=='Research')){
    document.title=(Array.isArray(item.name)?item.name[lang]:item.name)+' — SAVINA';
  }
  const back=$('#nav .crumb')||document.createElement('a');
  back.className='crumb action';
  back.dataset.route=dest;
  back.href=pageUrl(dest,lang);
  back.setAttribute('aria-label',t('Back to ','Quay lại ')+label);
  back.innerHTML=`${direction('left')}
    <span>${label}</span><small>${t('Back','Quay lại')}</small>`;
  if(!back.isConnected)$('#nav .brand').after(back);
  // Attach controls to the server-rendered article without recreating its
  // images, losing keyboard focus or restarting a pending image download.
  if(!profile&&view.dataset.rendered===id+':'+lang){
    const end=view.querySelector('.case-end a');
    if(end)end.dataset.route='#projects';
  }else{
    view.innerHTML=`<div class="page-body">${profile?profilePage(item):projectPage(item)}</div>`;
  }
  delete view.dataset.rendered;
  if(!profile)connectShowcase(view);
  view.focus({preventScroll:true});
  if(profile)connectProfile(oldScroll);
  view.scrollTop=oldScroll;
  if(returning)focusPrevious(view,previous);
  if(refresh||reduce())return;
  if(entering)pageMotion=view.animate([{opacity:0},{opacity:1}],{duration:240,easing:easeOut});
  reveal(view.firstElementChild,entering?0:returning?-22:22,entering?18:0);
  reveal(back,returning?6:-6,0);
}
export function populate(locale){
  lang=locale;
  backgrounds();roster();showcase();
  visit(true);
}
function returnToDetail(link){
  const target=link.href,source=location.href;
  const {parent}=history.state;
  const restore=()=>{
    if(location.href!==source||!link.isConnected||link.href!==target)return;
    // Tabs restored without a history stack still know which detail to show.
    const fallback=shown.startsWith('#project/')?{panel:'work'}:{};
    history.replaceState(parent??fallback,'',target);
    visit(false,true);
  };
  const nav=window.navigation;
  const previous=nav?.currentEntry&&nav.entries()[nav.currentEntry.index-1];
  if(previous?.url===target){
    // Target the page itself, skipping history added by embedded players.
    nav.traverseTo(previous.key).committed.catch(restore);
  }else if(!nav&&history.length>1){
    history.back();
    setTimeout(restore,350);
  }else restore();
}
export function connectPages(navigate,stop){
  let stamp=0;
  const savePosition=()=>{
    if(!view.hidden&&!view.inert&&matchDetail()&&history.state?.pageTop!==view.scrollTop)
      history.replaceState({...history.state,pageTop:view.scrollTop},'');
  };
  view.addEventListener('scroll',()=>{
    const t=performance.now();
    if(t-stamp>120){savePosition();stamp=t}
  },{passive:true});
  view.addEventListener('scrollend',savePosition);
  addEventListener('pagehide',savePosition);
  const onHistory=()=>{stop();visit(false,true)};
  addEventListener('popstate',onHistory);
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    const link=e.target.closest('a[data-route],a[href^="#"]');
    if(!link)return;
    const dest=link.dataset.route||link.getAttribute('href');
    if(!dest.match(/^#(project|profile)\//)&&!view.contains(link)&&!link.matches('.crumb'))return;
    e.preventDefault();
    stop();
    // Section links always have an explicit destination.
    if(!dest.includes('/')){navigate(dest);return}
    if(link.matches('.crumb')&&history.state?.origin===dest){
      returnToDetail(link);return;
    }
    if(dest===currentRoute())return;
    const origin=view.hidden||view.inert?(link.closest('#team')?'#team':'#projects'):currentRoute();
    // Manual scrolling can leave a different section in the URL. Return to
    // the exact card and filter state the visitor actually opened.
    const state={...history.state,pageTop:view.scrollTop};
    history.replaceState(state,'',pageUrl(origin,lang));
    const next={origin,depth:(state.depth||0)+1};
    // Save one level only so successive profile switches do not copy the whole stack.
    if(origin.includes('/')){
      const {origin,panel,pageTop,depth}=state;
      next.parent={origin,panel,pageTop,depth};
    }
    history.pushState(next,'',pageUrl(dest,lang));
    visit();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!view.hidden&&!view.inert&&!$('#nav').classList.contains('open')){
      e.preventDefault();e.stopPropagation();$('#nav .crumb').click();
    }
  },{capture:true});
}

