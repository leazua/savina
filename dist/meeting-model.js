import * as T from './vendor/three.module.min.js';

// Assemble the fixed parts of a prop, wall or limb into one coloured mesh.
// The same material lights the participants and furniture in room coordinates.
export const WOOD=1, GLASS=2, LIT=3, FLOOR=4, METAL=5, SKIN=6, WALL=7;
export function batch(parent,material){
  const xyz=[],colors=[],surface=[],indices=[];
  const point=new T.Vector3(),matrix=new T.Matrix4(),rotation=new T.Euler();
  function shape(g,x,y,z,color,kind=0,rx=0,ry=0,rz=0){
    const start=xyz.length/3, v=g.attributes.position;
    matrix.makeRotationFromEuler(rotation.set(rx,ry,rz,'YXZ')).setPosition(x,y,z);
    for(let i=0;i<v.count;i++){
      point.fromBufferAttribute(v,i).applyMatrix4(matrix);
      xyz.push(point.x,point.y,point.z);
      colors.push(color>>16,(color>>8)&255,color&255);
      surface.push(kind);
    }
    const list=g.index?.array;
    for(let i=0;i<(list?.length??v.count);i++)indices.push(start+(list?list[i]:i));
    g.dispose();
  }
  const box=(x,y,z,w,h,d,...args)=>shape(new T.BoxGeometry(w,h,d),x,y,z,...args);
  const tube=(x,y,z,rt,rb,h,color,kind=0,rx=0,ry=0,rz=0,n=20)=>
    shape(new T.CylinderGeometry(rt,rb,h,n),x,y,z,color,kind,rx,ry,rz);
  function oval(x,y,z,w,h,d,color,kind=0,rx=0,ry=0,rz=0,n=14){
    const geo=new T.SphereGeometry(1,n,Math.ceil(n*.67));
    shape(geo.scale(w,h,d),x,y,z,color,kind,rx,ry,rz);
  }
  // Each profile row specifies height, radii and a horizontal offset.
  function loft(rows,color,kind=0,n=20,sculpt){
    const pos=[],faces=[];
    rows.forEach(([y,w,d,z=0,x=0],i)=>{
      for(let k=0;k<n;k++){
        const angle=k*2*Math.PI/n,c=Math.cos(angle),s=Math.sin(angle);
        const p=[x+s*w,y,z+c*d];
        if(sculpt)sculpt(p,s,c,i);
        pos.push(...p);
        if(!i)continue;
        const a=(i-1)*n+k,b=(i-1)*n+(k+1)%n;
        faces.push(a,b,a+n,b,b+n,a+n);
      }
    });
    const end=pos.length/3-n;
    for(let k=1;k<n-1;k++)faces.push(0,k+1,k,end,end+k,end+k+1);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(faces);
    shape(g,0,0,0,color,kind);
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('pigment',new T.Uint8BufferAttribute(colors,3,true));
    geo.setAttribute('finish',new T.Uint8BufferAttribute(surface,1));
    geo.setIndex(indices);
    const obj=new T.Mesh(geo,material);
    parent.add(obj);return obj;
  }
  return {shape,box,tube,oval,loft,finish};
}

