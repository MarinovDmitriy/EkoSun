"""Іконки PWA: темне коло, кільце бурштин→синій (як на заставці), «EK». Запуск: python -P _tools_icon.py"""
import math, os
from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__)))
os.makedirs('icons', exist_ok=True)

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
STOPS = [(0, (255, 176, 32)), (.22, (255, 209, 102)), (.5, (124, 199, 255)), (.72, (61, 139, 255)), (1, (255, 176, 32))]
def grad(t):
    for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
        if a <= t <= b: return lerp(ca, cb, (t - a) / (b - a))
    return STOPS[-1][1]

def icon(size, maskable=False):
    S = size * 4
    im = Image.new('RGBA', (S, S), (14, 16, 19, 255))
    d = ImageDraw.Draw(im)
    pad = S * (0.2 if maskable else 0.1)
    r_out, cx = (S - 2 * pad) / 2, S / 2
    w = S * 0.055
    for i in range(720):
        a0 = i / 720 * 360 - 90
        d.arc([cx - r_out, cx - r_out, cx + r_out, cx + r_out], a0, a0 + 0.7, fill=grad(i / 720), width=int(w))
    for ang, col in ((-60, (255, 194, 74)), (120, (108, 192, 255))):
        x, y = cx + r_out * math.cos(math.radians(ang)), cx + r_out * math.sin(math.radians(ang))
        rr = w * 1.05
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=col)
    try: f = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', int(S * (0.24 if maskable else 0.3)))
    except Exception: f = ImageFont.load_default()
    d.text((cx, cx), 'EK', font=f, fill=(242, 242, 242), anchor='mm')
    return im.resize((size, size), Image.LANCZOS)

for s in (192, 512): icon(s).save(f'icons/icon-{s}.png')
icon(512, True).save('icons/maskable-512.png')
icon(180, True).convert('RGB').save('icons/apple-180.png')
print('ok')
