import * as THREE from './vendor/three.module.min.js';

// The search, passage and citation are animated on the glass surfaces.
export function createRetrieval(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x010102);
  const camera = new THREE.PerspectiveCamera(45, 1, .1, 75);
  const mix = THREE.MathUtils.lerp;
  const ramp = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
  const width = 3.32, height = 4.18;
  const accent = '#67efff';
  const clock = { value: 0 };
  const field = {
    clock, progress: { value: 0 }, pixel: { value: 1 },
    frame: { value: new THREE.Vector2(1, 1) }, shift: { value: new THREE.Vector2() }
  };
  const depthField = `
    uniform float clock,progress,pixel;
    uniform vec2 frame,shift;
    float random(vec2 p){
      vec3 u=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
      u+=dot(u,u.yzx+19.19);
      return fract((u.x+u.y)*u.z);
    }
    float terrain(vec2 p){
      float t=clock*.115;
      float h=.62*sin(3.5*p.x-1.2*p.y+t*.63)+.41*cos(6.4*p.y+1.3*p.x);
      h+=.28*sin(8.3*p.x+6.*p.y+1.87*h+t*.48);
      h+=.17*cos(14.*p.y-9.7*p.x+3.5*h-.28*t);
      h+=.09*sin(18.*p.x+32.*p.y+4.9*h+t*.65);
      h+=.04*sin(57.*p.x-36.*p.y+8.3*h);
      return h;
    }
    float mask(vec2 uv){
      vec2 del=(uv-vec2(.13,.15))*vec2(.86,.71);
      return exp(-dot(del,del)*1.68)*(.22+.78*smoothstep(-.74,-.04,uv.y+uv.x*.51));
    }
  `;
  const studio = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthWrite: false, uniforms:field,
    vertexShader: `varying vec2 coord;
      void main(){coord=position.xy;gl_Position=vec4(coord,.999,1.);}`,
    fragmentShader: depthField + `varying vec2 coord;
      void main(){
        vec2 p=coord*frame+shift;
        float h=terrain(p);
        float cloud=mask(coord)*(.46+.18*h+.49*exp(-abs(h-.47)*3.));
        float grain=random(gl_FragCoord.xy);
        vec3 fog=vec3(.125,.137,.245)*cloud*(.91+.21*grain);
        float scan=exp(-abs(coord.x-(progress*1.42-.38)) * 6.);
        fog+=vec3(.0,.082,.136)*scan*mask(coord);
        gl_FragColor=vec4(fog+.004*grain,1.);
      }`
  }));
  studio.frustumCulled = false;
  scene.add(studio);

  // Samples of a moving depth field. A shallow perspective projection separates
  // the silver ridges from the sparser indigo returns behind them.
  const samples = new THREE.PlaneGeometry(2.7, 2.7, 296, 196);
  samples.setIndex(null);
  const cloud = new THREE.Points(samples, new THREE.ShaderMaterial({
    uniforms: field, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: depthField + `
      varying vec3 tint;
      void main(){
        float n=random(position.xy), k=random(position.yx+5.3);
        vec2 uv=position.xy+vec2(n-.5,k-.5)*.0057;
        vec2 p=uv*frame+shift;
        float h=terrain(p);
        float depth=2.65-.36*h-(n-.5)*.051;
        vec2 screen=uv*2.65/depth;
        screen.y+=.037*h+.011*sin(p.x*12.+h+clock*.32);
        screen.x+=.014*sin(5.8*p.y+h)*h;
        float ridge=exp(-abs(h-.51)*5.)+.45*exp(-abs(h+.37)*9.);
        float density=mask(screen)*(.235+.17*max(0.,h)+.89*ridge);
        float sweep=exp(-abs(screen.x-(progress*1.42-.38))*6.);
        vec3 silver=mix(vec3(.33,.36,.69),vec3(1.,1.,1.),smoothstep(.1,.6,density)+.1*n);
        silver=mix(silver,vec3(.09,.79,1.),sweep*.72);
        tint=silver*(.46+1.1*k)*density;
        gl_Position=vec4(screen,.93-.05*h,1.);
        gl_PointSize=pixel*(1.62+1.34*n+.8*ridge)*2.65/depth;
      }`,
    fragmentShader: `
      varying vec3 tint;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,1.-smoothstep(.14,.5,d));
      }`
  }));
  cloud.renderOrder = -2;
  cloud.frustumCulled = false;
  scene.add(cloud);

  // Static, language-neutral linework. The only moving parts in the textures
  // are the search cursor and scan line, both evaluated in the shader.
  function graphics(w, h, draw, density = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / w, canvas.height / h);
    const map = new THREE.CanvasTexture(canvas);
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    function bar(x, y, width, height, color) {
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, Math.min(height / 2, 5));
      ctx.fillStyle = color;
      ctx.fill();
    }
    draw(ctx, bar);
    return map;
  }

  function fileIcon(ctx, x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.stroke(new Path2D('M0 0H24L36 12V45H0ZM24 0V12H36M8 23H28M8 32H25'));
    ctx.restore();
  }

  function printPage(i) {
    return graphics(830, 1045, (ctx, bar) => {
      const ink = '#c5c9d0', grey = '#afb4bd';
      fileIcon(ctx, 77, 68, 1.8, ink);
      bar(186, 90, 267 + (i % 3) * 54, 26, ink);
      bar(76, 206, 674, 3, '#b0b6be75');
      for (let j = 0; j < 12; j++) {
        const y = 267 + j * 53 + (j > 3 ? 37 : 0) + (j > 5 ? 37 : 0);
        const length = j === 3 || j === 5 || j === 11 ? 242 + (i * 73 + j * 11) % 189 : 670 - ((j * 57 + i * 23) % 108);
        bar(77, y, length, 15, j === 4 || j === 5 ? '#e2e4e8' : grey);
      }
    }, i === 2 ? 1 : .55);
  }

  const queryInk = graphics(1040, 188, (ctx, bar) => {
    ctx.beginPath();
    ctx.arc(91, 87, 32, 0, Math.PI * 2);
    ctx.moveTo(113, 110);
    ctx.lineTo(143, 140);
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    ctx.stroke();
    bar(222, 83, 197, 22, '#c3c6cb');
    bar(449, 83, 111, 22, '#c3c6cb');
    bar(590, 83, 211, 22, '#c3c6cb');
  });
  const extractInk = graphics(700, 126, (ctx, bar) => {
    bar(23, 29, 612, 15, '#d4fbff');
    bar(23, 82, 254, 15, '#d4fbff');
  });
  const answerInk = graphics(1060, 650, (ctx, bar) => {
    bar(85, 88, 842, 20, '#c6ccd7');
    bar(85, 153, 475, 20, '#c6ccd7');
    bar(85, 456, 887, 3, '#808fa4');
    fileIcon(ctx, 90, 511, 1.63, accent);
    bar(193, 537, 370, 21, '#dbfaff');
  });
  // A cut, chamfered acrylic profile. Normals on the bevel pick up narrow
  // strips of studio light. Faces stay translucent behind their printed ink.
  function plate(w, h, r) {
    const path = new THREE.Shape();
    const a = w * .5 - .014, b = h * .5 - .014;
    path.moveTo(-a+r, -b);
    path.lineTo(a-r, -b); path.quadraticCurveTo(a, -b, a, -b+r);
    path.lineTo(a, b-r); path.quadraticCurveTo(a, b, a-r, b);
    path.lineTo(-a+r, b); path.quadraticCurveTo(-a, b, -a, b-r);
    path.lineTo(-a, -b+r); path.quadraticCurveTo(-a, -b, -a+r, -b);
    const geo = new THREE.ExtrudeGeometry(path, {
      depth: .028, bevelThickness: .014, bevelSize: .014,
      bevelSegments: 3, curveSegments: 8
    });
    geo.translate(0, 0, -.014);
    return geo;
  }
  const pageGeometry = plate(width, height, .085);
  function sheet(geo, w, h, map, order, kind = 0) {
    const uniforms = {
      clock, ink: { value: map }, size: { value: new THREE.Vector2(w, h) },
      opacity: { value: 0 }, kind: { value: kind }, scan: { value: -1 },
      focus: { value: 0 }
    };
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms,
      vertexShader: `
        varying vec3 pos, N, V;
        void main(){
          pos=position;
          N=normalMatrix*normal;
          vec4 view=modelViewMatrix*vec4(position,1.);
          V=-view.xyz;
          gl_Position=projectionMatrix*view;
        }`,
      fragmentShader: `
        varying vec3 pos,N,V;
        uniform float clock,opacity,kind,scan,focus;
        uniform vec2 size;
        uniform sampler2D ink;
        float glow(float d,float w){return exp(-abs(d)/w);}
        vec3 scanner(vec2 q,vec3 base){
          vec2 bounds=abs(q)-vec2(1.368,.228);
          float d=max(bounds.x,bounds.y);
          float corner=smoothstep(-.23,-.21,bounds.x)*smoothstep(-.128,-.115,bounds.y);
          float w=mix(.0065,.021,corner);
          float aa=max(fwidth(d)*.6,.003);
          float edge=1.-smoothstep(w-aa,w+aa,abs(d));
          vec3 cyan=vec3(.54,.96,1.);
          vec3 halo=vec3(.035,.49,.74)*glow(d,.067);
          vec3 fill=mix(base,vec3(.006,.135,.224),.79*(1.-smoothstep(-.007,.007,d)));
          return mix(fill+halo,cyan,edge);
        }
        void main(){
          vec2 st=pos.xy/size+.5;
          vec3 eye=normalize(V),n=normalize(N);
          vec3 r=reflect(-eye,n);
          float spec=glow(r.x+.51*r.y-.25,.18)+.55*glow(r.x+.53*r.y+.46,.32);
          float rim=1.-abs(dot(eye,n));
          float shine=pos.x*.56+pos.y*.23+.25*sin(clock*.5)+r.x*.82;
          float glint=glow(shine-.61,.23)+.38*glow(shine+.84,.5);
          float edge=min((.5-abs(st.x-.5))*size.x,(.5-abs(st.y-.5))*size.y);
          float bevel=glow(edge,.013)+.26*glow(edge-.033,.004);
          vec3 frost=vec3(.90,.947,1.);
          vec3 color=vec3(.019,.024,.057)+frost*(.035*spec+.052*glint+.05*rim);
          float alpha=.74+focus*.19+.08*glint;
          if(kind>.5) alpha=.96;
          vec2 lattice=pos.xy*13.;
          float dots=1.-smoothstep(.045,.19,length(fract(lattice)-.5));
          float glimmer=.6+.4*sin(dot(floor(lattice),vec2(14.4,73.2))+clock*.57);
          color+=vec3(.52,.62,1.)*dots*glimmer*(.24+.27*glint);
          float sweep=st.y-scan;
          color+=vec3(.014,.53,.89)*glow(sweep,.048)*.56;
          color+=vec3(.64,1.,1.)*glow(sweep,.0048)*1.22;
          color+=frost*bevel*(1.17+.45*glint+.23*spec);
          if(pos.z<.0279){
            color=frost*(.72+spec*.37+.36*glint+.28*rim+.21*sin(pos.z*196.));
            alpha=1.;
          }
          vec4 type=texture2D(ink,st);
          if(kind<.5 && focus>.0){
            vec2 q=pos.xy+vec2(.044,.110);
            float reveal=smoothstep(.2,.79,focus)*smoothstep(st.x-.08,st.x+.08,focus*1.45-.04);
            color=mix(color,scanner(q,color),reveal);
            type.rgb=mix(type.rgb,vec3(.68,.98,1.),(1.-step(.215,abs(q.y)))*reveal);
          }
          if(kind>.5 && kind<1.5){
            float pen=.41+.39*focus;
            type.a*=1.-smoothstep(pen-.025,pen-.021,st.x);
            float blink=.22+.78*smoothstep(-.4,.02,cos(clock*6.28));
            float cursor=1.-smoothstep(.002,.005,abs(st.x-pen));
            color=mix(color,vec3(.27,.94,1.),cursor*blink*(1.-smoothstep(.2,.22,abs(st.y-.5))));
          }
          if(kind>2.5) color=scanner(pos.xy,vec3(.011,.052,.107));
          float amount=type.a*mix(.63,1.,max(focus,step(.5,kind)));
          color=mix(color,type.rgb,amount);
          alpha=mix(alpha,1.,amount);
          gl_FragColor=vec4(color,opacity*alpha);
        }`
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = order;
    scene.add(mesh);
    return mesh;
  }
  const pages = Array.from({ length: 8 }, (_, i) => sheet(pageGeometry, width, height, printPage(i), 10 - i));
  const query = sheet(plate(4.15, .75, .135), 4.15, .75, queryInk, 14, 1);
  const answer = sheet(plate(3.92, 2.405, .104), 3.92, 2.405, answerInk, 15, 2);
  const fragment = sheet(plate(2.8, .504, .02), 2.8, .504, extractInk, 18, 3);
  const destination = new THREE.Vector3();

  // The citation has physical anchors on the passage and the answer. The
  // arcing thread is revealed from the source as the two surfaces separate.
  const from = new THREE.Vector3(), to = new THREE.Vector3(), bend = new THREE.Vector3();
  const thread = new THREE.QuadraticBezierCurve3(from, bend, to);
  const marker = new THREE.MeshBasicMaterial({ color: accent, transparent: true, depthWrite: false });
  const dots = [0,1,2].map(i => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(i === 2 ? .029 : .045, 16, 10),
      i === 2 ? new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, depthWrite: false
      }) : marker);
    dot.renderOrder = 16;
    scene.add(dot);
    return dot;
  });
  const segments = 32;
  const wireGeo = new THREE.BufferGeometry();
  const points = new THREE.BufferAttribute(new Float32Array((segments + 1) * 6), 3);
  wireGeo.setAttribute('position', points);
  const indices = [];
  for (let i = 0; i < 2 * segments; i += 2) indices.push(i, i+1, i+2, i+1, i+3, i+2);
  wireGeo.setIndex(indices);
  const wireMaterial = new THREE.MeshBasicMaterial({
    color: accent, transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  wireMaterial.forceSinglePass = true;
  const wire = new THREE.Mesh(wireGeo, wireMaterial);
  wire.renderOrder = 12;
  wire.frustumCulled = false;
  scene.add(wire);
  const point = new THREE.Vector3();

  return function render(progress, time, aspect, mouseX = 0, mouseY = 0) {
    clock.value = time;
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    const hand = aspect < 1.08 ? 1 : 0;
    const short = !hand && innerHeight < 545;
    const tablet = !hand && innerWidth < 991;
    const lift = ramp(.19, .51, p), pair = ramp(.42, .74, p), close = ramp(.7, 1, p);
    const focus = ramp(.15, .42, p);
    const approach = ramp(0, .41, p);
    const fly = ramp(.25, .62, p);
    const sway = Math.sin(time * .44);
    const yaw = mix(1.08 - .37 * approach, .025, fly) + .034 * sway + .07 * mouseX;
    const pitch = mix(.46 - .19 * approach, .065, fly) + .045 * mouseY + .02 * Math.cos(time * .55);
    field.progress.value = p;
    field.pixel.value = Math.max(.72, Math.min(1.9, renderer.domElement.height / 900)) * (hand ? .78 : 1);
    field.frame.value.set(Math.max(.68, aspect) * .84, 1.);
    field.shift.value.set(.11 * yaw + p * .18 + .014 * mouseX, -.11 * pitch + .015 * mouseY);
    const desktopHeight = 8.65 - .96 * Math.sin(p * Math.PI) + .24 * close;
    const viewHeight = hand ? Math.max(innerHeight < 705 ? 12.55 : 11.75, 5.35 / aspect)
      : Math.max(short ? 11.8 : tablet ? 10.4 : desktopHeight, 11.6 / aspect);
    const distance = viewHeight / (2 * Math.tan(Math.PI / 10));
    const aimZ = (1.16 - 1.43 * hand) * (1 - approach);
    camera.aspect = aspect;
    camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    camera.position.multiplyScalar(distance);
    camera.position.z += aimZ;
    camera.lookAt(0, 0, aimZ);
    camera.updateProjectionMatrix();
    // Keep the lower-left caption area open during both parts of the move.
    camera.projectionMatrix.elements[8] = hand ? .075 * (1 - pair) : -.108 - .169 * pair;
    camera.projectionMatrix.elements[9] = hand ? -.14 : -.184 - .024 * pair;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i], u = page.material.uniforms;
      const z = 2 - i;
      const chosen = i === 2;
      const past = i < 2 ? ramp(.06 + .103 * i, .29 + .096 * i, p) : 0;
      const depth = z * mix(.92 + .23 * approach, .61, hand) * (z < 0 ? .85 : 1);
      const fan = (1 - lift) * (1 - hand * .53);
      const wide = mix(-1.9, -.33, hand);
      const drop = short ? -.36 : mix(-.88, .61, hand);
      const stack = short ? .86 : tablet ? .06 : -.18 * (1 - hand);
      const bob = .037 * Math.sin(time * .64 + i * .33);
      page.position.set(
        -.14 * z * fan - past * 2.82 + pair * wide + (.43 + .12 * focus) * (1 - pair) * (1 - hand),
        mix(stack + Math.max(-z, 0) * .08 * fan, drop, ramp(.36, .565, p)) + bob + past * .68,
        depth + 1.16 * past + (chosen ? .85 * lift - .71 * pair : 0)
      );
      page.rotation.set(
        -.088 * fan + .075 * pair + .016 * sway,
        (.15 + .027 * z) * fan + .27 * pair - past * .54,
        -.055 * fan + .029 * z * fan + pair * .045
      );
      u.opacity.value = chosen ? 1 : (1 - past) * (1 - ramp(.35, .62, p));
      page.visible = u.opacity.value > .018;
      u.focus.value = chosen ? focus : 0;
      u.scan.value = mix(1.22, -.2, ramp(.012 + i * .085, .21 + i * .085, p));
    }

    const answerIn = ramp(.46, .665, p);
    const leave = ramp(.24, .343, p);
    query.visible = leave < 1;
    query.position.set(-.64 * (1 - hand) - leave * (1.34 - hand), -1.36 + .37 * hand - .19 * lift + (short ? .91 : 0) + .12 * leave, .86);
    query.position.applyQuaternion(camera.quaternion);
    query.position.z += aimZ;
    query.quaternion.copy(camera.quaternion);
    query.rotateY(-.095 + .054 * approach);
    query.rotateZ(.036 * (1 - approach));
    query.material.uniforms.opacity.value = 1 - leave;
    query.material.uniforms.focus.value = ramp(0, .125, p);
    answer.visible = answerIn > 0;
    answer.position.set(
      mix(2.95, 2.42, pair) * (1 - hand) + .115 * hand,
      mix(.61, -1.03, hand) + .036 * sway,
      1.06 + .47 * Math.sin(pair * Math.PI) - .38 * pair
    );
    answer.rotation.set(.22 * (1 - pair) - .042, -.58 * (1 - pair) - .12, -.041 + .03 * close);
    answer.scale.setScalar(.63 + .37 * pair);
    answer.material.uniforms.opacity.value = answerIn;

    // Lift a duplicate of just the selected lines, carry it across the gap
    // in front of both panes, then settle it flush on the new sheet.
    const transfer = ramp(.395, .685, p);
    fragment.visible = transfer > 0;
    if (fragment.visible) {
      const arc = Math.sin(Math.PI * transfer);
      pages[2].localToWorld(fragment.position.set(-.044, -.11, .059));
      answer.localToWorld(destination.set(0, .035, .062));
      fragment.position.lerp(destination, transfer);
      fragment.position.z += 1.42 * arc;
      fragment.position.y += (hand ? 0 : .33) * arc;
      fragment.scale.setScalar(mix(1, 1.243 * answer.scale.x, transfer));
      fragment.quaternion.copy(pages[2].quaternion).slerp(answer.quaternion, transfer);
      fragment.rotateX(arc * .36);
      fragment.material.uniforms.opacity.value = Math.min(1, transfer * 14);
    }
    const trace = ramp(.66, .842, p);
    wire.visible = dots[0].visible = dots[1].visible = dots[2].visible = trace > 0;
    if (wire.visible) {
      pages[2].localToWorld(from.set(1.356, -.11, .043));
      if (hand) answer.localToWorld(to.set(1.565, 1.2, .046));
      else answer.localToWorld(to.set(-1.94, -.79, .046));
      bend.lerpVectors(from, to, .5);
      bend.z += .82;
      bend.y += hand ? .25 : .13;
      bend.x += hand ? .32 : 0;
      // A physical ribbon retains its weight on high-density screens.
      const halfWidth = Math.max(.009, .65 * viewHeight / innerHeight);
      for (let i = 0; i <= segments; i++) {
        const s = i * trace / segments;
        thread.getPoint(s, point);
        const dx = mix(bend.x - from.x, to.x - bend.x, s);
        const dy = mix(bend.y - from.y, to.y - bend.y, s);
        const a = halfWidth / Math.max(.001, Math.hypot(dx, dy));
        points.setXYZ(i * 2, point.x - dy * a, point.y + dx * a, point.z);
        points.setXYZ(i * 2 + 1, point.x + dy * a, point.y - dx * a, point.z);
      }
      points.needsUpdate = true;
      dots[0].position.copy(from);
      dots[1].position.copy(point);
      const phase = (time * .48) % 1;
      thread.getPoint(phase, dots[2].position);
      dots[2].material.opacity = Math.sin(phase * Math.PI) * ramp(.95, 1, trace);
      marker.opacity = wire.material.opacity = Math.min(1, trace * 4);
    }
    renderer.render(scene, camera);
  };
}

