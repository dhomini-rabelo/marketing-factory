"""Coletor retomável do YouTube (yt-dlp, sem login, sem cookies, sem proxy, sem baixar mídia).

Regras impostas aqui: tetos gravados ANTES de cada requisição, item já no banco não é pedido de novo,
pausa de 2 a 5 s entre requisições HTTP, um processo por vez, e bloqueio (429, 403, captcha, "not a
bot") encerra o programa e fica gravado: nenhum lote posterior volta a pedir.

Uso: python coletor.py --pasta PASTA {buscar|sugestoes|canais|videos|comentarios|status}
Saída: 0 fim do lote (inclusive teto ou prazo), 1 erro de uso ou de pesquisa.json, 2 bloqueio, 3 outro lote em execução.
"""
import argparse
import fcntl
import json
import os
import random
import re
import sqlite3
import sys
import time
import urllib.parse
from pathlib import Path

import projeto

# uma trava por máquina, e não por checkout: duas worktrees não coletam ao mesmo tempo
TRAVA = Path.home() / ".cache" / "youtube-research-coletor.lock"

TETOS = {"buscas": 100, "videos": 400, "transcricoes": 150, "canais": 100, "comentarios": 40}
MAXIMO_POR_CANAL = 300  # vídeos listados de um canal
FILTROS = {"": "", "mes": "EgQIBBAB", "ano": "EgQIBRAB", "canais": "EgIQAg%3D%3D"}
RE_BLOQUEIO = re.compile(
    r"HTTP Error (403|429)|Too Many Requests|not a bot|captcha|rate.?limit|unusual traffic|/sorry/", re.I)

ESQUEMA = """
CREATE TABLE IF NOT EXISTS contadores(tipo TEXT PRIMARY KEY, usado INTEGER NOT NULL, teto INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS requisicoes(id INTEGER PRIMARY KEY, tipo TEXT, chave TEXT, em TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS erros(id INTEGER PRIMARY KEY, tipo TEXT, chave TEXT, mensagem TEXT, bloqueio INTEGER DEFAULT 0, em TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS buscas(id INTEGER PRIMARY KEY, termo TEXT, idioma TEXT, filtro TEXT, grupo TEXT, marca TEXT, n_resultados INTEGER, em TEXT DEFAULT (datetime('now')), UNIQUE(termo, idioma, filtro));
CREATE TABLE IF NOT EXISTS sugestoes(termo TEXT, idioma TEXT, posicao INTEGER, sugestao TEXT, PRIMARY KEY(termo, idioma, posicao));
CREATE TABLE IF NOT EXISTS sugestoes_pedidas(termo TEXT, idioma TEXT, PRIMARY KEY(termo, idioma));
CREATE TABLE IF NOT EXISTS resultados_busca(busca_id INTEGER, posicao INTEGER, tipo TEXT, video_id TEXT, canal_id TEXT, canal TEXT, titulo TEXT, descricao TEXT, views INTEGER, duracao INTEGER, publicado_aprox TEXT, verificado INTEGER, inscritos INTEGER, PRIMARY KEY(busca_id, posicao));
CREATE TABLE IF NOT EXISTS videos(video_id TEXT PRIMARY KEY, canal_id TEXT, canal TEXT, titulo TEXT, descricao TEXT, publicado TEXT, duracao INTEGER, views INTEGER, likes INTEGER, n_comentarios INTEGER, inscritos INTEGER, tags TEXT, capitulos TEXT, categoria TEXT, idioma TEXT, mais_repetido TEXT, coletado_em TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS transcricoes(video_id TEXT PRIMARY KEY, status TEXT, idioma TEXT, origem TEXT, texto TEXT, segmentos TEXT);
CREATE TABLE IF NOT EXISTS canais(chave TEXT PRIMARY KEY, canal_id TEXT, handle TEXT, nome TEXT, verificado INTEGER, inscritos INTEGER, views_totais INTEGER, n_videos INTEGER, pais TEXT, entrou_em TEXT, links TEXT, descricao TEXT, inscritos_texto TEXT, sobre_ok INTEGER, coletado_em TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS videos_do_canal(canal_id TEXT, posicao INTEGER, video_id TEXT, titulo TEXT, views INTEGER, duracao INTEGER, publicado_aprox TEXT, PRIMARY KEY(canal_id, video_id));
CREATE TABLE IF NOT EXISTS comentarios(video_id TEXT, n INTEGER, texto TEXT, likes INTEGER, eh_resposta INTEGER, do_dono_do_canal INTEGER, publicado TEXT, PRIMARY KEY(video_id, n));
CREATE TABLE IF NOT EXISTS comentarios_pedidos(video_id TEXT PRIMARY KEY, n INTEGER);
CREATE TABLE IF NOT EXISTS selecao(tipo TEXT, chave TEXT, ordem INTEGER, grupo TEXT, idioma TEXT, transcrever INTEGER DEFAULT 0, oficial INTEGER DEFAULT 0, pontos REAL, motivo TEXT, PRIMARY KEY(tipo, chave));
CREATE TABLE IF NOT EXISTS descartes(video_id TEXT PRIMARY KEY, titulo TEXT, motivo TEXT);
"""


