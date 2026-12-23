// The threads behind Flow Plan. Every strand is a piece of work; its colour is a department.
// "comb"   : strands right of the gate are tangled, strands left of it run in clean lanes.
// "tunnel" : the camera rides the strands through five gates; each gate removes some tangle.
// "shield" : the strands wrap into a sphere that stops incoming sparks before they reach the core.
import * as T from './three/three.module.js';

export const COLORS = ['#dc917f', '#dbc08c', '#86bba8', '#7f9fce', '#ab95c9'];
const BG = 0x10121b, GATES = 5, GATE_GAP = 11, FIRST_GATE = -8, CAM_Z = 10;

const shared = /* glsl */`
uniform float uTime, uGate, uMode, uPx, uFrom;
uniform vec2 uHalf, uLevel, uAmp;
uniform vec3 uColors[5];
attribute vec4 aStrand; // department, lane (-.5...5), two random seeds
varying float vSide, vT, vMess, vSeed, vFade, vShift;
varying vec3 vColor;

float wob(float t, float f, float p){ return sin(t*f + p) * .62 + sin(t*(f*1.73 + 1.1) - p*1.7) * .38; }

vec2 path(float z){ return vec2(sin(z*.085)*2.2, cos(z*.07)*1.1); }

vec4 comb(float t){
  float x = (t*2. - 1.) * uHalf.x * 1.15;
  float m = smoothstep(uGate, uGate + uHalf.x*.95, x);
  float d = aStrand.x, a = aStrand.z*6.283, b = aStrand.w*6.283, s = uTime*.16;
  float lane = (2. - d)*.36 + aStrand.y*.25;
  float y = uLevel.x + lane + sin(x*.55 - uTime*.3 + d*.3)*.15;
  vec3 knot = vec3(
    wob(t, 11. + aStrand.z*13., a + s)*uAmp.x,
    uLevel.y + wob(t, 10. + aStrand.w*15., b - s)*uAmp.y,
    wob(t, 9. + aStrand.z*9., a*1.3 + s)*1.5);
  return vec4(x + knot.x*m, mix(y, knot.y, m), knot.z*m, m);
}

vec4 tunnel(float t){
  float z = uFrom - t*58.; // only the stretch ahead of the camera is drawn
  float m = 1.;
  for(int i=0;i<${GATES};i++) m -= ${(1 / GATES).toFixed(3)} * smoothstep(0., 3., ${(FIRST_GATE + 5).toFixed(1)} - float(i)*${GATE_GAP.toFixed(1)} - z);
  float ang = (aStrand.x + aStrand.y*.82 + .5)/5.*6.283 + z*.035;
  float a = aStrand.z*6.283, b = aStrand.w*6.283, s = uTime*.2;
  float r = 2.15 + m*wob(z, .5 + aStrand.z*.55, a + s)*1.1;
  ang += m*wob(z, .4 + aStrand.w*.5, b - s)*.95;
  return vec4(path(z) + vec2(cos(ang), sin(ang))*r, z, m);
}

vec4 shield(float t){
  float a = aStrand.z*6.283, c = aStrand.w*2. - 1., s = sqrt(1. - c*c);
  vec3 n = vec3(s*cos(a), c, s*sin(a));
  vec3 e1 = normalize(cross(n, abs(c) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), e2 = cross(n, e1);
  float th = t*6.3 + uTime*.06, spin = uTime*.09;
  vec3 p = (e1*cos(th) + e2*sin(th)) * (2. + aStrand.y*.16 + .03*sin(th*3. + uTime));
  p.xz = mat2(cos(spin), sin(spin), -sin(spin), cos(spin))*p.xz;
  return vec4(p, .55);
}

vec4 strand(float t){ return uMode < .5 ? comb(t) : uMode < 1.5 ? tunnel(t) : shield(t); }

void main(){
  float t = position.x, e = .0022;
  vec4 p = strand(t);
  vec3 v = (modelViewMatrix*vec4(p.xyz, 1.)).xyz;
  vec3 n = (modelViewMatrix*vec4(strand(t + e).xyz, 1.)).xyz;
  vec3 side = cross(n - v, v);
  side /= max(length(side), 1e-5);
  float dist = max(-v.z, .01);
  float px = uMode < .5 ? 1.15 : 1.5;
  v += side * position.y * px * dist * uPx;
  vSide = position.y; vT = t; vMess = p.w; vSeed = aStrand.z; vShift = uMode < .5 ? 0. : -uFrom*4./58.;
  vColor = uColors[int(aStrand.x + .5)];
  vFade = uMode < .5 ? 1. : uMode > 1.5 ? smoothstep(9.8, 5.4, dist)*.85 + .15 : exp(-dist*.05) * smoothstep(.4, 2.6, dist) * 1.25;
  gl_Position = projectionMatrix*vec4(v, 1.);
}`;

