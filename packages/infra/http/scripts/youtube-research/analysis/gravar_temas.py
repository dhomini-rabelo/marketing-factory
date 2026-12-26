"""Valida e grava a classificacao por tema. Uso: python3 gravar_temas.py --pasta PASTA temas-videos.json [--so-validar]  (formato em codigo.md)"""
import argparse
import json
import re
import sqlite3
import sys

from comum import abrir, projeto
from gravar import ErroValidacao
from preparar_temas import universo

ID_DE_TEMA = re.compile(r'[a-z0-9]+(-[a-z0-9]+)*')
ID_DE_VIDEO = re.compile(r'[\w\-]{11}', re.ASCII)
IDIOMAS = ('pt', 'en', 'outro')
MAX_SECUNDARIOS = 2
MAX_AUSENTES_LISTADOS = 10
SECOES = {
    'temas': ('id', 'nome', 'recorte'),
    'videos': ('id', 'tema', 'secundarios', 'idioma', 'origem', 'oficial'),
    'foraDoAssunto': ('id', 'motivo'),
}
TABELAS = {
    'temas': 'id TEXT PRIMARY KEY, nome TEXT, recorte TEXT, ordem INTEGER',
    'video_temas': 'video_id TEXT PRIMARY KEY, tema TEXT, secundario_1 TEXT, secundario_2 TEXT, idioma TEXT, origem TEXT, oficial INTEGER',
    'videos_fora_do_assunto': 'video_id TEXT PRIMARY KEY, motivo TEXT',
}


class Validador:
    def __init__(self, videos_do_universo):
        self.universo = videos_do_universo
        self.erros = []
        self.onde = ''
        self.vistos = {}
        self.linhas = {tabela: [] for tabela in TABELAS}
        self.ids_de_tema = set()

    def erro(self, mensagem):
        self.erros.append(f'{self.onde}: {mensagem}')

    def validar(self, dados):
        """Devolve {tabela: linhas} ou levanta ErroValidacao com todos os erros."""
        for secao, campos in SECOES.items():
            for posicao, item in enumerate(dados[secao]):
                self.onde = f'{secao}[{posicao}]'
                if not isinstance(item, dict):
                    self.erro('precisa ser um objeto')
                    continue
                self.onde += f' {item.get("id")}'
                if set(item) - set(campos):
                    self.erro(f'campos desconhecidos {sorted(set(item) - set(campos))}')
                getattr(self, secao)(item)
        self.conferir_ausentes()
        if self.erros:
            raise ErroValidacao(self.erros)
        return self.linhas

    def conferir_ausentes(self):
        ausentes = sorted(set(self.universo) - set(self.vistos))
        if ausentes:
            self.onde = 'arquivo'
            self.erro(f'{len(ausentes)} videos do universo ausentes de videos e de foraDoAssunto: '
                      f'{", ".join(ausentes[:MAX_AUSENTES_LISTADOS])}{" ..." if len(ausentes) > MAX_AUSENTES_LISTADOS else ""}')

    def texto(self, item, campo, maximo):
        valor = item.get(campo)
        if not isinstance(valor, str) or not valor.strip():
            self.erro(f'{campo} precisa ser texto nao vazio')
        elif len(valor) > maximo:
            self.erro(f'{campo} tem {len(valor)} caracteres, maximo {maximo}')

    def temas(self, item):
        identificador = item.get('id')
        if not isinstance(identificador, str) or not ID_DE_TEMA.fullmatch(identificador):
            self.erro(f'id={identificador!r} fora do padrao: minusculas sem acento, numeros e hifen')
        elif identificador in self.ids_de_tema:
            self.erro('tema repetido')
        else:
            self.ids_de_tema.add(identificador)
        self.texto(item, 'nome', 80)
        self.texto(item, 'recorte', 240)
        self.linhas['temas'].append((identificador, item.get('nome'), item.get('recorte'), len(self.linhas['temas']) + 1))

    def video_do_universo(self, item):
        identificador = item.get('id')
        if not isinstance(identificador, str) or not ID_DE_VIDEO.fullmatch(identificador):
            self.erro(f'id={identificador!r} fora do padrao: os 11 caracteres do video')
        elif identificador not in self.universo:
            self.erro('video fora do universo (rode preparar_temas.py e use os ids dos lotes)')
        elif identificador in self.vistos:
            self.erro(f'video repetido: ja esta em {self.vistos[identificador]}')
        else:
            self.vistos[identificador] = self.onde
            return self.universo[identificador]
        return None

    def videos(self, item):
        video = self.video_do_universo(item)
        secundarios = self.conferir_temas_do_video(item)
        idioma = item.get('idioma')
        is_from_search = video is not None and video['origem'] == 'B'
        if (is_from_search or idioma is not None) and idioma not in IDIOMAS:
            self.erro(f'idioma={idioma!r} fora da lista {"|".join(IDIOMAS)}')
        if video is None:
            return
        if 'origem' in item and item['origem'] != video['origem']:
            self.erro(f'origem={item["origem"]!r}, mas no banco o video e {video["origem"]}')
        if 'oficial' in item and item['oficial'] is not video['oficial']:
            self.erro(f'oficial={item["oficial"]!r} nao bate com a tabela oficiais ({video["oficial"]})')
        primeiro, segundo = (secundarios + [None] * MAX_SECUNDARIOS)[:MAX_SECUNDARIOS]
        self.linhas['video_temas'].append((item['id'], item.get('tema'), primeiro, segundo,
                                           idioma if is_from_search else video['idioma'], video['origem'], int(video['oficial'])))

    def conferir_temas_do_video(self, item):
        secundarios = item.get('secundarios', [])
        if not isinstance(secundarios, list):
            self.erro('secundarios precisa ser uma lista')
            secundarios = []
        if len(secundarios) > MAX_SECUNDARIOS:
            self.erro(f'{len(secundarios)} secundarios, maximo {MAX_SECUNDARIOS}')
        temas = [item.get('tema'), *secundarios]
        for tema in temas:
            if not isinstance(tema, str) or tema not in self.ids_de_tema:
                self.erro(f'tema inexistente: {tema!r}')
        if any(temas.count(tema) > 1 for tema in temas):
            self.erro('tema principal e secundarios precisam ser diferentes')
        return secundarios

    def foraDoAssunto(self, item):
        self.video_do_universo(item)
        self.texto(item, 'motivo', 200)
        self.linhas['videos_fora_do_assunto'].append((item.get('id'), item.get('motivo')))


