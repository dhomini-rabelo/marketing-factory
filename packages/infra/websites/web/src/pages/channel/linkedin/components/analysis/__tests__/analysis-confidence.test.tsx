import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnalysisConfidenceView } from '@/pages/channel/linkedin/components/analysis/analysis-confidence'

const CONFIDENCE = {
  rows: [{ claim: 'Ritmo', sample: '30 posts', level: 'baixa', reason: 'data do original' }],
  nullFields: 'followers null; reading null nesses 6.',
  divergences: ['limites diz 31 reposts, mas P17 está fora da janela.', 'paginas.json tem outra data.'],
}

describe('AnalysisConfidenceView', () => {
  it('shows the null fields and the divergences each in a card', () => {
    const { container } = render(<AnalysisConfidenceView confidence={CONFIDENCE} />)

    const nullFields = container.querySelector<HTMLElement>('[data-confianca="campos-nulos"]')
    const divergences = container.querySelector<HTMLElement>('[data-confianca="divergencias"]')
    expect(nullFields).toHaveClass('rounded-3', 'bg-card', 'shadow-1')
    expect(nullFields).toHaveTextContent('followers null; reading null nesses 6.')
    expect(divergences).toHaveClass('rounded-3', 'bg-card', 'shadow-1')
    expect(divergences).toHaveTextContent('Divergências')
    expect(divergences?.querySelectorAll('li')).toHaveLength(2)
  })

  it('renders neither card when there are no null fields and no divergences', () => {
    const { container } = render(<AnalysisConfidenceView confidence={{ ...CONFIDENCE, nullFields: null, divergences: [] }} />)

    expect(container.querySelector('[data-confianca]')).toBeNull()
  })
})
