import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { plain, sampleFinding } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { FindingsList } from '@/pages/reddit/components/blocks/findings/findings-list'

describe('FindingsList', () => {
  it('lists each finding with its number, title and explanation, in order', () => {
    renderBlock(
      <FindingsList
        findings={[sampleFinding, { ...sampleFinding, number: 3, title: plain('Preço visível vende'), body: [] }]}
      />,
    )

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('2O cheiro atrai quem passaA porta aberta leva gente para dentro.')
    expect(items[1]).toHaveTextContent('3Preço visível vende')
  })
})
