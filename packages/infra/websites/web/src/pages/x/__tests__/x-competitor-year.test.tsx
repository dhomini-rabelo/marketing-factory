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

const YEAR = 'Ritmo no ano'
function rowOf(section: ReturnType<typeof within>, range: string) {
  return section.getByRole('row', { name: new RegExp(range) })
}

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
    const performance = section(YEAR)
    const table = within(performance.getByRole('region', { name: 'Trimestres' }))
    const [, ...rows] = table.getAllByRole('row')

    expect(rows.map((row) => row.querySelector('td')?.textContent)).toEqual(RANGES)

    const oldest = rowOf(performance, RANGES[0])
    const newest = rowOf(performance, RANGES[3])

    expect(performance.queryByText('Terceiro do começo')).not.toBeInTheDocument()

    await user.click(within(oldest).getByRole('button', { name: 'melhores' }))
    await user.click(within(newest).getByRole('button', { name: 'melhores' }))

    const oldestBest = within(oldest.nextElementSibling as HTMLElement)
    const newestBest = within(newest.nextElementSibling as HTMLElement)

    expect(oldestBest.getByText(/Melhor post/)).toHaveTextContent('Interações: 90')
    expect(oldestBest.getByText('Abertura: Demonstração · Tema: Resumos')).toBeVisible()
    expect(newestBest.getByText(/Melhor post/)).toHaveTextContent('Interações: 500')
    expect(newestBest.getByText('Abertura: Número · Tema: não registrado')).toBeVisible()
    expect(oldestBest.getByText('Terceiro do começo')).toBeVisible()
    expect(oldestBest.queryByText('Quarto do começo')).not.toBeInTheDocument()
    expect(oldestBest.getByText(/resultados lidos: 10/)).toHaveTextContent('válidos: 3')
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
    const card = (range: string) => within(rowOf(section(YEAR), range))

    expect(card(RANGES[0]).getByText('Procurado nas duas abas: nenhum post')).toBeInTheDocument()
    expect(card(RANGES[1]).getByText('Não deu para procurar')).toBeInTheDocument()
    expect(card(RANGES[1]).getByText('A busca do X devolveu erro')).toBeInTheDocument()
    expect(card(RANGES[2]).getByText('A busca parou antes do fim')).toBeInTheDocument()
    expect(card(RANGES[3]).getByText('Ainda não procurado')).toBeInTheDocument()
  })

  it('trimestre com post também diz a situação da busca', async () => {
    const competitor = buildFoundCompetitor({
      coverage: [buildCoverage(1), buildCoverage(2, XCoverageStatus.CONFIRMED_EMPTY)],
      posts: [buildPost(1), buildPost(2)],
    })
    const { section } = await openXCompetitor(competitor, {
      posts: [
        buildPostIndicator(1, { quarter: 1, quarterRank: 1, interactions: 9 }),
        buildPostIndicator(2, { quarter: 2, quarterRank: 1, interactions: 8 }),
      ],
    })
    const card = (range: string) => within(rowOf(section(YEAR), range))

    expect(card(RANGES[0]).getByText('Busca concluída')).toBeInTheDocument()
    expect(card(RANGES[1]).getByText('Há post neste trimestre')).toBeInTheDocument()
    expect(
      card(RANGES[1]).queryByText('Procurado nas duas abas: nenhum post'),
    ).not.toBeInTheDocument()
  })

  it('na amostra antiga sem post nos trimestres diz uma vez que não fazia parte', async () => {
    const competitor = buildFoundCompetitor({
      coverage: ([1, 2, 3, 4] as const).map((quarter) =>
        buildCoverage(quarter, XCoverageStatus.NOT_STARTED),
      ),
    })
    const { section } = await openXCompetitor(competitor, {}, { tool: XTool.CLAUDE_CODE })
    const performance = section(YEAR)

    const heading = await performance.findByRole('heading', { name: 'O ano em quatro partes' })
    const year = within(heading.parentElement as HTMLElement)

    expect(year.getByText('não fazia parte desta leitura')).toBeInTheDocument()
    expect(performance.queryByRole('region', { name: 'Trimestres' })).not.toBeInTheDocument()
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
    const card = (range: string) => within(rowOf(section(YEAR), range))

    expect(rowOf(section(YEAR), RANGES[0])).toHaveTextContent('Interações: 9')
    expect(card(RANGES[0]).queryByText('não fazia parte desta leitura')).not.toBeInTheDocument()
    expect(card(RANGES[1]).getByText('não fazia parte desta leitura')).toBeInTheDocument()
    expect(section(YEAR).queryByText('Ainda não procurado')).not.toBeInTheDocument()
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
    const repeats = within(section(YEAR).getByRole('list', { name: 'O que se repete' }))
    const [first, second, third] = repeats.getAllByRole('listitem')

    expect(first).toHaveTextContent('Demonstração: 3 de 4 trimestres')
    expect(second).toHaveTextContent('Resumos de IA: 2 de 4 trimestres')
    expect(third).toBeUndefined()
    expect(
      section(YEAR).getByText('Repetido entre os 3 posts com mais interação de cada trimestre'),
    ).toBeVisible()
  })
})
