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
  const section = await findOverviewSection('O que dizem das marcas')
  return { user, block: within(section) }
}

describe('what YouTube videos say about the brands', () => {
  it('counts the statements of each brand', async () => {
    const { block } = await renderBlock()

    const table = block.getByRole('table', { name: 'Falas por marca' })
    expect(within(table).getByRole('row', { name: /Fathom/ })).toHaveTextContent('Fathom1000001')
    expect(within(table).queryByRole('row', { name: /Otter/ })).not.toBeInTheDocument()
  })

  it('opens every statement with a link to its video', async () => {
    const { block, user } = await renderBlock()

    await user.click(block.getByRole('button', { name: 'ver todas as 1 falas' }))

    const dialog = within(screen.getByRole('dialog', { name: 'Todas as falas' }))
    expect(dialog.getByText('O plano grátis resolve para quem começa.')).toBeInTheDocument()
    expect(dialog.getByRole('link', { name: 'Como gravar o Google Meet' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=third-1',
    )
  })

  it('says when there is no statement', async () => {
    const { block } = await renderBlock({ statements: [] })

    expect(block.getByText('Nenhuma fala sobre as marcas na pesquisa.')).toBeInTheDocument()
    expect(block.queryByRole('table')).not.toBeInTheDocument()
  })
})