SEM_PROXY = {"proxy": ""}  # ignora também HTTP_PROXY do ambiente


class Bloqueio(BaseException):
    """BaseException para o yt-dlp não engolir nem repetir."""


class Teto(Exception):
    pass


def abrir(caminho, reducoes=None):
    os.makedirs(os.path.dirname(os.path.abspath(caminho)), exist_ok=True)
    db = sqlite3.connect(caminho)
    db.executescript(ESQUEMA)
    for tipo, teto in TETOS.items():
        db.execute("INSERT OR IGNORE INTO contadores VALUES(?,0,?)", (tipo, teto))
        # o teto gravado só desce: nem a linha de comando nem um banco editado passam do máximo
        db.execute("UPDATE contadores SET teto=MIN(teto,?) WHERE tipo=?", ((reducoes or {}).get(tipo, teto), tipo))
        db.execute("UPDATE contadores SET teto=MIN(teto,?) WHERE tipo=?", (teto, tipo))
    db.commit()
    return db


def anonimizar(texto, autores=()):
    """Respostas citam quem comentou, com @apelido ou só com o nome; os dois saem."""
    texto = re.sub(r"@[\w.\-·]+", "@[removido]", texto or "")
    for autor in sorted(autores, key=len, reverse=True):
        texto = re.sub(rf"(?<!\w){re.escape(autor)}(?!\w)", "@[removido]", texto, flags=re.I)
    return texto


def data_de(ts):
    return time.strftime("%Y-%m-%d", time.gmtime(ts)) if ts else None


