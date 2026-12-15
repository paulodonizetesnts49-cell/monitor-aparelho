"""As 11 cenas (uma por bloco do roteiro). Todas: f(c, f, t, S) -> c=mundo (câmera), f=quadro fixo (títulos)."""
import math, random
from desenho import *

TECH = CY; CLI = YE
def ci(S, t):
    k = -1
    for i, a in enumerate(S['ct']):
        if t >= a: k = i
    return k
def after(S, t, i, d=0.0): return t >= S['ct'][i] + d
def since(S, t, i): return t - S['ct'][i]
def pop(t, t0, d=0.28): return 0.0 if t < t0 else back((t - t0) / d)
def sw(t, f, a=1.0): return a * math.sin(t * f)

# ------------------------------------------------------------------ 1 · hook
def hook(c, f, t, S):
    flash = max(0, 1 - t / 0.5)
    c.rect(-100, -200, 900, 1500, fill=(255, 40, 70, int(110 * flash)))
    k = ci(S, t); sh = 5 * sw(t, 70)
    # telefone tocando
    px, py = 175 + sh, 610
    pts = rotp([(px - 45, py - 80), (px + 45, py - 80), (px + 45, py + 80), (px - 45, py + 80)], 0.12 * sw(t, 55), px, py)
    c.poly(pts, fill=(18, 26, 48), out=CY, w=6)
    c.rect(px - 32, py - 62, px + 32, py + 30, fill=(8, 10, 20), r=6)
    c.ell(px, py + 52, 9, out=CY, w=4)
    txt(c, px, py - 16, '📞' if False else '8:00', 26, fill=CY)
    for r in (62, 92, 122):
        if int(t * 8) % 3 >= (r - 62) // 30: neon(c, arc(px, py - 80, r, 215, 325), YE, 5, glow=False)
    # cliente em pânico
    g = 800
    figure(c, 505 + sh, g, 1.3, CLI, arms=((-150 + 14 * sw(t, 40), -175), (150 - 14 * sw(t, 40), 175)), legs=(-14, 14),
           mouth='big', kind='cli', lean=sw(t, 30) * 4, brows=1, w=7)
    ground(c, g + 4)
    # pensamento: PC explodindo
    for i, (bx, by, br) in enumerate(((560, 585, 9), (585, 535, 14), (530, 570, 0))):
        if br: c.ell(bx - 40, by - 70 - i * 18, br, fill=WH)
    sr = 90 + 8 * sw(t, 25)
    burst(c, 470, 395, sr, RD, 12, t * 1.2); burst(c, 470, 395, sr * .62, YE, 10, -t * 1.6, 0.6)
    txt(c, 470, 395, '💥' if False else '!!', 56, fill=(20, 24, 44))
    if k >= 1:
        p = pop(t, S['ct'][1])
        orect(c, 120, 360, 330, 430, CY, 4, 10, fill=(8, 12, 24))
        txt(c, 225, 395, 'SEG 08:00', 34 * p, fill=CY)
    title(f, 'PC EXPLODIU?!', t, -0.3, color=YE, shake=4 * max(0, 1 - t / 1.4))

