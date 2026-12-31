import * as T from './vendor/three.module.min.js';

// Landmark 81, Ho Chi Minh City. The architectural grid and floor sections
// follow the Atkins design case study, with the intermediate terrace heights
// inferred from the apartment plans and built elevations. Local units: metres.
export function buildTower(){
  const root=new T.Group();
  root.name='Landmark 81';
  let seed=81461;
  const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const {min,max,round,ceil}=Math;
  const mix=T.MathUtils.lerp;
  const pitch=9;
  const heights=[[0,0],[6,33],[18,78],[32,130],[45,180],[47,192],[49,212],
    [65,277],[66,284],[68,303],[71,322],[75,349],[78,369],[81,389.2],[82,400.4]];
  function level(f){
    let k=1;
    while(k<heights.length-1&&heights[k][0]<f)k++;
    const [a,m]=heights[k-1],[b,n]=heights[k];
    return mix(m,n,(f-a)/(b-a));
  }
  // The six-by-six residential plan recedes into a two-bay cross at hotel
  // level. Shorter single bays leave the distinctive nine-metre terraces.
  const stops=[
    [ 6,18,67,66,15,11],
    [15,32,80,82,79,65],
    [48,74,82,81,78,64],
    [47,49,75,73,49,45],
    [32,43,68,67,40,28],
    [ 0, 0,47,45,22,11]
  ];
  const batch=()=>({p:[],c:[]});
  const walls=batch(),glass=batch(),edges=batch(),strips=batch(),dust=batch(),leds=batch();
  const palette=new Map();
  function color(n){
    if(!palette.has(n))palette.set(n,new T.Color(n));
    return palette.get(n);
  }
  function vert(b,p,c,g){
    b.p.push(p[0],p[1],p[2]);
    const tint=color(c);
    b.c.push(tint.r*g,tint.g*g,tint.b*g);
  }
  function panel(b,p,q,r,s,c,g=1){
    vert(b,p,c,g);vert(b,q,c,g);vert(b,r,c,g);
    vert(b,p,c,g);vert(b,r,c,g);vert(b,s,c,g);
  }
  function line(b,p,q,c,g=1){
    vert(b,p,c,g);vert(b,q,c,g);
  }
  function box(x,y,z,w,h,d,c,top=c){
    const corners=[];
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])
      corners.push([x+a*w*.5,y,z+b*d*.5]);
    const upper=corners.map(([a,,b])=>[a,y+h,b]);
    for(let i=0;i<4;i++){
      const n=(i+1)%4;
      panel(walls,corners[i],corners[n],upper[n],upper[i],c,i===2?1:.62);
    }
    panel(walls,...upper,top);
  }
  function terrace(x,y,z,high){
    // Stone coping, inset service level and perimeter uplighting.
    box(x,y-.56,z,8.96,.39,8.96,0x0a1524,0x233e51);
    box(x,y-.16,z,8.72,.16,8.72,0x476175,0x1a3045);
    const warm=random()>.36;
    if(high){
      box(x+.21,y+.01,z,4.83,.32,3.98,0x162431,0x274458);
      box(x+.21,y+.33,z,4.47,1.12,3.64,0x253747,0x4b6879);
      for(let k=-2;k<=2;k++)
        line(edges,[x-1.95,y+.92+k*.173,z+1.85],[x+2.37,y+.92+k*.173,z+1.85],0x89bfd5,.58);
      for(const u of [-.85,1.25]){
        box(x+u,y+1.46,z,1.81,.16,2.63,0x355065,0x0b1b27);
        for(let j=-3;j<=3;j++)
          line(edges,[x+u+j*.232,y+1.63,z-1.25],[x+u+j*.232,y+1.63,z+1.25],0x8bacbf,.53);
      }
    }else{
      // Short pergolas open to the edge of each stepped terrace.
      const sign=random()>.5?-1:1;
      const xx=x+sign*1.18,zz=z-1.06;
      box(xx,y+.01,zz,4.7,.12,3.38,0x17252f,0x43525b);
      for(const a of [-2.14,2.14])for(const b of [-1.4,1.4])
        box(xx+a,y+.13,zz+b,.093,1.42,.093,0x587185);
      for(let i=-3;i<=3;i++){
        box(xx+i*.72,y+1.53,zz,.18,.132,3.17,0x213b49,0x547385);
      }
      box(xx,y+.09,zz-1.41,4.2,.47,.51,0x162836,0x96846e);
      for(const j of [-1,1]){
        const xx0=x+j*2.8;
        box(xx0,y+.03,z+2.95,1.97,.39,.84,0x243746,0x182727);
        for(let i=0;i<31;i++)
          vert(dust,[xx0+(random()-.5)*1.8,y+.44+random()*.41,z+2.95+(random()-.5)*.61],0xacc5ad,.12+random()*.42);
      }
    }
    for(let j=-3;j<=3;j++){
      const yy=y+.041;
      line(edges,[x+j*.98,yy,z-3.94],[x+j*.98,yy,z+3.94],0x4b718a,.55);
      for(const s of [-1,1])
        vert(leds,[x+j*1.18,yy+.12,z+s*3.92],warm?0xffdea2:0xa6eaff,.5+random()*.64);
    }
    for(let i=0;i<56;i++)
      vert(dust,[x+(random()-.5)*8.6,y+.18,z+(random()-.5)*8.6],0xa5d5e6,.07+random()*.58);
  }
  // Front office opening. The view down the aisle stays clear of all
  // mullions, external light ribbons and scan points. Local +Z is out.
  const opening={x:4.5,y:246.5,z:17.93,width:7.88,height:3.38};
  const sill=opening.y-opening.height/2,lintel=opening.y+opening.height/2;
  root.userData.office={...opening,normal:[0,0,1],clearWidth:3.84};
  function makeOffice(){
    // Keep the room side of the glass plane entirely empty. The glazing
    // pass in skyline.js fills it and masks out the far side of the tower.
    const half=opening.width*.5;
    const local=(u,y,d)=>[opening.x+u,y,opening.z+d];
    function sweep(a,b,profile,vertical){
      const point=(t,[u,d])=>vertical?local(u,t,d):local(t,u,d);
      for(let j=0;j<profile.length-1;j++){
        const p=profile[j],q=profile[j+1];
        panel(walls,point(a,p),point(b,p),point(b,q),point(a,q),p[2]);
      }
    }
    for(const sign of [-1,1]){
      const y=sign===1?lintel:sill;
      // The transom continues the spandrel joint on neighbouring bays.
      // An inset black gasket catches a thin reflection on the outer lip.
      sweep(-4.055,4.055,[
        [y,.006,0x030710],[y,.078,0x0c1927],
        [y+sign*.016,.09,0x050d17],[y+sign*.024,.09,0x172a3d],
        [y+sign*.024,.143,sign===1?0x263849:0x34485b],
        [y+sign*.037,.165,0x101e2d],[y+sign*.092,.165,0x233349],
        [y+sign*.103,.134,0x060e18],[y+sign*.103,.012]
      ],false);
      const x=half*sign;
      sweep(sill,lintel,[
        [x,.008,0x050a12],[x,.093,0x162335],
        [x+sign*.014,.112,0x293a51],[x+sign*.021,.129,0x101928],
        [x+sign*.048,.129,0x02070f],[x+sign*.048,.014]
      ],true);
      // The main mullions stay continuous from floor to floor. Only
      // their inner seals have to be attached locally at the opening.
      const axis=sign*2.05;
      for(const s of [-1,1]){
        sweep(sill-.024,lintel+.024,[
          [axis+s*.092,.009,0x0b121e],[axis+s*.092,.069,0x222e3e],
          [axis+s*.079,.095,0x071523],[axis+s*.051,.095]
        ],true);
      }
    }
  }
  const normals=[[0,-1],[1,0],[0,1],[-1,0]];
  function facade(x,z,stop,side,base){
    const [nx,nz]=normals[side],low=level(base),top=level(stop);
    const front=side===2,west=side===3;
    const gain=(front?1:west?.86:side===1?.58:.77)*(.86+.22*random());
    const at=(u,y,out=0)=>[x+nx*(4.43+out)+nz*u,y,z+nz*(4.43+out)-nx*u];
    const a=4.29;
    const officeFront=front&&z===13.5&&x===opening.x;
    const nearFront=(front&&z===13.5&&Math.abs(x)===4.5)||(x===4.5&&z===13.5&&side===1);
    const plane=(u0,u1,y0,y1,d,c,g=1,b=walls)=>
      panel(b,at(u0,y0,d),at(u1,y0,d),at(u1,y1,d),at(u0,y1,d),c,g);
    // Recess the adjacent bays above and below the target, so sidewalls,
    // blinds and furnishing silhouettes move in parallax on the approach.
    // All recesses are separated from the aperture by a full spandrel.
    const depthBay=nearFront&&front;
    if(depthBay){
      plane(-a,a,low,level(49),0,0x07111d,gain);
      plane(-a,a,level(65),top,0,0x07111d,gain);
      for(const s of [-1,1])
        plane(s*a,s*4.016,level(49),level(65),0,0x0d1723,gain);
    }else plane(-a,a,low,top,0,front?0x07111d:0x030911,gain);
    function recess(left,right,lo,hi,yLamp,variant,tint,intensity){
      const mid=.5*(left+right),back=-1.08;
      function fixture(a,b,bottom,upper,d0,d1,c,g=1){
        plane(a,b,bottom,upper,d1,c,g);
        for(const u of [a,b])panel(walls,at(u,bottom,d0),at(u,bottom,d1),
          at(u,upper,d1),at(u,upper,d0),c,g*.55);
        for(const y of [bottom,upper])panel(walls,at(a,y,d0),at(a,y,d1),
          at(b,y,d1),at(b,y,d0),c,g*(y===upper?1.5:.32));
      }
      for(const u of [left,right])
        panel(walls,at(u,lo,back),at(u,lo,.107),at(u,hi,.107),at(u,hi,back),
          0x25354a,.78);
      for(const y of [lo,hi])
        panel(walls,at(left,y,.106),at(right,y,.106),at(right,y,back),at(left,y,back),
          y===hi?0x5d6974:0x203043,.73);
      // Linear downlight and recessed brass track.
      fixture(left+.16,right-.105,yLamp,yLamp+.081,-.70,-.635,0x2c3440);
      plane(left+.213,right-.22,yLamp-.032,yLamp+.01,-.621,tint,intensity);
      const scheme=variant%5;
      const curtain=scheme===1||scheme===3;
      if(curtain){
        const width=scheme===1?1.3:.58;
        for(let j=0;j<8;j++){
          const x0=left+width*j/8,x1=x0+width/8;
          panel(walls,at(x0,lo,-.29),at(x1,lo,-.347),at(x1,hi,-.347),at(x0,hi,-.29),
            0x68594e,.51+.36*(j%2));
        }
      }else if(scheme===2){
        // Horizontal shades stop at different heights from office to office.
        for(let j=0;j<13;j++){
          const yy=hi-j*.104;
          plane(left,right,yy-.053,yy,-.205,0x233141,.96);
        }
      }else{
        fixture(left+.08,right-.069,lo+.737,lo+.794,-.81,-.317,0x303441);
        fixture(left+.09,left+.62,lo+.048,lo+.726,-.784,-.34,0x233040);
        if(scheme===0){
          fixture(mid-.05,mid+.05,lo+.80,lo+1.11,-.59,-.498,0x132230);
          fixture(mid-.36,mid+.34,lo+.94,lo+1.34,-.59,-.52,0x151e2b);
        }else{
          for(let i=0;i<7;i++){
            const u=left+.166+i*.124;
            fixture(u,u+.094,lo+.8,lo+1.15-(i%3)*.039,-.665,-.378,
              i%2?0x384659:0x202e39);
          }
        }
      }
      // Reveal lip and the darker leading edge of the slab.
      plane(left,right,lo,lo+.142,-.031,0x12212d);
    }
    for(const s of [-1,1]){
      const p=at(a*s,low),q=at(a*s,top);
      panel(walls,p,q,at(4.47*s,top,-.18),at(4.47*s,low,-.18),0x253e53,gain);
      line(edges,p,q,0x9cc9df,.32*gain);
    }
    // Four continuous panes per nine-metre bay. Opaque spandrels separate
    // occupied rooms and mechanical floors. The cutout on level 57 is real.
    const seam=(y,d,c,g)=>line(edges,at(-a,y,d),at(a,y,d),c,g);
    const shafts=[random(),random(),random(),random()];
    for(let k=base;k<stop;k++){
      const floor=level(k),rise=level(k+1)-floor;
      const plant=[5,18,40,45,48,65,67,75,78,81].includes(k);
      const rows=max(1,round(rise/5.5));
      for(let row=0;row<rows;row++){
        const h=rise/rows,y=floor+row*h,top=y+h;
        const close=nearFront&&k>=46&&k<=66;
        const clear=officeFront&&k===57;
        const busy=random(),hotel=y>209,lantern=y>267;
        const lo=y+.31,hi=top-.36;
        const dayTint=random()<.34?0xc1dcf0:0xd5eeff;
        const lamp=random()<.48?0xffd599:0xffeaca;
        const recessed=depthBay&&k>=49&&k<65;
        if(recessed){
          plane(-a,a,y,lo,0,0x07101a);
          plane(-a,a,clear?lintel:hi,top,0,0x090f1d);
          if(clear){
            for(const s of [-1,1])
              plane(s*opening.width*.5,s*4.02,sill,lintel,0,0x0c1523);
          }else{
            for(let j=-2;j<=2;j++)
              plane(j*2.05-.088,j*2.05+.088,lo,hi,0,0x0b1724);
          }
        }
        // Slab edge, glass rebate and engineering vents.
        plane(-a,a,y+.012,lo-.075,.057,0x0a1624,gain);
        plane(-a,a,hi+.064,top-.01,.057,0x111f2b,gain);
        seam(y+.118,.106,0x3b566b,.66*gain);
        if(clear)continue;
        if(plant&&k!==78){
          plane(-4.08,4.08,lo,hi,.068,0x050e17);
          for(let band=0;band<6;band++){
            const yy=mix(lo,hi,(band+.59)/6);
            plane(-4.08,4.08,yy-.049,yy+.049,.114,0x415a68,.63*gain);
            if(band%2===0)seam(yy+.07,.126,0x7fabbf,.4*gain);
          }
          seam(hi,.133,0xa7cce0,.62*gain);
          for(let j=-3;j<=3;j++)vert(leds,at(j*1.12,hi-.24,.151),0xc5efff,.41*gain);
          continue;
        }
        const profile=(busy<.14?.015:busy>.8?.52:hotel?.276:.212);
        const pair=[random(),random()];
        for(let j=0;j<4;j++){
          const start=-4.1+j*2.05;
          const u0=start+.058,u1=start+1.992;
          const center=(u0+u1)*.5;
          const occupied=(pair[j>>1]*.41+random()*.59)<profile+.069;
          const variant=(k*29+j*3+(x<0?19:6))%53;
          const warm=occupied&&random()<(hotel?.65:.73);
          const tint=warm?lamp:dayTint;
          const refl=(.48+shafts[j]*.8)*gain;
          const shade=occupied?.15+random()*.49:0;
          const exposure=recessed?.27+.12*Math.abs(57-k):1;
          const bright=occupied?(.29+random()*.72)*(front?.98:.71)*min(1,exposure):.57*refl;
          const right=bright*(.68+.36*random());
          const dark=front?0x060f1b:0x040914;
          const reflected=lantern?0x213e58:0x28465e;
          const d=occupied&&recessed?-1.08:.08;
          const a0=at(u0,lo,d),b0=at(u1,lo,d),a1=at(u0,hi,d),b1=at(u1,hi,d);
          const topColor=occupied?tint:reflected;
          const bottomColor=occupied?(warm?0x85674a:0x365066):dark;
          // A little desaturation at the bottom recreates the reflected
          // night sky above the parapet, leaving a bright ceiling wash.
          vert(glass,a0,bottomColor,(shade+.52*refl)*(recessed?.27:1));
          vert(glass,b0,bottomColor,(recessed?.17:.65)*refl);
          vert(glass,b1,topColor,right);
          vert(glass,a0,bottomColor,(shade+.52*refl)*(recessed?.27:1));
          vert(glass,b1,topColor,right);
          vert(glass,a1,topColor,bright);
          if(occupied){
            const yLamp=hi-.16-random()*.33;
            const blind=lo+(hi-lo)*(.06+.48*random());
            if(random()<.68&&!recessed){
              const rightHand=random()>.5,w=.25+.59*random();
              plane(rightHand?u1-w:u0,rightHand?u1:u0+w,lo,hi,.108,
                warm?0x58493e:0x213147,.32+.56*random());
            }
            const width=.17+.53*random();
            if(recessed){
              recess(u0,u1,lo,hi,yLamp,variant,tint,bright*1.38);
            }else{
              plane(u0,u1,lo,blind,.136,0x101e2d,.53+random()*.7);
              line(edges,at(center-width,yLamp,.135),at(center+width,yLamp,.135),tint,.88*bright);
              if(variant%3===0){
                const yy=hi-.326;
                plane(u0,u1,yy,hi,.148,0x324054,.68);
                for(let m=0;m<3;m++)
                  line(edges,at(u0,yy-.11*m,.149),at(u1,yy-.11*m,.149),0x243948,.75);
              }else if(variant%4===1){
                plane(u0+.17,u0+.208,blind,hi,.151,0x273744);
                plane(u1-.24,u1-.2,blind,hi,.151,0x435568);
              }
              vert(leds,at(center+.28*(random()-.5),yLamp,.16),tint,.53+.57*random());
            }
          }
          if(lantern){
            vert(leds,at(center,lo+.19,.16),j%2?0x91dcf7:0xc7eaff,(.38+.42*random())*gain);
          }
          // Fine aluminium glazing caps at the two visible horizontal edges.
          if(close){
            for(const yy of [lo,hi]){
              plane(u0,u1,yy-.05,yy+.05,.147,0x0d1a28);
              plane(u0,u1,yy-.022,yy+.022,.175,0x23364a);
            }
          }
        }
        seam(lo,.184,0x739ab6,.38*gain);
        seam(hi,.184,0x446a86,.52*gain);
        if(lantern||k%4===0)
          seam(hi+.123,.16,0x9fc8df,(lantern?.35:.19)*gain);
      }
    }
    // Narrow, folded aluminium fins cast a dark reveal alongside each
    // curtain-wall joint. Their edges stay aligned through the office.
    for(let j=0;j<5;j++){
      const t=(j-2)*2.05;
      const wide=j===0||j===4;
      const half=wide?.111:.066;
      const end=top-.36,start=low+.066,push=wide?.326:.242;
      const nearOffice=officeFront;
      const stopAtOffice=officeFront&&j===2;
      const faceTint=wide?0x344c63:0x203344;
      function fin(y1,y2){
        const cross=[
          [-half,.008,0x080f18],[-half,push-.028,0x587187],
          [-half+.023,push,faceTint],[half-.018,push,0x435769],
          [half,push-.026,0x111c29],[half,.008,0x030d18]
        ];
        for(let k=0;k<cross.length-1;k++){
          const [u,d,c]=cross[k],[v,e]=cross[k+1];
          panel(walls,at(t+u,y1,d),at(t+v,y1,e),at(t+v,y2,e),at(t+u,y2,d),c,gain);
        }
        if(stopAtOffice)for(const y of [y1,y2])
          panel(walls,at(t-half,y,push-.012),at(t+half,y,push-.012),
            at(t+half,y,.008),at(t-half,y,.008),0x182635);
        line(edges,at(t-half+.026,y1,push+.004),at(t-half+.026,y2,push+.004),
          nearOffice?0x4c6073:0x819ba8,(wide?.41:.27)*gain);
      }
      if(stopAtOffice){fin(start,sill-.108);fin(lintel+.108,end);}
      else fin(start,end);
      // Lit ribbons stop at the upper hotel lantern. Vary brightness
      // by bay and orientation rather than illuminating every mullion.
      const limit=min(end,level(64)-.87);
      const from=max(start,13.44);
      const led=t+(wide?-.031:-.005);
      const reach=push+.013;
      const metal=side===2?1.14:side===1?.66:.87;
      if(limit>from&&j<4){
        const luminous=(wide?1.26:.46+.73*random())*metal;
        const color=wide?0xe3f4ff:((j+side)%3===0?0xffecd8:0xb9d6ed);
        const draw=(y1,y2,amp)=>{
          if(y2<=y1)return;
          line(strips,at(led,y1,reach),at(led,y2,reach),color,amp);
          if(!nearOffice||y1<200){
            const w=wide?.066:.041;
            plane(led-w,led+w,y1,y2,reach-.009,color,amp*.7);
          }
        };
        const split=min(limit,level(49));
        draw(from,split,luminous);
        if(!nearOffice)draw(max(split,from),limit,luminous*.79);
        else{
          draw(max(split,from),level(54)-.02,luminous*.25);
          draw(level(60)+.02,limit,luminous*.26);
        }
      }
      if(wide&&end>max(start,265))
        line(strips,at(t,max(start,265),reach),at(t,end,reach),0x93c8e0,.45*gain);
    }
    // Recessed shadow channels and small mechanical joints in the
    // cladding where the bay meets each slab. These details remain solid
    // even at a grazing angle when a line would become subpixel.
    if(depthBay){
      for(let k=49;k<65;k++){
        const y=level(k);
        plane(-4.011,4.011,y-.113,y+.033,.117,0x060f1c);
        plane(-4.011,4.011,y+.028,y+.057,.159,0x253646);
        for(let j=-2;j<=2;j++){
          const t=j*2.05,r=Math.abs(j)===2?.112:.068;
          const out=Math.abs(j)===2?.334:.25;
          plane(t-r,t+r,y-.036,y+.024,out,0x06101a);
          plane(t-r,t+r,y+.024,y+.041,out,0x344559);
        }
      }
    }
    // Optical returns use irregular spacing. Narrow shadow gaps at the
    // butt joints remain visible as the camera crosses the corner.
    const rows=ceil((top-low)/.97);
    for(let j=0;j<rows;j++){
      const y=mix(low,top,(j+.35)/rows),lum=.13+.32*random();
      for(let k=0;k<9;k++){
        if(random()<.13)continue;
        const u=(k-4)*.965+(random()-.5)*.39;
        const p=at(u,y+(random()-.5)*.4,.11+random()*.18);
        const color=random()<.13?0xb6ebff:0x64bce2,brightness=gain*lum*(.3+.91*random());
        if(!officeFront||p[1]<sill-.05||p[1]>lintel+.05)vert(dust,p,color,brightness);
      }
    }
    // Parapet wrapping around the top of each bamboo shaft.
    line(strips,at(-a,top,.07),at(a,top,.07),0xe7f6f9,.9);
    line(edges,at(-a,top-1,.09),at(a,top-1,.09),0x90aec4,.66);
    line(edges,at(-a,top+.93,-.28),at(a,top+.93,-.28),0xb7cfde,.67);
    for(let j=0;j<=5;j++){
      const u=mix(-a,a,j/5);
      line(edges,at(u,top,-.28),at(u,top+.93,-.28),0x7ebfdf,.42);
    }
  }
  // One compact plinth shares the six-bay grid's origin. The bevels leave
  // clearance for every corner of the 54 m square tower footprint.
  const hull=root.userData.hull=[];
  const half=30, chamfer=26, crown=13.2;
  const rim=[[-half,-chamfer],[-chamfer,-half],[chamfer,-half],[half,-chamfer],
    [half,chamfer],[chamfer,half],[-chamfer,half],[-half,chamfer]];
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[X,Z]=rim[(i+1)%rim.length];
    const a=[x,0,z],b=[X,0,Z],c=[X,crown,Z],d=[x,crown,z];
    const point=(u,y,s=1)=>[mix(x,X,u)*s,y,mix(z,Z,u)*s];
    panel(walls,point(0,0,.998),point(1,0,.998),point(1,crown,.998),point(0,crown,.998),0x0b1726);
    for(const p of [d,c,[0,crown,0]])vert(walls,p,0x214e6a,1);
    hull.push(new T.Vector3(...a),new T.Vector3(...d));
    // Keep all podium cladding inside the tracked hull.
    const n=round(Math.hypot(X-x,Z-z)/2.26);
    for(let j=0;j<n;j++){
      const u=(j+.048)/n,v=(j+.952)/n;
      for(let floor=0;floor<3;floor++){
        const lo=.31+floor*4.21,hi=lo+3.76;
        const on=random()>.46;
        const light=on?(random()>.39?0xffdcab:0xcbeafa):0x416689;
        const g=.53+.57*random();
        const lt=point(u,hi),rt=point(v,hi),lb=point(u,lo),rb=point(v,lo);
        vert(glass,lb,0x142635,.95);vert(glass,rt,light,g);vert(glass,rb,0x0b1a25,.77);
        vert(glass,lb,0x142635,.95);vert(glass,lt,light,g*.79);vert(glass,rt,light,g);
        if(on){
          vert(leds,point((u+v)*.5,hi-.158,1),light,.84);
        }
      }
      line(edges,point(j/n,.19),point(j/n,crown-.29),0xadc5d9,.78);
    }
    for(const y of [.25,4.39,8.6,12.93])
      line(strips,point(0,y),point(1,y),0xc1e2fa,.9);
  }
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
    const stop=stops[j][i];
    if(!stop)continue;
    const x=(i-2.5)*pitch,z=(j-2.5)*pitch;
    for(const dx of [-5.04,5.04])for(const dz of [-5.04,5.04])
      hull.push(new T.Vector3(x+dx,level(stop)+1.7,z+dz));
    if(i!==2||j!==2)terrace(x,level(stop),z,stop>68);
    for(let side=0;side<4;side++){
      const [u,v]=normals[side];
      const base=stops[j+v]?.[i+u]||0;
      if(stop>base)facade(x,z,stop,side,base);
    }
  }
  makeOffice();
  // Roof transition and ten braced steel sections. The actual mast has
  // parallel sides and a partially open fin screen, not a tapered pyramid.
  const cx=-4.5,cz=-4.5;
  for(const x of [-4,4])for(const z of [-4,4])hull.push(new T.Vector3(cx+x,461,cz+z));
  box(cx,398,cz,8.93,2.4,8.93,0x1b3244,0x375678);
  box(cx,400.4,cz,5.18,57.77,5.18,0x041123,0x294056);
  box(cx,458.17,cz,4.84,.49,4.84,0x142638,0x3e5365);
  for(const [nx,nz] of normals){
    const at=(u,y,d=0)=>[cx+nx*(3.67+d)+nz*u,y,cz+nz*(3.67+d)-nx*u];
    const gain=nz===1?1:nx===1?.52:.71;
    const band=(x1,x2,y0,y1,d,c,g=1)=>{
      panel(walls,at(x1,y0,d),at(x2,y0,d),at(x2,y1,d),at(x1,y1,d),c,g*gain);
    };
    for(let j=0;j<10;j++){
      const y=400.4+(j?3.25+(j-1)*6.25:0),end=y+(j?6.25:3.25);
      const a=at(-3.66,y),b=at(3.66,y);
      band(-3.68,3.68,y,y+.24,-.046,0x738898);
      line(strips,a,b,0xbcd9ee,.64*gain);
      line(edges,at(-3.67,y+.335),at(3.67,y+.335),0x8caabd,.53*gain);
      for(const s of [-1,1]){
        const x=s*3.54;
        band(x-.097,x+.097,y,end,.016,0x738796);
        panel(walls,at(x,y+.162,-.216),at(x,y+.386,-.216),
          at(-x,end-.124,-.216),at(-x,end-.348,-.216),0x455a6b,gain);
        line(edges,at(x,y+.315,-.202),at(-x,end-.183,-.202),0xa7c2d6,.36*gain);
        for(let m=1;m<=2;m++)line(edges,at(x*m/3,y),at(x*m/3,end),0x6388a2,.32*gain);
      }
      for(let k=0;k<5;k++){
        const u=(k-2)*1.524;
        vert(leds,at(u,y+.34,.288),0xdaf6ff,gain*(.28+.41*random()));
        for(let s=1;s<8;s++)
          vert(dust,at(u+random()*.24,mix(y,end,s/8),.199),0x8ad9f2,gain*(.17+.33*random()));
      }
    }
    // Staggered louvres sleeve the square steel mast. Narrow channels
    // reveal the lattice between the fins and open up around its cap.
    for(let k=-5;k<=5;k++){
      const u=k*.697,from=399.3-(k%2===0?2.73:0);
      const tip=459.73-(k%2===0?.24:0);
      band(u-.069,u+.069,from,tip,.233,0x526577);
      panel(walls,at(u-.069,from,.233),at(u-.069,tip,.233),
        at(u-.069,tip,-.205),at(u-.069,from,-.205),0x1e3852,gain);
      if(k%3===0)
        line(strips,at(u,from,.245),at(u,tip,.245),0xcce9fd,.43*gain);
    }
    band(-3.71,3.71,459.71,460.013,.06,0x658292);
    line(strips,at(-3.71,460.016,.08),at(3.71,460.016,.08),0xc8e6ef,.83*gain);
    for(let j=-3;j<=3;j++)
      line(edges,at(j*1.12,459.91),at(j*1.12,460.37),0xb8dce9,.77);
    line(edges,at(-3.63,460.37),at(3.63,460.37),0x92acbc,.61);
    const marker=at(3.62,460.38);
    line(edges,marker,at(3.62,460.75),0xffc799,.9);
    vert(leds,at(3.62,460.76),0xffc498,1.15);
  }
  box(cx,458.7,cz,1.42,.74,1.42,0x546478,0x93adbb);
  box(cx,459.44,cz,.29,1.48,.29,0x758e9a);
  line(strips,[cx,459.61,cz],[cx,461,cz],0xcbdcea);
  vert(leds,[cx,461,cz],0xffede0,1.19);

  function attach(data,label,kind,size,alpha=1){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(data.c,3));
    if(kind==='mesh')geometry.computeVertexNormals();
    const options={vertexColors:true,toneMapped:false};
    const obj=kind==='mesh'
      ?new T.Mesh(geometry,new T.MeshBasicMaterial({...options,side:T.DoubleSide}))
      :kind==='line'
        ?new T.LineSegments(geometry,new T.LineBasicMaterial({...options,transparent:true,depthWrite:false,opacity:alpha}))
        :new T.Points(geometry,new T.PointsMaterial({...options,size,sizeAttenuation:false,
          transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}));
    obj.name=label;
    root.add(obj);
  }
  attach(walls,'Steel and curtain wall','mesh');
  attach(glass,'Glass recesses','mesh');
  attach(edges,'Parapets and joints','line',0,.67);
  attach(strips,'Facade lighting','line',0,.78);
  attach(dust,'Facade returns','points',1.07,.486);
  attach(leds,'Hotel and crown lighting','points',1.51,.86);
  return root;
}
