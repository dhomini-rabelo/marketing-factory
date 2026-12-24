import { within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { buildRoundRoutes, buildSampleItem } from '@/pages/seo/__tests__/utils/seo-round-fixtures'
import type { SeoPageTabSlug } from '@/pages/seo/utils/seo-page-tabs'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'
import {
  buildSearchSnapshot,
  buildSnapshotRoutes,
  buildSnapshotSummary,
} from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

const SNAPSHOT_TABLE_COLUMNS = ['Consulta', 'Cliques', 'Impressões', 'CTR', 'Posição']
const PAGES_TABLE_COLUMNS = ['Página', 'Cliques', 'Impressões', 'CTR', 'Posição']
const RECENT_POSTS_COLUMNS = ['Concorrente', 'Post', 'Tipo de página', 'Publicado']

async function renderTab(tab: SeoPageTabSlug, region: string) {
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
    tab,
    routes: {
      ...buildSnapshotRoutes([buildSnapshotSummary()], { latest: snapshot }),
      ...buildRoundRoutes([
        buildSampleItem({ url: 'https://cally.com/a', title: 'Post recente', publishedAt: '2026-11-20' }),
      ]),
    },
  })
  return getRegion(region)
}

function readColumnHeaders(table: HTMLElement) {
  return within(table)
    .getAllByRole('columnheader')
    .map((header) => header.textContent)
}

describe('SEO tab readability', () => {
  it('gives the keywords table one column header per column', async () => {
    const keywords = await renderTab('palavras-chave', 'Palavras-chave')

    expect(readColumnHeaders(await keywords.findByRole('table'))).toEqual(SNAPSHOT_TABLE_COLUMNS)
  })

  it('gives the pages table and the recent posts table one column header per column', async () => {
    const posts = await renderTab('desempenho', 'Desempenho dos posts')

    const pagesTable = await posts.findByRole('table', { name: /Páginas quase no top 10/ })
    const recentPostsTable = await posts.findByRole('table', { name: 'Posts publicados recentemente' })

    expect(readColumnHeaders(pagesTable)).toEqual(PAGES_TABLE_COLUMNS)
    expect(readColumnHeaders(recentPostsTable)).toEqual(RECENT_POSTS_COLUMNS)
  })

  it('shows the totals of the snapshot as a list in Site no Google, which has no table', async () => {
    const site = await renderTab('site-no-google', 'Site no Google')

    expect((await site.findByLabelText('Totais do retrato')).tagName).toBe('DL')
    expect(site.queryAllByRole('table')).toHaveLength(0)
  })

  it('writes thousands with a dot, CTR as a percentage and position with one decimal in the totals', async () => {
    const site = await renderTab('site-no-google', 'Site no Google')

    const totals = within(await site.findByLabelText('Totais do retrato'))

    expect(totals.getByText('1.240')).toBeInTheDocument()
    expect(totals.getByText('58.300')).toBeInTheDocument()
    expect(totals.getByText('2,1%')).toBeInTheDocument()
    expect(totals.getByText('18,4')).toBeInTheDocument()
  })

  it('writes the CTR and the position of a keyword the same way', async () => {
    const keywords = await renderTab('palavras-chave', 'Palavras-chave')

    const keywordsRow = within(await keywords.findByRole('row', { name: /mesa de trabalho/ }))

    expect(keywordsRow.getByText('1,3%')).toBeInTheDocument()
    expect(keywordsRow.getByText('9,2')).toBeInTheDocument()
  })

  it('draws one bar per row of the near top ten lists, proportional to the impressions written on it', async () => {
    const keywords = await renderTab('palavras-chave', 'Palavras-chave')

    const rows = (await keywords.findAllByRole('row')).slice(1)
    const impressionsCells = rows.map((row) => within(row).getAllByRole('cell')[2])
    const bars = impressionsCells.map((cell) => cell.querySelectorAll<HTMLElement>('.bg-brand\\/70'))

    expect(rows).toHaveLength(2)
    expect(impressionsCells.map((cell) => cell.textContent)).toEqual(['900', '450'])
    expect(bars.map((cellBars) => cellBars.length)).toEqual([1, 1])
    expect(bars.map((cellBars) => cellBars[0].style.width)).toEqual(['100%', '50%'])
  })
})
