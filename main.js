(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const narrow = () => innerWidth <= 820;
const mouse = { x: 9, y: 9, px: -9999, py: -9999, on: false };
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  mouse.on = true; mouse.px = e.clientX; mouse.py = e.clientY;
  mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = 1 - e.clientY / innerHeight * 2;
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { mouse.on = false; mouse.x = mouse.y = 9; mouse.px = -9999; });

/* ------------------------------------------------ text splitting */
if (still) $('#skills h2').textContent = 'Skills';
$$('[data-split]').forEach(h => {
  const t = h.textContent.replace(/­/g, ''); let i = 0;
  const parts = h.textContent.split(' ');
  h.setAttribute('aria-label', t); h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2');
  h.textContent = '';
  parts.forEach((word, k) => {
    word.split('­').forEach((seg, s) => {
      if (s) h.append(document.createElement('wbr'));
      const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      for (const ch of seg) { const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i++); c.textContent = ch; w.append(c); }
      h.append(w);
    });
    if (k < parts.length - 1) h.append(' ');
  });
});
$$('.scrub').forEach(p => { const w = p.textContent.split(' '); p.textContent = ''; w.forEach((x, i) => { const s = document.createElement('span'); s.textContent = x; p.append(s, i < w.length - 1 ? ' ' : ''); }); });

const letters = []; let li = 0;
$$('.kin .ln').forEach(ln => { const t = ln.textContent; ln.textContent = ''; for (const ch of t) { const i = document.createElement('i'); i.textContent = ch; i.style.setProperty('--i', li++); ln.append(i); letters.push({ el: i, w: 500 }); } });

/* ------------------------------------------------ tapes */
const words = ['Researcher', 'Full-Stack Developer', 'iOS Developer', 'Data Science', 'Agentic AI'];
$$('.run').forEach(r => {
  const one = words.map(w => `<span>${w}<svg><use href="#horn"/></svg></span>`).join('');
  r.innerHTML = one + one + one + one; r._x = 0;
});

