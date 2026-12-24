import type { YoutubeResearch } from '@/api/models/youtube-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { CreatorsChapter } from '@/pages/youtube/components/chapters/creators/creators-chapter'

const EMPTY_RESEARCH: YoutubeResearch = {
  ...STUDY_RESEARCH,
  videos: [],
  creators: [],
  chapters: { ...YOUTUBE_CHAPTERS, creators: { ...YOUTUBE_CHAPTERS.creators, types: [], earnings: [], payments: [] } },
}

const [creator] = STUDY_RESEARCH.creators
const [video] = STUDY_RESEARCH.videos

function findColumns(name: string) {
  return screen.getAllByRole('group', { name })
}

describe('YouTube creators chapter', () => {
  it('shows the four parts in order', () => {
    render(<CreatorsChapter research={STUDY_RESEARCH} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Quem são',
      'Como ganham',
      'Quanto se paga',
      'Todos os criadores',
    ])
  })

  it('keeps Brazil and abroad findings in their own columns', () => {
    render(<CreatorsChapter research={STUDY_RESEARCH} />)

    expect(within(findColumns('Brasil')[0]!).getByText(/Canal de tutorial no Brasil/)).toBeInTheDocument()
    expect(within(findColumns('Exterior')[0]!).getByText(/Canal de tutorial no exterior/)).toBeInTheDocument()
    expect(within(findColumns('Brasil')[1]!).getByText(/Comissão por assinatura no Brasil/)).toBeInTheDocument()
  })

  it('counts the creators of the research', () => {
    const creators = [{ ...creator!, subscribers: 1500, type: 'education' as const, country: 'Brasil' }]
    render(<CreatorsChapter research={{ ...STUDY_RESEARCH, creators }} />)

    expect(screen.getByRole('group', { name: 'Inscritos' })).toHaveTextContent('0 de 1 canais sem inscritos conferidos')
    expect(screen.getByRole('group', { name: 'Tipo de criador' })).toHaveTextContent('Educação')
    expect(screen.getByRole('group', { name: 'País' })).toHaveTextContent('conhecido em só 1 de 1 canais')
  })

  it('shows the payment from the document and opens its evidence', async () => {
    render(<CreatorsChapter research={STUDY_RESEARCH} />)
    const payments = screen.getByRole('region', { name: 'Quanto se paga' })

    expect(within(payments).getByText('15% por venda')).toBeInTheDocument()
    await userEvent.click(within(payments).getByRole('button', { name: 'abrir' }))

    expect(within(payments).getByRole('button', { name: 'fechar' })).toHaveAttribute('aria-expanded', 'true')
    expect(within(payments).getAllByRole('listitem')).toHaveLength(1)
  })

  it('links the sponsored videos of each payer', () => {
    const videos = [{ ...video!, commercialSignal: 'sponsored' as const, language: 'pt' as const, mainBrand: 'Fathom' }]
    render(<CreatorsChapter research={{ ...STUDY_RESEARCH, videos }} />)
    const sponsorship = screen.getByRole('region', { name: 'Publicidade em português' })

    expect(within(sponsorship).getByText('Fathom')).toBeInTheDocument()
    expect(within(sponsorship).getByRole('link', { name: video!.title })).toHaveAttribute(
      'href',
      expect.stringContaining(video!.id),
    )
  })

  it('separates the languages and groups by who paid, not by the brand of the video', () => {
    const paid = { ...video!, commercialSignal: 'sponsored' as const, mainBrand: 'Meetily' }
    const videos = [
      { ...paid, id: 'pt-1', title: 'Vídeo em português', language: 'pt' as const, mainBrand: 'tl;dv' },
      { ...paid, id: 'en-1', title: 'Vídeo pago pela Zapier', language: 'en' as const, sponsor: 'Zapier' },
    ]
    render(<CreatorsChapter research={{ ...STUDY_RESEARCH, videos }} />)
    const portuguese = within(screen.getByRole('region', { name: 'Publicidade em português' }))
    const english = within(screen.getByRole('region', { name: 'Publicidade em inglês' }))

    expect(screen.getByRole('heading', { name: 'Publicidade em português · 1 vídeo' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Publicidade em inglês · 1 vídeo' })).toBeInTheDocument()
    expect(portuguese.getByRole('cell', { name: 'tl;dv' })).toBeInTheDocument()
    expect(portuguese.queryByRole('link', { name: 'Vídeo pago pela Zapier' })).not.toBeInTheDocument()
    expect(english.getByRole('cell', { name: 'Zapier' })).toBeInTheDocument()
    expect(english.queryByRole('cell', { name: 'Meetily' })).not.toBeInTheDocument()
    expect(english.getByText(/o vídeo é sobre Meetily/)).toBeInTheDocument()
  })

  it('opens the complete list of creators, without the product fit', async () => {
    const creators = Array.from({ length: 6 }, (_, position) => ({
      ...creator!,
      channelId: `c${position}`,
      name: `Canal ${position}`,
      viewsOnTopic: 100 - position,
      fit: 3 as const,
      reason: 'combina com o produto',
    }))
    render(<CreatorsChapter research={{ ...STUDY_RESEARCH, creators }} />)

    expect(screen.queryByRole('link', { name: 'Canal 5' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'ver todos (6)' }))

    expect(within(screen.getByRole('dialog')).getByRole('link', { name: 'Canal 5' })).toBeInTheDocument()
    expect(screen.queryByText(/encaixe/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/combina com o produto/i)).not.toBeInTheDocument()
  })

  it('writes a plain text for each empty list', () => {
    render(<CreatorsChapter research={EMPTY_RESEARCH} />)

    expect(screen.getByText(/Quanto se paga: não achado/)).toBeInTheDocument()
    expect(screen.getAllByText('Não medido nesta pesquisa.')).toHaveLength(3)
    expect(screen.getByText('Nenhum vídeo com publicidade declarada na amostra.')).toBeInTheDocument()
    expect(screen.getByText('Nenhum criador na pesquisa.')).toBeInTheDocument()
    expect(findColumns('Brasil')[0]).toHaveTextContent('não achado nas páginas abertas')
  })
})
