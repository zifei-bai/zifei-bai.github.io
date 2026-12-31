/* Scroll engine for the 2026 page. No dependencies. */
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const still = root.classList.contains('still');
  const FILES = { avenue: './avenue.js?v=282e7168', home: './home.js?v=67205c15', tibet: './tibet.js?v=469833ef', autumn: './autumn.js?v=d237702c' }; // _render/stamp.py adds the versions
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const real = e => e.complete && e.naturalWidth > 0;
  // every picture below the cover is loaded before the page opens and then lives in memory: bag knows its address there
  const bag = {}, url = src => bag[src.replace(/^img\/|\.webp$/g, '')] || src;
  // one part that fails must never stop the rest of the page
  // a picture unpacked away from the main thread; where that cannot be done, the picture itself
  const bits = im => fetch(im.src).then(r => r.blob()).then(b => createImageBitmap(b)).catch(() => im.decode().then(() => im));
  // a sheet is brought to the graphics card once for every size it is drawn at (full, a half, a quarter ...): done ahead of time, one size after the other, and not all in the frame in which it is first seen
  const heat = (g, b, n = 4) => { let k = 0; const f = () => { const s = 48 / 2 ** k; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(b, 0, 0, 48, 48, 0, 0, s, s); g.clearRect(0, 0, 49, 49); g.restore(); if (++k < n) setTimeout(f, 90); }; f(); };
  // now and then a browser draws a picture on a canvas as nothing although it has arrived: draw it very small first and look
  const solid = (() => { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d', { willReadFrequently: true }); return e => { g.clearRect(0, 0, 8, 8); g.drawImage(e, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data; for (let i = 3; i < 256; i += 4) if (d[i] > 9) return true; return false; }; })();
  let told = false; const safe = f => { try { return f(); } catch (e) { if (!told) { told = true; console.warn('2026', e); } return false; } };
  // a picture that did not arrive is asked for again, one that cannot be read from memory is fetched as a file
  document.addEventListener('error', ev => {
    const e = ev.target, n = +(e.dataset && e.dataset.again || 0), u = e.tagName === 'IMG' && e.getAttribute('src'); if (!u || u.startsWith('data:') || n > 5) return; e.dataset.again = n + 1;
    if (u.startsWith('blob:')) { const k = Object.keys(bag).find(k => bag[k] === u); if (k) e.src = `img/${k}.webp`; return; }
    setTimeout(() => { if (e.getAttribute('src') === u) e.src = u; }, 700 * 2 ** n);
  }, true);
  const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

  /* ---------- language ---------- */
  // light glow behind dark text, dark glow behind light text
  const halo = ([r, g, b]) => { const t = clamp((r * .3 + g * .59 + b * .11 - 90) / 80); return `rgba(${[mix(255, 24, t), mix(248, 12, t), mix(240, 48, t)].map(Math.round)},${mix(.75, .6, t).toFixed(2)})`; };

  const setLang = l => {
    root.dataset.lang = l; root.lang = l === 'zh' ? 'zh-CN' : 'en';
    try { localStorage.setItem('zb2026-lang', l); } catch (e) {}
    $$('#rail a').forEach(a => a.setAttribute('aria-label', a.dataset[l])); dispatchEvent(new Event('lang'));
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
  const parseBg = (str, of = 1) => str.split(';').map(k => { const i = k.indexOf(':'); return { at: +k.slice(0, i) / of, c: k.slice(i + 1).split(',').map(s => rgb(s.trim())) }; });
  const snap = t => clamp((t - .42) / .16); // text colour changes quickly, so it is never mid-grey for long
  const bgAt = (ks, p) => {
    let i = 0; while (i < ks.length - 1 && p >= ks[i + 1].at) i++;
    const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)], t = b.at > a.at ? clamp((p - a.at) / (b.at - a.at)) : 0;
    return a.c.map((c, j) => c.map((v, k) => mix(v, b.c[j][k], j === 3 ? snap(t) : t)));
  };

  const scenes = $$('.scene').map(el => {
    el.style.setProperty('--len', el.dataset.len);
    const items = $$('[data-t],[data-d]', el).map(e => ({ e, k: parseT(e.dataset.t), m: e.dataset.tM ? parseT(e.dataset.tM) : null, d: +(e.dataset.d || 0), base: e.matches('.sp') ? (e.matches('.mid') ? 'translate(-50%,-50%) ' : 'translate(-50%,-100%) ') : '', v: {} }));
    const last = el.classList.contains('last'), stage = $('.stage', el), fix = document.createElement('div'); if (!last && !still) { fix.className = 'fix'; stage.before(fix); fix.append(stage); } // the stage is held by a fixed box
    // a chapter can be shorter to scroll than its own clock runs (data-span): data-warp says which part goes by how fast, as "screens:clock"
    const span = +(el.dataset.span || el.dataset.len), warp = el.dataset.warp ? el.dataset.warp.split(',').map(k => k.split(':').map(Number)) : null; if (warp && warp.at(-1)[1] > 1) warp.forEach(k => { k[1] /= span; });
    return { el, id: el.id, fix, last, screens: +el.dataset.len, span, warp, items, bg: parseBg(el.dataset.bg, 'bgScreens' in el.dataset ? span : 1), fx: (el.dataset.fx || '').split(',').filter(Boolean), fr: (el.dataset.fxRange || '0,1').split(',').map(Number), party: (el.dataset.party || '2,3').split(',').map(Number) };
  });

  /* ---------- chapter boxes ---------- */
  const rail = $('#rail'), dots = ['#ff5b8f', '#4a9be6', '#ffb62e', '#f2632b', '#5f74b8', '#ffc21a', '#e8392f', '#17b48a', '#7a5cf0', '#ff5f9e', '#ffb300', '#ff7a55'];
  scenes.filter(s => !s.el.dataset.part).forEach((s, i) => {
    const a = document.createElement('a'); a.href = '#' + s.id; a.dataset.zh = s.el.dataset.nameZh; a.dataset.en = s.el.dataset.nameEn; a.style.setProperty('--dot', dots[i]);
    a.innerHTML = `<i></i><em aria-hidden="true"><span class="zh">${a.dataset.zh}</span><span class="en">${a.dataset.en}</span></em>`;
    rail.append(a); s.dot = a;
  });
  scenes.forEach(s => { s.month = s.el.dataset.part || s.id; s.dot ??= scenes.find(q => q.id === s.month).dot; });
  setLang(root.dataset.lang);

  /* ---------- layout ---------- */
  let vw, vh, U, portrait, over = 0, pageH = 1e9, y = scrollY, mx = 0, my = 0, tmx = 0, tmy = 0;
  // One height for everything, in the styles (--H) and here: on a phone, what can be seen once the address bar has folded away. It is not taken from 100vh, which can be the height of the whole screen (Brave):
  // everything then sits a tenth too low, behind the address bar. The window is measured with a fixed box; 100lvh only counts where it is a little more than that.
  // Brave also starts with the whole screen and takes the bars off a moment later, so nothing is remembered before the first touch, and a height that turns out too large after a good stretch downwards is given up again.
  const probe = document.createElement('i'), touch = matchMedia('(pointer:coarse)'); probe.style.cssText = 'position:absolute;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none'; document.body.append(probe);
  const pane = document.createElement('i'); pane.style.cssText = 'position:fixed;top:0;bottom:0;width:0;visibility:hidden;pointer-events:none'; document.body.append(pane);
  let big = 0, large = true, sy = scrollY, used = false; addEventListener('touchstart', () => { used = true; }, { once: true, passive: true }); const see = () => touch.matches ? pane.offsetHeight || innerHeight : innerHeight;
  const measure = e => {
    const w = innerWidth, win = see(), most = probe.offsetHeight, shut = root.classList.contains('wait'); if (w !== vw || !used) big = 0; big = Math.max(big, win);
    const h = touch.matches && large && most - win <= 110 && most < (win > w ? Math.max(screen.height, screen.width) : 1e4) - 40 ? Math.max(big, most) : big; if (e && e.type === 'resize' && w === vw && h === vh) return;
    const was = !shut && vh && sy > vh && scenes.findLast(s => s.top <= sy), at = was ? (sy - was.top) / was.len : 0;
    vw = w; vh = h; portrait = vh > vw; root.style.setProperty('--H', vh + 'px');
    // the strips behind the clock and the address bar show whatever fixed content runs on past the window: pictures and canvases are this much taller, above and below
    over = portrait && touch.matches ? clamp(Math.max(screen.height, screen.width) - vh - 56, 64, 112) : 0; root.style.setProperty('--over', over + 'px');
    U = portrait ? Math.min(vw / 100, vh / 165) : Math.min(vh / 100, vw / 150);
    root.style.setProperty('--u', U + 'px');
    scenes.forEach(s => { s.top = s.el.offsetTop; s.len = Math.max(1, s.el.offsetHeight - vh); }); march.size(); trip.size(); ys.size(); home.size(); tibet.size(); late.forEach(s => s.size()); pageH = root.scrollHeight;
    scenes.forEach(plan); fx.size(); party.size(); kick();
    if (was && Math.abs(was.top + at * was.len - scrollY) > 2) scrollTo({ top: was.top + at * was.len, behavior: 'instant' }); // the same picture as before
  };
  let down = 0, low = 0, soon = 0; // down: how far down without turning back; the address bar has folded away by then
  const later = e => { if (!touch.matches || innerWidth !== vw || !vh) return measure(e); clearTimeout(soon); soon = setTimeout(measure, 140, e); };
  const check = () => { const to = scrollY; down = to > sy ? down + to - sy : 0; sy = to; if (!touch.matches) return; clearTimeout(low); if (down > vh * .6) low = setTimeout(() => { const win = see(); if (win < vh - 12) { big = win; large = probe.offsetHeight <= win + 12; measure(); } }, 260); };

  /* ---------- particles: snow, rain, paper bits, gold ---------- */
  const fx = (() => {
    const c = $('#fx'), g = c.getContext('2d'); let W, H, D, P = [], used = true;
    const pal = { confetti: ['#ff5b3a', '#ffcb05', '#2f7bf6', '#19b48a', '#ff7fb0', '#ffffff'], spring: ['#ffd25a', '#ffb52e', '#ff7a45', '#fff0c9'], gold: ['#4285f4', '#ea4335', '#ffffff', '#34a853', '#ff8a00'] };
    const seed = (p, k, top) => { p.k = k; p.x = Math.random() * vw; p.y = top ? -20 - over - Math.random() * vh * .3 : Math.random() * vh; p.z = .35 + Math.random() ** 2 * .9; p.a = Math.random() * 6.3; p.w = (Math.random() - .5) * .12; p.c = pal[k] ? pal[k][Math.random() * pal[k].length | 0] : 0; p.dead = false; return p; };
    return {
      clear() { P = []; },
      size() { D = Math.min(devicePixelRatio || 1, 1.5); W = c.width = vw * D; H = c.height = (vh + 2 * over) * D; },
      // a: how much of it shows at this scroll position, so nothing is left over in the next chapter
      draw(kind, amt, a, dy, dt) {
        P = P.filter(p => p.k === kind); if (!!kind !== used) { used = !!kind; c.style.display = used ? '' : 'none'; if (!used) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); } } if (!kind) return;
        const want = Math.round(amt * (kind === 'snow' ? 150 : kind === 'rain' ? 90 : 110) * clamp(vw / 1100, .5, 1.3)), paper = !!pal[kind];
        let n = P.length;
        for (; n < want; n++) P.push(seed({}, kind, paper));
        g.setTransform(D, 0, 0, D, 0, over * D); g.clearRect(0, -over, vw, vh + 2 * over);
        for (const p of P) {
          const fall = p.k === 'snow' ? 46 : p.k === 'rain' ? 520 : 150; p.y += (fall * p.z + 6) * dt + dy * p.z * (paper ? .4 : -.55); p.a += p.w * dt * 60; p.x += Math.sin(p.a + p.y * .012) * (p.k === 'rain' ? 0 : 22) * dt;
          if (p.y > vh + over + 20) { if (n > want + 4) { p.dead = true; n--; } else { p.y = (p.y - vh - over - 20) % vh - over - 20; p.x = Math.random() * vw; } } else if (p.y < -vh * .4) p.y += vh * 1.4 + 10;
          if (p.k === 'snow') { g.globalAlpha = a * (.5 + p.z * .4); g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, 1.6 + p.z * 5, 0, 6.3); g.fill(); }
          else if (p.k === 'rain') { g.globalAlpha = a * (.16 + p.z * .22); g.fillStyle = '#a9cbff'; g.beginPath(); g.roundRect(p.x, p.y, 2.2 * p.z + .8, 22 * p.z + 6, 3); g.fill(); }
          else { g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.cos(p.a * 2.3)); g.fillStyle = p.c; const s = 6 + p.z * 9; g.beginPath(); g.roundRect(-s / 2, -s / 3, s, s * .62, s * .2); g.fill(); g.restore(); }
        }
        g.globalAlpha = 1; P = P.filter(p => !p.dead);
      }
    };
  })();

  /* ---------- things that stream past: roadside, hills, New Year clouds ---------- */
  const belts = $$('[data-belt]').map(el => {
    const [k, len] = el.dataset.belt.split(',').map(Number), tile = +el.style.getPropertyValue('--tw');
    return { id: el.closest('.scene').id, el, k, len, tile, items: $$('[data-px]', el).map(e => ({ e, px: +e.dataset.px, m: parseFloat(e.style.getPropertyValue('--w')) / 2 + 3 })) };
  });
  const mod = (a, n) => ((a % n) + n) % n;
  const stream = (id, dist) => { // dist: how far the scene has travelled, in scene units
    const wide = vw / U;
    for (const b of belts) {
      if (b.id !== id) continue;
      if (b.tile) { b.el.style.transform = `translate3d(${(-mod(dist * b.k, b.tile) * U).toFixed(1)}px,0,0)`; continue; }
      const len = Math.max(b.len, wide + 90);
      for (const i of b.items) i.e.style.transform = `translate(-50%,-100%) translate3d(${((mod(i.px - dist * b.k + i.m, len) - i.m) * U).toFixed(1)}px,0,0)`;
    }
  };

  /* ---------- February: tail, mane and scarf move like fire and cloth ---------- */
  const horse = (() => {
    const box = $('#horse'), img = $('img', box); if (still) return () => {};
    const W = 1010, H = 1018, c = document.createElement('canvas'), g = c.getContext('2d'); let L = null;
    const shape = {
      tail: [640, 655, 650, 618, 700, 535, 740, 485, 860, 465, 1010, 490, 1010, 770, 860, 775, 740, 738, 704, 726, 684, 692, 664, 668],
      scarf: [640, 350, 668, 336, 700, 316, 880, 306, 880, 445, 830, 446, 750, 502, 700, 498, 636, 462, 628, 420, 640, 395],
      neck: [285, 385, 330, 398, 405, 392, 410, 440, 428, 470, 426, 502, 396, 530, 432, 565, 432, 592, 400, 614, 340, 610, 300, 560, 285, 480],
      top: [98, 388, 104, 336, 150, 292, 225, 262, 264, 300, 264, 334, 300, 330, 355, 348, 355, 396, 300, 402, 285, 380, 272, 350, 240, 360, 205, 402, 140, 414]
    };
    const path = (ctx, a, from = -1) => { ctx.moveTo(Math.max(a[0], from), a[1]); for (let i = 2; i < a.length; i += 2) ctx.lineTo(Math.max(a[i], from), a[i + 1]); ctx.closePath(); };
    const cut = (draw, rule) => { const o = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d'); x.beginPath(); draw(x); x.clip(rule || 'nonzero'); x.drawImage(img, 0, 0, W, H); return o; };
    const build = () => {
      L = {}; for (const k in shape) L[k] = cut(x => path(x, shape[k]));
      // the body keeps a few pixels of each root, so no gap opens where they join
      L.body = cut(x => { x.rect(0, 0, W, H); path(x, shape.tail, 672); path(x, shape.scarf, 664); }, 'evenodd');
      c.width = W; c.height = H; if (!c.isConnected) box.append(c); box.classList.add('on');
    };
    const wait = () => img.decode().then(() => solid(img) ? build() : setTimeout(wait, 250)).catch(() => {}); addEventListener('fresh', () => { if (L) wait(); }); if (real(img)) wait(); else { const on = () => { if (!real(img)) return; img.removeEventListener('load', on); wait(); }; img.addEventListener('load', on); }
    return t => {
      if (!L) return; g.clearRect(0, 0, W, H);
      for (let x = 640; x < 1010; x += 5) { const u = (x - 640) / 370; g.drawImage(L.tail, x, 440, 6, 360, x, 440 + 24 * u ** 1.3 * Math.sin(5.4 * u - t * 8), 6, 360); }
      for (let x = 628; x < 884; x += 5) { const u = (x - 628) / 256; g.drawImage(L.scarf, x, 280, 6, 250, x, 280 + 15 * u ** 1.2 * Math.sin(5 * u - t * 9.5), 6, 250); }
      g.drawImage(L.body, 0, 0);
      for (let y = 384; y < 616; y += 4) g.drawImage(L.neck, 285, y, 150, 5, 285, y, 150 * (1 + .1 * (.5 + .5 * Math.sin(y * .045 - t * 8))), 5);
      for (let x = 96; x < 358; x += 4) { const k = 1 + .1 * (.5 + .5 * Math.sin(x * .04 - t * 8)); g.drawImage(L.top, x, 256, 5, 160, x, 416 - 160 * k, 5, 160 * k); }
    };
  })();

  /* ---------- March: the car leaves, the desert sinks, the canyon rises, then the lookout ---------- */
  const march = (() => {
    const drive = $('#drive'), car = $('#car'), near = $('#near'), dust = $('.dust', car), rims = $$('.rim img', car), canyon = $('#canyon'), vista = $('#vista'), stand = $('#stand'), walker = $('#walker'), hop = $('.hop', walker), sharp = $('img', hop), g = $('canvas', hop).getContext('2d');
    const nums = (e, k) => e.dataset[k].split(',').map(Number), sinks = $$('.sink', drive).map(e => ({ e, s: nums(e, 's') }));
    const seg = (p, a, b) => clamp((p - a) / (b - a));
    const vis = (e, on) => { const v = on ? '' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; };
    // 30 frames in two sheets: arms at the sides -> arms up, laughing
    const N = 30, HIGH = 122, sheets = []; let asked = false, drawn = -1, S = 1, own = 0, J = 0, up1 = false; const LIFT = .2, AIR = .56, DONE = 1.15; // the jump in seconds: when the feet leave the ground, how long they are in the air, when all is still again
    const first = [vista, $('img', stand)]; // the raised arms are two big sheets: the canyon and the lookout go before them
    const load = () => {
      if (asked || !first.every(real)) return; asked = true;
      return Promise.all([1, 2].map((k, i) => { const im = new Image(); im.src = url(`img/arms_${k}.webp`); return bits(im).then(b => { sheets[i] = b; drawn = -1; kick(); }).catch(() => { setTimeout(() => { asked = false; }, 3000); }); }));
    };
    const show = f => {
      const s = sheets[f / 15 | 0]; if (!s || f === drawn) return; drawn = f; const j = f % 15;
      g.clearRect(0, 0, 594, 640); g.drawImage(s, 594 * (j % 5), 640 * (j / 5 | 0), 594, 640, 0, 0, 594, 640);
    };
    return {
      load,
      size() { S = Math.max(vw, vh * 1.778) / 2304; const k = 640 * S / 626; walker.style.transform = `translate(${(1090 * S - 298 * k).toFixed(1)}px,${(1068 * S - 633 * k).toFixed(1)}px) scale(${k.toFixed(4)})`; },
      // how fast the roadside streams past: the camera stops when the car pulls away
      pace: p => p < .41 ? 1 - ease(seg(p, .25, .33)) : 0,
      draw(p, dist, dt) {
        const road = p < .41; vis(drive, road); vis(car, p < .335); vis(near, p < .31);
        if (road) {
          const t = seg(p, .245, .33), go = t * t * (1.6 - .6 * t) * (vw * .5 + 46 * U); own = go / U;
          car.style.transform = `translate(-50%,-100%) translate3d(${go.toFixed(1)}px,0,0) rotate(${(-1.6 * Math.sin(Math.PI * Math.min(1, t * 1.5))).toFixed(2)}deg)`;
          near.style.opacity = (1 - seg(p, .255, .3)).toFixed(3); dust.style.opacity = (.4 + .6 * clamp(t * 4)).toFixed(3);
          const spin = (dist + own) / 5.4 * 57.3; rims.forEach(r => { r.style.transform = `rotate(${(spin % 360).toFixed(1)}deg)`; });
          for (const { e, s } of sinks) { const q = seg(p, s[0], s[1]), d = q * q * (1.5 - .5 * q); e.style.transform = `translate3d(0,${(d * vh * 1.04).toFixed(1)}px,0)`; vis(e, q < 1); }
        }
        const on = p > .345 && p < .965; vis(canyon, on); if (!on) return;
        const up = ease(seg(p, .53, .67)), down = ease(seg(p, .78, .87)), fly = ease(seg(p, .78, .9));
        const gone = seg(p, .89, .955), low = 1 - ease(seg(p, .34, .475)) + gone * gone * (1.5 - .5 * gone); // 0 in place, 1 just below the screen
        vista.style.transform = `translate3d(${(-mx * 7).toFixed(1)}px,${((low * .69 + (up + down) * .006) * vh - my * 4).toFixed(1)}px,0) scale(${(1.012 + fly * .07).toFixed(4)})`;
        const here = up > 0 && down < 1; vis(stand, here); if (!here) return;
        const H = 1296 * S; stand.style.transform = `translate3d(${(-mx * 20).toFixed(1)}px,${(H * .055 + ((1 - up) + down) * H * 1.0 - my * 8).toFixed(1)}px,0)`;
        // one push of the finger is one whole jump: it runs by itself as soon as the lookout stands. Scrolled back, the arms simply come down again
        if (p > .652) up1 = true; else if (p < .63) up1 = false;
        J = up1 ? Math.min(DONE, J + dt) : Math.min(J, .5) - dt * .9; if (J < 0) J = 0;
        const a = seg(J, .08, .46), air = up1 ? seg(J, LIFT, LIFT + AIR) : 0, high = 4 * air * (1 - air), dip = up1 ? Math.sin(Math.PI * seg(J, 0, LIFT + .02)) + .9 * Math.exp(-seg(J, LIFT + AIR, DONE) * 4) * Math.sin(Math.PI * 2 * Math.min(.5, seg(J, LIFT + AIR, DONE) * 1.15)) : 0; show(Math.round((up1 ? a * (2 - a) * .55 + a * .45 : a) * (N - 1)));
        hop.style.transform = `translate3d(0,${(-HIGH * high).toFixed(1)}px,0) scale(${(1 + .035 * dip - .018 * high).toFixed(4)},${(1 - .062 * dip + .022 * high).toFixed(4)})`; hop.style.setProperty('--air', high.toFixed(3));
        sharp.style.opacity = up1 ? seg(J, .62, .72).toFixed(3) : 0;
        return up1 ? J < DONE : J > 0;
      }
    };
  })();

  /* ---------- April: phrases from the rejection letters, drifting out of the phone ---------- */
  const notes = (() => {
    const box = $('#notes'), buzz = $('#apr .buzz');
    const size = [[601,132,74],[608,228,85],[701,233,85],[518,216,85],[559,230,85],[692,226,85],[566,134,74],[764,224,85],[449,217,85],[594,213,85],[633,230,85],[529,125,74]]; // width, height, letter height
    const N = size.length, GAP = 1.95, SEEN = 5.2; let T = GAP * 4.6, F = 0, loaded = false;
    const el = size.map(([w, , k]) => { const e = new Image(); e.alt = ''; e.decoding = 'async'; e.style.setProperty('--n', w / k); box.append(e); return e; });
    const load = () => { if (!loaded) { loaded = true; el.forEach((e, i) => { e.src = still ? `img/no_${i + 1}.webp` : url(`img/no_${i + 1}.webp`); }); } };
    const put = (i, x, y, s, r, o) => { const st = el[i].style; if (o < .004) { st.opacity = 0; return; } const [w, h, k] = size[i]; st.transform = `translate3d(${(x - w * F / k / 2).toFixed(1)}px,${(y - h * F / k / 2).toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`; st.opacity = o.toFixed(3); };
    // from the phone (sx, sy) past the hair and to the right, to a place above the head (hx, hy): larger and fainter all the way
    const rise = (i, sx, sy, hx, hy) => {
      const u = ((T / GAP + N - i) % N) / SEEN; if (u >= 1) { put(i, 0, 0, 1, 0, 0); return 0; }
      const y0 = Math.min(sy, vh * 1.05), len = y0 - hy, most = clamp(len / SEEN / (F * 2.9), .95, portrait ? 1.5 : 1.9), sw = Math.sin(T * .8 + i * 2.1), side = i % 2 ? 1 : -1, s = mix(.1, most, Math.pow(u, .8));
      let x = mix(sx - U * 2.5 * Math.sin(Math.PI * Math.min(1, u * 1.6)), hx, ease(clamp((u - .42) / .58))) + (side * .7 + sw * .6) * U * clamp(u * 3); x = Math.max(x, size[i][0] * F / size[i][2] / 2 * s + U * 2.5); // never cut by the left edge
      put(i, x, y0 - len * u, s, side * 3 + sw * 3, clamp(u / .05) * (1 - Math.pow(clamp((u - .32) / .68), 1.7)));
      return u < .1 ? Math.sin(Math.PI * u / .1) : 0;
    };
    const fit = () => { const f = portrait ? U * 5.4 : Math.max(U * 3.5, 17); if (f !== F) { F = f; box.style.setProperty('--f', f + 'px'); } };
    return { load, draw(p, dt) {
      load(); T += dt; fit(); const b = buzz.parentElement.getBoundingClientRect(), top = b.top - box.getBoundingClientRect().top, sx = b.left + b.width * .209, sy = top + b.height * .774, hx = b.left + b.width * (portrait ? .53 : .56), hy = Math.max(top + b.height * .2 - (portrait ? vh * .075 : vh * .2), vh * .06);
      let lit = 0;
      for (let i = 0; i < N; i++) lit = Math.max(lit, rise(i, sx, sy, hx, hy));
      buzz.style.opacity = (.3 + .7 * lit).toFixed(3);
    } };
  })();

  /* ---------- May: long blue and maize streamers, gold and silver flakes ---------- */
  const party = (() => {
    const cs = [$('#party-b'), $('#party-f')], gs = cs.map(c => c.getContext('2d')), rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
    const hue = [['#ffcb05', '#d79a00', '#ffe88f'], ['#12427f', '#00274c', '#4c86d0']]; // front, back, sheen
    const metal = [['#ffd23f', '#e0a100', '#fff3b8'], ['#eef3fa', '#b4c3d8', '#ffffff']];
    const glow = document.createElement('canvas'); glow.width = glow.height = 64; { const q = glow.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,252,232,.85)'); r.addColorStop(.35, 'rgba(255,240,180,.3)'); r.addColorStop(1, 'rgba(255,240,180,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
    let K = 1, D = 1, W = 0, H = 0, T = 0, on = false, R = [], F = [];
    const lane = r => { r.x = (r.lane + rnd(-.02, .02)) * W; r.ph = rnd(0, TAU); };
    // the lines of text as one soft patch: streamers fade while they pass the words
    const words = $('#may .gcopy'); let veil = null, vx = 0, vy = 0, vl = '';
    const patch = () => {
      const w = document.createTreeWalker(words, NodeFilter.SHOW_TEXT), q = document.createRange(), B = [], pad = 12 * K, m = 40 * K;
      while (w.nextNode()) { const p = w.currentNode.parentElement.closest('p'); if (!p) continue; const o = p.getBoundingClientRect(); q.selectNodeContents(w.currentNode); for (const r of q.getClientRects()) if (r.width > 4) B.push([words.offsetLeft + p.offsetLeft + r.left - o.left, words.offsetTop + p.offsetTop + r.top - o.top, r.width, r.height]); }
      veil = null; vl = root.dataset.lang; if (!B.length) return;
      vx = Math.min(...B.map(b => b[0])) - m; vy = Math.min(...B.map(b => b[1])) - m + over;
      veil = document.createElement('canvas'); veil.width = Math.max(...B.map(b => b[0] + b[2])) + m - vx; veil.height = Math.max(...B.map(b => b[1] + b[3])) + m - vy + over;
      const g = veil.getContext('2d'), far = 9999; g.shadowColor = 'rgba(0,0,0,.74)'; g.shadowBlur = 26 * K; g.shadowOffsetX = far; g.beginPath(); for (const b of B) g.rect(b[0] - vx - pad - far, b[1] + over - vy - pad * .5, b[2] + pad * 2, b[3] + pad); g.fill();
    };
    const fill = () => {
      patch(); const edge = portrait ? [[.012, 1], [.985, 0]] : [[.008, 1], [.968, 0], [.034, 0], [.992, 1]], back = portrait ? 9 : 17; R = []; F = [];
      for (let i = 0; i < back + edge.length; i++) {
        // behind, the two colours take turns from left to right; in front they keep to the edges, away from the words and the face
        const e = edge[i - back], front = !!e, z = front ? rnd(1.15, 1.35) : rnd(.62, 1.02), curl = i % 3 !== 1;
        const r = { front, z, curl, c: hue[front ? e[1] : i % 2], lane: front ? e[0] : (i + .5) / back, L: rnd(270, 520) * K * z, w: rnd(10, 14) * K * z, v: rnd(105, 165) * z * K, turn: rnd(.7, 1.5) * (i % 4 < 2 ? 1 : -1) };
        r.y = rnd(-r.L, H); r.late = Math.random(); lane(r); R.push(r);
      }
      for (let i = 0, m = portrait ? 100 : 220; i < m; i++) { const f = { front: i % 3 === 0, z: rnd(.5, 1.25), c: metal[i % 2], a: rnd(0, TAU), b: rnd(0, TAU), va: rnd(-2.4, 2.4), vb: rnd(2.2, 6), v: rnd(70, 150) }; f.s = rnd(4.5, 9.5) * K * f.z; f.x = Math.random() * W; f.y = Math.random() * H; F.push(f); }
    };
    // a coiled streamer: each half turn is one face, far halves first
    const coil = (g, r) => {
      const rad = r.w * 1.25, pitch = r.w * 2.5, turns = Math.round(r.L / pitch), sp = T * r.turn * 2 + r.ph, tilt = rad * .42;
      const ax = y => Math.sin(y / r.L * 2.6 + T * .9 + r.ph) * r.w * 2.2 * (.4 + y / r.L), half = (k, back, col, a0, a1, top, bot) => {
        g.beginPath();
        for (let e = 0; e < 2; e++) for (let j = 0; j <= 6; j++) {
          const q = e ? 1 - j / 6 : j / 6, th = (back ? Math.PI : 0) + mix(a0, a1, q), y = pitch * (k + (th + Math.PI / 2 - sp % TAU) / TAU); if (y < 0 || y > r.L) continue;
          g.lineTo(ax(y) + Math.sin(th) * rad, y + Math.cos(th) * tilt + r.w * (e ? bot : top));
        }
        g.closePath(); g.fillStyle = col; g.fill();
      };
      const P = Math.PI / 2; for (let k = -1; k <= turns + 1; k++) half(k, true, r.c[1], -P, P, 0, 1);
      for (let k = -1; k <= turns + 1; k++) { half(k, false, r.c[0], -P, P, 0, 1); half(k, false, r.c[2], -.95, -.35, .06, .94); }
    };
    // a loose streamer: waves down and turns over now and then
    const wave = (g, r) => {
      const N = 40, X = [], Y = [], C = []; const amp = r.w * 3.4;
      for (let i = 0; i <= N; i++) { const q = i / N; X.push(Math.sin(q * 9.5 + T * 1.5 * r.turn + r.ph) * amp * (.45 + .55 * q) + Math.sin(q * 3 + T * .7 + r.ph) * amp * .7); Y.push(q * r.L); C.push(Math.cos(q * 7.5 + r.ph + T * 1.1)); }
      const nx = [], ny = []; for (let i = 0; i <= N; i++) { const a = Math.max(0, i - 1), b = Math.min(N, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1; nx.push(-dy / l); ny.push(dx / l); }
      const strip = (a, b, col, lo, hi) => { g.beginPath(); for (let i = a; i <= b; i++) { const h = r.w * .6 * (.16 + .84 * Math.abs(C[i])); g.lineTo(X[i] + nx[i] * h * lo, Y[i] + ny[i] * h * lo); } for (let i = b; i >= a; i--) { const h = r.w * .6 * (.16 + .84 * Math.abs(C[i])); g.lineTo(X[i] + nx[i] * h * hi, Y[i] + ny[i] * h * hi); } g.closePath(); g.fillStyle = col; g.fill(); };
      let a = 0; for (let i = 1; i <= N; i++) if (i === N || (C[i] > 0) !== (C[a] > 0)) { const up = C[Math.min(a + 1, N)] > 0; strip(a, Math.min(N, i), up ? r.c[0] : r.c[1], -1, 1); if (up) strip(a, Math.min(N, i), r.c[2], -.55, -.2); a = i; }
    };
    return {
      size() { if (vw !== W && on) on = false; vl = ''; K = clamp(Math.min(vw, vh) / 850, .62, 1.5); W = vw; H = vh + 2 * over; D = Math.min(devicePixelRatio || 1, 1.6); cs.forEach(c => { c.width = W * D; c.height = H * D; }); }, // a phone's address bar changes only the height: keep them where they are
      draw(a, dt, dy) {
        if (a <= 0) { if (on !== null) { on = null; gs.forEach((g, i) => { g.clearRect(0, 0, W * D, H * D); cs[i].style.display = 'none'; }); } return false; } if (on === null) { on = false; cs.forEach(c => { c.style.display = ''; }); }
        if (!on) { on = true; fill(); } T += dt; const push = Math.max(0, dy); // scrolling on makes them fall faster; they never go up
        gs.forEach(g => { g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); });
        for (const r of R) {
          const loop = H + r.L + 50; r.y += r.v * dt + push * r.z * .35; if (r.y > H + 30) { r.y -= loop; lane(r); }
          const o = ease(clamp(a * 2 - r.late)); if (!o) continue; // they show up one after another
          const g = gs[+r.front]; g.save(); g.globalAlpha = o; g.translate(r.x + Math.sin(T * .55 + r.ph) * 22 * K, r.y); g.rotate(Math.sin(T * .7 + r.ph * 2) * .13); r.curl ? coil(g, r) : wave(g, r); g.restore();
        }
        if (vl !== root.dataset.lang) patch(); if (veil) gs.forEach((g, i) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = clamp(+words.style.opacity || 0); for (let k = 0; k <= i; k++) g.drawImage(veil, vx, vy); g.restore(); }); // twice in front
        for (const f of F) {
          f.y += f.v * f.z * dt + push * f.z * .4; f.x += Math.sin(T * 1.3 + f.a) * 20 * dt; f.a += f.va * dt; f.b += f.vb * dt; if (f.y > H + 12) { f.y -= H + 26; f.x = Math.random() * W; }
          const g = gs[+f.front], c = Math.cos(f.b), k = Math.abs(c), s = f.s; g.save(); g.translate(f.x, f.y);
          if (k > .88) { const q = (k - .88) / .12; g.globalAlpha = a * q * .8; g.drawImage(glow, -s * 2.6, -s * 2.6, s * 5.2, s * 5.2); const l = s * (1.2 + 1.7 * q); g.globalAlpha = a * q; g.fillStyle = f.c[2]; g.beginPath(); for (let i = 0; i < 8; i++) { const th = i * Math.PI / 4, d = i % 2 ? l * .16 : l; g.lineTo(Math.cos(th) * d, Math.sin(th) * d); } g.closePath(); g.fill(); }
          g.globalAlpha = a; g.rotate(f.a); g.scale(1, .18 + .82 * k); g.fillStyle = k > .8 ? f.c[2] : c > 0 ? f.c[0] : f.c[1]; g.fillRect(-s / 2, -s / 2, s, s); g.restore();
        }
        return true;
      }
    };
  })();

  /* ---------- May: Detroit to New York by plane, then down Fifth Avenue ---------- */
  const trip = (() => {
    const cv = $('#avenue'), flats = $$('.av-still'), seg = (v, a, b) => clamp((v - a) / (b - a)), RATIO = 1296 / 2304;
    // the two flights, in screens of May: when the map rises (or is pulled back from the city), the pins, the plane, and the drop onto the city
    const PLAN = [{ on: [3, 6.68], up: [3.1, 3.95], pin: [3.85, 4.95], go: 3.98, fly: [4.15, 5.55], drop: 5.5, arc: .045, dir: 1, deep: 8, big: 1 }, { on: [10.58, 15.93], out: [10.5, 11.5], pin: [0, 12.3, 14.42], go: 11.25, fly: [11.45, 12.9], drop: 14.75, arc: .12, dir: -1, deep: 7, big: .82,
      // after landing the map comes closer, and a small car drives the last part, from Salt Lake City to Yellowstone
      land: 12.85, near: [12.95, 13.65], zoom: 2.4, look: [.268, .535], drive: [13.6, 14.5], lane: [[.2415, .592], [.2505, .566], [.2495, .541], [.2575, .521], [.271, .509], [.2835, .499]] },
      // the way back: out of the clouds over Yellowstone, the car down the same road, then the view widens and a plane flies to the coast
      { on: [27.95, 33.52], pin: [28.4, 31.9, 28.4], go: 31, fly: [31.15, 32.4], drop: 32.35, arc: .045, lift: .45, dir: -1, deep: 7, big: .82, n: 13,
        back: { out: [27.9, 28.9], wide: [30.35, 31.15], zoom: [2.05, 1.42], zoomL: [2.4, 2.4], look: [.268, .535], mid: [.13, .66], park: 30.4 }, drive: [28.95, 30.2], lane: [[.2835, .499], [.271, .509], [.2575, .521], [.2495, .541], [.2505, .566], [.2415, .592]] }];
    const vis = (e, on) => { const v = on ? '' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; };
    const legs = $$('.trip').map((box, n) => {
      const L = PLAN[n], map = $('.planet', box), plane = $('.jet', box), dim = $('.sh', box), route = $('.route', box), lane = $('.mlane', box), mcar = $('.mcar', box), pins = $$('.pin', box).map(e => ({ e, at: e.dataset.at.split(',').map(Number), tip: e.dataset.tip.split(',').map(Number), i: $('img', e) })), [A, B] = pins.map(q => q.at), N = L.n || (L.dir > 0 ? 17 : 26);
      const way = t => [mix(A[0], B[0], t), mix(A[1], B[1], t) - L.arc * Math.sin(Math.PI * t)], dots = [...Array(N)].map((_, i) => { const e = document.createElement('i'); route.append(e); return { e, t: (i + 1.2) / (N + 1.4) }; });
      // the road over the map: a smooth line through the points
      const path = L.lane && (() => { const q = L.lane, out = [], at = i => q[clamp(i, 0, q.length - 1)]; for (let i = 0; i < q.length - 1; i++) for (let k = 0; k < 12; k++) { const t = k / 12, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } out.push(q[q.length - 1]); return out; })();
      if (path && lane) { const d = 'M' + path.map(q => (q[0] * 1600).toFixed(1) + ' ' + (q[1] * 900).toFixed(1)).join('L'); $$('path', lane).forEach(e => { e.setAttribute('d', d); if (!e.hasAttribute('mask')) { e.setAttribute('pathLength', 1); e.style.strokeDasharray = '1 2'; } }); }
      let W = 0, H = 0, Y = 0; if (!still) [box, plane, dim, lane, mcar].forEach(e => e && vis(e, false));
      return {
        load() { map.loading = 'eager'; map.src = url(map.dataset.src); map.decode().catch(() => {}); [plane, dim].forEach(e => e.decode().catch(() => {})); },
        soft(o) { box.style.opacity = o; },
        size() { W = portrait ? Math.max((vh + over) * 1.34, vw * 1.2) : Math.max(vw * 1.1, vh * 1.6); H = W * RATIO; const low = Math.max(vh, box.offsetHeight) + over - H; Y = Math.max(low, Math.min(vh * .2 - H * .12, vh * .79 - H * B[1])); map.style.width = W + 'px'; if (lane) { lane.style.width = W + 'px'; lane.style.height = H + 'px'; } pins.forEach(q => { q.i.style.transform = `translate(${(q.tip[0] * W).toFixed(1)}px,${(-q.tip[1] * H).toFixed(1)}px)`; if ('side' in q.e.dataset) $('b', q.e).style.top = portrait ? (-q.tip[1] * H - U * 15).toFixed(1) + 'px' : ''; }); },
        draw(v, T) {
          const on = v > L.on[0] && v < L.on[1]; vis(box, on); if (!on) { [plane, dim, lane, mcar].forEach(e => e && vis(e, false)); return false; }
          const up = L.up ? ease(seg(v, ...L.up)) : 1, t = ease(seg(v, ...L.fly)) * .985, z = seg(v, L.drop, L.drop + 1.25), out = L.out ? 1 - ease(seg(v, ...L.out)) : 0, K = L.back, wide = K ? ease(seg(v, ...K.wide)) : 0, far = K ? 1 - ease(seg(v, ...K.out)) : 0, za = L.near ? ease(seg(v, ...L.near)) : 0, Z = K && (portrait ? K.zoom : K.zoomL), s0 = K ? Math.exp(mix(Math.log(Z[0]), Math.log(Z[1]), wide)) : Math.exp(Math.log(L.zoom ? portrait ? 2.05 : L.zoom : 1) * za), s = s0 * Math.exp(Math.log(L.deep) * z * z + Math.log(3.4) * (out + far)), C = out > 0 ? A : B, k = out > 0 ? out : ease(seg(v, L.drop, L.drop + .8));
          // the camera follows the plane, then drops onto the city
          const g = way(t), fx = mix(g[0], B[0], out > 0 ? 0 : k), X0 = clamp(vw * .5 - fx * W, vw - W, 0) + fx * W, bx = clamp(vw * .5 - C[0] * W, vw - W, 0) + C[0] * W, by0 = Y + C[1] * H, near = z > 0 || out > 0;
          let tx = near ? mix(bx, vw * .5, k) - C[0] * W * s : X0 - fx * W, ty = near ? mix(by0, vh * .5, k) - C[1] * H * s : Y;
          if (za > 0) { const Q = pins[2].at, fx = mix(mix(B[0], L.look[0], za), Q[0], k), fy = mix(mix(B[1], L.look[1], za), Q[1], k); tx = mix(clamp(vw * .5 - B[0] * W, vw - W, 0) + B[0] * W, vw * .5, za) - fx * W * s; ty = mix(Y + B[1] * H, vh * mix(.52, .5, k), za) - fy * H * s; }
          if (K) { const Q = pins[2].at, [fx, fy] = [0, 1].map(j => mix(mix(mix(K.look[j], Q[j], far), K.mid[j], wide), B[j], k)); tx = vw * .5 - fx * W * s; ty = vh * (portrait ? .56 : .51) - fy * H * s; }
          tx = clamp(tx, vw - W * s, 0) - (near || K ? 0 : mx * U * .5); ty = Math.max(ty, Math.min(Y, vh + over - H * s)) + (1 - up) * vh * 1.05 - my * U * .3;
          map.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
          const spot = (x, y) => [tx + x * W * s, ty + y * H * s], big = (portrait ? 1.35 : 1) * L.big, fade = 1 - seg(s / s0, 1.5, 2.6);
          pins.forEach((q, i) => { const a = seg(v, L.pin[i], L.pin[i] + (i ? .3 : .25)), pop = a < 1 ? 1 - Math.cos(a * 7.5) * Math.exp(-a * 4.2) * (1 - a) : 1, [x, y] = spot(...q.at); q.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(Math.max(0, a ? pop : 0) * Math.pow(s, .35)).toFixed(3)})`; q.e.style.opacity = (clamp(a * 5) * fade).toFixed(3); });
          for (const d of dots) { const [x, y] = spot(...way(d.t)), a = seg(t, d.t - .01, d.t + .03); d.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${a.toFixed(2)})`; d.e.style.opacity = (fade * (1 - za)).toFixed(3); }
          const air = Math.sin(Math.PI * clamp(t)), [x, y] = spot(...g), lift = H * (.05 + .19 * air) * Math.pow(s, .5) * (L.lift || 1), S = seg(v, L.go, L.fly[0]) * (.5 + .5 * Math.pow(air, .7)) * (1 - ease(seg(v, L.land || L.drop, (L.land || L.drop) + .25))) * big, bob = Math.sin(T * 1.7) * U * .35;
          plane.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${(y - lift + bob).toFixed(1)}px,0) scaleX(${L.dir}) rotate(${(-17 * Math.cos(Math.PI * clamp(t)) - 5 + Math.sin(T * 1.1) * 1.2).toFixed(2)}deg) scale(${S.toFixed(3)})`;
          dim.style.transform = `translate(-50%,-50%) translate3d(${(x + lift * .16).toFixed(1)}px,${(y + U).toFixed(1)}px,0) scale(${(S * .8 * L.dir).toFixed(3)},${(S * .42).toFixed(3)})`; dim.style.opacity = (.5 - .18 * air).toFixed(3);
          vis(plane, S > .01); vis(dim, S > .01);
          if (path) {
            const go = seg(v, ...L.drive), q = go * go * (3 - 2 * go), pop = seg(v, L.drive[0] - .3, L.drive[0] - .05), show = (pop > 0 || K) && fade > 0, gone = K ? 1 - ease(seg(v, K.park, K.park + .3)) : 1; vis(lane, show); vis(mcar, show && pop > 0 && gone > 0);
            if (show) {
              const i = q * (path.length - 1), j = Math.min(path.length - 2, i | 0), a = path[j], b = path[j + 1], [cx, cy] = spot(mix(a[0], b[0], i - j), mix(a[1], b[1], i - j)), turn = K ? Math.atan2((a[0] - b[0]) * W, (b[1] - a[1]) * H) : Math.atan2((b[0] - a[0]) * W, (a[1] - b[1]) * H), k = (1 - Math.cos(pop * 7) * Math.exp(-pop * 4) * (1 - pop)) * (pop < 1 ? Math.min(1, pop * 3) : 1) * Math.pow(s / s0, .5) * gone;
              lane.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`; lane.style.opacity = fade.toFixed(3); $$('path:not([mask])', lane).forEach(e => { e.style.strokeDashoffset = K ? 0 : (1 - Math.max(.001, q)).toFixed(4); });
              mcar.style.transform = `translate(-50%,-82%) translate3d(${cx.toFixed(1)}px,${(cy + Math.abs(Math.sin(T * 9)) * U * -.18).toFixed(1)}px,0) rotate(${(turn * 16).toFixed(1)}deg) scale(${k.toFixed(3)})`; mcar.style.opacity = fade.toFixed(3);
            }
          }
          return true;
        }
      };
    });
    let city = null, asked = false, T = 0, ghost = 0, never = false, dull = false; if (!still) { vis(cv, false); flats.forEach(e => { e.dataset.src = e.getAttribute('src'); e.removeAttribute('src'); }); } // the pictures that stand in for the street are only fetched when they have to
    const noGl = () => { city = null; never = true; };
    // where May's scroll stands, in screens
    const at = p => p * by.may.span - .38;
    return {
      load(v) {
        if (v < 8 && !legs[0].asked) { legs[0].asked = true; legs[0].load(); }
        if (asked) return; asked = true;
        cv.addEventListener('gone', noGl); cv.addEventListener('novalley', () => { dull = true; }); import(FILES.avenue).then(m => m.default(cv, url)).then(c => { if (c) { city = c; kick(); } else noGl(); }).catch(e => { console.warn('avenue', e); noGl(); });
      },
      size() { legs.forEach(l => l.size()); }, clouds: () => !!city,
      draw(p, dt, step, c) {
        const v = at(p); T += dt; let on = false; for (const l of legs) if (l.draw(v, T)) on = true;
        if (v > 23 && v < 34.6 && !legs[2].asked) { legs[2].asked = true; legs[2].load(); } if (v > 27.5) legs[2].soft(city ? 1 : ease(seg(v, 27.95, 28.3)) * (1 - ease(seg(v, 33.1, 33.5)))); // without clouds it has to fade
        if (v > 5.6 && v < 17 && !legs[1].asked) { legs[1].asked = true; legs[1].load(); } if (city && v > 4.4 && v < 22) city.more();
        const cloud = [[5.72, 7.6], [9.9, 11.3], [14.97, 16.85], [19.9, 21.5], [27.2, 28.8], [32.57, 34.45]].map(q => seg(v, ...q)).find(q => q > 0 && q < 1) || 0, street = v > 6.66 && v < 10.6 ? 1 : v > 15.91 && v < 20.7 ? 2 : 0, show = !!street || cloud > 0;
        // no WebGL, or still loading: a picture of the street stands in
        if (!city && v > 3.5 && v < 21.4) { const f = flats[v < 11 ? 0 : 1]; if (f.dataset.src) { f.loading = 'eager'; f.src = f.dataset.src; delete f.dataset.src; } }
        const one = !city && (never || v > 5.8) && v < 11, two = !(city && city.ready()) && (never || dull || v > 15) && v > 11 && v < 21.4, plain = one || two; ghost = plain ? 1 : Math.max(0, ghost - dt * 6); const pic = ghost > 0; if (root.classList.contains('flat') !== pic) root.classList.toggle('flat', pic); if (root.classList.contains('dry') !== (plain && !city)) root.classList.toggle('dry', plain && !city);
        if (pic) { const g = ease(ghost); flats[0].style.opacity = (g * seg(v, 6.1, 6.5) * (1 - seg(v, 10.2, 10.6))).toFixed(3); flats[1].style.opacity = (g * seg(v, 15.4, 15.85) * (1 - seg(v, 20.5, 20.9))).toFixed(3); }
        if (!city) { vis(cv, false); return on || show; }
        vis(cv, show); if (show) city.draw({ vw, vh, over, U, portrait, bg: c.slice(0, 3).flat().map(q => q / 255), dt, base: street === 2 ? 13 : 11, push: dt ? step * 1.25 / dt : 0, street, rise: street === 2 ? 1 - ease(seg(v, 15.85, 17.05)) : Math.max(1 - ease(seg(v, 6.6, 7.8)), ease(seg(v, 9.75, 10.6))), cloud, mx, gate: v > 18.1 ? 172 * (1 - seg(v, 18.1, 19.8)) - 4 : null, gateA: seg(v, 18.1, 18.4) });
        return on || show;
      }
    };
  })();

  /* ---------- Yellowstone: the spring, the geyser and the animals stand side by side; scrolling moves the view along ---------- */
  const ys = (() => {
    const box = $('#ys'), lays = $$('.lay', box).map(e => ({ e, k: +e.dataset.k, w: 0 })), gnds = $$('.gnd', box).map(e => ({ e, n: +e.dataset.n })), sets = $$('.set', box).map(e => ({ e, at: +e.dataset.at, k: +e.dataset.k })), me = $$('.me', box), water = $('.water', box), caps = $$('#may .ysc'), seg = (v, a, b) => clamp((v - a) / (b - a)), hash = n => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
    let asked = false, first = false, D = 0, on = null, T = 0, gw = 0, g0 = 0, up = 0; const make = (src, w) => { const e = new Image(); e.alt = ''; e.dataset.src = `img/${src}.webp`; e.style.width = `calc(${w}*var(--u))`; water.append(e); return e; };
    const puffs = [...Array(16)].map((_, i) => ({ e: make('gy_puff' + (i % 3 + 1), 26), i })), jets = [2, 1, 0].map(i => ({ e: make('gy_jet', 1), i })), drops = [...Array(18)].map((_, i) => ({ e: make('gy_drop', 1.6 + 3 * hash(i)), i }));
    puffs.slice(0, 4).forEach(p => water.append(p.e)); // some steam in front of the water
    return {
      load(v) { // the ground, then the set in front of the visitor, then the others
        if (asked) return; asked = true; [...lays, ...gnds].forEach(l => { l.e.style.backgroundImage = `url(${url(`img/${l.e.dataset.img}.webp`)})`; }); const here = v < 22.9 ? 0 : v < 25.8 ? 1 : 2, turn = [[], [], [], []];
        $$('img[data-src]', box).forEach(e => { const b = e.closest('.set'), a = e.closest('.water') ? 1 : b ? +b.dataset.at : 0; turn[Math.ceil(Math.abs(a - here))].push(e); });
        turn.reduce((p, q) => p.then(() => Promise.all(q.map(e => { e.loading = 'eager'; e.src = url(e.dataset.src); return e.decode().catch(() => {}); })).then(() => { if (q.length) { first = true; kick(); } })), Promise.resolve());
      }, ready: () => first,
      size() {
        D = vw * (portrait ? 1.55 : 1.28); up = portrait ? vh * .075 : 0; const crest = vh * (portrait ? .43 : .455);
        // width of one tile, height over width, and where its top or its foot stands
        [[clamp(vw * 1.3, vh * (portrait ? 1.2 : 1.9), vh * 2.1), 679 / 2800, w => crest - w * .165], [Math.max(vw * 1.02, vh * (portrait ? .92 : 1.5)), 577 / 2800, w => crest - w * .083]].forEach(([w, q, top], i) => {
          const l = lays[i]; l.w = w; l.e.style.cssText += `;width:${(vw + w).toFixed(0)}px;height:${(w * q).toFixed(0)}px;top:${(top(w) + over).toFixed(0)}px;background-size:${w.toFixed(1)}px auto`;
        });
        gw = Math.ceil(Math.max(vw * 1.15, vh * 1.52)); const gh = Math.max(gw * 1100 / 2800, portrait ? vh * .66 + over : 0); g0 = D * (portrait ? 1.42 : 1.5) + vw / 2 - gw / 2; gnds.forEach(g => { g.e.style.cssText += `;width:${gw + 1}px;height:${gh.toFixed(0)}px;top:${(crest - gh * .0168 + over).toFixed(0)}px`; }); // the shore lies between the geyser and the animals
      },
      // v: May's scroll in screens
      draw(v, dt, soft) {
        const show = v > 20.7 && v < 28; if (on !== show) { on = show; box.style.visibility = show ? 'visible' : 'hidden'; } if (!show) return false; T += dt;
        box.style.opacity = soft ? (ease(seg(v, 20.7, 21)) * (1 - ease(seg(v, 27.7, 28)))).toFixed(3) : 1; // without clouds it has to fade
        const X = -.06 + .053 * (v - 20.7) + .86 * ease(seg(v, 22.5, 23.9)) + .8 * ease(seg(v, 25.1, 26.5)) + .16 * seg(v, 26.1, 28.2), e = ease(seg(v, 23.35, 24.45)), boom = ease(seg(v, 23.6, 24.1)) * (1 - ease(seg(v, 24.3, 25))), sx = boom * U * .3 * Math.sin(T * 47), tilt = -up * (1 - ease(seg(v, 22.5, 23.9))), sy = boom * U * .3 * Math.sin(T * 39 + 1) + tilt;
        caps.forEach((c, i) => { const go = i < 2 ? (i ? .8 * ease(seg(v, 25.1, 26.5)) : .86 * ease(seg(v, 22.5, 23.9))) * D : 0; if (c.go !== go) { c.go = go; c.style.translate = `${-go.toFixed(1)}px 0`; } }); // the words leave with the picture they belong to
        lays.forEach((l, i) => { const x = (X * D * l.k + mx * U * (.3 + i * .5)) % l.w; l.e.style.transform = `translate3d(${(-(x < 0 ? x + l.w : x)).toFixed(1)}px,${tilt.toFixed(1)}px,0)`; });
        for (const g of gnds) { const x = g0 + g.n * gw - X * D - mx * U * 1.3, near = x < vw + 40 && x > -gw - 40; if (g.near !== near) { g.near = near; g.e.style.visibility = near ? '' : 'hidden'; } if (near) g.e.style.transform = `translate3d(${(x + sx).toFixed(1)}px,${sy.toFixed(1)}px,0)`; }
        for (const s of sets) { const x = (s.at - X) * s.k * D - mx * U * 1.3 * s.k, near = Math.abs(x) < vw * (s.at === 2 ? 2.2 : 1.45); if (s.near !== near) { s.near = near; s.e.style.visibility = near ? '' : 'hidden'; } if (near) s.e.style.transform = `translate3d(${(x + sx).toFixed(1)}px,${(sy - my * U * .5 * s.k).toFixed(1)}px,0)`; }
        me[0].style.transform = `translate3d(0,${((1 - ease(seg(v, 21, 21.75))) * 112).toFixed(2)}%,0)`; me[1].style.transform = `translate3d(0,${(-Math.sin(Math.PI * seg(v, 23.95, 24.3)) * 7).toFixed(2)}%,0)`; // a start when it goes off
        if (Math.abs(1 - X) > 1.1) return true;
        const jh = portrait ? vh * .66 - U * 38 : vh * 1.02 + U * 14, jw = jh * (portrait ? .66 : .49), foot = U * 2.2; // the water: three jets that push one after another, steam, drops
        for (const { e: o, i } of jets) { const beat = Math.sin(T * (5.1 + i * .9) + i * 2.1) * .035 + Math.sin(T * (8.3 + i) + i) * .02, h = jh * [1, .78, .62][i] * e * (1 + beat * (i ? 2.4 : 1)), w = jw * [1, 1.18, 1.3][i] * (.45 + .55 * e) * (1 - beat); o.style.width = jw.toFixed(1) + 'px'; o.style.opacity = e > .01 ? 1 : 0; o.style.transform = `translate(-50%,-100%) translate3d(0,${foot.toFixed(1)}px,0) scale(${(w / jw * (i === 1 ? -1 : 1)).toFixed(3)},${(h / (jw * 1700 / 834)).toFixed(3)})`; o.style.transformOrigin = '50% 100%'; }
        for (const { e: o, i } of puffs) {
          const calm = i % 5 === 0, life = 2.6 + 1.6 * hash(i + 3), q = T / life + hash(i), n = Math.floor(q), t = q - n, a = hash(i * 7 + n * 3.1), b = hash(i * 5 + n * 1.7 + 9), front = i < 4 && !calm;
          let x = (a - .5) * U * 5, y = -t * U * (9 + 7 * b), k = .14 + .34 * t, al = .85 * (1 - e); // resting: a little steam out of the vent
          if (e > 0) { const side = a < .5 ? -1 : 1, X2 = front ? side * (.18 + .46 * t) * U * 62 * e : ((a - .5) * 86 + 5) * U * (.35 + .65 * t), Y2 = front ? U * (22 - 12 * t * b) : -jh * e * (.27 + .27 * b) - t * U * 9, k2 = (front ? .45 + .55 * t : .7 + .8 * t) * (1 - .9 * ease(seg(t, .72, 1))); x = mix(x, X2, e); y = mix(y, Y2, e); k = mix(k, k2, e); }
          o.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${k.toFixed(3)})`; o.style.opacity = ((calm ? Math.max(al, e) : e) * Math.min(1, t * 6) * (1 - seg(t, .9 - .4 * (1 - e), 1))).toFixed(3);
        }
        for (const { e: o, i } of drops) { const life = 1.5 + .7 * hash(i + 20), q = T / life + hash(i + 40), n = Math.floor(q), t = q - n, a = hash(i * 3 + n * 2.3), up = .75 + .5 * hash(i + n * 5.3), x = (a - .5) * U * 120 * t, y = -(3.1 * t - 2.75 * t * t) * up * jh * .82, vy = -(3.1 - 5.5 * t) * up * jh * .82; o.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(Math.atan2(vy, (a - .5) * U * 120) + Math.PI / 2 + Math.PI * (vy > 0 ? 1 : 0) + (vy > 0 ? 0 : 0)).toFixed(2)}rad)`; o.style.opacity = (seg(e, .5, .8) * Math.min(1, t * 6) * (1 - seg(t, .85, 1))).toFixed(3); }
        return true;
      }
    };
  })();

  /* ---------- the flight home and the summer: each in a file of its own ---------- */
  const part = (file, id) => {
    let it = null, asked = false, tries = 0; const fit = () => { if (it) it.size({ vw, vh, U, over, tall: portrait }); };
    return {
      size: fit, load() { if (asked) return; asked = true; return import(FILES[file] + (tries ? '&r=' + tries : '')).then(m => { it = m.default({ stage: $(`#${id} .stage`), clamp, mix, ease, still, url, bits, heat }); fit(); kick(); }).catch(e => { console.warn(file, e); setTimeout(() => { asked = false; kick(); }, 700 * 2 ** Math.min(4, tries++)); }); },
      draw: (v, dt, sky) => it ? it.draw(v, dt, { sky, mx, my }) : false, warm: () => it && it.warm ? it.warm() : false, ready: () => !!it
    };
  }, home = part('home', 'home'), tibet = part('tibet', 'jun'), late = ['sep', 'nov', 'dec'].map(id => ({ at: scenes.find(s => s.id === id), ...part('autumn', id) }));

  /* ---------- frame loop ---------- */
  const inbox = $('#inbox'), count = $('#count'), proc = $('#proc'), steps = $$('li', proc), road = $('#drive .road'), by = Object.fromEntries(scenes.map(s => [s.id, s]));
  const theme = $('meta[name=theme-color]'), under = $('#under'), skies = [$('.sky'), under], head = $('.bar'); let tint = '', tone = '', ih = innerHeight; // the colours of the sky are set on the two boxes that show them: set on the page itself, every element would be styled anew in every frame of a change of chapters
  const hex = q => '#' + q.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  // the page behind everything: phone browsers show it behind the clock where no picture runs on, when the page is pulled past its top, and behind the address bar once it has ended
  const edge = (top, mid, foot) => { const k = hex(top), h = ih, b = y > pageH - h - 60 ? hex(mid.map((v, i) => mix(v, foot[i], clamp((h / vh - .66) / .34)))) : k; if (k + b !== tint) { tint = k + b; root.style.backgroundColor = b; theme.content = k; } };
  let hue = '', run = false, last = 0, ly = y, now = null, roadD = 0, cloudD = 0;
  // data-warp="screens:time, ..." gives some parts of a chapter more scrolling than others; the timelines themselves keep their times
  const prog = s => warped(s, clamp((y - s.top) / s.len)), warped = (s, q) => { const w = s.warp; if (!w) return q; const k = q * s.screens; let i = 1; while (i < w.length - 1 && k > w[i][0]) i++; const [a, b] = [w[i - 1], w[i]]; return clamp(mix(a[1], b[1], (k - a[0]) / (b[0] - a[0]))); };
  // where the scroll stands in a chapter, in its own screens. Not simply divided by the height of the window: on an iPhone a chapter is measured in 100vh, a fifth more than what can be seen, and a long one would run ahead of its pictures
  const pos = s => { const d = y - s.top; return d < 0 ? d / vh : d > s.len ? s.screens + (d - s.len) / vh : d / s.len * s.screens; };
  // the same on the chapter's own clock
  const clock = s => { const d = y - s.top; return d < 0 ? d / vh : d > s.len ? s.span + (d - s.len) / vh : prog(s) * s.span; };
  // when each sprite can be seen, in screens from the top of its chapter
  const plan = s => {
    const N = Math.ceil(s.screens * 8), P = [...Array(N + 1)].map((_, i) => warped(s, i / N)), v = {};
    for (const it of s.items) {
      const ks = portrait && it.m ? it.m : it.k, when = []; let on = null;
      for (let i = 0; i <= N; i++) { sample(ks, P[i], v); const seen = v.o >= .004 && !(it.base && v.away), at = i / N * s.screens; if (seen && on === null) on = i ? at - s.screens / N : -9; if (!seen && on !== null) { when.push([on, at]); on = null; } }
      if (on !== null) when.push([on, 1e3]); it.when = when.length === 1 && when[0][0] < 0 && when[0][1] > 999 ? null : when;
    }
  };
  // unpack the pictures of a sprite shortly before it comes in, not in the middle of a scroll
  const warm = it => { (it.pics ??= $$('img', it.e)).forEach(e => { if (real(e) && e.offsetParent) e.decode().catch(() => {}); }); };

  /* ---------- loading: the cover, then the first chapters, then the page opens and the rest follows in the order of the chapters ---------- */
  // the pictures travel in a few packs (_render/pack.py), read from the list #packs: [file, bytes, language, [[name, bytes], ...]]
  const gate = still ? null : (() => {
    const packs = JSON.parse($('#packs').textContent).map(([f, n, l, list]) => ({ f, n, l, list, of: f.match(/^[a-z]+/)[0], got: 0, done: false })), bar = $('#load'), num = $('b', bar), names = new Set(packs.flatMap(p => p.list.map(q => q[0])));
    // which packs a chapter needs: its own and those that hold one of its pictures
    const uses = Object.fromEntries(scenes.map(s => { const k = new Set($$('img,[data-img],[data-src]', s.el).flatMap(e => [e.getAttribute('src'), e.dataset.src, e.dataset.img]).filter(Boolean).map(q => q.replace(/^img\/|\.webp$/g, ''))); return [s.id, packs.filter(p => !p.l && (p.of === s.id || p.list.some(q => k.has(q[0]))))]; }));
    const FIRST = ['jan'], SOON = ['end', 'feb'], small = $$('.cb').sort((a, b) => a.style.getPropertyValue('--i') - b.style.getPropertyValue('--i')), born = performance.now(); let fell = 0, wish = null, rush = () => {}; // small: the twelve boxes on the cover, one falls for every twelfth that has arrived; wish: the chapter somebody is waiting for
    let drip = 0, shut = true, ready = false, full = 0, news = performance.now(), any = false, dry = false; // any: some pack has begun to arrive; dry: packs cannot be had here
    const need = p => p.l ? p.l === root.dataset.lang : FIRST.includes(p.of), wait = ms => new Promise(r => setTimeout(r, ms)), rest = n => wait(Math.min(4000, 350 * 2 ** n));
    // without an address the browser asks for nothing: each <img> gets the one in memory once its pack is here
    const own = {}; $$('.scene img[loading=lazy]:not([data-src])').forEach(e => { const k = (e.getAttribute('src') || '').replace(/^img\/|\.webp$/g, ''); if (!names.has(k)) return; (own[k] ??= []).push(e); e.removeAttribute('src'); e.loading = 'eager'; });
    const put = (k, blob) => { if (blob) bag[k] = URL.createObjectURL(blob); if (blob && /^(lookout|campus|tb_kdoor)$/.test(k)) root.style.setProperty('--i-' + k, `url(${bag[k]})`); (own[k] || []).forEach(e => { e.src = url(`img/${k}.webp`); }); };
    const show = () => {
      if (!shut) return; const P = packs.filter(need), all = P.reduce((a, p) => a + p.n, 0), q = P.reduce((a, p) => a + p.got, 0) / all; full = Math.max(full, Math.floor(Math.min(ready ? 1 : .99, q) * 12)); bar.setAttribute('aria-valuenow', Math.round(full / 12 * 100));
      // they fall one by one, also when everything comes at once
      if (fell < full && performance.now() - born > 550 + fell * 120) { small[fell++].classList.add('fell'); num.textContent = fell + ' / 12'; } if (fell < full) { clearTimeout(drip); drip = setTimeout(show, 60); }
    };
    // one pack. What has arrived is kept when the line breaks: only the rest is asked for again. A pack that cannot be had is replaced by its single files
    const pack = async (p, avif, low) => {
      if (avif) {
        const buf = new Uint8Array(p.n); let at = 0;
        for (let bad = 0; bad < 7 && at < p.n && !dry;) {
          const from = at, stop = new AbortController(); let t; const calm = () => { clearTimeout(t); t = setTimeout(() => stop.abort(), 15000); }; calm();
          try {
            const r = await fetch('pack/' + p.f, { signal: stop.signal, priority: low ? 'low' : 'auto', cache: at ? 'no-store' : 'force-cache', headers: at ? { Range: `bytes=${at}-` } : {} }); if (!r.ok) throw r.status; if (at && r.status !== 206) at = 0;
            const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; if (at + value.length > p.n) { at = 0; throw 'size'; } buf.set(value, at); at += value.length; p.got = Math.max(p.got, at); any = true; news = performance.now(); calm(); show(); }
          } catch (e) { if (at < p.n) console.warn(p.f, String(e)); if (!any && (e > 399 || await fetch('img/pin.webp', { cache: 'no-store' }).then(r => r.ok, () => false))) dry = true; } finally { clearTimeout(t); }
          if (at < p.n) { bad = at > from ? 0 : bad + 1; if (!dry) await rest(bad); }
        }
        if (at === p.n) { let o = 0; for (const [k, n] of p.list) { put(k, new Blob([buf.subarray(o, o + n)], { type: 'image/avif' })); o += n; } p.done = true; return; }
      }
      p.got = 0; const L = [...p.list], one = async () => { for (let q; (q = L.shift());) { let b = null; for (let n = 0; n < 7 && !b; n++) { if (n) await rest(n); b = await fetch(`img/${q[0]}.webp`).then(r => r.ok ? r.blob() : null).catch(() => null); } put(q[0], b); p.got += q[1]; news = performance.now(); show(); } };
      await Promise.all([one(), one(), one(), one()]); p.got = p.n; p.done = true;
    };
    const open = () => {
      if (!shut) return; shut = false; ready = true; small.forEach(e => e.classList.add('fell')); root.classList.add('open'); root.classList.remove('wait'); measure(); const s = by[location.hash.slice(1)]; if (s && !uses[s.id].every(p => p.done)) { wish = s.id; rush(); } scrollTo({ top: s ? s.el.offsetTop + 2 : 0, behavior: 'instant' }); kick();
    };
    // the smallest picture there is, to see whether this browser can read AVIF
    const can = () => { const i = new Image(); i.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAGobWV0YQAAAAAAAAAvaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAFBpY3R1cmVIYW5kbGVyAAAAAA5waXRtAAAAAAABAAAALGlsb2MAAAAARAAAAgABAAAAAQAAAdAAAAAbAAIAAAABAAAB6wAAABIAAABCaWluZgAAAAAAAgAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAGmluZmUCAAAAAAIAAGF2MDFBbHBoYQAAAAAaaXJlZgAAAAAAAAAOYXV4bAACAAEAAQAAANdpcHJwAAAAsWlwY28AAAAUaXNwZQAAAAAAAAACAAAAAgAAABBwaXhpAAAAAAMICAgAAAAMYXYxQ4EADAAAAAATY29scm5jbHgAAgACAAGAAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAOcGl4aQAAAAABCAAAAAxhdjFDgQAcAAAAADhhdXhDAAAAAHVybjptcGVnOm1wZWdCOmNpY3A6c3lzdGVtczphdXhpbGlhcnk6YWxwaGEAAAAAHmlwbWEAAAAAAAAAAgABBAECgwQAAgQFBocIAAAANW1kYXQKCBgANsgQEAwgMg8cgAAAWAAAAACv7KrxS4AKBxgANtgQEA0yBxyAAAFgBA8='; return i.decode().then(() => i.naturalWidth > 0, () => false); };
    const run = async () => {
      const avif = await can(), first = packs.filter(need), L = [...FIRST.map(k => first.filter(p => p.of === k)).flat(), ...first.filter(p => p.l), ...SOON.map(k => packs.filter(p => p.of === k)).flat(), ...packs.filter(p => !need(p) && !p.l && !SOON.includes(p.of)), ...packs.filter(p => !need(p) && p.l)];
      const next = async only => { for (;;) { let i = L.findIndex(p => only ? first.includes(p) : wish && uses[wish].includes(p)); if (i < 0 && !only) i = L.length ? 0 : -1; if (i < 0) return; await pack(L.splice(i, 1)[0], avif, !only); kick(); } };
      rush = () => uses[wish].forEach(p => { const i = L.indexOf(p); if (i >= 0) { L.splice(i, 1); pack(p, avif, false).then(kick); } }); // what somebody is waiting for does not queue behind the others
      await Promise.race([Promise.all($$('#start img[src]').map(e => e.decode().catch(() => {}))), wait(5000)]); // nothing else is asked for before the cover stands there
      peep(); await Promise.all([next(true), next(true), next(true)]);
      await Promise.race([Promise.all($$('#jan img').filter(e => e.getAttribute('src')).map(e => e.decode().catch(() => {}))), wait(2500)]); // the first chapters are unpacked before they are scrolled to
      ready = true; show(); while (fell < 12) await wait(60); await wait(420); open();
      home.load(); tibet.load(); late.forEach(s => s.load()); import(FILES.avenue).catch(() => {}); next(false); next(false); // the rest, two at a time; the lettering of the other language comes last
    };
    addEventListener('lang', show); show(); run().catch(e => { console.warn('gate', e); open(); });
    // a line that is dead must not lock the page for ever: it opens after half a minute without a single byte, and what is missing goes on loading
    const dead = setInterval(() => { if (!shut) clearInterval(dead); else if (!document.hidden && performance.now() - news > 30000) open(); }, 2000); document.addEventListener('visibilitychange', () => { news = performance.now(); });
    // the figure that looks out of the big box is another one every time (only those that have arrived; the rare one is not given away)
    const peep = () => { const e = $('#peep'), who = ['jan', 'feb', 'mar', 'may', 'jun', 'aug', 'sep', 'nov'].map(k => 't_' + k); let n = 0; const next = () => { const L = who.filter(k => bag[k]); if (L.length) e.src = bag[L[n++ % L.length]]; }; $('#cv .peep').addEventListener('animationiteration', next); };
    // the curtain in front of a chapter that has not arrived
    const veil = $('#veil'), pc = $('b', veil); let on = false, since = 0;
    const has = id => dry || performance.now() - news > 30000 && !shut || uses[id].every(p => p.done);
    return {
      has, get shut() { return shut; },
      watch(s, c) { // s: the chapter in view that is missing, or nothing
        if (s) { if (wish !== s.id) { wish = s.id; rush(); } const P = uses[s.id], q = P.reduce((a, p) => a + p.got, 0) / P.reduce((a, p) => a + p.n, 0); pc.textContent = Math.floor(Math.min(.99, q) * 100) + '%'; if (!on) { on = true; since = performance.now(); } veil.style.background = `linear-gradient(rgb(${c[0].map(Math.round)}),rgb(${c[1].map(Math.round)}))`; veil.style.color = `rgb(${c[3].map(Math.round)})`; }
        else { wish = null; on = false; } if (veil.classList.contains('shown') !== on) veil.classList.toggle('shown', on); return on;
      }
    };
  })(), sets = { home, jun: tibet, ...Object.fromEntries(late.map(s => [s.at.id, s])) }, has = id => !gate || (gate.has(id) && (!sets[id] || sets[id].ready()));
  const paint = t => {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const goal = scrollY; ih = innerHeight; const gap = goal - y; /* both are read once, before anything is written: later the browser would have to lay out the page for them */ const jump = Math.abs(gap) > vh * 3; if (jump) { ly = goal; fx.clear(); } y = jump || Math.abs(gap) < .4 ? goal : y + gap * (1 - Math.exp(-dt * 11));
    mx += (tmx - mx) * .07; my += (tmy - my) * .07;
    let cur = scenes[0], fxKind = '', fxAmt = 0, fxA = 0;
    for (const s of scenes) {
      const e = (s.top - y) / vh, x = (y - s.top - s.len) / vh, live = e < 1.15 && x < 1.15;
      if (s.live !== live) { s.live = live; s.el.classList.toggle('off', !live); if (live) s.items.forEach(it => { if (!it.far) warm(it); }); }
      if (y >= s.top - vh * .5) cur = s;
      // a stage is still while its chapter runs, and is pushed up by the next one
      const at = e > 0 ? Math.min(e, 3) : x > 0 ? -Math.min(x, 3) : 0; if (s.at !== at && !s.last) { s.at = at; s.fix.style.transform = `translate3d(0,${(at * vh).toFixed(1)}px,0)`; const o = over ? (1 - ease(clamp((x - .86) / .13))).toFixed(3) : ''; if (s.o !== o) { s.o = o; s.fix.style.opacity = o; } } // on phones the foot of a chapter would stay in view behind the clock: gone by the time the next one has arrived
      if (!live) continue;
      const p = prog(s), shift = e > 0 ? e : x > 0 ? -x : 0, at0 = pos(s); s.p = p;
      for (const it of s.items) {
        const far = !!it.when && !it.when.some(w => at0 > w[0] - 1.2 && at0 < w[1] + 1.2); if (it.far !== far) { it.far = far; it.e.style.display = far ? 'none' : ''; if (!far) warm(it); } if (far) continue;
        const v = sample(portrait && it.m ? it.m : it.k, p, it.v), dep = it.d;
        const tx = v.x * U + mx * dep * 34, ty = v.y * U + shift * dep * vh * .7 + my * dep * 18;
        it.e.style.transform = `${it.base}translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) rotate(${v.r.toFixed(2)}deg) scale(${v.s.toFixed(3)})`;
        const hide = v.o < .004 || (it.base && v.away), o = hide ? '0' : v.o.toFixed(3); if (it.o !== o) { it.o = o; it.e.style.opacity = o; it.e.style.visibility = hide ? 'hidden' : ''; }
      }
    }
    // backdrop: blend across the seam between two chapters
    const i = scenes.indexOf(cur), a = scenes.findLastIndex(s => y >= s.top), A = scenes[Math.max(0, a)], B = scenes[a + 1];
    let c = bgAt(A.bg, prog(A)); const into = B ? clamp((y - (B.top - vh)) / vh) : 0;
    if (into > 0) { const d = bgAt(B.bg, 0), k = ease(into); c = c.map((q, j) => q.map((v, n) => mix(v, d[j][n], j === 3 ? snap(k) : k))); }
    { const q = c.map(v => `rgb(${v.map(Math.round)})`), key = q.join(); if (key !== hue) { hue = key; ['--c0', '--c1', '--c2'].forEach((n, j) => skies.forEach(e => e.style.setProperty(n, q[j]))); if (cur.id === 'end' || cur === scenes.at(-2)) head.style.setProperty('--c0', q[0]); if (tone !== q[3]) { tone = q[3]; root.style.setProperty('--ink', tone); root.style.setProperty('--halo', halo(c[3])); } } } edge(c[0], c[1], c[2]); under.style.transform = `translate3d(0,${(goal + vh * .5).toFixed(0)}px,0)`;
    // particles
    // each kind fades in as its chapter arrives and is gone half a screen after its part ends, however fast the scroll
    for (const s of scenes) if (s.live) s.fx.forEach((k, j) => {
      const lo = s.fr[j * 2] ?? 0, hi = s.fr[j * 2 + 1] ?? 1, d = (y - s.top - lo * s.len) / vh, a = ease(clamp(lo ? d / .12 : d * 2 + 1)) * (1 - ease(clamp((y - s.top - hi * s.len) / vh * 2)));
      if (a > fxA) { fxKind = k; fxA = a; fxAmt = .55 + .45 * ease(clamp((s.p - lo) / Math.max(.01, hi - lo) * 2)); }
    });
    fx.draw(fxKind, fxAmt, fxA, y - ly, dt); const ly0 = ly; ly = y;
    // a chapter whose pictures have not arrived yet stays behind the curtain; the one that comes into view counts as soon as a third of it can be seen
    if (gate) { const s = B && y > B.top - vh * .66 ? B : A, late = !has(s.id) ? s : !has(A.id) && y < A.top + A.len + vh * .4 ? A : null; if (gate.watch(late, c)) setTimeout(kick, 120); }
    $('#cv').classList.toggle('off', y > scenes[0].len * .1);
    // set pieces
    let alive = false; const step = clamp((y - ly0) / vh, -1, 1) * 45;
    if (by.feb.live) safe(() => { cloudD += dt * 13 + step * .5; stream('feb', cloudD); horse(t / 1000); alive = true; });
    if (y > by.mar.top - 2.5 * vh && y < by.apr.top + vh && has('mar')) march.load();
    if (by.mar.live && has('mar')) safe(() => { const p = prog(by.mar); const pace = march.pace(p); if (p < .41) { roadD += (dt * 24 + step) * pace; stream('mar', roadD); road.style.setProperty('--roll', (-(roadD % 16) * U).toFixed(1) + 'px'); alive = true; } if (march.draw(p, roadD, dt)) alive = true; });
    if (y > by.mar.top && y < by.may.top + vh && has('apr')) notes.load();
    if (by.apr.live && has('apr')) safe(() => { notes.draw(prog(by.apr), dt + Math.min(.06, Math.abs(step) * .03)); alive = true; });
    const mv = clock(by.may) - .38, may = has('may'); if (may && mv > -4 && mv < 34.7 && (mv < 19 || (mv < 29 && ys.ready()))) trip.load(mv); if (may && mv > 13 && mv < 29.5) ys.load(mv); // sets with many pictures: only when the view comes near
    if (by.may.live && may) safe(() => { const p = prog(by.may), q = by.may.party; if (trip.draw(p, dt, step, c)) alive = true; if (ys.draw(p * by.may.span - .38, dt, !trip.clouds())) alive = true; if (party.draw(ease(clamp((p - q[0]) / .035)) * (1 - ease(clamp((p - q[1]) / .025))), dt, step / 45 * vh)) alive = true; });
    for (const s of late) { if (!has(s.at.id)) continue; const v = clock(s.at); if (v > -4 && v < s.at.span + 3) { s.load(); if (s.warm()) alive = true; } if (s.at.live && safe(() => s.draw(v, dt, c))) alive = true; }
    const hv = clock(by.home); if (hv > -9 && hv < by.home.span + 5) home.load(); if (by.home.live && has('home') && safe(() => home.draw(hv, dt, c))) alive = true;
    const jv = clock(by.jun); if (jv > -9 && jv < by.jun.span + 5) tibet.load(); if (jv > -4.2 && jv < by.jun.span && has('jun')) tibet.warm(); if (by.jun.live && has('jun') && safe(() => tibet.draw(jv, dt, c))) alive = true;
    const inProc = y > by.sep.top + by.sep.len * .6 && y < by.dec.top + by.dec.len * .985; proc.classList.toggle('on', inProc);
    { const at = (s, k) => s.top + s.len * k, Q = [[at(by.sep, .6), 0], [at(by.sep, .7), .12], [at(by.sep, .88), .31], [by.nov.top, .425], [at(by.nov, .3), .54], [at(by.nov, .72), .73], [by.dec.top, .845], [at(by.dec, .68), 1]]; let g = 0; for (let k = 1; k < Q.length; k++) g += clamp((y - Q[k - 1][0]) / (Q[k][0] - Q[k - 1][0])) * (Q[k][1] - Q[k - 1][1]); proc.style.setProperty('--go', g.toFixed(4)); const n = [.12, .31, .54, .73, 1].filter(p => g > p - .012).length; if (proc._n !== n) { proc._n = n; steps.forEach((e, k) => e.classList.toggle('on', k < n)); } }
    const got = y > by.dec.top + by.dec.len * .675; if (inbox.classList.contains('hit') !== got) { inbox.classList.toggle('hit', got); count.textContent = got ? 1 : 0; }
    if (now !== cur) { now = cur; root.classList.toggle('fin', cur.id === 'end'); scenes.forEach((s, j) => { if (s.id !== s.month) return; const on = s.id === cur.month; s.dot.classList.toggle('seen', j <= i); s.dot.classList.toggle('now', on); if (on) s.dot.setAttribute('aria-current', 'true'); else s.dot.removeAttribute('aria-current'); }); }
    run = Math.abs(goal - y) > .3 || Math.abs(tmx - mx) + Math.abs(tmy - my) > .004 || !!fxKind || alive;
    if (run && !document.hidden) requestAnimationFrame(frame); else run = false;
  };
  const frame = t => { try { paint(t); } catch (e) { run = false; safe(() => { throw e; }); } }; // the next scroll starts it again
  const kick = () => { if (!run && !still) { run = true; last = performance.now(); requestAnimationFrame(frame); } };

  // chapter links land a little way in, once the scene has settled
  addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const s = by[a.getAttribute('href').slice(1)]; if (!s) return;
    e.preventDefault(); history.replaceState(null, '', '#' + s.id); const to = s.id === 'start' ? 0 : s.el.offsetTop + 2, far = Math.abs(to - scrollY) > innerHeight * 4;
    scrollTo({ top: to, behavior: still || far ? 'instant' : 'smooth' });
  });

  /* ---------- the note at the end: goes to the owner of the page and is shown to nobody else ---------- */
  (() => {
    const box = $('#wall'), form = $('#note'), msg = $('#nmsg'), name = $('#nname'), oops = $('.oops', form), send = $('button', form), demo = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), key = form.dataset.form; if (!key && !demo) return; box.hidden = false;
    const zh = () => root.dataset.lang === 'zh', words = () => [msg, name].forEach(e => { e.placeholder = e.dataset[root.dataset.lang]; }), signed = () => form.who.value === '1'; words(); addEventListener('lang', words);
    const wishes = [...$('#wish').querySelectorAll('p')].map(e => [Math.random(), e]).sort((a, b) => a[0] - b[0]).map(a => a[1]); let turn = 0; // shuffled once: nobody gets the same one twice in a row
    form.addEventListener('change', () => { name.hidden = !signed(); if (signed() && !name.value) name.focus(); }); form.addEventListener('input', () => { oops.textContent = ''; });
    const say = (z, e, at) => { oops.textContent = zh() ? z : e; if (at) at.focus(); };
    form.addEventListener('submit', async ev => {
      ev.preventDefault(); const text = msg.value.trim(), who = signed() ? name.value.trim() : ''; if (!text) return say('先写点什么吧。', 'Write something first.', msg); if (signed() && !who) return say('名字还空着。', 'Your name is still missing.', name); if (send.disabled) return; send.disabled = true; oops.textContent = '';
      try {
        if (key) { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000), r = await fetch('https://formspree.io/f/' + key, { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: `2026 留言：${who || '匿名'}`, name: who || '匿名', message: text, _gotcha: form._gotcha.checked ? '1' : '' }) }); clearTimeout(t); if (!r.ok) throw r.status + ' ' + (await r.text().catch(() => '')).slice(0, 200); }
        else { await new Promise(r => setTimeout(r, 500)); if (/fail/.test(text)) throw 'demo'; }
        wishes.forEach((e, i) => { e.hidden = i !== turn % wishes.length; }); turn++; box.classList.add('sent'); msg.value = '';
      } catch (e) { console.warn('note', e); say('没发出去，再试一次吧，你写的还在。', 'That did not go through. Your note is still here, please try again.'); }
      send.disabled = false;
    });
    $('#more').addEventListener('click', () => { box.classList.remove('sent'); setTimeout(() => msg.focus(), 80); });
  })();

  if (still) { // no motion: show every scene at rest
    notes.load();
    const c = bgAt(scenes[0].bg, 0); ['--c0', '--c1', '--c2', '--ink'].forEach((n, j) => root.style.setProperty(n, `rgb(${c[j]})`));
    scenes.forEach(s => { const k = s.bg.length > 1 && s.id !== 'dec' ? s.bg[1].c : s.bg[0].c; s.el.style.background = `linear-gradient(rgb(${k[0]}),rgb(${k[1]}))`; s.el.style.color = `rgb(${k[3]})`; s.el.style.setProperty('--halo', halo(k[3])); s.dot.classList.add('seen'); }); inbox.classList.add('hit'); count.textContent = 1; return;
  }
  addEventListener('scroll', () => { check(); kick(); }, { passive: true });
  addEventListener('resize', later); addEventListener('load', measure); if (window.ResizeObserver) new ResizeObserver(() => later({ type: 'resize' })).observe(pane);
  // back in front: phones may have thrown away what was drawn on the canvases, and the downloads go on
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (!still) { measure(); dispatchEvent(new Event('fresh')); } kick(); });
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { tmx = e.clientX / vw * 2 - 1; tmy = e.clientY / vh * 2 - 1; kick(); }, { passive: true });
  measure();
})();
