import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnalysisRecommendationView } from '@/pages/channel/linkedin/components/analysis/analysis-recommendation'

const RECOMMENDATION = {
  intro: 'Tudo aqui é hipótese a testar.',
  items: [
    { title: 'Criador com rosto próprio', kind: 'hypothesis' as const, text: '', evidence: '31 de 31 posts vêm de dois criadores.', test: 'Publicar 8 posts em 6 semanas.' },
    { title: 'Lacuna do produto', kind: 'gap' as const, text: 'Nenhum post fala de função do produto.', evidence: 'Falta coletar posts autorais.' },
  ],
}

describe('AnalysisRecommendationView', () => {
  it('shows title, evidence and test of an item whose text is empty, without an empty paragraph', () => {
    const { container } = render(<AnalysisRecommendationView recommendation={RECOMMENDATION} />)

    const hypothesis = container.querySelector('[data-recomendacao="hypothesis"]') as HTMLElement
    expect(within(hypothesis).getByText('Criador com rosto próprio')).toBeInTheDocument()
    expect(hypothesis).toHaveTextContent('Evidência: 31 de 31 posts vêm de dois criadores.')
    expect(hypothesis).toHaveTextContent('Como testar: Publicar 8 posts em 6 semanas.')
    expect(Array.from(hypothesis.querySelectorAll('p')).every((paragraph) => paragraph.textContent !== '')).toBe(true)
  })

  it('shows the text of an item that has one and no test line when there is none', () => {
    render(<AnalysisRecommendationView recommendation={RECOMMENDATION} />)

    expect(screen.getByText('Nenhum post fala de função do produto.')).toBeInTheDocument()
    expect(screen.getAllByText(/Como testar:/)).toHaveLength(1)
  })
})
