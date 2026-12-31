// Run "pnpm build" before starting the preview.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'public'), port=Number(process.env.PORT||4196);
const types={'.mp4':'video/mp4','.webm':'video/webm','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
if(!fs.existsSync(path.join(base,'index.html')))throw new Error('Run pnpm install and pnpm build first.');
http.createServer((req,res)=>{
  let file;
  try{
    const uri=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    const suffix=uri.endsWith('/')?'index.html':path.extname(uri)?'':'.html';
    file=path.resolve(base,'.'+uri+suffix);
    if(!file.startsWith(base+path.sep)||!fs.statSync(file).isFile())throw new Error();
  }catch{res.writeHead(404);res.end();return}
  const {size}=fs.statSync(file);
  const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  const start=range?Number(range[1]):0,end=range?.[2]?Math.min(Number(range[2]),size-1):size-1;
  if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
  const immutable=file.startsWith(path.join(base,'static')+path.sep);
  const headers={'Content-Type':types[path.extname(file)]||'text/plain','Accept-Ranges':'bytes','Cache-Control':immutable?'public, max-age=31536000, immutable':'no-cache','Content-Length':end-start+1};
  if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  res.writeHead(range?206:200,headers);
  if(req.method==='HEAD')res.end();else fs.createReadStream(file,{start,end}).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('Local http://127.0.0.1:'+port+'/'));
