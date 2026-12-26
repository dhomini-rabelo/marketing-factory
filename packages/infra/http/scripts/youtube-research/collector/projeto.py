"""pesquisa.json: o que muda de um projeto para outro. Validado antes de qualquer pedido; formato em README.md."""
import json
import os
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[6]
COLETAS = RAIZ / "docs" / "pesquisa-youtube" / "coletas"
ARQUIVO, BANCO = "pesquisa.json", "pesquisa.sqlite"
IDIOMAS = ("pt", "en")
LISTAS_DE_BUSCA = ("brand", "category", "month", "year", "channels", "suggestions")
RE_CANAL = re.compile(r"UC[\w\-]{22}|@[\w.\-·]+")


class ConfigInvalida(Exception):
    pass


def _objeto(valor, campo, obrigatorias, opcionais=()):
    if not isinstance(valor, dict):
        raise ConfigInvalida(f"{campo}: precisa ser um objeto")
    prefixo = "" if campo == ARQUIVO else campo + "."
    for chave in obrigatorias:
        if chave not in valor:
            raise ConfigInvalida(f"{prefixo}{chave}: campo obrigatório")
    for chave in valor:
        if chave not in obrigatorias and chave not in opcionais:
            raise ConfigInvalida(f"{prefixo}{chave}: campo desconhecido")
    return valor


def _texto(valor, campo):
    if not isinstance(valor, str) or not valor.strip():
        raise ConfigInvalida(f"{campo}: precisa ser um texto não vazio")


def _padrao(valor, campo):
    _texto(valor, campo)
    try:
        re.compile(valor)
    except re.error as e:
        raise ConfigInvalida(f"{campo}: expressão regular inválida ({e})")


def validar(cfg):
    _objeto(cfg, ARQUIVO, ("project", "homeMarket", "competitors", "topic", "searches"), ("otherBrands",))
    _objeto(cfg["project"], "project", ("id", "name"))
    _texto(cfg["project"]["name"], "project.name")
    _texto(cfg["project"]["id"], "project.id")
    if not re.fullmatch(r"[A-Za-z0-9_\-]+", cfg["project"]["id"]):
        raise ConfigInvalida("project.id: use o id do projeto (letras, números, - e _)")
    _objeto(cfg["homeMarket"], "homeMarket", ("name", "language", "currency"))
    for chave, valor in cfg["homeMarket"].items():
        _texto(valor, f"homeMarket.{chave}")

    if not isinstance(cfg["competitors"], list) or not cfg["competitors"]:
        raise ConfigInvalida("competitors: precisa ser uma lista com pelo menos um concorrente")
    chaves = set()
    for n, item in enumerate(cfg["competitors"]):
        campo = f"competitors[{n}]"
        _objeto(item, campo, ("key", "name", "channel", "patterns"))
        _texto(item["key"], f"{campo}.key")
        if not re.fullmatch(r"[a-z0-9]+", item["key"]) or item["key"] in chaves | {"categoria"}:
            raise ConfigInvalida(f"{campo}.key: use letras minúsculas e números, sem repetir e sem 'categoria'")
        chaves.add(item["key"])
        _texto(item["name"], f"{campo}.name")
        if item["channel"] is not None and not RE_CANAL.fullmatch(str(item["channel"])):
            raise ConfigInvalida(f"{campo}.channel: use o id UC..., o @handle ou null")
        _objeto(item["patterns"], f"{campo}.patterns", ("mention",), ("strong", "extra"))
        for chave, valor in item["patterns"].items():
            _padrao(valor, f"{campo}.patterns.{chave}")

    _objeto(cfg["topic"], "topic", ("subject",), ("tool", "context", "homonym"))
    for chave, valor in cfg["topic"].items():
        _padrao(valor, f"topic.{chave}")

    _objeto(cfg["searches"], "searches", (), IDIOMAS)
    for idioma, listas in cfg["searches"].items():
        _objeto(listas, f"searches.{idioma}", (), LISTAS_DE_BUSCA)
        for nome, termos in listas.items():
            if not isinstance(termos, list):
                raise ConfigInvalida(f"searches.{idioma}.{nome}: precisa ser uma lista")
            for n, termo in enumerate(termos):
                _texto(termo, f"searches.{idioma}.{nome}[{n}]")
    if not any(listas.get("category") for listas in cfg["searches"].values()):
        raise ConfigInvalida("searches: informe ao menos uma busca em category")

    if not isinstance(cfg.get("otherBrands", {}), dict):
        raise ConfigInvalida("otherBrands: precisa ser um objeto {nome classificado: nome exibido}")
    for chave, valor in cfg.get("otherBrands", {}).items():
        _texto(valor, f"otherBrands.{chave}")
    return cfg


def ler(caminho):
    try:
        with open(caminho, encoding="utf-8") as f:
            cfg = json.load(f)
    except (OSError, json.JSONDecodeError) as e:
        raise ConfigInvalida(f"{caminho}: {e}")
    return validar(cfg)


def da_pasta(pasta):
    return ler(os.path.join(pasta, ARQUIVO))


def oficiais(db, cfg):
    """{canal_id: key}. Um @handle só vira id depois que o canal foi coletado."""
    saida = {}
    for item in cfg["competitors"]:
        canal = item["channel"]
        if not canal:
            continue
        if canal.startswith("@"):
            linha = db.execute("SELECT canal_id FROM canais WHERE lower(chave)=lower(?) OR lower(handle)=lower(?)",
                               (canal, canal)).fetchone()
            if not linha:
                continue
            canal = linha[0]
        saida[canal] = item["key"]
    return saida
