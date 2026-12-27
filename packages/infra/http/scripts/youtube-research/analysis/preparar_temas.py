"""Gera PASTA/lotes/temas-*.md com os videos a classificar por tema (so leitura do banco). Uso: python3 preparar_temas.py --pasta PASTA"""
import argparse
import sqlite3
import sys
from pathlib import Path

from comum import banco, projeto
from preparar_lotes import cortar

TETO_LOTE = 50_000
AUTORIAS_COM_FICHA = ('terceiro', 'concorrente_da_categoria')


def universo(con):
    """{video_id: dados} dos videos a classificar: A (com ficha e no tema) e B (so vistos nas buscas)."""
    tabelas = {r[0] for r in con.execute("select name from sqlite_master where type='table'")}
    for tabela, script in (('class_videos', 'gravar.py'), ('oficiais', 'criar_views.py')):
        if tabela not in tabelas:
            raise projeto.ConfigInvalida(f'tabela {tabela} nao existe; rode {script} antes')
    canais_oficiais = {r[0] for r in con.execute('select canal_id from oficiais')}
    cursor = con.cursor()
    cursor.row_factory = sqlite3.Row
    return {**videos_com_ficha(cursor, canais_oficiais), **videos_das_buscas(cursor, canais_oficiais)}


def videos_com_ficha(cursor, canais_oficiais):
    linhas = cursor.execute("""
        select v.video_id, v.canal_id, v.canal, v.titulo, v.views, v.duracao, c.tipo, c.resumo, c.gancho, c.idioma_real
        from class_videos c join videos v using(video_id)
        where c.no_tema=1 and c.autoria in (?, ?) and v.canal_id is not null order by v.video_id""", AUTORIAS_COM_FICHA)
    return {r['video_id']: {**dict(r), 'origem': 'A', 'oficial': False,
                            'idioma': r['idioma_real'] if r['idioma_real'] in ('pt', 'en') else 'outro'}
            for r in linhas if r['canal_id'] not in canais_oficiais}


def videos_das_buscas(cursor, canais_oficiais):
    videos = {}
    for r in cursor.execute("""
            select r.*, b.idioma idioma_da_busca from resultados_busca r left join buscas b on b.id=r.busca_id
            where r.tipo='video' and length(r.video_id)=11 and r.video_id not in (select video_id from videos)
            order by r.video_id, r.busca_id, r.posicao"""):
        video = videos.setdefault(r['video_id'], {
            'video_id': r['video_id'], 'origem': 'B', 'oficial': False, 'canal': r['canal'], 'titulo': r['titulo'],
            'views': None, 'duracao': None, 'descricao': '', 'idiomas_das_buscas': set()})
        video['oficial'] = video['oficial'] or r['canal_id'] in canais_oficiais
        video['views'] = max(filter(None, (video['views'], r['views'])), default=None)
        video['duracao'] = video['duracao'] or r['duracao']
        video['descricao'] = video['descricao'] or r['descricao'] or ''
        video['idiomas_das_buscas'].add(r['idioma_da_busca'] or '?')
    return videos


def bloco(video):
    duracao = video['duracao']
    duracao = f'{duracao // 60}:{duracao % 60:02d}' if duracao is not None else '?'
    views = video['views'] if video['views'] is not None else '?'
    idioma = f"idioma: {video['idioma']}" if video['origem'] == 'A' else f"busca em: {', '.join(sorted(video['idiomas_das_buscas']))}"
    linhas = [f"### {video['video_id']} [{video['origem']}]{' OFICIAL' if video['oficial'] else ''}",
              f"titulo: {video['titulo']}",
              f"canal: {video['canal']} | views: {views} | duracao: {duracao} | {idioma}"]
    for campo, limite in (('tipo', 40), ('resumo', 240), ('gancho', 200), ('descricao', 160)):
        texto = ' '.join((video.get(campo) or '').split())
        if texto:
            linhas.append(f'{campo}: {cortar(texto, limite)}')
    return '\n'.join(linhas) + '\n\n'


def repartir(videos):
    """Na ordem A, depois B; cada lote cabe no teto e nenhum video se divide."""
    lotes, tamanho = [], 0
    for video in sorted(videos, key=lambda item: (item['origem'], item['video_id'])):
        texto = bloco(video)
        if not lotes or tamanho + len(texto) > TETO_LOTE:
            lotes.append([])
            tamanho = 0
        lotes[-1].append(texto)
        tamanho += len(texto)
    return lotes


def preparar(pasta):
    """Devolve (universo, arquivos gerados)."""
    con = sqlite3.connect(f'file:{banco(pasta.resolve())}?mode=ro', uri=True)
    try:
        videos = universo(con)
    finally:
        con.close()
    destino = pasta / 'lotes'
    destino.mkdir(parents=True, exist_ok=True)
    for velho in destino.glob('temas-*.md'):
        velho.unlink()
    arquivos = []
    for numero, blocos in enumerate(repartir(videos.values()), 1):
        arquivo = destino / f'temas-{numero:02d}.md'
        arquivo.write_text(f'# Lote {arquivo.stem}: videos a classificar por tema ({len(blocos)} itens)\n\n' + ''.join(blocos),
                           encoding='utf-8')
        arquivos.append(arquivo)
    return videos, arquivos


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument('--pasta', required=True)
    argumentos = parser.parse_args(argv)
    try:
        videos, arquivos = preparar(Path(argumentos.pasta))
    except (projeto.ConfigInvalida, OSError, sqlite3.Error) as erro:
        print(f'erro: {erro}')
        return 1
    com_ficha = sum(video['origem'] == 'A' for video in videos.values())
    oficiais = sum(video['oficial'] for video in videos.values())
    print(f'videos={len(videos)} A={com_ficha} B={len(videos) - com_ficha} oficiais={oficiais}')
    for arquivo in arquivos:
        texto = arquivo.read_text(encoding='utf-8')
        print(f"{arquivo.name}\t{len(texto)} chars\t{texto.count(chr(10) + '### ')} itens")
    return 0


if __name__ == '__main__':
    sys.exit(main())
