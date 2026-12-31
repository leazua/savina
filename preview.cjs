// Run with "node preview.cjs" to preview the static website.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'dist'), port=Number(process.env.PORT||4196);
const types={'.mp4':'video/mp4','.webm':'video/webm','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
http.createServer((req,res)=>{
  let file;
  try{
    const uri=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    file=path.resolve(base,'.'+(uri==='/'?'/index.html':uri));
    if(!file.startsWith(base+path.sep)||!fs.statSync(file).isFile())throw new Error();
  }catch{res.writeHead(404);res.end();return}
  const {size}=fs.statSync(file);
  const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  const start=range?Number(range[1]):0,end=range?.[2]?Math.min(Number(range[2]),size-1):size-1;
  if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
  const headers={'Content-Type':types[path.extname(file)]||'text/plain','Accept-Ranges':'bytes','Cache-Control':'no-store','Content-Length':end-start+1};
  if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  res.writeHead(range?206:200,headers);
  if(req.method==='HEAD')res.end();else fs.createReadStream(file,{start,end}).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('Local http://127.0.0.1:'+port+'/'));
