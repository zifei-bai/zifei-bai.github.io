// node tree.mjs: where the balls and lamps of the Christmas tree are in its picture (x, y, radius in thousandths of width, height, width), for autumn.js
import { TREE, S } from './scenes.js'; const s = S.au_tree, a = TREE.el * Math.PI / 180, W = TREE.H * s.w / s.h, P = ([x, y, z, r]) => [.5 + x / W, .5 - ((y - TREE.ty) * Math.cos(a) - z * Math.sin(a)) / TREE.H, r / W].map(q => Math.round(q * 1000));
console.log(JSON.stringify({ balls: TREE.balls.map(P), lamps: TREE.lamps.map(P).map(q => q.slice(0, 2)) }));
