# Toy renderer

Draws the 3D lettering and most of the scenery in `../img/`. These were made in ChatCut instead, in the project "2026 总结 · 盲盒公仔": the figures (`fig_*`, `bathroom`, `heli`, `secret`), February (`horse`, `cloud_*`, `lantern_*`, `crackers`), March (`car_side`, `rim_*`, `redrange`, `cactus_hills`, `rk_*`, `pl_*`, `lookout`, `canyon_full` (one picture with its sky cut away), the clouds `sky_*`, `arms_*`) and Yellowstone (`ys_selfie`, `ys_shock`, `ys_prism`, `gy_*`, `an_*`; `car_map` is the car of the avenue, smaller; `car_front` is rendered here). `arms_1` and `arms_2` hold 30 frames of one clip in which the figure raises both arms, 15 per sheet. The rejection phrases in April (`no_1` to `no_12`) are rendered here, then get a dark rim and a soft shadow and are scaled to 75% before `cwebp`; their sizes are listed in `notes` in `../app.js`. A lettering scene can take `shape` (an outline) instead of letters: `block_m` does. `font` picks another typeface: the Michigan Union sign uses Iowan Old Style, which comes with macOS. April's word comes in three pictures (whole, `_a` above the break, `_b` below it), all cropped to the outline of the whole word so that they line up. The land around Yellowstone comes from here: `ys_far` and `ys_mid` repeat sideways without a seam (`ort:1` draws without perspective), `ys_slope` and `ys_pine` stand alone, and `ys_rail` is the wooden railing in front of the half-length figure. The ground is a row of tiles that also join without a seam: `ys_crust` (mineral crust from edge to edge, under the spring and the geyser), `ys_shore` (crust on the left, grass on the right) and `ys_ground` (grass, under the animals). The fine terraces on the crust were blended in afterwards from the edges of a picture of the spring. `ys_shore2` (grass on the left, crust on the right) and `ys_isle` (crust in the middle) are not on the page now. `ys_slope` fades out to the left, right and bottom inside the picture; its animals are placed in percent of that picture in `../index.html`, so look again whether one stands in the creek when the hill changes. `ys_1` to `ys_3` and `valley` are screenshots of the page for visitors without motion or WebGL; take them again when those scenes change. Jekyll ignores this folder, so it is not published on the site.

1. `FONT=/path/to/NotoSansSC-SemiBold.woff2 node server.mjs`
2. Open `http://127.0.0.1:4826/index.html?s=w_jan_zh,w_jan_en&spp=150` in Chrome. `s` is a list of scene names from `scenes.js`, or `all`.
3. PNGs land in `out/`. Convert: `cwebp -q 84 -alpha_q 90 out/NAME.png -o ../img/NAME.webp`

To change a keyword, edit the list near the top of `scenes.js` and render that month's `w_*` scenes again.

## The strips behind the clock and the address bar

Safari on the iPhone shows a strip above and below the page, about 60 pixels each. Whatever fixed content runs on past the window is drawn there, as long as it has a layer of its own (`will-change`). So on phones held upright the canvases, the Yellowstone scene, the maps and the lawn of the graduation are 64 pixels taller at both ends: `over` in `app.js`, `--over` in the styles. A new scene that fills the screen has to do the same, or the sky shows in the strips.

## The map of the way back

`car_front` is the car of the avenue seen from the front, for the drive from Yellowstone to Salt Lake City. The small Golden Gate on the coast of `map_us` is `bridge.webp`, scaled down and pasted in with a soft shadow. Both car trips use the same road, listed as points in `PLAN` in `app.js`; the length of May and the places in `PLAN` are in screens.

## The cover comes first, the rest while somebody reads
The cover has its own files (`COVER` in `pack.py`: `y2026`, `cv_open`, `cv_front`, `cv_lid`, `cv_boxes`), asked for before anything else. The four
digits blow up as soon as the balloon is here, then the twelve small boxes fall, one for every twelfth of the first packs (January and the
lettering of the chosen language). After that the page opens (`gate` in `app.js`) and the other packs follow, two at a time: the last page (its figures look out of the
big box), then the chapters in their order; the other language comes last. Whoever is faster than the line sees "packing the next box" (`#veil`), and that chapter jumps the queue.
The three pictures of the big box share one frame, so they lie on each other. `cv_boxes` is a sheet of 6 by 2.
`light.py` makes AVIF copies (kept in `_render/avif`, not in the repository), `pack.py` puts them one after the other into a few files in
`pack/` and writes the list `#packs` into `index.html`. In the page they live in memory: `url('img/name.webp')` gives the address there.
A picture that a script or a style asks for, not an `<img>`, has to be named in `MORE` in `pack.py`.
A pack is resumed where the line broke. The single `.webp` files stay for browsers without AVIF, for the page without script or motion, and
when packs do not arrive. After half a minute without a single byte the page opens anyway.
`python _render/stamp.py` does all of this; run it before every publish.

