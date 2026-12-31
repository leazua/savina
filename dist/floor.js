import * as T from './vendor/three.module.min.js';

const {sin,cos,abs,exp}=Math;

// The point grid is fixed in the room, including the streaks of missed returns.
// Motion of the scanning plane changes reflected intensity, never point positions.
export function room(scene,uniforms){
  let seed=98415;
  const r=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const v=[],props=[];
  const hit=(x,y,z,l,k=0,s=1)=>{
    v.push(x,y,z);
    props.push(l*(.51+.98*r()**2),k,s);
  };
  // Subtle return shadows and seams on the carpet tiles.
  for(let i=-232;i<232;i++){
    for(let j=-146;j<145;j++){
      const x=i*.036+.014*r(),z=j*.036+.014*r();
      const tile=Math.cos(x*10.48)*Math.cos(z*10.48);
      const y=.006*sin(z*4.1+x)+.003*cos(4*x)*cos(5*z)+r()*.004;
      const fall=exp(-.72*((x/6)**2+((z+.4)/4.25)**2));
      if(r()>fall||r()<.11)continue;
      const cloud=sin(.95*x+z*1.1)+.75*cos(3*z-.6*x)+.36*sin(x*4.2-z*2.6)+.17*sin(7*x+z*8);
      const mask=(.62+.26*cloud)*(tile>.96?1.25:1);
      const strength=.13+Math.pow(.5+.48*cos(4.2*z+x*.75+sin(x*.84+z*.34)),1.3)*.23;
      hit(x,y,z,Math.max(.015,mask*strength)*fall,0,1.02+r()*.52);
    }
  }
  // Slatted shades and vertical piers around the window wall.
  for(let ix=-4;ix<=4;ix++){
    const x=ix*1.84;
    for(let j=0;j<76;j++){
      const y=.12+j*.039;
      const l=.09+.285*r()**4;
      for(let k=0;k<56;k++){
        const u=(k+.5)/56,m=x+.025+1.78*u;
        if(r()<.28+.15*sin(m*1.8-y)+.15*y)continue;
        hit(m,y+.008*r(),-4.25+.01*r(),l*(.58+.39*sin(m*4.7-y*.8)),1);
      }
    }
    for(let j=0;j<108;j++) {
      for(let k=0;k<5;k++)hit(x+k*.022,j*.03,-4.19,.27*(.45+.55*cos(j*.04+ix)),1);
    }
  }
  // Open bookcases with different-height books and gaps, near the perimeter.
  function shelves(x,z,n){
    for(let j=0;j<=n;j++){
      const y=.055+j*.373;
      for(let k=0;k<118;k++)for(let a=0;a<15;a++)
        hit(x+k*.018,y,z+a*.021,(a===14?.56:.14)*(.6+.37*sin(k*.11+j)),1);
      if(j===n)break;
      for(let i=0;i<2.04;){
        const h=.155+.19*r(),w=.039+.04*r(),l=.12+.39*r()**3;
        const dx=i,depth=.212+.078*r();
        if(r()<.82)for(let u=0;u<w;u+=.019)for(let k=.015;k<h;k+=.023)
          hit(x+dx+u,y+k,z+depth,l*(abs(k-.058)<.01?1.55:1),1);
        i+=w+.019;
      }
    }
  }
  shelves(-4.4,-3.85,4);shelves(.02,-3.6,2);
  // Thin acoustic dividers at the two edges of the room.
  for(const s of [-1,1]){
    for(let j=0;j<118;j++){
      const z=-3.9+.06*j;
      for(let y=0;y<1.38;y+=.035){
        if(j%26===0||r()>.36)hit(5.14*s,y,z,j%26===0?.38:.12,1);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geometry.setAttribute('info',new T.Float32BufferAttribute(props,3));
  const pts=new T.Points(geometry,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 info;
      uniform float t,px,scan,mode,isPhone,arrival,detail;
      varying vec3 tint;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        vec3 p=position;
        float r=length(p.xz*vec2(.148,.24)+vec2(0.,.087));
        float thick=1.-smoothstep(.56,1.41,r);
        float bands=.62+.21*sin(2.7*p.x+sin(p.z*3.1)-p.z*1.4)+.17*cos(4.1*p.z-p.x);
        float group=exp(-.46*abs(.72*p.x+p.z+.47))*1.15;
        float axis=p.x+p.z*.46+.12*sin(p.z*2.)-.22*p.y;
        float diff=scan-axis;
        float spot=exp(-abs(diff)*.51);
        float band=exp(-abs(diff)*6.);
        float after=smoothstep(-.95,.12,diff)*(1.-smoothstep(.0,4.2,diff));
        float grain=fract(dot(p,vec3(3.474,6.118,18.785)));
        float lum=info.x*thick*(.63+bands*.92+group*.57)*(info.y<.1?3.1:.85);
        vec3 base=mix(vec3(.24,.22,.53),vec3(.82,.84,1.),clamp(bands*.81+grain*.42-.10,0.,1.));
        float cyan=clamp(spot*1.39+after+.47+.27*sin(t*.34+p.x*.47)-mode*.93,0.,1.);
        vec3 c=mix(base,vec3(.035,.61,1.),cyan);
        c=mix(c,vec3(.46,1.,.95),.57*after);
        tint=c*lum*(.97+spot*1.38+band*2.74);
        if(isPhone>.5 && info.y>.5 && p.z< -2.95 && p.x<.55)tint*=.22;
        tint*=1.-arrival*(info.y>.5?.987:.986);
        if(p.z>2.96)tint*=1.-arrival;
        tint=mix(tint,tint.bgr*vec3(1.,.71,.51),arrival*.24);
        tint*=1.-detail*.932;
        float size=px*(1.62+grain*.86)*info.z*clamp(8.8/-view.z,.53,1.49);
        gl_PointSize=clamp(size,1.,4.);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        float a=1.-smoothstep(.18,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(tint,a);
      }`
  }));
  scene.add(pts);
}
