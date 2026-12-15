"""Primitivas de desenho: boneco de palito neon, adereços e câmera."""
import math, os, sys, glob
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audio  # noqa (carrega short_engine)
se = audio.se
SS, W, H = se.SS, se.W, se.H
if os.path.exists('/usr/share/fonts/opentype/inter/Inter-Black.otf'):
    se.FB = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
ease, back, clamp, lerp = se.ease, se.back, se.clamp, se.lerp

BG = (14, 20, 38)
CY = (0, 229, 255); YE = (255, 214, 64); RD = (255, 72, 96); GR = (70, 255, 160)
WH = (240, 245, 255); GY = (120, 134, 165); MG = (255, 100, 210); OR = (255, 150, 60); BL = (80, 140, 255)

class Cv(se.C):
    def __init__(s, im, cam=(360, 640, 1.0), off=(0, 0)):
        super().__init__(im); s.cx, s.cy, s.k = cam; s.ox, s.oy = off
    def X(s, x): return (360 + (x - s.cx) * s.k + s.ox) * SS
    def Y(s, y): return (640 + (y - s.cy) * s.k + s.oy) * SS

def make_bg():
    hh = H * SS
    top = np.array([22, 30, 58]); bot = np.array([9, 12, 26])
    g = np.linspace(0, 1, hh)[:, None]
    arr = np.zeros((hh, W * SS, 3), dtype=np.uint8)
    arr[:] = (top * (1 - g) + bot * g)[:, None, :].astype(np.uint8)
    im = Image.fromarray(arr); d = ImageDraw.Draw(im, 'RGBA')
    for x in range(0, W + 1, 60): d.line([(x * SS, 0), (x * SS, hh)], fill=(90, 150, 220, 16), width=SS)
    for y in range(0, H + 1, 60): d.line([(0, y * SS), (W * SS, y * SS)], fill=(90, 150, 220, 16), width=SS)
    return im

def neon(c, pts, col, w=6, glow=True):
    if glow: c.line(pts, fill=col + (42,), w=w * 2.6)
    c.line(pts, fill=col, w=w)
    for p in (pts[0], pts[-1]): c.ell(p[0], p[1], w / 2, fill=col)

def orect(c, x0, y0, x1, y1, col, w=5, r=14, fill=None):
    if fill is not None: c.rect(x0, y0, x1, y1, fill=fill, w=0, r=r)
    c.rect(x0, y0, x1, y1, fill=None, out=col + (42,), w=w * 2.6, r=r)
    c.rect(x0, y0, x1, y1, fill=None, out=col, w=w, r=r)

def oell(c, x, y, rx, ry, col, w=5, fill=None):
    if fill is not None: c.ell(x, y, rx, ry, fill=fill)
    c.ell(x, y, rx, ry, out=col + (42,), w=w * 2.6)
    c.ell(x, y, rx, ry, out=col, w=w)

def arc(cx, cy, r, a0, a1, n=14):
    return [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in np.linspace(a0, a1, n)]

def rotp(pts, ang, cx, cy):
    ca, sa = math.cos(ang), math.sin(ang)
    return [(cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca) for x, y in pts]

def txt(c, x, y, t, sz, fill=WH, stroke=0, sf=(8, 10, 22)):
    c.text(x, y, t, sz, fill=fill, stroke=stroke, sf=sf)

