"""Seleção de candidatos (sem rede): classifica, descarta homônimo/fora de tema e grava `selecao`.

Uso: python3 selecionar.py --pasta PASTA    grava vídeos, transcrições e canais
A regra dos comentários (escolher_comentarios) é aplicada por `coletor.py comentarios`, depois dos metadados.
Marcas e tema vêm do pesquisa.json.
"""
import argparse
import math
import os
import re
import sys
from collections import Counter, defaultdict

import coletor as c
import projeto

MAX_VIDEOS, MAX_TRANSCRICOES, MAX_TERCEIROS, MAX_POR_CANAL = 390, 145, 90, 4
COM_TOTAL, COM_CASA, COM_MIN, COM_POR_CANAL = 40, 16, 10, 2

FORMATOS = [("comparacao", r"\bvs\.?\b|versus|alternativ|compar|\bbest\b|melhor|top \d"),
            ("resenha", r"review|resenha|an[aá]lise|vale a pena|worth it|honest|testei|i tried|i tested"),
            ("tutorial", r"tutorial|how to|como |passo a passo|guide|guia|setup|getting started|aprenda")]
PT = r"[ãõ]|ção|\b(voc[eê]|n[aã]o|uma|fazer|ferramenta|melhor|seu|sua|em|pelo|suas|seus|aula|dicas)\b"
ES = r"[ñ¿¡]|ción|\b(cómo|los|las|el|una|del|mejor|herramienta|tus)\b"
EN = r"\b(the|how|to|your|with|for|and|review|best|free|is|you|this)\b"
OUTRO = (r"[Ѐ-ӿ֐-ۿऀ-๿぀-ヿ一-鿿가-힯]|[ơưđạảấầẩậắằẳặẹẻẽếềểễệ]"
         r"|\b(kaise|karen|hindi|r[eé]union|comment utiliser|comment |wie |f[uü]r|nas[ıi]l|bagaimana|cara )\b")


def achar(padrao, texto):
    return re.search(padrao, texto, re.I)


def idioma_de(titulo, descricao, da_busca):
    """'pt', 'en' ou None (outro idioma). O título pesa o dobro da descrição."""
    if achar(OUTRO, titulo):
        return None
    texto = f"{titulo} {titulo} {descricao}"
    pt, es, en = (len(re.findall(p, texto, re.I)) for p in (PT, ES, EN))
    if es > pt and es >= 2:
        return None
    if pt > en or (pt and pt == en and da_busca == "pt"):
        return "pt"
    if not pt and not en and da_busca == "pt" and achar(r"como", texto):
        return "pt"
    return "en"


def marcas_de(titulo, descricao, canal, cfg):
    """(marcas citadas com contexto, motivo de descarte por homônimo)."""
    texto = f"{titulo} . {descricao} . {canal}"
    tema = cfg["topic"]
    contexto = tema.get("context") or tema["subject"]
    achadas, homonimo = [], None
    for item in cfg["competitors"]:
        padroes = item["patterns"]
        if not achar(padroes["mention"], texto):
            continue
        ruido = "homonym" in tema and achar(tema["homonym"], f"{titulo} {canal}")
        forte = "strong" in padroes and achar(padroes["strong"], texto)
        if (forte or achar(contexto, texto)) and not ruido:
            achadas.append(item["key"])
        else:
            homonimo = f"homônimo ou sem contexto do tema: {item['key']}"
    citacao = {item["key"]: item["patterns"]["mention"] for item in cfg["competitors"]}
    achadas.sort(key=lambda m: 0 if achar(citacao[m], titulo) else 1)
    return achadas, homonimo


def no_tema(titulo, descricao, cfg):
    texto = f"{titulo} . {descricao}"
    tema = cfg["topic"]
    return bool(achar(tema["subject"], texto) and ("tool" not in tema or achar(tema["tool"], texto)))


def formato_de(titulo):
    return next((nome for nome, padrao in FORMATOS if achar(padrao, titulo)), "")


def recente_desde(db):
    """Um ano antes do último pedido gravado (AAAA-MM)."""
    ref = db.execute("SELECT strftime('%Y-%m', coalesce(max(em), 'now'), '-1 year') FROM requisicoes").fetchone()
    return ref[0]


