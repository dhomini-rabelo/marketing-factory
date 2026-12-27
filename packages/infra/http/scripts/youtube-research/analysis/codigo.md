# Livro de codigos

Os lotes a ler estao em `PASTA/lotes/` (saem de `preparar_lotes.py`).
Gravar: `python3 gravar.py --pasta PASTA arquivo.json` (`--so-validar` confere sem gravar). Tudo ou nada: um item errado
recusa o arquivo. Um arquivo = um `lote` inteiro; regravar o mesmo `lote` apaga o que ele tinha. Use como `lote` o nome do
arquivo lido (`transcricao-a`, `metadados-b`, `comentarios-a`, `canais-a`). Um video, mencao, comentario ou canal so pode estar num lote.

## Marca
A `key` de um concorrente de `PASTA/pesquisa.json`, ou `outra:{nome}` = qualquer outra marca ou produto. Escreva a marca certa mesmo que a legenda a tenha errado.

## videos (todos os campos; null so onde dito)
- `base`: `transcricao` = leu a fala; `metadados` = so titulo, descricao e tags.
- `no_tema`: 1 = o video E sobre o tema (um concorrente de `pesquisa.json`, a categoria ou o problema dela); 0 = nao e. `motivo_tema` sempre (ate 200).
- `autoria`: `oficial` = canal de um concorrente de `pesquisa.json`; `concorrente_da_categoria` = canal de outra empresa que vende produto da categoria; `terceiro` = o resto.
- `tipo`: `resenha` = avalia um produto; `tutorial` = ensina a fazer; `comparacao` = confronta 2 ou 3; `lista` = "as N melhores" (4 ou mais, ou ranking);
  `demonstracao` = mostra o produto funcionando sem avaliar nem ensinar passo a passo; `caso_de_uso` = fluxo de trabalho de alguem com a ferramenta;
  `noticia` = lancamento ou novidade; `depoimento` = relato de cliente/usuario; `institucional` = marca falando de si (empresa, evento, anuncio); `outro`.
  Desempate, na ordem: comparacao > lista > tutorial > resenha > caso_de_uso > demonstracao; vale o que o titulo promete.
- `marca_principal`: a de maior tempo; empate = a do titulo; lista sem destaque = null.
- `idioma_real`: 2 letras, o idioma falado (sem transcricao, o do titulo e descricao).
- `publico`: para quem fala (ate 120). `gancho`: como abre o video (ate 200; null so se `base`=`metadados`).
- `sinal_comercial`: `declarado` = diz que e patrocinado, publi ou parceria; `afiliado_ou_cupom` = link com codigo de indicacao ou cupom;
  `proprio_produto` = o canal vende o que mostra (oficial, concorrente, ou curso/servico proprio sobre a ferramenta); `nenhum_sinal` = nada disso no que foi lido.
  Desempate: proprio_produto (canal da empresa) > declarado > afiliado_ou_cupom. `sinal_trecho` obrigatorio em `declarado` e `afiliado_ou_cupom`; nos outros, trecho ou null.
  Link de afiliado de OUTRO produto tambem conta: e sinal do criador.
- `resumo`: ate 240.

## mencoes (uma por video e marca)
`tom`: `positivo` = recomenda; `negativo` = desaconselha; `misto` = pros e contras que pesam; `neutro` = cita ou ensina sem julgar. `veredito`: conclusao sobre a marca (ate 240).

## afirmacoes
`natureza`: `elogio` = ponto forte; `critica` = defeito de um produto; `dor` = problema da pessoa que motiva usar a ferramenta; `recurso_pedido` = falta algo desejado;
`preco` = valor, plano ou limite; `privacidade` = consentimento, bot na sala, dados, seguranca. Desempate: privacidade > preco > recurso_pedido > critica > elogio > dor.
`marca` pode ser null (dor geral). `tema` ate 60, curto e reutilizavel (ex.: `limite do plano gratis`, `demora no atendimento`). `afirmacao` ate 240.

## comentarios (chave `video_id` + `n`)
`natureza`: `pergunta` = quer saber algo; `objecao` = motivo para nao usar; `elogio` = ao produto ou ao video, com conteudo; `critica` = reclama do produto ou do video;
`pedido` = pede video, recurso ou ajuda; `relato_de_uso` = conta a propria experiencia. Desempate: relato_de_uso > objecao > critica > pedido > pergunta > elogio.
Pule spam e autopromocao. `marca` pode ser null. `tema` ate 60, `resumo` ate 240.

## canais
- `tipo_criador`: `resenhista_de_software` | `tutorial_geral` | `produtividade` | `ia_e_automacao` | `negocios_e_vendas` | `gestao_de_projetos` | `educacao` |
  `tecnologia_geral` | `empresa_da_categoria` (inclui os concorrentes de `pesquisa.json`) | `profissional_de_nicho` (advogado, medico, RH etc. falando ao proprio meio) | `outro`.
  Desempate: empresa_da_categoria > profissional_de_nicho > o assunto da maioria dos titulos.
