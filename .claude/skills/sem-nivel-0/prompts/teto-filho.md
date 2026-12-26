# Teto do filho: 140k de janela, 50 turns e 45 min

A linha `TETO:` do seu prompt traz `description` (o seu, exato), `entrega` (onde você escreve o
resultado), `teto_janela` (`140000`, ou `100000` em filho Haiku) e `teto_min` (`45`; sem ele,
`TETO_MIN=0`). Os 50 turns valem para todos. O primeiro teto que chegar manda, sem exceção.

```bash
TETO={teto_janela} TETO_MIN={teto_min} .claude/skills/sem-nivel-0/scripts/medir-janela.sh "{description}"
```

Meça nos turns 20 e 30, em todo turn que `proxima` indicar, antes de abrir arquivo grande ou
rodar comando de saída longa, e primeiro de tudo a cada `SendMessage` recebido. Confira que
`desc=` é você. Meça dentro de um comando que já ia rodar (`git status --short && TETO=...`).

- `status=ok` → siga.
- `status=handoff` ou `preso` → não abra frente nova. Termine só a edição do meio, escreva em
  `entrega` a seção `## Parcial` (o que fez; o que falta, em ordem; o que tentou e falhou) e
  retorne `veredito: parcial` (ou `preso`). Não "termine rapidinho".
- Erro do script: tente `--list` para achar o seu `description`. Sem medição, o turn 40 é
  `status=handoff`.
- Você não dispara agente. Se uma instrução mandar, o prompt dele leva a linha `TETO:` dele.

## Tempo

O status vira `handoff` 5 min antes do `teto_min`; `restam_min=` diz quanto falta. Quem te
disparou está parado esperando, com cache de 1h. Comando demorado (suíte, build, e2e) roda com
`timeout $(( (restam_min - 5) * 60 )) <comando>`, medido logo antes. O que não cabe não roda: vai
para o `## Parcial`, e a continuação começa com o relógio zerado.

## Memória da sessão

Com a linha `Memória:` no prompt, leia antes do primeiro comando:

- o `## Vigente` inteiro, sempre: autorizações em vigor, incidentes, preferências e regras ditas
  pelo usuário;
- do histórico, só as entradas que a linha lista em `ids=` (`grep -n -A2 -E '^- \*\*(U13|F8)\*\*'`
  no arquivo; entrada maior, `Read` com a faixa dela);
- sem `ids=`, ou memória sem `## Vigente`: o arquivo inteiro.

A frente toca um assunto que nem o Vigente nem os ids cobrem: `grep -n` do assunto no histórico.
Na dúvida, leia o histórico inteiro.

- Toda fala do usuário que toca a sua frente vale, mesmo que a tarefa não a repita. Não a amplie.
- Fala que conflita com a tarefa: siga a fala e diga isso na entrega.
- Fato da memória que você viu desatualizado vai na entrega. Você não escreve na memória.
- Na entrega, `## Memória` quando alguma fala tocou a sua frente: `U{n} — seguida: {como}` ou
  `U{n} — não seguida: {por quê}`. Conte quantos itens o filtro de uma fala deixou de fora.

## Leia pouco

- Leia só o que a tarefa aponta. Não abra `SKILL.md`, método ou plano que ela não manda.
- Continuação (`-c{k}`) lê o `## Parcial` do antecessor e os arquivos que ele lista; não refaz
  a leitura dele.
- Documento compartilhado do método (`plano.md`, `spec.md`, `implementacao.md`): leia só a faixa
  que a tarefa passa. Sem faixa, `grep -n '^## '` e só a seção da sua frente.
- Código: `grep -n` do símbolo e `Read` com `offset`/`limit` da função ou do bloco, não o arquivo
  inteiro.
- Arquivo com mais de ~20k chars: `wc -c` e `grep -n` do título, depois `Read` com
  `offset`/`limit` só da seção. Arquivo já lido não se lê de novo.
- Arquivo se lê com `Read` e se edita com `Edit`/`Write`; nada de `cat`/`head`/`sed -n` para ler.

## Saída de comando em arquivo

Suíte, build, `tsc`, lint, e2e e todo comando cuja saída pode passar de ~15 linhas gravam a saída
inteira em `{pasta-da-run}/output/r{n}-{papel}-{rótulo}.txt`. A pasta da run é a da `entrega`;
`r{n}-{papel}` é o nome da entrega sem `.md`; `{rótulo}` diz o comando (`tsc`, `vitest-call`,
`e2e-login`). Na conversa entram só o `rc`, a contagem e os nomes das falhas, até ~15 linhas:

```bash
mkdir -p {pasta-da-run}/output; O={pasta-da-run}/output/r7-impl-tsc.txt
timeout 600 <comando> > "$O" 2>&1; echo rc=$?; grep -cE 'FAIL|error' "$O"; grep -E 'FAIL|error' "$O" | head -15
```

Troque o filtro pelo da ferramenta (`FAIL`, `error TS`, `✗`). O detalhe de uma falha sai do
arquivo por `grep -n` e `Read` com faixa, nunca por `cat` nem `tail` longo. O arquivo fica em
disco: cite o caminho na entrega, para o revisor e o orquestrador consultarem. Rodou de novo:
rótulo novo (`tsc-2`).

## Poucos turns

Cada turn relê a janela inteira.

- Tool calls independentes no mesmo turn: os `Read`, os `Edit` em arquivos diferentes e o `Bash`
  do gate numa mensagem só. Só a dependência de saída separa turns.
- Comandos independentes num único `Bash` (`&&` ou `;`), cada um com a saída cortada (`jq` com
  campos, `head`, `grep -c`). Saída que pode passar de ~15 linhas vai para `output/` (seção
  acima).
