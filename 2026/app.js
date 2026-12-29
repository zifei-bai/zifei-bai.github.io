/* Scroll engine for the 2026 page. No dependencies. */
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const still = root.classList.contains('still');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

  /* ---------- language ---------- */
  const setLang = l => {
    root.dataset.lang = l; root.lang = l === 'zh' ? 'zh-CN' : 'en';
    try { localStorage.setItem('zb2026-lang', l); } catch (e) {}
    $$('#rail a').forEach(a => a.setAttribute('aria-label', a.dataset[l]));
  };
  $('#lang').addEventListener('click', () => setLang(root.dataset.lang === 'zh' ? 'en' : 'zh'));

  /* ---------- timelines ---------- */
  const REST = { x: 0, y: 0, s: 1, r: 0, o: 1 };
  // "0:o=0,y=8; .5:o=1,y=0" -> keyframes; anything not repeated keeps its previous value
  const parseT = str => {
    let last = { ...REST };
    return (str || '0:').split(';').map(k => k.trim()).filter(Boolean).map(k => {
      const i = k.indexOf(':'); last = { ...last };
      k.slice(i + 1).split(',').forEach(p => { const [n, v] = p.split('='); if (v !== undefined) last[n.trim()] = +v; });
      return { at: +k.slice(0, i), ...last };
    });
  };
  const sample = (ks, p, out) => {
    let i = 0; while (i < ks.length - 1 && p >= ks[i + 1].at) i++;
    const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)], t = b.at > a.at ? ease(clamp((p - a.at) / (b.at - a.at))) : 0;
    for (const n in REST) out[n] = mix(a[n], b[n], t);
    // parked off screen: hide it, or it would show up inside the next chapter
    out.away = a.x === b.x && a.y === b.y && (Math.abs(a.y) >= 70 || Math.abs(a.x) >= 55);
    return out;
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const parseBg = str => str.split(';').map(k => { const i = k.indexOf(':'); return { at: +k.slice(0, i), c: k.slice(i + 1).split(',').map(s => rgb(s.trim())) }; });
  const bgAt = (ks, p) => {
    let i = 0; while (i < ks.length - 1 && p >= ks[i + 1].at) i++;
    const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)], t = b.at > a.at ? clamp((p - a.at) / (b.at - a.at)) : 0;
    return a.c.map((c, j) => c.map((v, k) => mix(v, b.c[j][k], t)));
  };

  const scenes = $$('.scene').map(el => {
    el.style.setProperty('--len', el.dataset.len);
    const items = $$('[data-t],[data-d]', el).map(e => ({ e, k: parseT(e.dataset.t), m: e.dataset.tM ? parseT(e.dataset.tM) : null, d: +(e.dataset.d || 0), base: e.matches('.sp') ? (e.matches('.mid') ? 'translate(-50%,-50%) ' : 'translate(-50%,-100%) ') : '', v: {} }));
    return { el, id: el.id, items, bg: parseBg(el.dataset.bg), fx: (el.dataset.fx || '').split(',').filter(Boolean), fr: (el.dataset.fxRange || '0,1').split(',').map(Number) };
  });

  /* ---------- chapter boxes ---------- */
  const rail = $('#rail'), dots = ['#ff5b8f', '#4a9be6', '#f2632b', '#5f74b8', '#ffc21a', '#e8392f', '#17b48a', '#7a5cf0', '#ff5f9e', '#ffb300', '#ff7a55'];
  scenes.forEach((s, i) => {
    const a = document.createElement('a'); a.href = '#' + s.id; a.dataset.zh = s.el.dataset.nameZh; a.dataset.en = s.el.dataset.nameEn; a.style.setProperty('--dot', dots[i]);
    a.innerHTML = `<i></i><em aria-hidden="true"><span class="zh">${a.dataset.zh}</span><span class="en">${a.dataset.en}</span></em>`;
    rail.append(a); s.dot = a;
  });
  setLang(root.dataset.lang);

  /* ---------- layout ---------- */
  let vw, vh, U, portrait, y = scrollY;
  const measure = () => {
    vw = innerWidth; vh = innerHeight; portrait = vh > vw;
    U = portrait ? Math.min(vw / 100, vh / 165) : Math.min(vh / 100, vw / 150);
    root.style.setProperty('--u', U + 'px');
    scenes.forEach(s => { s.top = s.el.offsetTop; s.len = Math.max(1, s.el.offsetHeight - vh); });
    fx.size(); kick();
  };

  /* ---------- particles: snow, rain, confetti, gold ---------- */
  const fx = (() => {
    const c = $('#fx'), g = c.getContext('2d'); let W, H, D, P = [];
    const pal = { confetti: ['#ff5b3a', '#ffcb05', '#2f7bf6', '#19b48a', '#ff7fb0', '#ffffff'], gold: ['#4285f4', '#ea4335', '#ffffff', '#34a853', '#ff8a00'] };
    const seed = (p, k, top) => { p.k = k; p.x = Math.random() * vw; p.y = top ? -20 - Math.random() * vh * .3 : Math.random() * vh; p.z = .35 + Math.random() ** 2 * .9; p.a = Math.random() * 6.3; p.w = (Math.random() - .5) * .12; p.c = pal[k] ? pal[k][Math.random() * pal[k].length | 0] : 0; p.dead = false; return p; };
    return {
      busy: () => P.length > 0, clear() { P = []; },
      size() { D = Math.min(devicePixelRatio || 1, 2); W = c.width = vw * D; H = c.height = vh * D; },
      draw(kind, amt, dy, dt) {
        const want = kind ? Math.round(amt * (kind === 'snow' ? 150 : kind === 'rain' ? 90 : 110) * clamp(vw / 1100, .5, 1.3)) : 0;
        let n = P.filter(p => p.k === kind && !p.dead).length;
        for (; n < want; n++) P.push(seed({}, kind, kind === 'confetti' || kind === 'gold'));
        g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, vw, vh);
        for (const p of P) {
          const fall = p.k === 'snow' ? 46 : p.k === 'rain' ? 520 : 150; p.y += (fall * p.z + 6) * dt - dy * p.z * .55; p.a += p.w * dt * 60; p.x += Math.sin(p.a + p.y * .012) * (p.k === 'rain' ? 0 : 22) * dt;
          const gone = p.k !== kind || n > want + 4;
          if (p.y > vh + 20) { if (gone) { p.dead = true; n--; } else { p.y = -20; p.x = Math.random() * vw; } } else if (p.y < -vh * .4) { if (gone) p.dead = true; else p.y = vh + 10; }
          if (p.k === 'snow') { g.globalAlpha = .5 + p.z * .4; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, 1.6 + p.z * 5, 0, 6.3); g.fill(); }
          else if (p.k === 'rain') { g.globalAlpha = .16 + p.z * .22; g.fillStyle = '#a9cbff'; g.beginPath(); g.roundRect(p.x, p.y, 2.2 * p.z + .8, 22 * p.z + 6, 3); g.fill(); }
          else { g.save(); g.globalAlpha = 1; g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.cos(p.a * 2.3)); g.fillStyle = p.c; const s = 6 + p.z * 9; g.beginPath(); g.roundRect(-s / 2, -s / 3, s, s * .62, s * .2); g.fill(); g.restore(); }
        }
        g.globalAlpha = 1; P = P.filter(p => !p.dead);
      }
    };
  })();

  /* ---------- NeetCode: invert a binary tree as you scroll ---------- */
  const neet = (() => {
    const svg = $('#tree'), NS = 'http://www.w3.org/2000/svg', mk = (t, a, par = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); par.append(e); return e; };
    const defs = mk('defs', {}), hue = [['#ffb3c7', '#ff4f86', '#c4215a'], ['#ffe49a', '#ffb81a', '#c97f00'], ['#a9d3ff', '#3d8bff', '#1b55bd'], ['#a5f0cf', '#1fbf82', '#0b7d52']];
    hue.forEach((h, i) => { const r = mk('radialGradient', { id: 'n' + i, cx: '.35', cy: '.28', r: '.85' }, defs); [['0', '#fff'], ['.10', h[0]], ['.5', h[1]], ['1', h[2]]].forEach(([o, c]) => mk('stop', { offset: o, 'stop-color': c }, r)); });
    const T = [4, 2, 7, 1, 3, 6, 9], X = [350, 175, 525, 85, 265, 435, 615], Y = [55, 200, 200, 350, 350, 350, 350];
    const L = T.slice(1).map(() => mk('line', {})), G = T.map((v, i) => { const q = mk('g', {}); mk('circle', { r: 46, fill: `url(#n${[0, 1, 2, 3, 1, 2, 3][i]})` }, q); mk('text', { y: 2 }, q).textContent = v; return q; });
    const lines = $$('#code span'), ac = $('#ac'); let was = '';
    return p => {
      const t = [0, .3, .55].map(a => ease(clamp((p - a) / .22))); // root, left pair, right pair
      const flip = (x, c, k) => c + (x - c) * Math.cos(k * Math.PI), lift = k => Math.sin(k * Math.PI) * 26;
      const px = X.slice(), py = Y.slice(); let c1 = flip(175, 350, t[0]), c2 = flip(525, 350, t[0]);
      px[1] = c1; px[2] = c2; py[1] -= lift(t[0]); py[2] += lift(t[0]);
      [[3, 1, -90, t[1]], [4, 1, 90, t[1]], [5, 2, -90, t[2]], [6, 2, 90, t[2]]].forEach(([i, par, off, k]) => { px[i] = px[par] + off * Math.cos(k * Math.PI); py[i] += (off < 0 ? -1 : 1) * lift(k) * .7; });
      const key = px.map(Math.round).join() + (p > .84); if (key === was) return; was = key;
      G.forEach((q, i) => q.setAttribute('transform', `translate(${px[i].toFixed(1)} ${py[i].toFixed(1)})`));
      L.forEach((l, i) => { const c = i + 1, a = (c - 1) >> 1; l.setAttribute('x1', px[a]); l.setAttribute('y1', py[a]); l.setAttribute('x2', px[c]); l.setAttribute('y2', py[c]); });
      const on = p <= .01 ? [0] : p < .24 ? [2, 3] : p < .3 ? [4] : p < .54 ? [4, 2, 3] : p < .8 ? [5, 2, 3] : [6];
      lines.forEach((e, i) => e.classList.toggle('on', on.includes(i))); ac.classList.toggle('on', p > .84);
    };
  })();

  /* ---------- frame loop ---------- */
  const inbox = $('#inbox'), count = $('#count'), proc = $('#proc'), ball = $('#ball'), by = Object.fromEntries(scenes.map(s => [s.id, s]));
  let mx = 0, my = 0, tmx = 0, tmy = 0, run = false, last = 0, ly = y, now = null;
  const prog = s => clamp((y - s.top) / s.len);
  const frame = t => {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const goal = scrollY, gap = goal - y; const jump = Math.abs(gap) > vh * 3; if (jump) { ly = goal; fx.clear(); } y = jump || Math.abs(gap) < .4 ? goal : y + gap * (1 - Math.exp(-dt * 11));
    mx += (tmx - mx) * .07; my += (tmy - my) * .07;
    let cur = scenes[0], fxKind = '', fxAmt = 0;
    for (const s of scenes) {
      const e = (s.top - y) / vh, x = (y - s.top - s.len) / vh, live = e < 1.15 && x < 1.15;
      if (s.live !== live) { s.live = live; s.el.classList.toggle('off', !live); }
      if (y >= s.top - vh * .5) cur = s;
      if (!live) continue;
      const p = prog(s), shift = e > 0 ? e : x > 0 ? -x : 0; s.p = p;
      for (const it of s.items) {
        const v = sample(portrait && it.m ? it.m : it.k, p, it.v), dep = it.d;
        const tx = v.x * U + mx * dep * 34, ty = v.y * U + shift * dep * vh * .7 + my * dep * 18;
        it.e.style.transform = `${it.base}translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) rotate(${v.r.toFixed(2)}deg) scale(${v.s.toFixed(3)})`;
        const hide = v.o < .004 || (it.base && v.away), o = hide ? '0' : v.o.toFixed(3); if (it.o !== o) { it.o = o; it.e.style.opacity = o; it.e.style.visibility = hide ? 'hidden' : ''; }
      }
    }
    // backdrop: blend across the seam between two chapters
    const i = scenes.indexOf(cur), a = scenes.findLastIndex(s => y >= s.top), A = scenes[Math.max(0, a)], B = scenes[a + 1];
    let c = bgAt(A.bg, prog(A)); const over = B ? clamp((y - (B.top - vh)) / vh) : 0;
    if (over > 0) { const d = bgAt(B.bg, 0), k = ease(over); c = c.map((q, j) => q.map((v, n) => mix(v, d[j][n], k))); }
    ['--c0', '--c1', '--c2', '--ink'].forEach((n, j) => root.style.setProperty(n, `rgb(${c[j].map(Math.round)})`));
    // particles
    if (cur.fx.length) { const p = prog(cur); cur.fx.forEach((k, j) => { const lo = cur.fr[j * 2] ?? 0, hi = cur.fr[j * 2 + 1] ?? 1; if (p >= lo && p <= hi) { fxKind = k; fxAmt = .55 + .45 * ease(clamp((p - lo) / Math.max(.01, hi - lo) * 2)); } }); }
    fx.draw(fxKind, fxAmt, y - ly, dt); ly = y;
    // set pieces
    if (by.sep.live) neet(clamp((prog(by.sep) - .64) / .17));
    if (by.jun.live) root.style.setProperty('--roll', (-prog(by.jun) * U * 1500).toFixed(1) + 'px');
    const inProc = y > by.sep.top + by.sep.len * .9 && y < by.dec.top + by.dec.len * .985; proc.classList.toggle('on', inProc);
    const q = [by.sep.top + by.sep.len * .9, by.nov.top, by.dec.top, by.dec.top + by.dec.len * .68]; let g = 0; for (let k = 0; k < 3; k++) g += clamp((y - q[k]) / (q[k + 1] - q[k])) / 3; ball.style.left = (g * 100).toFixed(2) + '%';
    const got = y > by.dec.top + by.dec.len * .675; if (inbox.classList.contains('hit') !== got) { inbox.classList.toggle('hit', got); count.textContent = got ? 1 : 0; }
    if (now !== cur) { now = cur; scenes.forEach((s, j) => { s.dot.classList.toggle('seen', j <= i); s.dot.classList.toggle('now', s === cur); if (s === cur) s.dot.setAttribute('aria-current', 'true'); else s.dot.removeAttribute('aria-current'); }); }
    run = Math.abs(scrollY - y) > .3 || Math.abs(tmx - mx) + Math.abs(tmy - my) > .004 || !!fxKind || fx.busy();
    if (run && !document.hidden) requestAnimationFrame(frame); else run = false;
  };
  const kick = () => { if (!run && !still) { run = true; last = performance.now(); requestAnimationFrame(frame); } };

  // chapter links land a little way in, once the scene has settled
  addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const s = by[a.getAttribute('href').slice(1)]; if (!s) return;
    e.preventDefault(); history.replaceState(null, '', '#' + s.id); const to = s.id === 'start' ? 0 : s.el.offsetTop + 2, far = Math.abs(to - scrollY) > innerHeight * 4;
    scrollTo({ top: to, behavior: still || far ? 'instant' : 'smooth' });
  });

  if (still) { // no motion: show every scene at rest
    const c = bgAt(scenes[0].bg, 0); ['--c0', '--c1', '--c2', '--ink'].forEach((n, j) => root.style.setProperty(n, `rgb(${c[j]})`));
    scenes.forEach(s => { const k = s.bg.length > 1 && s.id !== 'dec' ? s.bg[1].c : s.bg[0].c; s.el.style.background = `linear-gradient(rgb(${k[0]}),rgb(${k[1]}))`; s.el.style.color = `rgb(${k[3]})`; s.dot.classList.add('seen'); }); neet(1); inbox.classList.add('hit'); count.textContent = 1; return;
  }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', measure); addEventListener('load', measure);
  document.addEventListener('visibilitychange', kick);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { tmx = e.clientX / vw * 2 - 1; tmy = e.clientY / vh * 2 - 1; kick(); }, { passive: true });
  measure();
  if (location.hash && by[location.hash.slice(1)]) { const s = by[location.hash.slice(1)]; scrollTo({ top: s.el.offsetTop + 2, behavior: 'instant' }); }
})();
