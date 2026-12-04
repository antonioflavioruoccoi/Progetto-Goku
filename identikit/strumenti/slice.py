# Foglio 4x5 -> 20 ritratti scontornati (senza nome, senza sagoma col "?").
import numpy as np
from PIL import Image
from scipy import ndimage as nd
NAMES = ['Stefano De Martino', 'Gerry Scotti', 'Maria De Filippi', 'Carlo Conti', 'Laura Pausini', 'Annalisa', 'Fiorello',
         'Bruno Barbieri', 'Renato Zero', 'Diletta Leotta', 'Raoul Bova', 'Luca Argentero', 'Will Smith', 'Leonardo DiCaprio',
         'Anne Hathaway', 'Angelina Jolie', 'George Clooney', 'Elodie', 'Luciana Littizzetto', 'Checco Zalone']
COLS = [(10, 493), (508, 992), (1007, 1491), (1506, 1989)]
ROWS = [(11, 394), (410, 795), (810, 1194), (1210, 1594), (1610, 1990)]
a = np.array(Image.open('vip/foglio.webp').convert('RGB')).astype(int)
def pitch(img):
    g = np.abs(np.diff(img.sum(2), axis=1)).sum(0).astype(float); g -= g.mean()
    ac = np.correlate(g, g, 'full')[len(g) - 1:]; return 4 + int(np.argmax(ac[4:13]))
out = {}
for k, name in enumerate(NAMES):
    (x0, x1), (y0, y1) = COLS[k % 4], ROWS[k // 4]
    c = a[y0 + 95:y1 - 6, x0 + 8:x1 - 6]   # sotto il nome, dentro il bordo
    white = c.min(2) > 225
    dark = c.max(2) < 40
    core = nd.binary_opening(dark, np.ones((17, 17)))
    lab, n = nd.label(core)
    h, w = core.shape
    # la sagoma: la macchia nera più grande nella metà destra
    best = max(range(1, n + 1), key=lambda i: ((lab == i)[:, w // 2:]).sum(), default=0)
    sil = nd.binary_fill_holes(lab == best) if best else np.zeros_like(core)
    sil = nd.binary_dilation(sil, iterations=9) & ~white
    sil = nd.binary_fill_holes(sil)
    fg = ~white & ~sil
    fl, fn = nd.label(fg); sizes = nd.sum(fg, fl, range(1, fn + 1))
    fg = fl == (1 + int(np.argmax(sizes)))
    fg = nd.binary_fill_holes(fg)
    ys, xs = np.where(fg); bb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    rgba = np.dstack([c, fg * 255]).astype(np.uint8)[bb[1]:bb[3], bb[0]:bb[2]]
    Image.fromarray(rgba).save(f'vip/{k:02d}.png'); out[name] = (bb[2] - bb[0], bb[3] - bb[1], pitch(c[:, :w // 2]))
for n_, v in out.items(): print(n_, v)
# foglio di controllo
tiles = [Image.open(f'vip/{k:02d}.png') for k in range(20)]
sheet = Image.new('RGBA', (5 * 200, 4 * 220), (60, 160, 120, 255))
for k, t in enumerate(tiles):
    t2 = t.copy(); t2.thumbnail((190, 210)); sheet.alpha_composite(t2, ((k % 5) * 200 + 5, (k // 5) * 220 + 5))
sheet.save('vip_check.png')