# ------------------------------------------------------------------ 2 · tomada
def tomada(c, f, t, S):
    g = 800; k = ci(S, t)
    ground(c, g + 4)
    # mesa e PC (apagado)
    neon(c, [(260, 640), (620, 640)], CY, 5); neon(c, [(290, 640), (290, 800)], CY, 4, glow=False); neon(c, [(590, 640), (590, 800)], CY, 4, glow=False)
    monitor(c, 410, 545, 170, 110, CY, fill=(6, 8, 14)); pc_tower(c, 560, 550, 84, 160, CY, led=None)
    # cabo caindo até a tomada solta no chão
    cab = [(560, 632), (545, 700), (480, 760), (400, 786), (345, 792)]
    neon(c, cab, WH, 4, glow=False)
    pl = (335, 792)
    c.rect(pl[0] - 24, pl[1] - 14, pl[0] + 6, pl[1] + 14, fill=WH, r=4)
    neon(c, [(pl[0] - 24, pl[1] - 7), (pl[0] - 40, pl[1] - 7)], WH, 4, glow=False); neon(c, [(pl[0] - 24, pl[1] + 7), (pl[0] - 40, pl[1] + 7)], WH, 4, glow=False)
    # técnico chega andando
    wk = clamp(t / 1.1); tx = lerp(-60, 160, ease(wk)); st = sw(t, 14) * 18 * (1 if wk < 1 else 0)
    pointing = k >= 2
    arms = ((10, 20), (110, 140)) if pointing else ((-20 + st, -10), (20 - st, 10))
    figure(c, tx, g, 1.15, TECH, arms=arms, legs=(-st, st), mouth='flat' if k < 3 else 'worry', look=0.6 if pointing else 0, w=7)
    # cliente dando de ombros
    shrug = k >= 3
    figure(c, 640, g, 1.15, CLI, arms=((-95, -150), (95, 150)) if shrug else ((-10, 0), (10, 0)), legs=(-8, 8),
           mouth='o' if shrug else 'smile', kind='cli', look=-0.5, brows=-1 if shrug else 0, lean=0)
    if k == 2:   # seta piscando na tomada
        if int(t * 6) % 2 == 0:
            neon(c, [(335, 690), (335, 750)], RD, 7); neon(c, [(312, 726), (335, 752), (358, 726)], RD, 7)
    if k >= 3: bubble(c, 600, 460, '?!', 40, tail=(10, 50), pop=pop(t, S['ct'][3]))
    if 1 <= k <= 2: title(f, 'NÃO EXPLODIU', t, S['ct'][1], color=GR, y=215, size=70)
    if k >= 3: title(f, 'EU NÃO MEXI EM NADA', t, S['ct'][3], color=YE, y=225, size=72)

# ------------------------------------------------------------------ 3 · antivírus
SH = [(RD, 'A'), (GR, 'B'), (BL, 'C')]
def antivirus(c, f, t, S):
    g = 800; k = ci(S, t)
    ground(c, g + 4)
    mx, my = 360, 520
    monitor(c, mx, my, 480, 330, CY, fill=(8, 12, 24))
    c.rect(mx - 228, my - 158, mx + 228, my - 128, fill=(30, 44, 80), r=4)
    c.text(mx - 215, my - 143, 'Gerenciador de Tarefas', 17, fill=WH, anchor='lm')
    # abas (47)
    nab = int(47 * ease((t - S['ct'][3] + 0.1) / 1.0)) if k >= 3 else (0 if k < 2 else 6)
    nab = 47 if k >= 4 else nab
    for i in range(min(nab, 47)):
        r_, c_ = divmod(i, 16); x0 = mx - 222 + c_ * 27.8; y0 = my - 120 + r_ * 22
        c.rect(x0, y0, x0 + 24, y0 + 16, fill=(60, 90, 150) if (i % 3) else (40, 140, 160), r=3)
    # CPU 100%
    cpu = 1.0 if k >= 3 else 0.35 + 0.1 * sw(t, 5)
    c.rect(mx - 222, my + 50, mx + 222, my + 80, fill=(20, 28, 52), r=6)
    c.rect(mx - 222, my + 50, mx - 222 + 444 * cpu, my + 80, fill=RD if cpu > .9 else YE, r=6)
    c.text(mx - 215, my + 65, 'CPU %d%%' % int(cpu * 100), 18, fill=WH, anchor='lm')
    # escudos brigando
    if k >= 4:
        tt = since(S, t, 4)
        for i, (col, lab) in enumerate(SH):
            a = tt - i * 0.5
            if a < 0: continue
            pp = pop(t, S['ct'][4] + i * 0.5, 0.25)
            bx = mx + (i - 1) * 105 + 38 * sw(tt, 9 + i * 2) * min(1, a)
            by = my + 8 + 22 * sw(tt, 11 + i)
            shield(c, bx, by, 1.15 * pp, col, wob=0.25 * sw(tt, 10 + i))
        for i in range(3):   # faíscas dos choques
            if tt > 0.3 + i * 0.5 and (tt * 3) % 1 < 0.5:
                sx_ = mx + (i - 1) * 105 + 55
                burst(c, sx_, my + 8, 22, YE, 8, tt * 8)
    # personagens pequenos
    figure(c, 120, g, 0.8, TECH, arms=((8, 15), (60, 100)) if k >= 2 else ((-8, 0), (8, 0)), mouth='flat', w=7, look=0.8)
    figure(c, 620, g, 0.8, CLI, arms=((-8, 0), (8, 0)), mouth='worry', kind='cli', look=-0.8, w=7)
    if 1 <= k <= 2: bubble(c, 600, 585, 'TÁ LENTO!', 28, tail=(5, 45), pop=pop(t, S['ct'][1]))
    if k == 3: title(f, '47 ABAS', t, S['ct'][3], color=YE)
    if k >= 4: title(f, '3 ANTIVÍRUS', t, S['ct'][4], color=RD, shake=3)

