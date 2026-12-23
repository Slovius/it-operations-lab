import * as T from './three/three.module.js';
const BG = 0x10121b, hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
const C = ['#dc917f', '#dbc08c', '#86bba8', '#7f9fce', '#ab95c9'].map(c => new T.Color().setStyle(c, T.LinearSRGBColorSpace));
const vert = `attribute float aLit, aSeed; attribute vec3 aCol; varying vec3 vP, vN, vS, vCol; varying float vLit, vSeed, vD; varying vec3 vC;
void main(){ vS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
 vP = position*vS; vN = normal; vLit = aLit; vSeed = aSeed; vCol = aCol; vC = instanceMatrix[3].xyz;
 vec4 v = modelViewMatrix*instanceMatrix*vec4(position,1.); vD = -v.z; gl_Position = projectionMatrix*v; }`;
const common = `uniform float uP,uTime,uFog; varying vec3 vP,vN,vS,vCol,vC; varying float vLit,vSeed,vD;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
vec3 fog(vec3 c){ return mix(vec3(.0627,.0706,.1059), c, exp(-vD*uFog)); }`;
const towerFrag = common + `
void main(){
  vec3 base = vec3(.15,.168,.245)*(vN.y > .5 ? 1.5 : abs(vN.x) > .5 ? .75 : 1.);
  float y = vP.y + vS.y*.5, on = vLit*smoothstep(vSeed*.75, vSeed*.75 + .2, uP);
  if (vN.y < .5) {
    vec2 q = vec2((abs(vN.x) > .5 ? vP.z : vP.x)/.2 + 40., y/.3), id = floor(q), f = fract(q);
    vec2 fw = fwidth(q); float w = smoothstep(.2-fw.x,.2+fw.x,f.x)*smoothstep(.8+fw.x,.8-fw.x,f.x)*smoothstep(.25-fw.y,.25+fw.y,f.y)*smoothstep(.75+fw.y,.75-fw.y,f.y);
    w = mix(w, .3, clamp(max(fw.x,fw.y)*.9, 0., 1.));
    float r = h(id + floor(vSeed*997.+.5)*.091 + floor(vN.xz+.5)*7.);
    float lit = step(.3, r)*on*(.75 + .25*sin(uTime*.8 + r*40.));
    base += w*(vec3(.06,.068,.1) + lit*mix(vCol, vec3(1.,.93,.8), .35)*1.25);
    base += on*vCol*.12*exp(-y*.5);
  } else base += on*vCol*.35;
  gl_FragColor = vec4(fog(base),1.);
}`;
const pcFrag = common + `uniform float uWave, uOdd;
void main(){
  vec3 c = vec3(.24,.265,.36)*(vN.y > .5 ? 1.5 : 1.);
  if (vSeed > -.5 && vN.z > .5) {
    vec2 q = vP.xy/vS.xy + .5; float in_ = step(.035,q.x)*step(q.x,.965)*step(.055,q.y)*step(q.y,.945);
    float pass = exp(-pow((vC.z*-.8 + vC.x*.25 - uWave)*.55, 2.));
    vec2 fw = fwidth(vP.xy/vS.xy); float ry = q.y*8., fy = fract(ry), ay = fw.y*8.;
    float len = .12 + .55*h(vec2(floor(ry), floor(vSeed*997.+.5)*.05));
    float rows = smoothstep(.38-ay,.38+ay,fy)*smoothstep(1.,1.-ay*2.,fy)*smoothstep(len+fw.x,len-fw.x,q.x)*smoothstep(.09-fw.x,.09+fw.x,q.x)*step(1.,ry)*step(ry,7.);
    vec3 s = vec3(.17,.215,.32) + rows*vec3(.34,.42,.56) + pass*vec3(.42,.56,.8);
    if (vLit > .5) { vec3 bad = vec3(.86,.45,.37), ok = vec3(.45,.78,.66); vec3 k = mix(bad, ok, clamp(uOdd-1.,0.,1.)); s = mix(s, k*(.75 + .25*sin(uTime*5.)*step(uOdd,1.)) + rows*.25, clamp(uOdd,0.,1.)); }
    c = mix(c, s, in_);
  }
  gl_FragColor = vec4(fog(c),1.);
}`;
export function createWorld(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  renderer.setClearColor(new T.Color().setStyle('#10121b', T.LinearSRGBColorSpace), 1); renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false);
  const cam = new T.PerspectiveCamera(36, 16 / 9, .1, 200), scene = new T.Scene();
  const m4 = new T.Matrix4(), q = new T.Quaternion();
  function inst(items, frag, fog, extra = {}) {
    const g = new T.BoxGeometry(1, 1, 1), n = items.length;
    const mat = new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { uP: { value: 0 }, uTime: { value: 0 }, uFog: { value: fog }, ...extra } });
    const mesh = new T.InstancedMesh(g, mat, n);
    const lit = [], seed = [], col = [];
    items.forEach((o, i) => { mesh.setMatrixAt(i, m4.compose(new T.Vector3(...o.p), q, new T.Vector3(...o.s))); lit.push(o.lit ? 1 : 0); seed.push(o.seed); col.push(o.col.r, o.col.g, o.col.b); });
    g.setAttribute('aLit', new T.InstancedBufferAttribute(new Float32Array(lit), 1)); g.setAttribute('aSeed', new T.InstancedBufferAttribute(new Float32Array(seed), 1)); g.setAttribute('aCol', new T.InstancedBufferAttribute(new Float32Array(col), 3));
    mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh); return mesh;
  }
  // Exactly 100 towers a block, `on` of them lit.
  function block(ox, on, lo, hi, salt) {
    const order = Array.from({ length: 100 }, (_, i) => i).sort((a, b) => hash(a + salt) - hash(b + salt)), lit = new Set(order.slice(0, on));
    return order.map((_, i) => { const h = lo + (hi - lo) * Math.pow(hash(i * 3 + salt + 7), 1.6);
      return { p: [ox + (i % 10 - 4.5) * 1.75 + (hash(i + salt * 2) - .5) * .4, h / 2, (Math.floor(i / 10) - 4.5) * 1.75], s: [1 + hash(i + 9 + salt) * .3, h, 1 + hash(i + 77 + salt) * .3], lit: lit.has(i), seed: hash(i + salt * 5 + 31), col: C[Math.floor(hash(i + salt + 55) * 5)] }; });
  }
  const mixed = inst(block(0, 29, .9, 5.5, 11), towerFrag, .016), pair = inst([...block(-11.5, 23, .6, 1.7, 23), ...block(11.5, 70, 2.6, 7.5, 41)], towerFrag, .013);
  const pcs = [], grey = C[3];
  for (let r = 0; r < 14; r++) { for (let c = 0; c < 15; c++) { const x = (c - 7) * 1.85, z = -r * 2.1; pcs.push({ p: [x, 1.32, z], s: [1.45, .88, .06], seed: hash(r * 15 + c), lit: r === 3 && c === 9, col: grey }, { p: [x, .78, z - .02], s: [.1, .3, .06], seed: -1, col: grey }); } pcs.push({ p: [0, .6, -r * 2.1 + .1], s: [28, .05, .85], seed: -1, col: grey }); }
  const office = inst(pcs, pcFrag, .036, { uWave: { value: -9 }, uOdd: { value: 0 } });
  // 850 points of light, one per hour saved
  const N = 850, pg = new T.BufferGeometry(), pos = new Float32Array(N * 3), cols = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const c = C[i % 5]; cols.set([c.r, c.g, c.b], i * 3); }
  pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('aCol', new T.BufferAttribute(cols, 3));
  const pts = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthTest: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 aCol; varying vec3 vCol; void main(){ vCol=aCol; vec4 v=modelViewMatrix*vec4(position,1.); gl_PointSize=150./-v.z; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec3 vCol; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4((vCol*(pow(max(0.,1.-r),1.5)*.7+smoothstep(.5,.2,r)*.8)+vec3(.25)*smoothstep(.3,.1,r)),1.); }` }));
  pts.frustumCulled = false; pts.visible = false; scene.add(pts);
  const shapes = {
    cloud: i => [(hash(i) - .5) * 16, (hash(i + 900) - .5) * 9, (hash(i + 1800) - .5) * 9],
    clock: (i, t) => { if (i < 560) { const a = i / 560 * 6.2832, r = 2.35 + (hash(i) - .5) * .07; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }
      if (i < 680) { const k = (i - 560) % 12, a = k / 12 * 6.2832, r = 1.95 + Math.floor((i - 560) / 12) * .026; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }
      const big = i < 780, a = Math.PI / 2 - t * (big ? .9 : .9 / 12) - (big ? 0 : 1.1), r = big ? (i - 680) / 100 * 1.72 : (i - 780) / 70 * 1.1; return [Math.cos(a) * r, Math.sin(a) * r, 0]; },
    rise: i => { const b = i % 7, H = .5 + Math.pow(b / 6, 1.7) * 3.9, k = Math.floor(i / 7), n = 122; const cx = k % 4, cy = Math.floor(k / 4); return [(b - 3) * .82 + (cx - 1.5) * .13, -2.2 + cy / (n / 4) * H, 0]; },
    lock: i => { if (i < 560) { const c = i % 28, r = Math.floor(i / 28); const x = (c - 13.5) * .115, y = -1.75 + r * .115; const key = Math.hypot(x, y + .55) < .26 || (Math.abs(x) < .1 && y < -.55 && y > -1.15); return key ? [x * 1.0, y, -99] : [x, y, 0]; }
      const k = i - 560, a = k % 58 / 57 * 3.1416, r = .98 + Math.floor(k / 58) * .09; const y = Math.sin(a) * r * 1.12; return [Math.cos(a) * r, .62 + y, 0]; },
  };
  const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  return {
    render(s) {
      mixed.visible = s.kind === 'city'; pair.visible = s.kind === 'pair'; office.visible = s.kind === 'office'; pts.visible = s.kind === 'points';
      const mesh = { city: mixed, pair, office }[s.kind];
      if (mesh) { const u = mesh.material.uniforms; u.uTime.value = s.time; u.uP.value = s.p ?? 1; if (u.uWave) { u.uWave.value = s.wave; u.uOdd.value = s.odd; } }
      if (s.kind === 'points') { for (let i = 0; i < N; i++) { const k = smooth(s.p * 1.45 - hash(i + 5) * .45), a = shapes[s.from](i, s.time), b = shapes[s.to](i, s.time); for (let j = 0; j < 3; j++) { const arc = Math.sin(k * 3.1416) * (hash(i * 3 + j) - .5) * 1.6; pos[i * 3 + j] = a[j] + (b[j] - a[j]) * k + arc; } } pg.attributes.position.needsUpdate = true; }
      cam.fov = s.fov || 36; cam.position.set(...s.eye); cam.lookAt(...s.look); if (s.shift) cam.setViewOffset(1920, 1080, 1920 * s.shift, 0, 1920, 1080); else cam.clearViewOffset(); cam.updateProjectionMatrix();
      renderer.render(scene, cam);
    },
  };
}
