import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'
import { LIST_ROUTE } from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

describe('Site no Google block without a snapshot', () => {
  it('shows the steps and the copy prompt button, with no totals and no loading indicator', async () => {
    renderSeoTab({ tab: 'site-no-google', routes: { [LIST_ROUTE]: { body: { snapshots: [] } } } })

    await screen.findByText('Recarregue esta tela.')
    const block = getRegion('Site no Google')

    expect(block.getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
    expect(block.getByText(/Exporte do Search Console o relatório de Desempenho/)).toBeInTheDocument()
    expect(block.queryByText('Cliques')).not.toBeInTheDocument()
    expect(block.queryByRole('status')).not.toBeInTheDocument()
  })
})