## The flight home, and on to Sichuan
The last part of May, `#home` in `index.html`, moved by `home.js`; `data-part="may"` gives it the box of May in the rail.
From San Francisco to Beijing, one more hop to Chengdu, then the car sets off for western Sichuan and the clouds open on June.
`bj_map` is the globe over the Pacific. Clouds over Beijing lead to the map of China, `bj_china`. The clouds are one group with a veil behind them, so no gap shows the change.
`bj_china` is painted as one picture in the style of `bj_map` and `map_us`. `node _render/china/base.mjs` draws the exact base for it from real coordinates (`geo.json`: coast, islands, rivers, lakes, ranges, deserts; no borders) and prints where the cities are; `prompt.txt` is the order for repainting it; `finish.py` cleans the edge of the globe and paints in the road. The road in `finish.py` and in `home.js` must stay the same. `bj_tiantan` a small Temple of Heaven that only marks Beijing, `bj_panda` marks Chengdu.
`bj_still` is a screenshot of the map for the page without motion.

## Kashgar
`tb_kgate` is the gate with its opening cut out, `tb_karch` the middle of it once more, sharper, for the moment the camera is close; `tb_kdoor` is one wing of the door. Behind the opening there is only a warm light, so the figure stands out.

`python _render/skel.py` draws the centre lines of the big words (`skel/*.png`); `main.js` puts a round tube around them (scenes with `mask`), so the lettering has round ends and no serifs. `cutoff()` in there says how short a branch may be before it is dropped as a burr: too high a value eats real strokes (the bars of 期 that stick out, the hook of 新). Look at every sign, stroke by stroke, after a change.

## The Christmas tree
Rendered here (`scenes.js`). `au_tree` has pale balls. `node tree.mjs` prints where the balls and lamps hang (`BALL` and `LAMP` in `autumn.js`; the page lights them), `tree.py` colours the balls in the picture itself.
On a phone held upright the road into Tibet shows `tb_tank_front` coming towards us; its two rims `tb_rim_a`, `tb_rim_b` are cut out of it and turn.

## Smooth scrolling
What once made the page stutter, so that it does not come back:
- Nothing that changes in every frame may be set on the page itself (`:root`): the colours of the sky are set on the sky only. Otherwise every element is styled anew in every frame.
- `scrollY`, `innerHeight` and sizes are read once at the start of a frame, before anything is written.
- Big pictures are unpacked before they are seen: `bits` (away from the main thread) and `heat` (to the graphics card) in `app.js` for sheets drawn on a canvas, a hardly visible opacity (`HAZE` in `home.js`) for maps.

## Half-length figures

`ys_selfie.webp` is the half-length figure with the trousers and shoes of the full-length one joined below the hem. Its box (`.half`) keeps the size of the upper 1092 x 1500 pixels and is placed by the hem; the legs hang out below it. On phones the hem stands well above the lower edge of the screen, so a figure that ends there must never be cut flat: either it has legs or it runs on past the screen and the strip behind the address bar.

## The five peaks at sunset

`tb_everest` is the range as seen from the Gawu La pass, from left to right Makalu, Lhotse, Everest, Cho Oyu, Shishapangma, in evening blue. `tb_gold1` to `tb_gold3` are the same picture in gold, faded out at the bottom, each one ending higher up. All of them start at the upper edge of `tb_everest` and are as wide. The light is a sunset: everything turns gold, then the shadow climbs (`tb_gold1` goes, then `tb_gold2`), and the summits glow last. The names hang on the summits: `data-p` on `.pk` in `index.html` is the place of a summit in the picture. On upright phones the whole range fits first, then the view goes closer to Everest.

## The two pictures of August

`fig_laptop` and `fig_laptop_mess` lie on each other to the pixel: same width, same lower edge, desk and laptop in the same place. A new one has to be lined up the same way, or the desk jumps when one fades into the other.

## From the car to the mountain road

In `tibet.js` (`t-road`) the camera leaves the car through the windscreen: everything in the cab grows away from the point the road runs to. The mountain
with the hairpins then comes up small behind the meadows (a mirrored copy on each side, `.land2`, makes it a range) and grows until we stand at its foot.
The car, its shadow and the dust use the same scale.

## The note at the end

`#wall` is a form. What is written there goes through formspree.io to the owner of the page and is shown to nobody else. `data-form` on `#note` is the id
of the form (the last part of `https://formspree.io/f/...`, not a secret). As long as it is empty the part stays hidden; on localhost it is shown and only
pretends to send (a note with the word "fail" shows the error).

Class names that a script adds (`fell`, `blown`, `shown`, `sent`) are not seen by `clash.py`: search `style.css` for a new one before using it.