export function roomLight(origin){
  return new T.ShaderMaterial({
    uniforms:{origin:{value:origin}},side:T.DoubleSide,
    vertexShader:`
      attribute vec3 pigment;
      attribute float finish;
      varying vec3 rgb,P;
      varying float m;
      void main(){
        P=(modelMatrix*vec4(position,1.)).xyz;
        m=finish;rgb=pigment;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      varying vec3 rgb,P;
      varying float m;
      uniform vec3 origin;
      float hash(vec2 a){
        vec3 v=fract(a.xyx*vec3(.1031,.103,.0973));
        v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float spot(vec2 d){return exp(-dot(d,d));}
      void main(){
        vec3 p=P-origin;
        vec3 N=normalize(cross(dFdx(P),dFdy(P))),V=normalize(cameraPosition-P);
        vec3 L=normalize(vec3(-.38,2.44,.4)-p);
        vec3 sky=normalize(vec3(-.83,.39,-.41));
        float rim=pow(1.-clamp(dot(V,N),0.,1.),3.);
        float key=max(0.,dot(N,L));
        float fill=max(0.,dot(N,sky));
        float lit=spot(p.xz*vec2(.61,.54));
        float back=spot(vec2(p.y-1.53,(p.z+2.7)*.92));
        float up=clamp(N.y*.5+.5,.0,1.);
        vec3 warm=vec3(1.,.78,.55),cool=vec3(.33,.67,1.);
        vec3 light=vec3(.136,.172,.26)*(.63+.54*up)+warm*(.08+.79*lit)*key;
        light+=cool*(.095+.54*fill*fill)+vec3(.94,.53,.24)*back*.47;
        light+=warm*.36*spot(vec2((p.x-1.79)*2.3,(p.y-1.63)*1.46))*max(0.,N.z);
        float spec=pow(max(0.,dot(normalize(V+L),N)),25.);
        vec3 c=rgb*light+cool*rim*(.041+.105*fill)+warm*.057*spec*lit;
        c+=warm*pow(max(.0,dot(N,normalize(vec3(.7,.48,-.8)))),4.)*(.071+.144*rim)*lit;
        if(m>5.5&&m<6.5){
          c+=rgb*vec3(.3,.21,.14)*(.82-.45*up);
          c+=vec3(.1,.061,.041)*max(.0,N.z);
        }else if(m>.5&&m<1.5){
          float line=abs(N.y)>.6?p.x:p.y*.11+p.x*.66+p.z*.32;
          float grain=sin(192.*line+1.3*sin(7.*p.z+14.*line))*sin(86.*line);
          c*=.94+.045*grain+.11*hash(floor(p.xz*392.));
          c+=vec3(.05,.064,.086)*pow(max(0.,dot(reflect(-V,N),L)),7.);
        }else if(m>1.5&&m<2.5){
          // Recessed city lights beyond the tinted exterior glazing.
          vec2 q=(p.xy-1.64*V.xy+vec2(p.z,0.))*vec2(9.,14.);
          float id=floor(q.x/6.);
          float h=hash(vec2(id,7.));
          float skyline=1.-smoothstep(1.25+h*1.4,1.32+h*1.4,q.y/14.);
          float lamp=pow(hash(floor(q)),7.)*skyline;
          float dots=spot((fract(q)-.5)*vec2(4.,5.));
          c=vec3(.032,.069,.135)+.121*cool*spot(vec2(.18*p.x,p.y-1.15));
          c*=1.-(.14+.41*h)*skyline;
          c+=mix(cool,warm,step(.62,h))*lamp*dots*.94;
          c+=vec3(.033,.043,.06)*smoothstep(.5,1.,fract(p.x+.4*V.x));
          c+=.49*warm*exp(-90.*abs(p.y+.54*V.y-2.04))*step(.3,fract(.5*p.x));
        }else if(m>2.5&&m<3.5){
          c=rgb;
        }else if(m>3.5&&m<4.5){
          c*=.8+.37*hash(floor(p.xz*470.));
          c*=1.-.32*step(.992,max(fract(p.x*1.4),fract(p.z*1.4)));
          c*=1.-.79*spot(p.xz*vec2(.89,.85));
          c+=.055*cool*spot(vec2(.34*p.x,.76*(p.z-2.2)));
        }else if(m>4.5&&m<5.5){
          c+=.25*cool*rim+.34*warm*spec;
        }else if(m>6.5){
          c+=rgb*warm*exp(-abs(2.86-p.y)*2.31)*1.18;
          c*=.45+.55*smoothstep(.0,.44,p.y);
        }
        if(m<2.5||m>3.5)c*=.69+.31*smoothstep(.0,.65,p.y);
        c+=.011*(hash(gl_FragCoord.xy)-.5);
        gl_FragColor=vec4(c,1.);
      }`
  });
}
