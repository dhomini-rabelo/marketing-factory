import contextlib
import io
import json
import shutil
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import comum  # noqa: F401 (põe o coletor no caminho)
import criar_views
import preparar_lotes
from gravar import ErroValidacao, gravar

import coletor
import gerar_plano
import selecionar
from fixtures import PADARIA, TERCEIRO, coletar


class GravarTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.pasta = Path(self.tmp.name)
        (self.pasta / 'pesquisa.json').write_text(json.dumps(PADARIA), encoding='utf-8')
        self.banco = self.pasta / 'pesquisa.sqlite'
        with sqlite3.connect(self.banco) as con:
            con.executescript("""
                create table videos(video_id, canal_id, titulo, descricao, tags);
                create table transcricoes(video_id, status, texto);
                create table comentarios(video_id, n, texto);
                create table canais(canal_id, handle);
                create table videos_do_canal(canal_id, video_id);
                insert into videos values('aaaaaaaaaaa', 'UC1', 'Titulo', 'Use o cupom ANA10', '[]'), ('bbbbbbbbbbb', 'UC2', 'Outro', '', null);
                insert into transcricoes values('aaaaaaaaaaa', 'ok', 'A transcrição   é muito BOA mesmo');
                insert into canais values('UC1', '@um'), ('UC2', '@dois');
            """)

    def tearDown(self):
        self.tmp.cleanup()

    def afirmacao(self, **k):
        return {'video_id': 'aaaaaaaaaaa', 'marca': 'trigal', 'natureza': 'elogio', 'tema': 'transcricao', 'afirmacao': 'boa',
                'trecho': 'transcricao e muito boa', **k}

    def total(self):
        with sqlite3.connect(self.banco) as con:
            return con.execute('select count(*) from class_afirmacoes').fetchone()[0]

    def recusa(self, dados, pedaco):
        with self.assertRaises(ErroValidacao) as e:
            gravar(dados, self.pasta)
        self.assertIn(pedaco, str(e.exception))

    def test_aceita_trecho_com_caixa_acento_e_espaco_diferentes(self):
        gravar({'lote': 'x', 'afirmacoes': [self.afirmacao()]}, self.pasta)
        self.assertEqual(self.total(), 1)

    def test_trecho_inexistente_recusa_o_arquivo_inteiro(self):
        self.recusa({'lote': 'x', 'afirmacoes': [self.afirmacao(), self.afirmacao(trecho='isso nunca foi dito')]}, 'afirmacoes[1]')
        self.assertEqual(self.total(), 0)

    def test_valor_fora_da_lista(self):
        self.recusa({'lote': 'x', 'afirmacoes': [self.afirmacao(natureza='ruim')]}, 'fora da lista')
        self.recusa({'lote': 'x', 'afirmacoes': [self.afirmacao(marca='zoom')]}, 'outra:')

    def test_regravar_o_lote_substitui_e_erro_preserva_o_anterior(self):
        gravar({'lote': 'x', 'afirmacoes': [self.afirmacao(), self.afirmacao()]}, self.pasta)
        self.recusa({'lote': 'x', 'afirmacoes': [self.afirmacao(trecho='isso nunca foi dito')]}, 'nao existe')
        self.assertEqual(self.total(), 2)
        gravar({'lote': 'x', 'afirmacoes': [self.afirmacao()]}, self.pasta)
        self.assertEqual(self.total(), 1)

    def test_evidencia_do_canal_precisa_ser_do_proprio_canal(self):
        canal = {'canal_id': 'UC1', 'tipo_criador': 'outro', 'nicho': 'n', 'mostra_o_rosto_ou_voz': None, 'sinais_comerciais': None,
                 'adequacao_projeto': 1, 'motivo': 'm', 'evidencia_url': 'https://www.youtube.com/watch?v=bbbbbbbbbbb'}
        self.recusa({'lote': 'c', 'canais': [canal]}, 'evidencia_url')
        canal['evidencia_url'] = 'https://www.youtube.com/watch?v=aaaaaaaaaaa'
        self.assertEqual(gravar({'lote': 'c', 'canais': [canal]}, self.pasta), {'canais': 1})