def candidatos(db, oficiais, cfg):
    """oficiais: {canal_id: marca}. Devolve (candidatos por vídeo, descartes)."""
    citacao = {item["key"]: item["patterns"]["mention"] for item in cfg["competitors"]}
    desde = recente_desde(db)
    vistos = defaultdict(list)
    for r in db.execute("SELECT r.video_id, r.canal_id, r.canal, r.titulo, r.descricao, r.views, r.duracao, r.publicado_aprox,"
                        " r.posicao, b.id, b.idioma, b.marca FROM resultados_busca r JOIN buscas b ON b.id=r.busca_id"
                        " WHERE r.tipo='video' AND r.video_id IS NOT NULL ORDER BY r.posicao"):
        vistos[r[0]].append(r)
    for canal_id, marca in oficiais.items():
        do_canal = db.execute("SELECT video_id, titulo, views, duracao, publicado_aprox FROM videos_do_canal WHERE canal_id=? ORDER BY posicao",
                              (canal_id,)).fetchall()
        melhores = sorted(do_canal, key=lambda x: -(x[2] or 0))[:4]
        for vid, titulo, views, dur, data in do_canal[:6] + melhores:
            if not any(x[1] == canal_id for x in vistos.get(vid, [])):
                vistos[vid].append((vid, canal_id, marca, titulo, "", views, dur, data, 1, None, "en", marca))
        for vid, *_ in do_canal[:6] + melhores:
            vistos[vid].sort(key=lambda x: x[9] is None)
    escolhidos_do_canal = {}
    for canal_id in oficiais:
        linhas = db.execute("SELECT video_id, views FROM videos_do_canal WHERE canal_id=? ORDER BY posicao", (canal_id,)).fetchall()
        for vid, _ in linhas[:6] + sorted(linhas, key=lambda x: -(x[1] or 0))[:4]:
            escolhidos_do_canal[vid] = canal_id

    saida, fora = {}, {}
    for vid, linhas in vistos.items():
        _, canal_id, canal, titulo, desc, views, dur, data, _, _, lingua_busca, _ = linhas[0]
        titulo, desc, canal = titulo or "", desc or "", canal or ""
        oficial = canal_id in oficiais
        if oficial and vid not in escolhidos_do_canal:
            fora[vid] = (titulo, "canal oficial: fora da cota (6 recentes + 4 mais vistos)")
            continue
        idioma = idioma_de(titulo, desc, lingua_busca)
        if not idioma:
            fora[vid] = (titulo, "outro idioma")
            continue
        marcas, homonimo = marcas_de(titulo, desc, canal, cfg)
        if oficial:
            marcas = [oficiais[canal_id]] + [m for m in marcas if m != oficiais[canal_id]]
        if not marcas and not no_tema(titulo, desc, cfg):
            fora[vid] = (titulo, homonimo or "fora de tema")
            continue
        buscas = {x[9] for x in linhas if x[9] is not None}
        pos = min(x[8] for x in linhas)
        formato = formato_de(titulo)
        pontos = (2 * min(len(buscas), 6) + (40 - pos) / 8 + math.log10((views or 0) + 1) + (2 if (data or "") >= desde else 0)
                  + (2 if formato else 0) + (3 if marcas and achar(citacao[marcas[0]], titulo) else 0))
        saida[vid] = dict(vid=vid, canal_id=canal_id or canal, canal=canal, titulo=titulo, views=views or 0, duracao=dur,
                          data=data, idioma=idioma, grupo=marcas[0] if marcas else "categoria", marcas=marcas,
                          oficial=oficial, formato=formato, pontos=round(pontos, 2), buscas=len(buscas), pos=pos)
    return saida, fora


def revezar(itens, balde, limite, por_canal=None, canal=lambda x: x["canal_id"]):
    """Um de cada balde por rodada (o melhor primeiro): idioma ou marca pequena não some por ter menos views."""
    filas = defaultdict(list)
    for x in sorted(itens, key=lambda x: -x["pontos"]):
        filas[balde(x)].append(x)
    usados, saida = Counter(), []
    while len(saida) < limite and any(filas.values()):
        for k in sorted(filas):
            while filas[k] and len(saida) < limite:
                x = filas[k].pop(0)
                if por_canal and usados[canal(x)] >= por_canal:
                    continue
                usados[canal(x)] += 1
                saida.append(x)
                break
    return saida


