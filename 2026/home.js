/* The end of May, on the globe: from San Francisco over the Pacific to Beijing, on to Chengdu, and from there by car into the mountains of western Sichuan. A small Temple of Heaven and a small panda mark the cities. Then clouds close, and when they part June begins.
   v is the scroll of this part in screens; every number pair is "from, to" in those screens. Everything is moved with transforms and opacity only.
   Places are fractions of the big map (2304 x 1296). bj_west is the same land from Beijing to the west once more, larger and with more of the globe on the left: what the camera goes close to stays sharp. */
export default ({ stage, clamp, mix, ease }) => {
  const $ = (s, e = stage) => e.querySelector(s), $$ = (s, e = stage) => [...e.querySelectorAll(s)];
  const seg = (v, a, b) => clamp((v - a) / (b - a)), go = (v, a, b) => ease(seg(v, a, b));
  const fade = (e, o) => { const k = o.toFixed(3); if (e._o !== k) { e._o = k; e.style.opacity = k; e.style.visibility = o < .004 ? 'hidden' : ''; } };
  const bounce = a => a >= 1 ? 1 : a <= 0 ? 0 : 1 - Math.cos(a * 7.5) * Math.exp(-a * 4.2) * (1 - a);
  const box = $('.hm'), lines = $$('[data-at]').map(e => ({ e, at: e.dataset.at.split(',').map(Number) }));
  const HAZE = .005; // cannot be seen, but the browser already draws it: what first appears in the middle of a scroll would blink
  let vw = 1, vh = 1, U = 1, over = 0, tall = false, T = 0, mx = 0, my = 0;

  const PX = 2304, PY = 1296, SF = [.811, .662], BJ = [.1705, .703], CD = [226 / PX, 1124 / PY], CX = [-10 / PX, 1128 / PY], WEST = [-340 / PX, 560 / PY, 1080 / PX]; // western Sichuan lies beyond the left edge of the big map
  const map = $('.planet', box), west = $('.west', box), temple = $('.tt', box), panda = $('.pd', box), sh = $('.sh', box), jet = $('.jet', box), car = $('.tnk', box), wheels = $$('.wh', car), pins = $$('.pin', box), puff = $$('.puff', box);
  const FLY1 = t => [mix(SF[0], BJ[0], t), mix(SF[1], BJ[1], t) - .17 * Math.sin(Math.PI * t)], FLY2 = t => [mix(BJ[0], CD[0], t) + .012 * Math.sin(Math.PI * t), mix(BJ[1], CD[1], t)], ROAD = t => [mix(CD[0] - .03, CX[0], t), mix(CD[1], CX[1], t) + .008 * Math.sin(t * 5)];
  const row = (n, way, from, end) => [...Array(n)].map((_, i) => { const e = document.createElement('i'); $('.route', box).append(e); return { e, way, t: (i + from) / (n + end) }; });
  const dots1 = row(24, FLY1, 1.1, 1.6), dots2 = row(8, FLY2, 1.6, 2.2), dots3 = row(7, ROAD, .4, 0);
  // clouds: where they are when they have closed (in screens, from the middle) and how wide
  const NEAR = [[-.5, -.3, .95], [.52, -.34, 1], [-.62, .12, 1.05], [.64, .08, 1.05], [0, -.5, 1], [-.42, .4, 1.05], [.4, .42, 1.1], [0, .02, 1.15], [-.86, -.1, 1], [.88, .3, 1]], NEART = [[-.42, -.24, 1.25], [.42, -.3, 1.2], [-.5, .06, 1.2], [.52, .03, 1.2], [0, -.42, 1.3], [-.36, .33, 1.3], [.36, .36, 1.3], [0, .05, 1.4], [-.4, .5, 1.2], [.4, -.5, 1.2]];
  let W = 1, H = 1, Y = 0, Z = 2, B = [0, 0], C = [0, 0], tw = 1, pw = 1, cw = 1;

  return {
    size(o) {
      ({ vw, vh, U, over, tall } = o);
      W = tall ? Math.max((vh + over) * 1.5, vw * 1.2) : Math.max(vw * 1.1, vh * 1.6); H = W * .5625; Y = Math.max(vh + over - H, Math.min(vh * .2 - H * .12, vh * .86 - H * BJ[1])); map.style.width = W + 'px'; west.style.width = W * WEST[2] + 'px';
      // near China: u = screen pixels of one pixel of the map. B, C: where Beijing stands on the screen while we fly to Chengdu, and while we drive
      const u = tall ? Math.min(vw / 345, vh * .36 / 213) : vh * .43 / 213; Z = u * PX / W; B = tall ? [vw * .73, vh * .44] : [vw * .62, vh * .4]; C = tall ? [vw * 1.33, vh * .4] : [vw * .74, vh * .36]; [B, C].forEach(q => { q[1] = Math.max(q[1], vh + over + 4 - (PY - BJ[1] * PY) * u); }); // never past the lower edge of the map
      tw = 118 * u; pw = 84 * u; cw = 106 * u; temple.style.width = tw + 'px'; panda.style.width = pw + 'px'; car.style.width = cw + 'px';
      puff.forEach((e, i) => { e.style.width = (tall ? NEART : NEAR)[i][2] * (tall ? vw * 1.25 : Math.max(vh * 1.2, vw * .72)) + 'px'; });
      $('img', pins[0]).style.transform = `translate(0,${(-.05 * H).toFixed(1)}px)`;
    },
    draw(v, dt, o) { // o: the pointer
      T += dt; mx = o.mx; my = o.my;
      const m = seg(v, 5.05, 6.3), land = 1 - go(m, .46, .58); fade(map, land); fade(west, land); fade(temple, land);
      if (land) {
        const t1 = ease(seg(v, .65, 2.2)) * .985, t2 = ease(seg(v, 2.85, 3.85)), t3 = seg(v, 4.25, 5.3), near = go(v, 2.1, 2.9), pan = go(v, 3.75, 4.5), dive = ease(seg(v, 5, 5.95)), g1 = FLY1(t1), s = Math.exp(Math.log(Z) * near + Math.log(2.1) * dive);
        // the camera follows the plane over the ocean, goes in on China, moves on to the west with the car and dives into the mountains; BX, BY: where Beijing stands
        const x0 = clamp(vw * .5 - g1[0] * W, vw - W, 0) + BJ[0] * W, y0 = Y + BJ[1] * H; let BX = mix(mix(x0, B[0], near), C[0], pan), BY = mix(mix(y0, B[1], near), C[1], pan);
        if (dive) { const k = Z * W, h = Z * H, cx = BX + (CX[0] - BJ[0]) * k, cy = BY + (CX[1] - BJ[1]) * h, q = s / Z; BX = mix(cx, vw * .5, dive) + (BX - cx) * q; BY = mix(cy, vh * .6, dive) + (BY - cy) * q; }
        const tx = BX - BJ[0] * W * s - mx * U * .5, ty = BY - BJ[1] * H * s - my * U * .3, at = ([x, y]) => [tx + x * W * s, ty + y * H * s], place = (e, p, k, ax = 50, ay = 100) => { e.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) scale(${k.toFixed(4)}) translate(${-ax}%,${-ay}%)`; };
        place(map, [tx, ty], s, 0, 0); place(west, at(WEST), s, 0, 0); place(temple, at(BJ), s / Z * bounce(seg(v, -.05, .45)));
        const pa = seg(v, 2.75, 3.3); fade(panda, clamp(pa * 6)); if (pa) place(panda, at(CD), s / Z * bounce(pa));
        // the names: San Francisco, Beijing, Chengdu, western Sichuan
        [[SF, -.2, 1 - seg(near, .2, .6)], [BJ, 0, 1 - seg(v, 4, 4.4)], [CD, 2.8, 1 - seg(v, 5, 5.3)], [CX, 4, 1 - seg(v, 5.2, 5.5)]].forEach(([p, a0, on], i) => { const a = seg(v, a0, a0 + .32), e = pins[i], [x, y] = at(p); fade(e, clamp(a * 5) * on); if (a && on) e.style.transform = `translate3d(${x.toFixed(1)}px,${(y + (i === 3 ? U * 1.2 : 0)).toFixed(1)}px,0) scale(${bounce(a).toFixed(3)})`; });
        [[dots1, t1, 1 - seg(near, 0, .45)], [dots2, t2, 1 - go(v, 3.9, 4.3)], [dots3, t3 * 1.06, seg(v, 4, 4.2) * (1 - seg(v, 5.2, 5.5))]].forEach(([list, t, on]) => { for (const d of list) { const a = seg(t, d.t - .01, d.t + .03) * on; fade(d.e, on * clamp(a * 9)); if (a) { const [x, y] = at(d.way(d.t)); d.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${a.toFixed(2)})`; } } });
        // the plane: over the ocean, then the short hop
        const two = v > 2.6, t = two ? t2 : t1, air = Math.sin(Math.PI * clamp(t)), [x, y] = at(two ? FLY2(t) : g1), lift = two ? vh * (.03 + .12 * air) : H * (.05 + .17 * air), k = (two ? seg(v, 2.75, 2.95) * (1 - ease(seg(v, 3.78, 4.02))) : seg(v, .45, .65) * (1 - ease(seg(v, 2.12, 2.4)))) * (.5 + .5 * Math.pow(air, .7)) * (tall ? 1.1 : .82) * (two ? .95 : 1), up = k > .01; fade(jet, up ? 1 : 0); fade(sh, up ? .5 - .18 * air : 0);
        if (up) { jet.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${(y - lift + Math.sin(T * 1.7) * U * .35).toFixed(1)}px,0) scaleX(-1) rotate(${((two ? 4 - 22 * Math.cos(Math.PI * clamp(t)) : -17 * Math.cos(Math.PI * clamp(t)) - 5) + Math.sin(T * 1.1) * 1.2).toFixed(2)}deg) scale(${k.toFixed(3)})`; sh.style.transform = `translate(-50%,-50%) translate3d(${(x + lift * .16).toFixed(1)}px,${(y + U).toFixed(1)}px,0) scale(${(-k * .8).toFixed(3)},${(k * .42).toFixed(3)})`; }
        // the car leaves next to the panda and drives west
        const ca = seg(v, 4, 4.3), [X, V] = at(ROAD(t3)), way = t3 * (CD[0] - CX[0]) * W * Z; fade(car, clamp(ca * 5));
        if (ca) { car.style.transform = `translate3d(${X.toFixed(1)}px,${(V - Math.abs(Math.sin(way / 9)) * U * .16).toFixed(1)}px,0) scale(${(-s / Z * bounce(ca)).toFixed(4)},${(s / Z * bounce(ca)).toFixed(4)}) translate(-50%,-94%)`; wheels.forEach(e => { e.style.transform = `rotate(${(way / (cw * .1) * 57.3).toFixed(1)}deg)`; }); }
      } else [panda, jet, sh, car, ...pins, ...[...dots1, ...dots2, ...dots3].map(d => d.e)].forEach(e => fade(e, 0));
      puff.forEach((p, i) => {
        const [cx, cy] = (tall ? NEART : NEAR)[i], w = ease(Math.min(1, clamp((m - (i % 5) * .02) * 2.7))) * (1 - ease(clamp((m - .58) / .42))), r = mix(.72, 1.8, m * m); fade(p, v > 3.6 && v < 6.3 ? Math.max(HAZE, w) : w);
        if (w || v > 3.6) p.style.transform = `translate3d(${(vw * .5 + cx * r * (tall ? vw * 1.2 : Math.max(vh * 1.15, vw * .82)) - mx * U * 1.4).toFixed(1)}px,${(vh * .5 + cy * r * vh).toFixed(1)}px,0) scale(${mix(.6, 1.3, m).toFixed(3)}) translate(-50%,-50%)`;
      });
      for (const { e, at: [a, b] } of lines) { const i = go(v, a, a + .35), o = go(v, b - .3, b); fade(e, i * (1 - o)); if (i && o < 1) e.style.transform = `translate3d(0,${(((1 - i) * 1.2 - o * .8) * U * 4).toFixed(1)}px,0)`; }
      return v > .4 && v < 4.2;
    }
  };
};
