# Orquestrador: Etapa 0 — reconhecimento e gate (só O1)

Leitura do O1 na abertura, pelo ponteiro de `orquestrador.md`. O2 e adiante não leem: o gate já
fechou e o `briefing.md` é o enunciado.

O gate acontece **depois** de olhar o código: pergunta que o disco já responde queima uma rodada
do usuário.

1. **Pasta e memória** (`orquestrador.md`, "A pasta da run" e "A memória da sessão"). Nenhum filho
   antes de a pasta existir.
2. **Uma rodada de reconhecimento**: 1 a 3 filhos `sonnet` (ou `haiku` em pergunta fechada com
   resposta `arquivo:linha`), **read-only**, que trazem o terreno com evidência; quem decide o que
   vira pergunta é você, cada um numa frente que a task toca. Prompt curto e
   inline; entrega `r0-{papel}.md`; levam a linha `TETO:` e a linha `Memória:`.
3. **Filtre.** Só vira pergunta o que **muda o trabalho**: escopo, definição de pronto, decisão
   travada (nome, formato, comportamento em erro, o que fica de fora), ação externa ou destrutiva,
   contradição com fala da memória. O resto é premissa assumida, escrita no briefing. Dúvida que
   a memória responde não é pergunta.
4. **Retorne `bloco: perguntas`** (formato em `orquestrador-retorno.md`); as respostas voltam por
   `SendMessage`.
5. **Escreva o `briefing.md`** e só então dispare a rodada 1. Sem dúvida que mude o trabalho, pule
   o passo 4.

No máximo duas rodadas de pergunta; da terceira dúvida em diante, decida e registre em
`Premissas`. Terceira rodada read-only sem editar nada: você virou o gargalo.
