"""As 11 cenas no estilo 'Monitor Desligado'. f(c, f, t, S): c = mundo (câmera), f = quadro fixo (avisos no topo)."""
import math, random
from estilo import *

def ci(S, t):
    k = -1
    for i, a in enumerate(S['ct']):
        if t >= a: k = i
    return k
def since(S, t, i): return t - S['ct'][i]
def pop(t, t0, d=0.28): return 0.0 if t < t0 else back((t - t0) / d)
def sw(t, f, a=1.0): return a * math.sin(t * f)
FY = 860

# ------------------------------------------------------------------ peças compostas
def shield_icon(c, x, y, s, col, wob=0.0, angry=False):
    pts = [(-30, -36), (30, -36), (34, 8), (0, 42), (-34, 8)]
    pts = rotp([(x + px * s, y + py * s) for px, py in pts], wob, x, y)
    c.poly(pts, fill=col, out=OUT, w=4)
    for sg in (-1, 1):
        c.ell(x + sg * 11 * s, y - 8 * s, 7 * s, fill=WHITE, out=OUT, w=2.5); c.ell(x + sg * 11 * s + 1, y - 7 * s, 3 * s, fill=OUT)
    c.line([(x - 18 * s, y - 20 * s), (x - 4 * s, y - 15 * s)], fill=OUT, w=3.5) if angry else None
    c.line([(x + 18 * s, y - 20 * s), (x + 4 * s, y - 15 * s)], fill=OUT, w=3.5) if angry else None
    c.line([(x - 9 * s, y + 14 * s), (x + 9 * s, y + 14 * s)], fill=OUT, w=3.5)

def station(c, t, screen=None, ring=GREEN, spin=0.0, glow=True, plugged=True, tower_on=True, led=ORNG, hour=8):
    room(c, FY); clock(c, 290, 230, h=hour); metas(c, 610, 200)
    ty = desk(c, 360, FY, 330, 190)
    monitor(c, 360, ty - 126, 300, 190, screen, led=led)
    plant(c, 496, ty)
    power_strip(c, 160, FY - 2, plugged)
    if plugged: tube(c, [(300, FY - 14), (255, FY - 12), (206, FY - 12)], 5, (60, 62, 80), ow=3)
    else:
        tube(c, [(300, FY - 14), (262, FY - 6), (232, FY - 8)], 5, (60, 62, 80), ow=3)
        box(c, 214, FY - 16, 236, FY, WHITE, r=3, ow=3)
        c.line([(214, FY - 11), (205, FY - 11)], fill=OUT, w=3); c.line([(214, FY - 5), (205, FY - 5)], fill=OUT, w=3)
    tower(c, 360, FY - 2, 120, 150, ring, spin, glow, on=tower_on)
    return ty

def keyboard_desk(c, x, y, w=150): box(c, x - w / 2, y - 12, x + w / 2, y, (70, 76, 96), r=5, ow=4)

def plane(c, x, y, s, ang):
    parts = [([(-34, 0), (-24, -8), (30, -6), (46, 0), (30, 6), (-24, 8)], WHITE), ([(-4, 0), (-18, -40), (-6, -40), (14, 0)], (205, 210, 225)),
             ([(-34, 0), (-44, -18), (-36, -18), (-24, 0)], BLUEF)]
    for pts, f in parts:
        c.poly(rotp([(x + px * s, y + py * s * .6) for px, py in pts], ang, x, y), fill=f, out=OUT, w=3.5)
    c.ell(x + 20 * s, y, 4 * s, fill=BLUEF, out=OUT, w=2)

def thermo(c, x, y0, y1, val, vmax=110):
    col = RED if val >= 85 else (ORNG if val >= 65 else GREEN)
    box(c, x - 13, y0, x + 13, y1, WHITE, r=13, ow=4)
    fh = (y1 - y0 - 14) * clamp(val / vmax)
    c.rect(x - 7, y1 - 7 - fh, x + 7, y1 - 7, fill=col, r=7)
    c.ell(x, y1 + 18, 24, fill=col, out=OUT, w=4)
    for k in range(5):
        yy = y1 - 8 - (y1 - y0 - 14) * k / 4
        c.line([(x + 18, yy), (x + 30, yy)], fill=OUT, w=3)

