import fs from 'node:fs';
import {deepStrictEqual, ok} from 'node:assert';

// The city and character use signed deltas stored in variable-length integers.
// Both round trips are checked during every build. The source assets stay intact.
function encoder() {
  const bytes=[];
  return {
    put(value) {
      let n=(value<<1)^(value>>31);
      while(n>=128){bytes.push((n&127)|128);n>>>=7;}
      bytes.push(n);
    },
    byte:n=>bytes.push(n),
    finish:()=>Buffer.from(bytes).toString('base64')
  };
}
function reader(encoded) {
  const data=atob(encoded);
  let cursor=0;
  const byte=()=>data.charCodeAt(cursor++);
  function get() {
    let n=0,shift=0,c;
    do{c=byte();n|=(c&127)<<shift;shift+=7;}while(c>=128);
    return (n>>>1)^-(n&1);
  }
  return {get,byte,remaining:()=>cursor<data.length};
}

function streetsFrom(encoded) {
  const {get,remaining}=reader(encoded),rows=[];
  while(remaining()) {
    const row=new Array(get());
    let x=0,y=0;
    for(let i=0;i<row.length;i++)row[i]=(i&1?(y+=get()):(x+=get()))/10;
    rows.push(row);
  }
  return rows;
}

export function packDistrict(source) {
  const code=source.replace(/export const (\w+)=(\[[\s\S]+?\]);/g,(_,name,literal)=>{
    const rows=JSON.parse(literal);
    const {put,finish}=encoder();
    for(const row of rows) {
      put(row.length);
      const last=[0,0];
      for(let i=0;i<row.length;i++){
        const n=Math.round(row[i]*10);
        put(n-last[i&1]);last[i&1]=n;
      }
    }
    const encoded=finish();
    deepStrictEqual(streetsFrom(encoded),rows,'City coordinates must round-trip exactly');
    return 'export const '+name+'=streetsFrom("'+encoded+'");';
  });
  return code+'\n'+reader+'\n'+streetsFrom+'\n';
}

function meshFrom(encoded,byteCount,vertexCount) {
  const {get,byte}=reader(encoded),bytes=new Uint8Array(byteCount);
  const view=new DataView(bytes.buffer),pos=[0,0,0];
  for(let i=0;i<vertexCount*8;i+=8) {
    for(let k=0;k<3;k++)view.setInt16(i+k*2,pos[k]+=get(),true);
    bytes[i+6]=byte();bytes[i+7]=byte();
  }
  let index=0;
  for(let i=vertexCount*8;i<byteCount;i+=7) {
    for(let k=0;k<3;k++)view.setUint16(i+k*2,index+=get(),true);
    bytes[i+6]=byte();
  }
  return bytes;
}

export function packWorker(source) {
  const pattern=/Uint8Array\.from\(atob\('([A-Za-z0-9+/=]+)'\),ch=>ch\.charCodeAt\(0\)\)/;
  const raw=source.match(pattern),count=source.match(/new DataView\(bytes\.buffer\),n=(\d+);/);
  if(!raw||!count)return source;
  const bytes=Buffer.from(raw[1],'base64'),vertices=Number(count[1]);
  ok(vertices*8<=bytes.length && (bytes.length-vertices*8)%7===0,'Invalid mesh layout');
  const {put,byte,finish}=encoder();
  const pos=[0,0,0];
  for(let i=0;i<vertices*8;i+=8) {
    for(let k=0;k<3;k++){
      const n=bytes.readInt16LE(i+k*2);
      put(n-pos[k]);pos[k]=n;
    }
    byte(bytes[i+6]);byte(bytes[i+7]);
  }
  let index=0;
  for(let i=vertices*8;i<bytes.length;i+=7) {
    for(let k=0;k<3;k++){
      const n=bytes.readUInt16LE(i+k*2);
      put(n-index);index=n;
    }
    byte(bytes[i+6]);
  }
  const encoded=finish();
  deepStrictEqual(Buffer.from(meshFrom(encoded,bytes.length,vertices)),bytes,'Mesh must round-trip byte for byte');
  const code=source.replace(pattern,'meshFrom("'+encoded+'",'+bytes.length+','+vertices+')');
  return code+'\n'+reader+'\n'+meshFrom+'\n';
}

export const sceneData={
  name:'scene-data',
  setup(api){
    api.onLoad({filter:/[\\/]dist[\\/](saigon|worker)\.js$/},({path})=>{
      const source=fs.readFileSync(path,'utf8');
      return {contents:path.endsWith('saigon.js')?packDistrict(source):packWorker(source),loader:'js'};
    });
  }
};
