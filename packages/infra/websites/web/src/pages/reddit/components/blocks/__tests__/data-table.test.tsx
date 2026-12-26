import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { foldableTable, plain } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { DataTable } from '@/pages/reddit/components/blocks/table/data-table'

describe('DataTable', () => {
  it('mounts the detail of a row only while it is open, driven by the keyboard', async () => {
    const { user } = renderBlock(<DataTable table={foldableTable} />)
    const toggle = screen.getByRole('button', { name: 'Ficha de Padaria Aurora' })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('fecha cedo')).not.toBeInTheDocument()
    expect(screen.queryByText('Observação')).not.toBeInTheDocument()

    await user.tab()
    expect(toggle).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('fecha cedo')).toBeInTheDocument()
    expect(screen.getByText('dois dias')).toBeInTheDocument()
    expect(screen.queryByText('aceita troca')).not.toBeInTheDocument()

    await user.keyboard(' ')

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('fecha cedo')).not.toBeInTheDocument()
  })

  it('opens the row on a click anywhere but on a link inside it', async () => {
    const link = { kind: 'document', slug: 'reddit-apendice-lojas' } as const
    const { user, openDocument } = renderBlock(
      <DataTable
        table={{
          ...foldableTable,
          rows: [[plain('Padaria Aurora'), [{ kind: 'link', link, children: plain('ver lista') }], plain('x'), plain('y')]],
        }}
      />,
    )
    const toggle = screen.getByRole('button', { name: 'Ficha de Padaria Aurora' })

    await user.click(screen.getByRole('link', { name: 'ver lista' }))

    expect(openDocument).toHaveBeenCalledWith('reddit-apendice-lojas')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(screen.getByText('Padaria Aurora'))

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('shows every column and no toggle when there is nothing to fold, scrolling inside its own card', () => {
    const { container } = renderBlock(
      <DataTable
        table={{ ...foldableTable, visibleColumns: null }}
        intro={[{ kind: 'paragraph', text: plain('Lojas visitadas.') }]}
        outro={[{ kind: 'paragraph', text: plain('Fonte: passeio a pé.') }]}
      />,
    )

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')).toHaveLength(4)
    expect(screen.getByText('aceita troca')).toBeInTheDocument()
    const scroller = container.querySelector('[data-block="table-scroll"]')
    expect(scroller).toHaveClass('overflow-x-auto')
    expect(scroller).toHaveClass('relative')
    expect(scroller).toContainElement(screen.getByRole('table'))
    expect(scroller).not.toContainElement(screen.getByText('Lojas visitadas.'))
    expect(screen.getByText('Fonte: passeio a pé.')).toBeInTheDocument()
  })
})
