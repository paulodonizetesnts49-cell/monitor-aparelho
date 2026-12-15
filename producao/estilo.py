"""Estilo 'Monitor Desligado': cartoon 2D de escritório, contorno escuro grosso, Lucas (TI) e Carla."""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw
import desenho as D
from desenho import Cv, arc, rotp, ease, back, clamp, lerp, se, SS, W, H

se.FB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'Poppins-ExtraBold.ttf')
se.font.cache_clear()

OUT = (22, 22, 32); WALL = (230, 236, 246); BASEB = (205, 213, 232); FLOOR = (194, 176, 154)
SKIN = (253, 224, 196); NAVY = (30, 78, 140); SLATE = (62, 64, 90); HAIRL = (52, 36, 30)
MAG = (214, 51, 108); PUR = (94, 52, 122); HAIRC = (125, 72, 38); MAROON = (110, 40, 60)
TOP = (190, 140, 92); DESKD = (88, 68, 56); DESKL = (160, 110, 70)
ORNG = (240, 140, 40); GREEN = (60, 200, 100); BLUEF = (40, 110, 210); RED = (230, 60, 70)
YEL = (255, 214, 60); WHITE = (255, 255, 255); GREY = (150, 156, 176); DARK = (46, 50, 66)
PINK = (255, 200, 216); WATER = (130, 195, 240)
OW = 5

def txt(c, x, y, t, sz, fill=OUT, stroke=0, sf=OUT, anchor='mm'):
    c.text(x, y, t, sz, fill=fill, stroke=stroke, sf=sf, anchor=anchor)

def tube(c, pts, w, fill, ow=OW):
    c.line(pts, fill=OUT, w=w + 2 * ow)
    for p in pts: c.ell(p[0], p[1], (w + 2 * ow) / 2, fill=OUT)
    c.line(pts, fill=fill, w=w)
    for p in pts: c.ell(p[0], p[1], w / 2, fill=fill)

def box(c, x0, y0, x1, y1, fill, r=0, ow=OW):
    c.rect(x0, y0, x1, y1, fill=fill, out=OUT, w=ow, r=r)

def pill(c, x0, y0, x1, y1, fill=WHITE, ow=OW):
    box(c, x0, y0, x1, y1, fill, r=(y1 - y0) / 2, ow=ow)

def circ(c, x, y, r, fill, ow=OW):
    c.ell(x, y, r, fill=fill, out=OUT, w=ow)

# --------------------------------------------------------------- cenário
def room(c, fy=860, dark=0.0):
    c.rect(-900, -900, 1700, fy, fill=WALL)
    c.rect(-900, fy - 70, 1700, fy - 52, fill=BASEB)
    c.rect(-900, fy, 1700, 2400, fill=FLOOR)
    c.line([(-900, fy), (1700, fy)], fill=OUT, w=4)
    if dark: c.rect(-900, -900, 1700, 2400, fill=(8, 10, 22, int(255 * dark)))

def clock(c, x, y, t=0.0, r=34, h=8):
    circ(c, x, y, r, WHITE, 4)
    ang = [math.radians(a) for a in (h * 30 - 90, -90)]
    c.line([(x, y), (x + r * .5 * math.cos(ang[0]), y + r * .5 * math.sin(ang[0]))], fill=OUT, w=4)
    c.line([(x, y), (x + r * .78 * math.cos(ang[1]), y + r * .78 * math.sin(ang[1]))], fill=OUT, w=3)

def metas(c, x, y):
    box(c, x - 40, y - 48, x + 40, y + 48, WHITE, ow=4)
    txt(c, x, y - 28, 'METAS', 17, fill=OUT)
    for i, w_ in enumerate((60, 44, 32)): c.line([(x - 30, y - 6 + i * 16), (x - 30 + w_, y - 6 + i * 16)], fill=GREY, w=4)

def sign(c, x, y, text='SUPORTE TI', w=190, h=62):
    box(c, x, y, x + w, y + h, BLUEF, ow=4)
    txt(c, x + w / 2, y + h / 2 + 1, text, 28, fill=WHITE)