def dust_puffs(c, cx, cy, amount, seed=3, spread=(60, 70)):
    rs = random.Random(seed)
    for i in range(int(14 * amount)):
        px = cx + rs.uniform(-1, 1) * spread[0]; py = cy + rs.uniform(-1, 1) * spread[1]; r = rs.uniform(8, 16)
        c.ell(px, py, r, fill=(168, 168, 158), out=OUT, w=3)

def open_tower(c, x, fy, spin, dust, ring, w=150, h=180):
    box(c, x - w / 2, fy - h, x + w / 2, fy, DARK, r=10)
    c.rect(x - w / 2 + 10, fy - h + 10, x + w / 2 - 10, fy - 10, fill=(30, 33, 46))
    fx, fyy, fr = x, fy - h * .62, w * .30
    c.ell(fx, fyy, fr + 7, fill=ring, out=OUT, w=4); c.ell(fx, fyy, fr, fill=(40, 44, 58))
    for k in range(7):
        a = spin + k * 2 * math.pi / 7
        c.poly([(fx, fyy), (fx + fr * .95 * math.cos(a - .38), fyy + fr * .95 * math.sin(a - .38)), (fx + fr * .95 * math.cos(a + .2), fyy + fr * .95 * math.sin(a + .2))], fill=(196, 202, 218), out=OUT, w=2)
    c.ell(fx, fyy, fr * .14, fill=GREY, out=OUT, w=2)
    hx0, hy0 = x - 44, fy - 92
    box(c, hx0, hy0, hx0 + 88, hy0 + 66, (150, 156, 176), r=4, ow=4)
    for i in range(6): c.line([(hx0 + 8, hy0 + 10 + i * 9), (hx0 + 80, hy0 + 10 + i * 9)], fill=OUT, w=2.5)
    if dust > 0: dust_puffs(c, x, fy - h * .5, dust, spread=(w * .38, h * .38))

# ------------------------------------------------------------------ 1 · hook
def opening_set(c, t, k_phone_ring, lucas_phone, lucas_mouth='flat', eyes='open'):
    room(c, FY); sign(c, 24, 80); clock(c, 400, 170, h=8); metas(c, 640, 140)
    arms = ((-40, 38), (40, -38)) if not lucas_phone else ((-40, 38), (28, 160))
    pl = person(c, 300, 790, 1.1, 'lucas', arms=arms, mouth=lucas_mouth, eyes=eyes, look=(0, .4), t=t)
    ty = 690
    desk_row(c, FY, -700, 1500, ty)
    monitor(c, 110, ty - 120, 240, 160, lambda cc, a, b, d, e: screen_code(cc, a, b, d, e), led=ORNG)
    keyboard_desk(c, 300, ty)
    mug(c, 575, ty, t)
    if lucas_phone:
        hx, hy = pl['hands'][1]
        box(c, hx - 14, hy - 40, hx + 14, hy + 22, (20, 22, 34), r=6, ow=4)
    return ty

def hook(c, f, t, S):
    k = ci(S, t); ty = 690
    lifted = k >= 2
    opening_set(c, t, True, lifted, 'flat', 'open')
    if not lifted:
        sh = 4 * sw(t, 55)
        box(c, 410 + sh, ty - 70, 448 + sh, ty, (20, 22, 34), r=6, ow=4)
        for r in (30, 50): c.line(arc(429 + sh, ty - 80, r, 215, 325, 8), fill=YEL, w=5) if int(t * 8) % 3 else None
    if k != 1: portrait(c, 560, 400, 100, 'big', t, pop=pop(t, -0.2) if k < 1 else pop(t, S['ct'][2], .25), shake=5 * max(0, 1 - t / 2.4))
    if k == 1: tag(c, 400, 250, 'SEG · 08:00', 22, pop=pop(t, S['ct'][1]))
    toast(f, 360, 150, 'PC EXPLODIU?!', 'warn', pop=pop(t, -0.3), sz=34)

