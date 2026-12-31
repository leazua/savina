// Check the HTML seen by clients that never run JavaScript.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { caseIds } from './seo.mjs';
const root=fileURLToPath(new URL('../public/',import.meta.url));
const read=key=>fs.readFileSync(path.join(root,key),'utf8');
for(const [output,source] of [
  ['license.txt','LICENSE'],
  ['three.license.txt','dist/vendor/three.license.txt'],
  ['inter-license.txt','dist/assets/inter-license.txt']
]){
  assert.equal(read(output),read('../'+source),output+' must match '+source);
}
const pages=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const unique=new Set(pages),titles=new Set(),descriptions=new Set();
assert.equal(pages.length,2*(caseIds.length+1));
assert.equal(unique.size,pages.length);
assert(read('robots.txt').includes('Sitemap: https://savina-ai.vercel.app/sitemap.xml'));
for(const url of pages){
  const {pathname}=new URL(url), lang=pathname.startsWith('/vi/')?'vi':'en';
  const home=pathname.endsWith('/');
  const html=read(pathname+(home?'index.html':'.html'));
  const license=html.match(/<a href="\/license\.txt"[^>]*>([^<]+)<\/a>/);
  assert.equal(license?.[1],lang==='vi'?'Bảo lưu mọi quyền.':'All rights reserved.',url);
  assert(html.includes('href="https://www.openstreetmap.org/copyright"'),url);
  assert(html.includes('lang="'+lang+'"'));
  assert(html.includes('<link rel="canonical" href="'+url+'">'));
  assert.equal(html.match(/rel="canonical"/g)?.length,1);
  assert.equal(html.match(/hreflang="/g)?.length,3);
  for(const m of html.matchAll(/hreflang="(.*?)" href="(.*?)"/g)){
    assert(unique.has(m[2]),m[2]);
    const alternate=new URL(m[2]).pathname;
    assert.equal(alternate.startsWith('/vi/'),m[1]==='vi');
    assert.equal(alternate.replace(/^\/vi\//,'/'),pathname.replace(/^\/vi\//,'/'));
  }
  const graph=JSON.parse(html.match(/type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
  assert.equal(graph.find(item=>item['@type']==='WebPage').url,url);
  const image=html.match(/property="og:image" content="([^"]+)"/)[1];
  assert(fs.statSync(path.join(root,new URL(image).pathname)).size>0);
  assert(html.includes('name="twitter:image" content="'+image+'"'));
  titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
  descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
  for(const m of html.matchAll(/(?:src|href)="(\/static\/[^"]+)"/g))assert(fs.existsSync(path.join(root,m[1])),m[1]);
  // Check resource hints against the content that will actually be displayed.
  const posters=[...html.matchAll(/<link rel="preload" as="image" href="([^"]+)"/g)].map(m=>m[1]);
  const head=html.split('</head>',1)[0];
  assert.equal(head.match(/rel="preload" as="font"/g)?.length,2,url);
  assert(!head.includes("href='/assets/")&&!head.includes('href="assets/'),url);
  assert(head.includes("pre.rel='modulepreload'")&&head.indexOf("pre.rel='modulepreload'")<head.indexOf('rel="stylesheet"'),url);
  if(home){
    assert.equal(new URL(image).pathname,lang==='vi'?'/share/home-vi.jpg':'/share/home.jpg',url);
    assert.deepEqual(posters,[],url);
    for(const id of caseIds)assert(html.includes('href="'+pathname+'projects/'+id+'"'),id);
  }else{
    const intro=html.match(/<header class="case-intro">([\s\S]+?)<\/header>/)?.[1];
    assert(intro,url);
    const cover=intro.match(/<img [^>]*src="(\/static\/[^"]+)"/)?.[1];
    assert.deepEqual(posters,cover?[cover]:[],url);
    assert.equal(html.match(/class="case-section"/g)?.length,4,url);
    assert(html.includes('data-case="'+pathname.split('/').at(-1)+'"'));
    assert(html.includes(lang==='vi'?'<h2>Công nghệ</h2>':'<h2>Tech</h2>'));
    assert(!html.includes('src="/assets/'));
  }
}
assert.equal(titles.size,pages.length);
assert.equal(descriptions.size,pages.length);
console.log('Verified',pages.length,'unique pages, metadata, links, images and static case content.');
