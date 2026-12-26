#!/usr/bin/env bash
# Mede a PRÓPRIA ocupação de janela de contexto, lendo o transcript ao vivo.
#
# Uso:
#   medir-janela.sh <nonce>    # dentro de um subagente: o nonce é o `description` do spawn
#   medir-janela.sh --self     # FALLBACK: acha o transcript ativo mais recente da sessão
#   medir-janela.sh --main     # no loop principal (nível 0)
#   medir-janela.sh --list     # diagnóstico: lista os descriptions recentes da sessão
#
# Saída (uma linha):
#   janela=118539 teto=140000 pct=84 turns=33 teto_turns=50 taxa=1084 proj=161899 proxima=73 min=31 teto_min=45 restam_min=14 status=handoff fonte=exato desc="E2-01-045"
#   status=handoff quando janela >= teto OU quando a PROJEÇÃO até a próxima medição o alcança.
#   status=preso   quando turns >= teto_turns e a `taxa` é baixa (< TAXA_MIN): muitos turns
#                  rendendo quase nada, que é assinatura de laço, não de trabalho longo.
#
# Teto de janela: TETO=180000 medir-janela.sh <nonce>   (default 140000)
# Teto de turns: TETO_TURNS=80 medir-janela.sh <nonce>   (default 50)
# Taxa mínima para não ser laço: TAXA_MIN=800 medir-janela.sh <nonce>   (default 400)
# Margem antes do teto de turns: MARGEM_TURNS=5 medir-janela.sh <nonce>   (default 5)
#   O status vira handoff/preso em `turns >= TETO_TURNS - MARGEM_TURNS` (45), para
#   sobrar turns de escrever o handoff SEM passar de 50, e `proxima` nunca passa de 45.
# Passo de medição: PASSO=40 medir-janela.sh <nonce>   (default 25 turns)
#   O passo tem que caber DUAS vezes no teto de turns, senão a segunda medição
#   já nasce do outro lado dele: com TETO_TURNS=50, um passo de 40 mediria em 40
#   e só de novo em 80. Se você subir TETO_TURNS, suba o PASSO junto.
# Teto de tempo: TETO_MIN=45 medir-janela.sh <nonce>   (default 0 = desligado; 55 quando o
#   nonce casado começa com `orq-`, para o sucessor que copiar um comando sem TETO_MIN)
#   Minutos desde o início do agente, em `min=`; `restam_min=` é o que falta até o teto.
#   O status vira handoff em `min >= TETO_MIN - MARGEM_MIN` (MARGEM_MIN, default 5), para
#   sobrar tempo de escrever o handoff ou o `## Parcial`. Uma pausa maior que
#   PAUSA_RESET_MIN (default 60) zera o relógio: o agente ficou parado (esperando a
#   resposta do usuário, por exemplo) e o cache dele já expirou nessa pausa. A última
#   mensagem com `[mensagem do usuário, verbatim]` ou `[resposta do usuário ao
#   AskUserQuestion, verbatim]` (evento `user` de texto, nunca `tool_result`) também zera.
#   Por que 45 no filho e 55 no orquestrador da sem-nivel-0: o cache dos orquestradores dura
#   1h, e nenhuma espera por um filho de 45 deve chegar perto disso. Desligado por padrão
#   (fora o `orq-`) para não mudar as outras skills.
#
# Registro: toda medição que imprime a linha também anexa
#   data<TAB>desc<TAB>janela<TAB>turns<TAB>min<TAB>status
#   em .claude/tmp/orquestracoes/medicoes.tsv (resolvido a partir da pasta deste script, não
#   do cwd). Falha na escrita é ignorada: o stdout e o exit code não mudam.
#
# ---------------------------------------------------------------------------
# Por que este script foi endurecido (medido no grupo 045)
#
# A alavanca "o agente se auto-mede" falhou DUAS vezes seguidas, e não por
# desobediência: o planejador da subtask 01 chamou o script UMA vez, o nonce
# `E2-01-plan-045` foi REJEITADO (exit 65), ele nunca tentou de novo e fechou em
# 129% do teto. A causa está em disco e é verificável: varrendo 1.628 arquivos
# `*.meta.json` de todas as sessões, apenas 10 descriptions seguem a convenção de
# nonce — e todos os 10 são orquestradores de etapa disparados pelo NÍVEL 0. Os
# filhos que o `E2` dispara aparecem como "Planejador Opus subtask 02",
# "Planejador fresco subtask 03": rótulos legíveis, não o nonce que o prompt
# mandava usar na medição. Ou seja, o `description` do spawn e o `{nonce}` do
# corpo do prompt divergiam — e a medição por nonce estava condenada a falhar.
#
# Três consertos saíram daí, todos aqui:
#   1. O casamento por nonce é TOLERANTE: exato → case-insensitive → substring,
#      e o modo casado sai em `fonte=` para você saber o que aconteceu.
#   2. Existe `--self`, que não depende de nonce nenhum: pega o transcript de
#      subagente mais recentemente escrito da sessão e IMPRIME o `desc=` que
#      casou, para você conferir que é você mesmo.
#   3. O erro é ACIONÁVEL: em vez de só falhar, lista os descriptions candidatos
#      da sessão, para o agente corrigir e tentar de novo no mesmo turn.
# ---------------------------------------------------------------------------
#
# Por que a projeção existe. Medir só o valor atual falha no caso que ela deveria pegar:
# num grupo medido, o resync do backend mediu-se UMA vez, no turn 68 de 172, e recebeu
# `janela=181343 pct=72 status=ok`. A janela cresceu mais 70k DEPOIS desse único
# checkpoint e o agente fechou em 251.408 — acima do teto, sem nunca pedir handoff.
# O valor instantâneo estava certo; o que faltava era a DERIVADA. Por isso:
#
#   taxa   = crescimento médio por turn na metade mais recente da execução
#   proj   = janela projetada daqui a PASSO turns (janela + taxa × PASSO)
#   proxima= em que turn medir de novo (turns + PASSO)
#
# `status=handoff` dispara pela projeção — antes do estouro, não depois dele.
#
# PISO (default 60%) evita o falso positivo simétrico: um agente ainda em 40% da
# janela, com uma `taxa` alta e ruidosa vinda de poucos turns, projetaria estouro e
# pediria handoff cedo demais. Abaixo do piso a projeção é só informativa — o agente
# segue trabalhando e remede no `proxima`. Acima do piso ela decide.
# Configurável: PISO=70 medir-janela.sh <nonce>
#
# Por que existe um teto de TURNS além do teto de janela. Os dois medem riscos
# diferentes, e o de janela não cobre o do outro:
#
#   - O teto de janela é SEGURANÇA: previne o agente morrer no meio do trabalho.
#     Ele dispara em quem tem `taxa` alta.
#   - O teto de turns é CUSTO: o gasto de um agente é a integral do contexto ao
#     longo dos turns. Como a janela cresce ~linear, o custo cresce com o QUADRADO
#     do número de turns — `taxa × turns² / 2`. Quem tem muitos turns é quem tem
#     custo a economizar, mesmo com a janela sob controle.
#
# Medido numa run de planejamento (16 transcripts, 76M tokens): um filho fez 226
# turns com `taxa` de 987 — janela de 27k no primeiro turn a 250k no último. Ele
# sozinho consumiu 37,3M de tokens, 49% da run inteira, e 82% do custo dele foi
# releitura de contexto. Partido em 4 agentes de ~56 turns, o mesmo trabalho custaria
# 12,7M em vez de 31,3M: cada sucessor recomeça perto do zero e o termo quadrático é
# dividido por 4. O teto de janela pegaria esse agente bem antes do fim — mas só porque a
# `taxa` dele era alta o bastante.
#
# O caso que SÓ o teto de turns pega é o inverso: taxa baixa com muitos turns. Um
# agente em laço de baixo rendimento (`taxa` ~300, tipo repetir um `git status` e
# tentar de novo) precisa de ~400 turns para tocar 140k. São ~24M de tokens sem o teto
# de janela piscar uma vez.
#
# Por isso o `status=preso` é separado do `handoff`, e não é sinônimo dele:
#
#   turns >= teto_turns e taxa <  TAXA_MIN  -> preso    (rende quase nada: provável laço)
#   turns >= teto_turns e taxa >= TAXA_MIN  -> handoff  (trabalho longo e legítimo)
#
# `handoff` significa "encheu, continue num sucessor fresco". `preso` significa "pare
# e reporte" — porque um sucessor que herda o mesmo estado repete o mesmo laço, e aí
# o custo é pago duas vezes. Quem decide entre relançar e intervir é o nível 0.
#
# O discriminador é a `taxa`, e NÃO o `pct`. A primeira versão desta regra usava
# `pct < PISO` e classificava errado o caso mais importante: o filho de 226 turns
# citado acima estava em 86k (pct 57) no turn 60, e teria sido declarado `preso`
# fazendo trabalho legítimo. O que separa laço de trabalho é quanto cada turn RENDE.
#
# Calibração do TAXA_MIN, medida com a `taxa` DESTE script (metade recente) nos 15
# filhos daquela run: o intervalo produtivo foi de 684 (o filho de 226 turns, que
# desacelera no fim) a 7.779 (um escritor de documento). Um laço de baixo rendimento
# gira em 200–300. O default 400 fica nesse vão, de propósito mais perto do lado do
# laço, porque os dois erros não custam igual: chamar de `handoff` um laço custa um
# sucessor (e o nível 0 vê a mesma etapa dando handoff duas vezes, que é sinal já
# previsto no ledger); chamar de `preso` um agente saudável para o trabalho dele.
#
# Por que funciona: cada turn do transcript grava um bloco `usage`, e o arquivo é
# append-only DURANTE a execução. A soma input + cache_read + cache_creation do último
# turn é a ocupação real da janela — o mesmo número que o pai recebe como
# `subagent_tokens` no bloco de uso do retorno.
#
# Dependência: `python3` (presente no ambiente). NÃO use `jq` aqui — ele está AUSENTE
# nesta máquina, e a versão anterior deste script falhava em silêncio por causa disso:
# num grupo medido, NENHUMA medição rodou e um agente chegou a 244,7k (98% do teto) sem
# ninguém notar.

