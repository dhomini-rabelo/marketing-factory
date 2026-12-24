import { within } from '@testing-library/react'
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
  const section = await findOverviewSection('Limites')
  return { user, block: within(section) }
}

describe('YouTube research limits', () => {
  it('shows what the research cannot answer and the size of the sample', async () => {
    const { block } = await renderBlock({
      notes: { ...YOUTUBE_RESEARCH.notes, limits: [{ title: 'Quantas pessoas buscam', body: [{ text: 'Não há volume.', url: null }] }] },
    })

    expect(block.getByText('Quantas pessoas buscam')).toBeInTheDocument()
    expect(block.getByText('Não há volume.')).toBeInTheDocument()
    expect(block.getByText('buscas feitas').parentElement).toHaveTextContent('71')
    expect(block.getByText('comentários analisados').parentElement).toHaveTextContent('642')
  })

  it('says when no limit was written', async () => {
    const { block } = await renderBlock()

    expect(block.getByText('Nenhum limite registrado na pesquisa.')).toBeInTheDocument()
  })
})