# ------------------------------------------------------------------ 4 · voltou a voar
def voar(c, f, t, S):
    g = 800; k = ci(S, t)
    ground(c, g + 4)
    mx, my = 360, 520
    monitor(c, mx, my, 480, 330, CY, fill=(8, 12, 24))
    bounce = 0.0 if k < 1 else 10 * abs(sw(t * 1.0, 9)) * max(0, 1 - since(S, t, 1) / 1.2)
    c.rect(mx - 228, my - 158, mx + 228, my - 128, fill=(30, 44, 80), r=4)
    c.text(mx - 215, my - 143, 'Gerenciador de Tarefas', 17, fill=WH, anchor='lm')
    # dois escudos "X" saem voando, um fica
    for i, (col, lab) in enumerate(SH):
        if i == 2:
            shield(c, mx + 105, my, 1.15, col)
            continue
        p = clamp((t - (S['ct'][0] + 0.15 + i * 0.35)) / 0.6)
        if p <= 0: shield(c, mx + (i - 1) * 105, my, 1.15, col)
        else:
            sx_ = mx + (i - 1) * 105 + (i * 2 - 1) * 520 * p * p; sy_ = my - 380 * p + 600 * p * p * 0
            shield(c, sx_, sy_, 1.15, col, wob=p * 5)
            if p < 1: neon(c, [(sx_ - 30, sy_ - 30), (sx_ + 30, sy_ + 30)], RD, 8); neon(c, [(sx_ + 30, sy_ - 30), (sx_ - 30, sy_ + 30)], RD, 8)
    cpu = 1.0 - 0.88 * ease((t - S['ct'][0] - 0.8) / 0.9)
    c.rect(mx - 222, my + 50, mx + 222, my + 80, fill=(20, 28, 52), r=6)
    c.rect(mx - 222, my + 50, mx - 222 + 444 * max(cpu, 0.02), my + 80, fill=GR if cpu < .5 else (RD if cpu > .9 else YE), r=6)
    c.text(mx - 215, my + 65, 'CPU %d%%' % int(cpu * 100), 18, fill=WH, anchor='lm')
    if k >= 1:  # linhas de velocidade
        rs = random.Random(int(t * 24))
        for _ in range(14):
            yy = rs.randint(260, 760); xx = rs.randint(-100, 700); ln = rs.randint(80, 220)
            c.line([(xx, yy), (xx + ln, yy)], fill=WH + (70,), w=3)
    cry = k >= 2
    figure(c, 120, g, 0.85, TECH, arms=((10, 20), (150, 175)) if k >= 2 else ((-8, 0), (8, 0)), mouth='smile', w=7, look=0.8)   # joinha
    figure(c, 620, g, 0.9, CLI, arms=((-60, -100), (60, 100)) if cry else ((-8, 0), (8, 0)), mouth='laugh' if cry else 'worry',
           kind='cli', look=-0.5, w=7, tears=1.0 if cry else 0.0, t=t)
    title(f, 'VOLTOU A VOAR', t, S['ct'][1], color=GR)