# ------------------------------------------------------------------ 2 · tomada
def tomada(c, f, t, S):
    k = ci(S, t)
    station(c, t, None, ring=(90, 96, 110), glow=False, plugged=False, tower_on=False, led=(130, 80, 40))
    wk = clamp(t / 1.1); lx = lerp(-130, 130, ease(wk)); st = sw(t, 14) * 14 * (1 if wk < 1 else 0)
    pointing = k >= 2
    person(c, lx, FY, 1.15, 'lucas', arms=((-10, 10), (90, 120)) if pointing else ((-12 + st, 4), (12 - st, -4)),
           legs=(-st, st), mouth='talk' if k in (0, 1, 2) else 'flat', look=(.7, .3), t=t)
    shrug = k >= 3
    person(c, 590, FY, 1.15, 'carla', arms=((-95, -150), (95, 150)) if shrug else ((-150, -170), (150, 170)),
           mouth='o' if shrug else 'worry', eyes='wide', sweat=True, look=(-.6, 0), t=t)
    if k == 2 and int(t * 6) % 2 == 0:
        c.line([(215, FY - 95), (215, FY - 45)], fill=RED, w=8); c.poly([(195, FY - 52), (215, FY - 26), (235, FY - 52)], fill=RED, out=OUT, w=3)
    if k >= 3: speech(c, 560, 470, 'Eu não mexi em nada!', 26, tail=(10, 50), pop=pop(t, S['ct'][3]))
    if 1 <= k <= 2: chip(f, 360, 150, 'NÃO EXPLODIU', pop=pop(t, S['ct'][1]), sz=38)
    if k >= 3: toast(f, 360, 150, 'EU NÃO MEXI EM NADA', 'x', pop=pop(t, S['ct'][3]), sz=28)

# ------------------------------------------------------------------ 3 · antivírus
SHCOL = [(RED), (GREEN), (BLUEF)]
def antivirus(c, f, t, S):
    k = ci(S, t)
    nab = 47 if k >= 4 else (int(47 * ease((t - S['ct'][3] + 0.1) / 1.0)) if k >= 3 else (6 if k >= 2 else 0))
    cpu = 1.0 if k >= 3 else 0.3 + 0.1 * sw(t, 5)
    tt4 = since(S, t, 4) if k >= 4 else -1
    def scr(cc, x0, y0, x1, y1):
        cc.rect(x0, y0, x1, y0 + 14, fill=(70, 80, 110)); txt(cc, x0 + 6, y0 + 7, 'Gerenciador de Tarefas', 9, fill=WHITE, anchor='lm')
        cc.rect(x0, y0 + 14, x1, y1, fill=(238, 242, 250))
        cw = (x1 - x0 - 16) / 16
        for i in range(min(nab, 47)):
            r_, c_ = divmod(i, 16)
            cc.rect(x0 + 8 + c_ * cw, y0 + 20 + r_ * 13, x0 + 8 + c_ * cw + cw - 3, y0 + 30 + r_ * 13, fill=(110, 150, 220) if i % 3 else (80, 190, 200), out=OUT, w=1.2, r=2)
        by = y1 - 22
        cc.rect(x0 + 8, by, x1 - 8, by + 14, fill=(205, 210, 225), out=OUT, w=1.5, r=4)
        cc.rect(x0 + 8, by, x0 + 8 + (x1 - x0 - 16) * cpu, by + 14, fill=RED if cpu > .9 else YEL, out=OUT, w=1.5, r=4)
        txt(cc, x0 + 12, by - 8, 'CPU %d%%' % int(cpu * 100), 9, fill=OUT, anchor='lm')
        if tt4 >= 0:
            for i in range(3):
                a = tt4 - i * 0.5
                if a < 0: continue
                bx = (x0 + x1) / 2 + (i - 1) * 50 + 20 * sw(tt4, 9 + i * 2) * min(1, a)
                shield_icon(cc, bx, y0 + 76 + 10 * sw(tt4, 11 + i), .62 * min(1, a * 5), SHCOL[i], 0.22 * sw(tt4, 10 + i), True)
    ring = RED if k >= 3 else GREEN
    station(c, t, scr, ring=ring, spin=t * (4 + 26 * (k >= 3)), led=ORNG)
    person(c, 90, FY, 1.15, 'lucas', arms=((-10, 10), (70, 110)) if k >= 2 else ((-10, 10), (10, -10)), mouth='flat', look=(.8, 0), t=t)
    person(c, 610, FY, 1.15, 'carla', arms=((-60, -120), (60, 20)) if 1 <= k <= 2 else ((-8, 8), (8, -8)), mouth='talk' if k == 1 else 'worry', sweat=True, look=(-.8, 0), t=t)
    if k == 1: speech(c, 590, 470, 'Meu PC tá lento.', 26, tail=(5, 50), pop=pop(t, S['ct'][1]))
    if k == 3: toast(f, 360, 150, '47 ABAS', 'warn', pop=pop(t, S['ct'][3]), sz=34)
    if k >= 4: toast(f, 360, 150, '3 ANTIVÍRUS', 'x', pop=pop(t, S['ct'][4]), sz=34)

