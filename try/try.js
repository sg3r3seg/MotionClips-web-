import * as R from './runtime.js';
const q = s => document.querySelector(s), cv = q('#try-canvas'), sel = q('#try-fx'), txt = q('#try-text'), sub = q('#try-sub'), col = q('#try-color'), size = q('#try-size');
let inst, ctx, D = 4, start = 0, run = 0, raf = 0, visible = false;
const fonts = Promise.all(['900 40px Heebo', '700 40px Heebo', '400 40px Heebo'].map(f => document.fonts.load(f, 'אבג abc')));
async function build() {
  const id = ++run, mod = (await import(`./${sel.value}.js`)).default;
  await fonts;
  const [W, H] = size.value.split('x').map(Number);
  const given = {}; if (txt.value.trim()) given.text = txt.value.trim(); if (sub.value.trim()) given.sub = sub.value.trim(); if (col.dataset.used) given.color = col.value;
  const c = R.canvas(W, H), env = { ctx: c.getContext('2d'), W, H, u: Math.min(W, H) / 1080, D: mod.duration, params: { ...mod.defaults, ...given }, transparent: false };
  const made = await mod.create(env, R);
  if (id !== run) return;
  if (!col.dataset.used) col.value = mod.defaults.color;
  cv.width = W; cv.height = H; ctx = env.ctx; inst = made; D = env.D; start = performance.now();
  cv.source = c; loop(start);
}
function loop(now) {
  cancelAnimationFrame(raf);
  if (!inst) return;
  const x = ctx, t = ((now - start) / 1000) % D;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, cv.width, cv.height);
  x.save(); inst.draw(t); x.restore();
  cv.getContext('2d').drawImage(cv.source, 0, 0);
  if (visible) raf = requestAnimationFrame(loop);
}
let wait; const later = () => { clearTimeout(wait); wait = setTimeout(build, 250); };
[txt, sub].forEach(e => e.oninput = later);
col.oninput = () => { col.dataset.used = 1; later(); };
size.onchange = build;
sel.onchange = () => { delete col.dataset.used; txt.value = sub.value = ''; build(); };
q('#try-replay').onclick = () => { start = performance.now(); loop(start); };
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { if (!inst && !run) build(); else loop(performance.now()); } }, { rootMargin: '100px' }).observe(cv);