class Cliente:
    """Única porta para a rede: toda requisição HTTP, inclusive as internas do yt-dlp, passa por urlopen."""

    def __init__(self):
        import yt_dlp
        from yt_dlp.networking.exceptions import HTTPError
        self.yt_dlp = yt_dlp
        cliente = self
        cliente.ultimo = time.monotonic()

        class Ydl(yt_dlp.YoutubeDL):
            def urlopen(self, req):
                espera = cliente.ultimo + random.uniform(2, 5) - time.monotonic()
                if espera > 0:
                    time.sleep(espera)
                try:
                    resposta = super().urlopen(req)
                except HTTPError as e:
                    if e.status in (403, 429):
                        url = getattr(e.response, "url", "")
                        raise Bloqueio(f"HTTP Error {e.status} em {urllib.parse.urlsplit(url).path}")
                    raise
                finally:
                    cliente.ultimo = time.monotonic()
                if "/sorry/" in resposta.url:
                    raise Bloqueio("captcha (/sorry/)")
                return resposta

        class Log:
            def debug(self, m):
                pass

            info = debug

            def warning(self, m):
                if RE_BLOQUEIO.search(m):
                    raise Bloqueio(m[:300])

            error = warning

        self.Ydl, self.log = Ydl, Log()

    def _extrair(self, url, lang, **opcoes):
        args = {"youtube": {"lang": [lang[:2]], "skip": ["hls", "dash", "translated_subs"]},
                "youtubetab": {"approximate_date": [""]}}
        args["youtube"].update(opcoes.pop("youtube", {}))
        base = {"logger": self.log, "cachedir": False, "skip_download": True, "extractor_retries": 0,
                "retries": 0, "ignore_no_formats_error": True, "socket_timeout": 30, "extractor_args": args}
        with self.Ydl({**base, **SEM_PROXY, **opcoes}) as ydl:
            try:
                return ydl.extract_info(url, download=False)
            except self.yt_dlp.utils.DownloadError as e:
                if RE_BLOQUEIO.search(str(e)):
                    raise Bloqueio(str(e)[:300])
                raise

    def listar(self, url, lang, n):
        return self._extrair(url, lang, extract_flat="in_playlist", playlistend=n)

    def video(self, video_id, lang, comentarios=False):
        url = f"https://www.youtube.com/watch?v={video_id}"
        if not comentarios:
            return self._extrair(url, lang)
        return self._extrair(url, lang, getcomments=True,
                             youtube={"max_comments": ["50", "40", "10", "3"], "comment_sort": ["top"]})

    def baixar(self, url):
        with self.Ydl({"logger": self.log, "cachedir": False, "socket_timeout": 30, **SEM_PROXY}) as ydl:
            return ydl.urlopen(url).read().decode("utf-8", "replace")