# ------------------------------------------------------------------ 4 · voltou a voar
def voar(c, f, t, S):
    k = ci(S, t)
    cpu = 1.0 - 0.88 * ease((t - S['ct'][0] - 0.8) / 0.9)
    def scr(cc, x0, y0, x1, y1):
        cc.rect(x0, y0, x1, y0 + 14, fill=(70, 80, 110)); txt(cc, x0 + 6, y0 + 7, 'Gerenciador de Tarefas', 9, fill=WHITE, anchor='lm')
        cc.rect(x0, y0 + 14, x1, y1, fill=(238, 242, 250))
        for i in range(3):
            p = clamp((t - (S['ct'][0] + 0.15 + i * 0.35)) / 0.6)
            if i == 2: shield_icon(cc, (x0 + x1) / 2, y0 + 76, .62, SHCOL[2]); continue
            if p < 1: shield_icon(cc, (x0 + x1) / 2 + (i - 1) * 50 + (i * 2 - 1) * 400 * p * p, y0 + 76 - 150 * p, .62, SHCOL[i], p * 5)
        by = y1 - 22
        cc.rect(x0 + 8, by, x1 - 8, by + 14, fill=(205, 210, 225), out=OUT, w=1.5, r=4)
        cc.rect(x0 + 8, by, x0 + 8 + (x1 - x0 - 16) * max(cpu, .03), by + 14, fill=GREEN if cpu < .5 else (RED if cpu > .9 else YEL), out=OUT, w=1.5, r=4)
        txt(cc, x0 + 12, by - 8, 'CPU %d%%' % int(cpu * 100), 9, fill=OUT, anchor='lm')
    station(c, t, scr, ring=GREEN if cpu < .6 else RED, spin=t * (30 if k >= 1 else 14))
    if k >= 1:
        rs = random.Random(int(t * 24))
        for _ in range(10):
            yy = rs.randint(260, 800); xx = rs.randint(-100, 700); ln = rs.randint(70, 180)
            c.line([(xx, yy), (xx + ln, yy)], fill=(255, 255, 255, 140), w=4)
    happy = k >= 2
    person(c, 95, FY, 1.15, 'lucas', arms=((-10, 10), (150, 170)) if happy else ((-10, 10), (10, -10)), mouth='smile', look=(.7, 0), eyes='closed' if False else 'open', t=t)
    pc = person(c, 610, FY, 1.15, 'carla', arms=((-70, -130), (70, 130)) if happy else ((-8, 8), (8, -8)), mouth='laugh' if happy else 'worry', eyes='open', sweat=not happy, look=(-.6, 0), t=t)
    if happy:   # lágrimas de emoção: nascem nos olhos e escorrem pelo rosto
        hx, hy = pc['head']; hr = pc['hr']; sc = hr / 50
        for sg in (-1, 1):
            ex, ey = hx + sg * hr * .38, hy + hr * .02 + 12 * sc
            for j in range(3):
                p = (t * 1.8 + j / 3 + (0.17 if sg > 0 else 0)) % 1.0
                px = ex + sg * (4 + p * 14) * sc; py = ey + p * 62 * sc; r = (1 - .35 * p) * sc
                c.poly([(px, py - 11 * r), (px + 7 * r, py + 3 * r), (px, py + 10 * r), (px - 7 * r, py + 3 * r)], fill=WATER, out=OUT, w=2)
    if k >= 1: chip(f, 360, 150, 'VOLTOU A VOAR', pop=pop(t, S['ct'][1]), sz=40)

