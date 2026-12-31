import { build } from 'esbuild-wasm';
import { sceneData } from './pack.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { caseIds, seo } from './seo.mjs';
import { projects } from '../dist/catalog.js';
import { team } from '../dist/people.js';

const root=fileURLToPath(new URL('..',import.meta.url));
const source=path.join(root,'dist'),out=path.join(root,'public');
const read=file=>fs.readFileSync(path.join(source,file),'utf8');
const write=(name,data)=>{
  const dest=path.join(out,name);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,data);
};
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const hash=data=>createHash('sha256').update(data).digest('hex').slice(0,16);
const origin='https://savina-ai.vercel.app';
const template=read('index.html');

// One stable asset directory per revision. A text edit won't invalidate a
// visitor's models, textures, videos or fonts. No re-encoding during the build.
const assets=path.join(source,'assets');
const files=fs.readdirSync(assets,{recursive:true}).sort().filter(f=>fs.statSync(path.join(assets,f)).isFile());
const revision=hash(files.map(f=>f.replaceAll('\\','/')+':'+hash(fs.readFileSync(path.join(assets,f)))).join('\n'));
const prefix='/static/'+revision+'/assets/';
if(fs.existsSync(out)){
  // Only replace the generated directory from a previous local build.
  if(!fs.existsSync(path.join(out,'.savina-output')))throw Error('Unrecognized public directory');
  fs.rmSync(out,{recursive:true,force:true});
}
write('.savina-output','Generated from dist/ by scripts/build.mjs');
fs.cpSync(assets,path.join(out,prefix),{recursive:true});
fs.cpSync(path.join(source,'share'),path.join(out,'share'),{recursive:true});
write('favicon.svg',read('favicon.svg'));
write('license.txt',fs.readFileSync(path.join(root,'LICENSE')));
write('three.license.txt',read('vendor/three.license.txt'));
write('inter-license.txt',read('assets/inter-license.txt'));

const result=await build({
  absWorkingDir:root,entryPoints:['dist/main.js'],bundle:true,splitting:true,
  outdir:'public/static',format:'esm',target:'es2022',metafile:true,
  entryNames:'[name]-[hash]',chunkNames:'[name]-[hash]',
  minifyWhitespace:true,minifyIdentifiers:true,legalComments:'inline',
  plugins:[sceneData,{
    name:'assets',
    setup(api){
      api.onLoad({filter:/[\\/](gallery|earth|showcase)\.js$/},({path:filename})=>({
        contents:fs.readFileSync(filename,'utf8').replaceAll("'/assets/","'"+prefix),loader:'js'
      }));
    }
  }]
});
const entry=file=>{
  const match=Object.entries(result.metafile.outputs).find(([,info])=>info.entryPoint==='dist/'+file);
  if(!match)throw Error('Missing bundle '+file);
  return match[0].slice('public'.length);
};
const styleLinks=/<link rel="stylesheet" href="([^"]+)">/g;
const css=Array.from(template.matchAll(styleLinks),m=>read(m[1])).join('\n').replaceAll('url(assets/', 'url('+prefix);
const styleUrl='/static/site-'+hash(css)+'.css';
write(styleUrl,css);
const base=template.replace(styleLinks,'').replace('href="favicon.svg?mono"','href="/favicon.svg"')
  .replaceAll('href="assets/',`href="${prefix}`)
  .replace("pre.href='space.js'",`pre.href='${entry('space.js')}'`)
  .replaceAll(".href='/assets/",".href='"+prefix)
  .replace('src="main.js"',`src="${entry('main.js')}"`)
  // The inline renderer hint must run before the blocking stylesheet.
  .replace('  <script type="module"',`  <link rel="stylesheet" href="${styleUrl}">\n  <script type="module"`);

// Serve the translated text even before the first script runs. Preserve both
// values for in-page language changes, including quotes and HTML entities.
function translate(html,lang){
  if(lang==='en')return html;
  return html.replace('<html lang="en">','<html lang="vi">')
    .replace(/data-vi="([^"]+)"([^>]*>)([^<]*)</g,(_,vi,tag,en)=>
      `data-en="${en.replaceAll('"','&quot;')}" data-vi="${vi}"${tag}${vi}<`)
    .replace('aria-label="Main"','aria-label="Điều hướng"');
}

const urls=[];
for(const lang of ['en','vi']){
  const vi=lang==='vi',home=vi?'/vi/':'/';
  const shell=translate(base,lang);
  const label=data=>escape(Array.isArray(data)?data[Number(vi)]:data);
  for(const id of [null,...caseIds]){
    const page=seo({lang,id});
    urls.push(page.url);
    let html=shell.replace(/<meta name="description"[^>]*>\s*<title>[^<]*<\/title>/,()=>page.head);
    if(!id){
      const index=research=>caseIds.map(key=>{
        const item=projects.find(p=>p.id===key);
        if((item.category==='Research')!==research)return '';
        return `<a href="${home}projects/${key}">${label(item.name)}</a>`;
      }).join('\n');
      html=html.replace('<div id="project-index" class="work-grid"></div>',`<div id="project-index" class="work-grid">${index(false)}</div>`)
        .replace('<div id="members"></div>',`<div id="members">${team.map(p=>`<a href="#profile/${p.id}">${escape(p.name)}</a>`).join('')}
          <h3>${vi?'Nghiên cứu':'Research'}</h3>${index(true)}</div>`);
    }else{
      // The client reuses the complete article and binds its interactive controls.
      // Keep the homepage inert and out of the initial accessibility tree.
      const article=page.article.replaceAll('"/assets/','"'+prefix);
      // Give the first visible project image the same head start as the
      // fonts. A metric-only cover should never preload a later exhibit.
      const intro=article.split('</header>',1)[0];
      const cover=intro.match(/<img [^>]*src="([^"]+)"/)?.[1];
      if(cover?.startsWith(prefix)){
        html=html.replace('  <link rel="icon"',`  <link rel="preload" as="image" href="${escape(cover)}" fetchpriority="high">\n  <link rel="icon"`);
      }
      html=html.replace('<html lang=', '<html class="detail-open" lang=')
        .replace('  <main>', '  <template id="home-shell"><main inert>')
        .replace('</main>', '</main></template>')
        .replace('<footer id="contact">','<footer id="contact" inert>')
        .replace('aria-labelledby="detail-title" tabindex="-1" hidden></section>',()=>
          `aria-labelledby="detail-title" tabindex="-1" data-rendered="${id}:${Number(vi)}"><div class="page-body">${article}</div></section>`)
        .replace('</body>',`<script>{const home=document.getElementById('home-shell');home.replaceWith(home.content);}</script>\n</body>`);
    }
    if(!html.includes('rel="canonical"'))throw Error('No canonical for '+page.url);
    write(home+(id?'projects/'+id+'.html':'index.html'),html);
  }
}
write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')}\n</urlset>\n`);
console.log('Built',urls.length,'localized pages and',files.length,'unchanged assets.');
