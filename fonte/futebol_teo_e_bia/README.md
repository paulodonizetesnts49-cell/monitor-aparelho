# Futebol feminino já foi proibido: Téo e Bia (fonte do short)
1. `npm install`
2. `python3 -m http.server 8766` nesta pasta e abra http://localhost:8766 para a prévia.
3. `node render.cjs 1080 24 frames` gera os quadros; junte com o áudio pelo ffmpeg.

`people.js` tem os apresentadores Téo e Bia, reutilizáveis em outros vídeos. `field.js` tem o estádio e os objetos.
`audio/`: `gen.py` (voz do Téo, precisa de `ref.wav`), `bia.py` (voz da Bia), `tl.py` (sincronia), `mix.py` (música e efeitos).
A amostra de voz não está no repositório, de propósito.
