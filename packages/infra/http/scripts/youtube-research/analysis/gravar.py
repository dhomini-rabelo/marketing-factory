"""Valida e grava uma classificacao. Uso: python3 gravar.py --pasta PASTA arquivo.json [--so-validar]  (formato em codigo.md)"""
import json
import re
import sqlite3
import sys

from comum import abrir, normalizar, projeto

BASE = ('transcricao', 'metadados')
AUTORIA = ('oficial', 'concorrente_da_categoria', 'terceiro')
TIPO = ('resenha', 'tutorial', 'comparacao', 'lista', 'demonstracao', 'caso_de_uso', 'noticia', 'depoimento', 'institucional', 'outro')
SINAL = ('declarado', 'afiliado_ou_cupom', 'nenhum_sinal', 'proprio_produto')
TOM = ('positivo', 'negativo', 'misto', 'neutro')
NAT_AFIRMACAO = ('elogio', 'critica', 'dor', 'recurso_pedido', 'preco', 'privacidade')
NAT_COMENTARIO = ('pergunta', 'objecao', 'elogio', 'critica', 'pedido', 'relato_de_uso')
TIPO_CRIADOR = ('resenhista_de_software', 'tutorial_geral', 'produtividade', 'ia_e_automacao', 'negocios_e_vendas',
                'gestao_de_projetos', 'educacao', 'tecnologia_geral', 'empresa_da_categoria', 'profissional_de_nicho', 'outro')
MIN_TRECHO = 8

# secao -> (tabela, colunas, chave unica ou None)
SECOES = {
    'videos': ('class_videos', ('video_id', 'base', 'no_tema', 'motivo_tema', 'autoria', 'tipo', 'marca_principal', 'idioma_real',
                                'publico', 'gancho', 'sinal_comercial', 'sinal_trecho', 'resumo'), ('video_id',)),
    'mencoes': ('class_mencoes', ('video_id', 'marca', 'tom', 'veredito'), ('video_id', 'marca')),
    'afirmacoes': ('class_afirmacoes', ('video_id', 'marca', 'natureza', 'tema', 'afirmacao', 'trecho'), None),
    'comentarios': ('class_comentarios', ('video_id', 'n', 'natureza', 'tema', 'marca', 'resumo'), ('video_id', 'n')),
    'canais': ('class_canais', ('canal_id', 'tipo_criador', 'nicho', 'mostra_o_rosto_ou_voz', 'sinais_comerciais',
                                'adequacao_projeto', 'motivo', 'evidencia_url'), ('canal_id',)),
}
INTEIRAS = {'no_tema', 'n', 'mostra_o_rosto_ou_voz', 'adequacao_projeto'}


class ErroValidacao(Exception):
    def __init__(self, erros):
        super().__init__('\n'.join(erros))
        self.erros = erros


def criar_tabelas(con):
    for tabela, colunas, chave in SECOES.values():
        defs = [f"{c} {'INTEGER' if c in INTEIRAS else 'TEXT'}" for c in colunas] + ['lote TEXT NOT NULL', "gravado_em TEXT DEFAULT (datetime('now'))"]
        if chave:
            defs.append(f"PRIMARY KEY({', '.join(chave)})")
        con.execute(f"create table if not exists {tabela}({', '.join(defs)})")
    # banco classificado antes de a coluna ganhar nome neutro
    antigas = [c[1] for c in con.execute('pragma table_info(class_canais)') if c[1].startswith('adequacao_')]
    if antigas and 'adequacao_projeto' not in antigas:
        con.execute(f'alter table class_canais rename column {antigas[0]} to adequacao_projeto')


