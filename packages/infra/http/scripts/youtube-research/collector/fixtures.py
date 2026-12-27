"""Dados de teste: uma padaria em Portugal (um concorrente sem canal) e um cliente do YouTube sem rede."""
import json

CANAL = "UC" + "a" * 22
TERCEIRO = "UC" + "b" * 22

PADARIA = {
    "project": {"id": "padaria-1", "name": "Padaria do Bairro"},
    "homeMarket": {"name": "Portugal", "language": "pt-PT", "currency": "EUR"},
    "competitors": [
        {"key": "trigal", "name": "Pão Trigal", "channel": CANAL, "patterns": {"mention": r"\btrigal\b", "strong": r"p[aã]o trigal"}},
        {"key": "forno", "name": "Forno da Vila", "channel": None, "patterns": {"mention": r"\bforno da vila\b"}},
    ],
    "topic": {"subject": r"p[aã]o|padaria|fermenta", "context": r"p[aã]o|padaria"},
    "searches": {"pt": {"brand": ["{name} opinião"], "category": ["pão de fermentação natural"], "suggestions": ["pão caseiro"]},
                 "en": {"category": ["sourdough bakery"]}},
}


class Falso:
    """Mesma interface de coletor.Cliente."""

    def __init__(self, erro=None):
        self.chamadas, self.erro = [], erro

    def _pedido(self, chave):
        self.chamadas.append(chave)
        if self.erro:
            raise self.erro

    def listar(self, url, lang, n):
        self._pedido(url)
        if "results?" in url:
            return {"entries": [{"id": "vid00000001", "channel_id": TERCEIRO, "channel": "Canal da Ana",
                                 "title": "Pão Trigal: como é o pão da padaria", "view_count": 900, "duration": 300,
                                 "channel_is_verified": False}]}
        return {"channel_id": url.split("/")[-2], "channel": "Canal", "entries": [
            {"id": "vid00000002", "title": "O pão da semana", "view_count": 100, "duration": 120}]}

    def video(self, vid, idioma, comentarios=False):
        self._pedido(vid)
        return {"id": vid, "channel_id": TERCEIRO, "channel": "Canal da Ana", "title": "Pão Trigal: como é o pão da padaria",
                "description": "Provei o pão. Forno da Vila também.", "upload_date": "20250301", "duration": 300, "view_count": 900,
                "comment_count": 12, "language": "pt", "automatic_captions": {"pt-orig": [{"ext": "json3", "url": "u"}]},
                "comments": [{"text": "valeu @fulano.silva", "author": "@ciclana_souza", "author_id": "UCx",
                              "like_count": 2, "parent": "abc", "timestamp": 1},
                             {"text": "concordo, Beltrano Dias!", "author": "Beltrano Dias", "parent": "root"}]}

    def baixar(self, url):
        self._pedido(url)
        if "suggestqueries" in url:
            return json.dumps(["q", ["pão caseiro fácil"]])
        if "/about" in url:
            return ""
        return json.dumps({"events": [{"tStartMs": 1000, "segs": [{"utf8": "o pão custa 2 euros"}]}]})


def coletar(pasta, c, selecionar, cliente=None):
    """Roda a coleta inteira da padaria na pasta, pela linha de comando."""
    cliente = cliente or Falso()
    for passo in ("buscar", "sugestoes", "canais"):
        assert c.main(["--pasta", str(pasta), passo], criar_cliente=lambda: cliente) == 0
    assert selecionar.main(["--pasta", str(pasta)]) == 0
    for passo in ("videos", "canais", "comentarios"):
        assert c.main(["--pasta", str(pasta), passo], criar_cliente=lambda: cliente) == 0
    return cliente
