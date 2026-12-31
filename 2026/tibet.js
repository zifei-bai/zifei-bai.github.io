/* June and July: the road into Tibet, Kashgar. One stop after the other, each with its own way of moving.
   v is the scroll of the chapter in screens, counted from LEAD: the drive at the start lies before 0. (The data-at of the captions counts the same way; data-bg counts from the start of the chapter.)
   Every number pair below is "from, to" in those screens, so a stop is retimed by changing its pairs.
   Everything is moved with transforms and opacity only; the skirt is drawn on a canvas. */
export default ({ stage, clamp, mix, ease, still, url, bits, heat }) => {
  const $ = (s, e = stage) => e.querySelector(s), $$ = (s, e = stage) => [...e.querySelectorAll(s)], TAU = Math.PI * 2, LEAD = 1.2;
  const seg = (v, a, b) => clamp((v - a) / (b - a)), go = (v, a, b) => ease(seg(v, a, b)), hash = n => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
  let vw = 1, vh = 1, U = 1, over = 0, tall = false, T = 0, mx = 0, my = 0;

  /* a picture: r = width / height, (ax, ay) = the point that is placed and turned around */
  const pic = (sel, r, ax = .5, ay = 1) => ({ e: typeof sel === 'string' ? $(sel) : sel, r, ax, ay, w: 1, h: 1 });
  const wide = (q, w) => { q.w = w; q.h = w / q.r; q.e.style.width = w.toFixed(1) + 'px'; };
  const put = (q, x, y, s = 1, rot = 0, sx = 1, sy = 1) => { q.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${rot ? ` rotate(${rot.toFixed(2)}deg)` : ''} scale(${(s * sx).toFixed(4)},${(s * sy).toFixed(4)}) translate(${(-q.ax * q.w).toFixed(1)}px,${(-q.ay * q.h).toFixed(1)}px)`; };
  const fade = (e, o) => { const k = o.toFixed(3); if (e._o !== k) { e._o = k; e.style.opacity = k; e.style.visibility = o < .004 ? 'hidden' : ''; } };
  const band = (e, top, h) => { e.style.top = top.toFixed(1) + 'px'; e.style.height = h.toFixed(1) + 'px'; };

  const stops = [];
  const stop = (id, from, to, make) => { const box = $('#' + id), s = { box, from, to, on: null, ...make(box) }; stops.push(s); return s; };

  /* ---------- the plateau road, drawn on a canvas: it comes towards us for as long as we look, and faster while the page is scrolled ---------- */
  // where the things beside the road are in tb_plateau: x, y, width, height
  const AT = { fan: [8, 8, 620, 336], yak: [638, 8, 430, 335], stupa: [1078, 8, 260, 311], graze: [8, 354, 430, 282], mani: [448, 354, 250, 256], calf: [708, 354, 250, 239], tent: [968, 354, 480, 237], sheep: [8, 646, 330, 234], wood: [348, 646, 24, 200], rocks: [382, 646, 330, 186], tuft: [722, 646, 270, 161], bloom: [1002, 646, 300, 146], stone: [1312, 646, 130, 142], flags: [8, 890, 1000, 131], blob: [1018, 890, 128, 128], hill1: [8, 1038, 560, 170], hill2: [578, 1038, 560, 170] };
  const plateau = (cv, sheet) => { // metres: d = distance ahead, X = to the right of the middle of the road
    let EYE = 3; const g = cv.getContext('2d'), FAR = 420, LANE = 1.75, N = 60, NEAR = [160, 172, 82], AWAY = [222, 188, 98], TAR = [98, 100, 116], TARF = [168, 158, 158], rgb = (a, b, t, k = 1) => `rgb(${mix(a[0], b[0], t) * k | 0},${mix(a[1], b[1], t) * k | 0},${mix(a[2], b[2], t) * k | 0})`;
    // bends and dips of the road, as functions of the way driven
    const turn = z => .1 * Math.sin(z / 74) + .055 * Math.sin(z / 31 + 2), side = z => -7.4 * Math.cos(z / 74) - 1.705 * Math.cos(z / 31 + 2), up = z => .75 * Math.sin(z / 88) + .3 * Math.sin(z / 37 + 1), rise = z => .75 / 88 * Math.cos(z / 88) + .3 / 37 * Math.cos(z / 37 + 1);
    let W = 1, H = 1, D = 1, ok = false, asked = false, p = 40, pace = 11, spot = null, pic = sheet; const ask = () => { if (asked || !sheet.complete || !sheet.naturalWidth) return; asked = true; bits(sheet).then(b => { pic = b; heat(g, b); setTimeout(() => { ok = true; }, 400); }).catch(() => { asked = false; }); }, whole = y => Math.round(y * D) / D;
    return {
      ask, // unpack the sheet long before it is needed: done while the road comes in, it held up the scroll
      size(w, h) { D = Math.min(devicePixelRatio || 1, 2, 1800 / w); W = w; H = h; cv.width = Math.round(w * D); cv.height = Math.round(h * D); cv.style.width = w + 'px'; cv.style.height = h + 'px'; },
      get heading() { return turn(p); },
      go(dt, dv, way = 1) { pace = mix(pace, still ? 0 : 11 + Math.min(60, dv / Math.max(dt, .008) * 26), 1 - Math.exp(-dt * 6)); p += way * (pace * dt + (still ? dv * 40 : 0)); },
      at: (d, X) => spot ? spot(d, X) : [0, 0, 1], // a place on the road: x, y and the pixels of a metre there (nothing yet if we come in from further down)
      draw(hor, F, cx, eye) { // hor: height of the horizon, F: pixels of one metre at one metre, eye: how high we look from
        EYE = eye; if (!ok) ask(); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const c0 = side(p), t0 = turn(p), h0 = up(p), r0 = rise(p) * .92, sx = d => side(p + d) - c0 - t0 * d - LANE, lift = d => up(p + d) - h0 - r0 * d, Y = d => hor + (EYE - lift(d)) * F / d;
        const things = [], add = (n, X, d, w, o = {}) => { if (d > 3.2) things.push({ n, X, d, w, ...o }); }, each = (step, to, f) => { for (let k = Math.ceil((p + 3) / step); k * step < p + to; k++) f(k, k * step - p, hash(k + step), hash(k * 1.7 + step), hash(k * 2.3 + step)); }; spot = (d, X) => [cx + (sx(d) + X) * F / d, Y(d), F / d];
        each(8, 150, (k, d) => things.push({ d, dash: 1 }));
        each(4.2, 170, (k, d, a, b) => [-1, 1].forEach(s => { const q = hash(k * 3.1 + s); if (q < .62) add(q < .3 ? 'tuft' : q < .52 ? 'bloom' : 'rocks', s * (5.6 + (s > 0 ? a : b) ** 1.5 * 22), d + b, q < .3 ? 1.7 : q < .52 ? 1.9 : 2.6, { flip: b > .5 }); }));
        each(15, 230, (k, d, a, b, c) => { const s = k % 2 ? 1 : -1, n = ['yak', 'graze', 'sheep', 'yak', 'calf', 'graze'][c * 6 | 0]; add(n, s * (8.5 + a * 13), d, n === 'calf' ? 2.5 : n === 'sheep' ? 3 : 4.2, { flip: n === 'graze' ? s > 0 : s < 0 }); if (b > .5) add(b > .75 ? 'calf' : 'yak', s * (15 + b * 12), d + 5, b > .75 ? 2.4 : 4.1, { flip: s < 0 }); });
        each(44, 330, (k, d, a) => { const s = k % 2 ? -1 : 1, [n, w, x] = [['stupa', 7.5, 15], ['tent', 10, 19], ['fan', 15, 17], ['mani', 4.6, 9]][((k % 4) + 4) % 4]; add(n, s * (x + a * 5), d, w); });
        each(50, 200, (k, d) => add('stone', 5.1, d, 1)); each(118, 330, (k, d) => add('gate', 0, d + 60, 13.6));
        each(27, FAR, (k, d, a, b) => { add('hill' + (k % 2 ? 1 : 2), 46 + a * 60, d, 52 + b * 46, { flat: 1 }); add('hill' + (k % 2 ? 2 : 1), -(46 + b * 60), d + 11, 52 + a * 46, { flat: 1, flip: 1 }); });
        things.sort((a, b) => b.d - a.d);
        const near = Math.max(2.4, EYE * F / (H - hor) * .8), z = i => near * (FAR / near) ** (1 - i / N); let j = 0;
        const quad = (a, b, d1, d2, y1, y2, fill) => { const s1 = F / d1, s2 = F / d2, m1 = cx + sx(d1) * s1, m2 = cx + sx(d2) * s2; g.fillStyle = fill; g.beginPath(); g.moveTo(m1 + a * s1, y1); g.lineTo(m1 + b * s1, y1); g.lineTo(m2 + b * s2, y2); g.lineTo(m2 + a * s2, y2); g.fill(); };
        const card = t => {
          const { d, X, w } = t, s = F / d; if (t.dash) { if (d > near) quad(-.1, .1, d + 3.4, d, Y(d + 3.4), Y(d), '#fff1c9'); return; }
          const [ax, ay, aw, ah] = AT[t.n === 'gate' ? 'flags' : t.n], x = cx + (sx(d) + X) * s, y = Y(d) + (t.flat ? .5 * s : .06 * s), ww = w * s, hh = ww * ah / aw; if (x + ww < -60 || x - ww > W + 60) return; const far = t.flat ? FAR : t.n === 'gate' || w > 4.5 ? 330 : 200; g.globalAlpha = clamp((far - d) / (far * .16)) * clamp((d - 3.2) / 1.6);
          if (t.n === 'gate') { const [bx, by, bw, bh] = AT.wood, top = y - 6.6 * s; for (const q of [-1, 1]) g.drawImage(pic, bx, by, bw, bh, x + q * w / 2 * s - .17 * s, top - .2 * s, .34 * s, 6.8 * s); g.drawImage(pic, ax, ay, aw, ah, x - ww / 2, top, ww, hh); g.globalAlpha = 1; return; }
          if (!t.flat) { const [bx, by, bw, bh] = AT.blob; g.drawImage(pic, bx, by, bw, bh, x - ww * .58, y - ww * .09, ww * 1.16, ww * .17); }
          if (t.flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(pic, ax, ay, aw, ah, -ww / 2, y - hh, ww, hh); g.restore(); } else g.drawImage(pic, ax, ay, aw, ah, x - ww / 2, y - hh, ww, hh); g.globalAlpha = 1;
        };
        for (let i = 0; i < N; i++) { // from the horizon to our feet: a strip of ground, then what stands on it
          const d1 = z(i), d2 = z(i + 1), y1 = whole(Y(d1)), y2 = i === N - 1 ? H + 2 : whole(Y(d2)), t = d2 / (d2 + 85); if (y2 <= y1) { if (ok) while (j < things.length && things[j].d >= d2) card(things[j++]); continue; } g.fillStyle = rgb(NEAR, AWAY, t, 1 + .035 * Math.sin((p + d2) / 5) * (1 - t)); g.fillRect(0, y1 - (i ? 0 : 3), W, y2 - y1 + (i ? 0 : 3));
          quad(-4.9, 4.9, d1, d2, y1, y2, rgb([226, 206, 150], [230, 206, 140], t)); quad(-4.05, 4.05, d1, d2, y1, y2, rgb(TAR, TARF, t)); quad(-3.7, -3.52, d1, d2, y1, y2, '#fffaf0'); quad(3.52, 3.7, d1, d2, y1, y2, '#fffaf0');
          if (ok) while (j < things.length && things[j].d >= d2) card(things[j++]);
        }
      }
    };
  };

  /* ---------- the road into Tibet: out in the open first, then from the back seat (on a phone held upright: from in front, the car comes up the road until both faces are near), then small on the hairpins ---------- */
  const BEND = [[-9, 98], [0, 91], [5, 88.3], [10, 86.4], [17, 85.6], [30, 85.2], [50, 85], [70, 84.9], [82, 84.6], [89, 83.7], [93.5, 81.8], [95.3, 79.5], [94.5, 77], [91, 74.8], [85, 73.5], [75, 73.1], [50, 73], [25, 72.8], [15, 72.2], [8, 70.3], [4.8, 67.6], [5.6, 64.9], [9.5, 62.8], [16, 61.8], [30, 61.4], [50, 61.2], [75, 60.9], [84, 60.4], [90.5, 59], [94.3, 56.4], [93.6, 53.8], [90, 51.6], [84, 50.4], [75, 50.2], [50, 50], [25, 49.9], [16, 49.5], [9.5, 48], [6, 45.4], [7, 42.8], [11, 40.8], [18, 39.7], [30, 39.4], [50, 39.2], [75, 38.9], [84, 38.2], [91, 36.8], [93.6, 34.6], [92.5, 32.3], [88, 30.2], [80, 29.3], [50, 29], [25, 28.9], [15, 28], [9.8, 26.3], [9, 24.6], [11, 22.6], [16, 21.2], [25, 20.4], [50, 20], [75, 19.6], [84, 18.8], [88.6, 17.4], [89.6, 15.9], [88, 14.2], [83, 13], [75, 12.6], [58, 12.7]];
  stop('t-road', -3.4, 6.7, box => {
    const RT = .6636, land = pic($('.land', box), RT, 0, 0), beside = $$('.land2', box).map(e => pic(e, RT, 0, 0)), word = $$('.tw', box), car = pic($('.car', box), 1.5578, .5, .93), sh = $('.shd', box), rims = $$('.whl', box), dust = $$('.puff', box), sky = $$('.cl', box);
    const range = $$('.rg', box).map(e => pic(e, 5.2863)), cab = $('.cab', box), roof = $('.roof', cab), sides = $('.sides', cab), front = $('.seats', cab), low = $('.low', cab), nav = $('.nav', cab), lid = $('.lid', cab), say = $('.incar', box), nose = pic($('.nose', box), 1300 / 898, .5, .955), nsh = $('.nsh', box), nr = $$('.nose .rim', box), ground = plateau($('.rd', box), $('.src', box)); let C = {}, last = null, q0 = 0, roll = 0, spin = 0;
    // a smooth line through the points, then points at equal distances along it
    const P = []; for (let i = 0; i < BEND.length - 1; i++) for (let k = 0; k < 10; k++) { const t = k / 10, at = j => BEND[clamp(j, 0, BEND.length - 1)], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; P.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t) / 100)); }
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], (P[i][1] - P[i - 1][1]) / RT)); const all = L[L.length - 1];
    const on = q => { const d = clamp(q) * all; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L[m] > d ? b = m : a = m; } const t = (d - L[a]) / (L[b] - L[a] || 1); return [mix(P[a][0], P[b][0], t), mix(P[a][1], P[b][1], t)]; };
    return {
      near: ground.ask,
      size() {
        wide(land, Math.max(vw * 1.03, (vh + 2 * over) * RT * (tall ? 1.2 : 1.1))); beside.forEach(q => wide(q, land.w)); wide(car, land.w * (tall ? .22 : .175)); car.e.style.height = car.h + 'px'; sh.style.width = car.w + 'px'; rims.forEach(e => { e.style.width = car.w * .2 + 'px'; }); dust.forEach(e => { e.style.width = e.style.height = car.w * .16 + 'px'; });
        range.forEach(q => wide(q, tall ? vw * 2.1 : Math.max(vw * .5, vh * 1.3))); ground.size(vw, vh + over);
        // the inside of the car: one picture on a wide screen; on a phone the roof goes to the top, the seats to the bottom, the pillars get longer
        const w = tall ? Math.min(vw * 1.16, vh * .74) : Math.max(vw * 1.04, (vh + 2 * over) * 1.66), h = w * .5625, x = (vw - w) / 2, y = tall ? Math.max(44, vh * .055) : -over, dash = tall ? vh * .8 : y + .5347 * h, top = dash - .5347 * h, set = (e, l, t, a, b) => { e.style.left = l.toFixed(1) + 'px'; e.style.top = t.toFixed(1) + 'px'; e.style.width = a.toFixed(1) + 'px'; e.style.height = b.toFixed(1) + 'px'; };
        set(roof, x, y, w, .27006 * h); set(lid, x, y - over - vh * .12, w, over + vh * .12 + 1.5); set(sides, x, y + .27 * h - 1, w, dash - y - .27 * h + 2); set(front, x, top, w, w * .606); set(low, x, top + w * .606 - 1, w, Math.max(0, vh + over + vh * .05 - top - w * .606)); set(nav, x + w * .4395, top + h * .588, w * .1375, h * .137); nav.style.fontSize = w * .0125 + 'px'; C = { w, h, x, y, dash, top, rb: y + .27 * h };
        if (tall) { wide(nose, vw * 1.4); nose.e.style.height = nose.h + 'px'; nsh.style.width = nose.w * .98 + 'px'; }
        const m = y + .265 * h; if (tall) { say.style.left = vw * .07 + 'px'; say.style.top = vh * .145 + 'px'; say.style.width = vw * .86 + 'px'; } else { say.style.left = x + w * .328 + 'px'; say.style.top = m + h * .012 + 'px'; say.style.width = w * .312 + 'px'; }
      },
      draw(v, dt) {
        const dv = last === null ? 0 : Math.abs(v - last); last = v;
        const B = vh + over - land.h, q = mix(.012, .985, Math.min(1, seg(v, 3.6, 5.95) * 1.02 - .01 * Math.sin(Math.PI * seg(v, 3.6, 5.95)))), [px, py] = on(q), a = on(q - .006), b = on(q + .006), dx = b[0] - a[0], dy = (b[1] - a[1]) / RT, l = Math.hypot(dx, dy) || 1;
        // the open road; then we sit in the car; then we fly out through the windscreen, the mountain comes up behind the meadows, and the meadows sink while we get to its foot
        const inn = go(v, .55, 1.35), out = seg(v, 2.35, 3.05), sink = go(v, 2.95, 3.65), hor = mix(vh * (tall ? .56 : .6), tall ? vh * .53 : C.y + .4 * C.h, inn), F = mix(tall ? vh * .66 : Math.max(vw * .56, vh * .8), tall ? vh * .66 : C.w * .56, inn), cx = vw * mix(.5, tall ? .5 : .505, inn), eye = tall ? mix(4.6, 2.9, inn) : 3.4;
        if (sink < 1) { ground.go(dt, dv, tall ? -1 : 1); ground.draw(hor, F, cx, eye); }
        const down = sink * vh * .75, th = ground.heading; box.classList.toggle('gone', sink >= 1); $('.rd', box).style.transform = `translate3d(0,${down.toFixed(1)}px,0)`; if (sink < 1) range.forEach((e, i) => put(e, vw * .5 - th * F * .9 - mx * U + (i - 1) * (e.w - 1), hor + e.h * .055 + down, 1, 0, i === 1 ? 1 : -1, 1));
        sky.forEach((e, i) => { fade(e, 1 - sink); e.style.transform = `translate3d(${(vw * [.07, .72, .3][i] - th * F * .35 - mx * U * .6).toFixed(1)}px,${(hor - vh * (tall ? [.17, .19, .13] : [.27, .33, .2])[i] + down * .4).toFixed(1)}px,0) scale(${(tall ? [.8, .45, .4] : [1, .8, .5])[i]})`; });
        const lt = go(v, -.7, -.15), lo = go(v, .4, .7); word.forEach(e => { fade(e, lt * (1 - lo)); e.style.transform = `translate(-50%,-50%) translate3d(0,${(-(1 - lt) * U * 12 - lo * U * 10).toFixed(1)}px,0)`; });
        // the roof comes from above, the seats from below; at the end everything grows past us, away from the point the road runs to
        const w = 1 - inn, thru = out ** 1.8, jog = still ? 0 : (Math.sin(T * 7.3) * .6 + Math.sin(T * 12.1) * .4) * U * .16, here = w < 1 && out < 1; cab.style.visibility = here ? '' : 'hidden'; if (here) { cab.style.transformOrigin = `${cx.toFixed(1)}px ${hor.toFixed(1)}px`; cab.style.transform = thru ? `scale(${(1 + thru * 2.1).toFixed(4)})` : ''; fade(cab, 1 - ease(seg(out, .8, 1)));
          const a = -w * (C.dash + over + 20) + jog * .6 - thru * vh * .24, b = w * (vh * 1.1 + over - C.top) + jog + thru * vh * .3, t = `translate3d(${(-mx * U * .7).toFixed(1)}px,${a.toFixed(1)}px,0)`, u = `translate3d(${(-mx * U * .9).toFixed(1)}px,${b.toFixed(1)}px,0)`; roof.style.transform = lid.style.transform = t; front.style.transform = low.style.transform = nav.style.transform = u;
          sides.style.transform = `translate3d(${(-mx * U * .8).toFixed(1)}px,${a.toFixed(1)}px,0) scale(1,${((C.dash - C.rb + b - a + 3) / (C.dash - C.rb + 2)).toFixed(4)})`; // the pillars keep the two together
        }
        // held upright: we drive ahead of the car and look back at it. It is far away at first, comes near, and at the end it passes us
        if (tall) {
          const s0 = F / 64, s1 = nose.w / 6.4, near = go(v, .25, 1.4), sm = mix(s0, s1, near ** 1.5), d = F / sm, [gx, gy] = ground.at(Math.max(3.3, d), 1.75), k = sm / s1, pass = seg(v, 2.35, 3.05), leave = pass * pass * (1.6 - .6 * pass), on = go(v, -.75, -.45) * (pass < 1 ? 1 : 0), g = 1 + leave * .55 + .13 * seg(v, 1.4, 2.6);
          const hop = still ? 0 : (Math.sin(T * 9.1) * .5 + Math.sin(T * 14.7) * .3) * U * .22 * k, x = mix(gx, vw * .43, near) + leave * vw * 1.5, y = mix(gy, vh * .868, near) + leave * vh * .3; fade(nose.e, on); fade(nsh, on * .9);
          if (on) { spin += dt * (still ? 0 : 420) + dv * 700; put(nose, x, y + hop, k * g, still ? 0 : Math.sin(T * 5.3) * .25 * k); nsh.style.transform = `translate3d(${x.toFixed(1)}px,${(y + 1).toFixed(1)}px,0) scale(${(k * g).toFixed(4)}) translate(-50%,-62%)`; nr.forEach(e => { e.style.transform = `translate(-50%,-50%) scaleX(${e.dataset.k}) rotate(${(spin % 360).toFixed(1)}deg)`; }); }
        }
        // the mountain with the hairpins: far away at first, it rises behind the meadows, then we come up to its foot. A mirrored copy on each side makes it a range as long as it is small
        const rise = go(v, 2.5, 3.15), zoom = go(v, 2.95, 3.75), far = tall ? .6 : .36, z = far ** (1 - zoom), end = go(v, 5.85, 6.65), y1 = Math.max(B, vh * .56 - py * land.h) + end * vh * .95, x1 = (tall ? clamp(vw * .5 - px * land.w, vw - land.w, 0) : (vw - land.w) / 2) - mx * U * .4 * (tall ? 0 : 1);
        const top = vh * (tall ? .2 : .07), foot = mix(top + (1 - rise) * (hor - top + vh * .03) + land.h * far, y1 + land.h, zoom), W = land.w * z, x = mix(vw * .5, x1 + land.w / 2, zoom) - W / 2, y = foot - land.h * z; fade(land.e, rise > 0 ? 1 : 0); put(land, x, y, z); beside.forEach((e, i) => { fade(e.e, rise > 0 && zoom < 1 ? 1 : 0); if (rise > 0 && zoom < 1) put(e, i ? x + 2 * W - 1 : x + 1, y, z, 0, -1); });
        // the car on it: seen from the side, it turns round in the bends; its wheels turn, it rocks, it throws up dust
        const way = q * all * land.w, move = Math.abs(way - q0) / Math.max(dt, .008); q0 = way; roll = mix(roll, Math.min(1, move / (car.w * 1.2)), 1 - Math.exp(-dt * (move > 1 ? 9 : 3)));
        const h = dx / l, face = Math.sign(h) * (.6 + .4 * Math.min(1, Math.abs(h) * 1.6)), k = z * mix(.62, 1, clamp((py - .1) / .75)), ca = (v > 3.55 ? 1 : 0) * (1 - go(v, 6.5, 6.65)), hop = Math.abs(Math.sin(way / car.w * 5.2)) * roll * car.h * .03, X = x + px * W, Y = y + py * land.h * z + car.h * .1 * k, tilt = clamp(dy / l * Math.sign(h), -1, 1) * 9; fade(car.e, ca > .3 ? 1 : 0); fade(sh, ca > .3 ? 1 : 0);
        if (ca) { put(car, X, Y - hop, k, tilt + Math.sin(way / car.w * 3.1) * roll * 1.1, face, 1); sh.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${(k * Math.abs(face)).toFixed(3)},${k.toFixed(3)}) translate(-50%,-55%)`; rims.forEach(e => { e.style.transform = `translate(-50%,-50%) rotate(${(way / k / (car.w * .1) * 57.3 % 360).toFixed(1)}deg)`; }); }
        dust.forEach((e, i) => { const age = (way / (car.w * 1.1) + i / dust.length) % 1, f = clamp(q - (.004 + age * .02)), [ax, ay] = on(f); fade(e, ca * roll * (1 - age) * .75 * seg(age, 0, .12)); e.style.transform = `translate3d(${(x + ax * W - Math.sign(h) * car.w * .32 * k * Math.abs(face)).toFixed(1)}px,${(y + ay * land.h * z - (.02 + age * .16) * car.h * k).toFixed(1)}px,0) scale(${((.35 + age * 1.1) * k).toFixed(3)}) translate(-50%,-50%)`; });
        this.busy = roll > .02;
      }, bye() { last = null; }, live(v) { return v < 3.8 || this.busy; }
    };
  });

  /* ---------- Namtso and the Potala: the world turns over about the shore; what was a reflection becomes the palace ---------- */
  stop('t-lake', 5.5, 12.35, box => {
    const view = $('.view', box), bk = $('.bk', box), frame = $('.frame', box), flash = $('.flash', stage), sea = $$('.sea', box), hill = [pic($('.h1', box), 5.2863), pic($('.h2', box), 5.2863)], yak = [pic($('.y1', box), .7698), pic($('.y2', box), .7698)], pal = [pic($('.p1', box), 2.027), pic($('.p2', box), 2.027)], both = pic($('.us', box), .8225), glint = $$('.glint', box); let R = 1, was = '';
    const turn = (q, cx, cy, dx, dy, a, s, sx, sy) => { const r = a * Math.PI / 180, c = Math.cos(r), n = Math.sin(r); put(q, cx + dx * c - dy * n, cy + dx * n + dy * c, s, a, sx, sy); };
    return {
      size() { R = Math.hypot(vw, vh + 2 * over) * 1.1; hill.forEach(q => wide(q, Math.max(vw * 1.12, vh * (tall ? 1.35 : 1.5)))); yak.forEach(q => wide(q, tall ? vw * .8 : vh * .46)); pal.forEach(q => wide(q, tall ? Math.min(vw * 1.03, vh * .58) : Math.min(vh * .98, vw * .7))); wide(both, tall ? Math.min(vw * .86, (vh * .55 + over) * .8225) : vh * .53); },
      draw(v) {
        const up = go(v, 5.7, 6.5), post = go(v, 8.85, 9.6), W = mix(mix(1.04 + (over + hill[0].h) / vh, .53, up), tall ? .56 + clamp((vw / vh - .53) * 1.2, 0, .05) : .62, post) * vh, a = 180 * go(v, 7.75, 8.85), X = vw / 2, wet = go(v, 7.1, 7.75), done = go(v, 8.5, 9);
        sea.forEach((e, i) => { e.style.transform = `translate3d(${X.toFixed(1)}px,${W.toFixed(1)}px,0) rotate(${(a + i * 180).toFixed(2)}deg) scale(${(R * 2 / 100).toFixed(3)},${(R / 100).toFixed(3)}) translate(-50%,0)`; fade(e, i ? go(v, 7.9, 8.7) : 1 - go(v, 7.95, 8.75)); });
        const hx = (tall ? -.1 : .02) * hill[0].w - mx * U; turn(hill[0], X, W, hx, U * .15, a, 1, 1, 1); turn(hill[1], X, W, hx, -U * .1, a, 1, 1, -.9); fade(hill[0].e, 1 - go(v, 8.4, 9)); fade(hill[1].e, .5 * (1 - wet));
        // the yak walks out to the left before the turn
        const off = seg(v, 7, 7.7), yx = (tall ? .02 : .06) * vw - off * off * vw * 1.15 - mx * U * 2, yy = vh * (tall ? .915 : .95) + (1 - go(v, 5.95, 6.65)) * vh * .95, here = off < 1; yak.forEach((q, i) => { fade(q.e, here ? (i ? .32 : 1) : 0); if (here) put(q, X + yx, yy - (i ? q.h * .035 : 0), 1, 0, 1, i ? -1 : 1); });
        const ps = mix(1, tall ? 1.04 : 1.1, post), dx = (tall ? 0 : -.06) * vw * (1 - 2 * go(v, 7.75, 8.85)); turn(pal[0], X - mx * U * post, W, -dx * Math.cos(a * Math.PI / 180), 0, a + 180, ps, 1, 1); fade(pal[0].e, wet * mix(.62, 1, done)); put(pal[1], X + dx - mx * U, W - U * .1, ps, 0, 1, -.95); fade(pal[1].e, .34 * done);
        glint.forEach((e, i) => { const q = (T * .05 * (1 + hash(i)) + hash(i + 4)) % 1; fade(e, up * (1 - go(v, 7.7, 7.9)) * Math.sin(Math.PI * q) * .55); e.style.transform = `translate3d(${(vw * (hash(i + 1) * 1.1 - .05) + q * U * 5).toFixed(1)}px,${(W + vh * (.03 + .4 * hash(i + 8) ** 1.6)).toFixed(1)}px,0) scale(${(.5 + hash(i + 8) * 1.4).toFixed(2)},1)`; });
        put(both, vw * (tall ? .5 : .56) - mx * U * 2, vh + over + 2 + (1 - go(v, 9, 9.7)) * (both.h + U * 4));
        // the shutter: a white flash, and the view is a photo that flies off
        const shot = v > 10.42, p = go(v, 10.45, 11.05), out = seg(v, 11.45, 12.3), o2 = out * out; fade(bk, shot ? 1 : 0); fade(frame, shot ? 1 : 0); const k = shot ? `translate3d(${(o2 * vw * .16).toFixed(1)}px,${(-(o2 * 1.3 + p * .015) * vh).toFixed(1)}px,0) rotate(${(-5 * p - 13 * o2).toFixed(2)}deg) scale(${mix(1, tall ? .72 : .6, p).toFixed(4)})` : ''; if (was !== k) { was = k; view.style.transform = k; view.classList.toggle('shot', shot); }
        fade(flash, v > 10.36 ? seg(v, 10.36, 10.42) * (1 - go(v, 10.44, 10.8)) * .96 : 0);
      }, bye() { fade(flash, 0); }, live: v => v > 6 && v < 7.9
    };
  });

  /* ---------- Everest and four more peaks from the Gawu La pass, at sunset: evening blue, all gold, then the shadow climbs and only the summits glow ---------- */
  stop('t-everest', 10.4, 15.75, box => {
    const land = pic($('.land', box), 2560 / 948, .5, 0), gold = $$('.gold', box), stone = pic($('.stone', box), 1.7026), sh = $('.shd', box), foot = $('.foot', box), EV = .4966;
    const tag = $$('.pk', box).map(e => { const [x, y] = e.dataset.p.split(',').map(Number); return { e, x, y, main: x === EV }; });
    return {
      // upright phones: the whole range fits at first (z = far), then the view goes closer to Everest
      size() { wide(land, tall ? Math.max(vw * 2.5, vh * 1.12) : Math.max(vw * 1.05, vh * 1.36)); gold.forEach(e => { e.style.width = land.w + 'px'; }); wide(stone, tall ? vw * .95 : Math.min(vh * (vh < 500 ? .64 : .77), vw * .5)); sh.style.width = stone.w * 1.02 + 'px'; foot.style.height = vh * .75 + over + 'px'; },
      draw(v) {
        const near = tall ? go(v, 12.9, 13.55) : 1, far = vw * 1.05 / land.w, z = (tall ? far * (1 / far) ** near : 1) * (1 + .03 * seg(v, 10.4, 15)), out = go(v, 14.95, 15.7) * vh * 1.05;
        const x = vw / 2 - (tall ? 0 : (EV - .5) * land.w * .5) - mx * U * .8, top = (tall ? mix(vh * .565, (vh < 700 ? 306 : Math.max(vh * .42, 338)), near) : (vh < 500 ? vh * .45 : clamp(vh * 1.13 - land.h, vh * .3, vh * .42))) + out - my * U * .3; put(land, x, top, z); gold.forEach(e => { e.style.transform = `translate3d(${x.toFixed(1)}px,${top.toFixed(1)}px,0) scale(${z.toFixed(4)}) translate(${(-land.w / 2).toFixed(1)}px,0)`; }); foot.style.transform = `translate3d(0,${(top + land.h * z - 5).toFixed(1)}px,0)`;
        const lit = go(v, 13.05, 13.65); fade(gold[0], lit * (1 - go(v, 14.05, 14.45))); fade(gold[1], lit * (1 - go(v, 14.35, 14.8))); fade(gold[2], lit);
        tag.forEach((q, i) => { const o = go(v, 12.2 + i * .11, 12.42 + i * .11); fade(q.e, o * (q.main || !tall ? 1 : 1 - go(v, 12.85, 13.05)) * (1 - go(v, 14.9, 15.15))); q.e.style.transform = `translate3d(${(x + (q.x - .5) * land.w * z).toFixed(1)}px,${(top + q.y * land.h * z + (1 - o) * U * 2).toFixed(1)}px,0)`; });
        const sx = vw * .5 - mx * U * 2, sy = vh * (tall ? .905 : .955) + (1 - (tall ? go(v, 12.75, 13.45) : go(v, 13.45, 14.15))) * (stone.h + vh * .15 + over) + out * 1.1; put(stone, sx, sy); sh.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-58%)`;
      }
    };
  });

  /* ---------- Kailash: the clouds open; the figure stands on the left, turned to the mountain, hands joined and still ---------- */
  stop('t-kailash', 14.95, 18.75, box => {
    const land = pic($('.land', box), 1.6585), rg = pic($('.rg', box), 5.2863), me = pic($('.me', box), .39, .58, .985), sh = $$('.shd', box), fog = $$('.fog', box), halo = $('.halo', box), plain = $$('.plain', box);
    return {
      size() { wide(land, tall ? vw * 1.5 : vh * 1.3); wide(rg, tall ? vw * 2.6 : Math.max(vw * 1.12, vh * 2.1)); wide(me, (tall ? Math.min(vh * .47, vw * 1.02) : vh * .62) * .39); sh[0].style.width = me.w * .86 + 'px'; fog.forEach((e, i) => { e.style.width = land.w * [.5, .44, .36][i] + 'px'; }); halo.style.width = halo.style.height = land.w * .9 + 'px'; plain.forEach(e => { e.style.height = vh * .6 + over + 'px'; e.style.setProperty('--a', land.h * .035 + 'px'); e.style.setProperty('--b', land.h * .125 + 'px'); }); },
      draw(v) {
        const come = go(v, 14.95, 15.75), out = go(v, 17.95, 18.7), dy = (1 - come + out) * vh * 1.02, base = vh * (tall ? .735 : .84) + dy, x = vw * (tall ? .66 : .63) - mx * U * .7, top = base - land.h * .97, open = go(v, 15.8, 16.6), glow = go(v, 16.2, 17.35);
        put(land, x, base); put(rg, vw * (tall ? .4 : .5) - mx * U * .3, base - land.h * .13); plain.forEach(e => { e.style.transform = `translate3d(0,${(base - land.h * .16).toFixed(1)}px,0)`; });
        fade(halo, go(v, 16.7, 17.4) * .9); halo.style.transform = `translate3d(${x.toFixed(1)}px,${(top + land.h * .14).toFixed(1)}px,0) scale(${(.7 + .3 * glow).toFixed(3)}) translate(-50%,-50%)`;
        fog.forEach((e, i) => { const d = [-1, 1, 1][i], o = open * d; fade(e, 1 - .25 * open); e.style.transform = `translate3d(${(x + ([-.1, .13, -.01][i] + o * [.4, .37, .16][i]) * land.w - mx * U * (1 + i)).toFixed(1)}px,${(top + land.h * ([.13, .2, .05][i] + open * [.12, .02, -.16][i])).toFixed(1)}px,0) scale(${(1 - .28 * open * (i === 2 ? 1.6 : 1)).toFixed(3)}) translate(-50%,-50%)`; });
        const px = vw * (tall ? .27 : .25) - mx * U * 2, py = vh * (tall ? .905 : .955) + dy; put(me, px, py); sh[0].style.transform = `translate3d(${px.toFixed(1)}px,${(py - me.h * .012).toFixed(1)}px,0) translate(-50%,-50%)`;
      }
    };
  });

  /* ---------- Guge: a dark ruin and one torch; it follows the scroll and the pointer ---------- */
  stop('t-guge', 18.05, 22.5, box => {
    const land = pic($('.land', box), 1.9974), me = pic($('.me', box), .6481), dark = $('.dark', box), beam = $('.beam', box), sand = $('.dune', box), way = [[.4, .56], [.56, .5], [.66, .36], [.505, .15]], wayT = [[.76, .62], [.78, .5], [.6, .44], [.5, .37]]; let R = 1, dg = null, DS = 1, seen = '';
    // the night is a canvas of the size of the screen with a hole in it, small and stretched: one big gradient that is scaled up loses pieces when the page is scrolled back (Brave, Chrome)
    const dusk = (x, y, r) => { const k = [x, y, r].map(n => n.toFixed(1)).join(); if (k === seen) return; seen = k; const w = dark.width, h = dark.height, g = dg.createRadialGradient(x * DS, (y + over) * DS, 0, x * DS, (y + over) * DS, r * .952 * DS); dg.clearRect(0, 0, w, h); [[0, 0], [.487, 0], [.703, .5], [1, .93]].forEach(([a, o]) => g.addColorStop(a, `rgba(7,9,26,${o})`)); dg.fillStyle = g; dg.fillRect(0, 0, w, h); };
    return {
      size() { DS = Math.min(1, 480 / Math.max(vw, vh)); dark.width = Math.ceil(vw * DS); dark.height = Math.ceil((vh + 2 * over) * DS); dg = dark.getContext('2d'); seen = ''; wide(land, tall ? vw * 1.95 : Math.max(vw * 1.04, Math.min(vh * 1.7, vw * 1.1))); wide(me, (tall ? vh * .36 : vh * .53) * .6481); R = tall ? vw * .25 : vh * .2; sand.style.height = vh * .5 + over + 'px'; },
      draw(v) {
        const dy = (1 - go(v, 18.05, 18.85) + go(v, 21.75, 22.45)) * vh * 1.02, base = vh * (tall ? .84 : 1) + dy + (tall ? 0 : Math.max(0, land.h - vh * .86)), x = vw / 2 - mx * U * .6; put(land, x, base); sand.style.transform = `translate3d(0,${(base - land.h * .035).toFixed(1)}px,0)`;
        const mxp = vw * (tall ? .3 : .17) - mx * U * 1.5, myp = vh * (tall ? .915 : .965) + dy; put(me, mxp, myp); const lx = mxp + (.925 - .5) * me.w, ly = myp - (1 - .165) * me.h;
        const night = go(v, 18.5, 19.15) * (1 - go(v, 21.05, 21.6)), P = tall ? wayT : way, q = seg(v, 19.05, 20.95) * (P.length - 1), i = Math.min(P.length - 2, q | 0), f = ease(q - i), sx = mix(P[i][0], P[i + 1][0], f) * vw + mx * vw * .07, sy = mix(P[i][1], P[i + 1][1], f) * vh + my * vh * .07 + dy, big = 1 + 5 * go(v, 20.95, 21.6), r = R * big * (1 + .012 * Math.sin(T * 9));
        fade(dark, night * .97); if (night) dusk(sx, sy, r); const a = Math.atan2(sy - ly, sx - lx), len = Math.hypot(sx - lx, sy - ly);
        fade(beam, night * .62 * (1 - go(v, 20.95, 21.4))); beam.style.transform = `translate3d(${lx.toFixed(1)}px,${ly.toFixed(1)}px,0) rotate(${(a * 180 / Math.PI).toFixed(2)}deg) scale(${(len / 100).toFixed(3)},${(R * 1.7 / 100).toFixed(3)}) translate(0,-50%)`;
      }, live: v => v > 18.7 && v < 21.6
    };
  });

  /* ---------- 5,457 m: the number stands on the phone; the phone becomes the next sky ---------- */
  stop('t-top', 21.8, 24.85, box => {
    const me = pic($('.me', box), .9717, .5, 1), scr = $('.scr', box), num = $('.num', scr), txt = $('.txt', scr), sky = $('.sk', scr), hill = pic($('.far2', box), 5.2863), plain = $('.plain', box), flag = $('.fl2', box); let far = 5, was = '';
    const SX = [.0572, .427], SY = [.0986, .847];
    return {
      size() { wide(me, tall ? Math.min(vw * .98, (vh * .52 + over) * .9717) : vh * .76 * .9717); scr.style.width = me.w * (SX[1] - SX[0]) + 'px'; scr.style.height = me.h * (SY[1] - SY[0]) + 'px'; scr.style.fontSize = me.w * .037 + 'px'; scr.style.borderRadius = me.w * .056 + 'px'; far = Math.max(vw / (me.w * .36), (vh + 2 * over) / (me.h * .74)) * 1.25; wide(hill, Math.max(vw * 1.1, vh * 1.5)); plain.style.height = vh * .7 + over + 'px'; },
      draw(v) {
        const come = go(v, 21.8, 22.55), t = seg(v, 23.75, 24.7), s = Math.exp(Math.log(far) * t * t * (1.6 - .6 * t)), X = vw * (tall ? .5 : .57) - mx * U * 2, Y = vh + over + 3 + (1 - come) * me.h * 1.05, cx = X + ((SX[0] + SX[1]) / 2 - .5) * me.w, cy = Y + ((SY[0] + SY[1]) / 2 - 1) * me.h, px = mix(cx, vw / 2, ease(t)), py = mix(cy, vh / 2, ease(t));
        put(me, px + (X - cx) * s, py + (Y - cy) * s, s); scr.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) scale(${s.toFixed(4)}) translate(-50%,-50%)`; const h = vh * (tall ? .57 : .66) + (1 - come) * vh * .6; put(hill, vw * (tall ? .3 : .5) - mx * U, h); plain.style.transform = `translate3d(0,${(h - 3).toFixed(1)}px,0)`;
        flag.style.translate = `0 ${(-(1 - go(v, 22, 22.7)) * vh * .7).toFixed(1)}px`;
        const n = String(Math.round(mix(mix(3700, 5457, go(v, 22.1, 22.95)), 1300, go(v, 23.6, 24.3)))).replace(/(\d)(\d{3})$/, '$1,$2'); if (n !== was) num.textContent = was = n; fade(txt, 1 - go(v, 24.15, 24.45)); fade(sky, go(v, 23.95, 24.5)); fade(box, 1 - go(v, 24.68, 24.85));
      }
    };
  });

  /* ---------- Kashgar: the gate opens, she comes out of it with two platters, and we end in front of the blue arch: warm, plain walls, nothing else ---------- */
  const gate = { x: 0, y: 0, w: 1, s: 1, from: 0, to: 0, h: 1 }, END = 29.2; // the opening on the screen: middle, lower edge, width; from, to: the gap between the two wings
  stop('t-gate', 24.4, 31, box => {
    const land = pic($('.land', box), 1.7778, .4965, .66), next = $$('.next', box).map((e, i) => pic(e, 1.7778, i, .66)), wing = $$('.wing', box), arch = $('.arch', box), inn = $('.inn', box), sand = $('.kfloor', box); let far = 1.4, y1 = 0;
    const D = [.3663, .4066, .2604, .4977], C = [290 / 2304, 340 / 1296, 1700 / 2304]; // in the picture of the gate: the opening (left, top, width, height); the middle part that comes once more, larger
    return {
      size() {
        wide(land, tall ? Math.max(vw * 1.04, (vh + over) * 1.24) : Math.max((vh + over) * 1.5, Math.min(vw * 1.04, vh * 1.6))); next.forEach(q => wide(q, land.w)); wing.forEach(e => { e.style.width = land.w * D[2] / 2 + 1 + 'px'; e.style.height = land.h * D[3] + 'px'; });
        arch.style.width = land.w * C[2] + 'px'; sand.style.height = vh * .3 + over + 'px'; inn.style.width = land.w * D[2] * 1.04 + 'px'; inn.style.height = land.h * D[3] * 1.01 + 'px'; far = tall ? Math.min(vw * .75, vh * .38) / (land.w * D[2]) : Math.min(vh * .83 / (land.h * D[3]), vw * .48 / (land.w * D[2])); y1 = vh * (tall ? .9 : .945) - (D[1] + D[3] - .66) * land.h * far;
      },
      draw(v) {
        const t = ease(seg(v, 26, 27.1)), s = Math.exp(Math.log(far) * t), y0 = vh + over + 2 - land.h * .34 + (1 - go(v, 24.45, 25.25)) * vh * 1.05, x = mix(vw * (tall ? .5 : .58), vw / 2, t) - mx * U * (1 - .5 * t), y = mix(y0, y1, t), k = land.w * s, h = land.h * s;
        fade(box, 1 - go(v, END - .12, END + .2)); put(land, x, y, s); next.forEach((q, i) => { fade(q.e, tall ? 0 : 1); if (!tall) put(q, x + (i ? .5035 * k - 1 : 1 - .4965 * k), y, s, 0, -1, 1); }); // the wall goes on to both sides, mirrored
        fade(arch, t > .03 ? 1 : 0); arch.style.transform = `translate3d(${(x + (C[0] - .4965) * k).toFixed(2)}px,${(y + (C[1] - .66) * h).toFixed(2)}px,0) scale(${s.toFixed(4)})`; const L = x + (D[0] - .4965) * k, Tp = y + (D[1] - .66) * h, w = D[2] * k, foot = y + .34 * h - 2; fade(sand, foot < vh + over ? 1 : 0); sand.style.transform = `translate3d(0,${foot.toFixed(1)}px,0)`;
        inn.style.transform = `translate3d(${(L - .02 * w).toFixed(1)}px,${Tp.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
        const a = 84 * go(v, 25.4, 26.1), P = land.w * .7, half = w / 2, q = half * Math.cos(a * Math.PI / 180) * P / (P + half / s * Math.sin(a * Math.PI / 180)); Object.assign(gate, { x: L + w / 2, y: Tp + D[3] * h, w, s, h, from: L + q, to: L + w - q });
        wing.forEach((e, i) => { fade(e, 1 - seg(t, .3, .65)); e.style.transform = `translate3d(${(i ? L + w - land.w * D[2] / 2 : L).toFixed(1)}px,${Tp.toFixed(1)}px,0) scale(${s.toFixed(4)}) perspective(${P.toFixed(0)}px) rotateY(${(i ? -a : a).toFixed(2)}deg)`; });
      }
    };
  });
  stop('t-dress', 25.3, 32, box => {
    const me = pic($('canvas', box), .9991), src = $('.src', box), feet = $('.ft', box), sh = $('.shd', box), g = me.e.getContext('2d'); let drawn = -9, clip = '', small = .5;
    // the skirt: every row of the picture from the waist down gets wider, and it swings; the feet are a picture of their own and stand still
    const dress = (k, t) => {
      if (!src.complete || !src.naturalWidth) return; const w = me.e.width, h = me.e.height, waist = .53, iw = src.naturalWidth, ih = src.naturalHeight, n = 190; g.clearRect(0, 0, w, h);
      g.drawImage(src, 0, 0, iw, ih * waist, 0, 0, w, h * waist + 1);
      for (let i = 0; i < n; i++) { const a = waist + (1 - waist) * i / n, q = i / n, b = (1 - waist) / n, s = mix(1, mix(.5, 1, k), Math.min(1, q * 2.2)) * (1 + .014 * q * Math.sin(t * 2.2 + q * 3)), dx = q * w * .007 * Math.sin(t * 1.7 + q * 2.4), lift = (1 - k) * .06 * q * (1 - q) * h, dw = w * s; g.drawImage(src, 0, a * ih, iw, b * ih + 1.5, (w - dw) / 2 + dx, a * h - lift, dw, b * h + 2); }
    };
    return {
      size() { const h = tall ? Math.min(vw * .87, vh * .46) : Math.min(vh * .74, vw * .51); wide(me, h * .9991); feet.style.width = me.w * .1974 + 'px'; const D = Math.min(devicePixelRatio || 1, 2); me.e.width = Math.min(1150, me.w * D); me.e.height = Math.round(me.e.width / .9991); sh.style.width = me.w * .62 + 'px'; drawn = -9; clip = ''; box.style.clipPath = ''; },
      draw(v) {
        // first she stands behind the opening gate, small and between the wings; then she steps out in front of it
        const step = go(v, 26.35, 27.3), open = v > 25.42, k = v > 26.1 ? '' : `inset(0 ${(vw - gate.to).toFixed(1)}px 0 ${gate.from.toFixed(1)}px)`; if (clip !== k) box.style.clipPath = clip = k; small = .8 * gate.w / me.w;
        const s = mix(small, 1, step), X = mix(gate.x, vw / 2, step) - mx * U * 2 * step, Y = mix(gate.y + .012 * gate.h, vh * (tall ? .925 : .965), step), o = open ? 1 : 0, bye = go(v, END - .12, END + .2); fade(me.e, o); fade(feet, o); fade(sh, o * (1 - bye)); if (!open) return;
        put(me, X, Y, s); feet.style.transform = `translate3d(${(X + (.3855 - .5) * me.w * s).toFixed(1)}px,${(Y - .089 * me.h * s).toFixed(1)}px,0) scale(${s.toFixed(4)})`; sh.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${s.toFixed(4)}) translate(-50%,-62%)`; if (Math.abs(T - drawn) > .03) { drawn = T; dress(go(v, 26.6, 27.6), T); }
      }, live: v => v > 25.4
    };
  });

  /* ---------- words and the altitude ---------- */
  const lines = $$('[data-at]').map(e => ({ e, at: e.dataset.at.split(',').map(Number) })), hud = $('#t-alt'), big = $('b', hud);
  // altitude along the way: [screen, metres]; the number runs between them
  const HIGH = [[3.75, 500], [6.1, 4718], [8.9, 4718], [9.6, 3700], [11.9, 3700], [12.4, 5200], [15, 5200], [24.6, 1300], [32, 1300]], SEEN = [[3.55, 10.3], [12, 14.9], [24.75, 26.2]]; let was = '';
  const words = v => {
    for (const { e, at: [a, b] } of lines) { const i = go(v, a, a + .35), o = go(v, b - .3, b); fade(e, i * (1 - o)); if (i && o < 1) e.style.transform = `translate3d(0,${(((1 - i) * 1.2 - o * .8) * U * 4).toFixed(1)}px,0)`; }
    fade(hud, Math.max(...SEEN.map(([a, b]) => go(v, a, a + .35) * (1 - go(v, b - .3, b))))); let i = 0; while (i < HIGH.length - 2 && v > HIGH[i + 1][0]) i++; const [a, b] = [HIGH[i], HIGH[i + 1]], n = String(Math.round(mix(a[1], b[1], i === 0 ? seg(v, a[0], b[0]) : go(v, a[0], b[0])))).replace(/(\d)(\d{3})$/, '$1,$2'); if (n !== was) big.textContent = was = n; hud.classList.toggle('five', v > 11);
  };

  return {
    warm() { stops.forEach(s => { if (s.near) s.near(); }); }, // while the plane is over the ocean: the sheet for the plateau road
    size(o) { ({ vw, vh, U, over, tall } = o); stops.forEach(s => { s.size(); s.on = null; }); },
    draw(v, dt, o) { // o: the pointer
      v -= LEAD;      T += dt; mx = o.mx; my = o.my; let live = false;
      for (const s of stops) {
        const on = v > s.from && v < s.to; if (s.near && v > s.from - 4) s.near();
        if (s.on !== on) { s.on = on; s.box.style.display = on ? 'block' : 'none'; if (!on && s.bye) s.bye(); }
        else if (!on && !s.warm && v > s.from - 1.6 && v < s.from) { s.warm = true; $$('img', s.box).forEach(e => { if (e.complete && e.naturalWidth) e.decode().catch(() => {}); else s.warm = false; }); }
        if (on) { s.draw(v, dt); if (s.live && s.live(v)) live = true; }
      }
      words(v); return live;
    }
  };
};
