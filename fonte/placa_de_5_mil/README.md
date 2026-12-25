# Placa de R$ 5 mil rodando a 15 FPS?! (canal Bottleneck)
Short 9:16, 20 s, three.js renderizado quadro a quadro.

- `main.js`: cenas; `sets.js`: quarto, interior e traseira do PC; `parts.js`: Placa e Processador; `people.js`: Dono.
- `audio/`: falas, sincronia e mixagem (`extra.py` refaz as falas 4 e 7). A amostra de voz não é guardada aqui.
- Render: servir a pasta na porta 8768 e rodar `node render.cjs 1080 24 fr`.

Nota técnica: com o cabo na placa-mãe, o jogo só aparece se o processador tiver vídeo integrado. Os valores de FPS são ilustrativos.
Variável testada: peças do PC como personagens 3D.
