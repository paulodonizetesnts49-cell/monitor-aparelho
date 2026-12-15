"""Efeitos sonoros sintetizados (44,1 kHz) e posicionamento por cena."""
import numpy as np, wave
SR = 44100
rs = np.random.RandomState(5)
def T(d): return np.arange(int(d * SR)) / SR
def noise(n): return rs.randn(n)
def lp(x, k):
    k = max(1, int(k)); return np.convolve(x, np.ones(k) / k, mode='same')

def hit(): t = T(0.5); return 0.9 * np.sin(2 * np.pi * (48 + 110 * np.exp(-t * 22)) * t) * np.exp(-t * 7) + 0.25 * noise(len(t)) * np.exp(-t * 60)
def boom(): t = T(1.0); return 0.8 * lp(noise(len(t)), 40) * np.exp(-t * 4) + 0.6 * np.sin(2 * np.pi * 55 * t) * np.exp(-t * 5)
def ring(d=1.2):
    t = T(d); on = ((t % 0.5) < 0.22).astype(float)
    return 0.35 * on * (np.sin(2 * np.pi * 1370 * t) + np.sin(2 * np.pi * 1240 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 22 * t))
def scratch(): t = T(0.38); f = 900 - 700 * t / 0.38; return 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) + 0.45 * lp(noise(len(t)), 3) * np.exp(-t * 6)
def whoosh(d=0.45): t = T(d); e = np.sin(np.pi * t / d) ** 2; return 2.0 * lp(noise(len(t)), 20) * e
def riser(d=2.0): t = T(d); f = 180 + 1500 * (t / d) ** 2; return (0.28 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * lp(noise(len(t)), 5) * (t / d)) * (t / d) ** 1.3
def honk():
    def b(d, f): t = T(d); return 0.5 * np.sign(np.sin(2 * np.pi * f * t * (1 - 0.12 * t / d))) * np.minimum(1, t / 0.01) * np.exp(-t * 4)
    return np.concatenate([b(0.2, 330), np.zeros(int(0.06 * SR)), b(0.4, 262)])
def ding(): t = T(1.0); return 0.5 * (np.sin(2 * np.pi * 1568 * t) + 0.4 * np.sin(2 * np.pi * 2352 * t)) * np.exp(-t * 4)
def pop(): t = T(0.12); return 0.6 * np.sin(2 * np.pi * (300 + 1200 * t / 0.12) * t) * np.exp(-t * 35)
def tssh():
    a = hit()[:int(0.18 * SR)]; b = 0.8 * hit()[:int(0.25 * SR)]
    t = T(0.6); c = 0.5 * noise(len(t)) * np.exp(-t * 7)
    out = np.zeros(int(1.1 * SR)); out[:len(a)] += a * 0.8; out[int(0.22 * SR):int(0.22 * SR) + len(b)] += b * 0.9; out[int(0.48 * SR):int(0.48 * SR) + len(c)] += c
    return out
def turbine(d=3.0, up=True):
    t = T(d); p = (t / d) if up else (1 - t / d)
    f = 70 + 520 * p ** 1.4
    s = 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(f * 2.03) / SR)
    return (s + 0.5 * lp(noise(len(t)), 4)) * (0.15 + 0.85 * p) * np.minimum(1, t / 0.1)
def alarm(d=1.8): t = T(d); on = ((t % 0.3) < 0.15); return 0.35 * on * np.sign(np.sin(2 * np.pi * (950 + 450 * ((t % 0.6) > 0.3)) * t))
def scrub(d=1.6): t = T(d); return 0.4 * lp(noise(len(t)), 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.05)
def gasp(): t = T(0.35); return 0.45 * lp(noise(len(t)), 8) * np.sin(np.pi * t / 0.35)
def click(): t = T(0.08); return 0.6 * noise(len(t)) * np.exp(-t * 90)
def thud(): t = T(0.3); return 0.7 * np.sin(2 * np.pi * (90 - 30 * t) * t) * np.exp(-t * 12)
def chime(): t = T(1.2); return 0.35 * sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (2.5 + i)) for i, f in enumerate((784, 988, 1175, 1568)))

