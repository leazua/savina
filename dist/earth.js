import * as T from './vendor/three.module.min.js';

// Red = Natural Earth land polygons (public domain), green = 2016
// NASA Earth Observatory Black Marble night lights by Joshua Stevens,
// using Suomi NPP VIIRS data from Miguel Roman, NASA GSFC.
// https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/
// The wind layer uses NASA's Blue Marble MODIS cloud coverage.
// https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/
const vertexShader = `
varying vec3 localN, viewN, toEye;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  localN = normal;
  viewN = normalMatrix * normal;
  toEye = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const groundShader = `
uniform sampler2D atlas, region, cover;
uniform float clock;
varying vec3 localN, viewN, toEye;
const vec3 sun = vec3(.6789, .4322, -.5937);
const vec3 lightAxis = vec3(.8437, .5368, 0.);
float sat(float f){return clamp(f,0.,1.);}
float noise1(vec2 v){
  vec3 p=fract(vec3(v.xyx)*vec3(.1031,.11369,.13787));
  p+=dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
}
// Recover geodetic longitude and latitude from the object-space normal.
// The local front of the sphere (0,0,1) is Ho Chi Minh City, north up.
vec2 coordinates(vec3 n){
  const float lat=radians(10.7769);
  const float s=sin(lat),c=cos(lat);
  return vec2(106.7009,0.)+degrees(vec2(atan(n.x,c*n.z-s*n.y),asin(clamp(c*n.y+s*n.z,-1.,1.))));
}
void main(){
  vec3 n=normalize(viewN), eye=normalize(toEye);
  vec2 ll=coordinates(normalize(localN));
  vec2 uv=ll/vec2(360.,180.)+.5;
  vec2 tile=(ll-vec2(106.7,10.775))/12.8+.5;
  float subregion=1.-smoothstep(.32,.492,max(abs(tile.x-.5),abs(tile.y-.5)));
  float mu=sat(dot(n,eye));
  float light=dot(n,sun);
  float east=sat(dot(n,lightAxis));
  float limb=1.-mu;
  float day=smoothstep(-.095,.305,light);
  float dawn=smoothstep(-.32,.29,light);
  vec2 data=texture2D(atlas,uv,-.52).rg;
  vec2 local=texture2D(region,tile,-.28).rg;
  vec2 f=mix(data,local,subregion);
  vec2 area=mix(texture2D(atlas,uv,2.43).rg,texture2D(region,tile,2.65).rg,subregion);
  float edge=abs(area.r-f.r);
  float land=smoothstep(.04,.93,f.r);

  // Two layers of moving cloud optical depth and a small eastward
  // shadow offset. They share geography but drift at different speeds.
  float drift=clock*.00026;
  vec2 wind=vec2(drift*(.74+.22*cos(ll.y*.123)),.00046*sin(clock*.094+ll.x*.073));
  vec2 weather=uv-wind;
  float cumulus=texture2D(cover,weather,-.52).r;
  float cirrus=texture2D(cover,weather*vec2(2.,1.6)-.68*wind,-.43).r;
  float cloud=max(0.,cumulus-.095)*(.6+.5*cirrus);
  float scatter=max(0.,cloud-.78*texture2D(cover,weather+vec2(.00062,.00094),-.5).r);
  float stars=noise1(floor(gl_FragCoord.xy));
  float litCloud=(.42+.58*day)*(cloud+scatter*.82);
  vec3 sea=mix(vec3(.006,.018,.047),vec3(.019,.109,.234),dawn);
  vec3 soil=mix(vec3(.052,.084,.121),vec3(.185,.238,.29),dawn);
  vec3 planet=mix(sea,soil,land);
  planet+=edge*vec3(.043,.119,.16)*(.59+.4*dawn);
  planet+=vec3(.105,.156,.249)*litCloud + day*vec3(.73,.768,.825)*cloud;
  planet+=day*vec3(.51,.54,.62)*scatter;
  planet*=.84+.16*mu;

  // Use the full VIIRS footprint plus its lower mip for diffuse glow.
  // Subpixel variation resolves only when the camera approaches the city.
  float dist=length(fwidth(ll));
  float close=1.-smoothstep(.001,.06,dist);
  float sparkle=noise1(floor(ll*236.));
  float roads=noise1(floor(ll*780.));
  float granular=mix(1.,.28+1.27*pow(sparkle,2.)+.61*pow(roads,3.),close);
  float macro=1.-smoothstep(.001,.011,dist);
  vec2 cells=vec2(.813*ll.x+.582*ll.y,.813*ll.y-.582*ll.x)*223.;
  vec2 id=floor(cells),fxy=fract(cells);
  vec2 jitter=vec2(noise1(id),noise1(id.yx+1.35));
  vec2 offset=fxy-.245-.51*jitter;
  float radius=.007+.035*noise1(id-4.81)+min(.07,9703.*dist*dist);
  float detail=exp(-dot(offset,offset)/radius);
  float energy=max(0.,f.g-.03)*1.17;
  granular=mix(granular,.075+detail*(1.+noise1(id+12.7)*1.42)+.18*pow(roads,3.),macro);
  float power=pow(energy,1.15)*granular;
  float urban=pow(area.g,1.18);
  float transmission=(1.-.87*day)*(.37+.63*sqrt(mu))*(1.-.29*cloud);
  // A warm distant city gives way to the survey palette near street scale.
  vec3 daylight=mix(vec3(1.,.667,.34),vec3(1.,.919,.762),smoothstep(.4,1.07,power));
  vec3 emission=mix(daylight,mix(vec3(.436,.746,.974),vec3(.961,.97,.993),smoothstep(.4,1.07,power)),close);
  planet+=transmission*(emission*power*1.54+urban*vec3(.043,.175,.312)*(1.-.42*macro));
  planet+=transmission*vec3(.012,.096,.219)*pow(max(0.,area.g-f.g),.91);

  float glow=pow(limb,2.52),haze=pow(limb,6.2);
  float sunrise=pow(east,4.);
  planet+=vec3(.039,.154,.387)*glow*(.39+1.27*dawn);
  planet+=vec3(.078,.222,.436)*haze*(.53+.84*sunrise);
  planet+=vec3(.82,.947,1.)*pow(east,11.)*(.6*day+.73*haze);
  planet+=vec3(.61,.84,1.)*pow(limb,14.)*(.212+.84*east);
  planet+=vec3((stars-.5)*.012);
  gl_FragColor=vec4(planet,1.);
}`;

const atmosphereShader = `
varying vec3 localN, viewN, toEye;
void main(){
  vec3 n=normalize(viewN),eye=normalize(toEye);
  float ca=clamp(dot(n,eye),-1.,1.);
  // Closest approach of the camera ray to the globe's centre. Evaluating
  // the optical depth there also keeps the limb thin in perspective.
  float altitude=max(0.,1.124*sqrt(max(0.,1.-ca*ca))-1.);
  vec3 tangent=normalize(n-ca*eye);
  float angle=max(0.,dot(tangent,vec3(.8437,.5368,0.)));
  float dusk=pow(angle,3.);
  float thickness=exp(-altitude*121.);
  float tail=exp(-altitude*36.);
  float line=exp(-altitude*667.);
  vec3 radiance=vec3(.051,.176,.494)*thickness+vec3(.032,.061,.166)*tail;
  radiance+=vec3(.43,.74,1.)*line;
  radiance*=.35+1.23*dusk;
  radiance+=vec3(.70,.938,1.)*pow(angle,18.)*(.56*thickness+.175*tail);
  gl_FragColor=vec4(radiance,1.-smoothstep(.064,.119,altitude));
}`;

const layers={
  atlas:'/assets/earth-atlas.webp',
  region:'/assets/earth-vietnam.webp',
  cover:'/assets/earth-clouds.webp'
};

// Queue the maps as soon as the renderer module arrives. Its modulepreload
// load event can be delayed by synchronous WebGL context creation.
export function preloadEarth(){
  for(const href of Object.values(layers)){
    const tile=document.createElement('link');
    tile.rel='preload';tile.as='image';tile.fetchPriority='low';
    tile.crossOrigin='anonymous'; // Match Three's TextureLoader.
    tile.href=href;
    document.head.append(tile);
  }
}

export function buildEarth(){
  const object=new T.Group();
  object.name='Earth';
  const loader=new T.TextureLoader();
  const pending=[];
  function raster(path,wrap=true){
    let complete;
    pending.push(new Promise(resolve=>{complete=resolve;}));
    const tex=loader.load(path,()=>complete(true),undefined,()=>complete(false));
    if(wrap)tex.wrapS=T.RepeatWrapping;
    tex.colorSpace=T.NoColorSpace;
    tex.anisotropy=2;
    return {value:tex};
  }
  const uniforms={
    atlas:raster(layers.atlas),
    region:raster(layers.region,false),
    cover:raster(layers.cover),
    clock:{value:0}
  };
  uniforms.cover.value.wrapT=T.RepeatWrapping;
  const surface=new T.Mesh(new T.SphereGeometry(1,192,112),
    new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:groundShader,toneMapped:false}));
  const atmosphere=new T.Mesh(new T.SphereGeometry(1.124,128,72),
    new T.ShaderMaterial({vertexShader,fragmentShader:atmosphereShader,
      transparent:true,side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  object.add(surface,atmosphere);
  return {object,ready:Promise.all(pending).then(state=>state.every(Boolean)),
    update(t){uniforms.clock.value=t;}};
}

