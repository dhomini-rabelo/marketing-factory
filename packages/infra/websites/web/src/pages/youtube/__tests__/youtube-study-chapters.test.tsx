import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import {
  COMMENT_EVIDENCE,
  COUNT_EVIDENCE,
  PAGE_EVIDENCE,
  STUDY_RESEARCH,
  YOUTUBE_CHAPTERS,
} from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterPart } from '@/pages/youtube/components/study/chapter-part'
import { EvidenceItem } from '@/pages/youtube/components/study/evidence-item'
import { EvidenceTable } from '@/pages/youtube/components/study/evidence-table'

const RESEARCH_ROUTE = `GET ${API_ROUTES.youtube.research('p1')}`
const CHAPTER_NAMES = ['Resumo', 'Mercado', 'Clientes', 'Concorrentes', 'Canal', 'Conteúdo', 'Criadores', 'Oportunidades']

function renderStudyPage() {
  return renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: { body: STUDY_RESEARCH } })
}

function findChapterNav() {
  return screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })
}

function stubScrollIntoView() {
  const scrolledIds: string[] = []
  Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
    scrolledIds.push(this.id)
  }
  return scrolledIds
}

function placeSection(sectionId: string, top: number) {
  const section = document.getElementById(sectionId)!
  section.getBoundingClientRect = () => ({ top, height: 600 }) as DOMRect
}

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

describe('YouTube study base', () => {
  it('lists the eight chapters on the bar with the first one as current', async () => {
    renderStudyPage()

    const buttons = within(await findChapterNav()).getAllByRole('button')

    expect(buttons.map((button) => button.textContent)).toEqual(CHAPTER_NAMES)
    expect(buttons[0]).toHaveAttribute('aria-current', 'true')
    expect(buttons.filter((button) => button.hasAttribute('aria-current'))).toHaveLength(1)
    CHAPTER_NAMES.forEach((name) => expect(screen.getByRole('region', { name })).toBeInTheDocument())
    expect(screen.queryByRole('button', { name: 'Visão geral' })).not.toBeInTheDocument()
  })

  it('marks as current the chapter reached by the scroll', async () => {
    renderStudyPage()
    const nav = await findChapterNav()

    placeSection('resumo', -900)
    placeSection('mercado', -300)
    placeSection('clientes', 40)
    placeSection('concorrentes', 700)
    fireEvent.scroll(window)

    expect(within(nav).getByRole('button', { name: 'Clientes' })).toHaveAttribute('aria-current', 'true')
    expect(within(nav).getByRole('button', { name: 'Resumo' })).not.toHaveAttribute('aria-current')
  })

  it('scrolls to the chapter chosen on the bar', async () => {
    const scrolledIds = stubScrollIntoView()
    const { user } = renderStudyPage()

    await user.click(within(await findChapterNav()).getByRole('button', { name: 'Criadores' }))

    expect(scrolledIds).toEqual(['criadores'])
  })

  it('scrolls to the part chosen on the opening shortcut', async () => {
    const scrolledIds = stubScrollIntoView()
    const user = userEvent.setup()
    render(
      <>
        <ChapterOpening
          opening={YOUTUBE_CHAPTERS.market.opening}
          parts={[
            { id: 'mercado-uso', label: 'Quem usa' },
            { id: 'mercado-regras', label: 'Regras' },
          ]}
        />
        <ChapterPart id="mercado-uso" title="Quem usa">
          uso
        </ChapterPart>
        <ChapterPart id="mercado-regras" title="Regras">
          regras
        </ChapterPart>
      </>,
    )

    await user.click(screen.getByRole('button', { name: 'Regras' }))

    expect(scrolledIds).toEqual(['mercado-regras'])
  })

  it('shows five unknowns on the opening until asked for more', async () => {
    const user = userEvent.setup()
    const unknowns = Array.from({ length: 7 }, (_, position) => ({ item: `Lacuna ${position + 1}`, searchedIn: 'páginas abertas' }))
    render(<ChapterOpening opening={{ ...YOUTUBE_CHAPTERS.market.opening, unknowns }} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(screen.queryByText('Lacuna 6.')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'ver mais 2' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(7)
    expect(screen.getByText('Lacuna 6.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'mostrar menos' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(5)
  })

  it('opens a table row to show its evidence and closes it again', async () => {
    const user = userEvent.setup()
    render(
      <EvidenceTable
        label="Tamanho do mercado"
        columns={['Recorte']}
        rows={[{ id: 'mundo', cells: ['Assistentes de reunião'], evidences: [PAGE_EVIDENCE] }]}
      />,
    )

    expect(screen.queryByText(PAGE_EVIDENCE.text)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'abrir' }))

    expect(screen.getByRole('button', { name: 'fechar' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(PAGE_EVIDENCE.text)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'fechar' }))

    expect(screen.queryByText(PAGE_EVIDENCE.text)).not.toBeInTheDocument()
  })

  it('links the evidence source and dates it', () => {
    const { container } = render(<EvidenceItem evidence={PAGE_EVIDENCE} />)

    expect(screen.getByRole('link', { name: 'Panorama de reuniões' })).toHaveAttribute('href', 'https://example.com/panorama')
    expect(container).toHaveTextContent('publicado em 14/09/2026')
    expect(container).toHaveTextContent('lido em 24/12/2026')
    expect(container).not.toHaveTextContent('Tradução')
  })

  it('shows a count without link and without date, with what was counted', () => {
    const { container } = render(<EvidenceItem evidence={COUNT_EVIDENCE} />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('Amostra desta pesquisa')).toBeInTheDocument()
    expect(container).toHaveTextContent('sem data')
    expect(container).toHaveTextContent(`O que foi contado: ${COUNT_EVIDENCE.method}`)
  })

  it('quotes a literal sentence in another language and translates it', () => {
    const { container } = render(<EvidenceItem evidence={COMMENT_EVIDENCE} />)

    expect(screen.getByText(`"${COMMENT_EVIDENCE.text}"`)).toBeInTheDocument()
    expect(screen.getByText(`Tradução: ${COMMENT_EVIDENCE.translation}`)).toBeInTheDocument()
    expect(container).toHaveTextContent('publicado em 03/2025')
  })

  it('keeps the previous screen for a research without chapters', async () => {
    renderYoutubePage(ADVANCED_PATH)

    expect(await screen.findByRole('button', { name: 'Visão geral' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('navigation', { name: 'Capítulos da pesquisa' })).not.toBeInTheDocument()
  })
})