# ------------------------------------------------------------------ 5 · RAM
def ram_box(c, x, y, s=1.0, glow=1.0):
    orect(c, x - 70 * s, y - 38 * s, x + 70 * s, y + 38 * s, YE, 5, 8, fill=(24, 30, 52))
    for i in range(4): c.rect(x - 52 * s + i * 28 * s, y - 20 * s, x - 34 * s + i * 28 * s, y - 2 * s, fill=(10, 14, 24), out=YE, w=2, r=2)
    c.text(x, y + 20 * s, 'RAM', 22 * s, fill=YE)
    for i in range(10): c.rect(x - 62 * s + i * 12.5 * s, y + 32 * s, x - 56 * s + i * 12.5 * s, y + 42 * s, fill=OR)

def ram(c, f, t, S):
    g = 800; k = ci(S, t)
    ground(c, g + 4)
    monitor(c, 330, 520, 300, 200, CY, fill=(8, 12, 24))
    # barra de download que nunca chega
    if k >= 1:
        p = ease((t - S['ct'][1]) / 1.6) * 0.62
        c.rect(210, 560, 450, 584, fill=(30, 44, 80), r=8); c.rect(210, 560, 210 + 240 * p, 584, fill=GR, r=8)
        c.text(330, 520, 'BAIXANDO RAM...', 24, fill=WH)
        c.text(330, 600, '%d%%' % int(p * 100), 18, fill=WH)
        if k >= 2: neon(c, [(260, 470), (400, 570)], RD, 9); neon(c, [(400, 470), (260, 570)], RD, 9)
    figure(c, 600, g, 1.0, CLI, arms=((-8, 0), (95, 120)) if k >= 1 else ((-8, 0), (8, 0)), mouth='o' if k >= 1 else 'smile', kind='cli', look=-0.7, w=7)
    if k >= 1 and k < 3: bubble(c, 585, 540, 'BAIXA AÍ?', 26, tail=(0, 40), pop=pop(t, S['ct'][1]))
    nod = 4 * sw(t, 12) if 2 <= k < 3 else 0
    holding = k >= 2
    fg = figure(c, 140, g, 1.0, TECH, arms=((10, 20), (60, 110)) if holding else ((-8, 0), (8, 0)), mouth='smile' if k >= 2 else 'flat', w=7, look=0.6, lean=nod)
    if holding:
        hx, hy = fg['hands'][1]
        ram_box(c, hx + 10, hy - 20 - 60 * (1 - ease(since(S, t, 2) / 0.4)), 0.9 + 0.1 * sw(t, 6))
    if k >= 3:   # link riscado vs caixinha
        p = pop(t, S['ct'][3] + 0.3)
        txt(c, 360, 700, 'www.ram.com', 32 * p, fill=BL)
        if p > 0.5: neon(c, [(230, 700), (490, 700)], RD, 6)
    title(f, 'BAIXAR RAM?', t, S['ct'][1], color=YE)

# ------------------------------------------------------------------ 6 · rehook
def rehook(c, f, t, S):
    c.rect(-100, -200, 900, 1500, fill=(4, 6, 14, 150 + int(60 * ease(t / 1.0))))
    cone = [(330, 60), (390, 60), (600, 810), (120, 810)]
    c.poly(cone, fill=(255, 255, 255, 26))
    ground(c, 804, GY)
    figure(c, 360, 800, 1.45, TECH, arms=((8, 14), (-8, -14)), mouth='flat', look=0.0, brows=1, w=7)
    title(f, 'O PIOR AINDA VEM', t, 0.5, color=RD, shake=2.5 * (1 if t > 1.0 else 0.3))

