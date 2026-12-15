#!/usr/bin/env python3
"""Renderiza 'Técnico: um dia na vida' (9:16, boneco de palito). Uso: render.py [--preview t1 t2 ..] [--out arquivo.mp4]"""
import os, sys, json, math, subprocess, argparse
from multiprocessing import Pool
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audio, sfx, cenas2 as cenas
from estilo import *
from desenho import Cv

HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.join(HERE, 'work')
CAMS = {
 'hook': [(400, 520, 1.12), (470, 300, 1.6), (380, 540, 1.2)],
 'tomada': [(360, 640, 1.0), (360, 600, 1.1), (230, 720, 1.7), (560, 640, 1.35)],
 'antivirus': [(360, 640, 1.0), (560, 640, 1.2), (360, 560, 1.15), (360, 540, 1.8), (360, 540, 1.9)],
 'voar': [(360, 600, 1.2), (360, 580, 1.1), (560, 620, 1.35)],
 'ram': [(360, 640, 1.0), (520, 620, 1.3), (150, 640, 1.35), (360, 600, 1.1)],
 'rehook': [(360, 560, 1.25)],
 'coment': [(360, 640, 1.0), (360, 640, 1.0)],
 'aviao': [(360, 640, 1.0), (480, 560, 1.15), (360, 640, 1.5), (360, 640, 1.25), (520, 640, 1.3), (620, 540, 1.5), (360, 640, 1.0)],
 'limpa': [(300, 660, 1.3), (520, 620, 1.4), (360, 420, 1.2), (360, 640, 1.0)],
 'conta': [(500, 640, 1.2), (520, 560, 1.35), (200, 640, 1.25), (200, 620, 1.3), (200, 560, 1.2)],
 'loop': [(380, 540, 1.1), (380, 540, 1.2), (440, 400, 1.2)],
}
FN = {s: getattr(cenas, s) for s in CAMS}

TL = json.load(open(os.path.join(WORK, 'timeline.json')))
for s in TL['scenes']: s['dur'] = s['end'] - s['start']
CAPY = 1085

def scene_at(T):
    last = 0
    for i, s in enumerate(TL['scenes']):
        if s['start'] <= T: last = i
    return last

def camera(S, t):
    cams = CAMS[S['id']]; k = max(0, max([i for i, a in enumerate(S['ct']) if t >= a] or [0]))
    k = min(k, len(cams) - 1)
    cur = cams[k]; prev = cams[k - 1] if k > 0 else (cur[0], cur[1], cur[2] * 1.0)
    p = ease((t - S['ct'][k]) / 0.2) if k > 0 else 1.0
    cx, cy, z = [lerp(a, b, p) for a, b in zip(prev, cur)]
    z *= 1 + 0.035 * clamp(t / S['dur'])                    # empurrão lento
    z *= 1 + 0.06 * (1 - ease(t / 0.22))                    # corte com leve zoom-in no início
    return cx, cy, z

def shake(S, t):
    i = S['id']; a = 0.0
    if i == 'hook': a = 7 * max(0, 1 - t / 1.8)
    if i == 'aviao': a = 0.0 if t < S['ct'][1] else (1.5 + 8 * clamp((t - S['ct'][6] + 0.1) / 0.4) if t >= S['ct'][6] else 1.5 * clamp((t - S['ct'][1]) / 5))
    if i == 'antivirus' and t > S['ct'][4]: a = 3
    return a * math.sin(t * 83), a * math.cos(t * 71)

def frame(T):
    T = min(T, TL['total'] - 1e-3)
    S = TL['scenes'][scene_at(T)]; t = T - S['start']
    im = Image.new('RGB', (W * SS, H * SS), WALL); cx, cy, z = camera(S, t); sx, sy = shake(S, t)
    c = Cv(im, (cx, cy, z), (sx, sy))
    ft = Image.new('RGBA', im.size, (0, 0, 0, 0)); f = Cv(ft)
    FN[S['id']](c, f, t, S)
    tagline = S['id'] == 'conta' and t >= S['ct'][4]
    cur = None
    for a_, b_, w_, who in TL['words']:
        if a_ <= T < b_ + 0.07: cur = (a_, b_, w_, who)
    if tagline:
        for yy, text, col, base in ((975, 'Não paga por apertar,', (255, 255, 255), 62), (1050, 'paga por saber qual apertar.', (255, 222, 40), 54)):
            sz = base * (0.9 + 0.1 * ease((t - S['ct'][4]) / 0.2))
            while f.tw(text, sz) > 640: sz -= 2
            f.text(360, yy, text, sz, fill=col, stroke=8, sf=(0, 0, 0))
    elif cur:
        a_, b_, w_, who = cur; sz = 85 * (0.85 + 0.15 * ease((T - a_) / 0.09))
        while f.tw(w_, sz) > 650: sz -= 4
        f.text(360, CAPY, w_, sz, fill=(255, 222, 40) if who == 'c' else (255, 255, 255), stroke=8, sf=(0, 0, 0))
    im = im.convert('RGBA'); im.alpha_composite(ft)
    return im.convert('RGB').reduce(SS)

def fr_bytes(k): return frame(k / FPS).tobytes()
FPS = 30

def mix(total, silent, out, swell):
    sfx_path = os.path.join(WORK, 'sfx.wav'); a0, a1, z0, z1 = sfx.build(TL, sfx_path)
    music = os.path.join(WORK, 'music.wav'); audio.se.make_music(total + 0.5, music, 104)
    fc = ("[1:a]highpass=f=70,acompressor=threshold=-18dB:ratio=2.5,loudnorm=I=-14:TP=-1.5,aresample=44100,asplit[v][sc];"
          "[2:a]volume=0.55,aresample=44100[sx];"
          f"[3:a]volume='0.10*(1+1.6*between(t,{a0:.2f},{a1:.2f}))*(1-between(t,{z0:.3f},{z1:.3f})*clip(min((t-{z0:.3f})*25,({z1:.3f}-t)*25),0,1))':eval=frame[m];"
          "[m][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[duck];"
          "[v][sx][duck]amix=inputs=3:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95[a]")
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', silent, '-i', TL['voice'], '-i', sfx_path, '-i', music, '-filter_complex', fc,
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f"{total:.3f}", out], check=True)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--preview', nargs='*', type=float); ap.add_argument('--out', default=os.path.join(HERE, '..', 'saida', 'tecnico_um_dia_na_vida.mp4'))
    ap.add_argument('--keep', action='store_true'); a = ap.parse_args()
    if a.preview is not None:
        ts = a.preview or [s['start'] + min(s['ct'][-1] + 0.9, s['dur'] - 0.1) for s in TL['scenes']]
        fr = [frame(t).resize((360, 640)) for t in ts]; cols = 4; rows = math.ceil(len(fr) / cols)
        sheet = Image.new('RGB', (360 * cols, 640 * rows))
        for n, im in enumerate(fr): sheet.paste(im, ((n % cols) * 360, (n // cols) * 640))
        sheet.save(os.path.join(WORK, 'preview.png')); print('preview ok', [round(t, 1) for t in ts]); sys.exit()
    total = TL['total']; n = int(round(total * FPS)); silent = os.path.join(WORK, 'silent.mp4')
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', silent], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for k, b in enumerate(pool.imap(fr_bytes, range(n), chunksize=8)):
            p.stdin.write(b)
            if k % 240 == 0: print(f'quadro {k}/{n}', flush=True)
    p.stdin.close(); p.wait()
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    mix(total, silent, a.out, None); print('pronto:', a.out)
