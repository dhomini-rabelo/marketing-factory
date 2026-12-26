"""Gera PASTA/lotes/*.md a partir do banco (so leitura). Uso: python3 preparar_lotes.py --pasta PASTA"""
import argparse
import json
import re
import sqlite3
import sys
from collections import Counter
from pathlib import Path

from comum import PRECO, banco, normalizar, projeto, url_video

TETO_LOTE = 110_000
INTEIRA, COMECO, FIM, RAIO = 4500, 1200, 600, 180
PUBLI = re.compile(r"cupom|coupon|affiliat|afiliad|sponsor|patrocin|\bpubli\b|publicidade|parceria|partner|discount|desconto|promo code|\bcode\b|commission|comiss", re.I)
LINK = re.compile(r"https?://|www\.|\b[\w\-]+\.(?:com|io|ai|ly|link)/", re.I)
SOCIAL = re.compile(r"instagram|facebook|twitter|x\.com|linkedin|tiktok|discord|whatsapp|t\.me|threads", re.I)


def cortar(texto, limite):
    if len(texto) <= limite:
        return texto
    corte = texto.rfind(' ', 0, limite)
    return texto[:corte if corte > limite * 0.7 else limite].rstrip() + ' [...]'


def descricao(texto, limite, teto_extra):
    texto = re.sub(r'\n\s*\n+', '\n', (texto or '').strip())
    partes = [cortar(texto, limite)]
    resto = texto[len(partes[0].removesuffix(' [...]')):] if len(texto) > limite else ''
    linhas = [l.strip() for l in resto.split('\n') if PUBLI.search(l) or LINK.search(l)]
    linhas = list(dict.fromkeys(linhas))
    # publicidade primeiro, depois link que nao e rede social, depois o resto
    linhas.sort(key=lambda l: 0 if PUBLI.search(l) else 2 if SOCIAL.search(l) else 1)
    usado = 0
    escolhidas = []
    for l in linhas:
        l = cortar(l, 200)
        if usado + len(l) > teto_extra:
            break
        escolhidas.append(l)
        usado += len(l) + 1
    if escolhidas:
        partes.append('[linhas com link ou publicidade]')
        partes += escolhidas
    return '\n'.join('  ' + l for p in partes for l in p.split('\n') if l.strip()) or '  (vazia)'


def padroes_de(cfg):
    """{rotulo: padrao} das janelas: cada concorrente (mencao e grafia extra), outras marcas e preco."""
    padroes = {c['key']: '|'.join(c['patterns'][k] for k in ('mention', 'extra') if k in c['patterns']) for c in cfg['competitors']}
    if cfg.get('otherBrands'):
        padroes['outras'] = '|'.join(rf'\b{re.escape(n)}\b' for n in cfg['otherBrands'])
    padroes['preco'] = PRECO
    return padroes


def trecho_transcricao(texto, verba_janelas, padroes):
    texto = ' '.join((texto or '').split())
    if len(texto) <= INTEIRA:
        return texto, False
    ini, fim = COMECO, len(texto) - FIM
    achados = {k: [m.start() for m in re.finditer(p, texto, re.I) if ini <= m.start() < fim] for k, p in padroes.items()}
    filas = {k: v for k, v in achados.items() if v}
    janelas, usado = [], 0
    # rodizio entre rotulos (cada marca, preco, outras), para nenhum assunto tomar a verba toda
    while filas and usado < verba_janelas:
        for k in list(filas):
            pos = filas[k].pop(0)
            if not filas[k]:
                del filas[k]
            a, b = max(ini, pos - RAIO), min(fim, pos + RAIO)
            novo = (b - a) - sum(max(0, min(b, y) - max(a, x)) for x, y in janelas)
            if novo < 60 or usado + novo > verba_janelas:
                continue
            janelas.append((a, b))
            usado += novo
        if verba_janelas - usado < 60:
            break
    faixas = []
    for a, b in sorted([(0, ini), (fim, len(texto))] + janelas):
        if faixas and a <= faixas[-1][1] + 40:
            faixas[-1][1] = max(faixas[-1][1], b)
        else:
            faixas.append([a, b])

    def alinhar(a, b):
        if a > 0:
            a = texto.find(' ', a) + 1 or a
        if b < len(texto):
            b = texto.rfind(' ', 0, b) if texto.rfind(' ', 0, b) > a else b
        return texto[a:b]

    return ' [...] '.join(alinhar(a, b) for a, b in faixas), True


