import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SearchQueryRow } from '@/api/models/search-snapshot'
import { API_URL } from '@/core/config'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'
import { buildRoundRoutes, buildSampleItem } from '@/pages/seo/__tests__/utils/seo-round-fixtures'
import {
  buildSearchSnapshot,
  buildSnapshotRoutes,
  buildSnapshotSummary,
} from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

const ALLOWED_PATH_PREFIXES = [
  '/projects/p1/search-snapshots',
  '/projects/p1/seo/rounds',
  '/projects/p1/channels',
  '/projects/p1/competitors',
  '/projects/p1/documents',
]
const NEAR_TOP_TEN_NOTE = 'A soma das consultas fica abaixo do total porque o Google esconde as consultas raras.'

function buildQuery(query: string, position: number): SearchQueryRow {
  return { query, clicks: 5, impressions: 200, ctr: 2.5, position }
}

const queries = [
  buildQuery('consulta oito', 8),
  buildQuery('consulta dez', 10),
  buildQuery('consulta onze', 11),
  buildQuery('consulta vinte', 20),
]

function buildSnapshotWith(overrides: Parameters<typeof buildSearchSnapshot>[0] = {}) {
  return buildSnapshotRoutes([buildSnapshotSummary()], { latest: buildSearchSnapshot(overrides) })
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 6, 12))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Keywords block', () => {
  it('lists the queries from position 8 to 20 in the order of the snapshot with the page band of each one', async () => {
    renderSeoTab({ tab: 'palavras-chave', routes: buildSnapshotWith({ nearTopTen: { queries, pages: [] } }) })

    const keywords = getRegion('Palavras-chave')
    const rows = (await keywords.findAllByRole('row')).slice(1)

    expect(rows.map((row) => within(row).getAllByRole('cell')[0].textContent)).toEqual([
      'consulta oito' + 'fim da página 1',
      'consulta dez' + 'fim da página 1',
      'consulta onze' + 'página 2',
      'consulta vinte' + 'página 2',
    ])
  })

  it('explains that the sum of the queries is below the total and shows how many queries the snapshot has', async () => {
    renderSeoTab({ tab: 'palavras-chave', routes: buildSnapshotWith({ nearTopTen: { queries, pages: [] }, queryCount: 54 }) })

    const keywords = getRegion('Palavras-chave')

    expect(await keywords.findByText(NEAR_TOP_TEN_NOTE)).toBeInTheDocument()
    expect(keywords.getByText('54 consultas no retrato, ao todo')).toBeInTheDocument()
  })

  it('says there is no query between positions 8 and 20 and still shows the total', async () => {
    renderSeoTab({ tab: 'palavras-chave', routes: buildSnapshotWith({ nearTopTen: { queries: [], pages: [] }, queryCount: 54 }) })

    const keywords = getRegion('Palavras-chave')

    expect(await keywords.findByText('Nenhuma consulta entre as posições 8 e 20 neste retrato')).toBeInTheDocument()
    expect(keywords.getByText('54 consultas no retrato, ao todo')).toBeInTheDocument()
  })
})

