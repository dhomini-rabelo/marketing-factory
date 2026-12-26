import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { plain, sampleCard } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { AnalysisCards } from '@/pages/reddit/components/blocks/analysis/analysis-cards'

describe('AnalysisCards', () => {
  it('shows size, confidence and details, tagging only the inferred detail as hypothesis', () => {
    renderBlock(<AnalysisCards cards={[sampleCard]} />)

    const card = screen.getByRole('article')
    expect(screen.getByRole('heading', { name: '4 Quem compra pão pela manhã volta mais' })).toBeInTheDocument()
    expect(card).toHaveTextContent('12 de 40 relatos')
    expect(screen.getByText('média')).toHaveAttribute('data-variant', 'média')
    expect(card).toHaveTextContent('poucas fontes')
    expect(screen.getByText('fila às sete').closest('dd')).toHaveTextContent('relatos de vizinhos')
    expect(screen.getAllByText('Hipótese')).toHaveLength(1)
    expect(screen.getByText('Hipótese').closest('dd')).toHaveTextContent('rotina fixa')
  })

  it('puts the reasoning on top as a hypothesis and leaves out what the card does not have', () => {
    renderBlock(
      <AnalysisCards
        cards={[{ ...sampleCard, reasoning: plain('quem passa cedo tem pressa'), size: null, confidence: null, details: [] }]}
      />,
    )

    const card = screen.getByRole('article')
    expect(screen.getByText('Hipótese').closest('p')).toHaveTextContent('quem passa cedo tem pressa')
    expect(card).not.toHaveTextContent('Confiança')
    expect(card.querySelector('dl')).toBeNull()
  })
})