def selecionar(db, cfg):
    oficiais = projeto.oficiais(db, cfg)
    cand, fora = candidatos(db, oficiais, cfg)
    db.execute("DELETE FROM selecao WHERE tipo IN ('video','canal')")
    db.execute("DELETE FROM descartes")
    db.executemany("INSERT INTO descartes VALUES(?,?,?)", [(v, t, m) for v, (t, m) in fora.items()])

    # oficiais primeiro (todos os da cota), o resto reveza por marca × idioma
    of = [x for x in cand.values() if x["oficial"]][:MAX_VIDEOS]
    terceiros = revezar([x for x in cand.values() if not x["oficial"]], lambda x: (x["grupo"], x["idioma"]),
                        MAX_VIDEOS - len(of), MAX_POR_CANAL)
    videos = revezar(of + terceiros, lambda x: (x["grupo"], x["idioma"]), MAX_VIDEOS)

    aptos = [x for x in terceiros if x["formato"] and 60 <= (x["duracao"] or 0) <= 3600]
    fala = revezar(aptos, lambda x: (x["grupo"], x["idioma"]), MAX_TRANSCRICOES)
    if len(fala) < MAX_TRANSCRICOES:
        ja = {x["vid"] for x in fala}
        resto = [x for x in terceiros if x["vid"] not in ja and 60 <= (x["duracao"] or 0) <= 3600]
        fala += revezar(resto, lambda x: (x["grupo"], x["idioma"]), MAX_TRANSCRICOES - len(fala))
    transcrever = {x["vid"] for x in fala}

    for ordem, x in enumerate(videos, 1):
        motivo = (f"{'canal oficial' if x['oficial'] else 'terceiro'}; {x['grupo']}/{x['idioma']}; {x['formato'] or 'outro formato'};"
                  f" {x['buscas']} buscas, melhor posição {x['pos']}; {x['views']} views; pontos {x['pontos']}")
        db.execute("INSERT INTO selecao VALUES('video',?,?,?,?,?,?,?,?)", (
            x["vid"], ordem, x["grupo"], x["idioma"], int(x["vid"] in transcrever), int(x["oficial"]), x["pontos"], motivo))

    canais = {}
    for x in videos:
        if x["oficial"] or not x["canal_id"].startswith("UC"):
            continue
        k = canais.setdefault(x["canal_id"], dict(canal_id=x["canal_id"], nome=x["canal"], n=0, views=0, marcas=set(),
                                                  idiomas=Counter(), inscritos=None))
        k["n"] += 1
        k["views"] = max(k["views"], x["views"])
        k["marcas"].update(x["marcas"])
        k["idiomas"][x["idioma"]] += 1
    for canal_id, nome, desc, inscritos, lingua in db.execute(
            "SELECT r.canal_id, r.canal, r.descricao, r.inscritos, b.idioma FROM resultados_busca r JOIN buscas b ON b.id=r.busca_id WHERE r.tipo='canal'"):
        if canal_id in canais:
            canais[canal_id]["inscritos"] = inscritos
        elif canal_id and canal_id not in oficiais and no_tema(nome or "", desc or "", cfg):
            canais[canal_id] = dict(canal_id=canal_id, nome=nome, n=0, views=0, marcas=set(), idiomas=Counter({lingua: 1}),
                                    inscritos=inscritos)
    for k in canais.values():
        porte = k["inscritos"] * 3 if k["inscritos"] else k["views"]
        k["porte"] = "pequeno" if porte < 3000 else "medio" if porte < 50000 else "grande"
        k["idioma"] = k["idiomas"].most_common(1)[0][0]
        k["pontos"] = round(3 * k["n"] + 2 * len(k["marcas"]) + math.log10(k["views"] + 1), 2)
    for ordem, k in enumerate(revezar(list(canais.values()), lambda k: (k["idioma"], k["porte"]), MAX_TERCEIROS,
                                      canal=lambda k: k["canal_id"]), 1):
        motivo = (f"{k['nome']}: {k['n']} vídeos selecionados, marcas {sorted(k['marcas'])}, porte {k['porte']},"
                  f" maior vídeo {k['views']} views")
        db.execute("INSERT INTO selecao VALUES('canal',?,?,?,?,0,0,?,?)",
                   (k["canal_id"], ordem, k["porte"], k["idioma"], k["pontos"], motivo))
    for ordem, (canal_id, marca) in enumerate(oficiais.items(), 1):
        db.execute("INSERT OR REPLACE INTO selecao VALUES('canal',?,?,?,'en',0,1,0,?)",
                   (canal_id, ordem, marca, f"canal oficial de {marca}"))
    db.commit()


