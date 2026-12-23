const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- Roadmap: scroll position picks the step ---------- */
const roadmap = $('#roadmap'), steps = $$('.step'), ticks = $$('.track button');
const staticRoadmap = matchMedia('(max-height: 540px)');
let stepNow = -1;
function roadmapPosition() {
  const r = roadmap.getBoundingClientRect(), run = r.height - innerHeight;
  return run > 0 ? clamp(-r.top / run, 0, 1) * (steps.length - 1) : 0;
}
function showStep(i) {
  if (i === stepNow) return;
  stepNow = i;
  steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
  ticks.forEach((t, k) => { t.classList.toggle('is-done', k <= i); k === i ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current'); });
}
const stepTop = i => roadmap.offsetTop + (roadmap.offsetHeight - innerHeight) * i / (steps.length - 1);
const go = top => scrollTo({ top, behavior: reduced.matches ? 'auto' : 'smooth' });
ticks.forEach((t, i) => t.onclick = () => go(stepTop(i)));
const onScroll = () => { showStep(Math.round(roadmapPosition())); updatePager(); };
addEventListener('scroll', onScroll, { passive: true });

/* ---------- Presenting: arrow keys move one idea at a time ---------- */
const pager = $('#pager');
let presenting = false, target = null;
function stops() {
  return $$('[data-stop]').flatMap(s => s === roadmap && !staticRoadmap.matches ? steps.map((_, i) => stepTop(i)) : [s.offsetTop]);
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
  if (!presenting || ev.altKey || ev.ctrlKey || ev.metaKey || ev.target.matches('input,[role=tab]')) return;
  if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); move(1); }
  else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); move(-1); }
  else if (ev.key === 'Escape') present(false);
});

