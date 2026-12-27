import contextlib
import copy
import io
import json
import shutil
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import comum  # noqa: F401 (põe o coletor no caminho)
import criar_views
import gravar_temas as modulo_gravar
import preparar_temas
from gravar import ErroValidacao, gravar
from gravar_temas import gravar_temas

import coletor
import gerar_plano
import selecionar
from fixtures import PADARIA, coletar

COM_FICHA = 'aaaaaaaaaaa'
EM_ESPANHOL = 'bbbbbbbbbbb'
DA_BUSCA = 'ccccccccccc'
DA_BUSCA_OFICIAL = 'ddddddddddd'
FORA = 'eeeeeeeeeee'

CLASSIFICACAO = {
    'temas': [{'id': 'fazer-pao', 'nome': 'Fazer pao', 'recorte': 'Receitas.'},
              {'id': 'forno', 'nome': 'Forno', 'recorte': 'Escolha do forno.'},
              {'id': 'farinha', 'nome': 'Farinha', 'recorte': 'Tipos.'},
              {'id': 'preco', 'nome': 'Preco', 'recorte': 'Quanto custa.'}],
    'videos': [{'id': COM_FICHA, 'tema': 'fazer-pao', 'secundarios': ['forno', 'farinha'], 'origem': 'A', 'oficial': False},
               {'id': EM_ESPANHOL, 'tema': 'forno', 'secundarios': [], 'idioma': 'pt'},
               {'id': DA_BUSCA, 'tema': 'farinha', 'idioma': 'en', 'origem': 'B', 'oficial': False},
               {'id': DA_BUSCA_OFICIAL, 'tema': 'preco', 'secundarios': [], 'idioma': 'pt', 'origem': 'B', 'oficial': True}],
    'foraDoAssunto': [{'id': FORA, 'motivo': 'jardinagem'}],
}


def criar_banco(pasta):
    with sqlite3.connect(pasta / 'pesquisa.sqlite') as con:
        con.executescript(f"""
            create table videos(video_id, canal_id, canal, titulo, views, duracao);
            create table class_videos(video_id, no_tema, autoria, tipo, resumo, gancho, idioma_real);
            create table oficiais(marca, canal_id, handle);
            create table buscas(id, idioma);
            create table resultados_busca(busca_id, posicao, tipo, video_id, canal_id, canal, titulo, descricao, views, duracao);
            insert into oficiais values('trigal', 'UCmarca', '@marca');
            insert into videos values('{COM_FICHA}', 'UC1', 'Um', 'Pao em casa', 500, 605),
                ('{EM_ESPANHOL}', 'UC2', 'Dos', 'Pan', 10, 60), ('fffffffffff', 'UC3', 'Tres', 'Fora do tema', 1, 1),
                ('ggggggggggg', 'UCmarca', 'Marca', 'Oficial com ficha', 1, 1);
            insert into class_videos values('{COM_FICHA}', 1, 'terceiro', 'tutorial', 'ensina', 'abre com o pao', 'pt'),
                ('{EM_ESPANHOL}', 1, 'concorrente_da_categoria', 'demonstracao', 'muestra', null, 'es'),
                ('fffffffffff', 0, 'terceiro', 'outro', 'r', null, 'pt'), ('ggggggggggg', 1, 'oficial', 'institucional', 'r', null, 'pt');
            insert into buscas values(1, 'pt'), (2, 'en');
            insert into resultados_busca values(1, 1, 'video', '{DA_BUSCA}', 'UC4', 'Quatro', 'Farinha 00', 'tipos', 0, 90),
                (2, 1, 'video', '{DA_BUSCA}', 'UC4', 'Quatro', 'Farinha 00', null, 1200, null),
                (1, 2, 'video', '{DA_BUSCA_OFICIAL}', 'UCmarca', 'Marca', 'Precos', '', 5, 30),
                (1, 3, 'video', '{FORA}', 'UC5', 'Cinco', 'Jardim', '', null, null),
                (1, 4, 'video', '{COM_FICHA}', 'UC1', 'Um', 'Pao em casa', '', 500, 605),
                (1, 5, 'canal', null, 'UC6', 'Seis', 'Canal', '', null, null);
        """)


