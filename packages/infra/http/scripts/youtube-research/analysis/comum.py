"""Caminhos, normalizacao e padroes de texto. Marcas vem do pesquisa.json."""
import os
import sqlite3
import sys
import unicodedata

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'collector'))
import projeto  # noqa: E402

PRECO = (r"(?:r\$|us\$|\$|€|£)\s?\d|\b\d+\s?(?:€|dollars?|bucks|reais|euros?|d[oó]lares)(?!\w)|\bper (?:month|user|seat)\b|\ba month\b"
         r"|\bpor m[eê]s\b|\bfree (?:plan|version|tier)\b|\bpaid (?:plan|version)\b|\bpric(?:e|es|ing)\b|\bpre[cç]os?\b"
         r"|\bplano (?:gratuito|gr[aá]tis|pago)\b|\bvers[aã]o (?:gratuita|paga)\b|\bde gra[cç]a\b")


def banco(pasta):
    return os.path.join(pasta, projeto.BANCO)


def abrir(pasta, **opcoes):
    """Só abre banco que a coleta já criou."""
    if not os.path.isfile(banco(pasta)):
        raise projeto.ConfigInvalida(f'{banco(pasta)}: nao existe; rode a coleta antes')
    return sqlite3.connect(banco(pasta), timeout=60, **opcoes)


def normalizar(texto):
    """Caixa, acento e espaco normalizados."""
    t = unicodedata.normalize('NFKD', texto or '')
    t = ''.join(c for c in t if not unicodedata.combining(c))
    return ' '.join(t.casefold().split())


def url_video(video_id):
    return f'https://www.youtube.com/watch?v={video_id}'