def plant(c, x, fy, s=1.0):
    pw = 24 * s
    c.rect(x - 6 * s, fy - 62 * s, x + 6 * s, fy - 20 * s, fill=GREEN, out=OUT, w=4, r=6 * s)
    box(c, x - pw / 2, fy - 24 * s, x + pw / 2, fy, (214, 128, 78), r=3, ow=4)

def mug(c, x, fy, t=0.0, s=1.0):
    for i in range(3):
        sx = x - 20 * s + i * 20 * s
        pts = [(sx + 6 * math.sin(t * 2 + i + k * .9), fy - 70 * s - k * 14 * s) for k in range(5)]
        c.line(pts, fill=(170, 180, 205), w=5 * s)
    box(c, x - 58 * s, fy - 78 * s, x + 44 * s, fy, WHITE, r=8, ow=4)
    c.rect(x - 56 * s, fy - 76 * s, x + 42 * s, fy - 66 * s, fill=BLUEF)
    c.line([(x + 44 * s, fy - 58 * s), (x + 66 * s, fy - 52 * s), (x + 66 * s, fy - 22 * s), (x + 44 * s, fy - 16 * s)], fill=OUT, w=9 * s)
    c.line([(x + 44 * s, fy - 58 * s), (x + 62 * s, fy - 52 * s), (x + 62 * s, fy - 22 * s), (x + 44 * s, fy - 16 * s)], fill=WHITE, w=3 * s)
    txt(c, x - 7 * s, fy - 48 * s, 'NÃO É VÍRUS,', 11 * s, fill=OUT)
    txt(c, x - 7 * s, fy - 30 * s, 'É O USUÁRIO', 11 * s, fill=RED)

def desk(c, x, fy, w=300, h=150, top_h=22):
    ty = fy - h
    box(c, x - w / 2 + 12, ty + top_h, x + w / 2 - 12, fy, DESKD, ow=4)
    for sx in (x - w / 2 + 12, x + w / 2 - 12 - 16):
        box(c, sx, ty + top_h, sx + 16, fy, DESKL, ow=4)
    box(c, x - w / 2, ty, x + w / 2, ty + top_h, TOP, r=3)
    return ty

def desk_row(c, fy=860, x0=-700, x1=1500, ty=670):
    box(c, x0, ty, x1, ty + 20, TOP, ow=5)
    box(c, x0, ty + 20, x1, fy - 10, DESKL, ow=5)
    for i, dx in enumerate(range(int(x0) + 40, int(x1), 160)):
        box(c, dx, ty + 48, dx + 128, ty + 108, (172, 122, 80), ow=4)
        c.rect(dx + 46, ty + 74, dx + 82, ty + 83, fill=WHITE, out=OUT, w=3, r=4)

def power_strip(c, x, fy, plugged=True):
    box(c, x - 46, fy - 22, x + 46, fy - 2, WHITE, r=5, ow=4)
    c.ell(x - 30, fy - 12, 4.5, fill=GREEN if plugged else (120, 130, 120))
    c.rect(x + 10, fy - 18, x + 36, fy - 6, fill=RED if plugged else (130, 80, 80), out=OUT, w=3, r=2)

def tower(c, x, fy, w=130, h=160, ring=GREEN, spin=0.0, glow=True, led=GREEN, on=True):
    if glow and on:
        c.ell(x, fy + 4, w * 0.85, 16, fill=ring + (85,))
    box(c, x - w / 2, fy - h, x + w / 2, fy, DARK, r=8)
    for k in range(2): c.line([(x - w * .32, fy - h + 24 + k * 9), (x + w * .1, fy - h + 24 + k * 9)], fill=GREY, w=3)
    c.ell(x - w * .38, fy - h + 14, 5, fill=led if on else (90, 96, 110))
    c.ell(x + w * .38, fy - h + 14, 7, fill=(130, 136, 156), out=OUT, w=3)
    fx, fyy, fr = x, fy - h * .42, w * .36
    c.ell(fx, fyy, fr + 6, fill=ring if on else (90, 96, 110), out=OUT, w=4)
    c.ell(fx, fyy, fr, fill=(40, 44, 58))
    for k in range(7):
        a = spin + k * 2 * math.pi / 7
        pts = [(fx, fyy), (fx + fr * .95 * math.cos(a - .38), fy - h * .42 + fr * .95 * math.sin(a - .38)),
               (fx + fr * .95 * math.cos(a + .2), fy - h * .42 + fr * .95 * math.sin(a + .2))]
        c.poly(pts, fill=(196, 202, 218), out=OUT, w=2)
    c.ell(fx, fyy, fr * .14, fill=(150, 156, 176), out=OUT, w=2)