# ------------------------------------------------------------------ 5 · RAM
def ram_stick(c, x, y, s=1.0, ang=0.0):
    pts = rotp([(x - 62 * s, y - 16 * s), (x + 62 * s, y - 16 * s), (x + 62 * s, y + 16 * s), (x - 62 * s, y + 16 * s)], ang, x, y)
    c.poly(pts, fill=(40, 150, 90), out=OUT, w=4)
    for i in range(4):
        cx_ = x - 42 * s + i * 28 * s
        cp = rotp([(cx_ - 10 * s, y - 10 * s), (cx_ + 10 * s, y - 10 * s), (cx_ + 10 * s, y + 6 * s), (cx_ - 10 * s, y + 6 * s)], ang, x, y)
        c.poly(cp, fill=(30, 32, 44), out=OUT, w=2.5)
    for i in range(12):
        gx = x - 56 * s + i * 10 * s
        gp = rotp([(gx, y + 11 * s), (gx + 6 * s, y + 11 * s), (gx + 6 * s, y + 18 * s), (gx, y + 18 * s)], ang, x, y)
        c.poly(gp, fill=YEL)
    txt(c, x, y - 2 * s, 'RAM', 14 * s, fill=WHITE) if abs(ang) < .01 else None

def ram(c, f, t, S):
    k = ci(S, t)
    p = ease((t - S['ct'][1]) / 1.6) * 0.62 if k >= 1 else 0
    def scr(cc, x0, y0, x1, y1):
        cc.rect(x0, y0, x1, y1, fill=(238, 242, 250))
        txt(cc, (x0 + x1) / 2, y0 + 30, 'BAIXANDO RAM...', 13, fill=OUT)
        cc.rect(x0 + 20, y0 + 56, x1 - 20, y0 + 74, fill=(205, 210, 225), out=OUT, w=2, r=6)
        cc.rect(x0 + 20, y0 + 56, x0 + 20 + (x1 - x0 - 40) * p, y0 + 74, fill=GREEN, out=OUT, w=2, r=6)
        txt(cc, (x0 + x1) / 2, y0 + 92, '%d%%' % int(p * 100), 12, fill=OUT)
        if k >= 2: cc.line([(x0 + 40, y0 + 10), (x1 - 40, y1 - 10)], fill=RED, w=9); cc.line([(x1 - 40, y0 + 10), (x0 + 40, y1 - 10)], fill=RED, w=9)
    station(c, t, scr, ring=GREEN, spin=t * 8)
    nod = 4 * sw(t, 12) if 2 <= k < 3 else 0
    hold = k >= 2
    pl = person(c, 100, FY, 1.15, 'lucas', arms=((-10, 10), (50, 130)) if hold else ((-10, 10), (10, -10)), mouth='smile' if hold else 'flat', look=(.7, 0), lean=nod, t=t)
    if hold:
        hx, hy = pl['hands'][1]
        ram_stick(c, hx + 30, hy - 34 - 70 * (1 - ease(since(S, t, 2) / 0.4)), 0.9, 0.0)
    person(c, 610, FY, 1.15, 'carla', arms=((-8, 8), (110, 130)) if k >= 1 else ((-8, 8), (8, -8)), mouth='talk' if k == 1 else ('o' if k >= 2 else 'smile'), look=(-.8, 0), t=t)
    if k == 1: speech(c, 585, 470, 'Dá pra baixar mais RAM?', 24, tail=(5, 50), pop=pop(t, S['ct'][1]))
    if k >= 3:
        q = pop(t, S['ct'][3] + .3)
        tag(c, 360, 770, 'www.ram.com', 22, pop=q)
        if q > .5: c.line([(260, 770), (460, 770)], fill=RED, w=5)
    if k >= 1: toast(f, 360, 150, 'BAIXAR RAM?', 'warn', pop=pop(t, S['ct'][1]), sz=34)