describe('Post performance block', () => {
  it('shows the pages of the snapshot with the period and the collection date', async () => {
    renderSeoTab({ tab: 'desempenho', routes: buildSnapshotWith() })

    const posts = getRegion('Desempenho dos posts')

    expect(await posts.findByText(/Período 01\/08\/2026 a 31\/10\/2026 · coleta em 01\/11\/2026/)).toBeInTheDocument()
    expect(posts.getByRole('table', { name: /Páginas quase no top 10/ })).toBeInTheDocument()
  })

  it('lists the competitor posts of the 90 days before the round, newest first, and counts the undated ones', async () => {
    renderSeoTab({
      tab: 'desempenho',
      routes: {
        ...buildSnapshotWith(),
        ...buildRoundRoutes([
          buildSampleItem({ url: 'https://cally.com/dia-90', title: 'Post do dia 90', publishedAt: '2026-09-02' }),
          buildSampleItem({ url: 'https://cally.com/dia-91', title: 'Post do dia 91', publishedAt: '2026-09-01' }),
          buildSampleItem({ url: 'https://cally.com/sem-data-1', title: 'Sem data um', publishedAt: null }),
          buildSampleItem({ url: 'https://cally.com/sem-data-2', title: 'Sem data dois', publishedAt: null }),
          buildSampleItem({ url: 'https://cally.com/outubro', title: 'Post de outubro', publishedAt: '2026-10-15' }),
          buildSampleItem({ url: 'https://cally.com/novembro', title: 'Post de novembro', publishedAt: '2026-11-20' }),
          buildSampleItem({ url: 'https://cally.com/setembro', title: 'Post de setembro', publishedAt: '2026-09-20' }),
        ]),
      },
    })

    const posts = getRegion('Desempenho dos posts')
    const table = await posts.findByRole('table', { name: 'Posts publicados recentemente' })
    const rows = within(table).getAllByRole('row').slice(1)

    expect(rows.map((row) => within(row).getAllByRole('cell')[1].textContent)).toEqual([
      'Post de novembro',
      'Post de outubro',
      'Post de setembro',
      'Post do dia 90',
    ])
    expect(within(rows[0]).getByText('20/11/2026')).toBeInTheDocument()
    expect(posts.queryByText('Post do dia 91')).not.toBeInTheDocument()
    expect(posts.getByText('2 posts sem data ficaram de fora')).toBeInTheDocument()
  })

  it('writes the undated count in the singular when only one post has no date', async () => {
    renderSeoTab({
      tab: 'desempenho',
      routes: {
        ...buildSnapshotWith(),
        ...buildRoundRoutes([
          buildSampleItem({ url: 'https://cally.com/novembro', title: 'Post de novembro', publishedAt: '2026-11-20' }),
          buildSampleItem({ url: 'https://cally.com/sem-data', title: 'Sem data', publishedAt: null }),
        ]),
      },
    })

    const posts = getRegion('Desempenho dos posts')

    expect(await posts.findByText('1 post sem data ficou de fora')).toBeInTheDocument()
    expect(posts.getByText(/nos 90 dias antes da coleta da rodada/)).toBeInTheDocument()
  })

  it('keeps the pages of the snapshot in view while the competitors have no round', async () => {
    renderSeoTab({ tab: 'desempenho', routes: buildSnapshotWith() })

    const posts = getRegion('Desempenho dos posts')

    expect(await posts.findByText('Ainda não há rodada de SEO.')).toBeInTheDocument()
    expect(await posts.findByRole('table', { name: /Páginas quase no top 10/ })).toBeInTheDocument()
  })

  it('opens the card to record a new snapshot when "Atualizar análise de páginas" is clicked', async () => {
    const user = userEvent.setup()
    renderSeoTab({ tab: 'desempenho', routes: buildSnapshotWith() })

    const posts = getRegion('Desempenho dos posts')
    const button = await posts.findByRole('button', { name: 'Atualizar análise de páginas' })
    await user.click(button)

    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(posts.getByText('Gravar um novo retrato')).toBeInTheDocument()
  })

  it('reads only the snapshot, round, channel, competitor and document routes', async () => {
    const { fetchMock } = renderSeoTab({
      tab: 'desempenho',
      routes: {
        ...buildSnapshotWith(),
        ...buildRoundRoutes([buildSampleItem({ url: 'https://cally.com/a', title: 'Post recente', publishedAt: '2026-11-20' })]),
      },
    })

    await screen.findByRole('table', { name: 'Posts publicados recentemente' })
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())

    const calls = fetchMock.mock.calls.map(([input, init]) => ({
      method: init?.method ?? 'GET',
      path: String(input).replace(API_URL, ''),
    }))

    expect(calls.every((call) => call.method === 'GET')).toBe(true)
    expect(calls.every((call) => ALLOWED_PATH_PREFIXES.some((prefix) => call.path.startsWith(prefix)))).toBe(true)
  })
})