/* ------------------------------------------------ reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -22% 0px' });
$$('.scene,[data-split],.rows li,.langs li').forEach(el => io.observe(el));
// scenes reveal on their text, not their (tall) top edge
$$('.scene').forEach(s => { io.unobserve(s); const t = $('.txt', s); new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { s.classList.add('in'); o.disconnect(); } }), { rootMargin: '0px 0px -15% 0px' }).observe(t); });

/* ------------------------------------------------ money */
const PEG = 3.64; let cur = 'QAR';
try { const c = localStorage.getItem('cv-currency'); if (c === 'USD') cur = c; } catch (e) {}
const nf = n => n < 100 ? n.toFixed(2) : Math.round(n).toLocaleString('en-US');
function money(el, live) {
  const q = el.dataset.qar !== undefined, src = q ? 'QAR' : 'USD', base = +(q ? el.dataset.qar : el.dataset.usd);
  const v = { QAR: q ? base : base * PEG, USD: q ? base / PEG : base };
  const show = c => (c === src ? '' : '~') + (c === 'USD' ? '$' + nf(v.USD) : nf(v.QAR) + ' QAR');
  // currency the amount was actually paid in leads unless the viewer flips the switch
  const lead = cur, other = cur === 'QAR' ? 'USD' : 'QAR', a = show(lead), b = show(other);
  el.textContent = '';
  const sr = document.createElement('span'); sr.className = 'amt'; sr.setAttribute('role', 'text'); sr.setAttribute('aria-label', `${a} (${b})`);
  if (el.dataset.roll !== undefined && !still) {
    let k = 0;
    for (const ch of a) {
      if (/\d/.test(ch)) {
        const o = document.createElement('span'); o.className = 'od'; o.setAttribute('aria-hidden', 'true');
        const col = document.createElement('span'); col.style.setProperty('--n', 0); col.style.setProperty('--k', k++);
        for (let d = 0; d < 10; d++) { const i = document.createElement('i'); i.textContent = d; col.append(i); }
        o.append(col); sr.append(o); col._d = +ch;
      } else sr.append(ch);
    }
  } else sr.textContent = a;
  const alt = document.createElement('span'); alt.className = 'alt'; alt.textContent = `(${b})`;
  el.append(sr, ' ', alt);
  if (live) { el.offsetWidth; requestAnimationFrame(() => roll(el)); }
}
const roll = el => $$('.od>span', el).forEach(c => c.style.setProperty('--n', c._d));
const monies = $$('.money');
const moneyIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target._seen = true; roll(e.target); moneyIO.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
function setCur(c, live) {
  cur = c; try { localStorage.setItem('cv-currency', c); } catch (e) {}
  $$('[data-cur]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cur === c)));
  monies.forEach(m => money(m, live && m._seen));
}
setCur(cur, false); monies.forEach(m => moneyIO.observe(m));
$$('[data-cur]').forEach(b => b.addEventListener('click', () => setCur(b.dataset.cur, true)));

/* ------------------------------------------------ gantt: month 0 = Aug 2025, 16 months to end of Nov 2026 */
const N = 16, jobs = [['Vaultbox Go', 0, 14], ['SberAutoSubscription', 3, 6], ['IoT-ML research', 8, 15], ['Alexmind', 8, 11], ['Roya AI', 9, 16, 1], ['Cow weight prediction', 9, 15]];
const pc = m => (m / N * 100).toFixed(3) + '%', gantt = $('#gantt');
gantt.innerHTML = `<div class="g-axis"><i></i><div>${[[0, 'Aug 2025'], [5, 'Jan 2026'], [9, 'May']].concat([[14, 'Oct']]).map(([m, t]) => `<span style="left:${pc(m)}">${t}</span>`).join('')}</div></div>` +
  jobs.map(([n, a, b, o]) => `<div class="g-row"><b>${n}</b><div class="g-track"><div class="g-bar${o ? ' open' : ''}" data-a="${a}" data-b="${b}" style="left:${pc(a)};width:${pc(b - a)}"></div></div></div>`).join('') +
  `<div class="g-over"><div class="g-band" style="left:${pc(9)};width:${pc(1)}"></div></div>`;
const bars = $$('.g-bar'), band = $('.g-band');

/* ------------------------------------------------ rotating role */
const roles = ['Researcher', 'Full-stack developer', 'iOS developer', 'Competition winner']; let ri = 0;
const swap = $('#swap'), glyph = 'ҚӘҒҮӨабвгдж01<>/+*';
if (!still) setInterval(() => {
  if (document.hidden || scrollY > innerHeight) return;
  const to = roles[ri = (ri + 1) % roles.length]; let f = 0;
  const t = setInterval(() => { f++; swap.textContent = [...to].map((c, i) => i < f * .9 - 3 ? c : i < f * 1.4 ? glyph[Math.random() * glyph.length | 0] : '').join(''); if (f * .9 - 3 > to.length) { swap.textContent = to; clearInterval(t); } }, 34);
}, 3000);

/* ------------------------------------------------ particle shapes. Each point: x,y,z,colour (0 turquoise, 1 white, 2 gold) */
const COUNT = narrow() ? 5200 : 15000, R = Math.random, TAU = Math.PI * 2;
function cloud(fn) { const p = new Float32Array(COUNT * 3), c = new Float32Array(COUNT); for (let i = 0; i < COUNT; i++) { const v = fn(i, i / COUNT); p[i * 3] = v[0]; p[i * 3 + 1] = v[1]; p[i * 3 + 2] = v[2]; c[i] = v[3] || 0; } return { p, c }; }
const pick = parts => { const sum = parts.reduce((s, p) => s + p[0], 0); return () => { let r = R() * sum; for (const p of parts) if ((r -= p[0]) <= 0) return p[1](); return parts[0][1](); }; };
const sph = () => { const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a)]; };
const ell = (x, y, z, a, b, c, col) => () => { const s = sph(); return [x + s[0] * a, y + s[1] * b, z + s[2] * c, typeof col === 'function' ? col(s) : col || 0]; };
const tube = (pts, r, col) => () => { const t = R() * (pts.length - 1), i = Math.min(pts.length - 2, t | 0), f = t - i, a = pts[i], b = pts[i + 1], s = sph(), rr = typeof r === 'function' ? r(t / (pts.length - 1)) : r; return [a[0] + (b[0] - a[0]) * f + s[0] * rr, a[1] + (b[1] - a[1]) * f + s[1] * rr, a[2] + (b[2] - a[2]) * f + s[2] * rr, col || 0]; };
const inside = (poly, x, y) => { let k = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) k = !k; } return k; };
const edgePt = poly => { const L = poly.map((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), S = L.reduce((a, b) => a + b, 0); return () => { let r = R() * S, i = 0; while (r > L[i] && i < L.length - 1) r -= L[i++]; const p = poly[i], q = poly[(i + 1) % poly.length], f = r / L[i]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }; };
const fillPt = poly => { const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return () => { for (let k = 0; k < 200; k++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); if (inside(poly, x, y)) return [x, y]; } return poly[0]; }; };
const spin = (prof, col) => () => { const t = R() * (prof.length - 1), i = Math.min(prof.length - 2, t | 0), f = t - i, r = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f, y = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f, a = R() * TAU; return [r * Math.cos(a), y, r * Math.sin(a), col || 0]; };
const ring = (x, y, z, r, t, col, ax) => () => { const a = R() * TAU, b = R() * TAU, q = r + t * Math.cos(b), u = q * Math.cos(a), v = q * Math.sin(a), w = t * Math.sin(b); return ax === 'y' ? [x + u, y + w, z + v, col || 0] : [x + u, y + v, z + w, col || 0]; };