class Validador:
    def __init__(self, con, marcas):
        self.con = con
        self.marcas = marcas
        self.erros = []
        self.onde = ''
        self._fontes = {}

    def erro(self, msg):
        self.erros.append(f'{self.onde}: {msg}')

    def um(self, sql, *args):
        return self.con.execute(sql, args).fetchone()

    def lista(self, item, campo, valores):
        if item.get(campo) not in valores:
            self.erro(f'{campo}={item.get(campo)!r} fora da lista {"|".join(map(str, valores))}')

    def texto(self, item, campo, maximo, opcional=False):
        v = item.get(campo)
        if v is None and opcional:
            return
        if not isinstance(v, str) or not v.strip():
            self.erro(f'{campo} precisa ser texto nao vazio{" ou null" if opcional else ""}')
        elif len(v) > maximo:
            self.erro(f'{campo} tem {len(v)} caracteres, maximo {maximo}')

    def marca(self, item, campo, opcional=False):
        v = item.get(campo)
        if v is None and opcional:
            return
        if not (v in self.marcas or (isinstance(v, str) and re.fullmatch(r'outra:\S.*', v))):
            self.erro(f'{campo}={v!r}: use {"|".join(self.marcas)}|outra:{{nome}}{" ou null" if opcional else ""}')

    def video(self, item):
        v = item.get('video_id')
        if not isinstance(v, str) or not self.um('select 1 from videos where video_id=? and length(video_id)=11', v):
            self.erro(f'video_id={v!r} nao existe no banco')
            return None
        return v

    def fontes(self, video_id):
        """Cada campo coletado em separado: um trecho nao pode juntar dois campos."""
        if video_id not in self._fontes:
            titulo, desc, tags = self.um('select titulo, descricao, tags from videos where video_id=?', video_id)
            textos = [titulo, desc, *json.loads(tags or '[]')]
            textos += [r[0] for r in self.con.execute('select texto from transcricoes where video_id=?', (video_id,))]
            textos += [r[0] for r in self.con.execute('select texto from comentarios where video_id=?', (video_id,))]
            self._fontes[video_id] = [normalizar(t) for t in textos if t]
        return self._fontes[video_id]

    def trecho(self, video_id, item, campo):
        t = item.get(campo)
        if not isinstance(t, str) or len(normalizar(t)) < MIN_TRECHO:
            self.erro(f'{campo} precisa de um trecho literal com pelo menos {MIN_TRECHO} caracteres')
        elif video_id and not any(normalizar(t) in f for f in self.fontes(video_id)):
            dica = ' (tem [...]: o trecho nao pode atravessar um corte)' if '[...]' in t else ''
            self.erro(f'{campo} nao existe no texto coletado de {video_id}: {t[:80]!r}{dica}')

    def videos(self, i):
        v = self.video(i)
        self.lista(i, 'base', BASE)
        if v and i.get('base') == 'transcricao' and not self.um("select 1 from transcricoes where video_id=? and status='ok' and trim(texto)<>''", v):
            self.erro(f'base=transcricao, mas {v} nao tem transcricao')
        self.lista(i, 'no_tema', (0, 1))
        self.texto(i, 'motivo_tema', 200)
        self.lista(i, 'autoria', AUTORIA)
        self.lista(i, 'tipo', TIPO)
        self.marca(i, 'marca_principal', opcional=True)
        if not re.fullmatch(r'[a-z]{2}', str(i.get('idioma_real'))):
            self.erro(f'idioma_real={i.get("idioma_real")!r}: use o codigo de 2 letras (pt, en, es...)')
        self.texto(i, 'publico', 120)
        self.texto(i, 'gancho', 200, opcional=i.get('base') == 'metadados')
        self.lista(i, 'sinal_comercial', SINAL)
        if i.get('sinal_comercial') in ('declarado', 'afiliado_ou_cupom') or i.get('sinal_trecho') is not None:
            self.trecho(v, i, 'sinal_trecho')
        self.texto(i, 'resumo', 240)

    def mencoes(self, i):
        self.video(i)
        self.marca(i, 'marca')
        self.lista(i, 'tom', TOM)
        self.texto(i, 'veredito', 240)

    def afirmacoes(self, i):
        v = self.video(i)
        self.marca(i, 'marca', opcional=True)
        self.lista(i, 'natureza', NAT_AFIRMACAO)
        self.texto(i, 'tema', 60)
        self.texto(i, 'afirmacao', 240)
        self.trecho(v, i, 'trecho')

    def comentarios(self, i):
        v = self.video(i)
        if v and not self.um('select 1 from comentarios where video_id=? and n=?', v, i.get('n')):
            self.erro(f'comentario n={i.get("n")!r} nao existe no video {v}')
        self.lista(i, 'natureza', NAT_COMENTARIO)
        self.texto(i, 'tema', 60)
        self.marca(i, 'marca', opcional=True)
        self.texto(i, 'resumo', 240)

    def canais(self, i):
        c = i.get('canal_id')
        canal = self.um('select handle from canais where canal_id=?', c)
        if not canal and not self.um('select 1 from videos where canal_id=?', c):
            self.erro(f'canal_id={c!r} nao existe no banco')
            c = None
        self.lista(i, 'tipo_criador', TIPO_CRIADOR)
        self.texto(i, 'nicho', 120)
        self.lista(i, 'mostra_o_rosto_ou_voz', (0, 1, None))
        self.texto(i, 'sinais_comerciais', 240, opcional=True)
        self.lista(i, 'adequacao_projeto', (0, 1, 2, 3))
        self.texto(i, 'motivo', 240)
        url = str(i.get('evidencia_url') or '')
        video = re.fullmatch(r'https://(?:www\.youtube\.com/(?:watch\?v=|shorts/)|youtu\.be/)([\w\-]{11})', url)
        if video:
            vid = video.group(1)
            ok = self.um('select 1 from videos where video_id=? and canal_id=? union select 1 from videos_do_canal where video_id=? and canal_id=?', vid, c, vid, c)
        else:
            validas = [f'https://www.youtube.com/channel/{c}']
            if canal and canal[0]:
                validas.append(f'https://www.youtube.com/{canal[0]}')
            ok = url.rstrip('/') in validas
        if c and not ok:
            self.erro(f'evidencia_url={url!r} nao e um video coletado desse canal nem a pagina do canal')


