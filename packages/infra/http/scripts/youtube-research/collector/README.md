# Coletor da pesquisa do YouTube

Faz a pesquisa do YouTube de um projeto a partir de um `pesquisa.json`: monta o plano de buscas, coleta com o
yt-dlp (buscas, sugestões, canais, vídeos, transcrições e comentários) em um SQLite e prepara o material para a
análise, feita por um agente com os scripts de `../analysis/`.

A coleta automática contraria os termos de uso do YouTube. Quem decide iniciá-la é a pessoa: o `gerar_plano.py`
não usa rede, então mostre o plano e a pasta e pare até ela dizer para continuar.

## Preparar

Os comandos partem da raiz do repositório. Python 3.10. Só a coleta (`coletor.py`) precisa do venv.

```bash
Y=packages/infra/http/scripts/youtube-research
python3 -m venv .venv && .venv/bin/pip install -r $Y/collector/requirements.txt
```

## `pesquisa.json`

Exemplo completo em `docs/pesquisa-youtube/exemplo-cally/pesquisa.json`. Chave desconhecida é recusada, com o
caminho do campo.

```
project      {id, name}
homeMarket   {name, language (ex.: "pt-BR"), currency}
competitors  [{key [a-z0-9]+, name (igual ao do projeto), channel "UC…"|"@handle"|null, patterns {mention, strong?, extra?}}]
topic        {subject, tool?, context?, homonym?}          expressões regulares
searches     {pt?|en?: {brand? (com "{name}"), category?, month?, year?, channels?, suggestions?}}   ao menos uma em category
otherBrands? {nome classificado sem "outra:" e com espaço no lugar de "_": nome exibido}
```

Só existem buscas em `pt` e `en`, e só vídeos nesses dois idiomas são selecionados.

## Comandos, na ordem

```bash
python3 $Y/collector/gerar_plano.py caminho/pesquisa.json       # sem rede: cria a pasta P e mostra as buscas
.venv/bin/python $Y/collector/coletor.py --pasta P buscar
.venv/bin/python $Y/collector/coletor.py --pasta P sugestoes
.venv/bin/python $Y/collector/coletor.py --pasta P canais       # canais dos concorrentes
python3 $Y/collector/selecionar.py --pasta P
.venv/bin/python $Y/collector/coletor.py --pasta P videos
.venv/bin/python $Y/collector/coletor.py --pasta P canais       # canais de terceiros selecionados
.venv/bin/python $Y/collector/coletor.py --pasta P comentarios
python3 $Y/collector/registro.py --pasta P                      # JSON com o resumo da coleta
python3 $Y/analysis/preparar_lotes.py --pasta P
python3 $Y/analysis/gravar.py --pasta P arquivo.json            # formato em ../analysis/codigo.md
python3 $Y/analysis/criar_views.py --pasta P                    # depois de classificar
python3 $Y/analysis/preparar_temas.py --pasta P                 # depois de criar_views.py
python3 $Y/analysis/gravar_temas.py --pasta P P/temas-videos.json   # formato em ../analysis/codigo.md
```

- `--teto` e `--max-min` vão antes do subcomando: `coletor.py --pasta P --teto videos=50 videos`.
- `coletor.py --pasta P status` mostra os contadores.
- Para só validar um arquivo de classificação, a opção vem depois do arquivo:
  `gravar.py --pasta P arquivo.json --so-validar`. Antes do arquivo, falha. No `gravar_temas.py`, `--so-validar`
  vale em qualquer posição.

A pasta `P` é `docs/pesquisa-youtube/coletas/{projectId}/{data}/` e guarda `pesquisa.json`, `plano-buscas.json`,
`plano-sugestoes.json`, `pesquisa.sqlite`, `lotes/*.md` (os de temas são `lotes/temas-*.md`), `temas.json` e
`temas-videos.json`.

`temas.json` é opcional e escrito pelo agente, para juntar temas parecidos:
`{"afirmacao": {"grupo": ["tema", ...]}, "comentario": {...}}`. Tema fora do arquivo fica no próprio grupo.

## Tetos

| tipo           | máximo | conta                                  |
| -------------- | ------ | -------------------------------------- |
| `buscas`       | 100    | buscas e sugestões                     |
| `videos`       | 400    | páginas de vídeo                       |
| `transcricoes` | 150    | legendas baixadas                      |
| `canais`       | 100    | canais                                 |
| `comentarios`  | 40     | vídeos com os comentários pedidos      |

- O teto é reservado antes do pedido e conta itens, não pedidos HTTP. Os comentários buscam a página do vídeo de
  novo, sem contar em `videos`.
- `--teto tipo=N` só reduz e **fica gravado** na pasta: rodar depois sem a opção não volta ao máximo.
- `canais --maximo N` diz quantos vídeos listar por canal, de 1 a 300.
- Tetos e bloqueio valem por pasta de coleta: uma data nova zera os dois.
- Um lote por vez em cada máquina (trava `~/.cache/youtube-research-coletor.lock`), com pausa de 2 a 5 s entre
  pedidos.
- Sem login, sem cookie, sem proxy, sem baixar vídeo ou áudio.
- O nome de quem comentou não é gravado, e as citações a ele viram `@[removido]`. Limite: um nome com menos de 4
  letras citado sem `@` fica no texto, e o nome do dono do canal também.

## Bloqueio e falhas

Se o YouTube bloquear (429, 403, captcha, "not a bot"), o `coletor.py` sai com código 2 e grava o bloqueio na
pasta. **Pare.** Não retome e não troque de pasta, IP ou conta para contornar. O `registro.py` devolve
`status: "blocked"`, e a análise pode seguir com o que já veio.

Um item que falha por outro motivo (vídeo removido, privado) não é pedido de novo nem deixa a coleta parcial. O
`registro.py` informa quantos falharam, por tipo, no `stopReason` (`falharam 2 vídeos ou transcrições`), mesmo com
`status: "complete"`. O que não foi tentado continua pendente, com `status: "partial"`.

## Códigos de saída do `coletor.py`

| código | significado                                                                           |
| ------ | ------------------------------------------------------------------------------------- |
| 0      | fim do lote, inclusive por teto ou prazo (o `registro.py` diz se ficou parcial)       |
| 1      | erro de uso ou `pesquisa.json` inválido                                               |
| 2      | bloqueio                                                                              |
| 3      | outro lote em execução                                                                |

O código 2 só significa bloqueio no `coletor.py`. Nos outros scripts, o `argparse` sai com 2 em erro de uso.

## Testes

Sem rede e sem o yt-dlp:

```bash
(cd $Y/collector && PYTHONDONTWRITEBYTECODE=1 python3 -m unittest test_coletor)
(cd $Y/analysis && PYTHONDONTWRITEBYTECODE=1 python3 -m unittest test_gravar test_gravar_temas)
```