class Coletor:
    def __init__(self, db, cliente, max_min=None, relogio=time.monotonic):
        self.db, self.cliente, self.relogio = db, cliente, relogio
        self.fim = relogio() + max_min * 60 if max_min else None
        self.falhas_seguidas = 0

    def usado(self, tipo):
        return self.db.execute("SELECT usado FROM contadores WHERE tipo=?", (tipo,)).fetchone()[0]

    def reservar(self, tipo, chave):
        c = self.db.execute("UPDATE contadores SET usado=usado+1 WHERE tipo=? AND usado<teto", (tipo,))
        if c.rowcount == 0:
            self.db.commit()
            raise Teto(f"teto de {tipo} atingido")
        self.db.execute("INSERT INTO requisicoes(tipo,chave) VALUES(?,?)", (tipo, chave))
        self.db.commit()

    def esgotado(self, tipo):
        return self.db.execute("SELECT usado>=teto FROM contadores WHERE tipo=?", (tipo,)).fetchone()[0]

    def bloqueado(self):
        r = self.db.execute("SELECT mensagem FROM erros WHERE bloqueio=1 LIMIT 1").fetchone()
        return r and r[0]

    def ja_falhou(self, tipo, chave):
        return self.db.execute("SELECT 1 FROM erros WHERE tipo=? AND chave=?", (tipo, chave)).fetchone()

    def rodar(self, itens, um):
        """Executa um(item) em sequência; para em bloqueio, teto, prazo ou 5 falhas seguidas."""
        if self.bloqueado():
            return f"bloqueado antes: {self.bloqueado()}"
        feitos = 0
        for item in itens:
            if self.fim and self.relogio() >= self.fim:
                return f"prazo (--max-min), {feitos} feitos"
            tipo, chave, fazer = um(item)
            if fazer is None or self.ja_falhou(tipo, chave):
                continue
            try:
                fazer()
                self.db.commit()
                feitos += 1
                self.falhas_seguidas = 0
            except Bloqueio as e:
                self.db.rollback()
                self.db.execute("INSERT INTO erros(tipo,chave,mensagem,bloqueio) VALUES(?,?,?,1)", (tipo, chave, str(e)))
                self.db.commit()
                return f"BLOQUEIO: {e}"
            except Teto as e:
                return f"{e}, {feitos} feitos"
            except Exception as e:  # vídeo removido, privado etc.
                self.db.rollback()
                self.db.execute("INSERT INTO erros(tipo,chave,mensagem) VALUES(?,?,?)",
                                (tipo, chave, f"{type(e).__name__}: {e}"[:400]))
                self.db.commit()
                self.falhas_seguidas += 1
                if self.falhas_seguidas >= 5:
                    return f"5 falhas seguidas, {feitos} feitos"
        return f"fim da lista, {feitos} feitos"

    # --- buscas e sugestões ---
    def item_busca(self, b):
        termo, idioma, filtro, grupo, marca = b["termo"], b["idioma"], b["filtro"], b["grupo"], b["marca"]
        chave = f"{idioma}|{filtro}|{termo}"
        if self.db.execute("SELECT 1 FROM buscas WHERE termo=? AND idioma=? AND filtro=?", (termo, idioma, filtro)).fetchone():
            return "busca", chave, None

        def fazer():
            self.reservar("buscas", chave)
            url = "https://www.youtube.com/results?search_query=" + urllib.parse.quote_plus(termo)
            if FILTROS[filtro]:
                url += "&sp=" + FILTROS[filtro]
            info = self.cliente.listar(url, idioma, 20)  # uma página por busca quando o relógio aperta
            itens = [e for e in (info.get("entries") or []) if e]
            bid = self.db.execute("INSERT INTO buscas(termo,idioma,filtro,grupo,marca,n_resultados) VALUES(?,?,?,?,?,?)",
                                  (termo, idioma, filtro, grupo, marca, len(itens))).lastrowid
            for pos, e in enumerate(itens, 1):
                canal = filtro == "canais"
                self.db.execute("INSERT INTO resultados_busca VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)", (
                    bid, pos, "canal" if canal else "video", None if canal else e.get("id"),
                    e.get("channel_id") or (e.get("id") if canal else None),
                    e.get("channel") or e.get("uploader") or (e.get("title") if canal else None),
                    e.get("title"), e.get("description"), e.get("view_count"), int(e.get("duration") or 0) or None,
                    data_de(e.get("timestamp")), int(bool(e.get("channel_is_verified"))),
                    e.get("channel_follower_count")))

        return "busca", chave, fazer

    def item_sugestao(self, s):
        termo, idioma = s["termo"], s["idioma"]
        chave = f"{idioma}|{termo}"
        if self.db.execute("SELECT 1 FROM sugestoes_pedidas WHERE termo=? AND idioma=?", (termo, idioma)).fetchone():
            return "sugestao", chave, None

        def fazer():
            self.reservar("buscas", "sug|" + chave)
            url = "https://suggestqueries.google.com/complete/search?" + urllib.parse.urlencode(
                {"client": "firefox", "ds": "yt", "hl": idioma, "q": termo, "oe": "utf-8",
                 **({"gl": idioma.split("-")[1]} if "-" in idioma else {})})
            for pos, sug in enumerate(json.loads(self.cliente.baixar(url))[1], 1):
                self.db.execute("INSERT OR REPLACE INTO sugestoes VALUES(?,?,?,?)", (termo, idioma, pos, sug))
            self.db.execute("INSERT INTO sugestoes_pedidas VALUES(?,?)", (termo, idioma))

        return "sugestao", chave, fazer

    # --- canais ---
    def item_canal(self, item):
        chave, maximo = item  # chave: channel_id "UC..." ou "@handle"
        if self.db.execute("SELECT 1 FROM canais WHERE chave=? OR canal_id=? OR handle=?", (chave, chave, chave)).fetchone():
            return "canal", chave, None

        def fazer():
            self.reservar("canais", chave)
            base = "https://www.youtube.com/" + (chave if chave.startswith("@") else "channel/" + chave)
            sobre = ler_sobre(self.cliente.baixar(base + "/about?hl=en"))
            try:
                info = self.cliente.listar(base + "/videos", "en", maximo)
            except Exception as e:  # canal sem aba de vídeos: guarda o Sobre mesmo assim
                self.db.execute("INSERT INTO erros(tipo,chave,mensagem) VALUES('canal_videos',?,?)", (chave, str(e)[:300]))
                info = {}
            cid = info.get("channel_id") or sobre.get("canal_id") or chave
            self.db.execute("INSERT OR REPLACE INTO canais(chave,canal_id,handle,nome,verificado,inscritos,views_totais,n_videos,pais,entrou_em,links,descricao,inscritos_texto,sobre_ok) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)", (
                chave, cid, info.get("uploader_id") or sobre.get("handle"), info.get("channel"),
                int(bool(info.get("channel_is_verified"))),
                info.get("channel_follower_count") or numero(sobre.get("inscritos_texto")),
                numero(sobre.get("views_texto")), numero(sobre.get("videos_texto")), sobre.get("pais"),
                sobre.get("entrou_em"), json.dumps(sobre.get("links", []), ensure_ascii=False),
                sobre.get("descricao") or info.get("description"), sobre.get("inscritos_texto"), int(bool(sobre))))
            for pos, e in enumerate([e for e in (info.get("entries") or []) if e], 1):
                self.db.execute("INSERT OR REPLACE INTO videos_do_canal VALUES(?,?,?,?,?,?,?)", (
                    cid, pos, e.get("id"), e.get("title"), e.get("view_count"),
                    int(e.get("duration") or 0) or None, data_de(e.get("timestamp"))))

        return "canal", chave, fazer

    # --- vídeos + legenda original ---
    def item_video(self, item):
        vid, idioma, transcrever = item
        tem = self.db.execute("SELECT 1 FROM videos WHERE video_id=?", (vid,)).fetchone()
        falta_legenda = transcrever and not self.db.execute("SELECT 1 FROM transcricoes WHERE video_id=?", (vid,)).fetchone()
        if tem and not (falta_legenda and not self.esgotado("transcricoes")):
            return "video", vid, None

        def fazer():
            self.reservar("videos", vid)
            i = self.cliente.video(vid, idioma)
            self.db.execute("INSERT OR REPLACE INTO videos(video_id,canal_id,canal,titulo,descricao,publicado,duracao,views,likes,n_comentarios,inscritos,tags,capitulos,categoria,idioma,mais_repetido) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", (
                vid, i.get("channel_id"), i.get("channel"), i.get("title"), i.get("description"), i.get("upload_date"),
                i.get("duration"), i.get("view_count"), i.get("like_count"), i.get("comment_count"),
                i.get("channel_follower_count"), json.dumps(i.get("tags") or [], ensure_ascii=False),
                json.dumps(i.get("chapters") or [], ensure_ascii=False), ",".join(i.get("categories") or []),
                i.get("language"), json.dumps(i.get("heatmap") or [])))
            self.db.commit()  # metadados já pagos não se perdem se a legenda for bloqueada
            if transcrever:
                self.legenda(vid, i)

        return "video", vid, fazer

    def legenda(self, vid, info):
        achada = escolher_legenda(info)
        if not achada:
            self.db.execute("INSERT OR REPLACE INTO transcricoes VALUES(?, 'sem_legenda', NULL, NULL, NULL, NULL)", (vid,))
            return
        if self.esgotado("transcricoes"):
            return  # os metadados do lote continuam
        idioma, origem, url = achada
        self.reservar("transcricoes", vid)
        texto, segmentos = ler_json3(self.cliente.baixar(url))
        self.db.execute("INSERT OR REPLACE INTO transcricoes VALUES(?, 'ok', ?, ?, ?, ?)",
                        (vid, idioma, origem, texto, json.dumps(segmentos, ensure_ascii=False)))

    # --- comentários ---
    def item_comentarios(self, item):
        vid, idioma = item
        if self.db.execute("SELECT 1 FROM comentarios_pedidos WHERE video_id=?", (vid,)).fetchone():
            return "comentarios", vid, None

        def fazer():
            self.reservar("comentarios", vid)
            info = self.cliente.video(vid, idioma, comentarios=True)
            lista = (info.get("comments") or [])[:50]
            autores = {(c.get("author") or "").lstrip("@").strip() for c in lista if not c.get("author_is_uploader")}
            autores = {a for a in autores if len(a) >= 4}
            for n, c in enumerate(lista, 1):  # autor, id, url e foto nunca saem deste método
                self.db.execute("INSERT OR REPLACE INTO comentarios VALUES(?,?,?,?,?,?,?)", (
                    vid, n, anonimizar(c.get("text"), autores), c.get("like_count"), int(c.get("parent") not in (None, "root")),
                    int(bool(c.get("author_is_uploader"))), data_de(c.get("timestamp"))))
            self.db.execute("INSERT INTO comentarios_pedidos VALUES(?,?)", (vid, len(lista)))

        return "comentarios", vid, fazer


