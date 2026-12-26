import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnalysisMissing } from '@/pages/channel/linkedin/components/analysis/analysis-missing'

const ITEMS = [
  { title: 'Impressões', text: 'Não aparecem na página pública.', answers: 'Alcance real' },
  { title: 'Página Sobre', text: 'Descrição, setor e bio.', answers: '' },
  { title: 'Comentários', text: 'Nenhum foi lido.', answers: 'audiência dos esquetes' },
]

describe('AnalysisMissing', () => {
  it('puts every item in its own card with number, title, text and the answers line', () => {
    const { container } = render(<AnalysisMissing items={ITEMS} />)

    const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-falta]'))
    expect(cards).toHaveLength(ITEMS.length)
    cards.forEach((card, index) => {
      expect(card).toHaveClass('rounded-3', 'bg-card', 'shadow-1')
      expect(card).toHaveTextContent(String(index + 1))
      expect(card).toHaveTextContent(ITEMS[index].title)
      expect(card).toHaveTextContent(ITEMS[index].text)
    })
    expect(cards[0]).toHaveTextContent('Responde: Alcance real')
    expect(cards[1]).not.toHaveTextContent('Responde:')
  })

  it('leaves no paragraph outside a card', () => {
    const { container } = render(<AnalysisMissing items={ITEMS} />)

    const loose = Array.from(container.querySelectorAll('p')).filter((paragraph) => !paragraph.closest('[data-falta]'))
    expect(loose).toHaveLength(0)
  })
})