def figure(c, x, gy, s, col, arms=((0, 0), (0, 0)), legs=(-9, 9), mouth='smile', look=0.0, lean=0.0,
           kind='tech', w=7, brows=0, tears=0.0, t=0.0):
    leg = 108 * s; torso = 104 * s; hr = 34 * s; ww = w * s
    a1, a2 = math.radians(legs[0]), math.radians(legs[1])
    hy = gy - leg * max(math.cos(a1), math.cos(a2))
    ny = hy - torso; nx = x + lean * s
    for a in (a1, a2):
        fx = x + leg * math.sin(a); fy = hy + leg * math.cos(a)
        neon(c, [(x, hy), (fx, fy), (fx + 16 * s, fy)], col, ww)
    neon(c, [(x, hy), (nx, ny)], col, ww)
    sx, sy = nx - lean * 0.15 * s, ny + 18 * s
    hands = []
    for (u, f) in arms:
        u, f = math.radians(u), math.radians(f)
        e1 = (sx + 46 * s * math.sin(u), sy + 46 * s * math.cos(u))
        e2 = (e1[0] + 44 * s * math.sin(f), e1[1] + 44 * s * math.cos(f))
        neon(c, [(sx, sy), e1, e2], col, ww); hands.append(e2)
    hx, hcy = nx + lean * 0.3 * s, ny - hr - 3 * s
    oell(c, hx, hcy, hr, hr, col, ww, fill=BG)
    if kind == 'tech':   # boné amarelo
        cap = arc(hx, hcy - 2 * s, hr + 1 * s, 180, 360, 16)
        c.poly(cap, fill=YE)
        neon(c, [(hx - hr, hcy - 2 * s), (hx + hr + 20 * s, hcy - 2 * s)], YE, ww * 0.9)
    else:                # cabelo bagunçado
        for ang, ln in ((-115, 20), (-90, 26), (-65, 20), (-140, 14), (-40, 14)):
            a = math.radians(ang)
            neon(c, [(hx + hr * math.cos(a), hcy + hr * math.sin(a)),
                     (hx + (hr + ln * s) * math.cos(a + 0.2), hcy + (hr + ln * s) * math.sin(a + 0.2))], col, ww * 0.7, glow=False)
    ex, ey = 12 * s, hcy - 4 * s
    for sg in (-1, 1):
        c.ell(hx + sg * ex + look * 3.5 * s, ey, 4.2 * s, fill=WH)
        if brows:
            c.line([(hx + sg * ex - 8 * s, ey - 11 * s - sg * brows * 4 * s), (hx + sg * ex + 8 * s, ey - 11 * s + sg * brows * 4 * s)], fill=col, w=3.5 * s)
    mx, my = hx + look * 3 * s, hcy + 16 * s
    if mouth == 'smile': neon(c, arc(mx, my - 6 * s, 13 * s, 25, 155), col, 3.6 * s, glow=False)
    elif mouth == 'worry': neon(c, arc(mx, my + 9 * s, 12 * s, 205, 335), col, 3.6 * s, glow=False)
    elif mouth == 'flat': neon(c, [(mx - 9 * s, my), (mx + 9 * s, my)], col, 3.6 * s, glow=False)
    elif mouth == 'o': c.ell(mx, my + 2 * s, 6 * s, 8 * s, fill=(30, 8, 20), out=col, w=3 * s)
    elif mouth == 'big': c.ell(mx, my + 3 * s, 12 * s, 15 * s, fill=(60, 10, 28), out=col, w=3 * s)
    elif mouth == 'laugh': c.poly(arc(mx, my - 6 * s, 14 * s, 0, 180, 14), fill=(60, 10, 28), out=col, w=3 * s)
    if tears:
        for sg in (-1, 1):
            for k in range(3):
                p = (t * 2.2 + k / 3 + (0.15 if sg > 0 else 0)) % 1.0
                c.ell(hx + sg * (ex + 5 * s) + sg * p * 16 * s, ey + 10 * s + p * 62 * s, 4.5 * s * (1 - 0.4 * p), 6.5 * s * (1 - 0.4 * p), fill=CY + (220,))
    return dict(hands=hands, head=(hx, hcy), hr=hr, neck=(nx, ny))

def ground(c, y=810, col=CY):
    neon(c, [(-400, y), (1120, y)], col, 3)

def pc_tower(c, x, y, w, h, col=CY, led=GR, fan=0.0):
    orect(c, x - w / 2, y - h / 2, x + w / 2, y + h / 2, col, 5, 10, fill=(18, 26, 48))
    for k in range(4): neon(c, [(x - w * .3, y - h * .3 + k * 11), (x + w * .3, y - h * .3 + k * 11)], col, 3, glow=False)
    oell(c, x, y + h * .28, w * .12, w * .12, col, 4)
    if led: c.ell(x + w * .28, y - h * .4, 5, fill=led)

def monitor(c, x, y, w, h, col=CY, fill=(8, 10, 20)):
    orect(c, x - w / 2, y - h / 2, x + w / 2, y + h / 2, col, 5, 12, fill=fill)
    neon(c, [(x, y + h / 2), (x, y + h / 2 + 22)], col, 5, glow=False)
    neon(c, [(x - w * .2, y + h / 2 + 22), (x + w * .2, y + h / 2 + 22)], col, 6, glow=False)