# ------------------------------------------------------------------ 7 · gatilho de comentário
EXC = ['NÃO MEXI EM NADA', 'FOI SOZINHO', 'ONTEM FUNCIONAVA', 'FOI O VIZINHO', 'O GATO PISOU', 'TÁ ASSOMBRADO']
def coment(c, f, t, S):
    for i, e in enumerate(EXC):
        t0 = i * 0.55; p = pop(t, t0, 0.3)
        if p <= 0: continue
        x = 360 + (-130 if i % 2 == 0 else 130) + 14 * sw(t, 2 + i)
        y = 360 + i * 78 - 22 * clamp((t - t0) / 1.5)
        bubble(c, x, y, e, 30, tail=(0, 0), pop=p, fill=(255, 235, 150) if i % 2 else (255, 255, 255))
    # balão de comentário + seta
    q = pop(t, S['ct'][1] + 0.1)
    if q > 0:
        orect(c, 240, 790, 480, 862, CY, 5, 20, fill=(10, 16, 32))
        txt(c, 360, 826, 'COMENTA', 38 * q, fill=CY)
        yb = 8 * abs(sw(t, 6))
        neon(c, [(360, 872 + yb), (360, 896 + yb)], YE, 7); neon(c, [(342, 884 + yb), (360, 900 + yb), (378, 884 + yb)], YE, 7)
    title(f, 'PIOR DESCULPA?', t, 0.05, color=YE)

# ------------------------------------------------------------------ 8 · barulho de avião
random.seed(3)
DUST = [(random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(10, 26)) for _ in range(46)]
def case_open(c, cx=360, cy=560, dust=0.0, fan_ang=0.0, shake=0.0):
    ox = shake * sw(fan_ang, 40)
    orect(c, cx - 170 + ox, cy - 220, cx + 170 + ox, cy + 220, CY, 5, 14, fill=(14, 20, 38))
    fan(c, cx + ox, cy - 90, 92, fan_ang)
    c.rect(cx - 60 + ox, cy + 60, cx + 60 + ox, cy + 160, fill=(34, 44, 72), out=GY, w=4, r=6)
    for i in range(6): neon(c, [(cx - 52 + ox, cy + 70 + i * 14), (cx + 52 + ox, cy + 70 + i * 14)], GY, 3, glow=False)
    n = int(len(DUST) * dust)
    for i in range(n):
        dx, dy, r = DUST[i]
        c.ell(cx + ox + dx * 140, cy + dy * 190 + 20, r * (0.6 + 0.4 * dust), fill=(150, 150, 140, 190))

def aviao(c, f, t, S):
    g = 800; k = ci(S, t)
    ground(c, g + 4)
    temp = lerp(38, 82, clamp(t / S['ct'][6])) if k < 6 else lerp(82, 98, ease(since(S, t, 6) / 0.5))
    dust = clamp((t - S['ct'][2]) / 2.2)
    fa = t * (6 + 20 * clamp(t / S['ct'][6]))
    case_open(c, 395, 560, dust, fa, shake=(1.0 + 4 * clamp((temp - 60) / 38)) if k >= 1 else 0.5)
    # avião decolando de dentro do gabinete
    if k >= 1:
        p = clamp((t - S['ct'][1]) / 5.0)
        px = 395 + 250 * math.sin(p * 5.5) * p; py = 560 - 400 * p * (1 - 0.4 * p) + 20 * math.sin(p * 9)
        plane(c, px, py, 1.1, -0.35 + 0.5 * math.cos(p * 5.5))
    thermo(c, 60, 300, 740, temp)
    c.text(60, 822, '°C', 26, fill=WH)
    if k >= 4:
        p = pop(t, S['ct'][4] + 1.3)
        if p > 0: txt(c, 395, 735, '2019', 60 * p, fill=OR, stroke=7)
    ear = k >= 1 and k < 6
    figure(c, 655, g, 0.85, CLI, arms=((-170, -160), (170, 160)) if ear else ((-8, 0), (8, 0)), mouth='big' if ear else 'o', kind='cli', look=-0.7, w=7, brows=1)
    figure(c, 160, g, 0.8, TECH, arms=((10, 20), (60, 100)) if k >= 2 else ((-8, 0), (8, 0)), mouth='flat', w=7, look=0.8)
    if k >= 1 and k < 3: bubble(c, 590, 520, 'BARULHO!', 26, tail=(25, 45), pop=pop(t, S['ct'][1]))
    if k >= 6:
        title(f, '98 °C', t, S['ct'][6], color=RD, y=235, size=130, shake=6)
        if int(t * 5) % 2 == 0: c.rect(-100, -200, 900, 1500, fill=(255, 30, 50, 60))
    elif k >= 2: title(f, ['POEIRA DE FELTRO', 'COOLER ENTUPIDO', 'PASTA SECA', 'E O PROCESSADOR?'][k - 2], t, S['ct'][k], color=YE, size=62)

