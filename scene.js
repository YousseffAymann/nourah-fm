/* The room: three photographs, one shader. Rain drops, firelight, fairy lights, radio glow and fireworks are drawn on top of them. */
const Scene = (() => {
  const S = { fire: 0, win: 0, power: 0, level: 0, tint: [1, .66, .3], exp: 0, rain: 1, blur: 0, flash: [0, 0, 0], beam: 0, party: 0, dim: 1 };
  const cam = { s: 0, z: 1, fx: .5, fy: .5 };                      // 0 whole room, 1 window, 2 radio controls; plus a slow push-in
  const ANCHOR = { ab: { a: [.7355, .282, .307], b: [.5005, .127, .633] }, bc: { b: [.499, .739, .324], c: [.5015, .5215, .867] } };   // the same object in two photographs: centre x, y, width
  const ease2 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const weights = () => { const s = cam.s, ab = ease2(.4, .85, s), bc = ease2(1.35, 1.8, s); return [1 - ab, ab * (1 - bc), bc]; };
  const cv = document.getElementById('room'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W = 1, H = 1, D = 1, T = 0, ok = false;

  /* where each photograph sits on screen, in css px: x, y, w, h */
  function rect(p) {
    let w, h, x, y;
    if (p === 'c') { h = Math.max(H * .80, Math.min(H, W * 1.07 * 16 / 9)); if (W / H > .7) h = H; w = h * 9 / 16; x = (W - w) / 2; y = H - h; }
    else { h = Math.max(H, W / H < .7 ? W * 16 / 9 : 0); w = h * 9 / 16; x = (W - w) / 2; y = (H - h) / 2; }
    return [x, y, w, h];
  }
  function placed(p) {                                            // the same during a camera move
    const s = cam.s, k = p === 'a' ? 'ab' : p === 'c' ? 'bc' : s < 1 ? 'ab' : 'bc', t = Math.min(1, Math.max(0, k === 'ab' ? s : s - 1)), A = ANCHOR[k];
    const on = q => { const r = rect(q), a = A[q]; return [r[0] + a[0] * r[2], r[1] + a[1] * r[3], a[2] * r[2]]; }, P = on(k[0]), Q = on(k[1]);
    const K = P[2] * (Q[2] / P[2]) ** t, m = Math.abs(Q[2] - P[2]) < 2 ? t : (K - P[2]) / (Q[2] - P[2]), X = P[0] + (Q[0] - P[0]) * m, Y = P[1] + (Q[1] - P[1]) * m;
    let w = K / A[p][2], h = w * 16 / 9, x = X - A[p][0] * w, y = Y - A[p][1] * h; const z = cam.z * (calm ? 1 : 1.004 + .004 * Math.sin(T * .35)), fx = W * cam.fx, fy = H * cam.fy;
    return [fx + (x - fx) * z, fy + (y - fy) * z, w * z, h * z];
  }

  /* ---------- rain on the glass ---------- */
  const GW = 420, GH = 560, rainC = Object.assign(document.createElement('canvas'), { width: GW, height: GH }), rc = rainC.getContext('2d');
  const small = Object.assign(document.createElement('canvas'), { width: GW, height: GH }), sc = small.getContext('2d');
  const sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
  { const c = sprite.getContext('2d'), d = c.createImageData(64, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const a = (x - 31.5) / 32, b = (y - 31.5) / 32, r = Math.hypot(a, b * .92 + (b < 0 ? Math.abs(a) * .25 : 0)), i = (y * 64 + x) * 4, k = Math.max(0, 1 - r);
      d.data[i] = 128 + a * 127; d.data[i + 1] = 128 + b * 127; d.data[i + 2] = Math.min(255, k * 420); d.data[i + 3] = r < 1 ? Math.min(255, k * 900) : 0; }
    c.putImageData(d, 0, 0); }
  let drops = [], acc = 0;
  const R = (a, b) => a + Math.random() * (b - a);
  function bead() { const r = R(1.1, 3.4), x = R(0, GW), y = R(0, GH); sc.drawImage(sprite, x - r, y - r, r * 2, r * 2.2); }
  for (let i = 0; i < 1500; i++) bead();
  for (let i = 0; i < 60; i++) drops.push({ x: R(0, GW), y: R(0, GH), r: R(3.5, 9), v: 0, t: 0, last: 0 });
  function rainStep(dt) {
    acc += S.rain * dt * 9; while (acc > 1) { acc--; bead(); bead(); }
    if (Math.random() < S.rain * dt * 7 && drops.length < 90) drops.push({ x: R(0, GW), y: R(-10, GH * .85), r: R(3, 7.5), v: 0, last: 0 });
    for (const d of drops) { if (d.r < 1.6) continue;
      if (d.r > 5.4 && Math.random() < dt * (d.v > 0 ? 2.5 : .28) * (d.r / 6)) d.v = R(40, 210) * (d.r / 7);
      if (Math.random() < dt * 1.1) d.v *= .12;
      if (d.v > 1) {
        d.y += d.v * dt; d.x += Math.sin(d.y * .06 + d.r * 9) * dt * 9; d.r -= dt * d.v * .0042;
        sc.globalCompositeOperation = 'destination-out'; sc.beginPath(); sc.ellipse(d.x, d.y - d.r * .5, d.r * .8, d.r * 1.7, 0, 0, 7); sc.fill(); sc.globalCompositeOperation = 'source-over';
        if (d.y - d.last > R(9, 26)) { d.last = d.y; const r = d.r * R(.18, .4); sc.drawImage(sprite, d.x - r + R(-1, 1), d.y - d.r * 2 - r, r * 2, r * 2.4); }
        for (const o of drops) if (o !== d && o.r && Math.abs(o.x - d.x) < d.r + o.r * .5 && Math.abs(o.y - d.y) < d.r + o.r) { d.r = Math.min(11, Math.sqrt(d.r * d.r + o.r * o.r * .5)); o.r = 0; }
      } else if (S.rain > .2) d.r += dt * .05;
    }
    drops = drops.filter(d => d.r > 1.6 && d.y < GH + 20);
    rc.clearRect(0, 0, GW, GH); rc.drawImage(small, 0, 0);
    for (const d of drops) { const s = 1 + Math.min(.9, d.v * .006); rc.drawImage(sprite, d.x - d.r, d.y - d.r * s, d.r * 2, d.r * 2 * s); }
  }

  /* ---------- fireworks from real footage ---------- */
  const skyC = Object.assign(document.createElement('canvas'), { width: 420, height: 420 }), kc = skyC.getContext('2d');
  /* sheet, first frame, frames used, seconds, where the burst starts in its cell */
  const FW = [['fw4', 0, 34, 2.7, .62, .55], ['fw2', 0, 46, 2.3, .64, .52], ['fw1', 2, 40, 3.6, .5, .56]]; const sheets = {}; let shells = [], skyDirty = false;
  const COLORS = [null, '#ffb84d', '#ff5a86', '#7fb2ff', '#c98bff', '#6fe6c0'], GLOW = [[1, .7, .4], [1, .68, .3], [1, .35, .5], [.45, .65, 1], [.75, .5, 1], [.4, .9, .7]];
  const cell = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), cc = cell.getContext('2d');
  function firework(x = R(.12, .88), y = R(.14, .5), big = R(.7, 1.1), late = 0) { if (shells.length > 8) return; const r = Math.random(), k = r < .5 ? 0 : r < .86 ? 1 : 2; shells.push({ k, x, y, s: big * [350, 330, 380][k], t: -.6 - late, c: k === 2 ? 0 : Math.random() * 6 | 0, rot: k === 0 ? R(-.35, .35) : R(0, 6) }); }
  function skyStep(dt) {
    S.flash = S.flash.map(v => v * Math.exp(-dt * 2.2));
    if (!shells.length && !skyDirty) return false;
    kc.globalCompositeOperation = 'source-over'; kc.globalAlpha = 1; kc.fillStyle = '#000'; kc.fillRect(0, 0, 420, 420); kc.globalCompositeOperation = 'lighter'; skyDirty = shells.length > 0;
    shells = shells.filter(f => { const was = f.t; f.t += dt; const [n, first, N, len, ox, oy] = FW[f.k], im = sheets[n]; if (f.t < -.6) return true;
      if (f.t < 0) { const p = 1 + f.t / .6, X = f.x * 420, Y = 420 + (f.y * 420 - 420) * (1 - (1 - p) ** 2), L = 34 * (1.1 - p), g = kc.createLinearGradient(X, Y, X, Y + L); g.addColorStop(0, 'rgba(255,220,160,.8)'); g.addColorStop(1, 'rgba(255,140,50,0)'); kc.fillStyle = g; kc.fillRect(X - .7, Y, 1.4, L); return true; }
      if (was < 0) { f.pop?.(); S.flash = S.flash.map((v, i) => Math.min(.62, v + GLOW[f.c][i] * .34)); }
      const p = f.t / len, fr = first + (p * N | 0); if (p >= 1 || !im) return false;
      cc.globalCompositeOperation = 'source-over'; cc.globalAlpha = 1; cc.drawImage(im, fr % 8 * 256, (fr / 8 | 0) * 256, 256, 256, 0, 0, 256, 256);
      if (f.c) { cc.globalCompositeOperation = 'color'; cc.globalAlpha = .8; cc.fillStyle = COLORS[f.c]; cc.fillRect(0, 0, 256, 256); }
      kc.save(); kc.translate(f.x * 420, f.y * 420 + p * p * 16); kc.rotate(f.rot); const q = f.s / 256; kc.beginPath(); kc.arc(0, 0, f.s * Math.min(.6, .13 + 1.5 * p ** .75), 0, 7); kc.clip();
      kc.globalAlpha = Math.min(1, (1 - p) * 3); kc.drawImage(cell, -ox * f.s, -oy * f.s, 256 * q, 256 * q); kc.restore(); return true; });
    return true;
  }

  /* ---------- shader ---------- */
  const VS = `#version 300 es
  in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; out vec4 o;
  uniform sampler2D uA,uB,uC,uMask,uRainT,uSky,uFlame;
  uniform vec2 uRes; uniform vec4 uRA,uRB,uRC; uniform vec3 uMix,uTint,uFlash; uniform float uD;
  uniform float uT,uFire,uWin,uPower,uLevel,uExp,uRain,uBlur,uBeam,uParty,uDim,uCalm;
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float flick(float k){ return .82+.18*n(vec2(uT*3.1+k,k))+.14*(n(vec2(uT*9.+k,3.))-.5); }
  vec2 mir(vec2 u){ return abs(mod(u+1.,2.)-1.); }
  float box(vec2 u,vec4 r,float s){ vec2 a=smoothstep(r.xy-s,r.xy+s,u)*(1.-smoothstep(r.zw-s,r.zw+s,u)); return a.x*a.y; }
  vec3 plate(sampler2D t,vec2 u,float l){ return textureLod(t,mir(u),l).rgb; }
  float luma(vec3 c){ return dot(c,vec3(.3,.55,.15)); }
  /* what is outside, seen through the wet glass */
  vec3 outside(sampler2D t,vec2 u,vec4 w,float mx,float base,float str){
    vec2 g=(u-w.xy)/(w.zw-w.xy); vec4 d=texture(uRainT,vec2(g.x,g.y));
    float a=smoothstep(.35,.75,d.a); vec2 off=(d.rg-.5)*a; float thick=d.b*a;
    vec2 q=u-off*vec2(.17,.12)*str; q=clamp(q,w.xy+.004,w.zw-.004);
    float mull=mx; if(abs(q.x-mull)<.017) q.x=mull+sign(u.x-mull)*.018;
    float l=mix(base+1.7*uRain,base+.4,a);
    vec3 c=textureLod(t,q,l).rgb;
    float hot=smoothstep(.42,.8,max(c.r,c.b)*step(.52,g.y)); float z=n(q*vec2(48.,85.)+3.)*16.;
    c*=1.+hot*.55*(.7*sin(uT*1.7+z)+.3*sin(uT*3.7+z*1.6))*(1.-uCalm*.8);
    vec2 sg=(q-w.xy)/(w.zw-w.xy); float sky=textureLod(uMask,vec2((q.x+(str<.6?1.:0.))*.5,q.y),0.).g;
    vec3 f=texture(uSky,vec2(sg.x,sg.y*1.32)).rgb*step(sg.y,.757); 
    c+=f*sky*1.35; c+=uFlash*(.07*sky+luma(c)*.8)*(.4+.6*smoothstep(0.,.6,sg.y)+.3);
    float st=smoothstep(.965,1.,n(vec2(g.x*190.+g.y*9.,g.y*5.-uT*7.)))*.10+smoothstep(.97,1.,n(vec2(g.x*330.+g.y*14.,g.y*8.-uT*11.)))*.07; c+=st*uRain*vec3(.6,.72,1.)*(1.-a);
    float rim=smoothstep(.2,.9,length(off)*2.); c=mix(c,c*1.12+vec3(.03,.04,.06),a); c+=a*rim*smoothstep(-.1,-.75,(d.g-.5)*2.)*.18*vec3(.75,.85,1.); c*=1.-a*smoothstep(.45,1.,(d.g-.5)*2.)*.35;
    return c; }
  vec3 fairy(vec3 c,vec2 u,float k){ float b=smoothstep(.62,.92,c.r)*smoothstep(.35,.6,c.g)*(1.-smoothstep(.545,.555,u.y));
    float z=n(u*vec2(23.,41.)+7.)*14.; float tw=.5+.35*sin(uT*1.2+z)+.15*sin(uT*2.9+z*1.7); float pt=.5+.5*sin(uT*5.+z); return c*(1.+b*(mix(tw*.7-.25,pt*1.2-.4,uParty)*(1.-uCalm*.7)+uLevel*.9*k)); }
  float rays(vec2 d){ float a=atan(d.x,-d.y); float r=n(vec2(a*5.+uT*.22,uT*.15))*n(vec2(a*13.-uT*.35,4.)); return r*r*3.2; }
  vec3 roomA(vec2 u,float l){
    vec4 w=vec4(.582,.282,.889,.579); float gm=texture(uMask,vec2(.5+clamp(u.x,0.,1.)*.5,u.y)).r*step(0.,u.x)*step(u.x,1.);
    vec3 c=plate(uA,u,l); if(gm>.01) c=mix(c,outside(uA,u,w,.735,l,.55),gm);
    c=fairy(c,u,0.6); 
    float left=1.-smoothstep(.30,.62,u.x+.18*(u.y-.6)); float fl=flick(1.); 
    float lit=mix(mix(.10,1.,uWin),mix(.13,.62+.55*fl,uFire),left); 
    float d=distance(u*vec2(.5625,1.),vec2(.176*.5625,.68)); c*=lit; c+=c*vec3(1.6,.7,.22)*uFire*fl*exp(-d*4.2)*1.5;
    vec2 q=(u-vec2(.055,.535))/vec2(.25,.17); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&uFire>.01){ vec3 fc=vec3(0.); for(int i=0;i<2;i++){ float f=mod(uT*17.+float(i)*24.,48.); float wt=1.-abs(f-24.)/24.; float k=floor(f); vec2 cell=vec2(mod(k,8.),floor(k/8.)); vec2 uv=(cell+clamp(q,.01,.99))/vec2(8.,6.); fc+=textureLod(uFlame,uv,0.).rgb*wt; }
      float e=smoothstep(0.,.12,q.x)*smoothstep(1.,.88,q.x)*smoothstep(0.,.1,q.y)*smoothstep(1.,.93,q.y); c+=fc*fc*1.25*e*uFire; }
    float dg=box(u,vec4(.690,.570,.785,.592),.004); c*=1.-dg*(1.-max(uPower,.05)); 
    return c; }
  vec3 roomB(vec2 u,float l){
    vec4 w=vec4(.184,.127,.817,.558); float gm=texture(uMask,vec2(clamp(u.x,0.,1.)*.5,u.y)).r*step(0.,u.x)*step(u.x,1.);
    vec3 c=plate(uB,u,l); if(gm>.01) c=mix(c,outside(uB,u,w,.501,l,1.),gm);
    c=mix(fairy(c,u,1.),c,gm*(1.-smoothstep(.36,.40,u.y))); float fl=flick(1.);
    vec2 a=vec2(.5625,1.); float warm=(1.-gm)*uFire; c*=1.+warm*(fl-.85)*mix(1.1,.35,smoothstep(0.,1.,u.x)); 
    c+=(1.-gm)*c*uFlash*1.1*smoothstep(.75,.1,u.y);
    float dg=box(u,vec4(.335,.710,.664,.768),.006); c*=1.-dg*(1.-max(uPower,.04)); c+=vec3(1.,.55,.18)*uPower*exp(-length((u-vec2(.5,.74))*a*vec2(1.,1.6))*9.)*.10;
    float cl=box(u,vec4(.21,.592,.793,.697),.006); vec2 d=(u-vec2(.501,.645))*a; float len=length(d);
    c+=c*uTint*cl*uLevel*(2.6*exp(-len*5.)); 
    float up=smoothstep(.06,-.28,d.y); c+=uTint*uBeam*(uLevel*.95+.05)*(exp(-len*4.2)*.34+rays(d)*exp(-len*2.1)*.85*up)*(1.-cl*.6);
    return c; }
  vec3 roomC(vec2 u,float l){ if(u.y<.07) u.y=.14-u.y;
    vec2 a=vec2(.5625,1.); vec2 ce=vec2(.5,.19); vec2 d=(u-ce)*a; float len=length(d); float cl=1.-smoothstep(.385,.392,u.y);
    vec2 v=u; v-=d*cl*uLevel*.014*sin(len*46.-uT*20.); vec3 c=plate(uC,v,l);
    float dg=box(u,vec4(.066,.445,.937,.598),.006); c*=mix(1.,mix(.045,1.,uPower),dg); float spill=exp(-max(0.,abs(u.y-.52)-.07)*11.); c*=mix(mix(1.,.45,spill*(1.-dg)),1.,uPower);
    c*=.62+.42*flick(2.)*mix(1.,.8,u.x); c+=c*uTint*cl*uLevel*2.4*exp(-len*3.); c+=uTint*uLevel*.10*exp(-len*3.)*uBeam; return c; }
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uD; vec2 s=uRes/uD; vec3 c=vec3(0.);
    float l=uBlur*4.5;
    if(uMix.x>.002){ vec2 u=(px-uRA.xy)/uRA.zw; float e=max(max(-u.x,u.x-1.),0.); c+=uMix.x*roomA(u,max(l,min(5.,e*30.)))*exp(-e*4.5); }
    if(uMix.y>.002){ vec2 u=(px-uRB.xy)/uRB.zw; float e=max(max(-u.x,u.x-1.),0.); c+=uMix.y*roomB(u,max(l,min(5.,e*30.)))*exp(-e*6.5); }
    if(uMix.z>.002){ vec2 u=(px-uRC.xy)/uRC.zw; float e=max(max(-u.x,u.x-1.),0.); c+=uMix.z*roomC(u,max(l,min(5.,e*30.)))*exp(-e*10.); }
    c*=uExp*uDim; vec2 q=px/s-.5; c*=1.-dot(q,q)*.75; c=max(c,0.); c=mix(c,.72+.28*(1.-exp(-(c-.72)/.28)),step(.72,c)); c=mix(c,c*c*(3.-2.*c),.18); c+=(h(px+fract(uT)*61.)-.5)*.022*min(1.,uExp*2.);
    o=vec4(c,1.); }`;
  let U = {}, tex = {};
  function mk(src, mip, unit) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  function up(unit, src) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[unit]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); }
  async function start(img) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const N = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); for (let i = 0; i < N; i++) { const u = gl.getActiveUniform(P, i).name; U[u] = gl.getUniformLocation(P, u); }
    const [a, b, c, m, fire] = await Promise.all(['wide', 'room', 'close', 'mask', 'fire'].map(img));
    [['uA', a, 1], ['uB', b, 1], ['uC', c, 1], ['uMask', m, 0], ['uRainT', rainC, 0], ['uSky', skyC, 0], ['uFlame', fire, 0]].forEach(([u, s, mip], i) => { tex[i] = mk(s, mip, i); gl.uniform1i(U[u], i); });
    FW.forEach(([n]) => img(n).then(i => sheets[n] = i).catch(() => {}));
    size(); ok = true; requestAnimationFrame(frame);
  }
  let quality = 1, slow = 0;
  function size() { W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.5) * quality; cv.width = W * D | 0; cv.height = H * D | 0; gl.viewport(0, 0, cv.width, cv.height); Scene.onplace?.(); }
  let last = 0, odd = 0; const ticks = [];
  function frame(now) {
    requestAnimationFrame(frame); const real = Math.min(.5, (now - last) / 1000); let dt = Math.min(.05, real); if (now - last > 34 && now - last < 200) { if (++slow > 150 && quality > .75) { quality -= .15; slow = 0; size(); } } else slow = Math.max(0, slow - .5); last = now; T += dt;
    for (const f of [...ticks]) f(real, T); Scene.fps = Scene.fps * .95 + .05 / Math.max(.001, real);
    const M = weights(); if (M[2] < .99 && (odd ^= 1)) { rainStep(dt * 2); up(4, rainC); }
    if (skyStep(real)) up(5, skyC);
    const f1 = (n, v) => gl.uniform1f(U[n], v);
    gl.uniform2f(U.uRes, cv.width, cv.height); f1('uD', D); gl.uniform4f(U.uRA, ...placed('a')); gl.uniform4f(U.uRB, ...placed('b')); gl.uniform4f(U.uRC, ...placed('c'));
    gl.uniform3f(U.uMix, ...M); gl.uniform3f(U.uTint, ...S.tint); gl.uniform3f(U.uFlash, ...S.flash);
    f1('uT', T % 1000); f1('uFire', S.fire); f1('uWin', S.win); f1('uPower', S.power); f1('uLevel', S.level); f1('uExp', S.exp); f1('uRain', S.rain); f1('uBlur', S.blur); f1('uBeam', S.beam); f1('uParty', S.party); f1('uDim', S.dim); f1('uCalm', calm ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); Scene.onplace?.();
  }
  /* smooth changes; a newer change to the same value replaces the older one */
  const tw = new Map();
  function to(obj, vals, ms = 900, ease = p => p * p * (3 - 2 * p)) {
    return new Promise(done => { const from = {}, id = {}; for (const k in vals) { from[k] = Array.isArray(obj[k]) ? [...obj[k]] : obj[k]; const m = tw.get(obj) || tw.set(obj, {}).get(obj); m[k] = id; }
      let t = 0; const f = dt => { t += dt * 1000; const p = Math.min(1, ms ? t / ms : 1), e = ease(p); for (const k in vals) if (tw.get(obj)[k] === id) obj[k] = Array.isArray(vals[k]) ? vals[k].map((v, i) => from[k][i] + (v - from[k][i]) * e) : from[k] + (vals[k] - from[k]) * e; if (p === 1) { ticks.splice(ticks.indexOf(f), 1); done(); } }; ticks.push(f); });
  }
  addEventListener('resize', () => ok && size());
  return { S, cam, to, start, placed, rect, firework, ticks, calm, get W() { return W; }, get H() { return H; }, get T() { return T; }, onplace: null, fps: 60 };
})();