def shield(c, x, y, s, col, label=None, wob=0.0):
    pts = [(-30, -36), (30, -36), (34, 8), (0, 42), (-34, 8)]
    pts = rotp([(x + px * s, y + py * s) for px, py in pts], wob, x, y)
    c.poly(pts, fill=(18, 26, 48), out=col + (60,), w=11 * s)
    c.poly(pts, fill=None, out=col, w=4.5 * s)
    neon(c, [(x - 13 * s, y), (x - 3 * s, y + 12 * s), (x + 15 * s, y - 12 * s)], col, 5 * s, glow=False)

def bubble(c, x, y, t, sz=34, tail=(0, 40), col=WH, fill=(255, 255, 255), pop=1.0):
    if pop <= 0.02: return
    w = c.tw(t, sz) + 44; h = sz * 1.9
    w *= pop; h *= pop
    pts = [(x - w / 2, y - h / 2), (x + w / 2, y - h / 2), (x + w / 2, y + h / 2), (x - w / 2, y + h / 2)]
    c.rect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, fill=fill, r=18 * pop)
    c.poly([(x - 14, y + h / 2 - 2), (x + 14, y + h / 2 - 2), (x + tail[0], y + h / 2 + tail[1])], fill=fill)
    txt(c, x, y, t, sz * pop, fill=(20, 24, 44))

def burst(c, x, y, r, col, spikes=12, rot=0.0, inner=0.62):
    pts = []
    for i in range(spikes * 2):
        a = rot + i * math.pi / spikes; rr = r if i % 2 == 0 else r * inner
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    c.poly(pts, fill=col, out=(8, 10, 22), w=5)

def thermo(c, x, y0, y1, val, vmax=110, col=None):
    col = col or (RD if val >= 85 else (OR if val >= 65 else (GR if val < 60 else YE)))
    orect(c, x - 14, y0, x + 14, y1, WH, 4, 14, fill=(10, 14, 28))
    fillh = (y1 - y0 - 10) * clamp(val / vmax)
    c.rect(x - 8, y1 - 6 - fillh, x + 8, y1 - 6, fill=col, r=8)
    oell(c, x, y1 + 20, 26, 26, WH, 4, fill=col)
    for k in range(6):
        yy = y1 - 6 - (y1 - y0 - 10) * k / 5
        neon(c, [(x + 20, yy), (x + 32, yy)], WH, 3, glow=False)

def fan(c, x, y, r, ang, col=CY, dust=0.0):
    oell(c, x, y, r, r, col, 5, fill=(14, 20, 38))
    for k in range(5):
        a = ang + k * 2 * math.pi / 5
        p = [(x, y), (x + r * .85 * math.cos(a - .35), y + r * .85 * math.sin(a - .35)), (x + r * .85 * math.cos(a + .25), y + r * .85 * math.sin(a + .25))]
        c.poly(p, fill=col + (150,), out=col, w=2)
    c.ell(x, y, r * .15, fill=col)

def plane(c, x, y, s, ang, col=WH):
    body = [(-34, 0), (-24, -7), (30, -5), (44, 0), (30, 5), (-24, 7)]
    wing = [(-4, 0), (-18, -42), (-6, -42), (14, 0)]
    wing2 = [(-4, 0), (-18, 42), (-6, 42), (14, 0)]
    tail = [(-34, 0), (-44, -17), (-36, -17), (-24, 0)]
    for part, f in ((wing2, GY), (body, col), (tail, col), (wing, col)):
        pts = rotp([(x + px * s, y + py * s * 0.55) for px, py in part], ang, x, y)
        c.poly(pts, fill=f, out=(8, 10, 22), w=2.5)

def title(c, t, now, t0, color=YE, y=215, size=78, shake=0.0, sub=None):
    if now < t0: return
    p = back((now - t0) / 0.24)
    lines = [t]
    if c.tw(t, size) > 640 and ' ' in t:
        ws = t.split(); best = None
        for i in range(1, len(ws)):
            a, b = ' '.join(ws[:i]), ' '.join(ws[i:])
            m = max(c.tw(a, size), c.tw(b, size))
            if best is None or m < best[0]: best = (m, a, b)
        lines = [best[1], best[2]]
    sz = size
    while max(c.tw(l, sz) for l in lines) > 640: sz -= 2
    dy = sz * 0.58
    for i, l in enumerate(lines):
        yy = y + (i - (len(lines) - 1) / 2) * dy * 2 * 0.98 + (sz * 0.2 if len(lines) > 1 else 0)
        sx = shake * math.sin(now * 90 + i) ; sy = shake * math.cos(now * 77 + i)
        txt(c, 360 + sx, yy + sy, l, sz * max(0.15, p), fill=color, stroke=10)
