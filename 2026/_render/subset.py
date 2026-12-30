# Makes the small web fonts of the page: only the characters that stand in index.html and app.js.
# Run it again after changing Chinese text:  python3 _render/subset.py <folder with ResourceHanRoundedCN-Bold.ttf and -Heavy.ttf> [_render, to make the Latin ones too]
# Needs fonttools and brotli. The full fonts: https://github.com/CyanoHao/Resource-Han-Rounded and https://github.com/googlefonts/nunito (both SIL OFL, see fonts/)
import sys, os
from fontTools import subset
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
text = ''.join(open(os.path.join(here, f), encoding='utf-8').read() for f in ('index.html', 'app.js'))
zh = {ord(c) for c in text if 0x3000 <= ord(c) <= 0x9fff or 0xff00 <= ord(c) <= 0xffef} | set(map(ord, '，。、：；！？（）《》“”‘’…—'))
latin = set(range(0x20, 0x7f)) | {ord(c) for c in '·–—‘’“”…×°→←é'}
def make(src, dst, chars):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl']; o.hinting = False; o.desubroutinize = True; o.name_IDs = [0, 1, 2, 13, 14]
    f = subset.load_font(src, o); s = subset.Subsetter(o); s.populate(unicodes=chars); s.subset(f); subset.save_font(f, dst, o)
    miss = [chr(c) for c in chars if c not in f.getBestCmap()]; print(os.path.basename(dst), len(chars), 'characters', os.path.getsize(dst) // 1024, 'KB', 'missing: ' + ''.join(miss) if miss else '')
out = os.path.join(here, 'fonts')
for w, n in (('Bold', 700), ('Heavy', 900)): make(os.path.join(sys.argv[1], f'ResourceHanRoundedCN-{w}.ttf'), f'{out}/zh-{n}.woff2', zh)
if len(sys.argv) > 2:
    for w, n in (('Bold', 700), ('Black', 900)): make(os.path.join(sys.argv[2], f'Nunito-{w}.otf'), f'{out}/nunito-{n}.woff2', latin)