# ------------------------------------------------------------------ 6 · rehook
def rehook(c, f, t, S):
    d = .55 + .15 * ease(t / 1.0)
    station(c, t, None, ring=GREEN, spin=t * 8)
    c.rect(-900, -900, 1700, 2400, fill=(8, 10, 22, int(255 * d)))
    c.poly([(330, 120), (400, 120), (650, FY), (80, FY)], fill=(255, 255, 255, 34))
    person(c, 360, FY, 1.45, 'lucas', arms=((-6, 8), (6, -8)), mouth='flat', look=(0, .1), t=t)
    if t > .5: toast(f, 360, 150, 'O PIOR AINDA VEM', 'warn', pop=pop(t, .5), sz=36)

# ------------------------------------------------------------------ 7 · gatilho de comentário
EXC = ['Não mexi em nada', 'Foi sozinho', 'Ontem funcionava', 'Foi o vizinho', 'O gato pisou', 'Tá assombrado']
def coment(c, f, t, S):
    station(c, t, None, ring=GREEN, spin=t * 8)
    person(c, 95, FY, 1.15, 'lucas', arms=((-10, 10), (10, -10)), mouth='smile', look=(.8, 0), t=t)
    person(c, 610, FY, 1.15, 'carla', arms=((-40, 100), (40, -100)), mouth='talk', sweat=True, look=(-.8, 0), t=t)
    for i, e in enumerate(EXC):
        t0 = i * .55; p = pop(t, t0, .3)
        if p <= 0: continue
        x = 360 + (-120 if i % 2 == 0 else 120) + 8 * sw(t, 2 + i)
        y = 330 + i * 72 - 14 * clamp((t - t0) / 1.5)
        speech(c, x, y, e, 26, tail=(0, 0), pop=p, fill=WHITE if i % 2 else (255, 244, 200))
    q = pop(t, S['ct'][1] + .1)
    if q > 0:
        tag(c, 360, 905, 'COMENTA', 30, pop=q, fill=YEL)
        yb = 6 * abs(sw(t, 6)); c.line([(360, 940 + yb), (360, 968 + yb)], fill=OUT, w=12); c.line([(360, 940 + yb), (360, 968 + yb)], fill=YEL, w=6)
        c.poly([(340, 962 + yb), (360, 984 + yb), (380, 962 + yb)], fill=YEL, out=OUT, w=4)
    toast(f, 360, 150, 'PIOR DESCULPA?', 'warn', pop=pop(t, .05), sz=34)

