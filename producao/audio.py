"""Voz (Piper) + linha do tempo. Gera work/timeline.json e work/voice.wav."""
import os, sys, json, wave, glob
import numpy as np
SK = glob.glob('/root/.claude/plugins/synced/*/short-explicativo-animado/skills/short-explicativo-animado/scripts')[0]
sys.path.insert(0, SK)
import short_engine as se
from roteiro import SCENES, PRON, EXTRA, SPEED

def pitch(x, f):  # sobe o tom (e acelera) por reamostragem: voz do cliente
    n = int(len(x) / f)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x.astype(np.float32)).astype(np.int16)

def build(work, speed=SPEED, extra=EXTRA):
    os.makedirs(work, exist_ok=True)
    v = se.Voice({'engine': 'piper', 'speed': speed})
    assert v.engine == 'piper', 'Piper indisponível'
    sr = v.sr; extra = extra or {}
    chunks_audio = {}
    t = 0.0; scenes = []; words = []; parts = []
    def add_sil(sec):
        nonlocal t
        parts.append(np.zeros(int(sec * sr), dtype=np.int16)); t += sec
    for si, S in enumerate(SCENES):
        st = t; add_sil(S['pre']); ct = []; ce = []
        for ci, ch in enumerate(S['chunks']):
            txt, who, pause = ch[0], ch[1], ch[2]
            say = ch[3] if len(ch) > 3 else txt
            for k, val in PRON.items(): say = say.replace(k, val)
            add_sil(pause + extra.get((si, ci), 0.0))
            d = v.synth(say)
            if who == 'c': d = pitch(d, 1.16)
            dur = len(d) / sr
            ct.append(t - st); ce.append(t - st + dur)
            ws = txt.split(); wts = np.array([len(x) + 2.0 + (4 if x[-1] in ',.:?!…' else 0) for x in ws]); wts = wts / wts.sum() * dur
            tt = t
            for x, wd in zip(ws, wts): words.append((tt, tt + wd, x, who)); tt += wd
            parts.append(d); t += dur
        add_sil(S['post'] + extra.get((si, 'post'), 0.0))
        scenes.append(dict(id=S['id'], start=st, end=t, ct=ct, ce=ce))
    full = np.concatenate(parts)
    path = os.path.join(work, 'voice.wav')
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(full.tobytes())
    tl = dict(total=t, scenes=scenes, words=words, voice=path)
    json.dump(tl, open(os.path.join(work, 'timeline.json'), 'w'), ensure_ascii=False)
    return tl

if __name__ == '__main__':
    tl = build(sys.argv[1] if len(sys.argv) > 1 else 'work')
    print('total %.2f s' % tl['total'])
    for s in tl['scenes']: print('%-10s %6.2f -> %6.2f (%.1f s)  chunks %s' % (s['id'], s['start'], s['end'], s['end'] - s['start'], [round(x, 2) for x in s['ct']]))
