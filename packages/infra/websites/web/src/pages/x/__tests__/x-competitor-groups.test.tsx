import { within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  XLinkDestination,
  XLinkPlacement,
  XOpening,
  XPostSource,
} from '@/api/models/x-competitor'
import { XIndicatorNote } from '@/api/models/x-indicators'
import {
  buildFoundCompetitor,
  buildPost,
  buildPostIndicator,
  NAME,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { buildIndicator } from '@/pages/x/__tests__/x-util-fixtures'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { listXOffers } from '@/pages/x/utils/x-groups'

const SECTION = 'O que rende e o que não rende'

function buildGroup(path: string, share: number, yielded: number) {
  const key = (measure: string) => buildXCompetitorKey(NAME, `group/${path}/${measure}`)

  return [
    buildIndicator({ key: key('posts'), value: 3 }),
    buildIndicator({ key: key('share'), value: share }),
    buildIndicator({ key: key('yield'), value: yielded }),
  ]
}

describe('aba do concorrente: o que rende por grupo', () => {
  it('mostra os grupos, marca o que publica muito e rende pouco e abre os posts', async () => {
    const competitor = buildFoundCompetitor({
      posts: [
        buildPost(1, { text: 'Achado na busca', source: XPostSource.SEARCH }),
        buildPost(2, { text: 'Lido nos recentes' }),
        buildPost(3, { text: 'De outro grupo', opening: XOpening.NUMBER }),
      ],
    })
    const { section, user } = await openXCompetitor(competitor, {
      indicators: [
        ...buildGroup('opening/question', 10, 0.5),
        ...buildGroup('opening/demo', 60, 0.7),
        ...buildGroup('opening/number', 30, 2),
      ],
      posts: [buildPostIndicator(1), buildPostIndicator(2)],
    })
    const performance = section(SECTION)
    const table = within(performance.getByRole('table'))
    const rows = table.getAllByRole('rowheader').map((header) => header.closest('tr'))

    expect(table.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Abertura',
      'Rendimento',
      'Interações (mediana)',
      'Posts',
      'Fatia nos recentes',
      'Entre os mais fortes de 12 meses',
      'Salvos (mediana)',
    ])
    expect(rows[0]).toHaveTextContent('Demonstração')
    expect(rows[0]).toHaveTextContent('publica muito, rende pouco')
    expect(rows[1]).not.toHaveTextContent('publica muito')
    expect(rows[2]).not.toHaveTextContent('publica muito')

    await user.click(table.getByText('Demonstração'))
    const posts = within(rows[0] as HTMLElement).getAllByRole('listitem')

    expect(posts).toHaveLength(2)
    expect(posts[0]).toHaveTextContent('Lido nos recentes')
    expect(posts[1]).toHaveTextContent('Achado na busca')
  })

  it('dá a cada valor o nome da coluna, para a linha virar cartão na tela estreita', async () => {
    const competitor = buildFoundCompetitor({ posts: [buildPost(1)] })
    const { section } = await openXCompetitor(competitor, {
      indicators: buildGroup('opening/question', 60, 4),
      posts: [buildPostIndicator(1)],
    })
    const table = within(section(SECTION).getByRole('table'))
    const [, ...columns] = table.getAllByRole('columnheader').map((header) => header.textContent)
    const row = table.getByRole('rowheader').closest('tr')!
    const cells = Array.from(row.querySelectorAll('td'))

    expect(cells).toHaveLength(columns.length)
    cells.forEach((cell, index) => expect(cell).toHaveTextContent(`${columns[index]}:`))
  })

  it('desenha a barra com a marca de 1× só na coluna de rendimento', async () => {
    const competitor = buildFoundCompetitor({ posts: [buildPost(1)] })
    const { section } = await openXCompetitor(competitor, {
      indicators: [
        ...buildGroup('opening/question', 60, 4),
        ...buildGroup('opening/demo', 40, 0.5),
      ],
      posts: [buildPostIndicator(1)],
    })
    const table = within(section(SECTION).getByRole('table'))

    for (const header of table.getAllByRole('rowheader')) {
      const [yieldCell, ...otherCells] = Array.from(header.closest('tr')!.querySelectorAll('td'))
      const mark = yieldCell.querySelector<HTMLElement>('[aria-hidden] > span:last-child')

      expect(mark?.style.left).toBe('25%')
      expect(otherCells.filter((cell) => cell.querySelector('[aria-hidden]'))).toEqual([])
    }
  })

  it('avisa uma vez por linha quando o grupo tem poucos posts', async () => {
    const competitor = buildFoundCompetitor({ posts: [buildPost(1)] })
    const indicators = buildGroup('opening/question', 10, 0.5).map((indicator) => ({
      ...indicator,
      sample: 2,
      note: XIndicatorNote.FEW_POSTS,
    }))
    const { section } = await openXCompetitor(competitor, {
      indicators,
      posts: [buildPostIndicator(1)],
    })
    const table = within(section(SECTION).getByRole('table'))
    const row = table.getByRole('rowheader').closest('tr') as HTMLElement

    expect(row.textContent?.match(/poucos posts \(2\)/g)).toHaveLength(1)
    expect(table.getByRole('rowheader')).toHaveTextContent('poucos posts (2)')
  })

  it('junta a mesma oferta escrita com outra caixa, com o primeiro nome', () => {
    const link = { url: 'https://tldv.io/trial', destination: XLinkDestination.TRIAL }
    const cite = (number: number, offer: string) =>
      buildPost(number, { links: [{ ...link, offer, placement: XLinkPlacement.POST }] })

    const offers = listXOffers([cite(1, 'Teste grátis'), cite(2, 'teste grátis ')])

    expect(offers.map(({ offer, posts }) => [offer, posts.length])).toEqual([['Teste grátis', 2]])
  })

  it('no destino do link mostra as ofertas citadas e a posição do link', async () => {
    const link = {
      url: 'https://tldv.io/trial',
      destination: XLinkDestination.TRIAL,
      offer: 'Teste grátis de 14 dias',
    }
    const competitor = buildFoundCompetitor({
      posts: [
        buildPost(1, { links: [{ ...link, placement: XLinkPlacement.POST }] }),
        buildPost(2, { links: [{ ...link, placement: XLinkPlacement.FIRST_REPLY }] }),
        buildPost(3),
      ],
    })
    const { section, user } = await openXCompetitor(competitor, {
      indicators: [
        ...buildGroup('destination/trial', 50, 1.2),
        buildIndicator({
          key: buildXCompetitorKey(NAME, 'group/placement/post/posts'),
          value: 1,
          sample: 3,
        }),
      ],
    })
    const performance = section(SECTION)

    expect(performance.queryByText('Ofertas citadas')).not.toBeInTheDocument()

    await user.click(performance.getByRole('button', { name: 'Destino do link' }))

    expect(performance.getByRole('rowheader')).toHaveTextContent('Teste do produto')
    expect(performance.getByText(/posts abertos/)).toHaveTextContent(
      'Entre 3 posts abertos: 1 com link no post, 1 na primeira resposta',
    )
    expect(performance.getByText('Teste grátis de 14 dias · posts: 2')).toBeInTheDocument()
  })

  it('sem grupo calculado diz o motivo', async () => {
    const competitor = buildFoundCompetitor({
      limits: { postsSeen: 0, notes: null, missing: [{ field: 'groups', reason: 'Sem posts' }] },
    })
    const { section } = await openXCompetitor(competitor)

    expect(section(SECTION).getByText('Sem posts')).toBeInTheDocument()
  })
})