def place(buf, x, at, vol=1.0):
    i = int(at * SR)
    if i < 0 or i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += vol * x[:n]

def build(tl, path):
    total = tl['total']; buf = np.zeros(int((total + 0.5) * SR))
    sc = {s['id']: s for s in tl['scenes']}
    def at(sid, kind, i=0, dt=0.0):
        s = sc[sid]
        if kind == 's': return s['start'] + i
        if kind == 'c': return s['start'] + s['ct'][i] + dt
        if kind == 'e': return s['start'] + s['ce'][i] + dt
    P = lambda x, a, v=1.0: place(buf, x, a, v)
    for s in tl['scenes']:
        if s['id'] not in ('hook', 'coment'): P(whoosh(0.28), s['start'] - 0.06, 0.25)
    P(ring(1.3), 0.0, 0.8); P(hit(), 0.0, 1.0); P(boom(), 0.05, 0.45)
    P(scratch(), at('tomada', 'c', 1, -0.05), 0.9); P(tssh(), at('tomada', 'e', 3, 0.1), 0.8); P(pop(), at('tomada', 'c', 2, 0.2), 0.9)
    P(pop(), at('antivirus', 'c', 2, 0.0)); P(whoosh(0.5), at('antivirus', 'c', 3, -0.1), 0.5)
    for i in range(3): P(hit(), at('antivirus', 'c', 4, i * 0.5 + 0.02), 0.9)
    P(whoosh(0.7), at('voar', 'c', 0, 0.1), 0.7); P(riser(1.4), at('voar', 'c', 1, -1.4), 0.8); P(hit(), at('voar', 'c', 1, 0.0), 0.9)
    P(ding(), at('voar', 'c', 1, 0.15), 0.9); P(chime(), at('voar', 'c', 2, 0.9), 0.5)
    P(pop(), at('ram', 'c', 1, 0.2)); P(click(), at('ram', 'c', 2, 0.0)); P(honk(), at('ram', 'e', 3, 0.12), 0.9)
    rh = sc['rehook']; z0, z1 = rh['end'] - 0.5, rh['end']      # silêncio seco de 0,5 s antes do corte
    P(riser(z0 - (rh['start'] + 0.1)), rh['start'] + 0.1, 0.9)
    for i in range(6): P(pop(), at('coment', 's', 0.1 + i * 0.55), 0.6)
    P(ding(), at('coment', 'e', 1, 0.2), 0.8)
    s8 = sc['aviao']; dur = s8['ct'][6] - s8['ct'][1]
    P(turbine(dur + 0.2, True), at('aviao', 'c', 1, 0.0), 0.8)
    P(pop(), at('aviao', 'c', 3, 0.2), 0.6); P(pop(), at('aviao', 'c', 4, 1.3), 0.6)
    P(hit(), at('aviao', 'c', 6, 0.0), 1.0); P(alarm(1.9), at('aviao', 'c', 6, 0.05), 0.9)
    s9 = sc['limpa']
    P(scrub(1.6), at('limpa', 'c', 0, 0.1), 0.7); P(turbine(s9['ct'][3] - 0.3, False), at('limpa', 's', 0.1), 0.6)
    P(pop(), at('limpa', 'c', 0, 1.6), 0.8); P(chime(), at('limpa', 'c', 1, 1.3), 0.55); P(thud(), at('limpa', 'c', 2, 1.9), 0.6)
    P(pop(), at('conta', 'c', 0, 0.3)); P(gasp(), at('conta', 'c', 1, -0.15), 0.7); P(hit(), at('conta', 'c', 4, 0.0), 1.0)
    P(ding(), at('conta', 'e', 4, 0.1), 0.7)
    P(ring(1.5), at('loop', 's', 0), 0.8); P(click(), at('loop', 'c', 1, 0.0), 0.8)
    buf = np.clip(buf, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf * 32767).astype(np.int16).tobytes())
    return sc['conta']['start'] + sc['conta']['ct'][4], sc['loop']['start'], z0, z1