def monitor(c, x, y, w=300, h=200, screen=None, led=ORNG, on_glow=0.0, t=0.0):
    """x,y = centro da tela (moldura). screen: função(c, x0,y0,x1,y1) ou None (desligada)."""
    box(c, x - w / 2, y - h / 2, x + w / 2, y + h / 2, DARK, r=12)
    x0, y0, x1, y1 = x - w / 2 + 12, y - h / 2 + 12, x + w / 2 - 12, y + h / 2 - 30
    c.rect(x0, y0, x1, y1, fill=(8, 10, 16))
    if screen is None:
        c.poly([(x0 + w * .22, y0), (x0 + w * .34, y0), (x0 + w * .12, y1), (x0, y1), (x0, y1 - 40)], fill=(26, 30, 42))
    else:
        screen(c, x0, y0, x1, y1)
    c.ell(x + w / 2 - 44, y + h / 2 - 15, 8, fill=led, out=OUT, w=3)
    c.ell(x + w / 2 - 22, y + h / 2 - 15, 8, fill=DARK, out=(150, 156, 176), w=3)
    c.rect(x - 12, y + h / 2, x + 12, y + h / 2 + 34, fill=DARK, out=OUT, w=4)
    c.ell(x, y + h / 2 + 36, 56, 8, fill=DARK, out=OUT, w=4)

# --------------------------------------------------------------- UI
def tag(c, x, y, text, sz=22, fill=WHITE, col=OUT, pop=1.0):
    if pop <= 0.02: return
    w = c.tw(text, sz) + 34
    pill(c, x - w / 2 * pop, y - sz * .85 * pop, x + w / 2 * pop, y + sz * .85 * pop, fill, ow=4)
    txt(c, x, y + 1, text, sz * pop, fill=col)

def toast(c, x, y, text, icon='mail', pop=1.0, sz=30, fill=WHITE, col=OUT):
    if pop <= 0.02: return
    w = c.tw(text, sz) + 100
    pill(c, x - w / 2 * pop, y - 30 * pop, x + w / 2 * pop, y + 30 * pop, fill, ow=5)
    ix = x - w / 2 * pop + 40 * pop
    if icon == 'mail':
        box(c, ix - 18, y - 12, ix + 18, y + 12, WHITE, r=3, ow=3)
        c.line([(ix - 17, y - 10), (ix, y + 3), (ix + 17, y - 10)], fill=OUT, w=3)
        c.ell(ix + 16, y - 14, 7, fill=RED, out=OUT, w=2)
    elif icon == 'check':
        circ(c, ix, y, 15, GREEN, 3); c.line([(ix - 7, y), (ix - 2, y + 6), (ix + 8, y - 6)], fill=WHITE, w=4)
    elif icon == 'warn':
        c.poly([(ix, y - 16), (ix + 17, y + 13), (ix - 17, y + 13)], fill=YEL, out=OUT, w=3); txt(c, ix, y + 3, '!', 16, fill=OUT)
    elif icon == 'x':
        circ(c, ix, y, 15, RED, 3); c.line([(ix - 6, y - 6), (ix + 6, y + 6)], fill=WHITE, w=4); c.line([(ix + 6, y - 6), (ix - 6, y + 6)], fill=WHITE, w=4)
    txt(c, x + 22 * pop, y + 1, text, sz * pop, fill=col)