const frag = /* glsl */`
uniform float uTime, uMode, uDim, uInk, uVeil;
uniform vec2 uRes;
varying float vSide, vT, vMess, vSeed, vFade, vShift;
varying vec3 vColor;
void main(){
  float edge = 1. - vSide*vSide;
  float phase = fract(vT*(uMode < .5 ? 1.6 : 4.) + vShift - uTime*.22 + vSeed*7.);
  float pulse = pow(phase, 22.) * (1. - vMess);
  float a = mix(uInk, .27, vMess) * edge * vFade;
  // Keep the threads quiet underneath the headline.
  vec2 uv = gl_FragCoord.xy / uRes;
  float quiet = uMode < .5 ? smoothstep(.62, .42, uv.x) * smoothstep(.3, .44, uv.y) : smoothstep(.56, .36, uv.x);
  a *= (1. - uDim * quiet) * uVeil;
  gl_FragColor = vec4(mix(vColor, vec3(1.), pulse*.55) * a * (1. + pulse*2.2), 1.);
}`;

const starVert = /* glsl */`
uniform float uTime, uSize;
attribute vec2 aStar; // size, twinkle seed
varying float vGlow;
void main(){
  vec4 v = modelViewMatrix*vec4(position, 1.);
  float d = max(-v.z, .1);
  vGlow = (.55 + .45*sin(uTime*(.4 + aStar.y) + aStar.y*40.)) * smoothstep(1., 6., d) * (1. - smoothstep(30., 95., d));
  gl_PointSize = max(uSize*aStar.x*(1. + 14./d), 1.);
  gl_Position = projectionMatrix*v;
}`;
const starFrag = /* glsl */`
varying float vGlow;
void main(){
  float r = length(gl_PointCoord - .5)*2.;
  gl_FragColor = vec4(vec3(.82, .86, 1.) * pow(max(0., 1. - r), 1.8) * vGlow, 1.);
}`;

const sparkVert = /* glsl */`
uniform float uTime, uSize;
attribute float aSeed;
varying float vGlow, vHit;
void main(){
  float k = fract(uTime*(.07 + aSeed*.05) + aSeed*17.);
  float hit = smoothstep(.8, .82, k);
  float r = mix(8.5, 2.12, min(k/.8, 1.));
  vHit = hit;
  vGlow = smoothstep(0., .25, k) * (1. - smoothstep(.82, 1., k));
  vec4 v = modelViewMatrix*vec4(position*r, 1.);
  gl_PointSize = uSize*(9. + hit*(k - .8)*90.);
  gl_Position = projectionMatrix*v;
}`;
const sparkFrag = /* glsl */`
varying float vGlow, vHit;
void main(){
  float r = length(gl_PointCoord - .5)*2.;
  float dot_ = pow(max(0., 1. - r), 1.6), ring = smoothstep(.18, 0., abs(r - .78))*.5;
  gl_FragColor = vec4(vec3(1., .56, .45) * mix(dot_*2., ring, vHit) * vGlow, 1.);
}`;

const pathAt = z => [Math.sin(z * .085) * 2.2, Math.cos(z * .07) * 1.1];
const ease = (a, b, k) => a + (b - a) * k;

