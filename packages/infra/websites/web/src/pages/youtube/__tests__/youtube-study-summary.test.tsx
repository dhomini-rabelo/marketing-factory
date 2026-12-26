import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { PAGE_EVIDENCE, STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { CompetitorsChapter } from '@/pages/youtube/components/chapters/competitors/competitors-chapter'
import { SummaryChapter } from '@/pages/youtube/components/chapters/summary/summary-chapter'
import { CHAPTERS } from '@/pages/youtube/utils/chapters'

const EMPTY_RESEARCH: YoutubeResearch = {
  ...STUDY_RESEARCH,
  chapters: {
    ...YOUTUBE_CHAPTERS,
    summary: {
      ...YOUTUBE_CHAPTERS.summary,
      conclusions: [],
      reading: { ...YOUTUBE_CHAPTERS.summary.reading, notCollected: [] },
    },
  },
}

const [firstConclusion] = YOUTUBE_CHAPTERS.summary.conclusions

const COMPETITORS_CONCLUSION_RESEARCH: YoutubeResearch = {
  ...STUDY_RESEARCH,
  chapters: {
    ...YOUTUBE_CHAPTERS,
    summary: { ...YOUTUBE_CHAPTERS.summary, conclusions: [{ ...firstConclusion!, evidences: [{ ...PAGE_EVIDENCE, chapterId: 'competitors' }] }] },
  },
}

function findConclusions() {
  return within(screen.getByRole('list', { name: 'Conclusões' })).getAllByRole('listitem')
}

function stubScrollIntoView() {
  const scrolledIds: string[] = []
  Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
    scrolledIds.push(this.id)
  }
  return scrolledIds
}

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

describe('YouTube summary chapter', () => {
  it('shows the two parts in order', () => {
    render(<SummaryChapter research={STUDY_RESEARCH} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Conclusões',
      'O que foi lido',
    ])
  })

  it('shows each conclusion with the market it belongs to', () => {
    render(<SummaryChapter research={STUDY_RESEARCH} />)

    const [brazil, abroad] = findConclusions()

    expect(brazil).toHaveTextContent('Gravar reunião já é hábito no Brasil')
    expect(within(brazil!).getByText('Brasil')).toBeInTheDocument()
    expect(brazil).toHaveTextContent('certeza alta')
    expect(abroad).toHaveTextContent('O robô na sala incomoda no exterior')
    expect(within(abroad!).getByText('Exterior')).toBeInTheDocument()
  })

  it('shows the reading numbers from the document', () => {
    render(<SummaryChapter research={STUDY_RESEARCH} />)

    expect(screen.getByRole('region', { name: 'Resumo' })).toHaveTextContent(/27\s*páginas abertas e 24 buscas na web/)
    expect(screen.getByText('vídeos lidos').parentElement).toHaveTextContent('385')
    expect(screen.getByText('comentários analisados').parentElement).toHaveTextContent('642')
    expect(screen.getByRole('list', { name: 'Não coletado' })).toHaveTextContent(
      'Transcrições dos canais oficiais: nenhum vídeo tem transcrição',
    )
  })

  it('opens the evidence of a conclusion with its link', async () => {
    render(<SummaryChapter research={STUDY_RESEARCH} />)
    const [conclusion] = findConclusions()
    const toggle = within(conclusion!).getByRole('button', { name: /1 evidência/ })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(within(conclusion!).getByRole('link', { name: 'Panorama de reuniões' })).toHaveAttribute(
      'href',
      'https://example.com/panorama',
    )
  })

  it('scrolls to the chapter that supports a conclusion', async () => {
    const scrolledIds = stubScrollIntoView()
    render(
      <>
        <SummaryChapter research={COMPETITORS_CONCLUSION_RESEARCH} />
        <CompetitorsChapter research={COMPETITORS_CONCLUSION_RESEARCH} />
      </>,
    )
    const [conclusion] = findConclusions()

    await userEvent.click(within(conclusion!).getByRole('button', { name: CHAPTERS.competitors.label }))

    expect(scrolledIds).toEqual([CHAPTERS.competitors.anchor])
  })

  it('points to Início, without a button, for a chapter that left this screen', () => {
    render(<SummaryChapter research={STUDY_RESEARCH} />)
    const [market, customers] = findConclusions()

    expect(within(market!).getByText('Mercado, em Início')).toBeInTheDocument()
    expect(within(customers!).getByText('Clientes, em Início')).toBeInTheDocument()
    expect(within(market!).queryByRole('button', { name: /Mercado/ })).not.toBeInTheDocument()
    expect(within(customers!).queryByRole('button', { name: /Clientes/ })).not.toBeInTheDocument()
  })

  it('writes a plain text for each empty list', () => {
    render(<SummaryChapter research={EMPTY_RESEARCH} />)

    expect(screen.getByText('Nenhuma conclusão na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Nada ficou registrado como não coletado.')).toBeInTheDocument()
  })
})
