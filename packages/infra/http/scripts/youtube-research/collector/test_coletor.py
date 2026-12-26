"""Sem rede e sem yt_dlp: tetos, pausa, trava, retomada, bloqueio, anonimização, pesquisa.json, plano e registro."""
import contextlib
import copy
import fcntl
import io
import json
import shutil
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

import coletor as c
import gerar_plano
import projeto
import registro
import selecionar
from fixtures import CANAL, PADARIA, Falso, coletar


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp)
        origem = self.tmp / "origem.json"
        origem.write_text(json.dumps(PADARIA), encoding="utf-8")
        self.pasta = gerar_plano.criar(origem, "2030-05-10", self.tmp / "coletas")[0]
        for alvo in (mock.patch.object(c, "TRAVA", self.tmp / "trava"), mock.patch("sys.stdout", new_callable=io.StringIO),
                     mock.patch("sys.stderr", new_callable=io.StringIO)):
            alvo.start()
            self.addCleanup(alvo.stop)

    def banco(self, reducoes=None):
        db = c.abrir(self.pasta / projeto.BANCO, reducoes)
        self.addCleanup(db.close)
        return db

    def rodar(self, *args, cliente=None):
        self.cliente = cliente or Falso()
        return c.main(["--pasta", str(self.pasta), *args], criar_cliente=lambda: self.cliente)


class Tetos(Base):
    def test_maximos_da_coleta(self):
        self.assertEqual(dict(self.banco().execute("SELECT tipo, teto FROM contadores")),
                         {"buscas": 100, "videos": 400, "transcricoes": 150, "canais": 100, "comentarios": 40})

    def test_teto_recusa_sem_pedir(self):
        db, f = self.banco({"videos": 2}), Falso()
        col = c.Coletor(db, f)
        fim = col.rodar([("a", "pt", 0), ("b", "pt", 0), ("x", "pt", 0)], col.item_video)
        self.assertIn("teto de videos", fim)
        self.assertEqual(f.chamadas, ["a", "b"])

    def test_linha_de_comando_so_reduz(self):
        self.assertEqual(self.rodar("--teto", "videos=401", "status"), 1)
        self.assertEqual(self.rodar("--teto", "videos=-1", "status"), 1)
        self.assertEqual(self.rodar("--teto", "videos=3", "status"), 0)
        self.assertEqual(self.rodar("--teto", "videos=300", "status"), 0)
        self.assertEqual(self.banco().execute("SELECT teto FROM contadores WHERE tipo='videos'").fetchone()[0], 3)

    def test_lista_de_videos_por_canal_tem_limite(self):
        for valor, codigo in (("0", 1), ("301", 1), ("x", 1), ("300", 0)):
            with self.subTest(valor=valor):
                self.assertEqual(self.rodar("canais", "@um", "--maximo", valor), codigo)

    def test_banco_editado_volta_ao_maximo(self):
        db = self.banco()
        db.execute("UPDATE contadores SET teto=9999")
        db.commit()
        self.assertEqual(self.banco().execute("SELECT max(teto) FROM contadores").fetchone()[0], 400)

    def test_teto_de_transcricao_reduzido_nao_para_os_metadados(self):
        db, f = self.banco({"transcricoes": 0}), Falso()
        col = c.Coletor(db, f)
        col.rodar([("a", "pt", 1), ("b", "pt", 1)], col.item_video)
        self.assertEqual(f.chamadas, ["a", "b"])