set -uo pipefail

MEDICOES_TSV="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/../../../tmp/orquestracoes/medicoes.tsv"

alvo="${1:-}"

if [ -z "$alvo" ]; then
  echo "erro: uso: medir-janela.sh <nonce> | --self | --main | --list" >&2
  exit 64
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "erro: python3 ausente — sem ele não há como ler o transcript" >&2
  exit 68
fi

TETO="${TETO:-140000}" PASSO="${PASSO:-25}" PISO="${PISO:-60}" \
TETO_TURNS="${TETO_TURNS:-50}" TAXA_MIN="${TAXA_MIN:-400}" MARGEM_TURNS="${MARGEM_TURNS:-5}" \
TETO_MIN="${TETO_MIN:-}" MARGEM_MIN="${MARGEM_MIN:-5}" PAUSA_RESET_MIN="${PAUSA_RESET_MIN:-60}" \
ALVO="$alvo" CWD="$PWD" MEDICOES_TSV="$MEDICOES_TSV" python3 <<'PY'
import datetime, glob, json, os, sys

teto = int(os.environ["TETO"])
passo = max(1, int(os.environ["PASSO"]))
piso = int(os.environ["PISO"])
teto_turns = int(os.environ["TETO_TURNS"])
taxa_min = int(os.environ["TAXA_MIN"])
margem_turns = max(0, int(os.environ["MARGEM_TURNS"]))
teto_min_env = os.environ["TETO_MIN"].strip()  # vazio = não veio; o default sai do desc casado
margem_min = max(0, int(os.environ["MARGEM_MIN"]))
pausa_reset_min = max(1, int(os.environ["PAUSA_RESET_MIN"]))
alvo = os.environ["ALVO"]
cwd = os.environ["CWD"]

