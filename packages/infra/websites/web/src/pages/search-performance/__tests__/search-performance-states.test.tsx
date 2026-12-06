import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { SearchPerformancePage } from '@/pages/search-performance/page'
import {
  LIST_ROUTE,
  PROJECT_ID,
  buildSearchSnapshot,
  buildSnapshotRoutes,
  buildSnapshotSummary,
  detailRoute,
} from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

function renderPage() {
  return renderWithProviders(<SearchPerformancePage />, {
    initialEntry: `/projects/${PROJECT_ID}/search-performance`,
    routePath: '/projects/:projectId/search-performance',
  })
}

describe('SearchPerformancePage states', () => {
  it('shows a loading indicator instead of the totals while the data is arriving', async () => {
    mockApi(buildSnapshotRoutes([buildSnapshotSummary()], { latest: buildSearchSnapshot() }))

    renderPage()

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByText('Cliques')).not.toBeInTheDocument()
    expect(await screen.findByLabelText('Totais do retrato')).toBeInTheDocument()
  })

  it('shows the error and loads the totals on the same route after "Tentar de novo"', async () => {
    mockApi({ [LIST_ROUTE]: { status: 500, body: { message: 'falhou' } } })
    const { user } = renderPage()

    expect(await screen.findByText('Não foi possível carregar o retrato')).toBeInTheDocument()

    const { requestsTo } = mockApi({
      [LIST_ROUTE]: { body: { snapshots: [buildSnapshotSummary()] } },
      [detailRoute('latest')]: { body: buildSearchSnapshot() },
    })
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByLabelText('Totais do retrato')).toBeInTheDocument()
    expect(screen.getByText('1.240')).toBeInTheDocument()
    expect(requestsTo('GET', `/projects/${PROJECT_ID}/search-snapshots`)).toHaveLength(1)
    expect(screen.queryByText('Não foi possível carregar o retrato')).not.toBeInTheDocument()
  })
})
