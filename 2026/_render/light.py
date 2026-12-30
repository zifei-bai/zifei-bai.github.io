"""Lighter copies of the pictures (AVIF, less than half of the WebP size), kept in _render/avif and not in the repository.
Only what is new or has changed is made again. Called by pack.py; needs ffmpeg with libaom."""
import hashlib, io, os, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(HERE, '../img/'); OUT = os.path.join(HERE, 'avif/')
CRF = 30
TAG = 'setparams=colorspace=bt709:range=pc:color_primaries=bt709:color_trc=iec61966-2-1'
RGB = 'format=gbrp,scale=out_range=pc:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+lanczos,format=yuv420p,' + TAG

def one(n):
    data = open(f'{IMG}{n}.webp', 'rb').read(); to = f'{OUT}{n}-{hashlib.sha1(data + str(CRF).encode()).hexdigest()[:10]}.avif'
    if os.path.exists(to): return to
    im = Image.open(io.BytesIO(data)); clear = 'A' in im.getbands() and im.getchannel('A').getextrema()[0] < 255
    im = im.convert('RGBA' if clear else 'RGB'); b = io.BytesIO(); im.save(b, 'PNG', compress_level=1)
    enc = ['-frames:v', '1', '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', str(CRF), '-cpu-used', '4', '-threads', '2']
    how = ['-filter_complex', f'[0:v]split[x][y];[x]{RGB}[c];[y]alphaextract,format=gray,{TAG}[d]', '-map', '[c]', '-map', '[d]'] if clear else ['-vf', RGB]
    tmp = f'{OUT}_{n}.avif'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'png_pipe', '-i', '-', *how, *enc, tmp], input=b.getvalue(), check=True)
    for old in os.listdir(OUT):
        if old.rsplit('-', 1)[0] == n: os.remove(OUT + old)
    os.rename(tmp, to); return to

def light(names):
    os.makedirs(OUT, exist_ok=True)
    with ThreadPoolExecutor(4) as ex: return dict(zip(names, ex.map(one, names)))

if __name__ == '__main__':
    names = sorted(f[:-5] for f in os.listdir(IMG) if f.endswith('.webp')); r = light(names)
    print(len(r), sum(os.path.getsize(IMG + n + '.webp') for n in r) / 1e6, '->', sum(os.path.getsize(p) for p in r.values()) / 1e6, 'MB')
