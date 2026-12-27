import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { XOpening, XPostSource } from '@/api/models/x-competitor'
import { XIndicatorNote, XIndicatorUnit, type XIndicator } from '@/api/models/x-indicators'
import type { XCompetitor } from '@/api/models/x'
import { buildPost, buildPostIndicator } from '@/pages/x/__tests__/x-competitor-fixtures'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildCompetitor, buildIndicator, buildRound } from '@/pages/x/__tests__/x-util-fixtures'

function openingIndicators(
  opening: XOpening,
  values: { yield: number | null; posts: number; bestPresence: number },
): XIndicator[] {
  const key = `all/group/opening/${opening}`

  return [
    buildIndicator({ key: `${key}/yield`, value: values.yield, unit: XIndicatorUnit.RATIO }),
    buildIndicator({ key: `${key}/posts`, value: values.posts }),
    buildIndicator({ key: `${key}/bestPresence`, value: values.bestPresence }),
  ]
}

function accountYield(name: string, value: number, note: XIndicatorNote | null = null) {
  const key = `competitor/${encodeURIComponent(name)}/group/opening/demo/yield`
  return buildIndicator({ key, value, note, unit: XIndicatorUnit.RATIO })
}

const indicators = [
  ...openingIndicators(XOpening.QUESTION, { yield: 0.7, posts: 4, bestPresence: 0 }),
  ...openingIndicators(XOpening.DEMO, { yield: 1.5, posts: 3, bestPresence: 10 }),
  ...openingIndicators(XOpening.OPINION, { yield: null, posts: 0, bestPresence: 5 }),
  ...openingIndicators(XOpening.NUMBER, { yield: null, posts: 0, bestPresence: 0 }),
  accountYield('tl;dv', 1.8),
  accountYield('Fathom', 3, XIndicatorNote.FEW_POSTS),
]

const tldv = buildCompetitor({
  posts: [
    buildPost(1),
    buildPost(2),
    buildPost(3, { isRepost: true }),
    buildPost(4, { source: XPostSource.SEARCH }),
    buildPost(5, { source: XPostSource.SEARCH }),
    buildPost(6, { opening: XOpening.QUESTION }),
  ],
})

const fathom = buildCompetitor({
  name: 'Fathom',
  posts: [buildPost(7, { url: 'https://x.com/fathom/status/7' })],
})

const postIndicators = [
  buildPostIndicator(1, { multiple: 1, amongStrongest: false }),
  buildPostIndicator(2, { multiple: 4, amongStrongest: false }),
  buildPostIndicator(4, { multiple: 2, amongStrongest: true }),
  buildPostIndicator(5, { multiple: 9, amongStrongest: false }),
]

async function renderPerformance(competitors: XCompetitor[] = [tldv, fathom]) {
  renderXRounds([buildRound({ competitors })], {
    indicators: buildIndicators({ indicators, posts: postIndicators }),
  })
  const section = await screen.findByRole('region', { name: 'O que rende acima do normal' })
  await within(section).findByText('Demonstração')
  return section
}

function rowOf(section: HTMLElement, label: string) {
  return within(section).getByText(label).closest('details') as HTMLElement
}

describe('X overview: what performs above the normal', () => {
  it('titles the block below the heading of the chapter part', async () => {
    const section = await renderPerformance()

    expect(within(section).getByRole('heading', { level: 4, name: 'O que rende acima do normal' })).toBeVisible()
  })

  it('orders the openings by yield, keeping the ones seen only among the strongest', async () => {
    const section = await renderPerformance()

    const rows = [...section.querySelectorAll('details')].map(
      (row) => row.querySelector('.font-semibold')?.textContent,
    )

    expect(rows).toEqual(['Demonstração', 'Pergunta', 'Opinião'])
    expect(rowOf(section, 'Demonstração')).toHaveTextContent('1,5×')
  })

  it('says that the posts column counts only recent posts that are old enough', async () => {
    const section = await renderPerformance()

    expect(within(section).getByText('Recentes, 7+ dias')).toBeInTheDocument()
    expect(
      within(rowOf(section, 'Demonstração')).getByText('Recentes, 7+ dias:').parentElement,
    ).toHaveTextContent('Recentes, 7+ dias: 3')
  })

  it('says where an opening repeats, ignoring accounts with few posts', async () => {
    const section = await renderPerformance()
    const repeats = within(rowOf(section, 'Demonstração')).getByText('Onde se repete:')

    expect(repeats.parentElement).toHaveTextContent('Onde se repete: tl;dv')
    expect(repeats.parentElement).not.toHaveTextContent('Fathom')
    expect(within(section).getByText('5 posts de 2 contas, recentes ou entre os mais fortes')).toBeVisible()
  })

  it('opens the recent and strongest posts of each account, best multiple first', async () => {
    const section = await renderPerformance()

    await userEvent.click(within(section).getByText('Demonstração'))

    const row = rowOf(section, 'Demonstração')
    const account = within(row).getByRole('group', { name: 'tl;dv' })
    const texts = within(account)
      .getAllByRole('listitem')
      .map((item) => item.textContent?.match(/Post numero \d/)?.[0])
    expect(texts).toEqual(['Post numero 2', 'Post numero 4', 'Post numero 1'])
    expect(within(row).getByRole('group', { name: 'Fathom' })).toBeVisible()
  })

  it('does not speak for the market with only one account', async () => {
    const section = await renderPerformance([tldv])

    expect(
      within(section).getByText(
        '4 posts, recentes ou entre os mais fortes · 1 conta: ainda não dá para falar do mercado',
      ),
    ).toBeVisible()
    expect(within(section).queryByText('Onde se repete:')).not.toBeInTheDocument()
    expect(within(section).queryByText('Onde se repete')).not.toBeInTheDocument()
  })
})