base = os.path.join(os.path.expanduser("~"), ".claude", "projects")
sessao = os.environ.get("CLAUDE_CODE_SESSION_ID", "")
# O slug do projeto é o cwd com "/" trocado por "-" (ex.: /home/x/y -> -home-x-y).
slug = cwd.replace("/", "-")


def falhar(msg, codigo):
    print("erro: " + msg, file=sys.stderr)
    sys.exit(codigo)


def metas():
    """Todos os *.meta.json visíveis, do escopo mais estreito para o mais largo."""
    escopos = []
    if sessao:
        escopos.append(os.path.join(base, "*", sessao, "subagents", "*.meta.json"))
    escopos.append(os.path.join(base, slug, "*", "subagents", "*.meta.json"))
    escopos.append(os.path.join(base, "*", "*", "subagents", "*.meta.json"))
    for padrao in escopos:
        achados = glob.glob(padrao)
        if achados:
            return achados
    return []


def descricao(caminho):
    try:
        with open(caminho, "r", encoding="utf-8", errors="replace") as f:
            return (json.load(f) or {}).get("description") or ""
    except Exception:
        return ""


def candidatos():
    """[(mtime, caminho_meta, description)] ordenado do mais recente para o mais antigo."""
    saida = []
    for m in metas():
        try:
            saida.append((os.path.getmtime(m), m, descricao(m)))
        except OSError:
            continue
    saida.sort(reverse=True)
    return saida