def escolher_legenda(info):
    """Legenda no idioma original: manual se houver, senão a automática '-orig'. Nunca a traduzida."""
    manuais, autos = info.get("subtitles") or {}, info.get("automatic_captions") or {}
    # vídeo com dublagem automática traz várias faixas "-orig": vale a do idioma declarado do vídeo
    lingua = (info.get("language") or "").split("-")[0]
    origs = [k for k in autos if k.endswith("-orig")]
    orig = next((k for k in origs if k.split("-")[0] == lingua), origs[0] if origs else None)
    if lingua and orig and orig.split("-")[0] != lingua and lingua in autos:
        orig_chave, base = lingua, lingua
    else:
        orig_chave, base = orig, (orig[:-5] if orig else lingua).split("-")[0]
    for chave, formatos in manuais.items():
        if base and chave.split("-")[0] == base:
            for f in formatos:
                if f.get("ext") == "json3" and "tlang=" not in f["url"]:
                    return chave, "manual", f["url"]
    for f in autos.get(orig_chave, []) if orig_chave else []:
        if f.get("ext") == "json3" and "tlang=" not in f["url"]:
            return base, "automatica", f["url"]
    return None


def ler_json3(bruto):
    segmentos = []
    for ev in json.loads(bruto).get("events", []):
        t = "".join(s.get("utf8", "") for s in ev.get("segs") or []).strip()
        if t:
            segmentos.append([round(ev.get("tStartMs", 0) / 1000), t])
    return " ".join(t for _, t in segmentos), segmentos


