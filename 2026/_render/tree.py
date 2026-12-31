"""Colours the pale balls of the rendered Christmas tree (hue and saturation only, light and reflections stay), for the page without motion. autumn.js does the same in the page.
Render au_tree first; node tree.mjs > out/tree.json; python tree.py"""
import json, subprocess, numpy as np
from PIL import Image
a = np.asarray(Image.open('out/au_tree.png').convert('RGBA')).astype(float) / 255; H, W = a.shape[:2]; c = a[..., :3].copy(); y, x = np.mgrid[0:H, 0:W]
HUE = np.array([[244, 58, 74], [255, 190, 52], [255, 128, 172], [78, 158, 255], [255, 122, 74], [160, 112, 255]]) / 255; lum = lambda q: q @ np.array([.3, .59, .11])
def tint(s, l):  # the blend mode "color": the light of what is there, the colour of s
    q = s + (l - lum(s))[..., None]; n, m = q.min(-1), q.max(-1); q = np.where((n < 0)[..., None], l[..., None] + (q - l[..., None]) * (l / np.maximum(l - n, 1e-6))[..., None], q); return np.where((m > 1)[..., None], l[..., None] + (q - l[..., None]) * ((1 - l) / np.maximum(m - l, 1e-6))[..., None], q)
for i, (bx, by, r) in enumerate(json.load(open('out/tree.json'))['balls']):
    d = np.hypot(x - bx / 1000 * W, y - by / 1000 * H); k = np.clip(r / 1000 * W * 1.02 - d + .5, 0, 1)[..., None]; c = c * (1 - k) + tint(np.broadcast_to(HUE[i * 5 % 6 if i % 3 else i % 6], c.shape), lum(c)) * k
Image.fromarray((np.dstack([c, a[..., 3]]) * 255).round().clip(0, 255).astype('uint8')).save('out/au_tree_c.png'); subprocess.run(['cwebp', '-quiet', '-q', '86', '-alpha_q', '92', 'out/au_tree_c.png', '-o', '../img/au_tree.webp'])