# ------------------------------------------------------------------ 8 · barulho de avião
def aviao(c, f, t, S):
    k = ci(S, t)
    temp = lerp(38, 82, clamp(t / S['ct'][6])) if k < 6 else lerp(82, 98, ease(since(S, t, 6) / 0.5))
    dust = clamp((t - S['ct'][2]) / 2.2)
    hot = clamp((temp - 55) / 43)
    ring = RED if temp > 75 else (ORNG if temp > 60 else GREEN)
    room(c, FY); clock(c, 290, 230, h=8); metas(c, 610, 200)
    ty = desk(c, 360, FY, 330, 190)
    monitor(c, 360, ty - 126, 300, 190, None); plant(c, 496, ty)
    ox = (1 + 4 * hot) * sw(t, 70) * (1 if k >= 1 else .3)
    open_tower(c, 360 + ox, FY - 2, t * (6 + 20 * clamp(t / S['ct'][6])), dust, ring)
    if k >= 1:
        p = clamp((t - S['ct'][1]) / 5.0)
        px = 360 + 240 * math.sin(p * 5.5) * p; py = 640 - 420 * p * (1 - .4 * p) + 20 * math.sin(p * 9)
        plane(c, px, py, 1.15, -.35 + .5 * math.cos(p * 5.5))
    thermo(c, 672, 300, 760, temp)
    c.text(672, 842, '°C', 24, fill=OUT)
    ear = 1 <= k < 6
    person(c, 120, FY, 1.15, 'lucas', arms=((-10, 10), (60, 110)) if k >= 2 else ((-10, 10), (10, -10)), mouth='flat', look=(.8, 0), t=t)
    person(c, 540, FY, 1.15, 'carla', arms=((-155, -175), (155, 175)) if ear else ((-8, 8), (8, -8)), mouth='big' if ear else 'o', eyes='closed' if ear else 'wide', sweat=True, look=(-.6, 0), t=t)
    if k == 1: speech(c, 520, 440, 'Meu PC faz barulho de avião.', 22, tail=(10, 50), pop=pop(t, S['ct'][1]))
    if k >= 4:
        q = pop(t, S['ct'][4] + 1.3)
        if q > 0: tag(c, 360, 560, '2019', 28, pop=q, fill=YEL)
    if k >= 6:
        toast(f, 360, 150, '98 °C', 'warn', pop=pop(t, S['ct'][6]), sz=44, fill=(255, 226, 226))
    elif k >= 2: toast(f, 360, 150, ['POEIRA DE FELTRO', 'COOLER ENTUPIDO', 'PASTA SECA', 'E O PROCESSADOR?'][k - 2], 'warn', pop=pop(t, S['ct'][k]), sz=30)

# ------------------------------------------------------------------ 9 · limpeza
def limpa(c, f, t, S):
    k = ci(S, t)
    temp = 98 if k < 1 else lerp(98, 55, ease(since(S, t, 1) / 1.6))
    ring = RED if temp > 75 else (ORNG if temp > 60 else GREEN)
    dust = 1.0 - clamp((t - S['ct'][0] - .2) / 1.4)
    room(c, FY); clock(c, 290, 230, h=8); metas(c, 610, 200)
    ty = desk(c, 360, FY, 330, 190)
    monitor(c, 360, ty - 126, 300, 190, None); plant(c, 496, ty)
    spin = t * (30 if k < 1 else (10 if k < 3 else 0)) if k < 3 else 0
    open_tower(c, 360, FY - 2, spin, dust, ring)
    if t > S['ct'][0] + 1.6: c.ell(360, FY - 128, 12, 8, fill=WHITE, out=OUT, w=2.5)
    br = 40 * sw(t, 16) if k == 0 else 0
    person(c, 120, FY, 1.15, 'lucas', arms=((-10, 10), (70 + br * .5, 100 + br)) if k == 0 else ((-10, 10), (10, -10)), mouth='smile', look=(.8, 0), t=t)
    if k == 0:
        rs = random.Random(int(t * 20))
        for _ in range(8): c.ell(300 + rs.randint(-20, 120), 600 + rs.randint(-60, 150), rs.randint(5, 10), fill=(168, 168, 158), out=OUT, w=2.5)
    thermo(c, 672, 300, 760, temp); c.text(672, 842, '°C', 24, fill=OUT)
    if k >= 2:
        p = ease(since(S, t, 2) / 2.2)
        px = lerp(120, 560, p); py = lerp(240, ty - 34, p) - 80 * math.sin(p * math.pi)
        plane(c, px, py, 1.0, 0.25 * (1 - p))
    person(c, 545, FY, 1.15, 'carla', arms=((-8, 8), (8, -8)), mouth='smile' if k >= 1 else 'o', eyes='closed' if k >= 3 else 'open', look=(-.6, 0), t=t)
    if k < 1: toast(f, 360, 150, 'LIMPEZA + PASTA', 'check', pop=pop(t, S['ct'][0] + .1), sz=32)
    elif k == 1: chip(f, 360, 150, '98 °C >> 55 °C', pop=pop(t, S['ct'][1]), sz=40)
    elif k == 2: toast(f, 360, 150, 'O AVIÃO POUSOU', 'check', pop=pop(t, S['ct'][2]), sz=32)
    else: toast(f, 360, 150, 'SILÊNCIO', 'check', pop=pop(t, S['ct'][3]), sz=40)