def transcript_de(meta):
    return meta[: -len(".meta.json")] + ".jsonl"


def ativo(caminho):
    return os.path.isfile(caminho) and os.path.getsize(caminho) > 0


# ---------------------------------------------------------------- modos

if alvo == "--list":
    for mtime, meta, desc in candidatos()[:25]:
        print('desc="%s" transcript=%s' % (desc, os.path.basename(transcript_de(meta))))
    sys.exit(0)

fonte = ""
desc_casada = ""

if alvo == "--main":
    if not sessao:
        falhar("CLAUDE_CODE_SESSION_ID ausente — sem ele não há como identificar a sessão", 67)
    achados = sorted(
        glob.glob(os.path.join(base, "*", sessao + ".jsonl")),
        key=os.path.getmtime,
        reverse=True,
    )
    if not achados:
        falhar('transcript do loop principal não encontrado para a sessão "%s"' % sessao, 66)
    transcript = achados[0]
    fonte, desc_casada = "main", "--main"

elif alvo == "--self":
    # Sem nonce: o transcript de subagente escrito mais recentemente é, quase
    # sempre, o seu — o pai está parado esperando você. Por isso o `desc=` sai na
    # linha: se ele não for você, ignore a leitura e meça de novo com o nonce certo.
    escolhido = None
    for _mtime, meta, desc in candidatos():
        t = transcript_de(meta)
        if ativo(t):
            escolhido, desc_casada = t, desc
            break
    if not escolhido:
        falhar("nenhum transcript de subagente ativo nesta sessão (rode --list para ver o que existe)", 65)
    transcript, fonte = escolhido, "self-mtime"

else:
    lista = candidatos()
    escolhido = None
    # Tolerância deliberada: o modo que casou sai em `fonte=`, então uma medição
    # por substring nunca se disfarça de casamento exato.
    for modo, teste in (
        ("exato", lambda d: d == alvo),
        ("ci", lambda d: d.lower() == alvo.lower()),
        ("substring", lambda d: alvo.lower() in d.lower() or d.lower() in alvo.lower()),
    ):
        for _mtime, meta, desc in lista:
            if desc and teste(desc) and ativo(transcript_de(meta)):
                escolhido, fonte, desc_casada = transcript_de(meta), modo, desc
                break
        if escolhido:
            break
    if not escolhido:
        recentes = [d for _m, _p, d in lista[:8] if d]
        falhar(
            'nenhum subagente com description ~ "%s".\n'
            "       O nonce da medição É o parâmetro `description` do spawn — se quem te "
            "disparou escreveu outro rótulo lá, nenhum nonce vai casar.\n"
            "       NÃO desista depois de UM erro: tente `medir-janela.sh --self` (acha o "
            "transcript ativo mais recente e imprime o desc= que casou).\n"
            "       Descriptions recentes desta sessão: %s" % (alvo, recentes or "nenhuma"),
            65,
        )
    transcript = escolhido