export function createFlow(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(BG, 1);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(35, 1, .1, 120);

  const SEG = 300, perDept = Math.min(innerWidth, innerHeight) < 600 ? 34 : 42;
  const geo = new T.InstancedBufferGeometry(), pos = [], idx = [], inst = [];
  for (let i = 0; i <= SEG; i++) {
    pos.push(i / SEG, -1, 0, i / SEG, 1, 0);
    if (i < SEG) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  // Interleave departments so dropping instances on slow machines thins every colour evenly.
  const golden = .61803398875, hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  for (let l = 0; l < perDept; l++) for (let d = 0; d < 5; d++) {
    const lane = (l * golden) % 1 - .5;
    inst.push(d, lane, hash(l * 5 + d + 1), hash(l * 5 + d + 501));
  }
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute('aStrand', new T.InstancedBufferAttribute(new Float32Array(inst), 4));
  geo.setIndex(idx);
  geo.instanceCount = perDept * 5;

  const hex = c => new T.Vector3(...[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255));
  const u = {
    uTime: { value: 0 }, uGate: { value: 0 }, uMode: { value: 0 }, uPx: { value: .001 }, uFrom: { value: 0 }, uInk: { value: .5 }, uVeil: { value: 1 }, uDim: { value: 0 },
    uHalf: { value: new T.Vector2(5, 3) }, uLevel: { value: new T.Vector2() }, uAmp: { value: new T.Vector2() },
    uRes: { value: new T.Vector2(1, 1) }, uColors: { value: COLORS.map(hex) },
  };
  const threads = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: u, vertexShader: shared, fragmentShader: frag, side: T.DoubleSide,
    blending: T.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false,
  }));
  threads.frustumCulled = false;
  scene.add(threads);

  const starPos = [], starData = [];
  for (let i = 0; i < 900; i++) {
    const a = hash(i + 2001) * 6.283, r = 5 + Math.sqrt(hash(i + 4001)) * 34;
    starPos.push(Math.cos(a) * r, Math.sin(a) * r * .8, 6 - hash(i + 6001) * 118);
    starData.push(1 + Math.pow(hash(i + 8001), 5) * 3, hash(i + 9001));
  }
  const starGeo = new T.BufferGeometry(), starU = { uTime: u.uTime, uSize: { value: 2 } };
  starGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(starPos), 3));
  starGeo.setAttribute('aStar', new T.BufferAttribute(new Float32Array(starData), 2));
  const stars = new T.Points(starGeo, new T.ShaderMaterial({
    uniforms: starU, vertexShader: starVert, fragmentShader: starFrag,
    blending: T.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false,
  }));
  stars.frustumCulled = false;
  scene.add(stars);

  const rings = new T.Group();
  const gates = Array.from({ length: GATES }, (_, i) => {
    const z = FIRST_GATE - i * GATE_GAP, [x, y] = pathAt(z), g = new T.Group();
    const mat = r => new T.MeshBasicMaterial({ color: new T.Color(COLORS[i]), transparent: true, opacity: r, blending: T.AdditiveBlending, depthWrite: false });
    g.add(new T.Mesh(new T.TorusGeometry(2.62, .035, 10, 160), mat(1)));
    g.add(new T.Mesh(new T.TorusGeometry(2.62, .13, 10, 160), mat(.16)));
    g.add(new T.Mesh(new T.TorusGeometry(2.9, .012, 8, 160), mat(.5)));
    g.position.set(x, y, z);
    const [nx, ny] = pathAt(z - 1);
    g.lookAt(nx, ny, z - 1);
    rings.add(g);
    return g;
  });
  scene.add(rings);

  const guard = new T.Group(), sparkPos = [], sparkSeed = [];
  for (let i = 0; i < 80; i++) {
    const a = hash(i + 301) * 6.283, c = hash(i + 501) * 2 - 1, s = Math.sqrt(1 - c * c);
    sparkPos.push(s * Math.cos(a), c, s * Math.sin(a)); sparkSeed.push(hash(i + 701));
  }
  const sparkGeo = new T.BufferGeometry();
  sparkGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(sparkPos), 3));
  sparkGeo.setAttribute('aSeed', new T.BufferAttribute(new Float32Array(sparkSeed), 1));
  const sparks = new T.Points(sparkGeo, new T.ShaderMaterial({
    uniforms: starU, vertexShader: sparkVert, fragmentShader: sparkFrag,
    blending: T.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false,
  }));
  sparks.frustumCulled = false;
  const core = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(.62, 1)),
    new T.LineBasicMaterial({ color: 0xf2f3ff, transparent: true, opacity: .75 }));
  guard.add(sparks, core);
  scene.add(guard);

  let w = 0, h = 0, ratio = Math.min(devicePixelRatio || 1, 2), wide = true;
  const drift = { x: 0, y: 0, tx: 0, ty: 0 };

  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    if (!w || !h) return;
    wide = w / h > 1;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(u.uRes.value);
    starU.uSize.value = 1.7 * ratio;
  }

  // view: { mode: 'comb'|'tunnel'|'shield', gate, level, step, veil, dim, time, still }
  function render(s) {
    if (!w || !h) return;
    const tunnel = s.mode === 'tunnel', shield = s.mode === 'shield';
    drift.x = ease(drift.x, s.still ? 0 : drift.tx, .05);
    drift.y = ease(drift.y, s.still ? 0 : drift.ty, .05);
    camera.fov = tunnel ? (wide ? 58 : 82) : shield ? (wide ? 42 : 62) : 35;
    camera.aspect = w / h;
    const tan = Math.tan(camera.fov * Math.PI / 360);
    u.uPx.value = tan * 2 / h; const cam = s.cam || {}, shift = s.shift ?? -.23;
    u.uColors.value.forEach((v, i) => v.copy(hex(COLORS[i])).lerp(hex('#d8705f'), (s.tint || 0) * .8));
    u.uMode.value = tunnel ? 1 : shield ? 2 : 0;
    u.uVeil.value = s.veil ?? 1;
    guard.visible = shield;
    u.uTime.value = s.time;
    u.uDim.value = s.dim ?? 0;
    rings.visible = tunnel;
    stars.rotation.z = s.time * .006;
    if (tunnel) {
      const z = FIRST_GATE + 7.2 - s.step * GATE_GAP, [x, y] = pathAt(z), [ax, ay] = pathAt(z - 9);
      u.uFrom.value = z + 2;
      u.uInk.value = .5;
      camera.position.set(x + drift.x * .35, y + drift.y * .25, z);
      camera.lookAt(ax, ay, z - 9);
      camera.setViewOffset(w, h, w * shift, wide ? 0 : h * .2, w, h);
      gates.forEach((g, i) => {
        const near = Math.max(0, 1 - Math.abs(i - s.step));
        g.scale.setScalar(1 + near * .04 * Math.sin(s.time * 1.6));
        g.children[0].material.opacity = .22 + near * .5;
        g.children[1].material.opacity = .04 + near * .1;
      });
    } else if (shield) {
      camera.position.set(drift.x * .8, drift.y * .5, 8.4 - s.step * .55);
      camera.lookAt(0, 0, 0);
      camera.setViewOffset(w, h, w * shift, wide ? 0 : h * .22, w, h);
      core.rotation.set(s.time * .1, s.time * .16, 0);
      u.uInk.value = .4;
    } else {
      camera.clearViewOffset();
      const hy = tan * CAM_Z, hx = hy * camera.aspect;
      // Overlapping threads add up to white, so use less light when a lane is crowded.
      const crowd = geo.instanceCount / 5 * 2.3 / (.25 / (2 * hy) * h);
      u.uInk.value = .5 * Math.min(1, 1.9 / crowd);
      u.uHalf.value.set(hx, hy);
      u.uGate.value = (s.gate * 2 - 1) * hx;
      u.uLevel.value.set(hy * s.level, wide ? hy * (s.level * .45) : hy * s.level);
      u.uAmp.value.set(Math.min(hx * .42, 2.1), wide ? hy * .82 : hy * .36);
      camera.position.set(drift.x * .5, drift.y * .28, CAM_Z);
      camera.lookAt(0, 0, 0);
    }
    camera.position.x += cam.x || 0; camera.position.y += cam.y || 0; camera.position.z += cam.z || 0; camera.rotateZ(cam.roll || 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  return {
    resize, render, isWide: () => wide,
    point(x, y) { drift.tx = x; drift.ty = y; },
    // Called when frames run slow: first drop resolution, then thread count.
    lighten() {
      if (ratio > 1) { ratio = Math.max(1, ratio - .5); resize(); return true; }
      if (geo.instanceCount > 100) { geo.instanceCount = Math.max(100, Math.round(geo.instanceCount * .6 / 5) * 5); return true; }
      return false;
    },
  };
}
