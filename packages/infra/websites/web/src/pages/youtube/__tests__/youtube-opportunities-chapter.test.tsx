import type { YoutubeResearch } from '@/api/models/youtube-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { OpportunitiesChapter } from '@/pages/youtube/components/chapters/opportunities/opportunities-chapter'

const { opportunities } = YOUTUBE_CHAPTERS
const [crossRow] = opportunities.crossReading
const [space] = opportunities.spaces

function buildResearch(changes: Partial<typeof opportunities>): YoutubeResearch {
  return { ...STUDY_RESEARCH, chapters: { ...YOUTUBE_CHAPTERS, opportunities: { ...opportunities, ...changes } } }
}

describe('YouTube opportunities chapter', () => {
  it('shows the two parts in order', () => {
    render(<OpportunitiesChapter research={STUDY_RESEARCH} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Leitura cruzada',
      'Espaços do mercado',
    ])
  })

  it('keeps Brazil and abroad rows in their own tables', () => {
    const abroadRow = { ...crossRow!, id: 'fora', pain: 'Robô entra sem pedir', market: 'abroad' as const }
    render(<OpportunitiesChapter research={buildResearch({ crossReading: [crossRow!, abroadRow] })} />)

    const brazil = screen.getByRole('region', { name: 'Leitura cruzada Brasil' })
    expect(brazil).toHaveTextContent('Constrangimento com o robô')
    expect(brazil).not.toHaveTextContent('Robô entra sem pedir')
    expect(screen.getByRole('region', { name: 'Leitura cruzada Exterior' })).toHaveTextContent('Robô entra sem pedir')
  })

  it('opens a row with the evidence of each side and its limits', async () => {
    render(<OpportunitiesChapter research={STUDY_RESEARCH} />)
    const table = screen.getByRole('region', { name: 'Leitura cruzada Brasil' })

    await userEvent.click(within(table).getByRole('button', { name: 'fonte', expanded: false }))

    expect(within(table).getByRole('button', { name: 'fonte' })).toHaveAttribute('aria-expanded', 'true')

    const customers = within(table).getByRole('group', { name: 'Cliente diz' })
    expect(within(customers).getByRole('link')).toHaveAttribute('href', 'https://example.com/panorama')
    expect(within(within(table).getByRole('group', { name: 'Conteúdo' })).queryByRole('link')).not.toBeInTheDocument()
    expect(table).toHaveTextContent('O que indica: A dor é pouco atendida em vídeo')
    expect(table).toHaveTextContent('O que não prova: Não mede quantas pessoas sentem a dor')
  })

  it('shows the proof, counterproof and certainty of a space', async () => {
    render(<OpportunitiesChapter research={STUDY_RESEARCH} />)
    const card = screen.getByRole('article', { name: 'Consentimento de gravação em português' })

    expect(card).toHaveTextContent('falta conteúdo')
    expect(card).toHaveTextContent('Há comentários pedindo orientação')
    expect(card).toHaveTextContent('Nenhum vídeo contrário achado nas buscas feitas')
    expect(card).toHaveTextContent('baixa · São poucos comentários.')
    await userEvent.click(within(card).getByText('ver 1 evidência'))

    expect(within(card).getByRole('group')).toHaveAttribute('open')
    expect(within(card).getByRole('link')).toHaveAttribute('href', 'https://example.com/panorama')
  })

  it('shows five spaces and the rest on demand', async () => {
    const spaces = Array.from({ length: 6 }, (_, position) => ({ ...space!, id: `space-${position}` }))
    render(<OpportunitiesChapter research={buildResearch({ spaces })} />)

    expect(screen.getAllByRole('article')).toHaveLength(5)
    await userEvent.click(screen.getByRole('button', { name: 'ver mais 1' }))

    expect(screen.getAllByRole('article')).toHaveLength(6)
  })

  it('writes a plain text for each empty list', () => {
    render(<OpportunitiesChapter research={buildResearch({ crossReading: [], spaces: [] })} />)

    expect(screen.getByText('Brasil: nenhuma leitura cruzada na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Exterior: nenhuma leitura cruzada na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Nenhum espaço do mercado na pesquisa.')).toBeInTheDocument()
  })
})