- `nicho` ate 120. `mostra_o_rosto_ou_voz`: 1 = ha evidencia de que a pessoa aparece ou narra (ex.: "eu testei" na transcricao), 0 = evidencia de que nao, null = sem evidencia.
- `sinais_comerciais`: texto ate 240 ou null. `adequacao_projeto` (para o projeto de `pesquisa.json` abordar o criador): 0 = nao abordar (empresa, fora do tema); 1 = tema distante ou canal parado; 2 = tema proximo e ativo;
  3 = tema, idioma e publico batem, ativo, ja publica sobre a categoria. `motivo` ate 240.
- `evidencia_url`: video coletado desse canal (`https://www.youtube.com/watch?v=ID`) ou a pagina (`https://www.youtube.com/channel/ID`).

## Trecho
Copiado do titulo, descricao, tag, transcricao ou comentario DAQUELE video, minimo 8 caracteres, sem atravessar `[...]` nem juntar dois campos.
So caixa, acento e espaco sao ignorados: pontuacao e erros da legenda ficam como estao.

## Exemplo
Trocar pelo que foi lido; o `trecho` tem de existir no video.
```json
{"lote": "transcricao-a",
 "videos": [{"video_id": "XXXXXXXXXXX", "base": "transcricao", "no_tema": 1, "motivo_tema": "testa um produto da categoria",
   "autoria": "terceiro", "tipo": "resenha", "marca_principal": "outra:marca x", "idioma_real": "pt", "publico": "quem compara opcoes",
   "gancho": "promete mostrar se vale a pena", "sinal_comercial": "afiliado_ou_cupom",
   "sinal_trecho": "use o cupom ANA10", "resumo": "Resenha com demonstracao."}],
 "mencoes": [{"video_id": "XXXXXXXXXXX", "marca": "outra:marca x", "tom": "positivo", "veredito": "recomenda"}],
 "afirmacoes": [{"video_id": "XXXXXXXXXXX", "marca": "outra:marca x", "natureza": "preco", "tema": "preco",
   "afirmacao": "o plano pago compensa", "trecho": "vale cada centavo"}]}
```
Comentarios e canais seguem a mesma forma: `{"lote": "comentarios-a", "comentarios": [...]}`, `{"lote": "canais-a", "canais": [...]}`.

## Temas em grupos (opcional)
Depois de gravar tudo, `PASTA/temas.json` pode juntar temas parecidos:
`{"afirmacao": {"grupo": ["tema a", "tema b"]}, "comentario": {...}}`. Em `comentario`, os grupos `opinião sobre o vídeo` e
`pedido de material ou mais vídeos` sao contados a parte (falam do video, nao de produto). Depois rode
`python3 criar_views.py --pasta PASTA`.

## Temas dos vídeos
Classifica por assunto os vídeos com ficha e os vistos só nas buscas. Vem depois de `criar_views.py`: exige as tabelas `class_videos` e `oficiais`.

`python3 preparar_temas.py --pasta PASTA` gera `PASTA/lotes/temas-NN.md`. Cada item começa por `### id [A|B]`, com `OFICIAL` no fim quando o canal é de uma marca:
- `A`: vídeo com ficha, no tema, de terceiro ou de concorrente da categoria, fora dos canais oficiais.
- `B`: vídeo visto só no resultado das buscas.

A classificação inteira vai em um arquivo, `PASTA/temas-videos.json`:
```json
{"temas": [{"id": "conserto-de-cambio", "nome": "Conserto de câmbio", "recorte": "Regular ou trocar o câmbio."}],
 "videos": [{"id": "XXXXXXXXXXX", "tema": "conserto-de-cambio", "secundarios": [], "idioma": "pt", "origem": "B", "oficial": false}],
 "foraDoAssunto": [{"id": "YYYYYYYYYYY", "motivo": "fala de outro assunto"}]}
```
- `temas`: de 20 a 35, ou menos com amostra pequena. Tema é assunto ou tarefa, nunca uma marca sozinha. A ordem da lista é a ordem gravada.
  `id`: minúsculas sem acento, números e hífen, sem repetir. `nome` até 80; `recorte` até 240. Tema sem vídeo é aceito.
- `videos`: `tema` é o principal; `secundarios` (opcional) tem até 2, diferentes dele e entre si. `idioma` (`pt` | `en` | `outro`) é obrigatório em `B`; em `A` vale o `idioma_real` da ficha.
  `origem` e `oficial` são opcionais: se vierem, têm de bater com o banco.
- `foraDoAssunto`: `motivo` até 200.

Valide e depois grave:
`python3 gravar_temas.py --pasta PASTA PASTA/temas-videos.json [--so-validar]`

É tudo ou nada. Recusa: vídeo dos lotes que não está em `videos` nem em `foraDoAssunto`; vídeo fora dos lotes ou repetido; tema repetido ou inexistente; campo desconhecido; valor fora das regras acima.
Regravar substitui a classificação inteira.
