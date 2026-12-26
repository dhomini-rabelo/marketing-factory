# Pesquisa avançada do LinkedIn

> **Aviso de termos de uso, leia antes de rodar.** O LinkedIn proíbe robôs, scripts e qualquer automação para ler ou copiar o serviço, **mesmo com login** (User Agreement, seção 8.2, vigência 2025-11-03). Quem roda este plano usa a conta de uma pessoa, e essa conta **pode ser restringida ou encerrada**. A escolha da conta e do risco é sua, não do app nem do Grok. Ler comentários e perfis de pessoas **aumenta esse risco**, porque se aproxima do que o LinkedIn chama de raspagem. Ler newsletter também aumenta. O plano grava **nome e cargo de representantes da empresa concorrente** (só de quem apareceu em post lido, no máximo 10 por concorrente). Nada aqui diminui o risco: o que ajuda é o ritmo lento, o limite de leitura e parar no primeiro aviso.

## O que a conta precisa

Uma só coisa: o LinkedIn já estar **logado** na máquina do Grok bot. O Grok confere; se não estiver logado, para e avisa. Ele nunca pede nem digita senha ou código.

## Escopo

- Todos os concorrentes **aprovados** do projeto, o principal primeiro. Marcados como incorretos ficam de fora. A lista vem da API na hora de rodar.
- Por concorrente: posts dos últimos **90 dias**, até **50 posts**, o que vier primeiro; uma sessão por concorrente.
- **Só leitura.** Não curte, não comenta, não conecta, não segue, não envia mensagem, não assina newsletter.
- Por concorrente também: amostra de comentadores (até 10 posts, 30 comentários por post), representantes da empresa (até 10, com os posts de no máximo 3) e as até 3 newsletters mais recentes da página.
- Fora de escopo: busca de pessoas, lista de leads, dado de administrador da página (impressões, perfil dos seguidores) e qualquer mudança no app além da gravação dos posts e da síntese.

## Como se roda

1. Abra o app (`pnpm dev`, API em `http://127.0.0.1:7341`) e copie o id do projeto.
2. Cole `prompt-grok.md` no Grok bot, trocando `PROJECT_ID` pelo id do projeto. O Grok bot precisa estar na mesma máquina da API (a API escuta só no loopback).
3. **Checkpoint 1: achar as páginas.** O Grok devolve a lista dos concorrentes aprovados, cada um com a URL da página de empresa e o método que a achou. Concorrente sem página aparece como "não achei"; com mais de uma candidata, as candidatas vêm lado a lado (nome, seguidores, site declarado). O Grok espera você confirmar ou corrigir; nada é lido no LinkedIn antes disso. A lista fica em `paginas.json`.
4. O Grok lê o **primeiro concorrente** (o principal) e para (**checkpoint 2**). Ele só continua quando você escrever "continuar".
5. Para de novo depois de **25% dos concorrentes** (arredondado para cima), com o custo real e se cabe na cota. Com até 4 concorrentes, 25% é 1 e os dois pontos caem juntos, no primeiro concorrente; só com 5 ou mais há uma segunda pausa.
6. Ao fim, o Grok grava no app e entrega o relatório final.

## Achar a página de empresa

Busca no Google por site (`site:linkedin.com/company "nome"`), no máximo **10 buscas** no total, uma por vez, 5 segundos entre elas, só a primeira página. Se não acha, usa a busca nativa do LinkedIn. O Grok lista as candidatas e para até você confirmar, porque o app guarda só o site do concorrente e uma página homônima contaminaria a análise.

## Pasta da coleta

Base fixa: `docs/pesquisa-linkedin/coletas/`. Cada coleta grava em `docs/pesquisa-linkedin/coletas/{AAAA-MM-DD}/` com a data de início. Se a pasta existe, usa `{AAAA-MM-DD}-2`, `-3` e assim por diante; nunca escreve em pasta de coleta anterior. Retomar uma coleta que caiu continua na pasta dela.

