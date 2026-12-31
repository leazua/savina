import * as T from './vendor/three.module.min.js';

// A reflection probe rendered from the actual river-facing side of level 57.
// The district is static at this distance. Keep its radiance map, then reflect
// the live camera direction at the glass instead of drawing the district twice.
export function captureDistrict(renderer,city,pane,u){
  const env=new T.WebGLRenderTarget(1792,1024,{
    minFilter:T.LinearMipMapLinearFilter,generateMipmaps:true,depthBuffer:true
  });
  const eye=new T.PerspectiveCamera(93,1.75,1.6,5400);
  eye.position.copy(pane.center);
  eye.lookAt(eye.position.x+.21,eye.position.y-.27,eye.position.z+1.);
  eye.updateMatrixWorld();
  const destination=renderer.getRenderTarget(),scissor=renderer.getScissorTest();
  const background=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
  u.px.value=1.15;u.beam.value=-1550;
  renderer.setRenderTarget(env);
  renderer.setScissorTest(false);
  renderer.setClearColor(0x02050a);
  renderer.render(city,eye);
  renderer.setRenderTarget(destination);
  renderer.setScissorTest(scissor);
  renderer.setClearColor(background,alpha);
  return {
    river:{value:env.texture},
    riverProjection:{value:eye.projectionMatrix.clone().multiply(eye.matrixWorldInverse)}
  };
}

export const reflection=`
  uniform sampler2D river;
  uniform mat4 riverProjection;
  float glazingHash(vec2 a){
    vec3 p=fract(a.xyx*vec3(.1031,.11369,.13787));
    p+=dot(p,p.yzx+19.19);
    return fract((p.x+p.y)*p.z);
  }
  vec3 reflectDistrict(vec3 p,vec3 view){
    // Panels have a small, independent bow around their rubber seals.
    vec2 index=vec2((p.x-4.5)/2.05,(p.y-244.5)/4.0625);
    vec2 pane=fract(index)-.5;
    float grain=glazingHash(floor(index));
    vec2 flex=pane*(.009+.011*grain)+pane*pane*pane*.054;
    flex+=.005*vec2(sin(4.*p.y),cos(p.y*2.5+p.x));
    // A double-wide picture window interrupts the middle mullion.
    if(abs(p.x-4.5)<2.05 && abs(p.y-246.5)<1.69)flex.x=(p.x-4.5)*.0051;
    vec3 ray=reflect(view,normalize(vec3(flex,1.)));
    vec4 h=riverProjection*vec4(ray,0.);
    vec2 uv=.5+.5*h.xy/max(.05,h.w);
    vec2 fade=smoothstep(vec2(.0),vec2(.12),.5-abs(uv-.5));
    vec3 city=texture2D(river,uv).rgb;
    vec3 haze=vec3(.037,.078,.115)*exp(-abs(ray.y+.096)*6.);
    return city*vec3(1.09,.94,.87)*fade.x*fade.y+haze;
  }
`;

export function paneMaterial(probe){
  return new T.ShaderMaterial({
    uniforms:{...probe,veil:{value:1}},
    transparent:true,depthWrite:true,
    vertexShader:`
      varying vec2 paneUv;
      varying vec3 positionW;
      void main(){
        paneUv=uv;
        positionW=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(positionW,1.);
      }`,
    fragmentShader:reflection+`
      uniform float veil;
      varying vec2 paneUv;
      varying vec3 positionW;
      void main(){
        vec3 eye=normalize(positionW-cameraPosition);
        vec3 reflected=reflectDistrict(positionW,eye);
        vec2 w=abs((paneUv-.5)*vec2(7.88,3.38));
        float margin=min(min(3.94-w.x,1.69-w.y),abs(w.x-2.05));
        float bevel=exp(-14.*max(0.,margin));
        float tint=smoothstep(1.99,2.11,w.x);
        float grad=.42+.58*smoothstep(.12,.86,paneUv.y);
        vec3 base=vec3(.019,.045,.085)*grad;
        float frost=.16+.18*tint+.32*bevel;
        float fresnel=pow(1.-abs(eye.z),2.);
        float transmission=min(.98,frost+.47*fresnel);
        float farGlass=smoothstep(.55,1.,veil);
        vec3 surface=base+reflected*mix(.54,.43,farGlass)+vec3(.035,.088,.136)*fresnel;
        surface+=.028*(glazingHash(floor(positionW.xy*310.))-.5);
        surface*=1.-.71*bevel;
        surface+=farGlass*vec3(.13,.153,.167);
        gl_FragColor=vec4(surface,mix(transmission,1.,farGlass)*smoothstep(.0,.31,veil));
      }`
  });
}