def substituir(con, linhas):
    for tabela, colunas in TABELAS.items():
        con.execute(f'create table if not exists {tabela}({colunas})')
        con.execute(f'delete from {tabela}')
        if linhas[tabela]:
            marcadores = ', '.join('?' * len(linhas[tabela][0]))
            con.executemany(f'insert into {tabela} values({marcadores})', linhas[tabela])


def gravar_temas(dados, pasta, so_validar=False):
    """Tudo ou nada: o arquivo e a classificacao inteira e substitui a anterior. Devolve {secao: quantidade}."""
    if not isinstance(dados, dict) or set(dados) != set(SECOES) or not all(isinstance(dados[s], list) for s in SECOES):
        raise ErroValidacao([f'arquivo: precisa ser um objeto com as listas {", ".join(SECOES)}'])
    con = abrir(pasta, isolation_level=None)
    try:
        con.execute('begin immediate')
        linhas = Validador(universo(con)).validar(dados)
        if not so_validar:
            substituir(con, linhas)
        con.execute('commit')
    finally:
        con.close()
    return {secao: len(dados[secao]) for secao in SECOES}


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument('--pasta', required=True)
    parser.add_argument('arquivo')
    parser.add_argument('--so-validar', action='store_true')
    argumentos = parser.parse_args(argv)
    try:
        with open(argumentos.arquivo, encoding='utf-8') as arquivo:
            dados = json.load(arquivo)
        feito = gravar_temas(dados, argumentos.pasta, so_validar=argumentos.so_validar)
    except (OSError, json.JSONDecodeError, sqlite3.Error, projeto.ConfigInvalida) as erro:
        print(f'erro: {erro}')
        return 1
    except ErroValidacao as erro:
        print(f'RECUSADO, nada gravado ({len(erro.erros)} erros):')
        print('\n'.join(erro.erros))
        return 1
    print(('valido (nao gravado): ' if argumentos.so_validar else 'gravado: ') + json.dumps(feito))
    return 0


if __name__ == '__main__':
    sys.exit(main())