def cabecalho(v):
    data = v['publicado'] or ''
    data = f'{data[:4]}-{data[4:6]}-{data[6:8]}' if len(data) == 8 else '?'
    dur = v['duracao']
    dur = f'{dur // 60}:{dur % 60:02d}' if dur is not None else '?'
    oficial = ' (CANAL OFICIAL da marca)' if v['oficial'] else ''
    return (f"### {v['video_id']}\nurl: {url_video(v['video_id'])}\ntitulo: {v['titulo']}\n"
            f"canal: {v['canal']} [{v['canal_id']}] | inscritos: {v['inscritos']} | views: {v['views']} | data: {data} | duracao: {dur}\n"
            f"grupo da selecao: {v['grupo']}/{v['sel_idioma']}{oficial}\n")


def bloco_transcricao(v, verba, padroes):
    corpo, cortada = trecho_transcricao(v['texto'], verba, padroes)
    rotulo = f"{v['t_idioma']}, {v['origem']}, {'trechos' if cortada else 'inteira'}"
    return (cabecalho(v) + f"descricao:\n{descricao(v['descricao'], 700, 600)}\n"
            f"transcricao ({rotulo}):\n  {corpo}\n\n")


def bloco_metadados(v):
    tags = json.loads(v['tags'] or '[]')[:10]
    return (cabecalho(v) + f"tags: {'; '.join(tags) or '(sem)'}\n"
            f"descricao:\n{descricao(v['descricao'], 400, 400)}\n\n")


def distribuir(itens, n):
    """itens: (chave_de_mistura, ordem, bloco). Espalha cada marca/idioma pelos n lotes e equilibra o tamanho."""
    lotes = [{'tam': 0, 'qtd': Counter(), 'itens': []} for _ in range(n)]
    for chave, ident, bloco in sorted(itens, key=lambda i: (i[0], -len(i[2]), i[1])):
        media = min(l['tam'] for l in lotes)
        alvo = min(lotes, key=lambda l: (l['tam'] - media > 6000, l['qtd'][chave], l['qtd'][chave[0]], l['tam']))
        alvo['tam'] += len(bloco)
        alvo['qtd'][chave] += 1
        alvo['qtd'][chave[0]] += 1
        alvo['itens'].append((ident, bloco))
    return lotes


def gravar(destino, nome, titulo, itens):
    letras = 'abcdefgh'
    ids = {}
    for letra, lote in zip(letras, itens):
        arq = destino / f'{nome}-{letra}.md'
        cab = f"# Lote {nome}-{letra}: {titulo} ({len(lote['itens'])} itens)\n\n"
        arq.write_text(cab + ''.join(b for _, b in sorted(lote['itens'])), encoding='utf-8')
        ids[arq.name] = [i for i, _ in lote['itens']]
    return ids


ELOGIO = set("""great good nice awesome amazing excellent thanks thank you so much for the this video very helpful useful love loved it
cool wow super best ever informative explanation tutorial content sir bro man mate well done keep up work your is was are a an and of my me i really
obrigado obrigada muito bom boa otimo otima excelente parabens pelo pela video vc voce amei adorei show top demais perfeito perfeita maravilhoso
maravilhosa conteudo aula dica dicas explicacao didatica gostei valeu grato gratidao deus te abencoe prof professor professora incrivel sensacional
mto mt da de do que o e a os as um uma sua seu foi esse essa este esta""".split())


def comentario_util(texto):
    t = normalizar(texto.replace('@[removido]', ''))
    palavras = re.findall(r'[a-z0-9]+', t)
    if not palavras:
        return False
    if '?' in t:
        return True
    return not (len(t) <= 120 and all(p in ELOGIO for p in palavras))


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument('--pasta', required=True)
    a = p.parse_args(argv)
    try:
        padroes = padroes_de(projeto.da_pasta(a.pasta))
        preparar(Path(a.pasta), padroes)
    except (projeto.ConfigInvalida, OSError, sqlite3.Error) as e:
        print(f'erro: {e}')
        return 1
    return 0


