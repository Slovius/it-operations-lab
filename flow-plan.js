const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function el(tag, text, cls) { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- Scrollers: scroll position picks the step ---------- */
const stacked = matchMedia('(max-height: 540px)');
const go = top => scrollTo({ top, behavior: reduced.matches ? 'auto' : 'smooth' });
const scrollers = $$('.scroller').map(box => ({ box, steps: $$('.step', box), ticks: $$('.track button', box), now: -1 }));
function position({ box, steps }) {
  const r = box.getBoundingClientRect(), run = r.height - innerHeight;
  return run > 0 ? clamp(-r.top / run, 0, 1) * (steps.length - 1) : 0;
}
const stepTop = ({ box, steps }, i) => box.offsetTop + (box.offsetHeight - innerHeight) * i / (steps.length - 1);
function showStep(s) {
  const i = Math.round(position(s));
  if (i === s.now) return;
  s.now = i;
  s.steps.forEach((x, k) => x.classList.toggle('is-on', k === i));
  s.ticks.forEach((t, k) => { t.classList.toggle('is-done', k <= i); k === i ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current'); });
}
scrollers.forEach(s => s.ticks.forEach((t, i) => { t.onclick = () => go(stepTop(s, i)); }));
const onScroll = () => { scrollers.forEach(showStep); updatePager(); };
addEventListener('scroll', onScroll, { passive: true });

/* ---------- Presenting: arrow keys move one idea at a time ---------- */
const pager = $('#pager');
let presenting = false, target = null;
function stops() {
  return $$('[data-stop]').flatMap(b => {
    const s = !stacked.matches && scrollers.find(x => x.box === b);
    return s ? s.steps.map((_, i) => stepTop(s, i)) : [b.offsetTop];
  });
}
function nearest(list) {
  let best = 0;
  list.forEach((y, i) => { if (Math.abs(y - scrollY) < Math.abs(list[best] - scrollY)) best = i; });
  return best;
}
function updatePager() {
  if (!presenting) return;
  const list = stops(), i = nearest(list);
  if (target !== null && i === target) target = null;
  $('#pager-count').textContent = `${i + 1} of ${list.length}`;
  $('#prev').disabled = i === 0; $('#next').disabled = i === list.length - 1;
}
function move(d) {
  const list = stops();
  target = clamp((target ?? nearest(list)) + d, 0, list.length - 1);
  go(list[target]);
}
function present(on) {
  if (on === presenting) return;
  presenting = on; target = null; pager.hidden = !on;
  if (on) {
    root.requestFullscreen?.().catch(() => {});
    scrollTo({ top: 0, behavior: 'instant' });
    updatePager(); $('#next').focus({ preventScroll: true });
  } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
$$('[data-present]').forEach(b => b.onclick = () => present(true));
$('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1); $('#leave').onclick = () => present(false);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) present(false); });
addEventListener('wheel', () => { target = null; }, { passive: true });
addEventListener('keydown', ev => {
  if (!presenting || ev.altKey || ev.ctrlKey || ev.metaKey || ev.target.matches('input')) return;
  if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); move(1); }
  else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); move(-1); }
  else if (ev.key === 'Escape') present(false);
});

/* ---------- Entrances ---------- */
for (const h of $$('h1, .light h2, .end h2')) {
  const words = h.textContent.trim().split(/\s+/);
  h.replaceChildren(...words.flatMap((t, i) => { const s = el('span', t, 'w'); s.style.setProperty('--n', i); return i ? [' ', s] : [s]; }));
}
for (const s of $$('[data-stop]')) {
  $$('.sub, .lede, .hero-copy .cta, .gap > *, .bars li, .head > p, .proof li, .pitch, .role, .facts > div, .did > div, .fleet, .sliders, .total', s)
    .forEach((n, i) => { n.classList.add('rise'); n.style.setProperty('--n', i); });
}
function countUp(b) {
  const end = parseInt(b.textContent, 10), unit = b.textContent.replace(/^\d+/, ''), from = performance.now();
  const tick = now => {
    const k = clamp((now - from) / 1500, 0, 1);
    b.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + unit;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const enter = new IntersectionObserver(es => es.forEach(x => {
  if (!x.isIntersecting) return;
  enter.unobserve(x.target); x.target.classList.add('in');
  if (!reduced.matches) $$('[data-count], .pct', x.target).forEach(countUp);
}), { rootMargin: '0px 0px -18% 0px' });
$$('[data-stop]').forEach(s => enter.observe(s));

/* ---------- Dot charts ---------- */
for (const box of $$('.dots')) {
  const n = +box.dataset.n;
  for (let i = 0; i < 100; i++) {
    const d = document.createElement('i');
    if (i < n) { d.className = 'on'; d.style.setProperty('--i', i); }
    box.append(d);
  }
}
const seen = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); seen.unobserve(x.target); } }), { threshold: .35 });
$$('.dots').forEach(b => seen.observe(b));