const shapes = {
  cow() {
    const spots = [[-.4, .2, .25, .2], [-.05, .32, .28, .19], [.22, .02, .28, .16], [-.28, .28, -.26, .22], [.1, .1, -.3, .2], [-.6, .02, 0, .16], [.34, .3, -.1, .14]];
    const hide = s => { const x = s[0] * .64 - .05, y = s[1] * .33 + .1, z = s[2] * .31; return spots.some(p => Math.hypot(x - p[0], y - p[1], z - p[2]) < p[3]) ? 0 : 1; };
    const leg = (x, z) => tube([[x, 0, z], [x + .01, -.3, z], [x, -.66, z]], t => .085 - t * .03, 1), hoof = (x, z) => ell(x + .01, -.68, z, .065, .045, .06, 0);
    return cloud(pick([[44, ell(-.05, .1, 0, .64, .33, .31, hide)], [8, tube([[.46, .2, 0], [.66, .32, 0], [.78, .4, 0]], t => .22 - t * .08, 1)],
      [9, ell(.84, .42, 0, .18, .15, .13, s => Math.abs(s[2]) > .45 ? 0 : 1)], [6, ell(1.0, .33, 0, .12, .1, .105, 1)], [1.6, ell(1.1, .33, .05, .02, .025, .025, 0)], [1.6, ell(1.1, .33, -.05, .02, .025, .025, 0)],
      [2, tube([[.8, .53, .09], [.79, .62, .17], [.85, .7, .18]], .022, 2)], [2, tube([[.8, .53, -.09], [.79, .62, -.17], [.85, .7, -.18]], .022, 2)],
      [2.4, ell(.75, .46, .23, .05, .04, .1, 0)], [2.4, ell(.75, .46, -.23, .05, .04, .1, 0)], [1.6, ell(.92, .47, .11, .028, .028, .02, 0)], [1.6, ell(.92, .47, -.11, .028, .028, .02, 0)],
      [5, leg(.38, .17)], [5, leg(.34, -.17)], [5, leg(-.46, .17)], [5, leg(-.5, -.17)], [1, hoof(.38, .17)], [1, hoof(.34, -.17)], [1, hoof(-.46, .17)], [1, hoof(-.5, -.17)],
      [3, ell(-.32, -.22, 0, .15, .09, .12, 1)], [2.2, tube([[-.66, .26, 0], [-.8, .2, .02], [-.82, -.1, .04], [-.8, -.2, .04]], .016, 1)], [2, ell(-.8, -.26, .04, .04, .09, .04, 0)]]));
  },
  shirt() {
    const P = [[-.22, .72], [-.1, .63], [0, .6], [.1, .63], [.22, .72], [.46, .63], [.92, .2], [.68, -.02], [.46, .2], [.44, -.8], [-.44, -.8], [-.46, .2], [-.68, -.02], [-.92, .2], [-.46, .63]];
    const f = fillPt(P), e = edgePt(P);
    return cloud(() => { if (R() < .3) { const [x, y] = e(); return [x + (R() - .5) * .015, y + (R() - .5) * .015, (R() - .5) * .1, 1]; } const [x, y] = f(), side = R() < .5 ? -1 : 1, puff = .2 * Math.sqrt(Math.max(0, 1 - Math.min(1, (x / .62) ** 2))); return [x, y, side * puff + Math.sin(y * 7 + x * 4) * .025, 0]; });
  },
  car() {
    const P = [[-1.02, -.2], [-1.04, .02], [-.92, .14], [-.62, .18], [-.36, .48], [.28, .5], [.56, .2], [.94, .1], [1.04, -.04], [1.04, -.2], [.8, -.22], [-.8, -.22]], W = [[-.56, .25], [-.31, .42], [-.04, .43], [-.04, .2], [-.54, .2]].slice(1).concat([[-.5, .22]]), W2 = [[.02, .43], [.24, .44], [.46, .2], [.02, .2]], e = edgePt(P), f = fillPt(P), w = edgePt(W), w2 = edgePt(W2), Z = .42;
    const taper = (y, z) => z * (1 - .28 * clamp((y - .15) / .35));
    const wheel = (x, z) => ring(x, -.24, z, .17, .045, 1), hub = (x, z) => ring(x, -.24, z, .06, .02, 1);
    return cloud(pick([[34, () => { const [x, y] = e(); return [x, y, taper(y, (R() * 2 - 1) * Z), 0]; }], [20, () => { const [x, y] = f(); return [x, y, taper(y, R() < .5 ? Z : -Z), 0]; }],
      [7, () => { const [x, y] = w(); return [x, y, taper(y, R() < .5 ? Z + .01 : -Z - .01), 1]; }], [6, () => { const [x, y] = w2(); return [x, y, taper(y, R() < .5 ? Z + .01 : -Z - .01), 1]; }],
      ...[-.58, .62].flatMap(x => [-Z, Z].flatMap(z => [[6, wheel(x, z)], [2, hub(x, z)]])), [2, ell(1.03, .0, .3, .02, .04, .07, 2)], [2, ell(1.03, .0, -.3, .02, .04, .07, 2)]]));
  },
  vault() {
    const box = (s, d, col) => () => { const f = R() * 6 | 0, a = (R() * 2 - 1) * s, b = (R() * 2 - 1) * s, S = f % 2 ? 1 : -1; return f < 2 ? [a, b, S * d, col] : f < 4 ? [S * s, a, b / s * d, col] : [a, S * s, b / s * d, col]; };
    const frame = (s, z, col) => () => { const a = (R() * 2 - 1) * s, k = R() * 4 | 0; return [k < 2 ? a : (k === 2 ? s : -s), k < 2 ? (k ? s : -s) : a, z + (R() - .5) * .02, col]; };
    return cloud(pick([[26, box(.78, .55, 0)], [10, frame(.78, .55, 1)], [6, frame(.78, -.55, 1)], [8, frame(.64, .57, 0)], [13, ring(0, 0, .6, .34, .035, 1)], [5, ring(0, 0, .62, .12, .03, 2)],
      ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * TAU; return [3, tube([[0, 0, .63], [Math.cos(a) * .46, Math.sin(a) * .46, .63]], .02, 1)]; }), [3, tube([[-.82, .5, .5], [-.82, .25, .5]], .05, 1)], [3, tube([[-.82, -.25, .5], [-.82, -.5, .5]], .05, 1)]]));
  },
  sprout() {
    const leaf = (sx, y0, len, lift) => () => { const t = R(), w = .24 * Math.sin(Math.PI * Math.pow(t, .8)) * (R() * 2 - 1), mid = Math.abs(w) < .02; return [sx * t * len, y0 + lift * Math.sin(t * 1.9) - Math.abs(w) * .25, w, mid ? 1 : 0]; };
    const drop = (x, y, z, k) => () => { const t = R() * Math.PI, a = R() * TAU, r = Math.sin(t) * Math.pow(Math.sin(t / 2), 1.6) * .16 * k; return [x + r * Math.cos(a), y + Math.cos(t) * .2 * k, z + r * Math.sin(a), 1]; };
    return cloud(pick([[8, tube([[0, -.7, 0], [.03, -.4, 0], [-.02, -.1, 0], [0, .1, 0]], .03, 0)], [20, leaf(1, .08, .72, .32)], [20, leaf(-1, .04, .64, .42)], [8, leaf(.5, .1, .5, .5)],
      [22, () => { const r = Math.sqrt(R()) * .95, a = R() * TAU; return [r * Math.cos(a), -.72 + Math.sin(r * 22) * .025, r * Math.sin(a), Math.sin(r * 22) > .4 ? 1 : 0]; }], [7, drop(-.28, .78, .1, 1.2)], [4, drop(.3, .92, -.1, .9)], [3, drop(.58, .64, .2, .7)]]));
  },
  docs() {
    const page = (x, y, z) => { const top = [.62, .3, -.02, -.34].length; return () => { const k = R(); if (k < .3) { const s = R() * 4 | 0, t = R() * 2 - 1; return [x + (s < 2 ? t * .5 : (s === 2 ? .5 : -.5)), y + (s < 2 ? (s ? .68 : -.68) : t * .68), z, 1]; } const ln = R() * 9 | 0; if (ln === 0) return [x - .38 + R() * .46, y + .5 + (R() - .5) * .07, z, 1]; const L = [.76, .7, .76, .5, .72, .76, .64, .4][ln - 1]; return [x - .38 + R() * L, y + .34 - (ln - 1) * .118 + (R() - .5) * .028, z, 0]; }; };
    return cloud(pick([[40, page(.12, -.06, .34)], [26, page(-.02, .04, 0)], [18, page(-.16, .14, -.34)]]));
  },
  trophy() {
    const h = s => tube(Array.from({ length: 14 }, (_, i) => { const a = -1.25 + i / 13 * 2.6; return [s * (.46 + Math.cos(a) * .3), .4 + Math.sin(a) * .28, 0]; }), .028, 2);
    return cloud(pick([[50, spin([[.5, .82], [.5, .62], [.47, .4], [.4, .2], [.26, .03], [.1, -.06]], 2)], [10, ring(0, .82, 0, .5, .03, 1, 'y')], [8, spin([[.1, -.06], [.07, -.2], [.09, -.38], [.2, -.46]], 2)], [8, h(1)], [8, h(-1)],
      [16, spin([[0, -.46], [.36, -.46], [.36, -.7], [0, -.7]], 1)], [6, ring(0, -.46, 0, .36, .015, 2, 'y')]]));
  },
  many() { // 460 candidates, 23 x 20, three lit
    const gold = new Set([46 * 2 + 11, 8 * 23 + 7, 13 * 23 + 16]);
    const lit = [...gold];
    return cloud(i => { const k = i % 9 === 0 ? lit[(i / 9 | 0) % 3] : i % 460, x = k % 23, y = k / 23 | 0, g = gold.has(k), r = (g ? .05 : .013) * Math.sqrt(R()), a = R() * TAU; return [(x - 11) / 11 * .95 + Math.cos(a) * r, (9.5 - y) / 11 * .95 + Math.sin(a) * r, (R() - .5) * .02 + (g ? .22 : 0), g ? 2 : 0]; });
  },
  wave() { return cloud(i => { const n = Math.sqrt(COUNT) | 0, x = (i % n) / n * 2 - 1, z = (i / n | 0) / n * 2 - 1; return [x * 1.7, Math.sin(x * 4) * .08 + Math.cos(z * 5 + x * 2) * .08, z * 1.3, (i % 17) ? 0 : 1]; }); },
  at() {
    const c = document.createElement('canvas'); c.width = c.height = 220; const g = c.getContext('2d', { willReadFrequently: true });
    g.font = '800 200px Unbounded, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('@', 110, 116);
    const d = g.getImageData(0, 0, 220, 220).data, pts = []; for (let y = 0; y < 220; y += 2) for (let x = 0; x < 220; x += 2) if (d[(y * 220 + x) * 4 + 3] > 120) pts.push([x, y]);
    return cloud(() => { const q = pts[R() * pts.length | 0] || [110, 110], s = R(); return [(q[0] - 110) / 96, (110 - q[1]) / 96, s < .7 ? (R() < .5 ? .14 : -.14) : (R() - .5) * .28, s < .35 ? 1 : 0]; });
  }
};
const cache = {}, getShape = n => cache[n] || (cache[n] = shapes[n]());

