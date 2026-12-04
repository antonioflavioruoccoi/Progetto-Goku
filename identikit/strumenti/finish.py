# Ritratti definitivi: bordo ripulito, 64 colori, sagoma nera con filo di luce in alto + foglio galleria.
import numpy as np, re, unicodedata
from PIL import Image
from scipy import ndimage as nd
exec(open('slice.py').read().split('COLS')[0])  # solo NAMES
def slug(s): return re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()).strip('-')
tiles = []
for k, name in enumerate(NAMES):
    im = np.array(Image.open(f'vip/{k:02d}.png'))
    m = nd.binary_erosion(im[:, :, 3] > 0, iterations=2)
    rgb = Image.fromarray(im[:, :, :3]).quantize(64, method=Image.MEDIANCUT).convert('RGB')
    col = np.dstack([np.array(rgb), m * 255]).astype(np.uint8)
    sil = np.zeros_like(col); sil[m] = (8, 6, 14, 255)
    top = m & ~np.vstack([np.zeros((6, m.shape[1]), bool), m[:-6]]); sil[top] = (70, 62, 92, 255)
    s = slug(name)
    Image.fromarray(col).save(f'up/vip-{s}.png', optimize=True); Image.fromarray(sil).save(f'up/vip-{s}-ombra.png', optimize=True)
    tiles.append((Image.fromarray(col), Image.fromarray(sil)))
T = 118
sheet = Image.new('RGBA', (10 * T, 4 * 128), (0, 0, 0, 0))
for k, (c, s) in enumerate(tiles):
    for r, img in ((0, c), (1, s)):
        t = img.copy(); t.thumbnail((T - 6, 122), Image.NEAREST)
        sheet.alpha_composite(t, ((k % 10) * T + (T - t.width) // 2, ((k // 10) * 2 + r) * 128 + 124 - t.height))
sheet.save('up/galleria.png', optimize=True)
import os; print(sum(os.path.getsize(f'up/{f}') for f in os.listdir('up') if f.startswith('vip-')) // 1024, 'KB totali', slug(NAMES[8]))
