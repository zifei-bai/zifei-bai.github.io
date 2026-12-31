"""Run before every publish, from the folder 2026:  python _render/stamp.py
1. pack.py: the pictures as they are loaded before the page opens.
2. Every script and style sheet gets ?v=<its content> where it is asked for. Browsers keep files for ten minutes;
   without this a new page could run with an old script from the cache, which once stopped the whole page.
It stops first if a class name is styled for the whole page and used by two chapters (clash.py)."""
import hashlib, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(HERE, '..'))
import clash
if clash.clashes(): sys.exit(f'class names used by two chapters: {clash.clashes()}')
subprocess.run([sys.executable, os.path.join(HERE, 'pack.py')], check=True)
read = lambda p: open(p, encoding='utf-8').read()
tag = lambda p: hashlib.sha1(open(p, 'rb').read()).hexdigest()[:8]

def stamp(page, files):
    t = read(page)
    for f in files:
        t, n = re.subn(r'(["\'`/])' + re.escape(f) + r'(\?v=\w+)?(?=["\'`])', lambda m: f'{m[1]}{f}?v={tag(f)}', t)
        if not n: sys.exit(f'{page} does not ask for {f}')
    if t != read(page): open(page, 'w', encoding='utf-8').write(t)
stamp('app.js', ['avenue.js', 'home.js', 'tibet.js', 'autumn.js']); stamp('index.html', ['style.css', 'app.js'])
print({f: tag(f) for f in ('app.js', 'home.js', 'tibet.js', 'autumn.js', 'avenue.js', 'style.css')})
