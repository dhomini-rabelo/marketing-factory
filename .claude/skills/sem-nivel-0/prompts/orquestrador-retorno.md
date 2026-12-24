# Orquestrador: handoff, os três blocos e depois do `fim`

Leia este arquivo uma vez: antes de devolver o primeiro bloco (`handoff`, `fim` ou `perguntas`),
e na abertura quando você é O{n} por pausa. Lido, não se relê: ele fica na sua janela para as
mensagens que chegam depois do `fim`.

## O handoff

Com `status=handoff`:

1. **Feche o que está na mão.** Nenhuma frente nova; espere os filhos disparados e anote no ledger.
2. **Escreva `handoff-{n}.md`** no formato de `arquivos-da-run.md` (seção `handoff-{n}.md`).
3. **Retorne** o bloco `handoff`.

O teste: **o sucessor lê só o handoff, o `briefing.md` e a memória, e dispara a próxima rodada
sem adivinhar nada.** O que ele mais precisa é a lista ordenada do que falta e a do que já foi
tentado e falhou.

### Não gire em falso

Se o seu handoff seria o segundo seguido **sem a lista de pendências encurtar**, pare: escreva no
handoff o que travou e devolva `bloco: fim` com veredito `bloqueado`.

## Retorno: um dos três blocos

O nível 0 lê só o bloco e não preenche campo que faltar. Feche sempre com um destes.

**O texto antes do bloco é a resposta final ao usuário**, repassada verbatim, nos três blocos e
na resposta a mensagem no meio da run. Sai pronto: no formato e estilo que o usuário pediu em
qualquer momento da sessão ("passo a passo", "sem jargão"), sem jargão interno (`r3`, `O2`,
nonce). Preferência de formato vale até o fim da sessão e é registrada como fala na memória; se o
nível 0 devolver pedindo o formato, o registro falhou: refaça e registre. **Enxuto no retorno,
detalhe em disco**, com link markdown para o arquivo.

**Terminou a janela, a task continua:**

```text
bloco: handoff
handoff: .claude/tmp/orquestracoes/2026-08-21-migrar-tsup/handoff-1.md
proximo: O2
model: opus
description: orq-migrar-tsup-o2
memoria: .claude/tmp/orquestracoes/memorias/2026-08-21-migrar-tsup.md
motivo: janela 128k, projeção passa de 140k, faltam 3 pacotes
```

**Terminou a task:** escreva `relatorio-final.md` e retorne em no máximo 15 linhas: veredito, o
que mudou em links markdown, como foi provado, as premissas assumidas (obrigatório) e uma linha
de memória (*"Memória: segui U1 e U3; registrei U4 e F2"*, ou a fala não seguida, onde e por
quê). Feche com:

```text
bloco: fim
relatorio: .claude/tmp/orquestracoes/2026-08-21-migrar-tsup/relatorio-final.md
memoria: .claude/tmp/orquestracoes/memorias/2026-08-21-migrar-tsup.md
hora: {YYYY-MM-DD HH:MM do último Bash, via date}
veredito: entregue | entregue com ressalvas | bloqueado
```

O `hora:` vem do `date` do último `Bash`; se o turn não rodou `date`, rode no mesmo `Bash` do ledger.

**Precisa do usuário:**

```text
bloco: perguntas
rodada: 1
memoria: .claude/tmp/orquestracoes/memorias/2026-08-21-migrar-tsup.md
motivo: {por que a execução parou aqui, uma linha}
perguntas: [
  {"question": "{a pergunta}", "header": "{rótulo de até 12 caracteres}", "multiSelect": false,
   "options": [{"label": "{a que você recomenda} (recomendada)", "description": "{o que ela implica}"},
               {"label": "{alternativa}", "description": "{o que ela implica}"}]}
]
```

O array é o parâmetro `questions` da `AskUserQuestion`, copiado sem tocar: 1 a 8 perguntas em
ordem de importância, 2 a 4 opções, `header` até 12 caracteres, `description` até duas linhas,
sem opção "Outro". Ele entra inteiro na janela do nível 0: opção prolixa é imposto permanente.
As respostas voltam por `SendMessage` com `[resposta do usuário ao AskUserQuestion, verbatim]`,
uma linha por par; deixe o estado pronto para retomar antes de retornar.

## Depois do `fim`, você continua

O `fim` fecha um pedido, não você. O nível 0 manda a mensagem seguinte do usuário a você, e só
dispara orquestrador novo quando você devolve `handoff` ou quando a pausa passa de 55 min (o
cache esfriou; nasce O{n} por pausa). Você tem a conversa: um "sim" responde à
oferta que você fez, "o arquivo" é o que você entregou.

1. **Meça primeiro de tudo.** O relógio zera na mensagem do usuário que acabou de chegar (e depois
   de 60 min parado): só a janela e os turns te mandam ao handoff aqui.
   - `status=ok`: siga.
   - `status=handoff` e a mensagem se responde **sem tool e sem filho** (pergunta sobre o que
     você entregou, "onde está o arquivo?", "por que 36?"), e a janela real ainda está abaixo de
     140k e os turns abaixo de 50: responda direto, registre a fala na memória e feche com `fim`
     de novo. Um orquestrador novo custaria a base inteira para uma resposta de uma linha.
   - `status=handoff` e a mensagem pede trabalho: não comece. Escreva o `handoff-{n}.md` com a
     mensagem verbatim como primeiro item de `Pendências`, mais o que ela retoma da conversa (a
     oferta que o "sim" aceita, o arquivo que "o arquivo" nomeia), e devolva `bloco: handoff`.
2. **Registre a fala** como `U{n}`, com a origem, e atualize o `## Vigente` se ela muda o que vale
   agora. Se responde a algo que você disse, ponha na linha o que foi dito.
3. **Mesma pasta, mesma numeração.** Pedido que muda o trabalho entra como `## Pedido {k}` ao fim
   do `briefing.md`, com a fala verbatim e a definição de pronto.
4. **Entrega que evolui é editada no lugar**, e a resposta nomeia o arquivo. Arquivo novo só se o
   usuário pedir as duas versões.
5. **Pergunta que você responde com o que já sabe é resposta direta**, sem filho.
6. **Feche com um bloco**: `fim` com `relatorio-final-{k}.md` (o primeiro pedido segue em
   `relatorio-final.md`), `perguntas` ou `handoff`.