/* ------------------------------------------------ renderer (raw WebGL, page works fine without it) */
const cv = $('#cloud'); let gl = null, G = null;
try { gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' }); } catch (e) {}
if (gl) {
  const VS = `attribute vec3 a,b;attribute float ca,cb,r;uniform float mixv,t,yaw,s,asp,dpr,vel,fit,liquid;uniform vec2 off,ms;varying float vc,vf;
  void main(){float m=smoothstep(r*.45,r*.45+.55,mixv);vec3 p=mix(a,b,m);float f=sin(m*3.14159);
  p+=f*.55*vec3(sin(r*91.+t),cos(r*57.+t*.8),sin(r*33.-t*.6))*(.35+r);
  p.y+=liquid*.07*sin(p.x*3.+t*1.1+p.z*2.);
  p+=.007*vec3(sin(t*1.3+r*60.),cos(t*1.1+r*80.),sin(t+r*40.));
  p.y+=vel*(r-.5)*.5;
  float c=cos(yaw),q=sin(yaw);p=vec3(p.x*c+p.z*q,p.y,-p.x*q+p.z*c);
  float tl=.12;p=vec3(p.x,p.y*cos(tl)-p.z*sin(tl)*-1.,p.z*cos(tl)-p.y*sin(tl));
  float w=1./(1.-p.z*.28);vec2 n=p.xy*s*fit*w;n.x/=asp;n+=off;
  vec2 d=(n-ms)*vec2(asp,1.);float L=length(d);float k=1.-smoothstep(0.,.3,L);n+=normalize(d+.0001)/vec2(asp,1.)*k*k*.2;
  gl_Position=vec4(n,0.,1.);gl_PointSize=dpr*(1.35+r*1.45)*w*(1.+k*.9);vc=mix(ca,cb,m);gl_PointSize*=1.+.35*smoothstep(1.5,2.,vc);vf=.55+.45*w*.8;}`;
  const FS = `precision mediump float;varying float vc,vf;uniform float al;void main(){vec2 q=gl_PointCoord-.5;float d=1.-smoothstep(.28,.5,length(q));
  vec3 T=vec3(0.,.76,.87),W=vec3(.93,.98,1.),O=vec3(1.,.79,.24);vec3 c=vc<1.?mix(T,W,clamp(vc,0.,1.)):mix(W,O,clamp(vc-1.,0.,1.));gl_FragColor=vec4(c,d*al*vf);}`;
  const mk = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    gl.useProgram(pr);
    const buf = {}, at = (n, sz) => { const b = gl.createBuffer(), l = gl.getAttribLocation(pr, n); buf[n] = b; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, 0, 0); };
    at('a', 3); at('b', 3); at('ca', 1); at('cb', 1); at('r', 1);
    const put = (n, d) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf[n]); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); };
    const rnd = new Float32Array(COUNT).map(R); put('r', rnd);
    const U = {}; ['mixv', 't', 'yaw', 's', 'asp', 'dpr', 'vel', 'fit', 'off', 'ms', 'al', 'liquid'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
    const scatter = cloud(() => { const s = sph(), k = 1.4 + R() * 1.6; return [s[0] * k, s[1] * k, s[2] * .9, 0]; });
    G = { from: scatter, to: scatter, name: '', mix: 1, rnd, put, U, v: null };
    put('a', scatter.p); put('b', scatter.p); put('ca', scatter.c); put('cb', scatter.c);
  } else gl = null;
}
function morph(name) {
  if (!G || G.name === name) return;
  const ss = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const p = new Float32Array(COUNT * 3), c = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) { const m = ss(G.rnd[i] * .45, G.rnd[i] * .45 + .55, G.mix); for (let k = 0; k < 3; k++) p[i * 3 + k] = G.from.p[i * 3 + k] + (G.to.p[i * 3 + k] - G.from.p[i * 3 + k]) * m; c[i] = G.from.c[i] + (G.to.c[i] - G.from.c[i]) * m; }
  G.from = { p, c }; G.to = getShape(name); G.name = name; G.mix = still ? 1 : 0;
  G.put('a', p); G.put('ca', c); G.put('b', G.to.p); G.put('cb', G.to.c);
}
let vw = 0, vh = 0, dpr = 1;
function size() { vw = innerWidth; vh = innerHeight; dpr = Math.min(1.75, devicePixelRatio || 1); const h = cv.clientHeight || vh; cv.width = vw * dpr; cv.height = h * dpr; vh = h; if (gl) gl.viewport(0, 0, cv.width, cv.height); }
size(); addEventListener('resize', size);