# ------------------------------------------------------------------ 9 · limpeza
def limpa(c, f, t, S):
    g = 800; k = ci(S, t)
    ground(c, g + 4)
    temp = 98 if k < 1 else lerp(98, 55, ease(since(S, t, 1) / 1.6))
    spin = 6 + 24 * clamp(1 - (temp - 55) / 43) if k < 3 else lerp(8, 0, clamp(since(S, t, 3) / 0.6))
    ang = t * (30 if k < 1 else (10 if k < 3 else 0)) * 1.0
    dust = 1.0 - clamp((t - S['ct'][0] - 0.2) / 1.4)
    case_open(c, 395, 560, dust, ang, shake=0.6 if k < 2 else 0.0)
    # técnico limpando com escova
    br = 40 * sw(t, 16) if k == 0 else 0
    fg = figure(c, 160, g, 0.9, TECH, arms=((20, 50), (70 + br * .5, 100 + br)) if k == 0 else (((10, 20), (150, 175)) if k >= 3 else ((10, 20), (60, 100))),
                mouth='smile', w=7, look=0.8)
    if k == 0:
        rs = random.Random(int(t * 20))
        for _ in range(10): c.ell(300 + rs.randint(-20, 180), 480 + rs.randint(-80, 160), rs.randint(4, 9), fill=(160, 160, 150, 200))
    # pasta nova
    if t > S['ct'][0] + 1.6: c.ell(395, 640, 16, 11, fill=(220, 235, 255))
    thermo(c, 60, 300, 740, temp)
    c.text(60, 822, '°C', 26, fill=WH)
    # avião pousando em cima do gabinete
    if k >= 2:
        p = ease(since(S, t, 2) / 2.2)
        px = lerp(120, 395, p); py = lerp(220, 318, p) - 80 * math.sin(p * math.pi)
        if k < 3 or since(S, t, 3) < 0.5: plane(c, px, py, 1.0, 0.2 * (1 - p))
    if k >= 3:   # silêncio: alto-falante cortado
        sx_, sy_ = 600, 560
        c.poly([(sx_ - 40, sy_ - 14), (sx_ - 18, sy_ - 14), (sx_ + 6, sy_ - 38), (sx_ + 6, sy_ + 38), (sx_ - 18, sy_ + 14), (sx_ - 40, sy_ + 14)], fill=WH)
        neon(c, [(sx_ - 52, sy_ - 50), (sx_ + 40, sy_ + 50)], RD, 8)
    figure(c, 655, g, 0.85, CLI, arms=((-8, 0), (8, 0)), mouth='smile' if k >= 1 else 'o', kind='cli', look=-0.6, w=7)
    if k < 1: title(f, 'LIMPEZA + PASTA', t, S['ct'][0] + 0.1, color=CY, size=66)
    elif k == 1: title(f, '98 °C → 55 °C', t, S['ct'][1], color=GR, size=70)
    elif k == 2: title(f, 'O AVIÃO POUSOU', t, S['ct'][2], color=YE, size=66)
    else: title(f, 'SILÊNCIO', t, S['ct'][3], color=CY, size=96)