def preparar(pasta, padroes):
    destino = pasta / 'lotes'
    con = sqlite3.connect(f'file:{banco(pasta.resolve())}?mode=ro', uri=True)
    con.row_factory = sqlite3.Row
    videos = [dict(r) for r in con.execute("""
        select v.*, s.grupo, s.idioma sel_idioma, s.oficial, t.texto, t.idioma t_idioma, t.origem, t.status
        from videos v left join selecao s on s.tipo='video' and s.chave=v.video_id
        left join transcricoes t using(video_id) where v.canal_id is not null order by v.video_id""")]
    com_texto = [v for v in videos if v['status'] == 'ok' and (v['texto'] or '').strip()]
    ids_t = {v['video_id'] for v in com_texto}
    sem_texto = [v for v in videos if v['video_id'] not in ids_t]
    destino.mkdir(parents=True, exist_ok=True)
    for velho in destino.glob('*.md'):
        velho.unlink()

    chave = lambda v: (v['grupo'] or '', v['sel_idioma'] or '')
    for verba in range(3000, 0, -100):
        lt = distribuir([(chave(v), v['video_id'], bloco_transcricao(v, verba, padroes)) for v in com_texto], 6)
        if max(l['tam'] for l in lt) <= TETO_LOTE - 200:
            break
    ids = gravar(destino, 'transcricao', 'videos com transcricao', lt)
    ids.update(gravar(destino, 'metadados', 'videos sem transcricao',
                      distribuir([(chave(v), v['video_id'], bloco_metadados(v)) for v in sem_texto], 2)))

    # todo video em exatamente um lote
    conta = Counter(i for lista in ids.values() for i in lista)
    assert set(conta) == {v['video_id'] for v in videos} and set(conta.values()) == {1}, 'video fora ou repetido'

    por_id = {v['video_id']: v for v in videos}
    blocos, total, mantidos = [], 0, 0
    for (vid,) in con.execute('select distinct video_id from comentarios order by 1').fetchall():
        v = por_id.get(vid)
        if not v:  # comentários pedidos por id, sem os metadados do vídeo
            continue
        linhas = []
        for c in con.execute('select * from comentarios where video_id=? order by coalesce(likes,0) desc, n', (vid,)):
            total += 1
            if not comentario_util(c['texto'] or ''):
                continue
            marcas = (' [dono do canal]' if c['do_dono_do_canal'] else '') + (' [resposta]' if c['eh_resposta'] else '')
            linhas.append(f"- n={c['n']} likes={c['likes'] or 0}{marcas}: {cortar(' '.join(c['texto'].split()), 350)}\n")
        mantidos += len(linhas)
        if linhas:
            blocos.append((chave(v), vid, f"### {vid}\nurl: {url_video(vid)}\ntitulo: {v['titulo']}\ncanal: {v['canal']} | "
                           f"grupo: {v['grupo']}/{v['sel_idioma']}{' (CANAL OFICIAL)' if v['oficial'] else ''}\n{''.join(linhas)}\n"))
    ids_c = gravar(destino, 'comentarios', 'comentarios por video (likes)', distribuir(blocos, 2))
    assert sorted(i for l in ids_c.values() for i in l) == sorted(b[1] for b in blocos)

    # apoio para class_canais
    canais = []
    for c in con.execute('select * from canais order by canal_id').fetchall():
        nossos = [v for v in videos if v['canal_id'] == c['canal_id']]
        if not nossos and not c['canal_id']:
            continue
        links = c['links'] or '[]'
        try:
            links = '; '.join(map(str, json.loads(links)[:8]))
        except ValueError:
            pass
        lista = con.execute('select titulo, views from videos_do_canal where canal_id=? order by posicao limit 8', (c['canal_id'],)).fetchall()
        bloco = (f"### {c['canal_id']}\nurl: https://www.youtube.com/channel/{c['canal_id']}\nnome: {c['nome']} | handle: {c['handle']} | "
                 f"inscritos: {c['inscritos']} | pais: {c['pais']} | videos no canal: {c['n_videos']}\n"
                 f"descricao: {cortar(' '.join((c['descricao'] or '').split()), 400)}\nlinks: {links}\n"
                 + 'videos coletados:\n' + ''.join(f"- {url_video(v['video_id'])} | {v['titulo']} | views {v['views']}\n" for v in nossos[:6])
                 + 'recentes na aba /videos: ' + ' || '.join(f"{t} ({n})" for t, n in lista) + '\n\n')
        grupo = nossos[0]['grupo'] if nossos else ''
        idioma = nossos[0]['sel_idioma'] if nossos else ''
        canais.append(((grupo or '', idioma or ''), c['canal_id'], bloco))
    gravar(destino, 'canais', 'canais (apoio para class_canais)', distribuir(canais, 2))

    print(f'videos={len(videos)} com_transcricao={len(com_texto)} sem={len(sem_texto)} verba_janelas={verba}')
    print(f'comentarios={total} mantidos={mantidos} videos_com_comentario={len(blocos)} canais={len(canais)}')
    for arq in sorted(destino.glob('*.md')):
        texto = arq.read_text(encoding='utf-8')
        print(f"{arq.name}\t{len(texto)} chars\t{texto.count(chr(10) + '### ')} itens")


if __name__ == '__main__':
    sys.exit(main())
