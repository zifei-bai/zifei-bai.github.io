/* The end of May: from San Francisco over the Pacific to Beijing, and home. A small Temple of Heaven only marks the city on the map; behind the clouds lies an ordinary living room in the evening.
   v is the scroll of this part in screens; every number pair is "from, to" in those screens. Everything is moved with transforms and opacity only. */
export default ({ stage, clamp, mix, ease }) => {
  const $ = (s, e = stage) => e.querySelector(s), $$ = (s, e = stage) => [...e.querySelectorAll(s)];
  const seg = (v, a, b) => clamp((v - a) / (b - a)), go = (v, a, b) => ease(seg(v, a, b));
  const fade = (e, o) => { const k = o.toFixed(3); if (e._o !== k) { e._o = k; e.style.opacity = k; e.style.visibility = o < .004 ? 'hidden' : ''; } };
  const bounce = a => a >= 1 ? 1 : a <= 0 ? 0 : 1 - Math.cos(a * 7.5) * Math.exp(-a * 4.2) * (1 - a);
  const box = $('.hm'), lines = $$('[data-at]').map(e => ({ e, at: e.dataset.at.split(',').map(Number) }));
  let vw = 1, vh = 1, U = 1, over = 0, tall = false, T = 0, mx = 0, my = 0;

  /* ---------- over the Pacific ---------- */
  const SF = [.811, .662], BJ = [.1705, .703], SMALL = .052, TT = 620 / 670, ARC = .17, N = 24; // SMALL: width of the temple on the map
  const map = $('.planet', box), temple = $('.tt', box), sh = $('.sh', box), jet = $('.jet', box), pins = $$('.pin', box), puff = $$('.puff', box);
  const way = t => [mix(SF[0], BJ[0], t), mix(SF[1], BJ[1], t) - ARC * Math.sin(Math.PI * t)], dots = [...Array(N)].map((_, i) => { const e = document.createElement('i'); $('.route', box).append(e); return { e, t: (i + 1.1) / (N + 2.6) }; });
  // clouds: where they are when they have closed (in screens, from the middle) and how wide. They close twice: on the way in, and again when it is time to go
  const FLY = [[-.5, -.3, .95], [.52, -.34, 1], [-.62, .12, 1.05], [.64, .08, 1.05], [0, -.5, 1], [-.42, .4, 1.05], [.4, .42, 1.1], [0, .02, 1.15], [-.86, -.1, 1], [.88, .3, 1]], FLYT = [[-.42, -.24, 1.25], [.42, -.3, 1.2], [-.5, .06, 1.2], [.52, .03, 1.2], [0, -.42, 1.3], [-.36, .33, 1.3], [.36, .36, 1.3], [0, .05, 1.4], [-.4, .5, 1.2], [.4, -.5, 1.2]];
  let W = 1, H = 1, Y = 0, big = 1;

  /* ---------- the living room: picture 2192 x 1408; S is the width of the first 2128 of it, the measure of everything here ---------- */
  const RR = 2128 / 1408, LINE = .774, LAMP = [.681, .465], PANE = [.447, .5]; // where the wall meets the floor, the lamp shade, the window
  const room = $('.room', box), tile = $$('.tile', room), wall = $('.wl', room), floor = $('.flr', room), me = $('.sofa', room), under = $('.shd', room), night = $('.night', room), glow = $('.lamp', room), steam = $$('.steam', room), word = $$('.hw', box);
  let S = 1, X0 = 0, Y0 = 0, q = 1, SX = 0, SY = 0;

  return {
    size(o) {
      ({ vw, vh, U, over, tall } = o);
      W = tall ? Math.max((vh + over) * 1.5, vw * 1.2) : Math.max(vw * 1.1, vh * 1.6); H = W * .5625; Y = Math.max(vh + over - H, Math.min(vh * .2 - H * .12, vh * .86 - H * BJ[1])); map.style.width = W + 'px';
      big = (tall ? vh * .3 : vh * .5) * TT; temple.style.width = big + 'px';
      puff.forEach((e, i) => { e.style.width = (tall ? FLYT : FLY)[i][2] * (tall ? vw * 1.25 : Math.max(vh * 1.2, vw * .72)) + 'px'; });
      { const k = $('img', pins[0]); k.style.transform = `translate(0,${(-.05 * H).toFixed(1)}px)`; }
      // the room: on a phone held upright its middle, with more wall above
      S = tall ? Math.max(vw * 2.3, vh * 1.2) : clamp(vw * 1.03, vh * 1.5, vh * 1.66); const h = S / RR;
      X0 = tall ? vw * .5 - S * .527 : (vw - S) / 2; Y0 = tall ? vh * .795 - h * LINE : vh + 3 - h + Math.max(0, h - vh * 1.32) * .3;
      // very wide screens: the plain wall and floor go on to the left and to the right
      { const w = S * 2192 / 2128, r = X0 + w; [[X0, w], [-2, X0 + 3], [r - 1, vw - r + 3]].forEach(([x, w], i) => { const st = tile[i].style; st.display = w > 3 ? '' : 'none'; st.width = w.toFixed(1) + 'px'; st.height = h.toFixed(1) + 'px'; st.transform = `translate3d(${x.toFixed(1)}px,${Y0.toFixed(1)}px,0)`; }); }
      wall.style.height = Math.max(0, Y0 + over + 3) + 'px'; wall.style.transform = `translate3d(0,${-over}px,0)`; const foot = Y0 + h - 2; floor.style.height = Math.max(0, vh + over - foot) + 'px'; floor.style.transform = `translate3d(0,${foot.toFixed(1)}px,0)`;
      q = tall ? Math.min(vw * .97, vh * .5) : Math.min(vh * .66, vw * .5); SX = tall ? vw * .5 : vw * .487; SY = vh * (tall ? .85 : .945); me.style.width = q + 'px'; under.style.width = q * 1.08 + 'px';
      const at = p => [X0 + p[0] * S, Y0 + p[1] * h + over], [wx, wy] = at(PANE); night.style.setProperty('--wx', wx.toFixed(0) + 'px'); night.style.setProperty('--wy', wy.toFixed(0) + 'px'); night.style.setProperty('--ww', (S * .2).toFixed(0) + 'px'); night.style.setProperty('--wh', (h * .2).toFixed(0) + 'px');
      const [lx, ly] = at(LAMP), g = S * .62; glow.style.width = glow.style.height = g + 'px'; glow.style.transform = `translate3d(${(lx - g / 2).toFixed(1)}px,${(ly - over - g / 2).toFixed(1)}px,0)`;
      steam.forEach((e, i) => { e.style.width = q * .1 + 'px'; e.style.left = (SX - q / 2 + q * (.4 + i * .07)).toFixed(1) + 'px'; e.style.top = (SY - q * .57).toFixed(1) + 'px'; });
    },
    draw(v, dt, o) { // o: the pointer
      T += dt; mx = o.mx; my = o.my;
      const z = seg(v, 2.4, 3.75), e = ease(z), out = seg(v, 6.05, 7), land = 1 - go(z, .5, .64), home = go(z, .5, .64) * (1 - go(v, 6.38, 6.56));
      fade(map, land); fade(temple, land); fade(room, home); const flying = v < 3.4;
      if (flying) {
        const t = ease(seg(v, .65, 2.35)) * .985, far = big / (SMALL * W), s = Math.exp(Math.log(Math.max(4.5, far)) * e), g = way(t), low = 1 - seg(z, .08, .34);
        // the camera follows the plane, then goes in on the city
        const x0 = clamp(vw * .5 - g[0] * W, vw - W, 0) + BJ[0] * W, tx = Math.min(0, mix(x0, vw * .5, e) - BJ[0] * W * s) - mx * U * .5 * (1 - e), hy = mix(Y + BJ[1] * H, vh * .72, e) - my * U * .3 * (1 - e), hx = tx + BJ[0] * W * s, ty = hy - BJ[1] * H * s, at = (x, y) => [tx + x * W * s, ty + y * H * s];
        if (land) { map.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`; temple.style.transform = `translate3d(${hx.toFixed(1)}px,${hy.toFixed(1)}px,0) scale(${(s / far * bounce(seg(v, -.05, .45))).toFixed(4)}) translate(-50%,-100%)`; }
        pins.forEach((p, i) => { const a = seg(v, -.2 + i * .2, .1 + i * .2), [x, y] = at(...(i ? BJ : SF)); fade(p, clamp(a * 5) * low); if (a) p.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(bounce(a) * Math.pow(s, .35)).toFixed(3)})`; });
        for (const d of dots) { const a = seg(t, d.t - .01, d.t + .03) * low; fade(d.e, low); if (low) { const [x, y] = at(...way(d.t)); d.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${a.toFixed(2)})`; } }
        const air = Math.sin(Math.PI * clamp(t)), [x, y] = at(...g), lift = H * (.05 + .17 * air), k = seg(v, .45, .65) * (.5 + .5 * Math.pow(air, .7)) * (1 - ease(seg(v, 2.25, 2.55))) * (tall ? 1.1 : .82), up = k > .01; fade(jet, up ? 1 : 0); fade(sh, up ? .5 - .18 * air : 0);
        if (up) { jet.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${(y - lift + Math.sin(T * 1.7) * U * .35).toFixed(1)}px,0) scaleX(-1) rotate(${(-17 * Math.cos(Math.PI * clamp(t)) - 5 + Math.sin(T * 1.1) * 1.2).toFixed(2)}deg) scale(${k.toFixed(3)})`; sh.style.transform = `translate(-50%,-50%) translate3d(${(x + lift * .16).toFixed(1)}px,${(y + U).toFixed(1)}px,0) scale(${(-k * .8).toFixed(3)},${(k * .42).toFixed(3)})`; }
      } else [jet, sh, ...pins, ...dots.map(d => d.e)].forEach(p => fade(p, 0));
      puff.forEach((p, i) => {
        const [cx, cy] = (tall ? FLYT : FLY)[i], m = v > 5 ? out : seg(z, .14 + (i % 5) * .025, .98), w = ease(Math.min(1, m * 2.6)) * (1 - ease(clamp((m - .58) / .42))), r = mix(.72, 1.8, m * m); fade(p, w);
        if (w) p.style.transform = `translate3d(${(vw * .5 + cx * r * (tall ? vw * 1.2 : Math.max(vh * 1.15, vw * .82)) - mx * U * 1.4).toFixed(1)}px,${(vh * .5 + cy * r * vh).toFixed(1)}px,0) scale(${mix(.6, 1.3, m).toFixed(3)}) translate(-50%,-50%)`;
      });
      if (home) { // the lamp: a flicker, then the whole room turns warm
        const come = mix(1.14, 1, ease(seg(v, 2.95, 4.05))), a = seg(v, 4.05, 4.7), on = ease(a) * (1 - .75 * Math.max(0, 1 - Math.abs(a - .4) / .11)); room.style.transform = `translate3d(${(-mx * U * .6).toFixed(1)}px,0,0) scale(${come.toFixed(4)})`;
        me.style.transform = `translate3d(${(SX - q / 2 - mx * U * .9).toFixed(1)}px,${(SY - q * 1389 / 1400).toFixed(1)}px,0)`; under.style.transform = `translate3d(${(SX - mx * U * .9).toFixed(1)}px,${SY.toFixed(1)}px,0) translate(-50%,-62%)`;
        fade(night, 1 - on); fade(glow, on * (.92 + .03 * Math.sin(T * 1.3))); steam.forEach((p, i) => { const u = (T * .19 + i * .37) % 1; fade(p, on * Math.sin(Math.PI * u) * .9); p.style.transform = `translate3d(${(Math.sin(u * 5 + i * 2) * q * .014).toFixed(1)}px,${(-u * q * .15).toFixed(1)}px,0) scale(${(.7 + .6 * u).toFixed(3)},${(.8 + .7 * u).toFixed(3)})`; });
      }
      const lt = go(v, 4.45, 5), lo = go(v, 6.1, 6.4); word.forEach(p => { fade(p, lt * (1 - lo)); if (lt) p.style.transform = `translate(-50%,-50%) translate3d(0,${((1 - lt) * U * 9 - lo * U * 6).toFixed(1)}px,0) scale(${mix(.82, 1, lt).toFixed(3)})`; });
      for (const { e, at: [a, b] } of lines) { const i = go(v, a, a + .35), o = go(v, b - .3, b); fade(e, i * (1 - o)); if (i && o < 1) e.style.transform = `translate3d(0,${(((1 - i) * 1.2 - o * .8) * U * 4).toFixed(1)}px,0)`; }
      return v > .4 && v < 2.6 || home > 0;
    }
  };
};