def gravar(dados, pasta, so_validar=False):
    """Tudo ou nada. Regravar um lote apaga o que ele tinha e grava o arquivo novo. Devolve {secao: quantidade}."""
    if not isinstance(dados, dict) or not isinstance(dados.get('lote'), str) or not dados['lote'].strip():
        raise ErroValidacao(['arquivo: precisa ser um objeto com "lote" (texto)'])
    sobras = set(dados) - set(SECOES) - {'lote'}
    if sobras or not set(dados) & set(SECOES):
        raise ErroValidacao([f'arquivo: chaves desconhecidas {sorted(sobras)}; use lote e {", ".join(SECOES)}'])
    lote = dados['lote']
    marcas = [item['key'] for item in projeto.da_pasta(pasta)['competitors']]
    con = abrir(pasta, isolation_level=None)
    try:
        criar_tabelas(con)
        con.execute('begin immediate')
        for tabela, _, _ in SECOES.values():
            con.execute(f'delete from {tabela} where lote=?', (lote,))
        val = Validador(con, marcas)
        for secao, (tabela, colunas, chave) in SECOES.items():
            itens = dados.get(secao, [])
            if not isinstance(itens, list):
                val.erros.append(f'{secao}: precisa ser uma lista')
                continue
            for pos, item in enumerate(itens):
                val.onde = f'{secao}[{pos}]'
                if not isinstance(item, dict):
                    val.erro('precisa ser um objeto')
                    continue
                val.onde += f' {item.get("video_id") or item.get("canal_id") or ""}'
                antes = len(val.erros)
                if set(item) - set(colunas):
                    val.erro(f'campos desconhecidos {sorted(set(item) - set(colunas))}')
                if any(isinstance(x, (list, dict, bool)) for x in item.values()):
                    val.erro('valores precisam ser texto, numero ou null (sem lista, objeto ou true/false)')
                    continue
                getattr(val, secao)(item)
                if len(val.erros) > antes:
                    continue
                try:
                    con.execute(f"insert into {tabela}({', '.join(colunas)}, lote) values({', '.join('?' * (len(colunas) + 1))})",
                                [item.get(c) for c in colunas] + [lote])
                except sqlite3.IntegrityError:
                    onde = ' and '.join(f'{c}=?' for c in chave)
                    outro = con.execute(f'select lote from {tabela} where {onde}', [item.get(c) for c in chave]).fetchone()
                    val.erro(f'repetido ({", ".join(chave)}): ja esta no lote {outro[0] if outro else "?"}')
        if val.erros:
            con.execute('rollback')
            raise ErroValidacao(val.erros)
        con.execute('rollback' if so_validar else 'commit')
        return {s: len(dados.get(s, [])) for s in SECOES if dados.get(s)}
    finally:
        con.close()


def main(args):
    if len(args) < 3 or args[0] != '--pasta':
        print(__doc__)
        return 1
    pasta, args = args[1], args[2:]
    try:
        with open(args[0], encoding='utf-8') as f:
            dados = json.load(f)
        so_validar = '--so-validar' in args
        feito = gravar(dados, pasta, so_validar=so_validar)
    except (OSError, json.JSONDecodeError, projeto.ConfigInvalida) as e:
        print(f'erro no arquivo: {e}')
        return 1
    except ErroValidacao as e:
        print(f'RECUSADO, nada gravado ({len(e.erros)} erros):')
        print('\n'.join(e.erros))
        return 1
    print(('valido (nao gravado): ' if so_validar else 'gravado: ') + json.dumps(feito))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