# ------------------------------------------------------------------ 10 · conta
def conta(c, f, t, S):
    g = 800; k = ci(S, t)
    ground(c, g + 4)
    # cliente com a conta
    shock = k >= 1
    fg = figure(c, 590, g, 1.1, CLI, arms=((-8, 0), (30, 20)) if False else ((-5, 5), (70, 150)), mouth='big' if shock else 'o', kind='cli', look=-0.5, w=7, brows=1 if shock else 0)
    hx, hy = fg['hands'][1]
    pr = pop(t, S['ct'][0], 0.3)
    c.rect(hx - 80 * pr, hy - 150 * pr, hx + 10, hy + 20, fill=(250, 244, 220), out=GY, w=3, r=4) if pr > 0.05 else None
    for i in range(5): c.rect(hx - 68, hy - 130 + i * 26, hx - 10 - (i % 2) * 20, hy - 120 + i * 26, fill=GY) if pr > 0.8 else None
    if pr > 0.8: c.text(hx - 38, hy + 4, 'R$ ???', 22, fill=(40, 20, 20))
    if 1 <= k <= 2: bubble(c, 505, 330, 'SÓ PRA LIMPAR?!', 28, tail=(50, 45), pop=pop(t, S['ct'][1]))
    # técnico calmo, parafuso na mão
    calm = k >= 2
    fg2 = figure(c, 190, g, 1.1, TECH, arms=((10, 20), (60, 100)) if k < 3 else ((10, 20), (110, 170)), mouth='smile', w=7, look=0.6)
    hx2, hy2 = fg2['hands'][1]
    if k >= 3:
        c.rect(hx2 - 5, hy2 - 8, hx2 + 5, hy2 + 50, fill=YE, r=2); c.rect(hx2 - 3, hy2 - 38, hx2 + 3, hy2 - 8, fill=GY)
    # lâmpada
    if k >= 4:
        p = pop(t, S['ct'][4] + 0.1)
        bx, by = fg2['head'][0], fg2['head'][1] - 100
        c.ell(bx, by, 52 * p, fill=YE + (50,))
        oell(c, bx, by, 30 * p, 30 * p, YE, 5, fill=(255, 240, 160))
        for a in range(0, 360, 45): neon(c, [(bx + 44 * p * math.cos(math.radians(a)), by + 44 * p * math.sin(math.radians(a))), (bx + 62 * p * math.cos(math.radians(a)), by + 62 * p * math.sin(math.radians(a)))], YE, 4, glow=False)
        title(f, 'PAGA POR SABER', t, S['ct'][4], color=YE, size=84, shake=1.5)

# ------------------------------------------------------------------ 11 · loop
def loop(c, f, t, S):
    g = 800; k = ci(S, t)
    ground(c, g + 4)
    ring = k < 1 or (k == 1 and since(S, t, 1) < 0.3)
    px, py = 470 + (6 * sw(t, 60) if ring else 0), 560
    if k < 1:
        figure(c, 250, g, 1.2, TECH, arms=((10, 20), (60, 100)), mouth='flat', w=7, look=0.6, lean=0)
    else:
        fg = figure(c, 250, g, 1.2, TECH, arms=((10, 20), (150, 165)), mouth='smile', w=7, look=0.4)
        hx_, hy_ = fg['hands'][1]
        c.poly(rotp([(hx_ - 9, hy_ - 30), (hx_ + 9, hy_ - 30), (hx_ + 9, hy_ + 22), (hx_ - 9, hy_ + 22)], 0.25, hx_, hy_), fill=(18, 26, 48), out=CY, w=3.5)
    pts = [(px - 38, py - 70), (px + 38, py - 70), (px + 38, py + 70), (px - 38, py + 70)]
    if k < 1 or (k == 1 and since(S, t, 1) < 0.3):
        c.poly(rotp(pts, 0.15 * sw(t, 60), px, py), fill=(18, 26, 48), out=CY, w=6)
        c.rect(px - 27, py - 52, px + 27, py + 24, fill=(8, 10, 20), r=6)
        for r in (62, 92, 122):
            if int(t * 8) % 3 >= (r - 62) // 30: neon(c, arc(px, py - 70, r, 215, 325), YE, 5, glow=False)
    if k >= 2:
        bubble(c, 470, 400, 'MOÇO, O MEU PC…', 34, tail=(-70, 70), pop=pop(t, S['ct'][2]))
