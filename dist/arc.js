// Separate exposures for the static dust lanes and the star field. The small
// clusters have both diffuse light and discrete blue and warm-white stars.
export const atlas=`
vec3 cluster(vec2 p,float seed){
  float l=length(p);
  if(l>2.1)return vec3(0.);
  vec2 q=turn(.64*seed)*p;
  float veil=gas(q*vec2(1.3,3.7)+seed);
  float clouds=gas(q*vec2(3.2,7.)+2.9*veil+seed);
  float fog=pow(veil*clouds*2.35,2.)*glow(length(q*vec2(1.,1.23)));
  vec3 c=mix(vec3(.22,.19,.57),vec3(.225,.59,.94),clouds)*fog;
  c+=vec3(.26,.46,.79)*glow(l*1.77)*(.3+.8*clouds);
  for(int j=0;j<12;j++){
    vec2 r=hash2(vec2(float(j),seed));
    vec2 loc=(r-.5)*1.73;
    float d=length(q-loc);
    float h=.026+.022*r.x;
    vec3 hue=mix(vec3(.54,.75,1.),vec3(1.,.83,.72),pow(r.y,3.));
    c+=hue*(1.4*glow(d/h)+.33*glow(d/(h*2.7))+.097*glow(d/(h*7.3)));
  }
  return c;
}
void main(){
  vec2 p=(v-.5)*vec2(screen,1.)*1.46;
  float narrow=1.-step(1.10001,screen);
  vec2 a=turn(-.45)*(p-vec2(-.33*screen,-.22));
  vec2 dust=vec2(gas(a*2.6),gas(a*4.52+8.3));
  vec2 puff=a+.29*(dust-.5);
  float wisps=gas(puff*vec2(3.,22.)+dust*.68);
  float band=glow((a.y-.068+.21*(dust.y-.46))*3.68);
  float band2=glow((a.y-.59+.17*(wisps-.52))*4.48);
  float knots=gas(puff*7.4+wisps*1.8);
  float cloud=pow(.39*dust.x+.19*dust.y+.33*wisps+.28*knots,2.4);
  vec3 color=vec3(.007,.011,.028);
  color+=mix(vec3(.057,.273,.345),vec3(.105,.183,.483),dust.y)*cloud*(.18+.95*band);
  color+=mix(vec3(.219,.105,.27),vec3(.162,.19,.43),wisps)*cloud*(.14+.87*band2);
  color+=vec3(.13,.15,.36)*glow(length((p-vec2(.19*screen,-.31))*vec2(1.4,3.7)))*knots*.77;
  vec2 position=mix(vec2(-.262,.281),vec2(-.135,.304),narrow);
  vec2 q=p-vec2(position.x*screen,position.y);
  q/=mix(.092,.046,narrow);
  color+=vec3(.16,.12,.316)*glow(length(q)*.73)*.36;
  color+=.47*spiral(turn(.48)*(p-vec2(-.064*screen,.385))/.022,1.84,1.);
  color+=.65*(1.-narrow)*spiral(turn(-.73)*(p-vec2(-.38*screen,-.228))/.035,2.73,.42);
  vec2 cloudP=mix(vec2(-.171*screen,-.314),vec2(-.249*screen,-.328),narrow);
  color+=cluster((p-cloudP)/mix(.089,.048,narrow),7.6)*.91;
  color+=cluster((p-vec2(.409*screen,.294))/.043,2.33)*.73;
  color+=cluster((p-vec2(-.396*screen,.193))/.043,4.11)*.62;
  color+=cluster((p-vec2(.035*screen,-.417))/.024,3.76)*.75*(1.-narrow);
  gl_FragColor=vec4(color,1.);
}`;

