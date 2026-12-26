import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnalysisTable } from '@/pages/channel/linkedin/components/analysis/analysis-table'

describe('AnalysisTable', () => {
  it('renders the caption, column headers and rows', () => {
    render(
      <AnalysisTable
        caption="Formatos por concorrente"
        columns={['Concorrente', 'Formato']}
        rows={[
          ['Alfa', 'Carrossel'],
          ['Beta', 'Texto'],
        ]}
      />,
    )

    const table = screen.getByRole('table', { name: 'Formatos por concorrente' })
    expect(within(table).getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['Concorrente', 'Formato'])
    expect(within(table).getAllByRole('row')).toHaveLength(3)
    expect(within(table).getByRole('cell', { name: 'Carrossel' })).toBeInTheDocument()
  })

  it('renders without a caption', () => {
    render(<AnalysisTable columns={['A']} rows={[['1']]} />)

    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.queryByText('Formatos por concorrente')).not.toBeInTheDocument()
  })
})
