# Capitão Rojão (fonte do short)
1. `npm install`
2. `python3 -m http.server 8765` nesta pasta e abra http://localhost:8765 para a prévia.
3. `node render.cjs 1080 24 frames` gera os quadros; junte com o áudio pelo ffmpeg.

`audio/`: `gen.py` (voz, precisa de `ref.wav`), `tl.py` (sincronia), `mix.py` (música e efeitos).
A amostra de voz não está no repositório, de propósito.
