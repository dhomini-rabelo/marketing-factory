import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { buildRoundRoutes, buildSampleItem } from '@/pages/seo/__tests__/utils/seo-round-fixtures'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'
import {
  buildSearchSnapshot,
  buildSnapshotRoutes,
  buildSnapshotSummary,
} from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

const SNAPSHOT_TABLE_COLUMNS = ['Consulta', 'Cliques', 'Impressões', 'CTR', 'Posição']
const PAGES_TABLE_COLUMNS = ['Página', 'Cliques', 'Impressões', 'CTR', 'Posição']
const RECENT_POSTS_COLUMNS = ['Concorrente', 'Post', 'Tipo de página', 'Publicado']
const BLOCK_TITLES = [
  'Site no Google',
  'Palavras-chave',
  'Pesquisa inicial e avançada',
  'Planejamento de posts',
  'Calendário (blog e site)',
  'Desempenho dos posts',
]

async function renderFullTab() {
  const snapshot = buildSearchSnapshot({
    nearTopTen: {
      queries: [
        { query: 'mesa de trabalho', clicks: 12, impressions: 900, ctr: 1.3, position: 9.2 },
        { query: 'bancada de madeira', clicks: 4, impressions: 450, ctr: 0.9, position: 14.6 },
      ],
      pages: [{ page: 'https://bancada.app/mesas', clicks: 30, impressions: 1500, ctr: 2, position: 11.4 }],
    },
  })
  renderSeoTab({
    routes: {
      ...buildSnapshotRoutes([buildSnapshotSummary()], { latest: snapshot }),
      ...buildRoundRoutes([
        buildSampleItem({ url: 'https://cally.com/a', title: 'Post recente', publishedAt: '2026-11-20' }),
      ]),
    },
  })
  await getRegion('Site no Google').findByLabelText('Totais do retrato')
  await getRegion('Desempenho dos posts').findByRole('table', { name: 'Posts publicados recentemente' })
}

function readColumnHeaders(table: HTMLElement) {
  return within(table)
    .getAllByRole('columnheader')
    .map((header) => header.textContent)
}

describe('SEO tab readability', () => {
  it('gives every table of the three snapshot blocks one column header per column', async () => {
    await renderFullTab()

    const keywordsTable = getRegion('Palavras-chave').getByRole('table')
    const postsRegion = getRegion('Desempenho dos posts')
    const pagesTable = postsRegion.getByRole('table', { name: /Páginas quase no top 10/ })
    const recentPostsTable = postsRegion.getByRole('table', { name: 'Posts publicados recentemente' })

    expect(getRegion('Site no Google').queryAllByRole('table')).toHaveLength(0)
    expect(readColumnHeaders(keywordsTable)).toEqual(SNAPSHOT_TABLE_COLUMNS)
    expect(readColumnHeaders(pagesTable)).toEqual(PAGES_TABLE_COLUMNS)
    expect(readColumnHeaders(recentPostsTable)).toEqual(RECENT_POSTS_COLUMNS)
  })

  it('writes thousands with a dot, CTR as a percentage and position with one decimal', async () => {
    await renderFullTab()

    const totals = within(getRegion('Site no Google').getByLabelText('Totais do retrato'))
    const keywordsRow = getRegion('Palavras-chave').getByRole('row', { name: /mesa de trabalho/ })

    expect(totals.getByText('1.240')).toBeInTheDocument()
    expect(totals.getByText('58.300')).toBeInTheDocument()
    expect(totals.getByText('2,1%')).toBeInTheDocument()
    expect(totals.getByText('18,4')).toBeInTheDocument()
    expect(within(keywordsRow).getByText('1,3%')).toBeInTheDocument()
    expect(within(keywordsRow).getByText('9,2')).toBeInTheDocument()
  })

  it('shows the totals of the snapshot before the first table of the document', async () => {
    await renderFullTab()

    const totals = screen.getByLabelText('Totais do retrato')
    const firstTable = screen.getAllByRole('table')[0]

    expect(totals.tagName).toBe('DL')
    expect(totals.compareDocumentPosition(firstTable) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('draws one bar per row of the near top ten lists, proportional to the impressions written on it', async () => {
    await renderFullTab()

    const rows = getRegion('Palavras-chave').getAllByRole('row').slice(1)
    const impressionsCells = rows.map((row) => within(row).getAllByRole('cell')[2])
    const bars = impressionsCells.map((cell) => cell.querySelectorAll<HTMLElement>('.bg-brand\\/70'))

    expect(rows).toHaveLength(2)
    expect(impressionsCells.map((cell) => cell.textContent)).toEqual(['900', '450'])
    expect(bars.map((cellBars) => cellBars.length)).toEqual([1, 1])
    expect(bars.map((cellBars) => cellBars[0].style.width)).toEqual(['100%', '50%'])
  })

  it('keeps the six blocks in the order of the tab', async () => {
    await renderFullTab()

    const titles = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)

    expect(titles).toEqual(BLOCK_TITLES)
  })
})
