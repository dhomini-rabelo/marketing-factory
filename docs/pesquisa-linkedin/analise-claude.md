# Método de análise da pesquisa do LinkedIn (feita pelo Claude)

## Divisão de trabalho

- O **Grok bot só coleta**: traz o dado cru da página, dos posts, das pessoas e das newsletters, e grava em arquivo e no app (`prompt-grok.md`).
- O **Claude analisa**: lê os JSONs da coleta e escreve a pesquisa em `analise.md`, na própria pasta da coleta. O texto `reading` e a síntese que o Grok grava existem porque o contrato do app os exige; a análise não os toma como conclusão, só como pista a conferir contra os posts.
- A análise não consulta o LinkedIn nem a internet. Tudo o que ela afirma vem dos arquivos da coleta. Conhecimento de fora não preenche lacuna de dado.

## O que o Claude lê

Na pasta `docs/pesquisa-linkedin/coletas/{AAAA-MM-DD}/`:

| Arquivo | Para quê |
|---|---|
| `concorrentes/{slug}.json` | Fonte principal: posts com texto, métricas, formato, links, hashtags; `limits`; `people`; `newsletter` |
| `paginas.json` | Páginas candidatas, método de busca, seguidores quando apareceram, pendências de confirmação |
| `sintese-app.json` | O que o app mostra hoje; serve de confronto (a síntese do Grok bate com os posts?) |
| `analise-anterior-app_*.json` | Só para saber se a análise anterior é do mesmo projeto; dado de outro projeto ou de demonstração fica de fora |
| `app-posts/{slug}.json` | Não se lê: é cópia do corpo do `PUT`, sem dado novo |

Antes de analisar, o Claude confere por concorrente: `status` (`complete` ou `partial`), `limits.notes`, `limits.windowStart` e `windowEnd` contra as datas reais dos posts, quantos posts são autorais e quantos são reposts, e quantos têm `textTruncated: true`.

## Passos

1. **Inventário da amostra.** Por concorrente: posts lidos, autorais, reposts, fixados, intervalo real de datas, posts com texto cortado, campos `null`. Isto abre o relatório e dita o que pode ser afirmado.
2. **Identidade.** Página, seguidores, quem fala (`author` dos posts, representantes). Campos de bio, setor e tamanho entram só se o arquivo os trouxer.
3. **Taxonomia de temas.** Leia todos os posts e agrupe pelo assunto. Os nomes dos temas nascem dos posts, não de lista pronta. Cada tema leva: contagem, até 3 posts citados (trecho, link, reações, comentários, reposts) e o critério do agrupamento.
4. **Formatos.** Contagem por `format` e métricas por formato.
5. **Voz e comunicação.** Idioma, tom, vocabulário que se repete (com contagem de posts), estrutura do texto (como abre, tamanho), gancho, chamada para ação, emoji, humor, presença de pessoas, menção ao produto. Cada traço aponta os posts que o mostram.
6. **Ritmo.** Posts por semana e por dia, só quando as datas sustentam (ver "Limites das datas").
7. **Engajamento.** Média e mediana de reações, comentários e reposts; razão comentários por reação; por tema e por formato; maiores e menores posts. Contas sempre mostradas com os números de entrada. Reações por seguidor só com `followers` conhecido, dito como aproximado quando o número vem arredondado.
8. **Pessoas.** Audiência (cargos e setores) com o tamanho da amostra e a base (`commenters` ou `commenters-and-reactors`); representantes e o que postam; comentadores por cargo. Não é perfil dos seguidores.
9. **Newsletter.** `has`, `none` ou `not_seen`, com o que cada um permite dizer.
10. **Entre concorrentes**, só com dois ou mais concorrentes com amostra comparável: matriz comparativa, mapa de temas, o que funciona, lacunas.
11. **Recomendação** para o projeto, só até onde a amostra e a descrição do projeto sustentam.
12. **Confiança e limites**, e **o que falta coletar**.

## Estrutura do `analise.md`

```
# Análise do LinkedIn: {projeto}, coleta {AAAA-MM-DD}
## Resumo (o que a amostra sustenta e o que não)
## Base de dados lida (arquivos, tamanho da amostra por concorrente)
## Concorrente: {nome}                         (um bloco por concorrente)
### Identidade e posicionamento
### Pilares e temas
### Formatos e o que cada um rende
### Voz e comunicação
### Ritmo
### Engajamento por tema e por formato
### Quem engaja (audiência) e quem fala pela marca (representantes)
### Newsletter
## Entre concorrentes
### Matriz comparativa
### Mapa de temas (quem ocupa, quem deixa vazio)
### O que funciona
## Recomendação para o projeto (temas, formatos, tom, calendário)
## Confiança e limites
## O que falta coletar para a pesquisa ficar completa
```

