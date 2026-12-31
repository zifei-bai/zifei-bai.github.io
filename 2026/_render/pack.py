"""Run before every publish (stamp.py calls it):  python _render/pack.py
Everything below the cover is loaded before the page opens. 190 single files are slow for that, so the pictures travel in a few packs:
pack/<chapter>-<content>.bin is simply the light copies (light.py) one after the other; the list in index.html (#packs) says what lies in which pack:
[file, bytes, language, [[name, bytes], ...]]. The single .webp files stay: for the page without script or motion, for browsers without AVIF, and when a pack does not arrive."""
import hashlib, json, os, re, sys
from html.parser import HTMLParser
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from light import light

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); BIG = 800_000
# asked for by the scripts and the styles, not by an <img>
MORE = {'mar': ['arms_1', 'arms_2', 'lookout'], 'apr': [f'no_{i}' for i in range(1, 13)], 'may': ['campus', 'avenue_a', 'avenue_b', 'valley_b', 'gy_puff1', 'gy_puff2', 'gy_puff3', 'gy_jet', 'gy_drop'], 'jun': ['tb_niches', 'tb_kwall', 'tb_kdoor'], 'sep': ['au_run', 'au_lift'], 'nov': ['au_float']}
COVER = {'y2026', 'sbox'} # shown at once, before anything else

class Page(HTMLParser):
    VOID = {'img', 'br', 'meta', 'link', 'input', 'path', 'circle', 'stop', 'image', 'use', 'rect'}
    def __init__(s): super().__init__(); s.open = []; s.scene = ''; s.out = {}
    def see(s, tag, a):
        a = dict(a); c = (a.get('class') or '').split()
        if tag == 'section' and 'scene' in c: s.scene = a['id']
        lang = next((q for q in [*(['zh'] if 'zh' in c else ['en'] if 'en' in c else []), *(x[1] for x in reversed(s.open))] if q), '')
        if s.scene and not {'ys-still', 'av-still'} & set(c):
            for k in ('src', 'data-src', 'data-img'):
                m = re.fullmatch(r'(?:img/)?(\w+)(?:\.webp)?', a.get(k) or '')
                if m and m[1] not in COVER: s.out.setdefault(m[1], (s.scene, set()))[1].add(lang)
        return lang if ('zh' in c or 'en' in c) else ''
    def handle_starttag(s, tag, a):
        l = s.see(tag, a)
        if tag not in s.VOID: s.open.append((tag, l))
    def handle_startendtag(s, tag, a): s.see(tag, a)
    def handle_endtag(s, tag):
        for i in range(len(s.open) - 1, -1, -1):
            if s.open[i][0] == tag: del s.open[i:]; break

page = open('index.html', encoding='utf-8').read(); P = Page(); P.feed(page); sets = {}
for sc, ns in MORE.items():
    for n in ns: P.out.setdefault(n, (sc, {''}))
for n, (sc, ls) in P.out.items(): l = next(iter(ls)) if len(ls) == 1 else ''; sets.setdefault(l or sc, []).append(n)
made = light([n for v in sets.values() for n in v]); os.makedirs('pack', exist_ok=True); L = []; keep = set()
for key, ns in sets.items():
    parts = [[]]; size = 0
    for n in ns:
        b = os.path.getsize(made[n])
        if size and size + b > BIG: parts.append([]); size = 0
        parts[-1].append(n); size += b
    for i, q in enumerate(parts):
        d = [open(made[n], 'rb').read() for n in q]; b = b''.join(d); f = f'{key}{i + 1 if len(parts) > 1 else ""}-{hashlib.sha1(b).hexdigest()[:8]}.bin'; keep.add(f)
        if not os.path.exists('pack/' + f): open('pack/' + f, 'wb').write(b)
        L.append([f, len(b), key if key in ('zh', 'en') else '', [[n, len(x)] for n, x in zip(q, d)]])
for f in os.listdir('pack'):
    if f.endswith('.bin') and f not in keep: os.remove('pack/' + f)
new, k = re.subn(r'(<script type="application/json" id="packs">).*?(</script>)', lambda m: m[1] + json.dumps(L, separators=(',', ':')) + m[2], page, flags=re.S)
if k != 1: sys.exit('index.html has no list of packs')
if new != page: open('index.html', 'w', encoding='utf-8').write(new)
print(len(made), 'pictures in', len(L), 'packs:', ', '.join(f'{f.split("-")[0]} {b // 1000}' for f, b, *_ in L), '| for one language', round(sum(b for _, b, l, _ in L if l != 'en') / 1e6, 2), 'MB')
