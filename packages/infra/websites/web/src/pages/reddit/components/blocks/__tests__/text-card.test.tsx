import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { plain } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { TextCard } from '@/pages/reddit/components/blocks/text/text-card'

describe('TextCard', () => {
  it('keeps paragraphs, quotes, warnings and both kinds of list inside one card', () => {
    const { container } = renderBlock(
      <TextCard
        blocks={[
          { kind: 'paragraph', text: plain('O bairro acorda cedo.') },
          { kind: 'quote', text: plain('compro antes do trabalho') },
          { kind: 'warning', text: plain('Amostra pequena.') },
          { kind: 'list', ordered: true, items: [plain('primeiro passo')] },
          { kind: 'list', ordered: false, items: [plain('outro ponto')] },
        ]}
      />,
    )

    const card = container.querySelector('[data-block="text-card"]')
    expect(card).toContainElement(screen.getByText('O bairro acorda cedo.'))
    expect(card).toContainElement(screen.getByText('Amostra pequena.'))
    expect(screen.getByText('compro antes do trabalho').closest('blockquote')).not.toBeNull()
    expect(screen.getByText('primeiro passo').closest('ol')).not.toBeNull()
    expect(screen.getByText('outro ponto').closest('ul')).not.toBeNull()
  })
})
