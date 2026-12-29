# Toy renderer

Draws the 3D lettering and most of the scenery in `../img/`. The figures (`fig_*`, `bathroom`, `heli`, `secret`), the car (`camaro`) and the Yellowstone pieces (`prism`, `geyser`, `bison`, `bear`) were made in ChatCut instead, in the project "2026 总结 · 盲盒公仔". Jekyll ignores this folder, so it is not published on the site.

1. `FONT=/path/to/NotoSansSC-SemiBold.woff2 node server.mjs`
2. Open `http://127.0.0.1:4826/index.html?s=w_jan_zh,w_jan_en&spp=150` in Chrome. `s` is a list of scene names from `scenes.js`, or `all`.
3. PNGs land in `out/`. Convert: `cwebp -q 84 -alpha_q 90 out/NAME.png -o ../img/NAME.webp`

To change a keyword, edit the list near the top of `scenes.js` and render that month's `w_*` scenes again.