```
docs/pesquisa-linkedin/coletas/{AAAA-MM-DD}/
  paginas.json                                lista do checkpoint 1
  concorrentes/{slug}.json                    um por concorrente, o arquivo completo
  app-posts/{slug}.json                       corpo do PUT de posts do concorrente
  relatorio.md                                relatório final
  sintese-app.json                            corpo do PUT da síntese
  analise-anterior-app_{AAAA-MM-DD}.json      só se o canal já tinha análise
  analise-anterior-posts_{slug}_{AAAA-MM-DD}.json   só se o concorrente já tinha posts gravados
```

`{slug}` é o nome do concorrente em minúsculas, sem acento, com `-` no lugar de espaço. Exemplos do formato: `exemplo/` (um arquivo de concorrente, o corpo de posts, a síntese, o relatório e a árvore de arquivos).

## Checkpoints

| Quando | O que o Grok mostra | Quem libera |
|---|---|---|
| 1. Antes de ler | Lista de páginas com método, candidatas e "não achei" | Você confirma ou corrige |
| 2. Depois do 1º concorrente | Premissas conferidas, tempo e mensagens, `PUT` aceito e `GET` com os posts, blocos de pessoas e de newsletter | Você escreve "continuar" |
| 3. Depois de 25% | Custo real, cabe na cota, algum aviso do LinkedIn | Você escreve "continuar" |

## Métodos complementares

Quando o LinkedIn parar a coleta ou para o que ela não alcança. Fonte: pesquisa de 2026-12-06 (`r0-web.md`, seção 3); preços e limites de terceiros são indício, não garantia.

| Método | Credencial | Risco |
|---|---|---|
| Google por site (`site:linkedin.com/company`, `site:linkedin.com/in`) | Nenhuma | Nenhum para a conta (não toca o LinkedIn); cobertura parcial e desatualizada |
| Leitura pública pelo Claude Code (visão de visitante) | Nenhuma | Baixo; vê só o público (sem comentários, reações nem lista de funcionários) e não é garantido |
| Busca booleana nativa do LinkedIn | Conta grátis logada | Baixo em uso manual; há limite mensal de buscas não publicado (estimativa de 250 a 350) |
| Sales Navigator em teste | Conta e cartão (30 dias grátis, uma vez por ano) | Cobrança se esquecer de cancelar |
| People Data Labs | Chave de API (grátis até cerca de 100 registros por mês) | Baixo; base própria, não lê o LinkedIn ao vivo |
| Apify (actors de terceiros) | Conta Apify (cerca de US$ 5 de crédito por mês) | **Alto**: raspagem proíbe o contrato; risco jurídico e de conta |

Proxycurl não existe mais (encerrou em julho de 2025 após processo do LinkedIn).

## Critérios de aceite da primeira coleta real

Ficam fora desta entrega (a primeira coleta real é sua). O que conferir:

- **PR-001, execução do 1º concorrente:** o Grok leu a aba Posts logado; reações, comentários e reposts aparecem; tempo e mensagens gastos; o arquivo bate com `exemplo/concorrente-exemplo.json`; as 6 respostas têm link e trecho; só leitura.
- **PR-005, lista de páginas:** a lista do checkpoint 1 traz um concorrente sem página ("não achei") e, onde houve mais de uma, as candidatas lado a lado; incorretos fora e o principal primeiro.
- **PR-007, relatório final:** tem a comparação entre concorrentes, a cobertura sobre os aprovados, os limites da coleta e os caminhos dos arquivos.
- **PR-008, coleta completa:** rode em todos os aprovados e confira o `GET` do canal LinkedIn, o relatório final e a pasta datada.
- **PR-016, pessoas:** o cargo aparece nos comentários; a lista de reações abre; os posts do perfil do representante abrem; quantos perfis foram abertos (no máximo 3); tempo e mensagens extras; o Grok só leu e não provocou aviso.
- **PR-019, newsletter:** a seção de newsletters existe para a conta logada; assinantes e datas das edições aparecem; no máximo 3 newsletters abertas; tempo e mensagens extras; o Grok não clicou em assinar e não provocou aviso.
