"""Cria no banco da coleta as tabelas de apoio e as views v_* e v_r_*. Idempotente; nao toca nas tabelas coletadas.

Uso: python3 criar_views.py --pasta PASTA
Opcional na pasta: temas.json, {"afirmacao": {"grupo": ["tema", ...]}, "comentario": {...}}. Tema fora do arquivo fica no
proprio grupo.
"""
import argparse
import json
import os
import re
import sys
from pathlib import Path

from comum import abrir, projeto
from gravar import criar_tabelas

AQUI = Path(__file__).resolve().parent
ORIGENS = {'afirmacao': 'class_afirmacoes', 'comentario': 'class_comentarios'}


def criar_apoio(con, cfg, pasta):
    con.executescript("""
        drop table if exists oficiais; create table oficiais(marca text primary key, canal_id text, handle text);
        drop table if exists mencoes_texto;
        create table mencoes_texto(video_id text, marca text, no_titulo integer, no_descricao integer, na_transcricao integer, primary key(video_id, marca));
        drop table if exists map_temas; create table map_temas(origem text, tema text, grupo text not null, primary key(origem, tema));
        drop table if exists map_marcas; create table map_marcas(marca text primary key, marca_norm text not null, natureza_produto text not null);
    """)
    for canal_id, marca in projeto.oficiais(con, cfg).items():
        handle = con.execute('select handle from canais where canal_id=?', (canal_id,)).fetchone()
        con.execute('insert into oficiais values(?,?,?)', (marca, canal_id, handle and handle[0]))
    linhas = con.execute('select v.video_id, v.titulo, v.descricao, t.texto from videos v left join transcricoes t using(video_id)').fetchall()
    for video_id, *campos in linhas:
        for item in cfg['competitors']:
            onde = [int(bool(re.search(item['patterns']['mention'], c or '', re.I))) for c in campos]
            if any(onde):
                con.execute('insert into mencoes_texto values(?,?,?,?,?)', (video_id, item['key'], *onde))

    arquivo = os.path.join(pasta, 'temas.json')
    grupos = json.loads(Path(arquivo).read_text(encoding='utf-8')) if os.path.exists(arquivo) else {}
    for origem, tabela in ORIGENS.items():
        do_arquivo = {tema: grupo for grupo, temas in grupos.get(origem, {}).items() for tema in temas}
        for (tema,) in con.execute(f'select distinct tema from {tabela}').fetchall():
            con.execute('insert into map_temas values(?,?,?)', (origem, tema, do_arquivo.get(tema, tema)))

    concorrentes = {item['key'] for item in cfg['competitors']}
    outras = cfg.get('otherBrands', {})
    marcas = con.execute('select marca from class_mencoes union select marca_principal from class_videos '
                         'union select marca from class_afirmacoes union select marca from class_comentarios').fetchall()
    for (marca,) in marcas:
        if not marca:
            continue
        nome = marca.removeprefix('outra:').replace('_', ' ')
        nome = outras.get(nome, nome)
        con.execute('insert into map_marcas values(?,?,?)', (marca, nome, 'concorrente' if marca in concorrentes else 'outra'))


def criar_views(pasta):
    """Devolve {view: linhas}."""
    cfg = projeto.da_pasta(pasta)
    con = abrir(pasta)
    try:
        criar_tabelas(con)
        criar_apoio(con, cfg, pasta)
        sql = ''.join((AQUI / a).read_text(encoding='utf-8') for a in ('numeros.sql', 'relatorio.sql'))
        con.executescript(sql)
        con.commit()
        nomes = con.execute("select name from sqlite_master where type='view' order by name").fetchall()
        return {n: con.execute(f'select count(*) from {n}').fetchone()[0] for n, in nomes}
    finally:
        con.close()


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument('--pasta', required=True)
    a = p.parse_args(argv)
    try:
        linhas = criar_views(a.pasta)
    except (projeto.ConfigInvalida, OSError, json.JSONDecodeError) as e:
        print(f'erro: {e}')
        return 1
    for nome, total in linhas.items():
        print(nome, total)
    return 0


if __name__ == '__main__':
    sys.exit(main())
