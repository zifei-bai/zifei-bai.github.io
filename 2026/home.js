/* The end of May, on the globe: from San Francisco over the Pacific to Beijing, on to Chengdu, and from there by car into the mountains of western Sichuan. A small Temple of Heaven and a small panda mark the cities. Then clouds close, and when they part June begins.
   v is the scroll of this part in screens; every number pair is "from, to" in those screens. Everything is moved with transforms and opacity only.
   There are two maps. The globe (bj_map, 2304 x 1296) for the flight over the ocean: places are fractions of it. A cloud over Beijing leads to the map of China (bj_china, 3640 x 2552, drawn from real coordinates by _render/china/): places are longitude and latitude. bj_sichuan is the west of it once more, larger: what the camera goes close to stays sharp. */
export default ({ stage, clamp, mix, ease }) => {
  const $ = (s, e = stage) => e.querySelector(s), $$ = (s, e = stage) => [...e.querySelectorAll(s)];
  const seg = (v, a, b) => clamp((v - a) / (b - a)), go = (v, a, b) => ease(seg(v, a, b));
  const fade = (e, o) => { const k = o.toFixed(3); if (e._o !== k) { e._o = k; e.style.opacity = k; e.style.visibility = o < .004 ? 'hidden' : ''; } };
  const bounce = a => a >= 1 ? 1 : a <= 0 ? 0 : 1 - Math.cos(a * 7.5) * Math.exp(-a * 4.2) * (1 - a);
  const box = $('.hm'), lines = $$('[data-at]').map(e => ({ e, at: e.dataset.at.split(',').map(Number) }));
  const HAZE = .005; // cannot be seen, but the browser already draws it: what first appears in the middle of a scroll would blink
  let vw = 1, vh = 1, U = 1, over = 0, tall = false, T = 0, mx = 0, my = 0;

  const SF = [.811, .662], BJ = [.1705, .703]; // on the globe
  const M = a => Math.log(Math.tan(Math.PI / 4 + a * Math.PI / 360)) * 57.29578, G = (lon, lat) => [(lon - 60) * 40, (71 - M(lat)) * 35.2]; // longitude, latitude -> pixels of bj_china
  const TOP = G(105.5, 0)[0], EDGE = 4.8 * 35.2, PEK = G(116.4, 39.9), CTU = G(105.1, 30.55), WEST = G(100.1, 33.4), DIVE = G(98.3, 30.05), VIEW = G(100.9, 30.3), CORNER = [1000, 1056], OFF = G(112.4, 39), DOWN = G(109.4, 30.5); // CORNER: where bj_sichuan lies; OFF, DOWN: next to the temple and to the panda
  // the road from Chengdu to the west, exactly as it is painted: a curve through these points, measured along its length
  const ROAD = (() => {
    const p = [[103.8, 30.35], [103.25, 30.02], [102.75, 29.72], [102.2, 29.78], [101.95, 30.12], [101.5, 30.34], [100.95, 30.16], [100.75, 29.8], [100.25, 29.62], [99.75, 29.82], [99.35, 30.2], [98.75, 30.3], [98.35, 30.02], [97.85, 29.72], [97.25, 29.72]], q = [], n = p.length;
    for (let i = 0; i < n - 1; i++) { const a = p[i - 1] || [2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]], b = p[i], c = p[i + 1], d = p[i + 2] || [2 * c[0] - b[0], 2 * c[1] - b[1]]; for (let k = 0; k < 14; k++) { const t = k / 14; q.push(G(...[0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)))); } }
    let s = 0; q.forEach((e, i) => { if (i) s += Math.hypot(e[0] - q[i - 1][0], e[1] - q[i - 1][1]); e.push(s); });
    const at = d => { let i = 1; while (i < q.length - 1 && q[i][2] < d) i++; const a = q[i - 1], b = q[i], t = clamp((d - a[2]) / (b[2] - a[2])); return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; };
    return { at, len: s };
  })();
  const map = $('.planet', box), china = $('.cn', box), near = $('.cnw', box), mist = $('.mist', box), temple = $('.tt', box), panda = $('.pd', box), sh = $('.sh', box), jet = $('.jet', box), car = $('.tnk', box), wheels = $$('.wh', car), pins = $$('.pin', box), puff = $$('.puff', box);
  const FLY1 = t => [mix(SF[0], BJ[0], t), mix(SF[1], BJ[1], t) - .17 * Math.sin(Math.PI * t)], FLY2 = t => { const b = Math.sin(Math.PI * t) * 46; return [mix(OFF[0], DOWN[0], t) + b * .5, mix(OFF[1], DOWN[1], t) - b * .3]; };
  const row = (n, way, from, end) => [...Array(n)].map((_, i) => { const e = document.createElement('i'); $('.route', box).append(e); return { e, way, t: (i + from) / (n + end) }; });
  const dots1 = row(24, FLY1, 1.1, 1.6), dots2 = row(10, FLY2, 1.4, 2.4);
  // clouds: where they are when they have closed (in screens, from the middle) and how wide
  const NEAR = [[-.5, -.3, .95], [.52, -.34, 1], [-.62, .12, 1.05], [.64, .08, 1.05], [0, -.5, 1], [-.42, .4, 1.05], [.4, .42, 1.1], [0, .02, 1.15], [-.86, -.1, 1], [.88, .3, 1]], NEART = [[-.42, -.24, 1.25], [.42, -.3, 1.2], [-.5, .06, 1.2], [.52, .03, 1.2], [0, -.42, 1.3], [-.36, .33, 1.3], [.36, .36, 1.3], [0, .05, 1.4], [-.4, .5, 1.2], [.4, -.5, 1.2]];
  const SWAP = 2.4, Z = 1.8; // when the clouds hide the change of maps; how far the camera has gone in on the globe by then
  let W = 1, H = 1, Y = 0, B = [0, 0], cw = 1, u = 1, close = 2, A0 = [0, 0], A1 = [0, 0], wide = 0;

  return {
    size(o) {
      ({ vw, vh, U, over, tall } = o);
      W = tall ? Math.max((vh + over) * 1.5, vw * 1.2) : Math.max(vw * 1.1, vh * 1.6); H = W * .5625; Y = Math.max(vh + over - H, Math.min(vh * .2 - H * .12, vh * .86 - H * BJ[1])); map.style.width = W + 'px';
      // China: u = screen pixels of one pixel of the map, close = how much nearer the camera comes for the car. A0, A1: where the middle of the car's way stands on the screen before and after that
      u = (tall ? Math.max(vh * .015, vw / 34) : Math.max(vh * .0215, vw / 88)) / 40; close = tall ? 2.15 : 2.3;
      const top = tall ? vh * .2 : Math.min(vh * .128, vh * .8 - (CTU[1] - EDGE) * u), oy = Math.max(top - EDGE * u, vh + over + 2 - 2552 * u), ox = tall ? vw * .74 - PEK[0] * u : vw * .5 - TOP * u; wide = tall ? 0 : clamp((-top - 10) / 50);
      A0 = [ox + VIEW[0] * u, oy + VIEW[1] * u]; A1 = [vw * .5, vh * (tall ? .55 : .57)]; B = [ox + PEK[0] * u, oy + PEK[1] * u];
      china.style.width = 3640 * u + 'px'; near.style.width = 1280 * u + 'px';
      temple.style.width = (tall ? vw * .27 : vh * .155) + 'px'; panda.style.width = (tall ? vw * .2 : vh * .112) + 'px'; cw = tall ? vw * .24 : vh * .135; car.style.width = cw + 'px';
      puff.forEach((e, i) => { e.style.width = (tall ? NEART : NEAR)[i][2] * (tall ? vw * 1.25 : Math.max(vh * 1.2, vw * .72)) + 'px'; });
      $('img', pins[0]).style.transform = `translate(0,${(-.05 * H).toFixed(1)}px)`;
    },
    draw(v, dt, o) { // o: the pointer
      T += dt; mx = o.mx; my = o.my;
      const m = v < 3.6 ? seg(v, 2.02, 2.82) : seg(v, 5.05, 6.3), two = v >= SWAP, land = 1 - go(seg(v, 5.05, 6.3), .46, .58); fade(map, two ? 0 : 1); fade(china, two ? land : v > 1.4 ? HAZE : 0); fade(temple, land * (1 - seg(v, 4.05, 4.35)));
      const pan = go(v, 3.85, 4.55), dive = ease(seg(v, 5, 5.95)), t1 = ease(seg(v, .65, 2.2)) * .985, t2 = ease(seg(v, 2.95, 3.95)), t3 = seg(v, 4.3, 5.35), g1 = FLY1(t1);
      fade(near, two ? land * seg(v, 3.8, 4.2) : 0); fade(mist, land * Math.max(pan, two ? wide : 0));
      if (land) {
        const put = (e, x, y, k, ax = 50, ay = 100) => { e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${k.toFixed(4)}) translate(${-ax}%,${-ay}%)`; }, px = -mx * U * .5, py = -my * U * .3;
        let at, s; // place -> screen; how near the camera is
        if (!two) { // the camera follows the plane over the ocean and goes in on Beijing
          const n = go(v, 1.75, 2.75); s = Math.exp(Math.log(Z) * n);
          const x0 = clamp(vw * .5 - g1[0] * W, vw - W, 0) + BJ[0] * W, y0 = Y + BJ[1] * H, X = Math.min(mix(x0, B[0], n) - BJ[0] * W * s, 0) + px, V = Math.max(mix(y0, B[1], n) - BJ[1] * H * s, vh + over - H * s) + py;
          at = ([x, y]) => [X + x * W * s, V + y * H * s]; put(map, X, V, s, 0, 0);
        } else { // China: first all of it, then closer to the west for the car, at last into the mountains
          const back = 1 + .16 * (1 - go(v, SWAP - .1, 3.1)); s = back * Math.exp(Math.log(close) * pan + Math.log(2.1) * dive);
          let X = mix(A0[0], A1[0], pan) - VIEW[0] * u * s, V = mix(A0[1], A1[1], pan) - VIEW[1] * u * s; if (back > 1) { X = B[0] - PEK[0] * u * s; V = B[1] - PEK[1] * u * s; }
          if (dive) { const k = u * s / Math.exp(Math.log(2.1) * dive), cx = A1[0] + (DIVE[0] - VIEW[0]) * k, cy = A1[1] + (DIVE[1] - VIEW[1]) * k; X = mix(cx, vw * .5, dive) - DIVE[0] * u * s; V = mix(cy, vh * .55, dive) - DIVE[1] * u * s; }
          X += px; V += py; at = ([x, y]) => [X + x * u * s, V + y * u * s]; put(china, X, V, s, 0, 0); put(near, ...at(CORNER), s, 0, 0);
        }
        const grow = two ? Math.pow(s, .4) : 1; put(temple, ...at(two ? PEK : BJ), (two ? grow : mix(.46, 1, go(v, 1.75, 2.6))) * bounce(seg(v, -.05, .45)));
        const pa = seg(v, 2.8, 3.25); fade(panda, clamp(pa * 6)); if (pa) put(panda, ...at(CTU), grow * bounce(pa));
        // the names: San Francisco, Beijing, Chengdu, western Sichuan
        [[SF, -.2, 1 - seg(v, 2, 2.35)], [two ? PEK : BJ, 0, 1 - seg(v, 4.05, 4.4)], [CTU, 2.85, 1 - seg(v, 5, 5.3)], [WEST, 4.1, 1 - seg(v, 5.2, 5.5)]].forEach(([p, a0, on], i) => { const a = i && !two && i > 1 ? 0 : seg(v, a0, a0 + .32), e = pins[i]; fade(e, clamp(a * 5) * on); if (a && on) { const [x, y] = at(p); e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${bounce(a).toFixed(3)})`; } });
        [[dots1, t1, two ? 0 : 1], [dots2, t2, two ? 1 - go(v, 3.95, 4.3) : 0]].forEach(([list, t, on]) => { for (const d of list) { const a = seg(t, d.t - .01, d.t + .03) * on; fade(d.e, on * clamp(a * 9)); if (a) { const [x, y] = at(d.way(d.t)); d.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${a.toFixed(2)})`; } } });
        // the plane: over the ocean, then the short hop
        const t = two ? t2 : t1, air = Math.sin(Math.PI * clamp(t)), [x, y] = at(two ? FLY2(t) : g1), lift = two ? vh * (.025 + .085 * air) : H * (.05 + .17 * air), k = (two ? seg(v, 2.82, 3.02) * (1 - ease(seg(v, 3.88, 4.12))) : seg(v, .45, .65) * (1 - ease(seg(v, 2.12, 2.4)))) * (.5 + .5 * Math.pow(air, .7)) * (tall ? 1.1 : .82) * (two ? .9 : 1), up = k > .01; fade(jet, up ? 1 : 0); fade(sh, up ? .5 - .18 * air : 0);
        if (up) { jet.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${(y - lift + Math.sin(T * 1.7) * U * .35).toFixed(1)}px,0) scaleX(-1) rotate(${((two ? 8 - 24 * Math.cos(Math.PI * clamp(t)) : -17 * Math.cos(Math.PI * clamp(t)) - 5) + Math.sin(T * 1.1) * 1.2).toFixed(2)}deg) scale(${k.toFixed(3)})`; sh.style.transform = `translate(-50%,-50%) translate3d(${(x + lift * .16).toFixed(1)}px,${(y + U).toFixed(1)}px,0) scale(${(-k * .8).toFixed(3)},${(k * .42).toFixed(3)})`; }
        // the car leaves next to the panda and follows the road to the west
        const ca = seg(v, 4.1, 4.4); fade(car, clamp(ca * 5));
        if (ca) { const d = mix(.06, .9, t3) * ROAD.len, p = ROAD.at(d), [X, V] = at(p), a = ROAD.at(d - 34), b = ROAD.at(d + 34), q = s / close * bounce(ca), way = d * u * close; car.style.transform = `translate3d(${X.toFixed(1)}px,${(V + cw * .03 - Math.abs(Math.sin(way / 9)) * U * .12).toFixed(1)}px,0) rotate(${(Math.atan((b[1] - a[1]) / Math.min(b[0] - a[0], -1)) * 21).toFixed(2)}deg) scale(${(-q).toFixed(4)},${q.toFixed(4)}) translate(-50%,-94%)`; wheels.forEach(e => { e.style.transform = `rotate(${(way / (cw * .1) * 57.3).toFixed(1)}deg)`; }); }
      } else [panda, jet, sh, car, ...pins, ...[...dots1, ...dots2].map(d => d.e)].forEach(e => fade(e, 0));
      puff.forEach((p, i) => {
        const [cx, cy] = (tall ? NEART : NEAR)[i], one = v < 3.6, w = ease(Math.min(1, clamp((m - (i % 5) * .02) * 2.7))) * (1 - ease(clamp((m - .58) / .42))), r = one ? mix(.56, 1.7, m * m) : mix(.72, 1.8, m * m); fade(p, v > 1.5 && v < 6.3 ? Math.max(HAZE, w) : w);
        if (w || v > 1.5) p.style.transform = `translate3d(${(vw * .5 + cx * r * (tall ? vw * 1.2 : Math.max(vh * 1.15, vw * .82)) - mx * U * 1.4).toFixed(1)}px,${(vh * .5 + cy * r * vh).toFixed(1)}px,0) scale(${(one ? mix(.8, 1.4, m) : mix(.6, 1.3, m)).toFixed(3)}) translate(-50%,-50%)`;
      });
      for (const { e, at: [a, b] } of lines) { const i = go(v, a, a + .35), o = go(v, b - .3, b); fade(e, i * (1 - o)); if (i && o < 1) e.style.transform = `translate3d(0,${(((1 - i) * 1.2 - o * .8) * U * 4).toFixed(1)}px,0)`; }
      return v > .4 && v < 4.3;
    }
  };
};