class BancoDeTeste(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.pasta = Path(self.tmp.name)
        criar_banco(self.pasta)

    def consultar(self, sql):
        with contextlib.closing(sqlite3.connect(self.pasta / 'pesquisa.sqlite')) as con:
            return con.execute(sql).fetchall()


class PrepararTemasTest(BancoDeTeste):
    def lotes(self):
        return [arquivo.read_text(encoding='utf-8') for arquivo in sorted((self.pasta / 'lotes').glob('temas-*.md'))]

    def test_universo_tem_ficha_no_tema_e_busca_sem_repetir_id(self):
        with contextlib.redirect_stdout(io.StringIO()) as saida:
            self.assertEqual(preparar_temas.main(['--pasta', str(self.pasta)]), 0)
        texto = ''.join(self.lotes())
        for identificador in (COM_FICHA, EM_ESPANHOL, DA_BUSCA, DA_BUSCA_OFICIAL, FORA):
            self.assertEqual(texto.count(f'### {identificador}'), 1, identificador)
        self.assertNotIn('fffffffffff', texto)
        self.assertNotIn('ggggggggggg', texto)
        self.assertIn(f'### {DA_BUSCA_OFICIAL} [B] OFICIAL', texto)
        self.assertIn('canal: Quatro | views: 1200 | duracao: 1:30 | busca em: en, pt', texto)
        self.assertIn('videos=5 A=2 B=3 oficiais=1', saida.getvalue())

    def test_divide_em_lotes_e_apaga_so_os_lotes_de_tema_antigos(self):
        destino = self.pasta / 'lotes'
        destino.mkdir()
        (destino / 'temas-09.md').write_text('velho', encoding='utf-8')
        (destino / 'canais-a.md').write_text('outro', encoding='utf-8')
        with mock.patch.object(preparar_temas, 'TETO_LOTE', 1):
            preparar_temas.preparar(self.pasta)
        self.assertEqual(len(self.lotes()), 5)
        self.assertFalse((destino / 'temas-09.md').exists())
        self.assertTrue((destino / 'canais-a.md').exists())

    def test_sem_a_tabela_de_oficiais_diz_o_que_rodar(self):
        with sqlite3.connect(self.pasta / 'pesquisa.sqlite') as con:
            con.execute('drop table oficiais')
        with contextlib.redirect_stdout(io.StringIO()) as saida:
            self.assertEqual(preparar_temas.main(['--pasta', str(self.pasta)]), 1)
        self.assertIn('rode criar_views.py antes', saida.getvalue())


class GravarTemasTest(BancoDeTeste):
    def setUp(self):
        super().setUp()
        self.dados = copy.deepcopy(CLASSIFICACAO)

    def recusa(self, pedaco):
        with self.assertRaises(ErroValidacao) as contexto:
            gravar_temas(self.dados, self.pasta)
        self.assertIn(pedaco, str(contexto.exception))

    def tabelas_de_tema(self):
        return self.consultar("select name from sqlite_master where name in ('temas', 'video_temas', 'videos_fora_do_assunto')")

    def test_grava_tema_idioma_origem_e_oficial(self):
        self.assertEqual(gravar_temas(self.dados, self.pasta), {'temas': 4, 'videos': 4, 'foraDoAssunto': 1})
        self.assertEqual(self.consultar('select id, ordem from temas order by ordem'),
                         [('fazer-pao', 1), ('forno', 2), ('farinha', 3), ('preco', 4)])
        self.assertEqual(self.consultar('select * from video_temas order by video_id'), [
            (COM_FICHA, 'fazer-pao', 'forno', 'farinha', 'pt', 'A', 0),
            (EM_ESPANHOL, 'forno', None, None, 'outro', 'A', 0),
            (DA_BUSCA, 'farinha', None, None, 'en', 'B', 0),
            (DA_BUSCA_OFICIAL, 'preco', None, None, 'pt', 'B', 1)])
        self.assertEqual(self.consultar('select * from videos_fora_do_assunto'), [(FORA, 'jardinagem')])

    def test_video_do_universo_ausente(self):
        self.dados['foraDoAssunto'] = []
        self.recusa(f'1 videos do universo ausentes de videos e de foraDoAssunto: {FORA}')
        self.assertEqual(self.tabelas_de_tema(), [])

    def test_video_repetido(self):
        self.dados['foraDoAssunto'].append({'id': DA_BUSCA, 'motivo': 'm'})
        self.recusa('video repetido: ja esta em videos[2]')

    def test_video_fora_do_universo_ou_do_padrao(self):
        self.dados['videos'].append({'id': 'fffffffffff', 'tema': 'forno', 'idioma': 'pt'})
        self.recusa('video fora do universo')
        self.dados['videos'][-1]['id'] = 'curto'
        self.recusa("id='curto' fora do padrao")

    def test_tema_inexistente_no_principal_e_no_secundario(self):
        self.dados['videos'][0]['tema'] = 'bolo'
        self.recusa("tema inexistente: 'bolo'")
        self.dados['videos'][0].update(tema='fazer-pao', secundarios=['torta'])
        self.recusa("tema inexistente: 'torta'")

    def test_id_de_tema_fora_do_padrao_ou_repetido(self):
        self.dados['temas'].append({'id': 'Pão Doce', 'nome': 'n', 'recorte': 'r'})
        self.recusa("id='Pão Doce' fora do padrao")
        self.dados['temas'][-1]['id'] = 'forno'
        self.recusa('tema repetido')

    def test_secundarios_demais_ou_repetidos(self):
        self.dados['videos'][0]['secundarios'] = ['forno', 'farinha', 'preco']
        self.recusa('3 secundarios, maximo 2')
        self.dados['videos'][0]['secundarios'] = ['fazer-pao']
        self.recusa('precisam ser diferentes')

    def test_oficial_e_origem_conferidos_no_banco(self):
        self.dados['videos'][3]['oficial'] = False
        self.recusa('nao bate com a tabela oficiais')
        self.dados['videos'][3].update(oficial=True, origem='A')
        self.recusa("origem='A', mas no banco o video e B")

    def test_video_da_busca_precisa_de_idioma(self):
        del self.dados['videos'][2]['idioma']
        self.recusa('idioma=None fora da lista pt|en|outro')

    def test_forma_do_arquivo(self):
        del self.dados['foraDoAssunto']
        self.recusa('precisa ser um objeto com as listas temas, videos, foraDoAssunto')

    def test_regravar_substitui_e_recusa_preserva_o_anterior(self):
        gravar_temas(self.dados, self.pasta)
        gravadas = self.consultar('select * from video_temas order by video_id')
        self.dados['videos'][0]['tema'] = 'bolo'
        self.recusa('tema inexistente')
        self.assertEqual(self.consultar('select * from video_temas order by video_id'), gravadas)
        self.dados['temas'] = [{'id': 'unico', 'nome': 'Unico', 'recorte': 'Tudo.'}]
        for video in self.dados['videos']:
            video.update(tema='unico', secundarios=[])
        gravar_temas(self.dados, self.pasta)
        self.assertEqual(self.consultar('select id from temas'), [('unico',)])
        self.assertEqual(self.consultar('select distinct tema from video_temas'), [('unico',)])
        self.assertEqual(self.consultar('select count(*) from videos_fora_do_assunto'), [(1,)])

    def test_so_validar_nao_escreve_no_banco(self):
        arquivo = self.pasta / 'temas-videos.json'
        arquivo.write_text(json.dumps(self.dados), encoding='utf-8')
        antes = (self.pasta / 'pesquisa.sqlite').read_bytes()
        with contextlib.redirect_stdout(io.StringIO()) as saida:
            self.assertEqual(modulo_gravar.main(['--pasta', str(self.pasta), str(arquivo), '--so-validar']), 0)
        self.assertIn('valido (nao gravado)', saida.getvalue())
        self.assertEqual((self.pasta / 'pesquisa.sqlite').read_bytes(), antes)

    def test_comando_recusa_com_codigo_1(self):
        arquivo = self.pasta / 'temas-videos.json'
        self.dados['videos'].pop()
        arquivo.write_text(json.dumps(self.dados), encoding='utf-8')
        with contextlib.redirect_stdout(io.StringIO()) as saida:
            self.assertEqual(modulo_gravar.main(['--pasta', str(self.pasta), str(arquivo)]), 1)
        self.assertIn('RECUSADO, nada gravado (1 erros)', saida.getvalue())


class ProjetoQualquerTest(unittest.TestCase):
    """Da coleta (cliente falso) até os temas gravados, na padaria."""

    def test_coletar_classificar_preparar_e_gravar_temas(self):
        tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, tmp)
        (tmp / 'origem.json').write_text(json.dumps(PADARIA), encoding='utf-8')
        with mock.patch.object(coletor, 'TRAVA', tmp / 'trava'), contextlib.redirect_stdout(io.StringIO()):
            pasta = gerar_plano.criar(tmp / 'origem.json', '2030-05-10', tmp / 'coletas')[0]
            coletar(pasta, coletor, selecionar)
        gravar({'lote': 'x', 'videos': [
            {'video_id': 'vid00000001', 'base': 'transcricao', 'no_tema': 1, 'motivo_tema': 'pao', 'autoria': 'terceiro',
             'tipo': 'resenha', 'marca_principal': 'trigal', 'idioma_real': 'pt', 'publico': 'p', 'gancho': 'g',
             'sinal_comercial': 'nenhum_sinal', 'sinal_trecho': None, 'resumo': 'r'}]}, pasta)
        criar_views.criar_views(str(pasta))
        videos, arquivos = preparar_temas.preparar(pasta)
        self.assertEqual(videos['vid00000001']['origem'], 'A')
        self.assertTrue(arquivos)
        dados = {'temas': [{'id': 'fazer-pao', 'nome': 'Fazer pao', 'recorte': 'Receitas.'}], 'foraDoAssunto': [],
                 'videos': [{'id': identificador, 'tema': 'fazer-pao', 'idioma': 'pt'} for identificador in videos]}
        self.assertEqual(gravar_temas(dados, pasta)['videos'], len(videos))


if __name__ == '__main__':
    unittest.main()
