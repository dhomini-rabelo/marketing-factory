import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { SearchPerformancePage } from '@/pages/search-performance/page'
import { LIST_ROUTE, PROJECT_ID } from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

describe('SearchPerformancePage without a snapshot', () => {
  it('shows the steps and the copy prompt button, with no totals and no loading indicator', async () => {
    mockApi({ [LIST_ROUTE]: { body: { snapshots: [] } } })

    renderWithProviders(<SearchPerformancePage />, {
      initialEntry: `/projects/${PROJECT_ID}/search-performance`,
      routePath: '/projects/:projectId/search-performance',
    })

    expect(await screen.findByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
    expect(screen.getByText('Recarregue esta tela.')).toBeInTheDocument()
    expect(screen.getByText(/Exporte do Search Console o relatório de Desempenho/)).toBeInTheDocument()
    expect(screen.queryByText('Cliques')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