/* ------------------------------------------------ main loop */
const scenes = $$('[data-shape]'), scrub = $('.scrub'), sw = $$('.scrub span'), fillEl = $('.fill'), top3 = $('.fill-top');
const walker = $('#walker'), runs = $$('.run'), navLinks = $$('.pill a'), anchors = navLinks.map(a => $(a.getAttribute('href')));
let lastY = scrollY, vel = 0, t0 = performance.now(), prev = t0, dist = 0, booted = false;
setTimeout(() => booted = true, document.documentElement.classList.contains('seen') || still ? 0 : 1250);
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { prev = now; return; }
  const dt = Math.min(.05, (now - prev) / 1000), t = (now - t0) / 1000; prev = now;
  const y = scrollY, H = innerHeight, dy = y - lastY; lastY = y;
  vel += (dy - vel) * .14;

  // hero letters get heavier near the cursor, or ripple on their own
  if (y < H) letters.forEach((l, i) => {
    let target;
    if (still) target = 800;
    else if (mouse.on) { const b = l.el.getBoundingClientRect(), d = Math.hypot(mouse.px - (b.left + b.width / 2), mouse.py - (b.top + b.height / 2)); target = 900 - 640 * clamp(d / (innerWidth * .34)); }
    else target = 560 + 320 * Math.sin(t * 1.5 - i * .5);
    l.w += (target - l.w) * .12; l.el.style.fontWeight = l.w | 0;
  });
  // tapes
  if (!still) runs.forEach(r => { const w = r.scrollWidth / 4; r._x = (r._x + dt * (70 + Math.abs(vel) * 34)) % w; r.style.transform = `translateX(${r.dataset.dir > 0 ? -r._x : r._x - w}px)`; });
  // statement
  { const b = scrub.getBoundingClientRect(), p = clamp((H * .85 - b.top) / (H * .26 + b.height * .7)); sw.forEach((s, i) => s.classList.toggle('on', still || p * sw.length > i)); }
  // 3.9
  { const b = fillEl.getBoundingClientRect(), p = still ? 1 : clamp((H * .95 - b.top) / (H * .55)); top3.style.setProperty('--f', (p * 97.5).toFixed(2) + '%'); top3.style.setProperty('--w1', still ? '0%' : (Math.sin(t * 2.2) * 2.2).toFixed(2) + '%'); }
  // gantt
  { const b = gantt.getBoundingClientRect(), p = (still ? 1 : clamp((H * .86 - b.top) / (H * .55))) * (N + .5); bars.forEach(el => el.style.setProperty('--p', clamp((p - el.dataset.a) / (el.dataset.b - el.dataset.a)).toFixed(3))); band.style.setProperty('--p', clamp((p - 9) / 3)); }
  // scene
  let cur_ = scenes[0]; for (const s of scenes) if (s.getBoundingClientRect().top < H * .58) cur_ = s;
  if (G && booted) morph(cur_.dataset.shape);
  if (G) {
    const d = cur_.dataset, m = narrow(), sc = cur_.classList.contains('scene');
    const T = { x: m ? 0 : +d.x, y: m ? (d.my !== undefined ? +d.my : sc ? .42 : +d.y) : +d.y, s: m ? (d.ms !== undefined ? +d.ms : sc ? .86 : +d.s) : +d.s, a: m && !sc && d.shape === 'at' ? .6 : +d.a, yaw: +d.yaw, amp: +d.amp, liq: d.shape === 'wave' ? 1 : 0 };
    if (!G.v) G.v = { ...T };
    for (const k in T) G.v[k] += (T[k] - G.v[k]) * (still ? 1 : .055);
    if (G.mix < 1) G.mix = Math.min(1, G.mix + dt / 1.5);
    G.mx = (G.mx || 0) + ((mouse.on ? mouse.x : 0) - (G.mx || 0)) * .06;
    const asp = vw / vh, fit = Math.min(.86, asp * .78), u = G.U, v = G.v, tt = still ? 0 : t;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.mixv, G.mix); gl.uniform1f(u.t, tt); gl.uniform1f(u.yaw, v.yaw + Math.sin(tt * .55) * v.amp + G.mx * .4); gl.uniform1f(u.s, v.s); gl.uniform1f(u.asp, asp); gl.uniform1f(u.dpr, dpr * (m ? 1.05 : clamp(vw / 1300, .95, 1.6)));
    gl.uniform1f(u.vel, clamp(vel / 60, -1, 1)); gl.uniform1f(u.fit, fit); gl.uniform2f(u.off, v.x, v.y); gl.uniform2f(u.ms, mouse.x, mouse.y); gl.uniform1f(u.al, v.a); gl.uniform1f(u.liquid, v.liq);
    gl.drawArrays(gl.POINTS, 0, COUNT);
  }
  // walking cow
  const max = document.documentElement.scrollHeight - H, pr = clamp(y / max), span = innerWidth - walker.offsetWidth;
  walker.style.transform = `translateX(${pr * span}px)`; dist += Math.abs(dy);
  if (Math.abs(dy) > .5) { walker.style.setProperty('--face', dy > 0 ? 1 : -1); walker.classList.toggle('step', (dist / 46 | 0) % 2 === 1); }
  walker.classList.toggle('far', pr > .5);
  // nav
  let ci = -1; anchors.forEach((a, i) => { if (a && a.getBoundingClientRect().top < H * .5) ci = i; });
  navLinks.forEach((a, i) => i === ci ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
requestAnimationFrame(frame);

/* ------------------------------------------------ pixel cow */
{
  const map = ['............h...h..', '............wwwww..', '.wwbbwwwwwwwwwkwk..', 'wwbbbbwwwbbwwwwwwww', 'w.wbbwwwbbbwwwwpppp', 'w.wwwwwwwbbwwwwpkpk', 'b.wwwwwwwwwwwwwpppp', '..wwwbbwwwwww......', '...wwwwwppwww......'];
  const col = { h: '#FFC93C', w: '#F3F8F9', b: '#00C2DE', k: '#03070A', p: '#F4A7B5' };
  const px = (x, y, c, h = 1) => `<rect x="${x}" y="${y}" width="1.02" height="${h + .02}" fill="${c}"/>`;
  let s = ''; map.forEach((r, y) => [...r].forEach((c, x) => { if (col[c]) s += px(x, y, col[c]); }));
  const legs = xs => xs.map(x => px(x, 9, col.w, 2) + px(x, 11, col.b)).join('');
  $('#cowsvg').innerHTML = s + `<g class="f1">${legs([3, 5, 10, 12])}</g><g class="f2">${legs([2, 6, 9, 11])}</g>`;
  const facts = ['Moo. My weight estimate has an MAE of 27.', 'CGPA 3.9 out of 4.0. Not mine, Islambek\'s.', 'Third out of 460+ at Snoonu Startup Factory.', 'Type “cowsay hello” in the terminal below.', 'Presenting at IEEE HONET in December.']; let f = -1, tm;
  walker.addEventListener('click', () => { const m = $('#moo'); m.textContent = facts[f = (f + 1) % facts.length]; m.hidden = false; clearTimeout(tm); tm = setTimeout(() => m.hidden = true, 4200); });
}

/* ------------------------------------------------ skills physics */
addEventListener('load', () => {
  const pit = $('#pit'); if (!window.Matter || still) return;
  const M = window.Matter, els = $$('li', pit); let eng, bodies = [], walls = [], on = false, W, Hh, drag = null;
  function build() {
    pit.classList.add('live'); W = pit.clientWidth; Hh = pit.clientHeight;
    eng = M.Engine.create(); eng.gravity.y = 1.1;
    const o = { isStatic: true, friction: .4 };
    walls = [M.Bodies.rectangle(W / 2, Hh + 50, W * 3, 100, o), M.Bodies.rectangle(-50, Hh / 2 - 900, 100, Hh + 3000, o), M.Bodies.rectangle(W + 50, Hh / 2 - 900, 100, Hh + 3000, o)];
    bodies = els.map((el, i) => { const w = el.offsetWidth, h = el.offsetHeight; const b = M.Bodies.rectangle(w / 2 + Math.random() * Math.max(1, W - w), -60 - i * 62, w, h, { chamfer: { radius: h / 2 - 1 }, restitution: .38, friction: .25, frictionAir: .012, angle: (Math.random() - .5) * .9 }); b._el = el; b._w = w; b._h = h; return b; });
    M.Composite.add(eng.world, [...walls, ...bodies]); draw();
  }
  const draw = () => bodies.forEach(b => b._el.style.transform = `translate(${b.position.x - b._w / 2}px,${b.position.y - b._h / 2}px) rotate(${b.angle}rad)`);
  let acc = 0, lt = 0;
  const go = n => { if (!on) return; requestAnimationFrame(go); acc = Math.min(50, acc + (lt ? n - lt : 16.7)); lt = n; if (drag) { const b = drag.b, r = pit.getBoundingClientRect(), x = clamp(drag.x - r.left, 10, W - 10), y = clamp(drag.y - r.top, -40, Hh - 10); M.Body.setVelocity(b, { x: (x - b.position.x) * .28, y: (y - b.position.y) * .28 }); } while (acc >= 16.6) { M.Engine.update(eng, 1000 / 60); acc -= 1000 / 60; } draw(); };
  build();
  new IntersectionObserver(es => es.forEach(e => { const was = on; on = e.isIntersecting; if (on && !was) { lt = 0; requestAnimationFrame(go); } }), { threshold: .12 }).observe(pit);
  els.forEach((el, i) => {
    el.addEventListener('pointerdown', e => { drag = { b: bodies[i], x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (drag && drag.b === bodies[i]) { drag.x = e.clientX; drag.y = e.clientY; } });
    ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => drag = null));
  });
  let rw = innerWidth, rt; addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(() => { M.Engine.clear(eng); els.forEach(e => e.style.transform = ''); build(); }, 250); });
});