if not os.path.isfile(transcript):
    falhar('transcript não encontrado para "%s"' % alvo, 66)

# ---------------------------------------------------------------- medição

janelas = []
momentos = []
ultimo_id = None
ultima_msg_usuario = None

# Mensagem do usuário repassada pelo nível 0 (texto, nunca `tool_result`): o prefixo vem
# nas primeiras linhas, depois do cabeçalho do SendMessage ("The coordinator sent a message
# while you were working:").
MARCAS_USUARIO = (
    "[mensagem do usuário, verbatim]",
    "[resposta do usuário ao AskUserQuestion, verbatim]",
)


def _e_mensagem_do_usuario(conteudo):
    if isinstance(conteudo, str):
        textos = [conteudo]
    elif isinstance(conteudo, list):
        textos = [
            b.get("text") or ""
            for b in conteudo
            if isinstance(b, dict) and b.get("type") == "text"
        ]
    else:
        return False
    return any(m in t[:300] for t in textos for m in MARCAS_USUARIO)


with open(transcript, "r", encoding="utf-8", errors="replace") as f:
    for linha in f:
        linha = linha.strip()
        if not linha:
            continue
        try:
            evento = json.loads(linha)
        except json.JSONDecodeError:
            # última linha pode estar sendo escrita agora (transcript ao vivo)
            continue
        if evento.get("timestamp"):
            momentos.append(evento["timestamp"])
        if evento.get("type") == "user" and evento.get("timestamp"):
            if _e_mensagem_do_usuario((evento.get("message") or {}).get("content")):
                ultima_msg_usuario = evento["timestamp"]
        if evento.get("type") != "assistant":
            continue
        msg = evento.get("message") or {}
        uso = msg.get("usage")
        if not uso:
            continue
        # DEDUPLIQUE POR message.id. O transcript grava um evento `assistant` por bloco de
        # conteúdo — `thinking`, `text` e cada `tool_use` viram eventos separados, todos
        # repetindo o MESMO objeto `usage`. Contar evento em vez de turn inflava `turns` e
        # diluía a `taxa` na mesma proporção: num filho medido, 337 eventos para 226 turns
        # reais (1,49×), com `taxa` caindo de 987 para 483. Enquanto só existia teto de
        # janela isso passava, porque `janela` é o último valor e não depende da contagem.
        # Com teto de TURNS, os dois campos deturpados decidem status — e a `taxa` diluída
        # jogava um agente produtivo para dentro da faixa de laço.
        mid = msg.get("id")
        janela_evento = (
            (uso.get("input_tokens") or 0)
            + (uso.get("cache_read_input_tokens") or 0)
            + (uso.get("cache_creation_input_tokens") or 0)
        )
        if mid is not None and mid == ultimo_id:
            janelas[-1] = janela_evento   # mesmo turn: sobrescreve, não acumula
        else:
            janelas.append(janela_evento)
            ultimo_id = mid

turns = len(janelas)
janela = janelas[-1] if janelas else 0

