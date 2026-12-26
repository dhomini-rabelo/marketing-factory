import type { YoutubeResearch } from '@/api/models/youtube-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { ChannelChapter } from '@/pages/youtube/components/chapters/channel/channel-chapter'
import { OCCUPANT_LABELS } from '@/pages/youtube/utils/youtube-labels'

const [SEARCH] = STUDY_RESEARCH.searches
const [RESULT] = SEARCH!.results

function buildSearch(term: string, language: 'pt' | 'en', occupant: 'creator' | 'official') {
  return { ...SEARCH!, term, language, results: [{ ...RESULT!, title: `Primeiro de ${term}`, occupant }] }
}

const MANY_SEARCHES: YoutubeResearch = {
  ...STUDY_RESEARCH,
  searches: [
    buildSearch('meeting recorder', 'en', 'official'),
    ...Array.from({ length: 5 }, (_, position) => buildSearch(`busca ${position + 1}`, 'pt', 'creator')),
  ],
  suggestions: Array.from({ length: 6 }, (_, position) => ({
    term: `termo ${position + 1}`,
    language: 'pt' as const,
    items: Array.from({ length: 5 }, (__, item) => `termo ${position + 1} item ${item + 1}`),
  })),
}

const EMPTY_RESEARCH: YoutubeResearch = {
  ...STUDY_RESEARCH,
  searches: [],
  suggestions: [],
  chapters: {
    ...YOUTUBE_CHAPTERS,
    channel: { ...YOUTUBE_CHAPTERS.channel, influence: [], measures: [], searchOccupation: [], cases: [] },
  },
}

function findColumns(name: string) {
  return screen.getAllByRole('group', { name })
}

function findTable(name: string) {
  return screen.getByRole('region', { name })
}

function findOccupantCounts(occupant: keyof typeof OCCUPANT_LABELS) {
  const table = screen.getByRole('table', { name: 'Quem ocupa as buscas' })
  const row = within(table).getByRole('row', { name: new RegExp(`^${OCCUPANT_LABELS[occupant]}`) })
  return within(row).getAllByRole('cell').map((cell) => cell.textContent)
}

describe('YouTube channel chapter', () => {
  it('shows the four parts in order', () => {
    render(<ChannelChapter research={STUDY_RESEARCH} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Peso na escolha',
      'O que os estudos medem',
      'Quem ocupa a busca',
      'Casos de software',
    ])
  })

  it('shows the values from the document in each table', () => {
    render(<ChannelChapter research={STUDY_RESEARCH} />)

    const measures = findTable('O que os estudos medem')
    expect(measures).toHaveTextContent('O YouTube aparece em 8,75% das citações')
    expect(measures).toHaveTextContent('Profound')
    expect(measures).toHaveTextContent('Não mede o Brasil')
    const cases = findTable('Casos de software')
    expect(cases).toHaveTextContent('Loom')
    expect(cases).toHaveTextContent('cadastros vindos de tutoriais')
    expect(within(cases).getByRole('cell', { name: 'sim' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Como gravar o Google Meet' })).toHaveAttribute(
      'href',
      expect.stringContaining('third-1'),
    )
  })

  it('keeps Brazil and abroad findings in their own columns', () => {
    render(<ChannelChapter research={STUDY_RESEARCH} />)

    expect(within(findColumns('Brasil')[0]!).getByText('Vídeo pesa na escolha no Brasil')).toBeInTheDocument()
    expect(within(findColumns('Exterior')[0]!).getByText('Vídeo pesa na escolha no exterior')).toBeInTheDocument()
    expect(within(findColumns('Brasil')[1]!).getByText('Vídeo em inglês ocupa o topo no Brasil')).toBeInTheDocument()
    expect(within(findColumns('Exterior')[1]!).getByText('Vídeo em inglês ocupa o topo no exterior')).toBeInTheDocument()
  })

  it('counts who occupies the searches of each language in its own column', () => {
    render(<ChannelChapter research={MANY_SEARCHES} />)

    expect(findOccupantCounts('creator')).toEqual(['5', '0'])
    expect(findOccupantCounts('official')).toEqual(['0', '1'])
  })

  it('opens the evidence of a table row with its link', async () => {
    render(<ChannelChapter research={STUDY_RESEARCH} />)
    const measures = within(findTable('O que os estudos medem'))

    await userEvent.click(measures.getByRole('button', { name: 'fonte', expanded: false }))

    expect(measures.getByRole('button', { name: 'fonte' })).toHaveAttribute('aria-expanded', 'true')
    expect(measures.getByRole('link', { name: 'Fathom review after one year' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=review-1',
    )
  })

  it('opens every search in a dialog, with the ones in Portuguese first', async () => {
    render(<ChannelChapter research={MANY_SEARCHES} />)

    expect(screen.queryByRole('link', { name: 'Primeiro de meeting recorder' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'ver todas as 6 buscas' }))

    const dialog = within(screen.getByRole('dialog'))
    expect(dialog.getByRole('link', { name: 'Primeiro de meeting recorder' })).toBeInTheDocument()
    expect(dialog.getAllByRole('link')).toHaveLength(6)
  })

  it('names a single search in the singular', () => {
    render(<ChannelChapter research={{ ...STUDY_RESEARCH, searches: MANY_SEARCHES.searches.slice(0, 1) }} />)

    expect(screen.getByRole('button', { name: 'ver a busca' })).toBeInTheDocument()
  })

  it('opens the complete list of completed terms in a dialog', async () => {
    render(<ChannelChapter research={MANY_SEARCHES} />)

    expect(screen.queryByText('termo 6 item 5')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'ver a lista completa (30)' }))

    expect(within(screen.getByRole('dialog')).getByText('termo 6 item 5')).toBeInTheDocument()
  })

  it('writes a plain text for each empty list', () => {
    render(<ChannelChapter research={EMPTY_RESEARCH} />)

    for (const column of [...findColumns('Brasil'), ...findColumns('Exterior')]) {
      expect(column).toHaveTextContent('não achado nas páginas abertas')
    }
    expect(screen.getByText('O que os estudos medem: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Casos de software: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Nenhuma busca na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Nenhum termo coletado na pesquisa.')).toBeInTheDocument()
  })
})
