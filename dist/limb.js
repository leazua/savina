// Scattered light inside the shadow, then a grazing pass above an icy moon.
export const innerStars=`
vec3 interlude(vec2 p,float f){
  vec2 skyUV=turn(.033*(f-21.)+.48)*(p+eye*.021)/(.82+.046*(f-17.));
  vec2 fogUV=skyUV*vec2(.6,1.);
  float lane=glow((skyUV.y+.035-.085*sin(skyUV.x*4.6))*3.38);
  float mist=gas(fogUV*3.31+.21*f);
  float smoke=gas(fogUV*5.5+mist*1.25-.07*f);
  float density=.35+.65*lane;
  vec3 haze=mix(vec3(.06,.156,.39),vec3(.105,.067,.325),smoke);
  vec3 c=haze*pow(.73*mist+.51*smoke,2.67)*density*.53;
  c+=starlight(skyUV+11.5,122.,.76)*density*.71;
  c+=starlight(skyUV-eye*.016+7.,41.,.93)*.53;
  return c;
}
`;
export const horizon=`
uniform vec2 sun;
void main(){
  float f=scroll/.09;
  vec2 p=(v-.5)*vec2(screen,1.);
  vec3 night=vec3(.002,.006,.016);
  vec3 c=night;
  float pass=smoothstep(27.,37.6,f);
  float show=smoothstep(26.4,32.6,f);
  float dawn=smoothstep(28.4,33.5,f);
  float veil=1.-dawn;
  if(veil>0.)c+=interlude(p,f)*veil;
  if(show>0.){
    // Use the sphere normal for terrain lookups. The frost foreshortens at
    // the limb and recedes with the camera while its arc glides down-frame.
    float R=mix(1.61,1.09,pass);
    vec2 face=normalize(vec2(.349+.19*pass,.94));
    vec2 d=p+face*(R-.193*(34.15-f))-.012*eye;
    vec2 sphere=d/R;
    float edge=length(d)-R;
    float softness=1.31/height;
    float disk=1.-smoothstep(-softness,softness,edge);
    vec3 normal=vec3(sphere,sqrt(max(0.,1.-dot(sphere,sphere))));
    vec3 lamp=normalize(vec3(.49,.58,-.77));
    float grazing=max(0.,dot(normalize(d),normalize(lamp.xy)));
    float horizonLight=pow(grazing,5.);
    vec3 surface=night;
    if(edge<softness){
      vec2 coords=vec2(atan(normal.x,normal.y+.00001),acos(normal.z));
      coords+=vec2(.21,-.26)*pass;
      float hill=gas(coords*7.4);
      float chasm=gas(coords*29.+2.8*hill);
      float ice=gas(coords*83.+chasm*1.24);
      float vein=pow(sat(1.-abs(2.*ice-1.)),5.);
      float ridge=smoothstep(.41,.59,chasm*.78+ice*.31);
      float visible=max(0.,dot(normal,lamp)+.21*(chasm-.5)+.17*(ice-.57));
      float albedo=.14+.37*ridge+.46*hill+.33*ice+.24*vein;
      vec3 frost=mix(vec3(.033,.125,.316),vec3(.46,.774,1.),ridge*.32+.71*hill);
      surface+=frost*(.017+pow(visible,1.23)*albedo*1.48);
      surface+=vec3(.16,.48,1.)*pow(1.-normal.z,4.)*horizonLight;
    }
    // A thin atmosphere, illuminated by the same light that appears over it.
    float air=.7*glow(edge*29.)+.3*glow(edge*7.);
    float hot=glow(length(p-sun)*4.6);
    vec3 glowColor=mix(vec3(.125,.475,1.),vec3(1.,.778,.59),hot*.84);
    vec3 arc=glowColor*(.7*air+.93*glow(edge*126.)+.62*glow(edge*341.))*(.21+.79*horizonLight);
    arc+=vec3(.9,.9,1.)*glow(edge*184.)*(.21+.65*horizonLight);
    arc+=vec3(1.,.73,.5)*hot*glow(edge*9.8)*.72;
    float mask=show*disk;
    c=mix(c,surface,mask);
    // Only the sky past the silhouette can reveal the asteroid belt.
    float shell=max(disk,show*air);
    veil=max(veil,shell);
    c+=arc*show;
    if(edge>0.)c/=max(veil,.001);
  }
  c+=vec3(.019*(hash(gl_FragCoord.xy)-.5));
  gl_FragColor=vec4(c,veil*(1.-smoothstep(37.2,39.6,f)));
}
`;