def chip(c, x, y, text, pop=1.0, sz=34, ok=True):
    """pílula verde/vermelha com marca, como 'PC LIGADO'"""
    if pop <= 0.02: return
    w = c.tw(text, sz) + 86
    pill(c, x - w / 2 * pop, y - 27 * pop, x + w / 2 * pop, y + 27 * pop, GREEN if ok else RED, ow=4)
    ix = x - w / 2 * pop + 32 * pop
    if ok: c.line([(ix - 9, y), (ix - 3, y + 8), (ix + 10, y - 9)], fill=WHITE, w=5)
    else: c.line([(ix - 8, y - 8), (ix + 8, y + 8)], fill=WHITE, w=5); c.line([(ix + 8, y - 8), (ix - 8, y + 8)], fill=WHITE, w=5)
    txt(c, x + 22 * pop, y + 1, text, sz * pop * .8, fill=WHITE)

def speech(c, x, y, text, sz=28, tail=(0, 46), pop=1.0, fill=WHITE, col=OUT):
    if pop <= 0.02: return
    w = c.tw(text, sz) + 46; h = sz * 1.9
    w *= pop; h *= pop
    c.poly([(x - 16 * pop + tail[0] * .2, y + h / 2 - 3), (x + 16 * pop + tail[0] * .2, y + h / 2 - 3), (x + tail[0], y + h / 2 + tail[1] * pop)], fill=fill, out=OUT, w=OW)
    box(c, x - w / 2, y - h / 2, x + w / 2, y + h / 2, fill, r=22 * pop)
    c.poly([(x - 12 * pop + tail[0] * .2, y + h / 2 - 2), (x + 12 * pop + tail[0] * .2, y + h / 2 - 2), (x + tail[0] * .95, y + h / 2 + tail[1] * pop * .88)], fill=fill)
    txt(c, x, y + 1, text, sz * pop, fill=col)

def drops(c, x, y, s=1.0, n=2, t=0.0):
    for i in range(n):
        dx = (-1) ** i * (60 + i * 8) * s; dy = (-6 + i * 24 + 4 * math.sin(t * 5 + i)) * s
        px, py = x + dx, y + dy
        c.poly([(px, py - 11 * s), (px + 7 * s, py + 3 * s), (px, py + 9 * s), (px - 7 * s, py + 3 * s)], fill=WATER, out=OUT, w=2)

# --------------------------------------------------------------- personagens
def eye(c, ex, ey, r, look=(0, 0), kind='open'):
    if kind == 'closed':
        c.line(arc(ex, ey + r * .1, r * .95, 15, 165, 10), fill=OUT, w=4.2); return
    c.ell(ex, ey, r, fill=WHITE, out=OUT, w=3.4)
    pr = r * (0.38 if kind == 'wide' else 0.5)
    c.ell(ex + look[0] * r * .4, ey + look[1] * r * .35, pr, fill=OUT)

def face(c, who, hx, hy, r, s, mouth, look, eyes, t, bags=True):
    er = (12.5 if eyes == 'wide' else 11) * s
    ex = r * .38; ey = hy + r * .02
    for sg in (-1, 1): eye(c, hx + sg * ex, ey, er, look, eyes)
    if who == 'lucas' and bags and eyes != 'closed':
        for sg in (-1, 1): c.line(arc(hx + sg * ex, ey + er * 1.15, er * .8, 205, 335, 8), fill=(132, 92, 172), w=3.4 * s)
    my = hy + r * .50
    if who == 'lucas':
        if mouth == 'flat': c.rect(hx - 11 * s, my - 3 * s, hx + 11 * s, my + 3 * s, fill=OUT)
        elif mouth == 'talk': c.ell(hx, my, 9 * s, 6 * s + 3 * s * abs(math.sin(t * 14)), fill=OUT)
        elif mouth == 'smile': c.line(arc(hx, my - 9 * s, 14 * s, 25, 155, 10), fill=OUT, w=4 * s)
        elif mouth == 'o': c.ell(hx, my, 7 * s, 9 * s, fill=OUT)
        elif mouth == 'smug': c.line([(hx - 12 * s, my), (hx + 8 * s, my), (hx + 14 * s, my - 6 * s)], fill=OUT, w=4 * s)
    else:
        if mouth == 'flat': c.line([(hx - 8 * s, my), (hx + 8 * s, my)], fill=OUT, w=4 * s)
        elif mouth == 'talk' or mouth == 'o':
            ry = (9 if mouth == 'o' else 6 + 4 * abs(math.sin(t * 14))) * s
            c.ell(hx, my + 1 * s, 8 * s, ry, fill=(120, 20, 45), out=OUT, w=2.5)
        elif mouth == 'big': c.ell(hx, my + 3 * s, 12 * s, 14 * s, fill=(120, 20, 45), out=OUT, w=3)
        elif mouth == 'smile': c.line(arc(hx, my - 9 * s, 14 * s, 25, 155, 10), fill=OUT, w=4 * s)
        elif mouth == 'laugh': c.poly(arc(hx, my - 8 * s, 15 * s, 0, 180, 12), fill=(120, 20, 45), out=OUT, w=3)
        elif mouth == 'worry': c.line(arc(hx, my + 10 * s, 12 * s, 205, 335, 10), fill=OUT, w=4 * s)

