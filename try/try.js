import * as R from './runtime.js';
const q = s => document.querySelector(s), cv = q('#try-canvas'), txt = q('#try-text'), sub = q('#try-sub'), col = q('#try-color'), size = q('#try-size'), speed = q('#try-speed');
const fxBtns = [...q('#try-fx').children], styleBtns = [...q('#try-style').children];
// color, color2, background; the first keeps each effect's own colours
const STYLES = [null, ['#ff7a18', '#ff2d2d', ['#3a0d05', '#0b0100']], ['#ffd23a', '#fff1b8', ['#2b2005', '#080501']], ['#38e1ff', '#4f7bff', ['#062a45', '#010912']], ['#ff6fd8', '#8ef6e4', ['#3b1245', '#12041a']], ['#39ff14', '#00b36b', ['#032808', '#000400']]];
let picked = ['neon'], style = 0, parts = [], total = 0, start = 0, run = 0, raf = 0, visible = false;
const fonts = Promise.all(['900 40px Heebo', '700 40px Heebo', '400 40px Heebo'].map(f => document.fonts.load(f, 'אבג abc')));
async function build() {
  const id = ++run; await fonts;
  const [W, H] = size.value.split('x').map(Number), st = STYLES[style], made = [];
  const lib = st ? { ...R, background: env => R.background(env, st[2]) } : R;
  for (const name of picked) {
    const mod = (await import(`./${name}.js`)).default;
    const params = { ...mod.defaults };
    if (st) { params.color = st[0]; params.color2 = st[1]; }
    if (txt.value.trim()) params.text = txt.value.trim();
    if (sub.value.trim()) params.sub = sub.value.trim();
    if (col.dataset.used) params.color = col.value;
    const c = R.canvas(W, H), env = { ctx: c.getContext('2d'), W, H, u: Math.min(W, H) / 1080, D: mod.duration, params, transparent: false };
    made.push({ c, ctx: env.ctx, D: env.D, inst: await mod.create(env, lib) });
    if (!col.dataset.used && made.length === 1) col.value = params.color;
  }
  if (id !== run) return;
  cv.width = W; cv.height = H; parts = made; total = made.reduce((n, m) => n + m.D, 0); start = performance.now(); loop(start);
}
function loop(now) {
  cancelAnimationFrame(raf);
  if (!parts.length) return;
  let t = (Math.max(0, now - start) / 1000 * Number(speed.value)) % total, i = 0;
  while (t >= parts[i].D) t -= parts[i++].D;
  const { c, ctx: x, inst } = parts[i];
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, c.width, c.height);
  x.save(); inst.draw(t); x.restore();
  cv.getContext('2d').drawImage(c, 0, 0);
  if (visible) raf = requestAnimationFrame(loop);
}
let wait; const later = () => { clearTimeout(wait); wait = setTimeout(build, 250); };
[txt, sub].forEach(e => e.oninput = later);
col.oninput = () => { col.dataset.used = 1; later(); };
size.onchange = build;
speed.onchange = () => { start = performance.now(); loop(start); };
fxBtns.forEach(b => b.onclick = () => {
  const v = b.dataset.v;
  if (!picked.includes(v)) picked.push(v); else if (picked.length > 1) picked = picked.filter(x => x !== v); else return;
  fxBtns.forEach(o => o.setAttribute('aria-pressed', picked.includes(o.dataset.v))); build();
});
styleBtns.forEach(b => b.onclick = () => { style = Number(b.dataset.v); delete col.dataset.used; styleBtns.forEach(o => o.setAttribute('aria-pressed', o === b)); build(); });
q('#try-replay').onclick = () => { start = performance.now(); loop(start); };
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { if (!parts.length && !run) build(); else loop(performance.now()); } }, { rootMargin: '100px' }).observe(cv);