def ler_sobre(html):
    m = re.search(r'"aboutChannelViewModel":', html)
    if not m:
        return {}
    v = json.JSONDecoder().raw_decode(html[m.end():])[0]
    links = []
    for item in v.get("links", []):
        x = item.get("channelExternalLinkViewModel", {})
        links.append({"titulo": x.get("title", {}).get("content"), "url": x.get("link", {}).get("content")})
    return {"canal_id": v.get("channelId"), "descricao": v.get("description"), "pais": v.get("country"),
            "inscritos_texto": v.get("subscriberCountText"), "views_texto": v.get("viewCountText"),
            "videos_texto": v.get("videoCountText"), "links": links,
            "handle": "@" + v["canonicalChannelUrl"].split("@")[1] if "@" in v.get("canonicalChannelUrl", "") else None,
            "entrou_em": v.get("joinedDateText", {}).get("content")}


def numero(texto):
    """'1.2M subscribers' -> 1200000; '12,345 views' -> 12345."""
    m = re.search(r"([\d.,]+)\s*([KMB])?", texto or "")
    if not m:
        return None
    mult = {"K": 1e3, "M": 1e6, "B": 1e9}.get(m.group(2), 1)
    n = m.group(1).replace(",", "")
    return int(round(float(n) * mult))


def itens_videos(db):
    return db.execute("SELECT chave, idioma, transcrever FROM selecao WHERE tipo='video' ORDER BY ordem").fetchall()


def itens_canais(db, cfg):
    """Canais dos concorrentes (lista longa) e depois os da seleção; o já coletado não é pedido de novo."""
    oficiais = [(i["channel"], MAXIMO_POR_CANAL) for i in cfg["competitors"] if i["channel"]]
    return oficiais + [(c, 30) for c, in db.execute("SELECT chave FROM selecao WHERE tipo='canal' AND oficial=0 ORDER BY ordem")]