def hair(c, who, hx, hy, r, s):
    if who == 'lucas':
        pts = [(hx - r * .98, hy - r * .1)]
        n = 9
        for i in range(n + 1):
            a = math.radians(188 + i * 164 / n); rr = r * (1.38 if i % 2 else 1.05)
            pts.append((hx + rr * math.cos(a), hy + rr * math.sin(a)))
        pts += [(hx + r * .98, hy - r * .1), (hx + r * .5, hy - r * .5), (hx + r * .1, hy - r * .32), (hx - r * .3, hy - r * .55), (hx - r * .6, hy - r * .3)]
        c.poly(pts, fill=HAIRL, out=OUT, w=OW)
    else:
        for sg in (-1, 1):
            pts = rotp([(hx + sg * (r + 3 * s) + dx * s, hy + r * .2 + dy * s) for dx, dy in ((-9, -6), (9, -6), (11, 26), (-11, 26))], 0.18 * sg, hx + sg * (r + 3 * s), hy + r * .35)
            c.poly(pts, fill=HAIRC, out=OUT, w=OW)
        cap = arc(hx, hy + r * .05, r + 3 * s, 180, 360, 14) + [(hx + r * .75, hy - r * .15), (hx + r * .25, hy - r * .42), (hx - r * .2, hy - r * .2), (hx - r * .72, hy - r * .32)]
        c.poly(cap, fill=HAIRC, out=OUT, w=OW)

def person(c, x, fy, s, who, arms=((0, 0), (0, 0)), legs=(-4, 4), mouth='flat', look=(0, 0), eyes='open',
           lean=0.0, sweat=False, t=0.0, bob=0.0, show_legs=True, hand_fill=SKIN):
    shirt, pants, shoe = (NAVY, SLATE, WHITE) if who == 'lucas' else (MAG, PUR, MAROON)
    leg = 112 * s; th = 112 * s; hr = 50 * s
    a1, a2 = math.radians(legs[0]), math.radians(legs[1])
    hy = fy - leg * max(math.cos(a1), math.cos(a2)) + bob
    ty = hy - th; tx = x + lean * s
    tw_ = (23 if who == 'lucas' else 20) * s
    if show_legs:
        for a, sg in ((a1, -1), (a2, 1)):
            hx0 = x + sg * 13 * s
            fx = hx0 + leg * math.sin(a); fyy = hy + leg * math.cos(a)
            tube(c, [(hx0, hy - 8 * s), (fx, fyy - 6 * s)], 16 * s, pants)
            c.ell(fx + 8 * s, fyy - 2 * s, 23 * s, 10 * s, fill=shoe, out=OUT, w=4)
    c.rect(min(x, tx) - tw_, ty, max(x, tx) + tw_, hy + 6 * s, fill=shirt, out=OUT, w=OW, r=tw_)
    hands = []
    for i, (u, f) in enumerate(arms):
        sg = -1 if i == 0 else 1
        sx_, sy_ = tx + sg * (tw_ - 4 * s), ty + 22 * s
        u, f = math.radians(u), math.radians(f)
        e1 = (sx_ + 62 * s * math.sin(u), sy_ + 62 * s * math.cos(u))
        e2 = (e1[0] + 58 * s * math.sin(f), e1[1] + 58 * s * math.cos(f))
        tube(c, [(sx_, sy_), e1], 14 * s, shirt)
        tube(c, [e1, e2], 9 * s, SKIN)
        c.ell(e2[0], e2[1], 10 * s, fill=hand_fill, out=OUT, w=4)
        hands.append(e2)
    hcx, hcy = tx + lean * .3 * s, ty - hr + 14 * s
    c.ell(hcx, hcy, hr, fill=SKIN, out=OUT, w=OW)
    hair(c, who, hcx, hcy, hr, s)
    face(c, who, hcx, hcy, hr, s, mouth, look, eyes, t)
    if sweat: drops(c, hcx, hcy - 10 * s, s, 3, t)
    return dict(hands=hands, head=(hcx, hcy), hr=hr, top=ty, hip=hy)