/* ---------- Entrances ---------- */
for (const h of $$('h1, .light h2, .close h2')) {
  const words = h.textContent.trim().split(/\s+/);
  h.replaceChildren(...words.flatMap((t, i) => { const s = el('span', t, 'w'); s.style.setProperty('--n', i); return i ? [' ', s] : [s]; }));
}
for (const s of $$('[data-stop]')) {
  $$('.sub, .lede, .hero-copy .cta, .gap > *, .head > p, .tabs, .desk, .proof li, tr, .real, .pitch, .role, .facts > div, .close li, .close .cta', s)
    .forEach((n, i) => { n.classList.add('rise'); n.style.setProperty('--n', i); });
}
function countUp(b) {
  const end = parseInt(b.textContent, 10), from = performance.now();
  const tick = now => {
    const k = clamp((now - from) / 1500, 0, 1);
    b.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + '%';
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const enter = new IntersectionObserver(es => es.forEach(x => {
  if (!x.isIntersecting) return;
  enter.unobserve(x.target); x.target.classList.add('in');
  if (!reduced.matches) $$('.proof b, .pct', x.target).forEach(countUp);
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

/* ---------- Try it. Text between * * is what the AI picks out. ---------- */
const cases = [
  { dept: 'Sales', c: 0, from: 'Email from a buyer', msg: 'Hi, can you send us a *written quote for 30 units* by *3 pm today*? Our last supplier let us down. Also, *is it in stock?*',
    note: 'This one is urgent. They want a price by 3 pm, and nobody has checked the stock yet.', yes: 'Send to a salesperson now', no: 'Leave in the normal queue',
    good: 'The buyer is seen in time. A salesperson still checks the stock and price before replying.', late: 'It would sit with the everyday emails and could miss the 3 pm deadline.' },
  { dept: 'Customer service', c: 1, from: 'Message from a customer', msg: 'This is the *second time your delivery has failed*. The installer is coming *today* and *nobody has told me* when my order will arrive.',
    note: 'A repeat problem with a deadline today. Someone should take charge of this now.', yes: 'Give it to a team lead now', no: 'Send the standard reply',
    good: 'One person now owns the problem. They confirm the options before promising the customer anything.', late: 'An upset customer would get a standard reply on the day they need real help.' },
  { dept: 'Finance', c: 2, from: 'Supplier invoice', msg: 'Harbour Demo Equipment. *Invoice total: S$1,415*. For purchase order 674, which was *approved for S$1,300*.',
    note: 'The bill is S$115 more than the amount we approved.', yes: 'Hold and ask why', no: 'Pass it for payment',
    good: 'Finance asks the supplier about the S$115 before any money moves.', late: 'The company could overpay by S$115 without anyone noticing.' },
  { dept: 'Marketing', c: 3, from: 'Draft advertisement', msg: 'New arrivals this week! Shop with *Singapore’s #1 store* and enjoy free delivery on selected items.',
    note: '“Singapore’s #1” has no proof on file. The campaign brief says no ranking claims.', yes: 'Hold and fix the wording', no: 'Publish as it is',
    good: 'The editor swaps in a claim the company can prove, then approves the ad.', late: 'The company would be making a public claim it cannot back up.' },
  { dept: 'Production', c: 4, from: 'Quality check record', msg: 'Batch PR-32. Checked 100 units and found *4 with defects*. The limit is *3 for every 100*. The line is *still running*.',
    note: 'This batch is over the limit. A quality lead should look before more are made.', yes: 'Alert the quality lead', no: 'Log it as routine',
    good: 'The quality lead investigates early and decides what happens to the batch.', late: 'More faulty units could be made before anyone looks.' },
];
const tabs = $('#tabs'), out = { from: $('#from'), msg: $('#msg'), read: $('#read'), note: $('#note'), pick: $('#pick'), result: $('#result') };
let current = 0;
function el(tag, text, cls) { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }
function openCase(i) {
  current = i;
  const k = cases[i];
  $('#desk').style.setProperty('--dept', `var(--c${k.c})`);
  $$('button', tabs).forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
  $('#desk').setAttribute('aria-labelledby', 'tab-' + i);
  $('#desk').classList.remove('is-read');
  out.from.textContent = k.from;
  out.msg.replaceChildren(...k.msg.split('*').map((t, n) => n % 2 ? el('mark', t) : document.createTextNode(t)));
  out.read.hidden = false; out.note.hidden = true; out.result.replaceChildren();
}
out.read.onclick = () => {
  const k = cases[current];
  $('#desk').classList.add('is-read');
  out.read.hidden = true; out.note.hidden = false;
  $('#note-text').textContent = k.note;
  out.pick.replaceChildren(...[[k.yes, true], [k.no, false]].map(([label, ok]) => {
    const b = el('button', label, 'btn');
    b.onclick = () => {
      $$('button', out.pick).forEach(x => x.setAttribute('aria-pressed', x === b));
      out.result.replaceChildren(el('strong', ok ? 'Good call.' : 'You can overrule the AI, but look at the risk.'), document.createTextNode(' ' + (ok ? k.good : k.late)));
    };
    b.setAttribute('aria-pressed', 'false');
    return b;
  }));
  out.note.focus({ preventScroll: true });
};
cases.forEach((k, i) => {
  const b = el('button', k.dept);
  b.id = 'tab-' + i; b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'desk');
  b.style.setProperty('--dept', `var(--c${k.c})`);
  b.onclick = () => openCase(i);
  b.onkeydown = ev => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (!d) return;
    ev.preventDefault(); const n = (i + d + cases.length) % cases.length; openCase(n); $$('button', tabs)[n].focus();
  };
  tabs.append(b);
});
openCase(0);
onScroll();

/* ---------- 3D threads ---------- */
const canvas = $('#threads'), comb = $('#comb'), hero = $('#overview'), close = $('#close');
let gate = 0, touched = false;
function placeGate(v) {
  gate = v;
  root.style.setProperty('--gate', v);
}
async function startThreads() {
  const { createFlow } = await import('./flow-scene.js');
  const flow = createFlow(canvas);
  root.classList.add('gl');
  let raf = 0, last = 0, time = 0, step = roadmapPosition(), intro = 0, slow = 0, counted = 0;
  // The handle's centre stays inside the screen, so match the gate to where it is drawn.
  const gateOnScreen = () => { const pad = 28; return (pad + gate * (innerWidth - pad * 2)) / innerWidth; };
  const stage = () => {
    const on = e => { const r = e.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); };
    const best = [[hero, on(hero)], [roadmap, on(roadmap)], [close, on(close)]].sort((a, b) => b[1] - a[1])[0];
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
    const goal = roadmapPosition();
    step = reduced.matches || Math.abs(goal - step) > 2.5 ? goal : step + (goal - step) * (1 - Math.exp(-dt * 6));
    if (s === roadmap) flow.render({ mode: 'tunnel', step, time, still: reduced.matches });
    else flow.render({ mode: 'comb', gate: s === hero ? gateOnScreen() : 1.2, time, dim: s === hero, level: s === hero ? -.52 : flow.isWide() ? -.42 : -.58, still: reduced.matches });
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
