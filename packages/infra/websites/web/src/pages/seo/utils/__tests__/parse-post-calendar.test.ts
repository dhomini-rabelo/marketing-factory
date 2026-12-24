import { describe, expect, it } from 'vitest'
import { parsePostCalendar } from '@/pages/seo/utils/parse-post-calendar'

const HEADER = '| data | canal | título | consulta principal | intenção | tipo | motivo | notícia |'
const SEPARATOR = '|---|---|---|---|---|---|---|---|'
const BLOG_ROW =
  '| 2026-12-10 | blog | Como fazer ata de reunião | ata de reunião | aprender | conteúdo novo | Concorrentes cobrem o tema | https://exemplo.com/noticia |'
const SITE_ROW =
  '| 2026-12-15 | site | Página de preços | preço ferramenta | decidir | atualização | Preço mudou | — |'
const SECTIONS = ['## Fontes', '- Documento de público-alvo', '- Rodada de SEO de 2026-12-01', '', '## O que faltou', '- nada'].join('\n')

function buildBody(parts: { generatedLine?: string; rows?: string[]; header?: string; sections?: string }): string {
  const { generatedLine = 'Gerado em: 2026-12-06', rows = [BLOG_ROW, SITE_ROW], header = HEADER, sections = SECTIONS } = parts

  return [generatedLine, '', header, SEPARATOR, ...rows, '', sections].filter((line) => line !== undefined).join('\n')
}

describe('parsePostCalendar', () => {
  it('reads the generation date and every post of the table', () => {
    const result = parsePostCalendar(buildBody({}))

    expect(result.kind).toBe('parsed')

    if (result.kind !== 'parsed') return

    expect(result.calendar.generatedAt).toBe('2026-12-06')
    expect(result.calendar.posts).toEqual([
      {
        date: '2026-12-10',
        channel: 'blog',
        title: 'Como fazer ata de reunião',
        mainQuery: 'ata de reunião',
        intent: 'aprender',
        type: 'conteúdo novo',
        reason: 'Concorrentes cobrem o tema',
        newsUrl: 'https://exemplo.com/noticia',
      },
      {
        date: '2026-12-15',
        channel: 'site',
        title: 'Página de preços',
        mainQuery: 'preço ferramenta',
        intent: 'decidir',
        type: 'atualização',
        reason: 'Preço mudou',
        newsUrl: null,
      },
    ])
  })

  it('reads the sources and the missing items from the two sections', () => {
    const result = parsePostCalendar(buildBody({}))

    expect(result.kind).toBe('parsed')

    if (result.kind !== 'parsed') return

    expect(result.calendar.sources).toEqual(['Documento de público-alvo', 'Rodada de SEO de 2026-12-01'])
    expect(result.calendar.missing).toEqual([])
  })

  it('keeps the real missing items and drops only the "nada" line', () => {
    const result = parsePostCalendar(buildBody({ sections: '## O que faltou\n- falta pesquisa\n- Nada' }))

    expect(result.kind === 'parsed' && result.calendar.missing).toEqual(['falta pesquisa'])
  })

  it('does not depend on the order of the sections and returns empty lists for absent ones', () => {
    const reversed = parsePostCalendar(buildBody({ sections: '## O que faltou\n- falta pesquisa\n\n## Fontes\n- Projeto' }))
    const absent = parsePostCalendar(buildBody({ sections: '' }))

    expect(reversed.kind === 'parsed' && reversed.calendar.missing).toEqual(['falta pesquisa'])
    expect(reversed.kind === 'parsed' && reversed.calendar.sources).toEqual(['Projeto'])
    expect(absent.kind === 'parsed' && absent.calendar.sources).toEqual([])
    expect(absent.kind === 'parsed' && absent.calendar.missing).toEqual([])
  })

  it('treats a dash or an empty news cell as no news link', () => {
    const dashRow = SITE_ROW.replace('—', '-')
    const emptyRow = SITE_ROW.replace('| — |', '|  |')
    const result = parsePostCalendar(buildBody({ rows: [dashRow, emptyRow] }))

    expect(result.kind === 'parsed' && result.calendar.posts.map((post) => post.newsUrl)).toEqual([null, null])
  })

  it('returns the whole body as unformatted without the generation line', () => {
    const body = buildBody({ generatedLine: 'Calendário do mês' })

    expect(parsePostCalendar(body)).toEqual({ kind: 'unformatted', text: body })
  })

  it('returns the whole body as unformatted without the table', () => {
    const body = ['Gerado em: 2026-12-06', '', '## Fontes', '- Projeto'].join('\n')

    expect(parsePostCalendar(body)).toEqual({ kind: 'unformatted', text: body })
  })

  it('returns the whole body as unformatted when a post has an unknown channel', () => {
    const body = buildBody({ rows: [BLOG_ROW.replace('| blog |', '| tiktok |')] })

    expect(parsePostCalendar(body)).toEqual({ kind: 'unformatted', text: body })
  })

  it('returns the whole body as unformatted when a row has 7 cells', () => {
    const body = buildBody({ rows: [BLOG_ROW, '| 2026-12-15 | site | Página de preços | preço ferramenta | decidir | atualização | Preço mudou |'] })

    expect(parsePostCalendar(body)).toEqual({ kind: 'unformatted', text: body })
  })
})