# ------------------------------------------------------------------ 10 · conta
def screwdriver(c, x, y, s=1.0, ang=0.0):
    pts = rotp([(x - 6 * s, y - 14 * s), (x + 6 * s, y - 14 * s), (x + 6 * s, y + 40 * s), (x - 6 * s, y + 40 * s)], ang, x, y)
    c.poly(pts, fill=YEL, out=OUT, w=3.5)
    sh = rotp([(x - 2.5 * s, y - 46 * s), (x + 2.5 * s, y - 46 * s), (x + 2.5 * s, y - 14 * s), (x - 2.5 * s, y - 14 * s)], ang, x, y)
    c.poly(sh, fill=GREY, out=OUT, w=3)

def conta(c, f, t, S):
    k = ci(S, t)
    room(c, FY); clock(c, 290, 230, h=8); metas(c, 610, 200)
    shock = k >= 1
    pc = person(c, 560, FY, 1.2, 'carla', arms=((-6, 8), (60, 150)), mouth='big' if shock else 'o', eyes='wide', sweat=shock, look=(-.6, 0), t=t)
    hx, hy = pc['hands'][1]
    pr = pop(t, S['ct'][0], .3)
    if pr > .05:
        box(c, hx - 78 * pr, hy - 150 * pr, hx + 12, hy + 14, (252, 248, 232), r=3, ow=4)
        if pr > .8:
            for i in range(5): c.line([(hx - 62, hy - 128 + i * 24), (hx - 12 - (i % 2) * 20, hy - 128 + i * 24)], fill=GREY, w=4)
            txt(c, hx - 34, hy - 6, 'R$ ???', 20, fill=RED)
    pl = person(c, 160, FY, 1.2, 'lucas', arms=((-10, 10), (10, -10)) if k < 3 else ((-10, 10), (110, 170)), mouth='smile', look=(.6, 0), t=t)
    if k >= 3:
        hx2, hy2 = pl['hands'][1]; screwdriver(c, hx2, hy2 - 24, 1.0, 0.1)
    if 1 <= k <= 2: speech(c, 520, 380, 'Tudo isso só pra limpar?', 26, tail=(30, 50), pop=pop(t, S['ct'][1]))
    if k >= 4:
        p = pop(t, S['ct'][4] + .1); bx, by = pl['head'][0], pl['head'][1] - 130
        c.ell(bx, by, 40 * p, fill=(255, 240, 150, 120))
        circ(c, bx, by, 26 * p, (255, 236, 130), 4)
        box(c, bx - 9 * p, by + 22 * p, bx + 9 * p, by + 40 * p, GREY, r=3, ow=3.5)
        for a in range(0, 360, 45): c.line([(bx + 38 * p * math.cos(math.radians(a)), by + 38 * p * math.sin(math.radians(a))), (bx + 54 * p * math.cos(math.radians(a)), by + 54 * p * math.sin(math.radians(a)))], fill=OUT, w=4)

# ------------------------------------------------------------------ 11 · loop
def loop(c, f, t, S):
    k = ci(S, t); ty = 690
    lifted = k >= 1
    opening_set(c, t, True, lifted, 'smile' if k >= 1 else 'flat', 'open')
    if not lifted:
        sh = 4 * sw(t, 55)
        box(c, 410 + sh, ty - 70, 448 + sh, ty, (20, 22, 34), r=6, ow=4)
        for r in (30, 50): c.line(arc(429 + sh, ty - 80, r, 215, 325, 8), fill=YEL, w=5) if int(t * 8) % 3 else None
    if k >= 1: portrait(c, 560, 360, 100, 'talk', t, pop=pop(t, S['ct'][1], .3))
    if k >= 2: speech(c, 440, 190, 'Moço, o meu PC…', 28, tail=(80, 70), pop=pop(t, S['ct'][2]))
