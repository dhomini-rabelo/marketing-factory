import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'
import {
  LIST_ROUTE,
  PROJECT_ID,
  buildSearchSnapshot,
  buildSnapshotRoutes,
  buildSnapshotSummary,
  detailRoute,
} from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

describe('Site no Google block states', () => {
  it('shows a loading indicator instead of the totals while the data is arriving', async () => {
    renderSeoTab({ tab: 'site-no-google', routes: buildSnapshotRoutes([buildSnapshotSummary()], { latest: buildSearchSnapshot() }) })

    const block = getRegion('Site no Google')

    expect(block.getByRole('status')).toBeInTheDocument()
    expect(block.queryByText('Cliques')).not.toBeInTheDocument()
    expect(await block.findByLabelText('Totais do retrato')).toBeInTheDocument()
  })

  it('shows the error and loads the totals on the same route after "Tentar de novo"', async () => {
    const { user } = renderSeoTab({ tab: 'site-no-google', routes: { [LIST_ROUTE]: { status: 500, body: { message: 'falhou' } } } })
    const block = getRegion('Site no Google')

    expect(await block.findByText('Não foi possível carregar o retrato')).toBeInTheDocument()

    const { requestsTo } = mockApi({
      [LIST_ROUTE]: { body: { snapshots: [buildSnapshotSummary()] } },
      [detailRoute('latest')]: { body: buildSearchSnapshot() },
    })
    await user.click(block.getByRole('button', { name: 'Tentar de novo' }))

    expect(await block.findByLabelText('Totais do retrato')).toBeInTheDocument()
    expect(block.getByText('1.240')).toBeInTheDocument()
    expect(requestsTo('GET', `/projects/${PROJECT_ID}/search-snapshots`)).toHaveLength(1)
    expect(screen.queryByText('Não foi possível carregar o retrato')).not.toBeInTheDocument()
  })
})
