"""Class names that a rule in style.css sets for the whole page although two or more chapters use them.
Twice such a clash hid the red mountains in March (`.sand`). stamp.py runs this and stops when a new one appears.
Names that are shared on purpose are listed in SHARED."""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHARED = set('''au b2 belt big bob car copy drift fly in lid mo pin planet rim road route scene sp squish sr stage sway tb words'''.split())

def clashes():
    html = (ROOT / 'index.html').read_text(); css = re.sub(r'/\*.*?\*/', '', (ROOT / 'style.css').read_text(), flags=re.S)
    use = {}
    for m in re.finditer(r'<section class="scene[^"]*" id="(\w+)".*?</section>', html, re.S):
        for c in re.findall(r'class="([^"]*)"', m.group(0)):
            for k in c.split(): use.setdefault(k, set()).add(m.group(1))
    wide = set()
    for sel in re.findall(r'([^{}]+)\{', css):
        for s in sel.split(','):
            m = re.match(r'\s*\.([\w-]+)(?=$|[\s>:.\[+~])', s)
            if m: wide.add(m.group(1))
    return {k: sorted(v) for k, v in use.items() if k in wide and len(v) > 1 and k not in SHARED}

if __name__ == '__main__':
    for k, v in sorted(clashes().items()): print(k, *v)
