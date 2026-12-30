"""Run before every publish, from the folder 2026:  python _render/stamp.py
1. previews.json: a tiny blurred copy of every picture, shown until the real one has arrived.
2. Every script, style sheet and previews.json gets ?v=<its content> where it is asked for. Browsers keep files for ten minutes;
   without this a new page could run with an old script from the cache, which once stopped the whole page."""
import base64, hashlib, io, json, os, re, sys
from PIL import Image

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
read = lambda p: open(p, encoding='utf-8').read()
tag = lambda p: hashlib.sha1(open(p, 'rb').read()).hexdigest()[:8]

names = sorted(set(re.findall(r'img/(\w+)\.webp', read('index.html'))) - {'y2026', 'sbox', 'secret'}); out = {}
for n in names:
    if '_still' in n: continue
    im = Image.open(f'img/{n}.webp'); W, H = im.size; im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB'); k = max(W, H)
    # the size whose proportions come closest, so nothing jumps when the real picture takes over
    w, h = min(((max(1, round(W * s / k)), max(1, round(H * s / k))) for s in range(22, 33)), key=lambda q: abs(q[0] / q[1] / (W / H) - 1) + q[0] * q[1] * 2e-6)
    b = io.BytesIO(); im.resize((w, h), Image.BOX).save(b, 'WEBP', quality=22, method=6, alpha_quality=60); out[n] = base64.b64encode(b.getvalue()).decode()
s = json.dumps(out, separators=(',', ':'))
if not os.path.exists('previews.json') or read('previews.json') != s: open('previews.json', 'w', encoding='utf-8').write(s)
print(len(out), 'previews', len(s) // 1024, 'KB')

def stamp(page, files):
    t = read(page)
    for f in files:
        t, n = re.subn(r'(["\'`/])' + re.escape(f) + r'(\?v=\w+)?(?=["\'`])', lambda m: f'{m[1]}{f}?v={tag(f)}', t)
        if not n: sys.exit(f'{page} does not ask for {f}')
    if t != read(page): open(page, 'w', encoding='utf-8').write(t)
stamp('app.js', ['avenue.js', 'tibet.js', 'previews.json']); stamp('index.html', ['style.css', 'app.js'])
print({f: tag(f) for f in ('app.js', 'tibet.js', 'avenue.js', 'style.css')})
