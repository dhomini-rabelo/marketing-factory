# Gravar a análise na API (formato do corpo)

O passo 2 do painel manda o Claude gravar a análise no app. O app guarda uma análise por projeto: um novo `PUT` substitui a anterior.

```
PUT {API_URL}/projects/{projectId}/channels/linkedin/analysis
Content-Type: application/json
```

- `201` na primeira gravação, `200` ao substituir. `404` se o projeto não existe.
- `400` traz os campos inválidos: corrija só eles e envie de novo. O schema descarta chave desconhecida, não rejeita; mas o que é obrigatório precisa vir.
- `GET` na mesma rota devolve o que foi gravado (`404` com `LINKEDIN_ANALYSIS_NOT_FOUND` quando nada foi gravado).
- Não invente dado: o que a coleta não traz vai em `opening.unknowns` e em `missing`.
- Texto puro: o app não renderiza markdown, então crases e asteriscos aparecem na tela. Escreva limits.notes, sem crases. Em `recommendation.items[].text`, deixe vazio (`""`) quando a coleta não traz esse texto.

## Campos

| Campo | Obrigatório | Conteúdo |
|---|---|---|
| `schema` | sim | texto fixo `linkedin-analysis-v1` |
| `analyzedAt`, `collectedAt` | sim | data (`2026-12-25`) ou data e hora ISO. `collectedAt` é a coleta mais recente analisada |
| `collectionFolder` | não | pasta da coleta, ex.: `coletas/2026-12-24-2` |
| `competitors` | sim, 1 a 20 | nomes dos concorrentes analisados |
| `missingCompetitors` | não | aprovados que ficaram fora (sem coleta) |
| `opening` | sim | `question`, `answer`, `certainty` (`alta`, `média`, `baixa`), `certaintyReason`, `unknowns[]` com `item` e `searchedIn` |
| `conclusions` | sim, 1 a 15 | `text`, `kind` (`fact`, `inference`, `unknown`), `certainty`, `evidences[]` |
| `base` | não | `files[]` (`name`, `use`) e `samples[]` (`competitor`, `rows[]` com `label` e `value`) |
| `competitorReports` | não | por concorrente: `competitor` e `sections[]` (`id`, `title`, `blocks[]`) |
| `crossCompetitor` | não | `status` (`not_possible` ou `done`) e `blocks[]` |
| `recommendation` | não | `intro` e `items[]` (`title`, `kind` `hypothesis` ou `gap`, `text`, `evidence`, `test` opcional) |
| `confidence` | não | `rows[]` (`claim`, `sample`, `level`, `reason`), `nullFields` (texto ou `null`), `divergences[]` |
| `missing` | não | o que falta coletar: `title`, `text`, `answers` |
| `assumptions` | não | lista de textos |

Cada evidência é `{ "statement": "...", "ref": "P25", "url": "https://...", "competitor": "..." }`; só `statement` é obrigatório. `ref` e `url` fazem a tela linkar o post.

Um bloco de `sections[].blocks[]` e de `crossCompetitor.blocks[]` é de um destes tipos:

- `{ "type": "finding", "kind": "fact", "text": "...", "evidences": [] }`
- `{ "type": "table", "caption": "...", "columns": ["A", "B"], "rows": [["1", "2"]] }`
- `{ "type": "note", "text": "..." }`

Marcas: `fact` é o que o dado mostra, `inference` é o que se deduz dele, `unknown` é "não dá para afirmar". Recomendação é sempre `hypothesis` (com teste) ou `gap` (falta de dado).

## Exemplo mínimo válido

```json
{
  "schema": "linkedin-analysis-v1",
  "analyzedAt": "2026-12-25",
  "collectedAt": "2026-12-25",
  "collectionFolder": "coletas/2026-12-25",
  "competitors": ["Alfa Pesquisa"],
  "opening": {
    "question": "O que a Alfa Pesquisa publica no LinkedIn?",
    "answer": "Publica carrossel e texto curto, com ritmo semanal.",
    "certainty": "média",
    "certaintyReason": "Amostra de 10 posts de um concorrente.",
    "unknowns": [{ "item": "Alcance real dos posts", "searchedIn": "página pública" }]
  },
  "conclusions": [
    {
      "text": "Carrossel concentra as maiores reações da amostra.",
      "kind": "fact",
      "certainty": "alta",
      "evidences": [
        {
          "statement": "Post de carrossel com 120 reações",
          "ref": "P1",
          "url": "https://www.linkedin.com/feed/update/urn:li:activity:7000000000000000101/",
          "competitor": "Alfa Pesquisa"
        }
      ]
    }
  ],
  "competitorReports": [
    {
      "competitor": "Alfa Pesquisa",
      "sections": [
        {
          "id": "formatos",
          "title": "Formatos",
          "blocks": [
            { "type": "table", "caption": "Formatos", "columns": ["Formato", "Posts"], "rows": [["Carrossel", "4"]] }
          ]
        }
      ]
    }
  ],
  "recommendation": {
    "intro": "Hipóteses a testar.",
    "items": [
      {
        "title": "Testar carrossel semanal",
        "kind": "hypothesis",
        "text": "Publicar um carrossel por semana.",
        "evidence": "Maiores reações da amostra.",
        "test": "Comparar reações por 4 semanas."
      }
    ]
  },
  "confidence": {
    "rows": [{ "claim": "Carrossel rende mais", "sample": "10 posts", "level": "média", "reason": "Amostra pequena" }]
  },
  "missing": [{ "title": "Coletar os outros concorrentes", "text": "Cinco aprovados sem coleta.", "answers": "Comparação entre concorrentes" }]
}
```

O teste `docs/pesquisa-linkedin/testes/analysis-api-example.integration.test.ts` extrai este exemplo e o grava numa API de teste.
