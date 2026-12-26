import type { YoutubeResearch } from '@/api/models/youtube-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { MarketChapter } from '@/pages/youtube/components/chapters/market/market-chapter'

const EMPTY_RESEARCH: YoutubeResearch = {
  ...STUDY_RESEARCH,
  chapters: {
    ...YOUTUBE_CHAPTERS,
    market: { ...YOUTUBE_CHAPTERS.market, usage: [], sizes: [], alternatives: [], rules: [] },
  },
}

function findTable(name: string) {
  return screen.getByRole('region', { name })
}

describe('YouTube market chapter', () => {
  it('shows the four parts in order', () => {
    render(<MarketChapter research={STUDY_RESEARCH} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Quem usa',
      'Tamanho e crescimento',
      'No lugar de uma ferramenta',
      'Regras',
    ])
  })

  it('shows the values from the document in each table', () => {
    render(<MarketChapter research={STUDY_RESEARCH} />)

    const sizes = findTable('Tamanho e crescimento')
    expect(sizes).toHaveTextContent('Assistentes de reunião no mundo')
    expect(sizes).toHaveTextContent('US$ 3,2 bilhões')
    expect(sizes).toHaveTextContent('US$ 9 bilhões em 2030')
    expect(sizes).toHaveTextContent('23% ao ano')
    const alternatives = findTable('No lugar de uma ferramenta')
    expect(alternatives).toHaveTextContent('Anotação manual')
    expect(alternatives).toHaveTextContent('depende de quem anota')
  })

  it('keeps Brazil and abroad usage findings in their own columns', () => {
    render(<MarketChapter research={STUDY_RESEARCH} />)
    const brazil = screen.getByRole('group', { name: 'Brasil' })
    const abroad = screen.getByRole('group', { name: 'Exterior' })

    expect(within(brazil).getByText('Times gravam reuniões no Brasil')).toBeInTheDocument()
    expect(within(brazil).queryByText('Times gravam reuniões no exterior')).not.toBeInTheDocument()
    expect(within(abroad).getByText('Times gravam reuniões no exterior')).toBeInTheDocument()
    expect(within(abroad).queryByText('Times gravam reuniões no Brasil')).not.toBeInTheDocument()
  })

  it('separates the rules by subject and says where each one applies', () => {
    render(<MarketChapter research={STUDY_RESEARCH} />)

    const recording = within(findTable('Gravação de reunião'))
    expect(recording.getByRole('cell', { name: 'Quem participa precisa saber da gravação' })).toBeInTheDocument()
    expect(recording.getByRole('cell', { name: 'lei' })).toBeInTheDocument()
    expect(recording.getByRole('cell', { name: 'Brasil' })).toBeInTheDocument()
    const advertising = within(findTable('Publicidade com criadores'))
    expect(advertising.getByRole('cell', { name: 'Vídeo pago precisa ser identificado' })).toBeInTheDocument()
    expect(advertising.getByRole('cell', { name: 'guia oficial' })).toBeInTheDocument()
    expect(advertising.getByRole('cell', { name: 'Exterior' })).toBeInTheDocument()
  })

  it('opens the evidence of a finding and of a table row with its link', async () => {
    render(<MarketChapter research={STUDY_RESEARCH} />)
    const brazil = within(screen.getByRole('group', { name: 'Brasil' }))
    const sizes = within(findTable('Tamanho e crescimento'))

    expect(brazil.getByText('Panorama de reuniões')).not.toBeVisible()
    await userEvent.click(brazil.getByText('Times gravam reuniões no Brasil'))
    await userEvent.click(sizes.getByRole('button', { name: 'fonte', expanded: false }))

    expect(brazil.getByRole('link', { name: 'Panorama de reuniões' })).toBeVisible()
    expect(brazil.getByRole('link', { name: 'Panorama de reuniões' })).toHaveAttribute('href', 'https://example.com/panorama')
    expect(sizes.getByRole('button', { name: 'fonte' })).toHaveAttribute('aria-expanded', 'true')
    expect(sizes.getByRole('link', { name: 'Fathom review after one year' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=review-1',
    )
  })

  it('writes a plain text for each empty list', () => {
    render(<MarketChapter research={EMPTY_RESEARCH} />)

    expect(screen.getByRole('group', { name: 'Brasil' })).toHaveTextContent('não achado nas páginas abertas')
    expect(screen.getByRole('group', { name: 'Exterior' })).toHaveTextContent('não achado nas páginas abertas')
    expect(screen.getByText('Tamanho e crescimento: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('No lugar de uma ferramenta: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Gravação de reunião: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Publicidade com criadores: não achado nas páginas abertas')).toBeInTheDocument()
  })
})
