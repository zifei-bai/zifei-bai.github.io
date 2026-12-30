/* June and July: the flight home to Beijing, the road into Tibet, Kashgar. One stop after the other, each with its own way of moving.
   v is the scroll in screens, counted from the start of the road: the flight home comes before it, at v < 0, and takes HOME screens. (The numbers in index.html count from the start of the chapter.)
   Every number pair below is "from, to" in those screens, so a stop is retimed by changing its pairs.
   Everything is moved with transforms and opacity only; the skirt is drawn on a canvas. */
const HOME = 6.5;
export default ({ stage, clamp, mix, ease, still }) => {
  const $ = (s, e = stage) => e.querySelector(s), $$ = (s, e = stage) => [...e.querySelectorAll(s)], TAU = Math.PI * 2;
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

  /* ---------- home: over the Pacific to Beijing; the tiny palace on the map grows until it fills the screen ---------- */
  stop('t-home', -8.6, .1, box => {
    const SF = [.811, .662], BJ = [.1705, .703], SMALL = .068, ARC = .17, N = 24, SPAN = 1279; // SMALL: width of the palace on the map; SPAN: its width in the units the wall and the court are measured in
    const map = $('.planet', box), hall = pic($('.hall', box), 2.2111), wall = $('.pwall', box), court = $('.court', box), me = pic($('.me', box), .6297), sh = $('.shd', box), jet = $('.jet', box), dim = $('.sh', box), word = $$('.hw', box), pins = $$('.pin', box), puff = $$('.puff', box);
    const way = t => [mix(SF[0], BJ[0], t), mix(SF[1], BJ[1], t) - ARC * Math.sin(Math.PI * t)], dots = [...Array(N)].map((_, i) => { const e = document.createElement('i'); $('.route', box).append(e); return { e, t: (i + 1.1) / (N + 2.6) }; });
    // clouds: where they go (in screens, from the middle), how wide, when they come. The first two stay in the sky; the others close in while the map turns into the court, the last two at the feet of the palace, one on each side of it
    const FLY = [[-.36, -.47, .3, .3], [.4, -.42, .24, .36], [-.5, -.3, .95, .24], [.52, -.34, 1, .27], [-.62, .12, 1.05, .2], [.64, .08, 1.05, .23], [0, -.5, 1, .3], [-.42, .4, 1.05, .22], [.4, .42, 1.1, .25], [-.56, .035, .52, .24], [.55, .045, .6, .27]], FLYT = [[-.34, -.27, .42, .3], [.36, -.33, .34, .36], [-.42, -.24, 1.25, .24], [.42, -.3, 1.2, .27], [-.5, .06, 1.2, .2], [.52, .03, 1.2, .23], [0, -.42, 1.3, .3], [-.36, .33, 1.3, .22], [.36, .36, 1.3, .25], [-.56, .035, .52, .24], [.55, .045, .6, .27]];
    let W = 1, H = 1, Y = 0, FY = 0, unit = 1;
    const bounce = a => a >= 1 ? 1 : a <= 0 ? 0 : 1 - Math.cos(a * 7.5) * Math.exp(-a * 4.2) * (1 - a);
    return {
      size() {
        W = tall ? Math.max((vh + over) * 1.5, vw * 1.2) : Math.max(vw * 1.1, vh * 1.6); H = W * .5625; Y = Math.max(vh + over - H, Math.min(vh * .2 - H * .12, vh * .86 - H * BJ[1])); map.style.width = W + 'px';
        wide(hall, tall ? Math.min(vw * 1.06, vh * .62) : Math.min(vh * .94, vw * .64)); FY = vh * (tall ? .605 : .8); unit = hall.w / SPAN;
        const q = 513.45 * unit; wall.style.cssText += `;width:${(q * 12).toFixed(1)}px;height:${(229.08 * unit).toFixed(1)}px;background-size:${q.toFixed(2)}px 100%`; court.style.width = 3600 * unit + 'px'; wide(me, vh * (tall ? .35 : .475) * .6297); sh.style.width = me.w * 1.1 + 'px'; puff.forEach((e, i) => { e.style.width = (tall ? FLYT : FLY)[i][2] * (i > 8 ? hall.w : tall ? vw * 1.25 : vh) + 'px'; });
        pins.forEach((e, i) => { const k = $('img', e); if (k) k.style.transform = `translate(0,${(-.05 * H).toFixed(1)}px)`; });
      },
      draw(v) {
        const t = ease(seg(v, -5.85, -4.15)) * .985, z = seg(v, -4.1, -2.65), e = ease(z), out = go(v, -.85, -.05) * vh * 1.06, s = Math.exp(Math.log(hall.w / (SMALL * W)) * e), g = way(t), low = 1 - seg(z, .08, .34);
        // the camera follows the plane, then goes in on the palace
        const x0 = clamp(vw * .5 - g[0] * W, vw - W, 0) + BJ[0] * W, tx = Math.min(0, mix(x0, vw * .5, e) - BJ[0] * W * s) - mx * U * .5 * (1 - e), hy = mix(Y + BJ[1] * H, FY, e) - my * U * .3 * (1 - e), hx = tx + BJ[0] * W * s, ty = hy - BJ[1] * H * s, at = (x, y) => [tx + x * W * s, ty + y * H * s];
        const land = 1 - go(z, .5, .7), yard = go(z, .46, .66), k = SMALL * W * s / hall.w, px = hx - mx * U * .8 * e; fade(map, land); if (land) map.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
        put(hall, px, hy + out, k * bounce(seg(v, -6.55, -6.05)));
        fade(wall, yard); fade(court, yard); if (yard) {
          const u = unit * k; wall.style.transform = `translate3d(${px.toFixed(1)}px,${(hy + out - 23.5 * u).toFixed(1)}px,0) scale(${k.toFixed(4)}) translate(-50%,-100%)`;
          court.style.transform = `translate3d(${px.toFixed(1)}px,${(hy + out - 27.5 * u).toFixed(1)}px,0) scale(${(k * Math.max(1, (Math.max(px, vw - px) * 2 + vw * .06) / (3600 * u))).toFixed(4)},${(k * Math.max(1, (vh + over + 8 - hy) / (1140 * u))).toFixed(4)}) translate(-50%,0)`;
        }
        puff.forEach((q, i) => {
          const [cx, cy, , a] = (tall ? FLYT : FLY)[i], stay = i < 2, m = seg(z, a - .1, stay ? 1 : a + .62), w = stay ? ease(Math.min(1, m * 1.6)) : ease(Math.min(1, m * 2.4)) * (1 - ease(clamp((m - .55) / .45))), r = stay ? mix(.35, 1, ease(m)) : mix(.75, 1.75, m * m); fade(q, w * .97);
          if (w && i > 8) q.style.transform = `translate3d(${(px + cx * hall.w * k * mix(1, 1.5, m * m)).toFixed(1)}px,${(hy + cy * hall.w * k + out).toFixed(1)}px,0) scale(${(k * mix(1, 1.3, m)).toFixed(3)}) translate(-50%,-50%)`;
          else if (w) q.style.transform = `translate3d(${(vw * .5 + cx * r * (tall ? vw * 1.2 : Math.max(vh * 1.15, vw * .82)) - mx * U * 1.4 + (stay ? Math.sin(T * .12 + i * 2) * U : 0)).toFixed(1)}px,${(vh * .52 + cy * r * vh + out).toFixed(1)}px,0) scale(${(stay ? mix(.5, 1, r) : mix(.55, 1.25, m)).toFixed(3)}) translate(-50%,-50%)`;
        });
        // pins, route, plane
        pins.forEach((q, i) => { const a = seg(v, -6.7 + i * .2, -6.4 + i * .2), [x, y] = at(...(i ? BJ : SF)); fade(q, clamp(a * 5) * low); if (a) q.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(bounce(a) * Math.pow(s, .35)).toFixed(3)})`; });
        for (const d of dots) { const a = seg(t, d.t - .01, d.t + .03) * low; fade(d.e, low); if (low) { const [x, y] = at(...way(d.t)); d.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${a.toFixed(2)})`; } }
        const air = Math.sin(Math.PI * clamp(t)), [x, y] = at(...g), lift = H * (.05 + .17 * air), S = seg(v, -6.05, -5.85) * (.5 + .5 * Math.pow(air, .7)) * (1 - ease(seg(v, -4.25, -3.95))) * (tall ? 1.1 : .82), up = S > .01; fade(jet, up ? 1 : 0); fade(dim, up ? .5 - .18 * air : 0);
        if (up) { jet.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${(y - lift + Math.sin(T * 1.7) * U * .35).toFixed(1)}px,0) scaleX(-1) rotate(${(-17 * Math.cos(Math.PI * clamp(t)) - 5 + Math.sin(T * 1.1) * 1.2).toFixed(2)}deg) scale(${S.toFixed(3)})`; dim.style.transform = `translate(-50%,-50%) translate3d(${(x + lift * .16).toFixed(1)}px,${(y + U).toFixed(1)}px,0) scale(${(-S * .8).toFixed(3)},${(S * .42).toFixed(3)})`; }
        // home
        const lt = go(v, -2.95, -2.35), lo = go(v, -1.2, -.8); word.forEach(q => { fade(q, lt * (1 - lo)); if (lt) q.style.transform = `translate(-50%,-50%) translate3d(0,${((1 - lt) * U * 12 - lo * U * 10).toFixed(1)}px,0) scale(${mix(.8, 1, lt).toFixed(3)})`; });
        const c = go(v, -2.6, -1.9), fx = vw * .5 + (tall ? vw * .06 : hall.w * .34) - mx * U * 2, fy = vh * (tall ? .845 : .95) + (1 - c) * (me.h + over + vh * .16) + out * 1.12; put(me, fx, fy); fade(me.e, c ? 1 : 0); fade(sh, c); sh.style.transform = `translate3d(${(fx + me.w * .06).toFixed(1)}px,${fy.toFixed(1)}px,0) translate(-50%,-56%)`;
      }, live: v => v > -6.1 && v < -3.9 || v > -3 && v < 0
    };
  });

  /* ---------- the mountain road: first the car up close, then small on the hairpins ---------- */
  const BEND = [[-9, 98], [0, 91], [5, 88.3], [10, 86.4], [17, 85.6], [30, 85.2], [50, 85], [70, 84.9], [82, 84.6], [89, 83.7], [93.5, 81.8], [95.3, 79.5], [94.5, 77], [91, 74.8], [85, 73.5], [75, 73.1], [50, 73], [25, 72.8], [15, 72.2], [8, 70.3], [4.8, 67.6], [5.6, 64.9], [9.5, 62.8], [16, 61.8], [30, 61.4], [50, 61.2], [75, 60.9], [84, 60.4], [90.5, 59], [94.3, 56.4], [93.6, 53.8], [90, 51.6], [84, 50.4], [75, 50.2], [50, 50], [25, 49.9], [16, 49.5], [9.5, 48], [6, 45.4], [7, 42.8], [11, 40.8], [18, 39.7], [30, 39.4], [50, 39.2], [75, 38.9], [84, 38.2], [91, 36.8], [93.6, 34.6], [92.5, 32.3], [88, 30.2], [80, 29.3], [50, 29], [25, 28.9], [15, 28], [9.8, 26.3], [9, 24.6], [11, 22.6], [16, 21.2], [25, 20.4], [50, 20], [75, 19.6], [84, 18.8], [88.6, 17.4], [89.6, 15.9], [88, 14.2], [83, 13], [75, 12.6], [58, 12.7]];
  stop('t-road', -1.05, 6.7, box => {
    const RT = .6636, land = pic($('.land', box), RT, 0, 0), word = $$('.tw', box), hero = pic($('.hero', box), 1.4477), car = pic($('.car', box), 1.5578, .5, .93), sh = $$('.shd', box);
    // a smooth line through the points, then points at equal distances along it
    const P = []; for (let i = 0; i < BEND.length - 1; i++) for (let k = 0; k < 10; k++) { const t = k / 10, at = j => BEND[clamp(j, 0, BEND.length - 1)], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; P.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t) / 100)); }
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], (P[i][1] - P[i - 1][1]) / RT)); const all = L[L.length - 1];
    const on = q => { const d = clamp(q) * all; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L[m] > d ? b = m : a = m; } const t = (d - L[a]) / (L[b] - L[a] || 1); return [mix(P[a][0], P[b][0], t), mix(P[a][1], P[b][1], t)]; };
    return {
      size() { wide(land, Math.max(vw * 1.03, (vh + 2 * over) * RT * (tall ? 1.2 : 1.1))); wide(hero, tall ? vw * .94 : Math.min(vh * .82, vw * .56)); wide(car, land.w * (tall ? .2 : .165)); sh[0].style.width = hero.w * .96 + 'px'; sh[1].style.width = car.w + 'px'; },
      draw(v) {
        const A = vh * (tall ? .47 : .4), B = vh + over - land.h, q = mix(.012, .985, Math.min(1, seg(v, 3.4, 6) * 1.02 - .01 * Math.sin(Math.PI * seg(v, 3.4, 6)))), [px, py] = on(q), a = on(q - .006), b = on(q + .006), dx = b[0] - a[0], dy = (b[1] - a[1]) / RT, l = Math.hypot(dx, dy) || 1;
        const climb = go(v, 2.7, 3.7), end = go(v, 5.85, 6.65), follow = Math.max(B, vh * .56 - py * land.h), y = mix(A, follow, climb) + (end * .95 + (1 - go(v, -1, -.12)) * 1.02) * vh, x = tall ? mix((vw - land.w) / 2, clamp(vw * .5 - px * land.w, vw - land.w, 0), climb) : (vw - land.w) / 2;
        put(land, x - mx * U * .4 * (tall ? 0 : 1), y);
        const lt = go(v, 1.05, 1.7), lo = go(v, 2.5, 2.9); word.forEach(e => { fade(e, lt * (1 - lo)); e.style.transform = `translate(-50%,-50%) translate3d(0,${((1 - lt) * U * 14 - lo * U * 10).toFixed(1)}px,0)`; });
        // up close: it comes down the road, waits, and drives past
        const c = go(v, .15, 1.75), o = seg(v, 2.6, 3.25), out = o * o, s = mix(.1, 1, c * c) * (1 + 1.1 * out), hx = mix(vw * .6, vw * .5, c) - out * vw * .12, hy = mix(vh * .62, vh * (tall ? .865 : .95), c) + out * vh * 1.25, here = v > .1 && o < 1; fade(hero.e, here ? seg(c, .02, .12) : 0); fade(sh[0], here ? seg(c, .02, .12) : 0);
        if (here) { put(hero, hx - mx * U * 1.5, hy, s); sh[0].style.transform = `translate3d(${(hx - mx * U * 1.5).toFixed(1)}px,${hy.toFixed(1)}px,0) scale(${s.toFixed(3)}) translate(-50%,-62%)`; }
        // on the hairpins: seen from the side, it turns round in the bends
        const h = dx / l, face = Math.sign(h) * (.6 + .4 * Math.min(1, Math.abs(h) * 1.6)), k = mix(.62, 1, clamp((py - .1) / .75)), ca = go(v, 3.1, 3.4) * (1 - go(v, 6.5, 6.65)), cx = x + px * land.w, cy = y + py * land.h + car.h * .1 * k; fade(car.e, ca); fade(sh[1], ca);
        if (ca) { put(car, cx, cy, k, clamp(dy / l * Math.sign(h), -1, 1) * 9, face, 1); sh[1].style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) scale(${(k * Math.abs(face)).toFixed(3)},${k.toFixed(3)}) translate(-50%,-55%)`; }
      }
    };
  });

  /* ---------- Namtso and the Potala: the world turns over about the shore; what was a reflection becomes the palace ---------- */
  stop('t-lake', 5.5, 12.35, box => {
    const view = $('.view', box), bk = $('.bk', box), frame = $('.frame', box), flash = $('.flash', stage), sea = $$('.sea', box), hill = [pic($('.h1', box), 5.2863), pic($('.h2', box), 5.2863)], yak = [pic($('.y1', box), .7698), pic($('.y2', box), .7698)], pal = [pic($('.p1', box), 2.027), pic($('.p2', box), 2.027)], both = pic($('.us', box), .9112), glint = $$('.glint', box); let R = 1, was = '';
    const turn = (q, cx, cy, dx, dy, a, s, sx, sy) => { const r = a * Math.PI / 180, c = Math.cos(r), n = Math.sin(r); put(q, cx + dx * c - dy * n, cy + dx * n + dy * c, s, a, sx, sy); };
    return {
      size() { R = Math.hypot(vw, vh + 2 * over) * 1.1; hill.forEach(q => wide(q, Math.max(vw * 1.12, vh * (tall ? 1.35 : 1.5)))); yak.forEach(q => wide(q, tall ? vw * .8 : vh * .46)); pal.forEach(q => wide(q, tall ? Math.min(vw * 1.03, vh * .58) : Math.min(vh * .98, vw * .7))); wide(both, tall ? Math.min(vw * .92, (vh * .54 + over) * .9112) : vh * .56); },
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

  /* ---------- Everest: the sun reaches the summit first ---------- */
  stop('t-everest', 10.4, 15.75, box => {
    const land = pic($('.land', box), 2.3802, .5, 1), gold = $$('.gold', box).map((e, i) => ({ e, b: [[.2312, 0, .3865], [.0312, .0616, .9688], [0, .2129, 1]][i] })), stone = pic($('.stone', box), 1.7026), sh = $('.shd', box), foot = $('.foot', box);
    return {
      size() { wide(land, Math.max(vw * 1.06, (vh + over) * (tall ? 1.48 : 1.66))); gold.forEach(q => { q.e.style.width = q.b[2] * land.w + 'px'; }); wide(stone, tall ? vw * .95 : Math.min(vh * .86, vw * .6)); sh.style.width = stone.w * 1.02 + 'px'; foot.style.height = vh * .4 + 'px'; },
      draw(v) {
        const out = go(v, 14.95, 15.7) * vh * 1.02, x = vw / 2 - mx * U * .8, y = vh + over - vh * (tall ? .07 : 0) + 4 + out + Math.max(0, land.h - vh * .86) - my * U * .3, z = 1 + .035 * seg(v, 10.4, 15); put(land, x, y, z); foot.style.transform = `translate3d(0,${(y - 6).toFixed(1)}px,0)`;
        gold.forEach((q, i) => { const o = go(v, [12.15, 12.5, 12.85][i], [12.75, 13.1, 13.5][i]); fade(q.e, o); q.e.style.transform = `translate3d(${(x + (q.b[0] - .5) * land.w * z).toFixed(1)}px,${(y + (q.b[1] - 1) * land.h * z).toFixed(1)}px,0) scale(${z.toFixed(4)})`; });
        const sx = vw * .5 - mx * U * 2, sy = vh * (tall ? .905 : .945) + (1 - go(v, 13.5, 14.25)) * (stone.h + vh * .15) + out * 1.1; put(stone, sx, sy); sh.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-58%)`;
      }
    };
  });

  /* ---------- Kailash: once around the mountain, clockwise ---------- */
  stop('t-kailash', 14.95, 18.75, box => {
    const land = pic($('.land', box), 1.6585), me = pic($('.me', box), .518), sh = $('.shd', box), plain = $$('.plain', box), N = 46, dots = [...Array(N)].map((_, i) => { const e = document.createElement('i'); e.className = 'dot'; $('.' + (Math.sin(mix(.12, 2.62, i / N) * Math.PI) > 0 ? 'fore' : 'back'), box).append(e); return e; });
    const A0 = .12 * Math.PI, A1 = 2.62 * Math.PI, way = v => v < 16.6 ? mix(A0, 1.04 * Math.PI, seg(v, 15.75, 16.6)) : v < 17.1 ? mix(1.04 * Math.PI, 1.96 * Math.PI, seg(v, 16.6, 17.1)) : mix(1.96 * Math.PI, A1, seg(v, 17.1, 17.85)); let was = 0; // quicker where the mountain hides the walker
    return {
      size() { wide(land, tall ? vw * 1.3 : Math.min(vh * 1.12, vw * .7)); wide(me, (tall ? vh * .35 : vh * .47) * .518); sh.style.width = me.w * 1.05 + 'px'; plain.forEach(e => { e.style.height = vh * .6 + over + 'px'; e.style.setProperty('--a', land.h * .035 + 'px'); e.style.setProperty('--b', land.h * .125 + 'px'); }); },
      draw(v) {
        const come = go(v, 14.95, 15.75), out = go(v, 17.95, 18.7), dy = (1 - come + out) * vh * 1.02, base = vh * (tall ? .735 : .8) + dy, x = vw / 2 - mx * U * .7, cy = base - land.h * (tall ? .06 : .075), rx = tall ? vw * .4 : Math.min(vw * .4, vh * .7), ry = vh * (tall ? .1 : .125);
        put(land, x, base); plain.forEach(e => { e.style.transform = `translate3d(0,${(base - land.h * .16).toFixed(1)}px,0)`; });
        const th = way(v), on = t => [x + rx * Math.cos(t), cy + ry * Math.sin(t), mix(.4, 1, (1 + Math.sin(t)) / 2)], [px, py, k] = on(th), sn = Math.sin(th), face = Math.sign(sn || 1) * (.72 + .28 * Math.min(1, Math.abs(sn) * 5)), front = sn > 0;
        if (was !== front) { was = front; me.e.style.zIndex = sh.style.zIndex = front ? 4 : 1; } put(me, px, py + vh * .012 * k, k, 0, face, 1); sh.style.transform = `translate3d(${px.toFixed(1)}px,${(py + vh * .012 * k).toFixed(1)}px,0) scale(${k.toFixed(3)}) translate(-50%,-60%)`;
        dots.forEach((e, i) => { const t = mix(A0, A1, i / N), [dx, dyy, s] = on(t), o = seg(th, t + .12, t + .3); fade(e, o * (t < th - TAU ? 0 : .95)); if (o) e.style.transform = `translate3d(${dx.toFixed(1)}px,${dyy.toFixed(1)}px,0) scale(${s.toFixed(2)},${(s * .5).toFixed(2)})`; });
      }
    };
  });

  /* ---------- Guge: a dark ruin and one torch; it follows the scroll and the pointer ---------- */
  stop('t-guge', 18.05, 22.5, box => {
    const land = pic($('.land', box), 1.9974), me = pic($('.me', box), .6481), dark = $('.dark', box), beam = $('.beam', box), sand = $('.dune', box), way = [[.4, .56], [.56, .5], [.66, .36], [.505, .15]], wayT = [[.76, .62], [.78, .5], [.6, .44], [.5, .37]]; let R = 1;
    return {
      size() { wide(land, tall ? vw * 1.95 : Math.max(vw * 1.04, Math.min(vh * 1.7, vw * 1.1))); wide(me, (tall ? vh * .36 : vh * .53) * .6481); R = tall ? vw * .25 : vh * .2; dark.style.width = dark.style.height = '400px'; sand.style.height = vh * .5 + over + 'px'; },
      draw(v) {
        const dy = (1 - go(v, 18.05, 18.85) + go(v, 21.75, 22.45)) * vh * 1.02, base = vh * (tall ? .84 : 1) + dy + (tall ? 0 : Math.max(0, land.h - vh * .86)), x = vw / 2 - mx * U * .6; put(land, x, base); sand.style.transform = `translate3d(0,${(base - land.h * .035).toFixed(1)}px,0)`;
        const mxp = vw * (tall ? .3 : .17) - mx * U * 1.5, myp = vh * (tall ? .915 : .965) + dy; put(me, mxp, myp); const lx = mxp + (.925 - .5) * me.w, ly = myp - (1 - .165) * me.h;
        const night = go(v, 18.5, 19.15) * (1 - go(v, 21.05, 21.6)), P = tall ? wayT : way, q = seg(v, 19.05, 20.95) * (P.length - 1), i = Math.min(P.length - 2, q | 0), f = ease(q - i), sx = mix(P[i][0], P[i + 1][0], f) * vw + mx * vw * .07, sy = mix(P[i][1], P[i + 1][1], f) * vh + my * vh * .07 + dy, big = 1 + 5 * go(v, 20.95, 21.6), r = R * big * (1 + .012 * Math.sin(T * 9));
        fade(dark, night * .97); dark.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) scale(${(r / 22).toFixed(3)}) translate(-50%,-50%)`; const a = Math.atan2(sy - ly, sx - lx), len = Math.hypot(sx - lx, sy - ly);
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

  /* ---------- Kashgar: the gate opens, a window with every bit of scrolling, and the long dress ---------- */
  const door = { x: 0, y: 0, w: 0, h: 0, t: 0 };
  stop('t-gate', 24.4, 27.15, box => {
    const land = pic($('.land', box), 1.7778, .493, .66), next = $$('.next', box).map((e, i) => pic(e, 1.7778, i, .66)), wing = $$('.wing', box); let far = 5; const D = [.365, .4043, .2561, .5023];
    return {
      size() { wide(land, tall ? Math.max(vw * 1.04, (vh + over) * 1.24) : Math.max((vh + over) * 1.5, Math.min(vw * 1.04, vh * 1.6))); next.forEach(q => wide(q, land.w)); wing.forEach(e => { e.style.width = land.w * D[2] / 2 + 1 + 'px'; e.style.height = land.h * D[3] + 'px'; }); far = Math.max(vw * .56 / (land.w * .124), (vh * .5 + over) / (land.h * .13)); },
      draw(v) {
        const t = seg(v, 26.05, 27.15), s = Math.exp(Math.log(far) * t * t * (1.5 - .5 * t)), y0 = vh + over + 2 - land.h * .34 + (1 - go(v, 24.45, 25.25)) * vh * 1.05, x = mix(vw * (tall ? .5 : .58), vw / 2, ease(t)) - mx * U * (1 - t), y = mix(y0, vh * .5, ease(t)); put(land, x, y, s); const o = 1 - seg(t, .82, 1); fade(land.e, o); next.forEach((q, i) => { fade(q.e, tall ? 0 : o); if (!tall) put(q, x + (i ? .507 * land.w * s - 1 : 1 - .493 * land.w * s), y, s, 0, -1, 1); }); // the wall goes on to both sides, mirrored
        const L = x + (D[0] - .493) * land.w * s, Tp = y + (D[1] - .66) * land.h * s, w = D[2] * land.w * s, h = D[3] * land.h * s, a = 84 * go(v, 25.45, 26.15); Object.assign(door, { x: L, y: Tp, w, h, t: v < 24.4 ? 0 : t });
        wing.forEach((e, i) => { fade(e, t < .5 ? 1 : 1 - seg(t, .5, .7)); e.style.transform = `translate3d(${(i ? L + w - land.w * D[2] / 2 : L).toFixed(1)}px,${Tp.toFixed(1)}px,0) scale(${s.toFixed(4)}) perspective(${(land.w * .7).toFixed(0)}px) rotateY(${(i ? -a : a).toFixed(2)}deg)`; });
      }
    };
  });

  // the shutters of each window in the picture: left, middle, right, top, bottom; then which food comes out of which window
  const WIN = [[69, 158, 248, 176, 349], [350, 438, 525, 178, 349], [578, 661, 742, 176, 349], [807, 891, 976, 174, 348], [1038, 1122, 1206, 176, 349], [1272, 1359, 1446, 176, 349], [65, 155, 246, 576, 741], [316, 402, 491, 577, 741], [556, 643, 730, 577, 741], [805, 886, 967, 576, 741], [1034, 1119, 1204, 577, 741], [1271, 1358, 1444, 577, 741]].map(q => q.map((n, i) => n / (i < 3 ? 1500 : 845)));
  // food: 0 skewers, 1 leg of lamb, 2 naan, 3 green grapes, 4 purple grapes, 5 Hami melon, 6 slice, 7 pomegranate, 8 samsa, 9 pilaf. [window, food, size, dx, dy in window widths, then where it goes when the dancer comes: x, y in percent of the screen]
  const SHOW = [[0, 0, 1.3, 0, .1], [3, 3, 1.25, 0, .05, 64.5, 30], [1, 5, 1.25, 0, .02], [4, 1, 1.4, 0, .05], [2, 2, 1.2, 0, .05, 35.5, 30], [5, 7, 1.15, 0, .05], [6, 4, 1.2, 0, .02], [11, 9, 1.35, 0, .05], [7, 6, 1.3, -.16, .02], [10, 8, 1.15, .12, .05]];
  const SHOWT = [[2, 0, 1.3, -.12, .1], [3, 3, 1.25, .1, .05], [8, 5, 1.25, -.1, .05, 11, 46], [9, 1, 1.4, .1, .02, 89, 45], [1, 4, 1.1, .34, .1, 10, 30.5], [4, 9, 1.2, -.34, .1, 90, 30], [7, 2, 1.1, .3, .06, 12, 61.5], [10, 7, 1.1, -.3, .06, 88, 61.5]];
  stop('t-wall', 25.3, 31, box => {
    const all = $('.all', box), wall = $('.wall', box), top = $('.plaster', box), floor = $('.floor', box), tiles = $$('.tile', box), me = pic($('canvas', box), 1.0019), src = $('.src', box), sh = $('.shd', box), g = me.e.getContext('2d'); let W = 1, H = 1, X0 = 0, Y0 = 0, wins = [], list = null, clip = '', drawn = -9;
    const build = () => { // windows and food for this shape of screen
      const L = tall ? SHOWT : SHOW; if (list === L) return; list = L; wins.forEach(o => [o.hole, ...o.wing, o.food].forEach(e => e.remove()));
      wins = L.map(([n, f, size, dx, dy, tx, ty]) => { const mk = (c, to) => { const e = document.createElement('i'); e.className = c; to.append(e); return e; }, hole = mk('hole', wall), wing = [mk('shut', wall), mk('shut', wall)], food = mk('food', all); food.style.backgroundPosition = `${f % 5 * 25}% ${(f / 5 | 0) * 100}%`; return { n, size, dx, dy, tx, ty, hole, wing, food }; });
    };
    // the skirt: every row of the picture from the waist down gets wider, and it swings
    const dress = (k, t) => {
      if (!src.complete || !src.naturalWidth) return; const w = me.e.width, h = me.e.height, waist = .5, iw = src.naturalWidth, ih = src.naturalHeight, n = 190; g.clearRect(0, 0, w, h);
      g.drawImage(src, 0, 0, iw, ih * waist, 0, 0, w, h * waist + 1);
      for (let i = 0; i < n; i++) { const a = waist + (1 - waist) * i / n, q = i / n, b = (1 - waist) / n, s = mix(1, mix(.5, 1, k), Math.min(1, q * 2.2)) * (1 + .012 * q * Math.sin(t * 2.2 + q * 3)), dx = q * w * .008 * Math.sin(t * 1.7 + q * 2.4), lift = (1 - k) * .06 * q * (1 - q) * h, dw = w * s; g.drawImage(src, 0, a * ih, iw, b * ih + 1.5, (w - dw) / 2 + dx, a * h - lift, dw, b * h + 2); }
    };
    return {
      size() {
        build(); W = tall ? Math.max(vw * 2.15, vh * 1.15) : clamp(vw * 1.03, vh * 1.62, vh * 1.74); H = W / 1.7747; X0 = tall ? vw / 2 - .515 * W : (vw - W) / 2; Y0 = vh * (tall ? .2 : .125); tiles.forEach((e, i) => { e.style.width = W + 1 + 'px'; e.style.display = i && (tall || X0 < 0) ? 'none' : ''; e.style.transform = `translate3d(${(i ? X0 + (i > 1 ? 2 : 0) * W + 1 - (i > 1 ? 2 : 0) : X0).toFixed(1)}px,${Y0.toFixed(1)}px,0) scaleX(${i ? -1 : 1})`; }); // on a wide screen the wall goes on to both sides, mirrored
        band(top, -over - 4, Y0 + over + 14);
        const fl = tall ? Y0 + H - 6 : Y0 + H * .884; band(floor, fl, vh * 1.9);
        wins.forEach(o => { const q = WIN[o.n], y0 = Y0, [a, m, b, c, d] = [X0 + q[0] * W, X0 + q[1] * W, X0 + q[2] * W, y0 + q[3] * H, y0 + q[4] * H]; o.cx = m + o.dx * (b - a); o.cy = (c + d) / 2 + o.dy * (d - c); o.w = (b - a) * o.size; o.hole.style.cssText = `left:${a.toFixed(1)}px;top:${c.toFixed(1)}px;width:${(b - a).toFixed(1)}px;height:${(d - c).toFixed(1)}px`; o.wing.forEach((e, i) => { const l = i ? m : a, r = i ? b : m; e.style.cssText = `left:${l.toFixed(1)}px;top:${c.toFixed(1)}px;width:${(r - l + .6).toFixed(1)}px;height:${(d - c + .6).toFixed(1)}px;background-size:${W.toFixed(1)}px ${H.toFixed(1)}px;background-position:${(X0 - l).toFixed(1)}px ${(y0 - c).toFixed(1)}px;transform-origin:${i ? 100 : 0}% 50%`; }); o.food.style.width = o.food.style.height = o.w.toFixed(1) + 'px'; o.was = o.fw = null; });
        const h = tall ? Math.min(vw * 1.02, vh * .55) : vh * .7; wide(me, h * 1.0019); const D = Math.min(devicePixelRatio || 1, 2); me.e.width = Math.min(1050, me.w * D); me.e.height = Math.round(me.e.width / 1.0019); sh.style.width = me.w * .8 + 'px'; drawn = -9;
      },
      near() { if (this.lit) return; this.lit = true; const im = this.im = new Image(); im.fetchPriority = 'low'; im.src = 'img/tb_food.webp'; /* a background is only fetched once its box shows: too late here */ box.style.setProperty('--food', 'url(img/tb_food.webp)'); box.style.setProperty('--kwall', 'url(img/tb_kwall.webp)'); },
      draw(v) {
        const t = v > 27.15 ? 1 : door.t, k = t >= .8 ? '' : `inset(${(door.y + over - door.h * .035).toFixed(1)}px ${(vw - door.x - door.w * 1.03).toFixed(1)}px ${(vh + over - door.y - door.h * .995).toFixed(1)}px ${(door.x - door.w * .03).toFixed(1)}px)`; if (clip !== k) { clip = k; box.style.clipPath = k; }
        const z = t >= 1 ? 1 : mix(.55, 1, ease(t)), cx = vw / 2, cy = vh / 2, dx = t >= 1 ? 0 : (door.x + door.w / 2 - cx) * (1 - ease(t)), dy = t >= 1 ? 0 : (door.y + door.h * .45 - cy) * (1 - ease(t)); all.style.transform = z === 1 ? 'none' : `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${z.toFixed(4)})`; fade(wall, 1 - go(v, 30.02, 30.4)); const n = wins.length, step = 1.55 / n, move = go(v, 28.55, 29.2), bye = go(v, 30.02, 30.45);
        wins.forEach((o, i) => {
          const a = go(v, 26.95 + i * step, 26.95 + i * step + .2), q = seg(v, 27.03 + i * step, 27.03 + i * step + .36), pop = q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 8.5) * Math.exp(-q * 4.6) * (1 - q); if (o.was !== a) { o.was = a; o.wing.forEach((e, j) => { e.style.transform = `perspective(${(o.w * 3).toFixed(0)}px) rotateY(${((j ? 1 : -1) * 128 * a).toFixed(1)}deg)`; }); o.hole.style.visibility = a ? '' : 'hidden'; }
          const x = o.tx === undefined ? o.cx : mix(o.cx, o.tx / 100 * vw, move), y = (o.ty === undefined ? o.cy : mix(o.cy, o.ty / 100 * vh, move)) - Math.sin(Math.PI * Math.min(1, q)) * o.w * .22, s = pop * (1 - .25 * bye); fade(o.food, q > 0 && s > .02 ? 1 - bye : 0); o.food.style.transform = `translate3d(${(x - mx * U * 1.2).toFixed(1)}px,${(y - my * U * .6).toFixed(1)}px,0) rotate(${((hash(i) - .5) * 16 * pop + (1 - Math.min(1, q)) * -40).toFixed(1)}deg) scale(${s.toFixed(3)}) translate(-50%,-50%)`;
        });
        const up = go(v, 28.4, 29.1), here = up > 0; fade(me.e, here ? 1 : 0); fade(sh, up * (1 - bye)); if (!here) return; put(me, vw / 2 - mx * U * 2, vh * (tall ? .925 : .965) + (1 - up) * (me.h + vh * .1)); sh.style.transform = `translate3d(${(vw / 2 - mx * U * 2).toFixed(1)}px,${(vh * (tall ? .925 : .965)).toFixed(1)}px,0) translate(-50%,-62%)`; if (Math.abs(T - drawn) > .03) { drawn = T; dress(go(v, 28.65, 29.5), T); }
      }, live: v => v > 28.3
    };
  });

  /* ---------- words and the altitude ---------- */
  const lines = $$('[data-at]').map(e => ({ e, at: e.dataset.at.split(',').map(n => n - HOME) })), hud = $('#t-alt'), big = $('b', hud);
  // altitude along the way: [screen, metres]; the number runs between them
  const HIGH = [[3.25, 500], [6.1, 4718], [8.9, 4718], [9.6, 3700], [11.9, 3700], [12.4, 5200], [15, 5200], [24.6, 1300], [31, 1300]], SEEN = [[2.95, 10.3], [12, 14.9], [24.75, 26.2]]; let was = '';
  const words = v => {
    for (const { e, at: [a, b] } of lines) { const i = go(v, a, a + .35), o = go(v, b - .3, b); fade(e, i * (1 - o)); if (i && o < 1) e.style.transform = `translate3d(0,${(((1 - i) * 1.2 - o * .8) * U * 4).toFixed(1)}px,0)`; }
    fade(hud, Math.max(...SEEN.map(([a, b]) => go(v, a, a + .35) * (1 - go(v, b - .3, b))))); let i = 0; while (i < HIGH.length - 2 && v > HIGH[i + 1][0]) i++; const [a, b] = [HIGH[i], HIGH[i + 1]], n = String(Math.round(mix(a[1], b[1], i === 0 ? seg(v, a[0], b[0]) : go(v, a[0], b[0])))).replace(/(\d)(\d{3})$/, '$1,$2'); if (n !== was) big.textContent = was = n;
  };

  return {
    size(o) { ({ vw, vh, U, over, tall } = o); stops.forEach(s => { s.size(); s.on = null; }); },
    draw(v, dt, o) { // o: the pointer
      v -= HOME; T += dt; mx = o.mx; my = o.my; let live = false;
      for (const s of stops) {
        const on = v > s.from && v < s.to; if (s.near && v > s.from - 4) s.near();
        if (s.on !== on) { s.on = on; s.box.style.display = on ? 'block' : 'none'; if (!on && s.bye) s.bye(); }
        else if (!on && !s.warm && v > s.from - 1.6 && v < s.from) { s.warm = true; $$('img', s.box).forEach(e => { if (e.complete && e.naturalWidth && !e.dataset.lo) e.decode().catch(() => {}); else s.warm = false; }); }
        if (on) { s.draw(v); if (s.live && s.live(v)) live = true; }
      }
      words(v); return live;
    }
  };
};
