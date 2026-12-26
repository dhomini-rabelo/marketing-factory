"""Imprime o corpo do PUT /projects/:id/youtube-research/collection a partir do banco da coleta. Sem rede.

Uso: python3 registro.py --pasta PASTA
"""
import argparse
import json
import os
import re
import sqlite3
import sys

import projeto


def pendencias(db, cfg, pasta):
    """O que o plano e a seleção pediam e não está no banco nem nos erros."""
    def plano(nome):
        with open(os.path.join(pasta, nome), encoding="utf-8") as f:
            return json.load(f)

    def um(sql, *args):
        return db.execute(sql, args).fetchone()

    buscas = sum(1 for b in plano("plano-buscas.json")
                 if not um("SELECT 1 FROM buscas WHERE termo=? AND idioma=? AND filtro=?", b["termo"], b["idioma"], b["filtro"]))
    buscas += sum(1 for s in plano("plano-sugestoes.json")
                  if not um("SELECT 1 FROM sugestoes_pedidas WHERE termo=? AND idioma=?", s["termo"], s["idioma"]))
    canais = sum(1 for c in [i["channel"] for i in cfg["competitors"] if i["channel"]]
                 + [r[0] for r in db.execute("SELECT chave FROM selecao WHERE tipo='canal' AND oficial=0")]
                 if not um("SELECT 1 FROM canais WHERE lower(chave)=lower(?) OR canal_id=? OR lower(handle)=lower(?)", c, c, c))
    videos = um("SELECT count(*) FROM selecao s WHERE tipo='video' AND (NOT EXISTS(SELECT 1 FROM videos v WHERE v.video_id=s.chave)"
                " OR (transcrever=1 AND NOT EXISTS(SELECT 1 FROM transcricoes t WHERE t.video_id=s.chave)))")[0]
    comentarios = um("SELECT count(*) FROM selecao s WHERE tipo='comentarios'"
                     " AND NOT EXISTS(SELECT 1 FROM comentarios_pedidos p WHERE p.video_id=s.chave)")[0]
    faltam = [f"{n} {nome}" for n, nome in ((buscas, "buscas"), (canais, "canais"), (videos, "vídeos ou transcrições"),
                                            (comentarios, "vídeos com comentários")) if n]
    if not um("SELECT 1 FROM selecao WHERE tipo='video'"):
        faltam.append("a seleção de vídeos")
    elif not um("SELECT 1 FROM selecao WHERE tipo='comentarios'"):
        faltam.append("o lote de comentários")
    return faltam


def videos_do_concorrente(db, item, canal_id):
    padrao = re.compile(item["patterns"]["mention"], re.I)
    linhas = db.execute("SELECT v.canal_id, v.titulo, v.descricao, t.texto FROM videos v LEFT JOIN transcricoes t USING(video_id)")
    return sum(1 for canal, *campos in linhas if (canal_id and canal == canal_id) or any(padrao.search(x or "") for x in campos))


def corpo(pasta):
    cfg = projeto.da_pasta(pasta)
    db = sqlite3.connect(f"file:{os.path.join(os.path.abspath(pasta), projeto.BANCO)}?mode=ro", uri=True)
    try:
        def um(sql):
            return db.execute(sql).fetchone()

        dia = um("SELECT max(date(em)) FROM requisicoes")[0]
        if not dia:
            raise projeto.ConfigInvalida("banco sem nenhum pedido: rode a coleta antes de registrar")
        bloqueio = um("SELECT mensagem FROM erros WHERE bloqueio=1 LIMIT 1")
        faltam = [] if bloqueio else pendencias(db, cfg, pasta)
        ids = {key: canal for canal, key in projeto.oficiais(db, cfg).items()}
        concorrentes = []
        for item in cfg["competitors"]:
            canal = item["channel"]
            url = canal and "https://www.youtube.com/" + (canal if canal.startswith("@") else "channel/" + canal)
            concorrentes.append({"name": item["name"], "channelUrl": url,
                                 "videos": videos_do_concorrente(db, item, ids.get(item["key"]))})
        return {
            "collectedAt": dia,
            "status": "blocked" if bloqueio else "partial" if faltam else "complete",
            "stopReason": bloqueio[0] if bloqueio else "faltam " + ", ".join(faltam) if faltam else None,
            "folder": os.path.relpath(os.path.abspath(pasta), projeto.RAIZ),
            "competitors": concorrentes,
            "counts": {
                "searches": um("SELECT usado FROM contadores WHERE tipo='buscas'")[0],
                "videos": um("SELECT count(*) FROM videos")[0],
                "transcripts": um("SELECT count(*) FROM transcricoes WHERE status='ok'")[0],
                "channels": um("SELECT count(*) FROM canais")[0],
                "commentedVideos": um("SELECT count(*) FROM comentarios_pedidos")[0],
            },
        }
    finally:
        db.close()


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("--pasta", required=True)
    a = p.parse_args(argv)
    try:
        print(json.dumps(corpo(a.pasta), ensure_ascii=False))
    except (projeto.ConfigInvalida, OSError, sqlite3.Error) as e:
        print(f"erro: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
