import { describe, expect, it } from 'vitest'
import { parseHotNews } from '@/pages/seo/utils/parse-hot-news'

const HEADER = '| data | título | fonte | link | resumo | por que importa | gancho | verificação |'
const SEPARATOR = '|---|---|---|---|---|---|---|---|'
const OLDEST_ROW =
  '| 2026-12-01 | IA ajuda atas | Portal A | https://a.com/ia | Resumo A | Importa A | Gancho A | verificada |'
const NEWEST_ROW =
  '| 2026-12-05 | Nova regra de reuniões | Portal B | https://b.com/regra | Resumo B | Importa B | Gancho B | não verificada |'
const MIDDLE_ROW =
  '| 2026-12-03 | Pesquisa sobre produtividade | Portal C | https://c.com/pesquisa | Resumo C | Importa C | Gancho C | verificada |'
const SECTIONS = ['## Descartadas', '- sensível: 2', '- fora da janela: 5', '', '## O que faltou', '- o público não estava gravado'].join('\n')

type BodyParts = {
  researchedLine?: string | null
  rows?: string[]
  header?: string | null
  sections?: string
}

function buildBody({ researchedLine = 'Pesquisado em: 2026-12-06', rows = [OLDEST_ROW, NEWEST_ROW, MIDDLE_ROW], header = HEADER, sections = SECTIONS }: BodyParts): string {
  const lines = [
    researchedLine,
    'Janela: 2026-11-29 a 2026-12-06',
    'Pesquisado por: Grok Bot',
    'Nicho usado: ferramentas de ata de reunião para times pequenos',
    '',
    header,
    header === null ? null : SEPARATOR,
    ...rows,
    '',
    sections,
  ]

  return lines.filter((line) => line !== null).join('\n')
}

describe('parseHotNews', () => {
  it('reads the research header and the news from the newest to the oldest', () => {
    const result = parseHotNews(buildBody({}))

    expect(result.kind).toBe('parsed')

    if (result.kind !== 'parsed') return

    expect(result.research).toMatchObject({
      researchedAt: '2026-12-06',
      windowStart: '2026-11-29',
      windowEnd: '2026-12-06',
      researchedBy: 'Grok Bot',
      niche: 'ferramentas de ata de reunião para times pequenos',
    })
    expect(result.research.items).toEqual([
      {
        publishedAt: '2026-12-05',
        title: 'Nova regra de reuniões',
        source: 'Portal B',
        url: 'https://b.com/regra',
        summary: 'Resumo B',
        whyItMatters: 'Importa B',
        hook: 'Gancho B',
        isVerified: false,
      },
      {
        publishedAt: '2026-12-03',
        title: 'Pesquisa sobre produtividade',
        source: 'Portal C',
        url: 'https://c.com/pesquisa',
        summary: 'Resumo C',
        whyItMatters: 'Importa C',
        hook: 'Gancho C',
        isVerified: true,
      },
      {
        publishedAt: '2026-12-01',
        title: 'IA ajuda atas',
        source: 'Portal A',
        url: 'https://a.com/ia',
        summary: 'Resumo A',
        whyItMatters: 'Importa A',
        hook: 'Gancho A',
        isVerified: true,
      },
    ])
  })

  it('keeps the order of the table for news of the same day', () => {
    const first = '| 2026-12-05 | Primeira | Portal A | https://a.com/1 | R | I | G | verificada |'
    const second = '| 2026-12-05 | Segunda | Portal B | https://b.com/2 | R | I | G | verificada |'
    const result = parseHotNews(buildBody({ rows: [first, second] }))

    expect(result.kind === 'parsed' && result.research.items.map((item) => item.title)).toEqual(['Primeira', 'Segunda'])
  })

  it('reads the discarded counts and what is missing', () => {
    const result = parseHotNews(buildBody({}))

    expect(result.kind === 'parsed' && result.research.discarded).toEqual([
      { reason: 'sensível', count: 2 },
      { reason: 'fora da janela', count: 5 },
    ])
    expect(result.kind === 'parsed' && result.research.missing).toEqual(['o público não estava gravado'])
  })

  it('reads nothing discarded and nothing missing from the sections with nada or absent', () => {
    const withNada = parseHotNews(buildBody({ sections: ['## Descartadas', '- nada', '', '## O que faltou', '- nada'].join('\n') }))
    const withoutSections = parseHotNews(buildBody({ sections: '' }))

    for (const result of [withNada, withoutSections]) {
      expect(result.kind === 'parsed' && result.research.discarded).toEqual([])
      expect(result.kind === 'parsed' && result.research.missing).toEqual([])
    }
  })

  it('reads a table with only the header as an empty list with the research date', () => {
    const result = parseHotNews(buildBody({ rows: [] }))

    expect(result.kind).toBe('parsed')
    expect(result.kind === 'parsed' && result.research.items).toEqual([])
    expect(result.kind === 'parsed' && result.research.researchedAt).toBe('2026-12-06')
  })

  it.each([
    ['without the research date', { researchedLine: null }],
    ['with the research date out of the format', { researchedLine: 'Pesquisado em: 06/12/2026' }],
    ['without the table', { header: null, rows: [] }],
    ['with a row of 7 cells', { rows: ['| 2026-12-05 | Título | Portal | https://a.com | R | I | G |'] }],
    ['with an unknown verification', { rows: [NEWEST_ROW.replace('não verificada', 'talvez')] }],
    ['with a news without link', { rows: [NEWEST_ROW.replace('https://b.com/regra', '')] }],
    ['with a discarded line without count', { sections: ['## Descartadas', '- sensível', '', '## O que faltou', '- nada'].join('\n') }],
  ])('returns the whole body as unformatted %s', (_name, parts: BodyParts) => {
    const body = buildBody(parts)

    expect(parseHotNews(body)).toEqual({ kind: 'unformatted', text: body })
  })

  it('returns unformatted without the window, the author or the niche', () => {
    const body = buildBody({}).replace('Pesquisado por: Grok Bot\n', '')

    expect(parseHotNews(body)).toEqual({ kind: 'unformatted', text: body })
  })

  it('reads only the items of the current body when a second research replaces the first', () => {
    const replaced = parseHotNews(buildBody({ rows: [MIDDLE_ROW] }))

    expect(replaced.kind === 'parsed' && replaced.research.items.map((item) => item.title)).toEqual(['Pesquisa sobre produtividade'])
  })
})
