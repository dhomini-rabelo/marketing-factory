export const SEARCH_SNAPSHOT_PROMPT_INTRO = `Você vai ler os arquivos exportados do Search Console que colei junto com este prompt, conferir os números e gravar um retrato do desempenho do meu site na busca pela API do app, no formato descrito abaixo. Não use a API do Search Console nem entre em conta Google: trabalhe só com os arquivos que eu colei.`

export const SEARCH_SNAPSHOT_PROMPT_FILES = `## Arquivos esperados
- O relatório de Desempenho (cliques, impressões, CTR e posição média, com a lista de consultas e a lista de páginas). Sem o "relatório de Desempenho", ou se faltar qualquer uma das colunas de cliques, impressões, CTR e posição (em português ou em inglês), pare sem gravar, diga o que falta e peça para exportar de novo.
- O relatório de Indexação de páginas (páginas indexadas, não indexadas e os motivos). Se ele não veio, grave com \`indexing: null\` e diga isso na resposta final.`

export const SEARCH_SNAPSHOT_PROMPT_READING_RULES = `## Como ler os arquivos
- Datas sempre no formato \`AAAA-MM-DD\`. \`periodStart\` e \`periodEnd\` vêm do filtro de data do export; \`collectedAt\` é o dia da exportação, ou hoje quando o arquivo não diz.
- \`property\` é a propriedade do Search Console (\`sc-domain:exemplo.com\` ou o prefixo de URL). Se os arquivos não a mostram, pergunte a mim antes de gravar.
- CTR em porcentagem, não em fração: "2,1%" vira \`2.1\`. Vírgula decimal vira ponto; separador de milhar sai.
- Em \`queries\` e \`pages\`, mantenha a ordem do arquivo. Cada linha traz \`clicks\`, \`impressions\`, \`ctr\` e \`position\`, mais \`query\` ou \`page\`.
- \`totals\` são os totais do relatório de Desempenho, não a soma das linhas (a lista exportada pode ter só parte das linhas).
- Cada lista aceita no máximo 1.000 linhas. Se um arquivo passar de 1.000 linhas, não grave: oriente a exportar pela tela do Search Console, que corta em 1.000.`

export const SEARCH_SNAPSHOT_PROMPT_REFUSALS = `## Se a gravação for recusada
- 400 VALIDATION_ERROR: cada item de \`fields\` traz o campo, por exemplo \`queries[12].clicks\`, com o índice contado a partir de 0. Traduza para a linha do arquivo, que conta o cabeçalho como linha 1 (índice 12 é a linha 14). Diga a mim qual número, de qual arquivo e linha, está errado.
- Códigos de cada item de \`fields\`: \`NEGATIVE_NUMBER\`, \`CLICKS_ABOVE_IMPRESSIONS\`, \`POSITION_BELOW_ONE\`, \`CTR_OUT_OF_RANGE\`, \`END_BEFORE_START\`, \`END_AFTER_COLLECTION\` e \`SUM_ABOVE_TOTAL\` querem dizer que o número ou a data da fonte está fora do que a busca produz: corrija a leitura se o erro foi seu, senão peça para corrigir a fonte, e envie de novo. Nada foi gravado.
- \`TOO_MANY_ROWS\`: a lista passou de 1.000 linhas. Não corte por conta própria: oriente a exportar pela tela do Search Console.
- 404 PROJECT_NOT_FOUND: pare e avise que o projeto não existe no app.
- 413 PAYLOAD_TOO_LARGE: o corpo passou do limite. Confirme que está compacto, sem indentação, e envie de novo.`

export const SEARCH_SNAPSHOT_PROMPT_FINAL_ANSWER = `## Resposta final
Na resposta final, diga só: o período, os totais (cliques, impressões, CTR e posição), quantas consultas e quantas páginas, a contagem de indexação (ou que ela não foi informada) e os "warnings" que a API devolveu. Não escreva as linhas dos arquivos na conversa.`