/* ---------- Computers being checked ---------- */
const fleet = $('#fleet');
for (let i = 0; i < 48; i++) {
  const d = el('i', '', i === 29 ? 'odd' : '');
  d.style.setProperty('--d', (i % 8) * 130 + Math.floor(i / 8) * 70 + 'ms');
  fleet.append(d);
}

/* ---------- Savings example ---------- */
const money = n => 'S$' + n.toLocaleString('en-SG');
function estimate() {
  const [people, hours, rate] = ['people', 'hours', 'rate'].map(k => +$('#c-' + k).value);
  $('#o-people').textContent = people; $('#o-hours').textContent = hours; $('#o-rate').textContent = money(rate);
  $('#total').textContent = money(people * hours * rate * 48);
  $$('.sliders input').forEach(x => x.style.setProperty('--fill', (x.value - x.min) / (x.max - x.min)));
}
$$('.sliders input').forEach(x => x.addEventListener('input', estimate));
estimate();
onScroll();

/* ---------- 3D threads ---------- */
const canvas = $('#threads'), comb = $('#comb'), hero = $('#overview'), scenes = $$('[data-scene]');
const byId = Object.fromEntries(scrollers.map(s => [s.box.id, s]));
let gate = 0, touched = false;
function placeGate(v) {
  gate = v;
  root.style.setProperty('--gate', v);
}
async function startThreads() {
  const { createFlow } = await import('./flow-scene.js');
  const flow = createFlow(canvas);
  root.classList.add('gl');
  let raf = 0, last = 0, time = 0, step = 0, shown = null, intro = 0, slow = 0, counted = 0;
  // The handle's centre stays inside the screen, so match the gate to where it is drawn.
  const gateOnScreen = () => { const pad = 28; return (pad + gate * (innerWidth - pad * 2)) / innerWidth; };
  const stage = () => {
    const on = e => { const r = e.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); };
    const best = scenes.map(e => [e, on(e)]).sort((a, b) => b[1] - a[1])[0];
    return best[1] > 0 ? best[0] : null;
  };
  function draw(at) {
    raf = 0;
    const s = stage();
    if (!s || document.hidden) { last = 0; return; }
    const dt = last ? Math.min((at - last) / 1000, .1) : .016;
    if (last && !reduced.matches) {
      counted++; if (at - last > 30) slow++;
      if (counted === 50) { if (slow > 25) flow.lighten(); counted = slow = 0; }
    }
    last = at;
    if (!reduced.matches) time += dt;
    if (!touched && s === hero) {
      intro = reduced.matches ? 1 : Math.min(1, intro + dt / 3.2);
      const v = .56 * (1 - Math.pow(1 - intro, 3));
      placeGate(v); comb.value = Math.round(v * 100);
    }
    const strip = byId[s.id], goal = strip ? position(strip) : 0, still = reduced.matches;
    step = still || s !== shown ? goal : step + (goal - step) * (1 - Math.exp(-dt * 6));
    shown = s;
    const view = {
      hero: () => ({ mode: 'comb', gate: gateOnScreen(), level: -.52, dim: true }),
      tangle: () => ({ mode: 'comb', gate: -.6, level: 0, veil: .4 }),
      untangle: () => ({ mode: 'comb', gate: -.5 + step / (strip.steps.length - 1) * 1.7, level: -.66, veil: .3 + .4 * step / (strip.steps.length - 1) }),
      tunnel: () => ({ mode: 'tunnel', step }),
      shield: () => ({ mode: 'shield', step }),
      calm: () => ({ mode: 'comb', gate: 1.2, level: -.5 }),
    }[s.dataset.scene]();
    flow.render({ ...view, time, still });
    if (!reduced.matches) request();
  }
  function request() { if (!raf) raf = requestAnimationFrame(draw); }
  new ResizeObserver(() => { flow.resize(); request(); }).observe(canvas);
  addEventListener('scroll', request, { passive: true });
  document.addEventListener('visibilitychange', request);
  reduced.addEventListener('change', request);
  addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') flow.point(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2); }, { passive: true });
  comb.addEventListener('input', () => { touched = true; placeGate(comb.value / 100); request(); });
  canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); root.classList.remove('gl'); });
  canvas.addEventListener('webglcontextrestored', () => { root.classList.add('gl'); flow.resize(); request(); });
  flow.resize(); request();
}
startThreads().catch(() => root.classList.remove('gl')); // The still picture stays in place without 3D.