export const accretion=`
uniform sampler2D chart;
// The galaxy rotates in its own plane before projection. Star clusters and
// the large-scale dust remain in the cached exposure behind its arms.
vec3 pinwheel(vec2 p,float view,float tilt,float spin,float tint){
  if(dot(p,p)>2.6)return vec3(0.);
  vec2 q=turn(view)*p;
  q.y*=tilt;
  return spiral(turn(spin)*q,1.,tint);
}
vec3 meteor(vec2 p,float t){
  float cycle=(t-.9)/5.17;
  float trail=fract(cycle)*3.82;
  if(trail>1.)return vec3(0.);
  vec2 seed=hash2(vec2(floor(cycle),57.14));
  vec2 delta=vec2(screen*(.17+.16*seed.x),-.102-.113*seed.y);
  vec2 pos=vec2((-.52+.51*seed.x)*screen,.424-.13*seed.y);
  vec2 ray=normalize(delta);
  vec2 q=p-pos-delta*trail;
  float along=dot(q,ray);
  float across=dot(q,vec2(-ray.y,ray.x));
  float a=1./height;
  float light=glow(across/(.00064+.61*a))*exp(-abs(along)*28.)*(1.-smoothstep(0.,.003,along));
  float hot=glow(length(q)/(.0017+.62*a))+.16*glow(length(q)*146.);
  return vec3(.56,.83,1.)*(.76*light+1.32*hot)*smoothstep(.0,.21,trail)*(1.-smoothstep(.67,1.,trail));
}
vec3 field(vec2 p,float f){
  float bank=smoothstep(0.,18.,f);
  float t=clockTime;
  float narrow=1.-step(1.10001,screen);
  // A slow pan, roll and dolly affect the entire sky. The dust is far away.
  // Nearby stars see a larger shift and do not all reverse at the same time.
  float still=1.-.76*bank;
  float span=min(1.,screen*.95);
  vec2 drift=vec2(.087*sin(t*.347-.92),.037*sin(t*.441+.02))*span*still;
  float roll=.038*sin(.328*t+.21)*still;
  float zoomOut=1.+.031*sin(t*.376+.46)*still;
  vec2 uv=turn(.41*bank+roll)*(p+eye*.011-vec2(.045,.09)*bank)/(zoomOut+.31*bank);
  vec2 backdropUV=uv+drift*.86;
  vec3 c=texture2D(chart,.5+backdropUV/vec2(screen,1.)/1.46).rgb;
  vec2 north=mix(vec2(-.262*screen,.281),vec2(-.135*screen,.304),narrow);
  vec2 mainGalaxy=(uv+drift*.94-north)/mix(.092,.046,narrow);
  c+=pinwheel(mainGalaxy,-.41,1.34,.18*t,.1)*.83;
  vec2 south=vec2(.386*screen,mix(-.143,-.314,narrow));
  c+=pinwheel((uv+drift*.78-south)/.049,.22,1.41,-.21*t,.52)*.69;
  c+=meteor(uv,t)*(1.-bank);
  vec2 wind=vec2(.0081,-.0034)*t;
  float density=.74+.49*smoothstep(.034,.173,c.b);
  c+=starlight(uv+wind*.19+drift*.5,192.,.55)*density;
  c+=starlight(uv*1.03-eye*.011+wind*.45+drift*.72,94.,.74);
  c+=starlight(uv*1.11+eye*.013+wind+drift*1.02,53.,1.05);
  c+=starlight(uv*1.2+eye*.028+wind*1.7+drift*1.43,22.,1.61);
  return c*.91;
}
// Heat and orbital shear change with the distance to the central mass.
// Both the direct and the lensed images sample this same flow.
vec4 diskLight(float r,vec2 direction,float width,float rear){
  float spin=.384*clockTime+.19*scroll;
  vec2 az=turn(spin+.53*r)*direction;
  float whirl=n(az*3.51+r*vec2(2.64,4.31));
  float curl=n(vec2(az.y*3.73+r*9.2,az.x*2.99+r*4.21)+whirl);
  float x=r+.027*whirl+.014*curl;
  float wave=n(vec2(16.73*x,1.8*az.x+az.y));
  float band=n(vec2(52.17*x,az.y*2.65+az.x+wave*.4));
  float hair=n(vec2(167.25*x,az.y*4.7+az.x*5.7+band));
  float fiber=sin(91.*x+3.1*whirl)+.49*sin(216.*x+band*1.6);
  float fade=1.-smoothstep(.01,.049,width);
  float textured=.48*wave+.27*band+.23*hair+.14*fiber;
  float energy=.96+(.31+.79*fade)*(textured-.48);
  float bias=.57-.43*direction.x;
  float heat=exp(-max(0.,r-1.)*(1.93-.44*rear));
  float inner=glow((r-1.052)*17.);
  float hot=clamp(heat*(.73+.41*bias)+.115*wave+.016*rear,0.,1.);
  vec3 color=mix(vec3(.062,.174,.428),vec3(.17,.51,.94),sat(hot*1.43));
  color=mix(color,vec3(.912,1.016,1.09),pow(hot,2.6)*.92);
  color*=mix(energy,1.,.45*hot)*(.63+.43*bias+.097*hot);
  color+=vec3(.26,.35,.45)*inner*(.38+.62*bias);
  color+=vec3(.08,.19,.31)*glow((r-1.234)*46.)*(.52+.52*wave);
  color+=vec3(.04,.15,.32)*glow((r-1.59)*25.)*(.23+.67*wave);
  // Faster gas on the inner track catches the light as it crosses the disk.
  vec2 fast=turn(.97*clockTime+.6*scroll+1.4*r)*direction;
  float glint=glow((r-1.34)*10.)*pow(max(.0,fast.x),14.);
  float streak=glow((r-1.84)*13.)*pow(max(.0,-az.y),12.);
  float gasFlow=.79+.44*wave+.26*hair;
  color+=vec3(.43,.73,1.)*(.63*glint+.48*streak)*gasFlow;
  float alpha=smoothstep(1.-width,1.014+width,r)*(1.-smoothstep(1.83,3.10,r));
  return vec4(color,alpha);
}
vec3 singularity(vec2 p){
  float f=scroll/.09;
  float bank=smoothstep(0.,17.,f);
  float lift=smoothstep(6.8,18.3,f);
  float idle=1.-smoothstep(1.,11.,f);
  float pitch=.144-.068*smoothstep(0.,6.8,f)+.924*lift+.029*idle*sin(.41*clockTime-.76);
  float angle=.389+.055*idle*sin(.39*clockTime-.67)+.365*sin(3.141593*bank)-1.11*bank;
  vec2 q=turn(-angle)*(p-origin)/radius;
  float r=max(.00001,length(q));
  float aa=1./max(height*radius,1.);
  vec2 dir=q/r;
  float shadow=.843+.086*lift;
  float h=r-shadow;
  vec3 dark=vec3(.002,.006,.016);
  // Deflect starlight toward the outer Einstein ring.
  vec2 bend=origin+(p-origin)*(1.-7.7*(1.-smoothstep(3.,5.3,r))/(r*r+.57));
  vec3 c=field(bend,f);
  vec2 focus=mix(vec2(-.245*screen,0.),vec2(0.,-.21),1.-step(1.10001,screen));
  c*=1.-.63*(1.-smoothstep(0.,8.,f))*glow(length((p-focus)*vec2(1.95,5.7)));
  c*=1.-.72*phone*glow(length((v-vec2(.088,.952))*vec2(7.,27.)));
  float caption=glow(length((v-vec2(.884,.096))*vec2(9.,21.)));
  c*=1.-.67*caption*(1.-phone)*(1.-smoothstep(0.,5.,f));
  if(r>4.8)return c;
  vec2 mist=turn(.087*clockTime)*dir;
  float wisp=.63*n(mist*6.4+r*4.)+.37*n(mist*9.+r*29.);
  float cloud=glow((r-2.92)*2.51);
  c*=1.-.43*glow((r-2.42)*4.);
  c+=vec3(.055,.173,.378)*cloud*wisp*(.29+.67*abs(dir.y));
  c+=vec3(.032,.09,.21)*glow((r-2.88)*7.2)*wisp;
  c=mix(dark,c,smoothstep(shadow+.05,1.56,r));
  float flare=.45+.55*sq(dir.y);
  float line=glow(h/(.0027+.71*aa))+.27*glow(h/(.009+1.53*aa));
  c+=vec3(.673,.89,1.)*line*flare;
  c+=vec3(.056,.21,.57)*(.12*glow(h*16.)+.09*glow(h*5.));
  // Inclined disk. For the far side, solve the quadratic in the impact
  // parameter to lift the image over the shadow. Close to face-on, the
  // two solutions become identical and form an unbroken overhead orbit.
  float u=sq(pitch)/(sq(pitch)+(1.-sq(pitch))*sq(dir.y));
  float b=r*(1.-.143*(1.-pitch)*u);
  float curved=1.+(b-1.)*(1.+.58*(1.-u)*(1.-pitch));
  float C=1.-u;
  float distant=2.*sq(curved)/max(.000001,C+sqrt(sq(C)+4.*u*sq(curved)));
  float nearSide=b/sqrt(u);
  float rear=smoothstep(-.26*pitch,.26*pitch,dir.y);
  float rho=mix(nearSide,distant,rear);
  float anti=clamp(aa*mix(.67/sqrt(u),1.,rear),.001,.087);
  // The reflected lower arc is cooler and almost disappears as we climb.
  float lower=1.+(r-.964+.11*pitch)*3.24;
  float arc=(1.-rear)*(1.-smoothstep(.34,.98,u))*(1.-smoothstep(.16,.78,pitch));
  if(arc>.001&&lower>.88&&lower<3.28){
    vec4 image=diskLight(lower,dir,aa*2.7,1.);
    c=mix(c,image.rgb*vec3(.55,.67,.78),arc*image.a);
  }
  float fall=glow((rho-1.)*2.4);
  c+=vec3(.10,.276,.61)*fall*(.25+.21*wisp);
  c+=vec3(.077,.183,.42)*glow((rho-1.33)*1.2)*(.26+.23*wisp);
  if(rho>.86&&rho<3.3){
    vec2 orbit=normalize(dir*vec2(1.,mix(1./pitch,1.,rear))+vec2(.00001));
    vec4 light=diskLight(rho,orbit,anti,rear);
    c=mix(c,light.rgb,light.a);
  }
  float rift=glow((q.y+pitch*sqrt(max(0.,1.-sq(q.x*.885))))/(.058+aa));
  c+=vec3(.185,.471,.814)*rift*.31*(1.-lift)*(1.-smoothstep(.84,1.43,abs(q.x)));
  c+=vec3(.113,.33,.617)*glow(length(q+vec2(1.18,.09))*2.3)*(1.-lift)*.79;
  c=mix(c,dark,smoothstep(20.,23.8,f));
  return c;
}
`;