def resumo(db):
    return {t: f"{u}/{m}" for t, u, m in db.execute("SELECT * FROM contadores")}


def reducao(texto):
    tipo, _, valor = texto.partition("=")
    if tipo not in TETOS or not valor.isdigit() or int(valor) > TETOS[tipo]:
        raise argparse.ArgumentTypeError(f"use tipo=N com N até o máximo: {TETOS}")
    return tipo, int(valor)


def maximo_por_canal(texto):
    if not texto.isdigit() or not 1 <= int(texto) <= MAXIMO_POR_CANAL:
        raise argparse.ArgumentTypeError(f"use de 1 a {MAXIMO_POR_CANAL}")
    return int(texto)


def argumentos():
    p = argparse.ArgumentParser()
    p.add_argument("--pasta", required=True, help="pasta da coleta, com pesquisa.json")
    p.add_argument("--max-min", type=float)
    p.add_argument("--teto", type=reducao, action="append", default=[], help="só reduz, ex.: videos=50")
    sub = p.add_subparsers(dest="cmd", required=True)
    for nome in ("buscar", "sugestoes", "status"):
        sub.add_parser(nome)
    c = sub.add_parser("canais")
    c.add_argument("chaves", nargs="*", help="UC... ou @handle; sem argumento usa pesquisa.json e a seleção")
    c.add_argument("--maximo", type=maximo_por_canal, default=30)
    v = sub.add_parser("videos")
    v.add_argument("ids", nargs="*", help="sem argumento usa a seleção")
    v.add_argument("--transcrever", action="store_true")
    v.add_argument("--idioma", default="en")
    m = sub.add_parser("comentarios")
    m.add_argument("ids", nargs="*", help="sem argumento aplica a regra de selecionar.py")
    m.add_argument("--idioma", default="en")
    return p


def main(argv=None, criar_cliente=Cliente):
    p = argumentos()
    try:
        a = p.parse_args(argv)
    except SystemExit as e:
        return 1 if e.code else 0
    try:
        cfg = projeto.da_pasta(a.pasta)
    except projeto.ConfigInvalida as e:
        print(f"erro: {e}")
        return 1
    db = abrir(os.path.join(a.pasta, projeto.BANCO), dict(a.teto))
    if a.cmd == "status":
        print(resumo(db))
        return 0
    TRAVA.parent.mkdir(parents=True, exist_ok=True)
    with open(TRAVA, "w") as trava:
        try:
            fcntl.flock(trava, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            print("outro lote em execução")
            return 3
        col = Coletor(db, None, a.max_min)
        if col.bloqueado():
            print(f"bloqueado antes: {col.bloqueado()}")
            return 2
        col.cliente = criar_cliente()
        if a.cmd in ("buscar", "sugestoes"):
            nome = "plano-buscas.json" if a.cmd == "buscar" else "plano-sugestoes.json"
            with open(os.path.join(a.pasta, nome), encoding="utf-8") as f:
                itens = json.load(f)
            fim = col.rodar(itens, col.item_busca if a.cmd == "buscar" else col.item_sugestao)
        elif a.cmd == "canais":
            fim = col.rodar([(x, a.maximo) for x in a.chaves] or itens_canais(db, cfg), col.item_canal)
        elif a.cmd == "videos":
            fim = col.rodar([(x, a.idioma, int(a.transcrever)) for x in a.ids] or itens_videos(db), col.item_video)
        else:
            itens = [(x, a.idioma) for x in a.ids]
            if not itens:
                from selecionar import escolher_comentarios
                itens = escolher_comentarios(db, cfg)
            fim = col.rodar(itens, col.item_comentarios)
        print(fim)
        print(resumo(db))
        return 2 if col.bloqueado() else 0


if __name__ == "__main__":
    sys.exit(main())
