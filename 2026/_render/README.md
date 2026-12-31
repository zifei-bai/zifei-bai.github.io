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

## Everything is loaded before the page opens
The cover (`y2026`, `sbox`) stands there at once with a progress bar and does not scroll. `app.js` (`gate`) then fetches all pictures for the
chosen language, about 5 MB, and opens the page when the last one is here; the lettering of the other language follows.
`light.py` makes AVIF copies (kept in `_render/avif`, not in the repository), `pack.py` puts them one after the other into a few files in
`pack/` and writes the list `#packs` into `index.html`. In the page they live in memory: `url('img/name.webp')` gives the address there.
A picture that a script or a style asks for, not an `<img>`, has to be named in `MORE` in `pack.py`.
A pack is resumed where the line broke. The single `.webp` files stay for browsers without AVIF, for the page without script or motion, and
when packs do not arrive. After half a minute without a single byte the page opens anyway.
`python _render/stamp.py` does all of this; run it before every publish.

## The flight home to Beijing
The last part of May, `#home` in `index.html`, moved by `home.js`; `data-part="may"` gives it the box of May in the rail.
`bj_map` is the globe over the Pacific, `bj_tiantan` a small Temple of Heaven that only marks the city. Behind the clouds lies the living room:
`bj_room` (2192 x 1408, the last 64 added by hand to finish the leaves of the plant; `bj_side_l` and `bj_side_r` go on with plain wall and floor on very wide screens; `LAMP` and `PANE` in `home.js` say where its lamp and its window are, `LINE` where the wall meets the floor), `bj_sofa`
in front of it. The evening before the lamp is lit is a dark layer with a hole at the window; wall and floor go on in plain colour on phones.
`bj_still` is a screenshot of the room for the page without motion.

`python _render/skel.py` draws the centre lines of the big words (`skel/*.png`); `main.js` puts a round tube around them (scenes with `mask`), so the lettering has round ends and no serifs.

## The parade and the Christmas tree
Both are rendered here (`scenes.js`). `au_town` is the street and `au_town_z` its distances; `town.py` lays the haze over it (`au_street`) and packs `pf_pup`, `pf_turkey`, `pf_star` and the two helpers `pf_peg1`, `pf_peg2` into the sheet `au_float`, whose places are listed as `AT` and `PEG` in `autumn.js`.
`au_tree` has pale balls. `node tree.mjs` prints where the balls and lamps hang (`BALL` and `LAMP` in `autumn.js`; the page lights them), `tree.py` colours the balls in the picture itself.
On a phone held upright the road into Tibet shows `tb_tank_front` coming towards us; its two rims `tb_rim_a`, `tb_rim_b` are cut out of it and turn.
