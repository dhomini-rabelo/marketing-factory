import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { API_ROUTES } from '@/api/routes'
import { findOverviewSection } from '@/pages/youtube/__tests__/utils/find-overview-section'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

async function renderBlock(research: Partial<YoutubeResearch> = {}) {
  const { user } = renderYoutubePage(ADVANCED_PATH, {
    [`GET ${API_ROUTES.youtube.research('p1')}`]: { body: { ...YOUTUBE_RESEARCH, ...research } },
  })
  const section = await findOverviewSection('Buscas e sugestões')
  return { user, block: within(section) }
}

describe('YouTube searches and suggestions', () => {
  it('counts who holds the positions and links the first video of each search', async () => {
    const { block } = await renderBlock()

    const occupants = block.getByRole('table', { name: 'Quem ocupa as buscas' })
    expect(within(occupants).getByRole('row', { name: /Criadores/ })).toHaveTextContent('1')
    expect(block.getByRole('link', { name: 'Como gravar o Google Meet' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=third-1',
    )
    expect(block.getByText('gravar reunião no meet')).toBeInTheDocument()
  })

  it('tells the position of the first video when a channel or playlist comes before it', async () => {
    const [search] = YOUTUBE_RESEARCH.searches
    const { block } = await renderBlock({
      searches: [{ ...search!, results: [{ ...search!.results[0]!, position: 2 }] }],
    })

    expect(block.getByText('2º na busca: antes vem canal ou playlist, não vídeo')).toBeInTheDocument()
  })

  it('leaves the position out when the video is the first result', async () => {
    const { block } = await renderBlock()

    expect(block.queryByText(/na busca: antes vem/)).not.toBeInTheDocument()
  })

  it('opens every search with its results, keeping unmeasured views apart from zero', async () => {
    const [search] = YOUTUBE_RESEARCH.searches
    const { block, user } = await renderBlock({
      searches: [{ ...search!, results: [{ ...search!.results[0]!, views: null }] }],
    })

    await user.click(block.getByRole('button', { name: 'ver todas as 1 buscas' }))

    const dialog = within(screen.getByRole('dialog', { name: 'Buscas e o que apareceu' }))
    expect(dialog.getByText('como gravar reunião')).toBeInTheDocument()
    expect(dialog.getByText('não medido')).toBeInTheDocument()
    expect(dialog.getByRole('link', { name: 'Como gravar o Google Meet' })).toBeInTheDocument()
  })

  it('shows only some suggestions on screen and all of them in the list', async () => {
    const items = ['um', 'dois', 'três', 'quatro', 'cinco']
    const { block, user } = await renderBlock({ suggestions: [{ term: 'ata', language: 'pt', items }] })

    expect(block.queryByText('cinco')).not.toBeInTheDocument()
    await user.click(block.getByRole('button', { name: 'ver todas as 5 sugestões' }))

    expect(within(screen.getByRole('dialog')).getByText('cinco')).toBeInTheDocument()
  })

  it('says when there is no search and no suggestion', async () => {
    const { block } = await renderBlock({ searches: [], suggestions: [] })

    expect(block.getByText('Nenhuma busca na pesquisa.')).toBeInTheDocument()
    expect(block.getByText('Nenhuma sugestão na pesquisa.')).toBeInTheDocument()
    expect(block.queryByRole('button')).not.toBeInTheDocument()
  })
})
