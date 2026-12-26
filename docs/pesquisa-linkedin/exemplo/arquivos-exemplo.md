# Árvore de arquivos de uma coleta — exemplo

> Exemplo, dados fictícios. Mostra pastas e nomes datados que o plano gera (RT-017) e as cópias da análise anterior do canal e dos posts de cada concorrente (RT-003). A pasta base (`pesquisa-linkedin/`) é a do exemplo; o plano a fixa e ela fica fora de `packages`.

## Árvore

```
pesquisa-linkedin/
  2026-09-14/                                    coleta anterior, intocada
    paginas.json
    concorrentes/
      alfa-pesquisa.json
      beta-insights.json
    app-posts/
      alfa-pesquisa.json
    relatorio.md
    sintese-app.json
  2026-12-06/                                    coleta desta data
    paginas.json                                 lista do checkpoint 1 (AC-001)
    concorrentes/
      alfa-pesquisa.json                         um por concorrente, post a post (RT-007)
      beta-insights.json
    app-posts/
      alfa-pesquisa.json                         corpo do PUT de posts do concorrente (RT-019)
      beta-insights.json
    relatorio.md                                 6 respostas, pessoas e newsletter por concorrente + comparativos
    sintese-app.json                             corpo do PUT (RT-004)
    analise-anterior-app_2026-09-14.json         cópia do GET do canal antes do PUT (RT-003)
    analise-anterior-posts_alfa-pesquisa_2026-09-14.json   cópia do GET de posts do concorrente antes do PUT (RT-003)
  2026-12-06-2/                                  segunda coleta no mesmo dia (CB-018): pasta nova
    ...
```

## Regras dos nomes
- Pasta: data de início da coleta (`AAAA-MM-DD`); se já existe, sufixo `-2`, `-3`. Nunca escreve em pasta de coleta anterior.
- `concorrentes/{slug}.json`: `name` do concorrente em minúsculas, sem acento, espaço vira `-`. Exemplo: "Alfa Pesquisa" vira `alfa-pesquisa`.
- `analise-anterior-app_{data}.json`: a data é a do `collectedAt` da análise que estava no app (aqui 2026-09-14), não a da coleta nova. Só existe quando o `GET` do canal devolveu 200.

- `app-posts/{slug}.json`: o mesmo conteúdo de `concorrentes/{slug}.json`, limitado a 50 entradas (autorais, fixados e reposts juntos; o que passar fica só no arquivo completo, com uma linha em `limits.notes`), sem campo extra, com `people` e `newsletter` quando a coleta os fez; é o corpo do `PUT` da rota do concorrente (RT-019).
- `analise-anterior-posts_{slug}_{data}.json`: a data é a do `collectedAt` dos posts que estavam no app para aquele concorrente (aqui 2026-09-14). Só existe quando o `GET` da rota do concorrente devolveu 200; concorrente sem posts gravados (404), como a Beta Insights, não tem cópia.

## Ordem das gravações no fim da coleta (RT-003)
Por concorrente, ao fim dele (antes da síntese):
1. `GET /projects/{id}/channels/linkedin/competitors/{nome}`: 404 segue para o `PUT`; 200 copia o corpo, sem alterar, para `analise-anterior-posts_{slug}_{data}.json` e confere que o arquivo existe (se falhar, para sem gravar e diz o motivo).
2. `PUT /projects/{id}/channels/linkedin/competitors/{nome}` com `app-posts/{slug}.json`.

Depois do último concorrente:
1. `GET /projects/{id}/channels/linkedin`.
2. 404: segue para o passo 5. 200: copia o corpo, sem alterar, para `analise-anterior-app_{data}.json` e confere que o arquivo existe.
3. Se a cópia falhar, para sem gravar e diz o motivo.
4. Avisa a pessoa na resposta final que as análises anteriores serão substituídas e onde estão as cópias.
5. `PUT /projects/{id}/channels/linkedin` com `sintese-app.json`.

## Conteúdo da cópia da análise anterior (resposta do GET, inalterada)

```json
{
  "_aviso": "exemplo, dados fictícios; `_aviso` não existe na cópia real.",
  "channel": "linkedin",
  "partial": false,
  "score": 6,
  "rationale": "Análise anterior (coleta de 2026-09-14), fictícia.",
  "bestContent": {
    "type": "Texto curto com pergunta ao leitor",
    "evidence": "Post fictício de 2026-08-20 com 300 reações.",
    "basis": "fact"
  },
  "findings": [
    {
      "competitor": "Alfa Pesquisa",
      "aspect": "format",
      "kind": "hypothesis",
      "statement": "Texto curto parece dominar a página, sem contagem de formatos.",
      "url": null,
      "excerpt": null,
      "tool": "grok-bot"
    }
  ],
  "collectedAt": "2026-09-14T17:05:00.000Z"
}
```

O formato é o de `ChannelAnalysisPresenter.toHttp` (`channel`, `partial`, `score`, `rationale`, `bestContent`, `findings`, `collectedAt`); o corpo do `PUT` não leva `channel`, `partial` nem `collectedAt`, porque o app os define.
