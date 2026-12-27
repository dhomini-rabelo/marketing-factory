import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { COMMENT_EVIDENCE, PAGE_EVIDENCE, STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { makeSearchResultVideo, makeTopic, makeTopicVideo, TOPICS } from '@/pages/youtube/__tests__/utils/topics-fixture'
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

function makeJudgedTopic(id: string, performed: number, judged: number) {
  const videos = Array.from({ length: judged }, (_, position) =>
    makeTopicVideo(`${id}-${position}`, { topicId: id, verdict: position < performed ? 'performed' : 'underperformed' }),
  )

  return { topic: makeTopic(id, videos), videos }
}

function buildResearchWithTopics(entries: ReturnType<typeof makeJudgedTopic>[]): YoutubeResearch {
  return {
    ...STUDY_RESEARCH,
    topics: { ...TOPICS, topics: entries.map((entry) => entry.topic), videos: entries.flatMap((entry) => entry.videos) },
  }
}

function findHighlights() {
  return within(screen.getByRole('list', { name: 'Temas que mais renderam' })).getAllByRole('listitem')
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

    expect(screen.getByRole('region', { name: 'Resumo' })).not.toHaveTextContent('páginas abertas e')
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

  it('writes a plain text for each empty list', () => {
    render(<SummaryChapter research={EMPTY_RESEARCH} />)

    expect(screen.getByText('Nenhuma conclusão na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Nada ficou registrado como não coletado.')).toBeInTheDocument()
  })

  it('tells the videos with a full record apart from the ones the topics chapter counts', () => {
    const videos = [
      makeTopicVideo('notes-read', { topicId: 'notas' }),
      makeSearchResultVideo('notes-searched', { topicId: 'notas' }),
    ]
    render(<SummaryChapter research={buildResearchWithTopics([{ topic: makeTopic('notas', videos), videos }])} />)

    expect(screen.getByText('vídeos com ficha completa').parentElement).toHaveTextContent('385')
    expect(screen.getByText('com ficha completa e do assunto, oficiais incluídos')).toBeInTheDocument()
    expect(screen.queryByText('vídeos do tema')).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Resumo' })).toHaveTextContent(
      'O capítulo Temas conta 2 vídeos, sem os dos canais oficiais. Desses, 1 só apareceu no resultado da busca, sem a ficha completa.',
    )
  })

  it('keeps the usual reading labels when the research has no topics', () => {
    render(<SummaryChapter research={STUDY_RESEARCH} />)

    expect(screen.getByText('vídeos do tema')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Resumo' })).not.toHaveTextContent('O capítulo Temas conta')
  })

  it('opens with what the created content shows when the research has topics', () => {
    render(<SummaryChapter research={buildResearchWithTopics([makeJudgedTopic('notas', 2, 5)])} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'O que o conteúdo criado mostra',
      'Conclusões',
      'O que foi lido',
    ])
  })

  it('leaves the content part out of the chapter and of its links without topics', () => {
    render(<SummaryChapter research={STUDY_RESEARCH} />)

    expect(screen.queryByText('O que o conteúdo criado mostra')).not.toBeInTheDocument()
  })

  it('ranks up to five topics with five judged videos or more by how many performed', () => {
    const entries = [
      makeJudgedTopic('um', 1, 5),
      makeJudgedTopic('poucos', 4, 4),
      makeJudgedTopic('seis', 6, 8),
      makeJudgedTopic('nenhum', 0, 9),
      makeJudgedTopic('cinco', 5, 7),
      makeJudgedTopic('quatro', 4, 5),
      makeJudgedTopic('três', 3, 5),
      makeJudgedTopic('dois', 2, 5),
    ]
    render(<SummaryChapter research={buildResearchWithTopics(entries)} />)

    const highlights = findHighlights()

    expect(highlights.map((highlight) => highlight.querySelector('p')?.textContent)).toEqual([
      'Tema seis',
      'Tema cinco',
      'Tema quatro',
      'Tema três',
      'Tema dois',
    ])
    expect(highlights[0]).toHaveTextContent('6 de 8 renderam')
  })

  it('links the best video of each topic to YouTube in a new tab with its numbers', () => {
    const videos = [
      makeTopicVideo('fraco', { timesChannelMedian: 3.5 }),
      makeTopicVideo('melhor', { timesChannelMedian: 12, views: 90000, viewsPerSubscriber: 2.5 }),
      ...['a', 'b', 'c'].map((id) => makeTopicVideo(id, { verdict: 'underperformed', timesChannelMedian: 20 })),
    ]
    render(<SummaryChapter research={buildResearchWithTopics([{ topic: makeTopic('notas', videos), videos }])} />)

    const [highlight] = findHighlights()
    const link = within(highlight!).getByRole('link')

    expect(link).toHaveTextContent('Vídeo melhor')
    expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=melhor')
    expect(link).toHaveAttribute('target', '_blank')
    expect(highlight).toHaveTextContent('2 de 5 renderam')
    expect(highlight).toHaveTextContent('Canal melhor')
    expect(highlight).toHaveTextContent('90.000 visualizações')
    expect(highlight).toHaveTextContent('12 vezes o normal do canal')
    expect(highlight).toHaveTextContent('2,5 por inscrito')
  })

  it('says why the best video has no comparison with its channel', () => {
    const videos = Array.from({ length: 5 }, (_, position) =>
      makeTopicVideo(`sem-${position}`, { timesChannelMedian: null, viewsPerSubscriber: null }),
    )
    render(<SummaryChapter research={buildResearchWithTopics([{ topic: makeTopic('notas', videos), videos }])} />)

    const [highlight] = findHighlights()

    expect(within(highlight!).getByTitle('Canal sem lista de vídeos coletada')).toHaveTextContent('não medido')
    expect(highlight).not.toHaveTextContent('por inscrito')
  })

  it('scrolls to the topics chapter from the content part', async () => {
    const scrolledIds = stubScrollIntoView()
    render(
      <>
        <SummaryChapter research={buildResearchWithTopics([makeJudgedTopic('notas', 2, 5)])} />
        <section id={CHAPTERS.topics.anchor} />
      </>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'ver todos os temas' }))

    expect(scrolledIds).toEqual([CHAPTERS.topics.anchor])
  })

  it('writes a plain text when no topic has enough videos to compare', () => {
    render(<SummaryChapter research={buildResearchWithTopics([makeJudgedTopic('notas', 4, 4)])} />)

    expect(screen.getByText('Nenhum tema tem 5 vídeos ou mais para comparar e algum que rendeu.')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Temas que mais renderam' })).not.toBeInTheDocument()
  })

  it('links the video behind a conclusion to YouTube in a new tab', async () => {
    const summary = {
      ...YOUTUBE_CHAPTERS.summary,
      conclusions: [{ ...firstConclusion!, evidences: [{ ...COMMENT_EVIDENCE, chapterId: 'content' as const }] }],
    }
    render(<SummaryChapter research={{ ...STUDY_RESEARCH, chapters: { ...YOUTUBE_CHAPTERS, summary } }} />)
    const [conclusion] = findConclusions()

    await userEvent.click(within(conclusion!).getByRole('button', { name: /1 evidência/ }))

    const link = within(conclusion!).getByRole('link', { name: 'Fathom review after one year' })
    expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=review-1')
    expect(link).toHaveAttribute('target', '_blank')
  })
})