Sem concorrente com amostra, a seção "Entre concorrentes" diz que não há comparação possível, em vez de comparar com nada.

## Marcação de cada afirmação

- **`fato`**: o dado está no JSON. Leva o link do post e o trecho (ou o campo e o valor). Conta aritmética sobre os dados também é fato, com os números de entrada à mostra.
- **`inferência`**: leitura do Claude a partir dos fatos. Leva o raciocínio e o tamanho da amostra que a sustenta.
- **`não dá para afirmar`**: o que a amostra não sustenta. Entra escrito, com o motivo, em vez de ser preenchido.

Toda afirmação do relatório começa com uma dessas três marcas. Aspas só reproduzem texto que está no JSON.

## Critério de profundidade

- **Sem tema com menos de 2 posts de evidência.** Assunto com 1 post vira "observação isolada", fora da taxonomia.
- **Sem generalizar além da amostra.** Uma afirmação vale para o conjunto de posts que a sustenta e não para a página, o concorrente ou o mercado. Dizer "a página faz X" exige amostra de posts autorais da página; reposts de um criador sustentam só "o que a página compartilha".
- **Comparação entre temas ou formatos** só com pelo menos 3 posts em cada lado; abaixo disso, os números aparecem e o relatório diz "não dá para afirmar que um rende mais".
- **Ritmo** só com datas diárias confiáveis e janela coberta. Data convertida de data relativa ("2 sem", "1 m") perde precisão: posts com a mesma data podem não ter saído no mesmo dia.
- **Voz** só com texto completo. Post com `textTruncated: true` mostra só o início; a estrutura do texto e o CTA desses posts ficam como "não dá para afirmar".
- **Métrica de repost**: enquanto o arquivo não disser se a contagem é do post original ou do compartilhamento, o relatório diz que não sabe.
- **Audiência** vem da amostra de comentadores e reatores. Nunca é dita como "quem segue a página".
- **Recomendação** nomeia a evidência de que parte e o teste que a confirmaria. Sem descrição do projeto nos arquivos, a recomendação é hipótese a testar.
- Número que não está nos JSONs não entra. Média e razão calculadas entram, com a conta.

## Confiança e limites

A seção é obrigatória e traz, por afirmação-chave, o tamanho da amostra (posts, comentários lidos, perfis abertos) e o nível de confiança: **alta** (dado direto, amostra que cobre a janela), **média** (dado direto, amostra parcial) ou **baixa** (inferência, ou amostra de poucos posts). Lista também o que ficou `null`, `not_read` ou `not_seen`.

## O que falta coletar

Seção final obrigatória. Concreta: quantos concorrentes ainda sem leitura, quantos posts autorais por concorrente, janela, o que o Grok precisa trazer (texto completo, comentários, perfis, página Sobre) e quais perguntas do relatório cada coleta passa a responder.

## Gravar na API

Além do `analise.md`, o Claude grava a mesma análise no app para a tela do canal mostrá-la:

`PUT {API_URL}/projects/{projectId}/channels/linkedin/analysis`, `Content-Type: application/json`. O prompt do painel traz a URL e o id do projeto já preenchidos. O formato do corpo, com um exemplo mínimo válido, está em [`analise-api.md`](./analise-api.md).

- Monte o corpo a partir do que já está no `analise.md`: Resumo vira `opening` e `conclusions`, cada bloco de concorrente vira um item de `competitorReports`, Recomendação, Confiança e limites e "O que falta coletar" viram `recommendation`, `confidence` e `missing`.
- Mantenha as marcas (`fact`, `inference`, `unknown`) e os P-ids e urls das evidências.
- Confira a resposta: `201` (primeira gravação) ou `200` (substituiu). Com `400`, corrija os campos apontados e envie de novo. Não afrouxe o conteúdo para caber.
- O que a coleta não traz não se inventa: vai em `opening.unknowns` e em `missing`.

## Como o Claude roda a análise

1. Ler os arquivos da tabela acima (poucos KB cada).
2. Calcular as contagens e médias com um script simples sobre `concorrentes/*.json`, em vez de contar de cabeça; copiar os números para o relatório.
3. Escrever `analise.md` na pasta da coleta, em português, seguindo a estrutura.
4. Reler cada afirmação: tem marca, link ou raciocínio, e a amostra que a sustenta?
5. Gravar a mesma análise na API (seção "Gravar na API") e conferir o `201` ou `200`.
6. Mostrar ao usuário o resumo e a lista do que falta coletar.
