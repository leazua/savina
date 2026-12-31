import { cases } from './cases.js';

const actions = {
  deck:['View slides','Xem slide'],
  meeting:['Meeting deck','Slide họp'],
  technical:['Tech slides','Slide kỹ thuật'],
  pptx:['Slides · PPTX','Slide · PPTX'],
  proposal:['View proposal','Xem đề xuất'],
  architecture:['Architecture','Kiến trúc'],
  study:['Read study','Xem nghiên cứu'],
  dataset:['Dataset','Bộ dữ liệu'],
  paper:['Read paper','Đọc báo cáo'],
  repo:['GitHub','GitHub'],
  site:['Website','Website']
};
const icons = {
  deck:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4M8 21h8M6 13v-2m4 2V8m4 5v-3m4 3V7"/>',
  document:'<path d="M6 2h8l5 5v15H5V2h1ZM14 2v6h5M9 12h6M9 16h6"/>',
  site:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
  repo:'<path d="M9 21v-3c0-1 .3-1.6.8-2-4-.4-6.3-1.9-6.3-6 0-1.4.5-2.6 1.4-3.6-.4-1.2-.3-2.5.1-3.6 1.3 0 2.6.6 4 1.5 2-.5 4-.5 6 0 1.4-.9 2.7-1.5 4-1.5.4 1.1.5 2.4.1 3.6.9 1 1.4 2.2 1.4 3.6 0 4.1-2.3 5.6-6.3 6 .5.4.8 1 .8 2v3M9 19c-5 1.5-4-2.7-7-3"/>',
  play:'<path fill="currentColor" stroke="none" d="M6.5 4a1 1 0 0 1 1.5-.87l13 8a1 1 0 0 1 0 1.74l-13 8A1 1 0 0 1 6.5 20Z"/>'
};
const icon = kind => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[kind] || icons.document}</svg>`;
const isSlides = type => ['deck','meeting','technical','pptx'].includes(type);
const external = (url,content,cls) => `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${content}</a>`;
const drive = (id,mode='view') => `https://drive.google.com/file/d/${id}/${mode}`;
const videoSource = src => src.startsWith('https://') ? src : '/assets/demos/'+src;

