import type { YoutubeResearch } from '@/api/models/youtube-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { TOPICS_RESEARCH } from '@/pages/youtube/__tests__/utils/topics-fixture'
import { ContentChapter } from '@/pages/youtube/components/chapters/content/content-chapter'

const EMPTY_RESEARCH: YoutubeResearch = {
  ...STUDY_RESEARCH,
  competitors: [],
  videos: [],
  videoTypes: [],
  chapters: { ...YOUTUBE_CHAPTERS, content: { ...YOUTUBE_CHAPTERS.content, construction: [], themes: [], formats: [] } },
}

function findColumns(name: string) {
  return screen.getAllByRole('group', { name })
}

describe('YouTube content chapter', () => {
  it('shows the four parts in order', () => {
    render(<ContentChapter research={STUDY_RESEARCH} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Como são feitos os que rendem',
      'Assuntos',
      'Formatos',
      'Vídeos lidos',
    ])
  })

  it('leaves the themes out of the chapter and of its links when the research has none', () => {
    const { themes: _themes, ...content } = YOUTUBE_CHAPTERS.content
    render(<ContentChapter research={{ ...STUDY_RESEARCH, chapters: { ...YOUTUBE_CHAPTERS, content } }} />)

    expect(screen.queryByRole('region', { name: 'Assuntos' })).not.toBeInTheDocument()
    expect(screen.queryByText('Assuntos')).not.toBeInTheDocument()
  })

  it('keeps Brazil and abroad findings in their own columns', () => {
    render(<ContentChapter research={STUDY_RESEARCH} />)

    expect(within(findColumns('Brasil')[0]!).getByText(/Tela aparece nos primeiros segundos no Brasil/)).toBeInTheDocument()
    expect(within(findColumns('Exterior')[0]!).getByText(/Tela aparece nos primeiros segundos no exterior/)).toBeInTheDocument()
    expect(within(findColumns('Brasil')[1]!).getByText(/Tutorial curto rende mais no Brasil/)).toBeInTheDocument()
  })

  it('shows the theme from the document and opens its evidence', async () => {
    render(<ContentChapter research={STUDY_RESEARCH} />)
    const themes = screen.getByRole('region', { name: 'Assuntos' })

    expect(within(themes).getByText('Gravar sem robô')).toBeInTheDocument()
    await userEvent.click(within(themes).getByRole('button', { name: 'fonte', expanded: false }))

    expect(within(themes).getByRole('button', { name: 'fonte' })).toHaveAttribute('aria-expanded', 'true')
    expect(within(themes).getAllByRole('listitem')).toHaveLength(1)
  })

  it('shows the type and year tables and links the videos read', () => {
    render(<ContentChapter research={STUDY_RESEARCH} />)

    expect(screen.getByRole('region', { name: 'Tipos de vídeo em português' })).toHaveTextContent('Tutorial')
    expect(screen.getByRole('region', { name: 'Tutoriais por ano de publicação' })).toHaveTextContent('2026')
    const thirdParty = screen.getByRole('group', { name: 'Vídeos de terceiros' })
    const thirdPartyLink = within(thirdParty).getByRole('link', { name: 'Como gravar o Google Meet' })
    expect(thirdPartyLink).toHaveAttribute('href', 'https://www.youtube.com/watch?v=third-1')
    expect(thirdPartyLink).toHaveAttribute('target', '_blank')
    const officialLink = screen.getByRole('link', { name: 'Fathom and HubSpot webinar' })
    expect(officialLink).toHaveAttribute('href', 'https://www.youtube.com/watch?v=official-1')
    expect(officialLink).toHaveAttribute('target', '_blank')
  })

  it('links the video behind a finding to YouTube in a new tab', async () => {
    render(<ContentChapter research={STUDY_RESEARCH} />)
    const [abroad] = findColumns('Exterior')

    await userEvent.click(within(abroad!).getByText(/Tela aparece nos primeiros segundos no exterior/))

    const link = within(abroad!).getByRole('link', { name: /Fathom review after one year/ })
    expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=review-1')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('leaves the themes and the third party videos to the topics chapter when the research has topics', () => {
    render(<ContentChapter research={TOPICS_RESEARCH} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Como são feitos os que rendem',
      'Formatos',
      'Vídeos das marcas',
    ])
    expect(screen.queryByRole('region', { name: 'Assuntos' })).not.toBeInTheDocument()
    expect(screen.queryByText('Assuntos')).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Vídeos de terceiros' })).not.toBeInTheDocument()
    const officialLink = screen.getByRole('link', { name: 'Fathom and HubSpot webinar' })
    expect(officialLink).toHaveAttribute('href', 'https://www.youtube.com/watch?v=official-1')
    expect(officialLink).toHaveAttribute('target', '_blank')
  })

  it('counts the tutorials by year from the date of the collection, without losing any year', () => {
    const [video] = STUDY_RESEARCH.videos
    const videos = ['2023-05-01', '2024-05-01', '2025-05-01', '2026-05-01'].map((publishedAt) => ({
      ...video!,
      id: publishedAt,
      publishedAt,
    }))
    render(<ContentChapter research={{ ...STUDY_RESEARCH, videos }} />)

    const table = screen.getByRole('region', { name: 'Tutoriais por ano de publicação' })

    expect(within(table).getAllByRole('rowheader').map((header) => header.textContent)).toEqual([
      'Antes de 2024',
      '2024',
      '2025',
      '2026',
    ])
    expect(within(table).getByRole('row', { name: /Antes de 2024/ })).toHaveTextContent('1 vídeo')
  })

  it('moves the years of the tables when the research was collected in another year', () => {
    const [video] = STUDY_RESEARCH.videos
    const videos = ['2023-05-01', '2024-05-01', '2028-01-10'].map((publishedAt) => ({ ...video!, id: publishedAt, publishedAt }))
    render(<ContentChapter research={{ ...STUDY_RESEARCH, collectedAt: '2028-02-01', videos }} />)

    const table = screen.getByRole('region', { name: 'Tutoriais por ano de publicação' })

    expect(within(table).getAllByRole('rowheader').map((header) => header.textContent)).toEqual(['Antes de 2026', '2028'])
    expect(within(table).getByRole('row', { name: /Antes de 2026/ })).toHaveTextContent('2 vídeos')
    expect(screen.getByRole('region', { name: 'Tipos de vídeo em português' })).toHaveTextContent('De 2027 e 2028')
  })

  it('opens the complete list of third party videos', async () => {
    const [video] = STUDY_RESEARCH.videos
    const videos = Array.from({ length: 6 }, (_, position) => ({ ...video!, id: `v${position}`, title: `Vídeo ${position}` }))
    render(<ContentChapter research={{ ...STUDY_RESEARCH, videos }} />)

    expect(screen.queryByRole('link', { name: 'Vídeo 5' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'ver todos (6)' }))

    expect(within(screen.getByRole('dialog')).getByRole('link', { name: 'Vídeo 5' })).toBeInTheDocument()
  })

  it('writes a plain text for each empty list', () => {
    render(<ContentChapter research={EMPTY_RESEARCH} />)

    expect(screen.getByText(/Assuntos: não achado/)).toBeInTheDocument()
    expect(screen.getByText('Nenhum tipo de vídeo na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Nenhum tutorial com data na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Nenhum canal de concorrente na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Nenhum vídeo de terceiros na pesquisa.')).toBeInTheDocument()
    expect(findColumns('Brasil')[0]).toHaveTextContent('não achado nas páginas abertas')
  })
})
