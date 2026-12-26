import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import type { ResearchConclusion, ResearchFinding, ResearchOpening } from '@/api/models/research'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { ConclusionList } from '@/layout/components/research/conclusion-list'
import { FindingPair } from '@/layout/components/research/finding-pair'
import { ResearchDocument } from '@/layout/components/research/research-document'
import type { ResearchScope } from '@/layout/utils/research/research-scope'

type ChapterId = 'summary' | 'demand' | 'buyers' | 'rivals'

const SCOPE: ResearchScope<ChapterId> = {
  chapters: {
    summary: { anchor: 'sintese', label: 'Síntese' },
    demand: { anchor: 'procura', label: 'Procura' },
    buyers: { anchor: 'compradores', label: 'Compradores' },
    rivals: { anchor: 'rivais', label: 'Rivais' },
  },
  markets: { home: { key: 'home', label: 'Portugal' }, abroad: { key: 'abroad', label: 'Fora de Portugal' } },
}

const OPENING: ResearchOpening<'home' | 'abroad'> = {
  question: 'Quem compra pão pela internet?',
  answers: { home: 'Famílias do Porto', abroad: 'Lojas de Madri' },
  certainty: 'medium',
  certaintyReason: 'Duas fontes.',
  unknowns: [],
}

const HOME_FINDING: ResearchFinding<'home' | 'abroad'> = {
  id: 'entrega',
  tag: null,
  title: 'Querem entrega cedo',
  reach: null,
  market: 'home',
  certainty: 'high',
  counterpoint: null,
  evidences: [],
}

const CONCLUSION: ResearchConclusion<'home' | 'abroad', ChapterId> = {
  id: 'horario',
  text: 'O horário decide a compra',
  markets: ['home', 'abroad'],
  certainty: 'low',
  evidences: [
    {
      chapterId: 'buyers',
      kind: 'page',
      text: 'Entrega antes das oito',
      isLiteral: false,
      language: 'pt',
      translation: null,
      sourceName: 'Associação de padeiros',
      url: null,
      method: null,
      publishedAt: null,
      readAt: '2026-12-20',
      market: 'home',
      isInterested: false,
      warnings: [],
    },
  ],
}

function renderDocument() {
  render(
    <ResearchDocument chapters={Object.values(SCOPE.chapters)} barContent={<span>Coletada hoje</span>}>
      <ChapterSection chapterId="summary" scope={SCOPE}>
        <ChapterOpening opening={OPENING} />
        <ConclusionList conclusions={[CONCLUSION]} />
      </ChapterSection>
      <ChapterSection chapterId="demand" scope={SCOPE}>
        <FindingPair findings={[HOME_FINDING, { ...HOME_FINDING, id: 'preco', title: 'Comparam preço', market: 'unstated' }]} />
      </ChapterSection>
      <ChapterSection chapterId="buyers" scope={SCOPE}>
        compradores
      </ChapterSection>
      <ChapterSection chapterId="rivals" scope={SCOPE}>
        rivais
      </ChapterSection>
    </ResearchDocument>,
  )
}

function stubScrollIntoView() {
  const scrolledIds: string[] = []
  Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
    scrolledIds.push(this.id)
  }
  return scrolledIds
}

function chapterNav() {
  return screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })
}

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

describe('Research document with its own chapters and markets', () => {
  it('lists the given chapters on the bar and follows the scroll', () => {
    renderDocument()

    const buttons = within(chapterNav()).getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual(['Síntese', 'Procura', 'Compradores', 'Rivais'])
    expect(buttons[0]).toHaveAttribute('aria-current', 'true')

    const tops: Record<string, number> = { sintese: -600, procura: 40, compradores: 700, rivais: 1300 }
    Object.entries(tops).forEach(([anchor, top]) => {
      document.getElementById(anchor)!.getBoundingClientRect = () => ({ top, height: 600 }) as DOMRect
    })
    fireEvent.scroll(window)

    expect(within(chapterNav()).getByRole('button', { name: 'Procura' })).toHaveAttribute('aria-current', 'true')
  })

  it('scrolls to the chapter chosen on the bar', async () => {
    const scrolledIds = stubScrollIntoView()
    const user = userEvent.setup()
    renderDocument()

    await user.click(within(chapterNav()).getByRole('button', { name: 'Rivais' }))

    expect(scrolledIds).toEqual(['rivais'])
  })

  it('answers the opening for the given home market and abroad', () => {
    renderDocument()

    const summary = within(screen.getByRole('region', { name: 'Síntese' }))
    expect(summary.getByText(OPENING.question)).toBeInTheDocument()
    expect(summary.getByText('Portugal')).toBeInTheDocument()
    expect(summary.getByText('Famílias do Porto')).toBeInTheDocument()
    expect(summary.getByText('Fora de Portugal')).toBeInTheDocument()
    expect(summary.getByText('Lojas de Madri')).toBeInTheDocument()
    expect(screen.queryByText('Brasil')).not.toBeInTheDocument()
  })

  it('splits findings between the home market and the rest', () => {
    renderDocument()

    expect(within(screen.getByRole('group', { name: 'Portugal' })).getByText('Querem entrega cedo')).toBeInTheDocument()
    const others = screen.getByRole('group', { name: 'Fora de Portugal e país não informado' })
    expect(within(others).getByText('Comparam preço')).toBeInTheDocument()
  })

  it('links a conclusion to the chapter of its evidence', async () => {
    const scrolledIds = stubScrollIntoView()
    const user = userEvent.setup()
    renderDocument()

    const conclusions = within(screen.getByRole('list', { name: 'Conclusões' }))
    expect(conclusions.getByText('Portugal e Fora de Portugal')).toBeInTheDocument()

    await user.click(conclusions.getByRole('button', { name: 'Compradores' }))

    expect(scrolledIds).toEqual(['compradores'])
  })
})