def portrait(c, x, y, r=100, mouth='big', t=0.0, name='CARLA', pop=1.0, shake=0.0):
    if pop <= 0.02: return
    sx_ = shake * math.sin(t * 60); y += shake * .5 * math.cos(t * 50)
    R = r * pop
    c.ell(x + sx_, y, R, fill=PINK, out=OUT, w=OW)
    person_head = dict(x=x + sx_, y=y + 6 * pop, r=R * .78)
    hx, hy, hr = person_head['x'], person_head['y'], person_head['r']; s = hr / 50
    for sg in (-1, 1):
        pts = rotp([(hx + sg * (hr + 3 * s) + dx * s, hy + hr * .2 + dy * s) for dx, dy in ((-9, -6), (9, -6), (11, 26), (-11, 26))], 0.18 * sg, hx + sg * (hr + 3 * s), hy + hr * .35)
        c.poly(pts, fill=HAIRC, out=OUT, w=OW)
    c.ell(hx, hy, hr, fill=SKIN, out=OUT, w=OW)
    hair(c, 'carla', hx, hy, hr, s); face(c, 'carla', hx, hy, hr, s, mouth, (0, 0), 'wide', t)
    for sg in (-1, 1):
        txt(c, hx + sg * hr * 1.0, hy - hr * 1.12, '!', 46 * s, fill=RED, stroke=5)
    drops(c, hx, hy - 10, s, 3, t)
    tag(c, x, y + R + 26, name, 20, pop=pop)

# --------------------------------------------------------------- telas
def screen_code(c, x0, y0, x1, y1, t=0.0):
    cols = [(60, 220, 120), (60, 190, 240), (250, 210, 60), (60, 220, 120), (60, 190, 240), (250, 210, 60), (60, 220, 120)]
    for i, col in enumerate(cols):
        w = (x1 - x0) * (.35 + .5 * ((i * 37) % 10) / 10)
        yy = y0 + 18 + i * (y1 - y0 - 30) / 7
        c.line([(x0 + 14, yy), (x0 + 14 + w, yy)], fill=col, w=4)

def screen_sheet(c, x0, y0, x1, y1, hl=False):
    c.rect(x0, y0, x1, y0 + 16, fill=(40, 130, 80))
    c.rect(x0, y0 + 16, x1, y1, fill=(246, 248, 252))
    cw = (x1 - x0) / 4
    for r_ in range(5):
        yy = y0 + 22 + r_ * (y1 - y0 - 22) / 5
        c.line([(x0, yy), (x1, yy)], fill=(200, 206, 220), w=2)
        for k in range(4):
            if r_ == 0: c.line([(x0 + k * cw + 8, yy + 8), (x0 + k * cw + cw - 10, yy + 8)], fill=(60, 70, 90), w=4)
            else: c.line([(x0 + k * cw + 8, yy + 8), (x0 + k * cw + cw * (.4 + .12 * ((k + r_) % 3)), yy + 8)], fill=(150, 158, 180), w=3)
    for k in range(1, 4): c.line([(x0 + k * cw, y0 + 16), (x0 + k * cw, y1)], fill=(200, 206, 220), w=2)