def escolher_comentarios(db, cfg):
    """40 vídeos, depois dos metadados: ≥10 comentários, pontos = relevância + 3·log10(comentários),
    16 vagas para o idioma do mercado de origem, máx. 2 por canal e um oficial por concorrente. Os já pedidos
    mantêm a vaga."""
    casa = cfg["homeMarket"]["language"][:2]
    max_oficiais = len(cfg["competitors"])
    linhas = db.execute(
        "SELECT v.video_id, COALESCE(NULLIF(substr(v.idioma,1,2),''), s.idioma), v.canal_id, v.n_comentarios, s.pontos, s.oficial, s.grupo,"
        " p.video_id IS NOT NULL FROM videos v JOIN selecao s ON s.tipo='video' AND s.chave=v.video_id"
        " LEFT JOIN comentarios_pedidos p ON p.video_id=v.video_id").fetchall()
    cand = [dict(vid=a, idioma=b, canal_id=canal, n=n, oficial=of, grupo=g, pedido=pedido,
                 pontos=(1000 if pedido else 0) + (p or 0) + 3 * math.log10(n or 1))
            for a, b, canal, n, p, of, g, pedido in linhas if pedido or (n or 0) >= COM_MIN]
    canais, oficiais, escolhidos = Counter(), 0, []

    def pegar(fonte, limite):
        nonlocal oficiais
        for x in sorted(fonte, key=lambda x: -x["pontos"]):
            if len(escolhidos) >= limite:
                return
            if x in escolhidos or canais[x["canal_id"]] >= COM_POR_CANAL or x["oficial"] and oficiais >= max_oficiais:
                continue
            canais[x["canal_id"]] += 1
            oficiais += x["oficial"]
            escolhidos.append(x)

    pegar([x for x in cand if x["pedido"]], COM_TOTAL)
    pegar([x for x in cand if x["idioma"] == casa], max(COM_CASA, len(escolhidos)))
    pegar([x for x in cand if x["idioma"] != casa], COM_TOTAL)
    pegar(cand, COM_TOTAL)
    db.execute("DELETE FROM selecao WHERE tipo='comentarios'")
    for ordem, x in enumerate(escolhidos, 1):
        db.execute("INSERT INTO selecao VALUES('comentarios',?,?,?,?,0,?,?,?)", (
            x["vid"], ordem, x["grupo"], x["idioma"], x["oficial"], round(x["pontos"] % 1000, 2),
            f"{x['n']} comentários; {x['grupo']}/{x['idioma']}"))
    db.commit()
    return [(x["vid"], x["idioma"]) for x in escolhidos]


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("--pasta", required=True)
    a = p.parse_args(argv)
    try:
        cfg = projeto.da_pasta(a.pasta)
    except projeto.ConfigInvalida as e:
        print(f"erro: {e}")
        return 1
    base = c.abrir(os.path.join(a.pasta, projeto.BANCO))
    selecionar(base, cfg)
    for tipo, g, i, n, t in base.execute("SELECT tipo, grupo, idioma, count(*), sum(transcrever) FROM selecao GROUP BY 1,2,3"):
        print(tipo, g, i, n, t)
    for m, n in base.execute("SELECT motivo, count(*) FROM descartes GROUP BY motivo ORDER BY 2 DESC"):
        print("descarte:", m, n)
    return 0


if __name__ == "__main__":
    sys.exit(main())
