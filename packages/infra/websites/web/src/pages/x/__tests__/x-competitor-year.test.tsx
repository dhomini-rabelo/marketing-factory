import { within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XTool } from '@/api/models/x'
import { XCoverageStatus, XOpening, XPostSource } from '@/api/models/x-competitor'
import {
  buildCoverage,
  buildFoundCompetitor,
  buildPost,
  buildPostIndicator,
  NAME,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { buildIndicator } from '@/pages/x/__tests__/x-util-fixtures'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const SECTION = 'O que rende e o que não rende'
const RANGES = [
  '02/12/2025 a 01/03/2026',
  '02/03/2026 a 01/06/2026',
  '02/06/2026 a 01/09/2026',
  '02/09/2026 a 01/12/2026',
]

describe('aba do concorrente: o ano em quatro partes', () => {
  it('mostra os trimestres do mais antigo ao mais novo, com o melhor post de cada um', async () => {
    const competitor = buildFoundCompetitor({
      coverage: [buildCoverage(4), buildCoverage(2), buildCoverage(1), buildCoverage(3)],
      posts: [
        buildPost(1, { text: 'O melhor do começo', theme: 'Resumos', source: XPostSource.SEARCH }),
        buildPost(2, { text: 'Segundo do começo' }),
        buildPost(3, { text: 'Terceiro do começo' }),
        buildPost(4, { text: 'Quarto do começo' }),
        buildPost(5, { text: 'O melhor do fim', opening: XOpening.NUMBER }),
      ],
    })
    const { section, user } = await openXCompetitor(competitor, {
      posts: [
        buildPostIndicator(2, { quarter: 1, quarterRank: 2, interactions: 80 }),
        buildPostIndicator(1, { quarter: 1, quarterRank: 1, interactions: 90 }),
        buildPostIndicator(3, { quarter: 1, quarterRank: 3, interactions: 70 }),
        buildPostIndicator(4, { quarter: 1, quarterRank: 4, interactions: 60 }),
        buildPostIndicator(5, { quarter: 4, quarterRank: 1, interactions: 500 }),
      ],
    })
    const performance = section(SECTION)
    const list = performance.getByRole('list', { name: 'Trimestres' })

    expect([...list.children].map((card) => card.getAttribute('aria-label'))).toEqual(RANGES)

    const oldest = within(performance.getByRole('listitem', { name: RANGES[0] }))
    const newest = within(performance.getByRole('listitem', { name: RANGES[3] }))

    expect(oldest.getByText(/Melhor post/)).toHaveTextContent('Interações: 90')
    expect(oldest.getByText('Abertura: Demonstração · Tema: Resumos')).toBeInTheDocument()
    expect(newest.getByText(/Melhor post/)).toHaveTextContent('Interações: 500')
    expect(newest.getByText('Abertura: Número · Tema: não registrado')).toBeInTheDocument()
    expect(oldest.getByText('Terceiro do começo')).not.toBeVisible()

    await user.click(oldest.getByText('Ver os mais fortes do trimestre'))

    expect(oldest.getByText('Terceiro do começo')).toBeVisible()
    expect(oldest.queryByText('Quarto do começo')).not.toBeInTheDocument()
  })

  it('trimestre sem post diz a situação da busca e o motivo', async () => {
    const competitor = buildFoundCompetitor({
      coverage: [
        buildCoverage(1, XCoverageStatus.CONFIRMED_EMPTY),
        buildCoverage(2, XCoverageStatus.UNAVAILABLE),
        buildCoverage(3, XCoverageStatus.INTERRUPTED),
        buildCoverage(4, XCoverageStatus.NOT_STARTED),
      ],
      limits: {
        postsSeen: 0,
        notes: null,
        missing: [{ field: 'coverage', reason: 'A busca do X devolveu erro' }],
      },
    })
    const { section } = await openXCompetitor(competitor)
    const card = (range: string) =>
      within(section(SECTION).getByRole('listitem', { name: range }))

    expect(card(RANGES[0]).getByText('Procurado nas duas abas: nenhum post')).toBeInTheDocument()
    expect(card(RANGES[1]).getByText('Não deu para procurar')).toBeInTheDocument()
    expect(card(RANGES[1]).getByText('A busca do X devolveu erro')).toBeInTheDocument()
    expect(card(RANGES[2]).getByText('A busca parou antes do fim')).toBeInTheDocument()
    expect(card(RANGES[3]).getByText('Ainda não procurado')).toBeInTheDocument()
  })

  it('na amostra antiga sem post nos trimestres diz uma vez que não fazia parte', async () => {
    const competitor = buildFoundCompetitor({
      coverage: ([1, 2, 3, 4] as const).map((quarter) =>
        buildCoverage(quarter, XCoverageStatus.NOT_STARTED),
      ),
    })
    const { section } = await openXCompetitor(competitor, {}, { tool: XTool.CLAUDE_CODE })
    const performance = section(SECTION)

    const heading = await performance.findByRole('heading', { name: 'O ano em quatro partes' })
    const year = within(heading.parentElement as HTMLElement)

    expect(year.getByText('não fazia parte desta leitura')).toBeInTheDocument()
    expect(performance.queryByRole('list', { name: 'Trimestres' })).not.toBeInTheDocument()
    expect(performance.queryByText('Ainda não procurado')).not.toBeInTheDocument()
    expect(performance.queryByText(/Nada se repete/)).not.toBeInTheDocument()
  })

  it('na amostra antiga com post num trimestre, os outros dizem que não fazia parte', async () => {
    const competitor = buildFoundCompetitor({
      coverage: [
        buildCoverage(1, XCoverageStatus.NOT_STARTED),
        buildCoverage(2, XCoverageStatus.NOT_STARTED),
      ],
      posts: [buildPost(1, { text: 'Post antigo' })],
    })
    const { section } = await openXCompetitor(
      competitor,
      { posts: [buildPostIndicator(1, { quarter: 1, quarterRank: 1, interactions: 9 })] },
      { tool: XTool.CLAUDE_CODE },
    )
    const card = (range: string) =>
      within(section(SECTION).getByRole('listitem', { name: range }))

    expect(card(RANGES[0]).getByText(/Melhor post/)).toHaveTextContent('Interações: 9')
    expect(card(RANGES[0]).queryByText('não fazia parte desta leitura')).not.toBeInTheDocument()
    expect(card(RANGES[1]).getByText('não fazia parte desta leitura')).toBeInTheDocument()
    expect(section(SECTION).queryByText('Ainda não procurado')).not.toBeInTheDocument()
  })

  it('mostra o que se repete em dois trimestres ou mais', async () => {
    const key = (path: string) => buildXCompetitorKey(NAME, `year/${path}/quarters`)
    const { section } = await openXCompetitor(buildFoundCompetitor(), {
      indicators: [
        buildIndicator({ key: key('opening/demo'), value: 3, sample: 4 }),
        buildIndicator({ key: key('opening/number'), value: 1, sample: 4 }),
        buildIndicator({ key: key('theme/Resumos%20de%20IA'), value: 2, sample: 4 }),
      ],
    })
    const repeats = within(section(SECTION).getByRole('list', { name: 'O que se repete' }))
    const [first, second, third] = repeats.getAllByRole('listitem')

    expect(first).toHaveTextContent('Demonstração aparece entre os 3 mais fortes em 3 de 4')
    expect(second).toHaveTextContent('Resumos de IA aparece entre os 3 mais fortes em 2 de 4')
    expect(third).toBeUndefined()
  })
})