# Taxa = crescimento médio por turn na METADE MAIS RECENTE da execução. A metade
# recente, e não a run inteira, porque o arranque de todo agente é um degrau (o
# baseline entra de uma vez) que achataria a média e esconderia justamente a fase
# em que a janela dispara.
meio = turns // 2
taxa = 0
if turns - meio >= 2:
    taxa = max(0, (janela - janelas[meio]) // (turns - meio))

# O teto de turns é um LIMITE, não um alvo: o agente não pode passar do turn 50, e
# escrever o handoff consome turns. Por isso o corte efetivo é `teto_turns - margem`
# (default 45), e a próxima medição nunca é marcada para depois dele. Com o passo
# puro, um agente medido nos turns 20 e 45 só mediria de novo no 70 — e cruzaria o
# 50 sem que nenhuma medição o visse.
corte_turns = max(1, teto_turns - margem_turns)
proxima = min(turns + passo, corte_turns) if turns < corte_turns else turns
proj = janela + taxa * max(1, proxima - turns)
pct = janela * 100 // teto if teto else 0

# Tempo: minutos desde o início do agente. Uma pausa maior que `pausa_reset_min` zera o
# relógio, porque o agente estava parado (resposta do usuário, retomada por SendMessage)
# e o cache dele já expirou: contar essa pausa faria um agente retomado pedir handoff
# no primeiro turn. A última mensagem do usuário também zera: o teto de tempo protege o
# cache de quem espera, e enquanto o usuário não falava ninguém esperava por este agente.
# Sem isso, uma pausa de 5 a 59 min depois do `fim` virava handoff e orquestrador novo.
def _instante(s):
    try:
        return datetime.datetime.fromisoformat(s.replace("Z", "+00:00"))
    except (ValueError, AttributeError):
        return None


pontos = [p for p in (_instante(s) for s in momentos) if p is not None]
inicio = pontos[0] if pontos else None
for antes, depois in zip(pontos, pontos[1:]):
    if (depois - antes).total_seconds() > pausa_reset_min * 60:
        inicio = depois
reset_usuario = _instante(ultima_msg_usuario) if ultima_msg_usuario else None
if reset_usuario and (inicio is None or reset_usuario > inicio):
    inicio = reset_usuario
agora =datetime.datetime.now(datetime.timezone.utc)
minutos = int((agora - inicio).total_seconds() // 60) if inicio else 0
# Sem TETO_MIN: 55 no orquestrador (`orq-`), desligado no resto.
teto_min = max(0, int(teto_min_env)) if teto_min_env else (55 if desc_casada.startswith("orq-") else 0)
restam_min = max(0, teto_min - minutos) if teto_min else 0

# O valor absoluto sempre manda. A projeção só decide DEPOIS do piso — antes dele a
# `taxa` é ruidosa demais para justificar um handoff (que custa um baseline novo).
#
# O teto de janela tem precedência sobre o de turns: janela cheia é problema de
# janela, independente de quantos turns levou para enchê-la. O teto de turns só
# decide quando a janela ainda não decidiu, e aí a `taxa` separa o trabalho longo
# (handoff, o sucessor continua) do laço de baixo rendimento (preso, pare e reporte).
if janela >= teto or (pct >= piso and proj >= teto):
    status = "handoff"
elif turns >= corte_turns:
    status = "preso" if taxa < taxa_min else "handoff"
else:
    status = "ok"
# O teto de tempo só decide quando janela e turns não decidiram: `preso` continua `preso`.
if teto_min and status == "ok" and minutos >= teto_min - margem_min:
    status = "handoff"
print(
    'janela=%d teto=%d pct=%d turns=%d teto_turns=%d taxa=%d proj=%d proxima=%d min=%d teto_min=%d restam_min=%d status=%s fonte=%s desc="%s"'
    % (janela, teto, pct, turns, teto_turns, taxa, proj, proxima, minutos, teto_min, restam_min, status, fonte, desc_casada)
)
sys.stdout.flush()
try:  # registro best-effort (o `|| true` daqui): nada que falhe aqui muda a saída nem o exit code
    tsv = os.path.normpath(os.environ["MEDICOES_TSV"])
    os.makedirs(os.path.dirname(tsv), exist_ok=True)
    with open(tsv, "a") as f:
        f.write("%s\t%s\t%d\t%d\t%d\t%s\n" % (
            datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
            desc_casada, janela, turns, minutos, status))
except Exception:
    pass
PY
