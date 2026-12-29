# Toy renderer

Draws the 3D lettering and most of the scenery in `../img/`. These were made in ChatCut instead, in the project "2026 总结 · 盲盒公仔": the figures (`fig_*`, `bathroom`, `heli`, `secret`), February (`horse`, `cloud_*`, `lantern_*`, `crackers`), March (`car_side`, `rim_*`, `redrange`, `cactus_hills`, `rk_*`, `pl_*`, `lookout`, `canyon_full` (one picture with its sky cut away), the clouds `sky_*`, `arms_*`) and Yellowstone (`prism`, `geyser`, `bison`, `bear`). `arms_1` and `arms_2` hold 30 frames of one clip in which the figure raises both arms, 15 per sheet. The rejection phrases in April (`no_1` to `no_12`) are rendered here, then get a dark rim and a soft shadow and are scaled to 75% before `cwebp`; their sizes are listed in `notes` in `../app.js`. A lettering scene can take `shape` (an outline) instead of letters: `block_m` does. `font` picks another typeface: the Michigan Union sign uses Iowan Old Style, which comes with macOS. April's word comes in three pictures (whole, `_a` above the break, `_b` below it), all cropped to the outline of the whole word so that they line up. Jekyll ignores this folder, so it is not published on the site.

1. `FONT=/path/to/NotoSansSC-SemiBold.woff2 node server.mjs`
2. Open `http://127.0.0.1:4826/index.html?s=w_jan_zh,w_jan_en&spp=150` in Chrome. `s` is a list of scene names from `scenes.js`, or `all`.
3. PNGs land in `out/`. Convert: `cwebp -q 84 -alpha_q 90 out/NAME.png -o ../img/NAME.webp`

To change a keyword, edit the list near the top of `scenes.js` and render that month's `w_*` scenes again.
