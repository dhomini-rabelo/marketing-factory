import { describe, expect, it } from 'vitest'
import { parsePostCalendar } from '@/pages/seo/utils/parse-post-calendar'

const HEADER = '| data | título | consulta principal | intenção | tipo | motivo | notícia | status |'
const SEPARATOR = '|---|---|---|---|---|---|---|---|'
const BLOG_ROW =
  '| 2026-12-10 | Como fazer ata de reunião | ata de reunião | aprender | conteúdo novo | Concorrentes cobrem o tema | https://exemplo.com/noticia | gerado |'
const SECOND_ROW =
  '| 2026-12-15 | Modelo de pauta | pauta de reunião | decidir | atualização | Pauta mudou | — | não gerado |'
const LEGACY_HEADER = '| data | canal | título | consulta principal | intenção | tipo | motivo | notícia |'
const LEGACY_BLOG_ROW =
  '| 2026-12-10 | blog | Como fazer ata de reunião | ata de reunião | aprender | conteúdo novo | Concorrentes cobrem o tema | — |'
const LEGACY_SITE_ROW =
  '| 2026-12-15 | site | Página de preços | preço ferramenta | decidir | atualização | Preço mudou | — |'
const SECTIONS = ['## Fontes', '- Documento de público-alvo', '- Rodada de SEO de 2026-12-01', '', '## O que faltou', '- nada'].join('\n')

function buildBody(parts: { generatedLine?: string; rows?: string[]; header?: string; sections?: string }): string {
  const { generatedLine = 'Gerado em: 2026-12-06', rows = [BLOG_ROW, SECOND_ROW], header = HEADER, sections = SECTIONS } = parts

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
        title: 'Como fazer ata de reunião',
        mainQuery: 'ata de reunião',
        intent: 'aprender',
        type: 'conteúdo novo',
        reason: 'Concorrentes cobrem o tema',
        newsUrl: 'https://exemplo.com/noticia',
        isGenerated: true,
      },
      {
        date: '2026-12-15',
        title: 'Modelo de pauta',
        mainQuery: 'pauta de reunião',
        intent: 'decidir',
        type: 'atualização',
        reason: 'Pauta mudou',
        newsUrl: null,
        isGenerated: false,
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
    const dashRow = SECOND_ROW.replace('—', '-')
    const emptyRow = SECOND_ROW.replace('| — |', '|  |')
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

  it('reads an old calendar without the status column as all not generated', () => {
    const noStatus = parsePostCalendar(
      buildBody({
        header: HEADER.replace(' | status', ''),
        rows: [BLOG_ROW.replace(' | gerado', ''), SECOND_ROW.replace(' | não gerado', '')],
      }),
    )

    expect(noStatus.kind === 'parsed' && noStatus.calendar.posts.map((post) => post.isGenerated)).toEqual([false, false])
  })

  it('reads an old calendar with the channel column, ignoring the site rows and keeping the blog ones', () => {
    const result = parsePostCalendar(buildBody({ header: LEGACY_HEADER, rows: [LEGACY_BLOG_ROW, LEGACY_SITE_ROW] }))

    expect(result.kind).toBe('parsed')
    expect(result.kind === 'parsed' && result.calendar.posts.map((post) => post.title)).toEqual([
      'Como fazer ata de reunião',
    ])
    expect(result.kind === 'parsed' && result.calendar.posts[0].isGenerated).toBe(false)
  })

  it('treats any status other than "gerado" as not generated, ignoring case', () => {
    const result = parsePostCalendar(
      buildBody({ rows: [BLOG_ROW.replace('| gerado |', '| Gerado |'), SECOND_ROW.replace('| não gerado |', '| talvez |')] }),
    )

    expect(result.kind === 'parsed' && result.calendar.posts.map((post) => post.isGenerated)).toEqual([true, false])
  })

  it('returns the whole body as unformatted when an old calendar post has an unknown channel', () => {
    const body = buildBody({ header: LEGACY_HEADER, rows: [LEGACY_BLOG_ROW.replace('| blog |', '| tiktok |')] })

    expect(parsePostCalendar(body)).toEqual({ kind: 'unformatted', text: body })
  })

  it('returns the whole body as unformatted when a row has 7 cells', () => {
    const body = buildBody({ rows: [BLOG_ROW, '| 2026-12-15 | Modelo de pauta | pauta | decidir | atualização | Pauta mudou | — |'] })

    expect(parsePostCalendar(body)).toEqual({ kind: 'unformatted', text: body })
  })
})
