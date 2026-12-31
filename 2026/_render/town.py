"""The parade: puts the haze into the street and packs balloons and helpers into one sheet.
Render au_town, au_town_z, pf_pup, pf_turkey, pf_star, pf_peg1, pf_peg2 first. python town.py"""
from PIL import Image
import numpy as np, subprocess
O = 'out/'; a = np.asarray(Image.open(O + 'au_town.png').convert('RGBA')).astype(float) / 255; z = np.asarray(Image.open(O + 'au_town_z.png').convert('RGBA').resize((a.shape[1], a.shape[0]))).astype(float)[..., 0] / 255
lin = np.where(z <= .04045, z / 12.92, ((z + .055) / 1.055) ** 2.4); d = np.clip(lin, 0, 1) * 60  # the distance in units of 4 metres
k = (.72 * (1 - np.exp(-np.clip(d - 3, 0, None) / 15)))[..., None]; haze = np.array([206, 228, 250]) / 255
rgb = a[..., :3] * (1 - k) + haze * k; al = a[..., 3:] * (1 - np.clip((d[..., None] - 30) / 28, 0, 1))
im = Image.fromarray((np.dstack([rgb, al]) * 255).round().astype('uint8')); im.save(O + 'au_street.png'); subprocess.run(['cwebp', '-quiet', '-q', '84', '-alpha_q', '90', O + 'au_street.png', '-o', '../img/au_street.webp'])
S = [('pf_pup', 700), ('pf_turkey', 700), ('pf_star', 560), ('pf_peg1', 150), ('pf_peg2', 150)]; P = []
for n, w in S:
    q = Image.open(O + n + '.png').convert('RGBA'); q = q.crop(q.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()); P.append((n, q.resize((w, round(q.height * w / q.width)), Image.LANCZOS)))
W, H = 1420, max(P[0][1].height, P[1][1].height) + 10 + P[2][1].height; sh = Image.new('RGBA', (W, H)); at = [(0, 0), (710, 0), (0, H - P[2][1].height), (580, H - P[2][1].height), (740, H - P[2][1].height)]
for (n, q), xy in zip(P, at): sh.paste(q, xy); print(n, [*xy, *q.size])
sh.save(O + 'au_float.png'); subprocess.run(['cwebp', '-quiet', '-q', '86', '-alpha_q', '92', O + 'au_float.png', '-o', '../img/au_float.webp']); print(sh.size)