// Each article is rendered from a single project record in the active language.
export function showcasePage(p, {loc,t,esc,projectImage,archiveImage,figure,brackets,awardMark,wins}) {
  const item=cases[p.id];
  if(!item) return '';
  const name=loc(item.title || p.name);
  const media=file=>file.startsWith('https://')?file:projectImage(file);
  const award=wins.find(w=>w.projects.includes(p.id));
  const result=item.result?loc(item.result):award?loc(award.result)+' · '+loc(award.name):'';
  const hasDeck=item.links.some(([type])=>isSlides(type)||type==='proposal');
  const missing=hasDeck
    ? (item.videos?'':t('Demo video coming soon.','Video demo sẽ được cập nhật sau.'))
    : item.videos||p.category==='Research'
      ? t('Slides coming soon.','Slide sẽ được cập nhật sau.')
      : t('Demo video and slides coming soon.','Video demo và slide sẽ được cập nhật sau.');
  const links=item.links.map(([type,url])=>external(esc(url), icon(isSlides(type)?'deck':type)+loc(type==='site'&&item.links.length===1?['View project','Xem dự án']:actions[type]),'case-resource')).join('');
  const poster=(v,index)=>`<button class="demo-poster" type="button" aria-label="${t('Watch demo','Xem demo')} · ${name}${v.label?' · '+loc(v.label):''}">
      <img src="${media(v.poster)}" alt="" decoding="async" ${index?'loading="lazy"':'fetchpriority="high"'}>
      <span class="demo-caption"><span class="demo-play">${icon('play')}</span>${t('Watch demo','Xem demo')}
        <span class="demo-length">${v.duration||'Google Drive'}</span>
      </span></button>`;
  function preview(){
    const clips=item.videos;
    if(clips) return `<div class="demo-wrap">
      <div class="case-stage">${clips.map((clip,i)=>`<div class="demo-clip" data-clip="${i}" ${i?'hidden':''}>${poster(clip,i)}</div>`).join('')}${brackets}</div>
      ${clips.length>1?`<div class="demo-options" role="group" aria-label="${t('Choose demo','Chọn video')}">
        ${clips.map((clip,i)=>`<button type="button" data-select-clip="${i}" aria-pressed="${i===0}">${loc(clip.label)}</button>`).join('')}
      </div>`:''}
      ${clips.filter(c=>c.drive).map(v=>external(drive(v.drive),t('Open in Google Drive','Mở trong Google Drive'),'drive-link') ).join('')}
    </div>`;
    if(item.metric){
      const [number,en,vi]=item.metric;
      return `<div class="case-stage case-metric">${brackets}<strong>${t(number,number.replaceAll(',','.'))}</strong><span>${t(en,vi)}</span></div>`;
    }
    return `<div class="case-stage case-still">${figure(p)}${brackets}</div>`;
  }
  const exhibit=(spec,open=false)=>spec?`<details class="case-exhibit" ${open?'open':''}><summary>${loc(spec.slice(1))}</summary>
    <a href="${projectImage(spec[0])}" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="${projectImage(spec[0])}" alt="${name} · ${loc(spec.slice(1))}"></a></details>`:'';
  const section=(heading,body)=>`<section class="case-section"><h2>${heading}</h2><div class="case-copy">${body}</div></section>`;
  const paragraph=pair=>pair?`<p>${loc(pair)}</p>`:'';
  const parts=rows=>rows?`<div class="case-parts">${rows.map(([en,body,vi,detail])=>
    `<div><h3>${loc([en,vi])}</h3>${paragraph([body,detail])}</div>`).join('')}</div>`:'';
  const refs=item.refs?`<div class="case-refs">${item.refs.map(([en,vi,url])=>
    external(esc(url),loc([en,vi]),'case-ref')).join('')}</div>`:'';
  const metrics=item.metrics?`<dl class="case-stats">${item.metrics.map(([en,body,vi,detail])=>
    `<div><dt>${loc([body,detail])}</dt><dd>${loc([en,vi])}</dd></div>`).join('')}</dl>`:'';
  function comparison(chart){
    if(!chart)return '';
    const max=Math.max(...chart.bars.map(row=>row[2]));
    const number=new Intl.NumberFormat(t('en-US','vi-VN'));
    return `<figure class="case-chart"><figcaption>${loc(chart.title)}</figcaption>
      ${chart.bars.map(([en,vi,value])=>`<div class="case-bar">
        <span>${loc([en,vi])}</span>
        <span class="case-measure" aria-hidden="true" style="--width:${100*value/max}%"></span>
        <strong>${number.format(value)}${chart.unit?' '+esc(chart.unit):''}</strong>
      </div>`).join('')}</figure>`;
  }
  const photo=item.photo?.includes('/')?archiveImage(item.photo):item.photo?projectImage(item.photo):'';
  return `<article class="case-page showcase-case" data-case="${p.id}">
    <header class="case-intro">
      <div class="case-summary">
        <h1 id="detail-title">${name}</h1>
        <p>${loc(item.intro||p.summary)}</p>
        <div class="case-resources">${links}</div>
        ${missing?`<p class="case-pending">${missing}</p>`:''}
      </div>
      ${preview()}
    </header>
    ${section(t('Problem','Vấn đề'),paragraph(item.problem)+paragraph(item.context)+exhibit(item.evidence))}
    ${section(t('Solution','Giải pháp'),paragraph(item.solution)+parts(item.flow)+exhibit(item.visual,true))}
    ${section(t('Tech','Công nghệ'),parts(item.tech)+exhibit(item.diagram)+refs)}
    ${section(t('Impact','Kết quả'),`${paragraph(item.impact)}${metrics}${comparison(item.chart)}${paragraph(item.limit)}
      ${result?`<div class="case-prize">${awardMark}<span>${result}</span></div>`:''}
      ${photo?`<img class="case-photo" src="${photo}" alt="${name} · ${result}" loading="lazy" decoding="async">`:''}`)}
    <div class="case-end"><a href="#projects">${t('All projects','Tất cả dự án')}</a></div>
  </article>`;
}

// Load only the requested clip. Removing the player also stops audio when switching clips.
export function connectShowcase(view) {
  const article=view.querySelector('[data-case]');
  if(!article) return;
  const clips=cases[article.dataset.case].videos;
  if(!clips) return;
  const vi=document.documentElement.lang==='vi';
  const slots=[...article.querySelectorAll('.demo-clip')];
  const buttons=[...article.querySelectorAll('[data-select-clip]')];
  const driveLink=article.querySelector('.drive-link');
  function select(index) {
    slots.forEach((slot,i)=>{
      slot.hidden=i!==index;
      if(slot.hidden){
        slot.querySelector('video,iframe')?.remove();
        slot.querySelector('button').hidden=false;
        slot.querySelector('.media-error')?.remove();
      }
    });
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    if(driveLink) driveLink.hidden=!clips[index].drive;
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i));
  slots.forEach((slot,i)=>{
    const start=slot.querySelector('button'), clip=clips[i];
    start.onclick=()=>{
      const player=document.createElement(clip.drive?'iframe':'video');
      player.title=start.getAttribute('aria-label');
      if(clip.drive){
        player.allow='fullscreen; encrypted-media; picture-in-picture; autoplay';
        player.allowFullscreen=true;
        player.src=drive(clip.drive,'preview');
      } else {
        player.playsInline=true;
        player.controls=true;
        player.muted=!!clip.silent;
        player.poster=start.querySelector('img').src;
        player.src=videoSource(clip.src);
        player.onerror=()=>{
          if(!slot.isConnected || !player.isConnected) return;
          player.remove();
          start.hidden=false;
          slot.insertAdjacentHTML('beforeend',external(player.src,vi?'Mở video trực tiếp':'Open video directly','media-error'));
        };
      }
      slot.querySelector('.media-error')?.remove();
      start.hidden=true;
      slot.append(player);
      player.focus({preventScroll:true});
      if(!clip.drive)player.play().catch(()=>{/* Native controls remain available if playback needs another tap. */});
    };
  });
  select(0);
}
