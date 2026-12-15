# Roteiro final (direção A, hook 1) com a correção da ordem dos dias.
# Cada fala: (texto legendado, quem fala 'n'=narrador 'c'=cliente, pausa antes (s), texto falado se diferente)
PRON = {'RAM': 'rãm', 'PC': 'pê cê', 'Cooler': 'Cúler', 'antivírus': 'antivírus'}

SCENES = [
 dict(id='hook', pre=0.05, post=0.25, chunks=[
   ('…explodiu!', 'c', 0, 'Explodiu!'),
   ('Segunda, oito da manhã.', 'n', 0.10),
   ('O cliente liga em pânico.', 'n', 0.05)]),
 dict(id='tomada', pre=0.0, post=0.45, chunks=[
   ('Chego lá.', 'n', 0),
   ('Não explodiu.', 'n', 0.15),
   ('Estava desligado da tomada.', 'n', 0.10),
   ('Eu não mexi em nada!', 'c', 0.25)]),
 dict(id='antivirus', pre=0.0, post=0.45, chunks=[
   ('Terça.', 'n', 0),
   ('Meu PC tá lento.', 'c', 0.1),
   ('Abro o gerenciador:', 'n', 0.15),
   ('quarenta e sete abas', 'n', 0.10),
   ('e três antivírus brigando entre si.', 'n', 0.10)]),
 dict(id='voar', pre=0.0, post=0.45, chunks=[
   ('Tirei dois.', 'n', 0.1),
   ('O PC voltou a voar.', 'n', 0.25),
   ('O cliente quase chorou de emoção.', 'n', 0.15)]),
 dict(id='ram', pre=0.0, post=0.65, chunks=[
   ('Quarta:', 'n', 0),
   ('Dá pra baixar mais memória RAM?', 'c', 0.1),
   ('Dá.', 'n', 0.35),
   ('Só que ela vem numa caixinha, não num link.', 'n', 0.20)]),
 dict(id='rehook', pre=0.35, post=0.55, chunks=[
   ('Mas nada se compara ao chamado de quinta.', 'n', 0)]),
 dict(id='coment', pre=0.1, post=0.6, chunks=[
   ('Comenta aí:', 'n', 0),
   ('qual foi a pior desculpa que você já ouviu?', 'n', 0.12)]),
 dict(id='aviao', pre=0.1, post=0.5, chunks=[
   ('Quinta:', 'n', 0),
   ('Meu PC faz barulho de avião.', 'c', 0.1),
   ('Abro e encontro poeira que parecia feltro.', 'n', 0.2),
   ('Cooler entupido,', 'n', 0.25),
   ('pasta térmica seca desde dois mil e dezenove.', 'n', 0.1),
   ('O processador?', 'n', 0.3),
   ('Noventa e oito graus.', 'n', 0.2)]),
 dict(id='limpa', pre=0.1, post=0.7, chunks=[
   ('Limpei, troquei a pasta.', 'n', 0),
   ('Noventa e oito virou cinquenta e cinco.', 'n', 0.25),
   ('O avião aterrissou.', 'n', 0.25),
   ('Silêncio total.', 'n', 0.45)]),
 dict(id='conta', pre=0.1, post=0.6, chunks=[
   ('O cliente olha a conta:', 'n', 0),
   ('Tudo isso só pra limpar?', 'c', 0.1),
   ('Eu respondo:', 'n', 0.25),
   ('você não paga por apertar o parafuso.', 'n', 0.3),
   ('Paga por saber qual apertar.', 'n', 0.35)]),
 dict(id='loop', pre=0.15, post=0.0, chunks=[
   ('Telefone toca.', 'n', 0),
   ('Atendo.', 'n', 0.25),
   ('Moço, o meu PC…', 'c', 0.25, 'Moço, o meu pê cê')]),
]

# Pausas extras (viram gags visuais + efeitos sonoros). Chave: (cena, fala) = pausa antes; (cena,'post') = pausa depois.
EXTRA = {
 (0, 1): 0.5, (0, 'post'): 0.2,
 (1, 1): 0.5, (1, 3): 0.3, (1, 'post'): 0.5,
 (2, 4): 0.3, (2, 'post'): 1.2,
 (3, 1): 0.4, (3, 'post'): 0.9,
 (4, 3): 0.2, (4, 'post'): 1.2,
 (5, 'post'): 0.9,
 (6, 'post'): 1.0,
 (7, 3): 0.6, (7, 5): 0.2, (7, 6): 0.4, (7, 'post'): 1.3,
 (8, 1): 0.3, (8, 3): 0.3, (8, 'post'): 1.2,
 (9, 4): 0.3, (9, 'post'): 1.4,
 (10, 2): 0.3,
}
SPEED = 0.85
