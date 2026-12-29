# Toy renderer

Draws the 3D lettering and most of the scenery in `../img/`. These were made in ChatCut instead, in the project "2026 总结 · 盲盒公仔": the figures (`fig_*`, `bathroom`, `heli`, `secret`), February (`horse`, `cloud_*`, `lantern_*`, `crackers`), March (`car_side`, `rim_*`, `redrange`, `cactus_hills`, `rk_*`, `pl_*`, `vista`, `lookout`, `walk_*`) and Yellowstone (`prism`, `geyser`, `bison`, `bear`). `walk_1`–`walk_4` hold 80 frames of one walk-and-look-back clip, 20 per sheet; `app.js` says which frames do what. Jekyll ignores this folder, so it is not published on the site.

1. `FONT=/path/to/NotoSansSC-SemiBold.woff2 node server.mjs`
2. Open `http://127.0.0.1:4826/index.html?s=w_jan_zh,w_jan_en&spp=150` in Chrome. `s` is a list of scene names from `scenes.js`, or `all`.
3. PNGs land in `out/`. Convert: `cwebp -q 84 -alpha_q 90 out/NAME.png -o ../img/NAME.webp`

To change a keyword, edit the list near the top of `scenes.js` and render that month's `w_*` scenes again.
