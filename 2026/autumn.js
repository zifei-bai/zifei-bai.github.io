/* September, November, December: the campus gym and the NeetCode dial, the Thanksgiving parade, the big Christmas tree.
   v is the scroll of the chapter in screens; every number pair is "from, to" in those screens. Boxes start above the picture by "over": they run on behind the clock and the address bar of a phone. */
export default o => ({ sep, nov, dec })[o.stage.closest('.scene').id](o);

const TAU = Math.PI * 2, hash = n => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
const kit = ({ stage, clamp, ease }) => {
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  return {
    $: (s, e = stage) => e.querySelector(s), $$: (s, e = stage) => [...e.querySelectorAll(s)], seg, go: (v, a, b) => ease(seg(v, a, b)),
    fade: (e, k) => { const t = k.toFixed(3); if (e._o !== t) { e._o = t; e.style.opacity = t; e.style.visibility = k < .004 ? 'hidden' : ''; } },
    at: (e, x, y, s = 1) => { e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${s === 1 ? '' : ` scale(${s.toFixed(4)})`}`; }
  };
};
// a picture that only a canvas uses: asked for once, again after a while if it does not come
const sheet = (url, name, then) => { let asked = false; const q = { im: null, load() { if (asked) return q; asked = true; const i = new Image(); i.src = url(`img/${name}.webp`); i.decode().then(() => window.createImageBitmap ? createImageBitmap(i) : i).then(b => { q.im = b; if (then) then(b); dispatchEvent(new Event('scroll')); }).catch(() => { setTimeout(() => { asked = false; }, 2500); }); return q; } }; return q; };

/* ---------- September and October ---------- */
function sep(o) {
  const { clamp, mix, ease, url } = o, { $, $$, seg, go, fade, at } = kit(o);
  let vw = 1, vh = 1, over = 0, tall = false, T = 0;

  /* the gym is one long room: the picture moves on from the elliptical to the dumbbells. Both figures are short films, drawn frame by frame at their own speed */
  const gym = $('#gym'), belt = $('.gymb', gym), room = $('.rm', gym), LINE = .7143, WIDE = 2.3231;
  const film = (sel, name, n, cols, w, h, fps) => { const cv = $(sel, gym), g = cv.getContext('2d'), s = sheet(url, name); let was = -1; cv.width = w; cv.height = h; return { cv, sh: cv.previousElementSibling, r: w / h, load: s.load, draw(t) { const f = Math.floor(t * fps) % n; if (!s.im || f === was) return; was = f; g.clearRect(0, 0, w, h); g.drawImage(s.im, w * (f % cols), h * (f / cols | 0), w, h, 0, 0, w, h); }, renew() { was = -1; } }; };
  const run = film('.run', 'au_run', 24, 6, 480, 623, 24), lift = film('.lft', 'au_lift', 32, 7, 400, 491, 21); let X = [0, 0];
  const place = (q, x, y, h) => { const w = h * q.r; q.cv.style.width = w.toFixed(1) + 'px'; q.cv.style.height = h.toFixed(1) + 'px'; q.cv.style.left = (x - w / 2).toFixed(1) + 'px'; q.cv.style.top = (y - h).toFixed(1) + 'px'; q.sh.style.width = w * .98 + 'px'; q.sh.style.left = (x - w * .49).toFixed(1) + 'px'; q.sh.style.top = (y - w * .115).toFixed(1) + 'px'; };

  /* the dial: 110 problems on a scale up to 120, easy, medium and hard one after the other */
  const NS = 'http://www.w3.org/2000/svg', neet = $('#neet'), dial = $('.dial', neet), EASY = 31, MED = 72, HARD = 7, SUM = EASY + MED + HARD, MAX = 120, R = 262, CX = 320, CY = 300;
  const mk = (t, a, par = dial, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); par.append(e); if (txt !== undefined) e.textContent = txt; return e; };
  const ang = n => (-135 + 270 * n / MAX) * Math.PI / 180, pt = (n, r) => [CX + r * Math.sin(ang(n)), CY - r * Math.cos(ang(n))].map(q => q.toFixed(1)), arc = (a, b, r) => `M${pt(a, r)}A${r} ${r} 0 ${(b - a) * 270 / MAX > 180 ? 1 : 0} 1 ${pt(b, r)}`;
  dial.innerHTML = `<defs><radialGradient id="df" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#5a49c4"/><stop offset=".55" stop-color="#33267f"/><stop offset="1" stop-color="#1c1350"/></radialGradient><linearGradient id="dr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f7df0"/><stop offset=".5" stop-color="#4b3ba6"/><stop offset="1" stop-color="#2a1e6c"/></linearGradient><linearGradient id="dn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9db8"/><stop offset=".45" stop-color="#ff4f7f"/><stop offset="1" stop-color="#c11f52"/></linearGradient><radialGradient id="dh" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ffc0d2"/><stop offset=".75" stop-color="#ff4f7f"/><stop offset="1" stop-color="#b81a4b"/></radialGradient></defs>`;
  mk('circle', { cx: CX, cy: CY, r: 306, fill: 'url(#dr)' }); mk('circle', { cx: CX, cy: CY, r: 294, fill: 'url(#df)' }); mk('path', { d: `M${CX - 238} ${CY - 150}A282 282 0 0 1 ${CX + 40} ${CY - 279}`, stroke: '#fff', 'stroke-opacity': .22, 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' });
  mk('path', { d: arc(0, MAX, R), stroke: '#130b3d', 'stroke-width': 42, 'stroke-linecap': 'round', fill: 'none' });
  const part = [[0, EASY, '#2fd08a', '#9ff5cb'], [EASY, EASY + MED, '#ffb01f', '#ffe6a3'], [EASY + MED, SUM, '#ff4a4a', '#ffb3ab']].map(([a, b, c, l]) => { const q = [[c, 30, R], [l, 6, R + 7]].map(([s, w, r]) => mk('path', { d: arc(a, b, r), stroke: s, 'stroke-width': w, 'stroke-linecap': 'round', fill: 'none' })), n = q.map(e => e.getTotalLength()); return { a, b, q, n }; });
  for (let n = 0; n <= MAX; n += 5) { const big = n % 20 === 0, a = pt(n, 228), b = pt(n, big ? 204 : 215); mk('path', { d: `M${a}L${b}`, stroke: '#d9d0ff', 'stroke-opacity': big ? .95 : .5, 'stroke-width': big ? 6 : 3.5, 'stroke-linecap': 'round' }); if (big) { const q = pt(n, 176); mk('text', { x: q[0], y: +q[1] + 9, class: 'tk' }, dial, n); } }
  const hand = mk('g', {}); mk('path', { d: `M${CX - 13} ${CY + 34}L${CX - 4} ${CY - 196}Q${CX} ${CY - 206} ${CX + 4} ${CY - 196}L${CX + 13} ${CY + 34}Q${CX} ${CY + 46} ${CX - 13} ${CY + 34}Z`, fill: 'url(#dn)' }, hand); mk('circle', { cx: CX, cy: CY, r: 30, fill: 'url(#dh)' });
  const num = mk('text', { x: CX, y: CY + 154, class: 'big' }, dial, 0); mk('text', { x: CX, y: CY + 196, class: 'of' }, dial, '/ 1300 Solved');
  const rows = [['Easy', 261, '#4fe3a3'], ['Medium', 801, '#ffc04d'], ['Hard', 238, '#ff7b78']].map(([t, all, c], i) => { const x = CX + (i - 1) * 212; mk('text', { x, y: 652, class: 'kd', style: `fill:${c}` }, dial, t); return { all, e: mk('text', { x, y: 694, class: 'kn' }, dial) }; });
  let shown = -1; const count = n => { const k = Math.round(n); if (k === shown) return; shown = k; num.textContent = k; [Math.min(EASY, k), clamp(k - EASY, 0, MED), clamp(k - EASY - MED, 0, HARD)].forEach((q, i) => { rows[i].e.textContent = `${q}/${rows[i].all}`; }); };
  const point = n => { hand.setAttribute('transform', `rotate(${(-135 + 270 * n / MAX).toFixed(2)} ${CX} ${CY})`); part.forEach(q => { const k = clamp((n - q.a) / (q.b - q.a)); q.q.forEach((e, i) => { e.style.strokeDasharray = `${(k * q.n[i]).toFixed(1)} 9999`; e.style.visibility = k > .004 ? '' : 'hidden'; }); }); count(n); };
  point(0);

  /* lines of code on two rings above the head */
  const desk = $('.desk', neet), CODE = [['def twoSum(nums):', 0], ['heappush(h, x)', 5], ['while lo < hi:', 1], ['O(n log n)', 2], ['return root', 2], ['seen = set()', 3], ['for i in range(n):', 3], ['dp[i] += dp[i-1]', 4]], HUE = ['#7fe3ff', '#ffd257', '#ff8fbd', '#8ff0a8', '#cbb8ff', '#ffa65c'];
  const code = CODE.map(([t, c], i) => { const e = document.createElement('code'); e.textContent = t; e.style.color = HUE[c]; neet.append(e); return { e, ring: i % 2, a: (i >> 1) / (CODE.length / 2) * TAU + (i % 2) * .8 }; }); let DX = 0, DY = 0, DW = 1, DZ = 1;

  return {
    size(q) {
      ({ vw, vh, over, tall } = q); const f = tall ? .765 : .74, foot = vh * (tall ? .862 : .9) + over; let h = Math.max((f * vh + over) / LINE, ((1 - f) * vh + over) / (1 - LINE)) * (tall ? 1.03 : 1.2); let w = h * WIDE; if (w < vw * 1.8) { w = vw * 1.8; h = w / WIDE; }
      room.style.width = w + 'px'; room.style.top = (f * vh + over - LINE * h).toFixed(1) + 'px'; belt.style.width = w + 'px'; const a = tall ? .46 * w : vw * .62, b = .765 * w; place(run, a, foot, tall ? Math.min(vh * .5, vw * 1.2) : vh * .66); place(lift, b, foot, tall ? Math.min(vh * .49, vw * 1.1) : vh * .655); X = [vw * (tall ? .5 : .6) - a, Math.max(vw * (tall ? .5 : .62) - b, vw - w)];
      const dw = tall ? Math.min(vw * .6, vh * .275) : Math.min(vh * .62, vw * .4); dial.style.width = dw + 'px'; dial.style.left = (tall ? vw * .045 : vw * .075) + 'px'; dial.style.top = (tall ? Math.max(vh * .142, 120) : vh * .255) + over + 'px';
      DW = tall ? Math.min(vw * .93, vh * .445) : Math.min(vh * .745, vw * .5); DX = tall ? vw * .5 - DW * .5 : vw * .685 - DW * .5; DY = vh * (tall ? .888 : .955) + over - DW * .912; DZ = DW * (tall ? .15 : .27); desk.style.width = DW + 'px'; at(desk, DX, DY); code.forEach(c => { c.e.style.fontSize = Math.max(tall ? 13 : 12, DW * .031) + 'px'; c.e.hidden = tall && c.e.textContent.length > 14; });
    },
    draw(v, dt) {
      T += dt; let alive = false; const g = seg(v, .8, .84) * (1 - go(v, 3.02, 3.42)), wipe = seg(v, .8, 1.42); fade(gym, g); { const m = wipe >= 1 || g < .004 ? '' : `linear-gradient(96deg,transparent ${(100 - 134 * wipe).toFixed(1)}%,#000 ${(134 - 134 * wipe).toFixed(1)}%)`; if (gym._m !== m) { gym._m = m; gym.style.webkitMaskImage = gym.style.maskImage = m; } } // it comes in from the right behind the blackboard, with a soft edge
      if (v > -2.5 && v < 4.5) { run.load(); lift.load(); }
      if (g > .004) { const p = go(v, 1.95, 2.72); at(belt, mix(X[0], X[1], p) + (1 - go(v, .8, 1.5)) * vw * .22 - go(v, 3, 3.5) * vw * .06, 0); if (p < .999) run.draw(T); if (p > .001) lift.draw(T); alive = true; }
      const n = go(v, 3.25, 3.65) * (1 - go(v, 4.62, 4.9)); fade(neet, n);
      if (n > .004) {
        const k = seg(v, 3.5, 4.28), N = SUM * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)); point(N + (k > 0 && k < 1 ? .35 * Math.sin(T * 31) : 0) * (N > 1 ? 1 : 0)); const up = (1 - go(v, 3.25, 3.7)) * vh * .08 - go(v, 4.6, 4.95) * vh * .08; dial.style.transform = `translate3d(0,${up.toFixed(1)}px,0)`; at(desk, DX, DY + up * 1.4);
        const hx = DX + DW * (tall ? .8 : .755), hy = DY - DW * (tall ? .035 : .02) + up * 1.4, turn = T * .32 + v * 1.1;
        code.forEach(c => { const a = c.a + turn * (c.ring ? 1 : -.82), z = Math.sin(a), rx = DZ * (c.ring ? 1 : .86), x = hx + Math.cos(a) * rx, y = hy + z * DW * (tall ? .08 : .05) - (c.ring ? 0 : DW * (tall ? .24 : .165)) - Math.cos(a) * DW * .02, s = .8 + .24 * z; c.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) scale(${s.toFixed(3)})`; c.e.style.opacity = (.48 + .26 * (z + 1)).toFixed(3); const f = z > 0 ? '4' : '1'; if (c.f !== f) { c.f = f; c.e.style.zIndex = f; } });
        alive = true;
      }
      return alive;
    }
  };
}

/* ---------- November: the parade comes down the avenue ---------- */
function nov(o) {
  const { clamp, mix, url } = o, { $, seg, go, fade, at } = kit(o), box = $('#parade'), street = $('.street', box), road = $('.road', box), cv = $('canvas', box), g = cv.getContext('2d'), pair = $('.pair', box), pic = sheet(url, 'au_float');
  const AT = { pup: [0, 0, 600, 499], cat: [610, 0, 529, 540], turkey: [1220, 0, 600, 468], dino: [0, 550, 529, 540], star: [610, 550, 600, 433], pony: [1220, 550, 600, 537] }, HELP = [[0, 178], [186, 183], [377, 174], [559, 176], [743, 170], [921, 170], [1099, 172], [1279, 183]];
  // metres: X to the right of the middle of the road, Y above it, z ahead. The vanishing point of the street is at VX, VY of its picture
  const EYE = 1.75, VX = .4975, VY = .587, GAP = 15.5, FIRST = 3.6, KIND = [['pup', -1.5, 6.4], ['turkey', 1.2, 6.6], ['cat', -1, 5.8], ['dino', 1.3, 6], ['star', -1.3, 6.4], ['pony', .9, 6.4]], LOOP = GAP * KIND.length;
  let vw = 1, vh = 1, over = 0, tall = false, T = 0, F = 1, D = 1, W = 1, H = 1, cx = 0, hy = 0, PW = 1;
  return {
    size(q) {
      ({ vw, vh, over, tall } = q); const vy = vh * (tall ? .56 : .585) + over, all = vh + 2 * over; let w = tall ? Math.max(vw * 3.3, vh * 1.25) : Math.max(vw * 1.06, (all - vy) / ((1 - VY) * .5625) * 1.02, (vy + vh * .05) / (VY * .5625)); const h = w * .5625; cx = vw * .5; hy = vy; street.style.width = w + 'px'; street.style.left = (cx - VX * w).toFixed(1) + 'px'; street.style.top = (vy - VY * h).toFixed(1) + 'px'; street.style.transformOrigin = `${VX * 100}% ${VY * 100}%`; road.style.top = (vy + (.91 - VY) * h).toFixed(1) + 'px'; // the picture fades out into it
      F = (tall ? .66 : .9) * vh; D = Math.min(devicePixelRatio || 1, 2, 2200 / vw); W = vw; H = all; cv.width = Math.round(W * D); cv.height = Math.round(H * D); PW = tall ? Math.min(vw * .98, vh * .48) : Math.min(vh * .62, vw * .42); pair.style.width = PW + 'px';
    },
    draw(v, dt) {
      if (v > -3) pic.load(); const on = go(v, 1.12, 1.62), off = seg(v, 3.96, 4.42); fade(box, on * (1 - off)); if (off >= 1) return false; if (on < .004) return false; T += dt; const push = .04 * seg(v, 1.2, 5.2); street.style.transform = `translate3d(0,${((1 - on) * vh * .04).toFixed(1)}px,0) scale(${(1 + push).toFixed(4)})`;
      const come = go(v, 1.5, 2.05), px = vw * (tall ? .5 : .735) - PW / 2; at(pair, px, H + 2 - PW * 1.018 + (1 - come) * PW * 1.1);
      if (!pic.im) return true; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const way = (v - 2.55) * 24 + T * 1.5, L = KIND.map(([n, X, w], i) => { let z = 19 + i * GAP - way; z = FIRST + ((z - FIRST) % LOOP + LOOP) % LOOP; return { n, X, w, z, i }; }).sort((a, b) => b.z - a.z), lift = (1 - on) * vh * .04;
      for (const { n, X, w, z, i } of L) {
        const s = F / z, [ax, ay, aw, ah] = AT[n], seen = clamp((FIRST + LOOP - z) / 16) * (tall ? clamp((z - 6.5) / 3) : 1), sway = Math.sin(T * .8 + i * 2.1), bx = cx + (X + .35 * sway) * s, alt = 7.9 + .35 * Math.sin(T * 1.05 + i * 1.7), by = hy + lift - (alt - EYE) * s, bw = w * s, bh = bw * ah / aw, tilt = .045 * Math.sin(T * .7 + i * 1.3);
        const crew = [-2.5, 2.5, -1.15, 1.2].map((hx, k) => { const hz = z + [2.6, 2.2, -1.6, -2][k]; return { hz, k, x: cx + hx * F / hz, s: F / hz, y: hy + lift + EYE * F / hz }; }).filter(c => c.hz > 2.6);
        g.globalAlpha = seen; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineCap = 'round';
        const hand = crew.map(c => { const [hx, hw] = HELP[(i * 4 + c.k) % 8], hh = 1.62 * c.s, ww = hh * hw / 300, step = Math.abs(Math.sin(T * 4.4 + c.k * 1.9 + i)) * .05 * c.s; return { ...c, hx, hw, hh, ww, top: c.y - hh - step, a: seen * clamp((c.hz - 2.6) / 2.2) }; });
        for (const c of hand) for (const e of [-1, 1]) { const x0 = c.x + e * c.ww * .44, y0 = c.top + c.hh * .15, x1 = bx + ((c.x > bx ? 1 : -1) * .26 + e * .07) * bw, y1 = by + bh * .33; g.globalAlpha = c.a * .85; g.lineWidth = Math.max(.7, .035 * s); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mix(x0, x1, .5) + (x0 - x1) * .1, mix(y0, y1, .42), x1, y1); g.stroke(); }
        const crewDraw = far => { for (const c of hand) if ((c.hz > z) === far && c.x > -c.ww && c.x < W + c.ww) { g.globalAlpha = c.a; g.fillStyle = 'rgba(20,18,40,.22)'; g.beginPath(); g.ellipse(c.x, c.y, c.ww * .42, c.ww * .09, 0, 0, TAU); g.fill(); g.drawImage(pic.im, c.hx, 1100, c.hw, 300, c.x - c.ww / 2, c.top, c.ww, c.hh); } };
        crewDraw(true); if (by + bh > -20) { g.globalAlpha = seen; g.save(); g.translate(bx, by); g.rotate(tilt); g.drawImage(pic.im, ax, ay, aw, ah, -bw / 2, -bh / 2, bw, bh); g.restore(); } crewDraw(false);
      }
      g.globalAlpha = 1; return true;
    }
  };
}

/* ---------- December: the tree. Its glass balls change colour in waves, from the top down, while the page is scrolled; bands of light wind around it ---------- */
function dec(o) {
  const { clamp, mix, ease } = o, { $, seg } = kit(o), box = $('.xt'), img = $('img', box), back = $('.lb', box), front = $('.lf', box), RT = 1200 / 1822;
  // where the balls are in the picture: x, y, radius in thousandths (of the width, the height, the width)
  const BALL = [[513,166,21],[571,215,16],[380,253,28],[428,251,22],[473,290,18],[423,321,37],[537,338,20],[680,329,27],[603,374,32],[361,344,19],[691,406,27],[396,390,17],[353,408,22],[505,430,19],[261,476,34],[462,472,28],[365,533,33],[645,512,42],[578,521,20],[753,539,23],[311,560,29],[417,597,25],[167,635,37],[242,644,27],[373,630,28],[736,638,35],[862,644,34],[526,673,44],[656,669,25],[160,732,36],[331,723,20],[375,749,34],[840,740,25],[681,768,34],[487,792,35],[586,778,22],[790,798,42],[207,816,46],[135,835,25],[241,774,18],[406,834,21],[625,751,16],[548,586,14],[260,416,18],[625,218,14],[460,126,11],[593,178,12],[403,203,17],[320,296,15],[712,331,14],[281,346,15],[752,396,13],[216,488,18],[148,534,14],[155,597,12],[785,500,12],[715,527,13],[325,471,15],[887,838,15],[917,723,15],[948,817,17],[45,821,18],[53,770,21],[96,704,15],[936,752,15],[813,625,20],[807,572,16],[870,858,17],[581,860,15],[241,564,17],[635,432,12],[548,139,11],[638,260,17],[420,186,12]].map(b => b.map(q => q / 1000)), HUE = [[255, 60, 84], [255, 196, 46], [54, 214, 128], [64, 158, 255], [186, 92, 255], [255, 110, 190]];
  const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`; let vw = 1, vh = 1, U = 1, tall = false, T = 0, W = 1, H = 1, D = 1, PX = 0, PY = 0, atlas = null, cell = [], made = 0;
  const glow = [...HUE, [255, 244, 214]].map(c => { const e = document.createElement('canvas'); e.width = e.height = 96; const g = e.getContext('2d'), r = g.createRadialGradient(48, 48, 0, 48, 48, 48); r.addColorStop(0, css(c.map(q => mix(q, 255, .7)), 1)); r.addColorStop(.16, css(c.map(q => mix(q, 255, .3)), .75)); r.addColorStop(.45, css(c, .22)); r.addColorStop(1, css(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 96, 96); return e; });
  // every ball in every colour, painted once from the picture itself, a few at a time before the tree comes: light and reflections stay
  let sheetOf = null;
  const paint = () => {
    if (atlas || !img.complete || !img.naturalWidth) return false; if (sheetOf) return sheetOf(); const nw = img.naturalWidth, nh = img.naturalHeight, S = 2048, e = document.createElement('canvas'), k = nw / 1200; let x = 0, y = 0, row = 0; cell = BALL.map(([, , r]) => { const c = Math.ceil(r * nw * 2.12 / k * Math.min(1, k)) + 2; if (x + c * HUE.length > S) { x = 0; y += row; row = 0; } const q = { x, y, c }; x += c * HUE.length; row = Math.max(row, c); return q; });
    e.width = S; e.height = y + row; const g = e.getContext('2d'); sheetOf = () => { for (const end = Math.min(BALL.length, made + 4); made < end; made++) { const i = made, [bx, by, r] = BALL[i], q = cell[i], R = r * nw * 1.06; HUE.forEach((c, j) => { const X = q.x + j * q.c; g.save(); g.beginPath(); g.arc(X + q.c / 2, q.y + q.c / 2, q.c / 2 - 1, 0, TAU); g.clip(); g.drawImage(img, bx * nw - R, by * nh - R, 2 * R, 2 * R, X, q.y, q.c, q.c); g.globalCompositeOperation = 'color'; g.fillStyle = css(c); g.fillRect(X, q.y, q.c, q.c); g.globalCompositeOperation = 'soft-light'; g.fillStyle = css(c, .55); g.fillRect(X, q.y, q.c, q.c); g.restore(); }); } if (made >= BALL.length) atlas = e; return !atlas; }; return true;
  };
  const star = (g, x, y, r, a, c) => { g.globalAlpha = a; g.drawImage(glow[c], x - r * 1.5, y - r * 1.5, r * 3, r * 3); g.strokeStyle = '#fff'; g.lineWidth = Math.max(.8, r * .09); g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke(); };
  return {
    size(q) { // on a phone the star stays below the words
      ({ vw, vh, U, tall } = q); if (tall) box.style.setProperty('--mw', Math.min(86, (vh * .84 - Math.max(vh * .225, 188)) * RT / U).toFixed(1)); const w = parseFloat(box.style.getPropertyValue(tall ? '--mw' : '--w')) * U; PX = w * .16; PY = w * .16; W = w + 2 * PX; H = w / RT + 2 * PY; D = Math.min(devicePixelRatio || 1, 1.6, 1400 / W); for (const c of [back, front]) { c.width = Math.round(W * D); c.height = Math.round(H * D); c.style.cssText = `left:${-PX}px;top:${-PY}px;width:${W}px;height:${H}px`; }
    },
    warm: paint,
    draw(v, dt) {
      if (v > 2.2) return false; T += dt; paint(); const w = W - 2 * PX, h = H - 2 * PY, flow = v * 2.1 + T * .16, b = back.getContext('2d'), f = front.getContext('2d'); for (const g of [b, f]) { g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (atlas) BALL.forEach(([bx, by, r], i) => { const k = flow - by * 1.7 + 20 + hash(i) * .3, n = Math.floor(k), t = k - n, a = (n + (hash(i * 7.3) * 6 | 0)) % 6, z = (a + 1) % 6, q = cell[i], R = r * w * 1.06, x = PX + bx * w, y = PY + by * h, e = ease(clamp((t - .5) / .32)); f.globalAlpha = 1; f.drawImage(atlas, q.x + a * q.c, q.y, q.c, q.c, x - R, y - R, 2 * R, 2 * R); if (e > 0) { f.globalAlpha = e; f.drawImage(atlas, q.x + z * q.c, q.y, q.c, q.c, x - R, y - R, 2 * R, 2 * R); } });
      f.globalCompositeOperation = b.globalCompositeOperation = 'lighter';
      BALL.forEach(([bx, by, r], i) => { const k = flow - by * 1.7 + 20 + hash(i) * .3, n = Math.floor(k), t = k - n, z = (n + (t > .62 ? 1 : 0) + (hash(i * 7.3) * 6 | 0)) % 6, p = Math.exp(-(((t - .68) / .17) ** 2)), tw = .5 + .5 * Math.sin(T * 2.3 + i * 2.4), R = r * w * (2 + 1.7 * p); f.globalAlpha = .16 + .12 * tw + .62 * p; f.drawImage(glow[z], PX + bx * w - R, PY + by * h - R, 2 * R, 2 * R); if (p > .5) star(f, PX + (bx - r * .3) * w, PY + by * h - r * .35 * w, r * w * 1.25 * p, (p - .5) * 1.7, 6); });
      // little lamps between the branches
      for (let i = 0; i < 46; i++) { const y = .13 + .72 * hash(i + 3) ** .75, x = .5 + (hash(i * 3 + 1) - .5) * (.1 + .98 * (y - .1)), p = Math.sin(T * (1.4 + hash(i)) + i * 1.9 + v * 6); if (p > .1) star(f, PX + x * w, PY + y * h, w * (.008 + .012 * p), p * .85, i % 7); }
      // the crystal star
      { const p = .75 + .25 * Math.sin(T * 1.7), x = PX + .5 * w, y = PY + .069 * h; f.globalAlpha = .5 * p; f.drawImage(glow[6], x - w * .26, y - w * .26, w * .52, w * .52); for (let i = 0; i < 6; i++) { const a = T * .12 + i * TAU / 12, l = w * (.13 + .035 * Math.sin(T * 2 + i * 1.6)); f.globalAlpha = .2 * p; f.strokeStyle = '#fff6d8'; f.lineWidth = w * .004; f.beginPath(); f.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); f.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); f.stroke(); } }
      // bands of light around the tree: what is behind it goes on the canvas behind the picture
      const TURN = 5.2, N = 210, C1 = [255, 214, 120], C2 = [255, 128, 206], C3 = [128, 214, 255], grown = clamp(ease(seg(v, -1, .15))), tone = q => { const k = ((q % 1) + 1) % 1 * 3, i = Math.floor(k), t = k - i, L = [C1, C2, C3]; return L[i].map((c, j) => mix(c, L[(i + 1) % 3][j], t) | 0); };
      const at = i => { const t = i / N, a = t * TURN * TAU + flow * 1.9, r = w * (.045 + .53 * t ** .92), y = PY + h * (.125 + .745 * t); return [PX + w * .5 + Math.cos(a) * r, y + Math.sin(a) * r * .2, Math.sin(a), t]; }; let p = at(0); f.lineCap = b.lineCap = 'round';
      for (let i = 1; i <= N * grown; i++) { const q = at(i), g = q[2] > 0 ? f : b, d = Math.abs(q[2]), run = .5 + .5 * Math.sin(q[3] * 17 - flow * 7), a = (.3 + .7 * run) * (q[2] > 0 ? .5 + .5 * d : .55) * Math.min(1, q[3] * 9, (1 - q[3]) * 9 + .15), c = tone(q[3] * 1.3 - flow * .35); g.strokeStyle = css(c); for (const [lw, k] of [[.05, .1], [.026, .2], [.011, .42]]) { g.globalAlpha = a * k; g.lineWidth = w * lw; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } g.strokeStyle = '#fffdf2'; g.globalAlpha = a * .85; g.lineWidth = w * .0045; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); p = q; }
      for (let i = 0; i < 26; i++) { const k = ((i / 26 + flow * .045 + hash(i) * .03) % 1), q = at(k * N); if (k > grown) continue; const tw = .5 + .5 * Math.sin(T * 5 + i * 2.7); star(q[2] > 0 ? f : b, q[0], q[1], w * (.012 + .02 * tw), (.35 + .65 * tw) * Math.min(1, k * 12, (1 - k) * 12), i % 7); }
      return true;
    }
  };
}