class ProjetoQualquerTest(unittest.TestCase):
    """Da coleta (cliente falso) até as views, na padaria."""

    def test_preparar_gravar_e_criar_views(self):
        tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, tmp)
        (tmp / 'origem.json').write_text(json.dumps(PADARIA), encoding='utf-8')
        pasta = gerar_plano.criar(tmp / 'origem.json', '2030-05-10', tmp / 'coletas')[0]
        with mock.patch.object(coletor, 'TRAVA', tmp / 'trava'), contextlib.redirect_stdout(io.StringIO()):
            coletar(pasta, coletor, selecionar)
            self.assertEqual(preparar_lotes.main(['--pasta', str(pasta)]), 0)
        lotes = ''.join(a.read_text(encoding='utf-8') for a in (pasta / 'lotes').glob('*.md'))
        self.assertIn('vid00000001', lotes)
        video = {'video_id': 'vid00000001', 'base': 'transcricao', 'no_tema': 1, 'motivo_tema': 'pao', 'autoria': 'terceiro',
                 'tipo': 'resenha', 'marca_principal': 'trigal', 'idioma_real': 'pt', 'publico': 'p', 'gancho': 'g',
                 'sinal_comercial': 'nenhum_sinal', 'sinal_trecho': None, 'resumo': 'r'}
        gravar({'lote': 'x', 'videos': [video],
                'mencoes': [{'video_id': 'vid00000001', 'marca': 'outra:padaria_z', 'tom': 'neutro', 'veredito': 'v'}],
                'afirmacoes': [{'video_id': 'vid00000001', 'marca': 'trigal', 'natureza': 'preco', 'tema': 'preco do pao',
                                'afirmacao': 'custa 2 euros', 'trecho': 'custa 2 euros'}],
                'canais': [{'canal_id': TERCEIRO, 'tipo_criador': 'outro', 'nicho': 'n', 'mostra_o_rosto_ou_voz': None,
                            'sinais_comerciais': None, 'adequacao_projeto': 2, 'motivo': 'm',
                            'evidencia_url': f'https://www.youtube.com/channel/{TERCEIRO}'}]}, pasta)
        (pasta / 'temas.json').write_text(json.dumps({'afirmacao': {'preço': ['preco do pao']}}), encoding='utf-8')
        total = criar_views.criar_views(str(pasta))
        self.assertEqual(criar_views.criar_views(str(pasta)), total)  # idempotente
        self.assertEqual((total['v_r_base'], total['v_r_afirmacoes_base'], total['v_r_mencoes'], total['v_r_criadores']), (1, 1, 1, 1))
        with sqlite3.connect(pasta / 'pesquisa.sqlite') as con:
            self.assertEqual(con.execute('select grupo from v_r_afirmacoes_base').fetchone()[0], 'preço')
            self.assertEqual(con.execute('select marca from v_r_mencoes').fetchone()[0], 'padaria z')
            self.assertEqual(con.execute('select adequacao_projeto from v_r_criadores').fetchone()[0], 2)

    def test_comentario_de_video_sem_metadados_nao_derruba_os_lotes(self):
        with tempfile.TemporaryDirectory() as tmp:
            origem = Path(tmp) / 'origem.json'
            origem.write_text(json.dumps(PADARIA), encoding='utf-8')
            with mock.patch.object(coletor, 'TRAVA', Path(tmp) / 'trava'), mock.patch('sys.stdout', new_callable=io.StringIO):
                pasta = gerar_plano.criar(origem, '2030-05-10', Path(tmp) / 'coletas')[0]
                coletar(pasta, coletor, selecionar)
                with sqlite3.connect(pasta / 'pesquisa.sqlite') as con:
                    con.execute("insert into comentarios values('semvideo001', 1, 'quanto custa?', 0, 0, 0, null)")
                self.assertEqual(preparar_lotes.main(['--pasta', str(pasta)]), 0)
            lotes = ''.join(a.read_text(encoding='utf-8') for a in (pasta / 'lotes').glob('comentarios-*.md'))
            self.assertIn('vid00000001', lotes)
            self.assertNotIn('semvideo001', lotes)


if __name__ == '__main__':
    unittest.main()
