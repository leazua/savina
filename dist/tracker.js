import * as T from './vendor/three.module.min.js';

// Project the eight corners of a world-space target before rendering its
// instrument overlay. Only the small, cropped label textures are uploaded.
export function createTracker(renderer){
  const scene=new T.Scene(),eye=new T.OrthographicCamera(0,1,1,0,-2,2);
  const corner=new T.Vector3(),screen=new T.Vector2(),slots=[];
  const rect=new T.PlaneGeometry(1,1);
  function slot(){
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    const map=new T.CanvasTexture(canvas);
    map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false});
    const mesh=new T.Mesh(rect,mat);mesh.frustumCulled=false;scene.add(mesh);
    return {mesh,canvas,ctx,map,key:null};
  }
  function paint(entry,w,h,s,title,sub){
    const {canvas,ctx:c,map}=entry;
    const pad=16,top=30,bottom=26,fs=10;
    const bw=Math.round(w/s),bh=Math.round(h/s);
    const sx=2;
    const rw=Math.max(bw,Math.ceil(7.4*Math.max(title.length,sub.length)))+2*pad;
    const rh=bh+top+bottom;
    const sig=[bw,bh,title,sub].join('|');
    if(entry.key!==sig){
      entry.key=sig;
      if(canvas.width<rw*sx||canvas.height<rh*sx||!entry.allocated){
        entry.allocated=true;
        map.dispose();
        canvas.width=Math.max(canvas.width,Math.ceil(rw*sx/128)*128);
        canvas.height=Math.max(canvas.height,Math.ceil(rh*sx/128)*128);
      }
      map.repeat.set(rw*sx/canvas.width,rh*sx/canvas.height);
      map.offset.set(0,1-map.repeat.y);
      c.setTransform(sx,0,0,sx,sx*pad,sx*top);
      c.clearRect(-pad,-top,rw,rh);
      c.shadowColor='#13bfff';c.shadowBlur=10*sx;
      c.lineWidth=1.15;c.strokeStyle='#6cdcffc0';
      c.strokeRect(0,0,bw,bh);
      c.fillStyle='#268eeb0d';c.fillRect(0,0,bw,bh);
      c.beginPath();
      const arm=Math.min(16,bw*.275,bh*.275);
      for(let k=0;k<4;k++){
        const x=(k&1)?bw:0,y=k>=2?bh:0;
        c.moveTo(x+(x?-arm:arm),y);c.lineTo(x,y);c.lineTo(x,y+(y?-arm:arm));
      }
      c.strokeStyle='#45dfff';c.lineWidth=2.5;c.stroke();
      c.shadowBlur=3*sx;c.strokeStyle='#e4ffff';c.lineWidth=1.65;c.stroke();
      c.font='500 '+fs+'px "Consolas",monospace';
      c.shadowColor='#020513';c.shadowBlur=4*sx;
      const caption=(val,y,col)=>{
        c.fillStyle=col;
        for(let j=0;j<val.length;j++)c.fillText(val[j],j*7.28,y);
      };
      caption(title,-8,'#dbfaff');
      if(sub){
        c.fillStyle='#79e8ff';c.fillRect(.1,bh+3.8,bw,.8);
        caption(sub,bh+16,'#9ed2e2');
      }
      map.needsUpdate=true;
    }
    return [rw*s,rh*s,pad*s,top*s];
  }
  return function render(cam,items,t){
    renderer.getDrawingBufferSize(screen);
    const W=screen.x,H=screen.y,scale=Math.min(1.55,Math.max(.92,W/1320,renderer.getPixelRatio()*.88));
    let index=0;
    const used=[];
    for(const item of items){
      const {center:p,size,title='',sub='',alpha=1}=item;
      if(alpha<.015)continue;
      let l=Infinity,r=-Infinity,u=Infinity,d=-Infinity;
      for(let k=0;k<8;k++){
        corner.set(((k&1)-.5)*size[0],(((k>>1)&1)-.5)*size[1],(((k>>2)&1)-.5)*size[2]);
        if(item.yaw)corner.applyAxisAngle(T.Object3D.DEFAULT_UP,item.yaw);
        corner.add(p).project(cam);
        if(corner.z<-1||corner.z>1){l=-W;break}
        const x=(.5+.5*corner.x)*W,y=(.5-.5*corner.y)*H;
        l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);d=Math.max(d,y);
      }
      const b=(item.pad??3)*scale;
      l-=b;u-=b;r+=b;d+=b;
      const w=r-l,h=d-u;
      const extent=l+Math.max(w,scale*7.3*Math.max(title.length,sub.length));
      if(l<5||extent>W-5||u<22*scale||d>H-20*scale||w>W*.51||h>H*.72)continue;
      if(used.some(([a,b,c,e])=>l<c+6&&extent>a-6&&d>b-38*scale&&u<e+38*scale))continue;
      used.push([l,u,extent,d]);
      const entry=slots[index]??=slot();
      const [rw,rh,px,py]=paint(entry,w,h,scale,title,sub);
      const m=entry.mesh;
      m.visible=true;m.position.set((l-px+rw/2)/W,1-(u-py+rh/2)/H,0);
      m.scale.set(rw/W,rh/H,1);
      m.material.opacity=Math.min(1,alpha*(.975+.025*Math.cos(6*t+index)));
      index++;
    }
    for(let j=index;j<slots.length;j++)slots[j].mesh.visible=false;
    if(!index)return;
    const saved=renderer.autoClear;
    renderer.autoClear=false;renderer.render(scene,eye);renderer.autoClear=saved;
  };
}