/* ------------------------------------------------ terminal */
{
  const out = $('#term-out'), inp = $('#term-in'), hist = []; let hi = 0;
  const line = (t, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = t; out.append(d); out.scrollTop = out.scrollHeight; return d; };
  const cow = s => { s = s.slice(0, 60); return ` ${'_'.repeat(s.length + 2)}\n< ${s} >\n ${'-'.repeat(s.length + 2)}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||`; };
  const cmds = {
    help: () => 'whoami     who this is\nwork       research and internship\nprojects   what I built\nawards     competitions and certificates\nprize      prize money, both currencies\nskills     languages, ML, tools\nspeak      spoken languages\ncontact    email, phone, GitHub\ncowsay     try: cowsay hello\nclear      empty the screen',
    whoami: () => 'Daiyn Islambek\nB.Sc. Data Science & Artificial Intelligence\nUniversity of Doha for Science and Technology\nExpected graduation 2029, CGPA 3.9/4.0',
    work: () => 'Researcher, April to October 2026\n  Explainable IoT-ML for SDG aligned smart irrigation.\n  Accepted to the 23rd IEEE HONET conference.\n\nAlexmind, Full-Stack Developer Intern, April to June 2026\n  AI-powered document collaboration platform. <2s response time.',
    projects: () => 'Roya AI                 virtual fitting room, 3rd of 460+\nCow weight prediction   image-based, 27 MAE\nSberAutoSubscription    85.4% ROC-AUC, deployed as an API\nVaultbox Go             iOS app, 14 paid downloads, $12.62 (~45.94 QAR)',
    awards: () => 'Malomatia agentic AI competition      winner\nReboot The Earth (United Nations)     Open Innovation award\nSnoonu Startup Factory                golden pass, top 3 of 460+\nHuawei ICT Skills Competition 2025    National Finalist, Cloud & AI\nHCIA-AI v4.0, HCIA-Cloud Service v3.5, HCIP-AI-EI developer v2.5',
    prize: () => 'Malomatia          5,000 QAR (~$1,374)\nReboot The Earth   1,500 QAR (~$412)\n                   -----------------------\nTotal              6,500 QAR (~$1,786)',
    skills: () => 'Languages  Python, Swift, SQL, TypeScript, C++, Java, HTML/CSS, JavaScript\nAI/ML      scikit-learn, PyTorch, TensorFlow, NLP, time-series forecasting,\n           feature engineering, model evaluation\nTools      FastAPI, Airflow, GitLab, PostgreSQL, SQLite, Jupyter, SwiftUI',
    speak: () => 'Kazakh native, Russian second native, English C1 (IELTS 7.5), Spanish A1, Arabic A1',
    contact: () => '60318897@udst.edu.qa\n+974 3308 4086\ngithub.com/Isl-d'
  };
  const run = raw => {
    const s = raw.trim(); if (!s) return; hist.push(s); hi = hist.length;
    line('islambek ~ % ' + s, 'q'); const [c, ...rest] = s.split(/\s+/), k = c.toLowerCase();
    if (k === 'clear') { out.textContent = ''; return; }
    if (k === 'cowsay') { line(cow(rest.join(' ') || 'moo'), 'art'); return; }
    if (Object.prototype.hasOwnProperty.call(cmds, k)) line(cmds[k]()); else line(`${c}: not a command here. Type help to see them.`);
    line(' ');
  };
  $('#term-form').addEventListener('submit', e => { e.preventDefault(); run(inp.value); inp.value = ''; });
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowUp' && hi > 0) { inp.value = hist[--hi]; e.preventDefault(); } if (e.key === 'ArrowDown' && hi < hist.length) { inp.value = hist[++hi] || ''; e.preventDefault(); } });
  ['whoami', 'projects', 'awards', 'prize', 'skills', 'cowsay hire Islambek'].forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => run(c)); $('#chips').append(b); });
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return; o.disconnect();
    const c = 'whoami'; if (still) return run(c);
    let i = 0; const tk = setInterval(() => { if (document.activeElement === inp) { clearInterval(tk); inp.value = ''; run(c); return; } inp.value = c.slice(0, ++i); if (i > c.length) { clearInterval(tk); inp.value = ''; run(c); } }, 95);
  }), { threshold: .4 }).observe($('#term'));
}

/* ------------------------------------------------ menu, copy, magnetic links */
const burger = $('.burger'), menu = $('#menu');
const setMenu = o => { menu.hidden = !o; burger.setAttribute('aria-expanded', String(o)); burger.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
burger.addEventListener('click', () => setMenu(menu.hidden)); $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
  catch (e) { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected'; }
  b.classList.add('ok'); setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1700);
}));
if (!still && matchMedia('(hover:hover)').matches) $$('.way').forEach(a => {
  const s = a.firstElementChild; s.style.transition = 'transform .4s cubic-bezier(.16,1,.3,1)';
  a.addEventListener('pointermove', e => { const b = a.getBoundingClientRect(); s.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * .08}px,${(e.clientY - b.top - b.height / 2) * .3}px)`; });
  a.addEventListener('pointerleave', () => s.style.transform = '');
});
// anchors that are empty markers: land on the section after them
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { delete cache.at; });
})();