class Rede(unittest.TestCase):
    """c.Cliente com um yt_dlp de mentira."""

    def cliente(self, status=None, url="https://www.youtube.com/x"):
        self.opcoes = opcoes = []

        class HTTPError(Exception):
            def __init__(self):
                self.status, self.response = status, types.SimpleNamespace(url=url)

        class YoutubeDL:
            def __init__(self, params):
                opcoes.append(params)

            def __enter__(self):
                return self

            def __exit__(self, *a):
                return False

            def urlopen(self, req):
                if status:
                    raise HTTPError()
                return types.SimpleNamespace(url=url, read=lambda: b"ok")

            def extract_info(self, endereco, download):
                assert download is False
                self.urlopen(endereco)
                return {}

        excecoes = types.SimpleNamespace(HTTPError=HTTPError)
        falso = types.SimpleNamespace(YoutubeDL=YoutubeDL, utils=types.SimpleNamespace(DownloadError=type("D", (Exception,), {})))
        modulos = {"yt_dlp": falso, "yt_dlp.networking": types.ModuleType("n"), "yt_dlp.networking.exceptions": excecoes}
        with mock.patch.dict(sys.modules, modulos):
            return c.Cliente()

    def test_pausa_de_2_a_5_segundos_em_todo_pedido(self):
        cliente, esperas = self.cliente(), []
        with mock.patch.object(c.time, "sleep", esperas.append), mock.patch.object(c.time, "monotonic", lambda: cliente.ultimo):
            cliente.baixar("a")
            cliente.listar("b", "pt", 1)
        self.assertEqual(len(esperas), 2)
        self.assertTrue(all(2 <= e <= 5 for e in esperas), esperas)

    def test_403_429_e_captcha_sao_bloqueio(self):
        for status, url in ((429, "u"), (403, "u"), (None, "https://www.google.com/sorry/index")):
            with self.subTest(status=status, url=url), mock.patch.object(c.time, "sleep"):
                with self.assertRaises(c.Bloqueio):
                    self.cliente(status, url).baixar("a")

    def test_aviso_de_robo_e_bloqueio(self):
        with self.assertRaises(c.Bloqueio):
            self.cliente().log.warning("Sign in to confirm you're not a bot")

    def test_sem_login_cookie_proxy_ou_midia(self):
        cliente = self.cliente()
        with mock.patch.object(c.time, "sleep"):
            cliente.video("v", "pt", comentarios=True)
            cliente.baixar("a")
        for opcoes in self.opcoes:
            self.assertEqual(opcoes["proxy"], "")
            self.assertFalse({"username", "password", "cookiefile", "cookiesfrombrowser", "usenetrc"} & set(opcoes))
        self.assertTrue(self.opcoes[0]["skip_download"])

    def test_linha_de_comando_nao_tem_argumento_de_login_cookie_proxy_ou_download(self):
        def opcoes(p):
            for acao in p._actions:
                yield from acao.option_strings
                if isinstance(acao.choices, dict):
                    for sub in acao.choices.values():
                        yield from opcoes(sub)

        self.assertEqual(set(opcoes(c.argumentos())), {"-h", "--help", "--pasta", "--max-min", "--teto", "--maximo", "--transcrever", "--idioma"})


class Execucao(Base):
    def test_um_lote_por_vez(self):
        with open(c.TRAVA, "w") as trava:
            fcntl.flock(trava, fcntl.LOCK_EX)
            self.assertEqual(self.rodar("buscar"), 3)
        self.assertEqual(self.cliente.chamadas, [])

    def test_bloqueio_sai_com_2_fica_gravado_e_impede_retomada(self):
        self.assertEqual(self.rodar("buscar", cliente=Falso(c.Bloqueio("HTTP Error 429"))), 2)
        self.assertEqual(len(self.cliente.chamadas), 1)
        self.assertEqual(self.rodar("buscar"), 2)
        self.assertEqual(self.rodar("canais"), 2)
        self.assertEqual(self.cliente.chamadas, [])
        corpo = registro.corpo(self.pasta)
        self.assertEqual((corpo["status"], corpo["stopReason"]), ("blocked", "HTTP Error 429"))

    def bloqueia_e_nao_retoma(self, *args):
        self.assertEqual(self.rodar(*args, cliente=Falso(c.Bloqueio("HTTP Error 429"))), 2)
        self.assertEqual(len(self.cliente.chamadas), 1)
        self.assertEqual(self.rodar(*args), 2)
        self.assertEqual(self.cliente.chamadas, [])

    def test_bloqueio_nas_sugestoes(self):
        self.bloqueia_e_nao_retoma("sugestoes")

    def test_bloqueio_nos_videos(self):
        self.bloqueia_e_nao_retoma("videos", "a", "b")

    def test_bloqueio_nos_comentarios(self):
        self.bloqueia_e_nao_retoma("comentarios", "a", "b")

    def test_retomada_nao_pede_de_novo_e_erro_comum_nao_repete(self):
        db = self.banco()
        for f in (Falso(), Falso()):
            col = c.Coletor(db, f)
            col.rodar([("a", "pt", 1)], col.item_video)
        self.assertEqual(f.chamadas, [])
        col = c.Coletor(db, Falso(ValueError("removido")))
        col.rodar([("b", "pt", 0)], col.item_video)
        col.rodar([("b", "pt", 0)], col.item_video)
        self.assertEqual(col.cliente.chamadas, ["b"])

    def test_prazo(self):
        t = iter([0, 0, 120])
        col = c.Coletor(self.banco(), Falso(), max_min=1, relogio=lambda: next(t))
        self.assertIn("prazo", col.rodar([("a", "pt", 0), ("b", "pt", 0)], col.item_video))

    def test_nome_de_quem_comentou_nao_vai_para_o_banco(self):
        db = self.banco()
        col = c.Coletor(db, Falso())
        col.rodar([("a", "pt")], col.item_comentarios)
        self.assertEqual([r[0] for r in db.execute("SELECT texto FROM comentarios ORDER BY n")],
                         ["valeu @[removido]", "concordo, @[removido]!"])
        despejo = "\n".join(db.iterdump())
        for proibido in ("ciclana", "Beltrano", "UCx", "fulano"):
            self.assertNotIn(proibido, despejo)

    def test_legenda_nunca_traduzida(self):
        info = {"automatic_captions": {"pt": [{"ext": "json3", "url": "x?tlang=pt"}], "en-orig": [{"ext": "json3", "url": "o"}]}}
        self.assertEqual(c.escolher_legenda(info), ("en", "automatica", "o"))
        self.assertIsNone(c.escolher_legenda({"automatic_captions": {}}))
        dublado = {"language": "en-US", "automatic_captions": {"ar-orig": [{"ext": "json3", "url": "a"}],
                                                              "en-orig": [{"ext": "json3", "url": "e"}]}}
        self.assertEqual(c.escolher_legenda(dublado), ("en", "automatica", "e"))


