import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ChapterFrame } from '@/layout/components/research/chapter-frame'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterOpeningCard } from '@/layout/components/research/chapter-opening-card'
import { ChapterSection } from '@/layout/components/research/chapter-section'

const CHAPTER = { anchor: 'precos', label: 'Preços' }

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

describe('Chapter pieces without markets', () => {
  it('frames a chapter with its anchor and title', () => {
    render(<ChapterFrame chapter={CHAPTER}>conteúdo</ChapterFrame>)

    const region = screen.getByRole('region', { name: 'Preços' })
    expect(region).toHaveAttribute('id', 'precos')
    expect(within(region).getByRole('heading', { level: 2, name: 'Preços' })).toBeInTheDocument()
    expect(within(region).getByText('conteúdo')).toBeInTheDocument()
  })

  it('puts the question, the answer and what is unknown on the opening card', () => {
    render(
      <ChapterOpeningCard question="Quanto custa?" unknowns={[{ item: 'Desconto anual', searchedIn: 'site oficial' }]}>
        <p>A partir de 10 euros.</p>
      </ChapterOpeningCard>,
    )

    expect(screen.getByText('Quanto custa?')).toBeInTheDocument()
    expect(screen.getByText('A partir de 10 euros.')).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent('Desconto anual. Procurado em: site oficial.')
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('says only what is unknown when there is no place searched', () => {
    render(
      <ChapterOpeningCard question="Quanto custa?" unknowns={[{ item: 'Desconto anual', searchedIn: null }]}>
        resposta
      </ChapterOpeningCard>,
    )

    expect(screen.getByRole('listitem').textContent).toBe('Desconto anual.')
    expect(screen.queryByText(/Procurado em/)).not.toBeInTheDocument()
  })

  it('hides the unknowns block when nothing is unknown', () => {
    render(
      <ChapterOpeningCard question="Quanto custa?" unknowns={[]}>
        resposta
      </ChapterOpeningCard>,
    )

    expect(screen.queryByText('O que não se sabe')).not.toBeInTheDocument()
  })

  it('scrolls to the part chosen on the opening card', async () => {
    const scrolledIds: string[] = []
    Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
      scrolledIds.push(this.id)
    }
    const user = userEvent.setup()
    render(
      <>
        <ChapterOpeningCard question="Quanto custa?" unknowns={[]} parts={[{ id: 'planos', label: 'Planos' }]}>
          resposta
        </ChapterOpeningCard>
        <div id="planos">tabela</div>
      </>,
    )

    await user.click(within(screen.getByRole('navigation', { name: 'Partes: Quanto custa?' })).getByRole('button', { name: 'Planos' }))

    expect(scrolledIds).toEqual(['planos'])
  })

  it('keeps the certainty between the answers and the unknowns of a market opening', () => {
    render(
      <ChapterSection
        chapterId="prices"
        scope={{
          chapters: { prices: CHAPTER },
          markets: { home: { key: 'home', label: 'Brasil' }, abroad: { key: 'abroad', label: 'Exterior' } },
        }}
      >
        <ChapterOpening
          opening={{
            question: 'Quanto custa?',
            answers: { home: 'Pouco', abroad: 'Muito' },
            certainty: 'medium',
            certaintyReason: 'Duas fontes.',
            unknowns: [{ item: 'Desconto anual', searchedIn: 'site oficial' }],
          }}
          parts={[{ id: 'planos', label: 'Planos' }]}
        />
      </ChapterSection>,
    )

    expect(screen.getByRole('region', { name: 'Preços' }).textContent).toBe(
      'PreçosQuanto custa?BrasilPoucoExteriorMuitoCerteza média. Duas fontes.O que não se sabeDesconto anual. Procurado em: site oficial.Planos',
    )
  })
})
