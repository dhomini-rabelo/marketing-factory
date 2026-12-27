"""Cria a pasta da coleta e o plano de buscas a partir do pesquisa.json. Sem rede.

Uso: python3 gerar_plano.py caminho/pesquisa.json [--data AAAA-MM-DD]
"""
import argparse
import datetime
import json
import shutil
import sys

import coletor as c
import projeto


def montar(cfg):
    """(buscas, sugestões). Canais primeiro: se o teto parar o lote, os canais dos concorrentes já vieram."""
    buscas, sugestoes, vistas = [], [], set()

    def busca(termo, idioma, grupo, marca="", filtro=""):
        if (termo, idioma, filtro) not in vistas:
            vistas.add((termo, idioma, filtro))
            buscas.append(dict(termo=termo, idioma=idioma, grupo=grupo, marca=marca, filtro=filtro))

    casa = cfg["homeMarket"]["language"]
    for item in cfg["competitors"]:
        busca(item["name"], casa[:2], "canal", item["key"], "canais")
    for idioma, listas in cfg["searches"].items():
        for item in cfg["competitors"]:
            for modelo in listas.get("brand", []):
                busca(modelo.replace("{name}", item["name"]), idioma, "marca", item["key"])
        for termo in listas.get("category", []):
            busca(termo, idioma, "categoria")
        for nome, filtro in (("month", "mes"), ("year", "ano")):
            for termo in listas.get(nome, []):
                busca(termo, idioma, "recente", filtro=filtro)
        for termo in listas.get("channels", []):
            busca(termo, idioma, "canal", filtro="canais")
        for termo in listas.get("suggestions", []):
            sugestoes.append(dict(termo=termo, idioma=casa if casa.startswith(idioma) else idioma))
    total = len(buscas) + len(sugestoes)
    if total > c.TETOS["buscas"]:
        raise projeto.ConfigInvalida(f"searches: o plano tem {total} buscas e o teto é {c.TETOS['buscas']}")
    return buscas, sugestoes


def criar(origem, data, coletas=projeto.COLETAS):
    cfg = projeto.ler(origem)
    buscas, sugestoes = montar(cfg)
    pasta = coletas / cfg["project"]["id"] / data
    pasta.mkdir(parents=True, exist_ok=True)
    destino = pasta / projeto.ARQUIVO
    if not destino.exists() or not destino.samefile(origem):
        shutil.copyfile(origem, destino)
    for nome, itens in (("plano-buscas.json", buscas), ("plano-sugestoes.json", sugestoes)):
        (pasta / nome).write_text(json.dumps(itens, ensure_ascii=False, indent=1), encoding="utf-8")
    return pasta, buscas, sugestoes


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("pesquisa")
    p.add_argument("--data", default=datetime.date.today().isoformat(), type=lambda d: datetime.date.fromisoformat(d).isoformat())
    a = p.parse_args(argv)
    try:
        pasta, buscas, sugestoes = criar(a.pesquisa, a.data)
    except projeto.ConfigInvalida as e:
        print(f"erro: {e}")
        return 1
    for b in buscas:
        print(f"busca [{b['idioma']}{' ' + b['filtro'] if b['filtro'] else ''}] {b['termo']}")
    for s in sugestoes:
        print(f"sugestão [{s['idioma']}] {s['termo']}")
    print(f"{len(buscas)} buscas e {len(sugestoes)} sugestões\npasta: {pasta}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