class Pesquisa(Base):
    def test_erro_diz_o_campo_e_nada_e_pedido(self):
        casos = [("competitors[1].channel", lambda p: p["competitors"][1].update(channel="forno")),
                 ("competitors[0].patterns.mention", lambda p: p["competitors"][0]["patterns"].update(mention="(")),
                 ("homeMarket.currency", lambda p: p["homeMarket"].pop("currency")),
                 ("searches.es", lambda p: p["searches"].update(es={})),
                 ("project.id", lambda p: p["project"].update(id=5)),
                 ("competitors[0].key", lambda p: p["competitors"][0].update(key=7)),
                 ("topic.subjetc", lambda p: p["topic"].update(subjetc="x"))]
        for campo, estragar in casos:
            with self.subTest(campo=campo):
                cfg = copy.deepcopy(PADARIA)
                estragar(cfg)
                (self.pasta / projeto.ARQUIVO).write_text(json.dumps(cfg), encoding="utf-8")
                sys.stdout.truncate(0)
                self.assertEqual(self.rodar("buscar"), 1)
                self.assertIn(campo, sys.stdout.getvalue())
                self.assertEqual(self.cliente.chamadas, [])

    def test_plano_acima_do_teto_de_buscas_e_recusado(self):
        cfg = copy.deepcopy(PADARIA)
        cfg["searches"]["pt"]["category"] = [f"pão {n}" for n in range(101)]
        with self.assertRaisesRegex(projeto.ConfigInvalida, "teto é 100"):
            gerar_plano.montar(cfg)

    def test_exemplo_da_cally_e_valido(self):
        cfg = projeto.ler(projeto.RAIZ / "docs/pesquisa-youtube/exemplo-cally/pesquisa.json")
        self.assertEqual(len(gerar_plano.montar(cfg)[0]) + len(gerar_plano.montar(cfg)[1]), 85)

    def test_coleta_completa_de_um_projeto_qualquer(self):
        cliente = coletar(self.pasta, c, selecionar)
        self.assertTrue(cliente.chamadas)
        corpo = registro.corpo(self.pasta)
        self.assertEqual((corpo["status"], corpo["stopReason"]), ("complete", None))
        self.assertEqual(corpo["competitors"], [
            {"name": "Pão Trigal", "channelUrl": f"https://www.youtube.com/channel/{CANAL}", "videos": 2},
            {"name": "Forno da Vila", "channelUrl": None, "videos": 2}])
        self.assertEqual(corpo["counts"], {"searches": 7, "videos": 2, "transcripts": 1, "channels": 2, "commentedVideos": 2})
        self.assertEqual(set(corpo), {"collectedAt", "status", "stopReason", "folder", "competitors", "counts"})

    def test_coleta_interrompida_e_parcial_e_diz_o_que_falta(self):
        self.assertEqual(self.rodar("--teto", "buscas=1", "buscar"), 0)
        corpo = registro.corpo(self.pasta)
        self.assertEqual(corpo["status"], "partial")
        self.assertIn("6 buscas", corpo["stopReason"])

    def test_item_que_falhou_nao_deixa_a_coleta_pendente_mas_e_informado(self):
        class SemUmVideo(Falso):
            def video(self, vid, idioma, comentarios=False):
                if comentarios:
                    raise ValueError("comentários desativados")
                return super().video(vid, idioma, comentarios)

        coletar(self.pasta, c, selecionar, SemUmVideo())
        corpo = registro.corpo(self.pasta)
        self.assertEqual((corpo["status"], corpo["stopReason"]), ("complete", "falharam 2 vídeos com comentários"))

    def test_item_que_falhou_nao_esconde_o_que_nao_foi_tentado(self):
        self.assertEqual(self.rodar("--teto", "buscas=1", "buscar", cliente=Falso(ValueError("fora do ar"))), 0)
        corpo = registro.corpo(self.pasta)
        self.assertEqual(corpo["status"], "partial")
        self.assertRegex(corpo["stopReason"], r"^faltam 6 buscas.*; falharam 1 buscas$")


class Selecao(Base):
    def test_palavra_reunion_nao_descarta_titulo_em_ingles(self):
        self.assertEqual(selecionar.idioma_de("The best bread for your family reunion", "", "en"), "en")

    def test_recente_e_um_ano_antes_do_ultimo_pedido(self):
        db = self.banco()
        db.executemany("INSERT INTO requisicoes(tipo,chave,em) VALUES('buscas','x',?)",
                       [("2031-02-01 10:00:00",), ("2030-05-10 10:00:00",)])
        self.assertEqual(selecionar.recente_desde(db), "2030-02")


if __name__ == "__main__":
    unittest.main()
