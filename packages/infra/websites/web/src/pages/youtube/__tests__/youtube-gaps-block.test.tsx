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
  const section = await findOverviewSection('Lacunas e plano')
  return { user, block: within(section) }
}

describe('YouTube gaps and plan', () => {
  it('shows each video to make, marking bets and unconfirmed search terms', async () => {
    const { block } = await renderBlock()

    expect(block.getByRole('heading', { name: /Gravar pelo celular/ })).toHaveTextContent('aposta')
    expect(block.getByText('nenhum termo de busca confirmado')).toBeInTheDocument()
    expect(block.getByText('Há perguntas sem resposta.')).toBeInTheDocument()
  })

  it('shows the confirmed search term and links the evidence', async () => {
    const [gap] = YOUTUBE_RESEARCH.gaps
    const { block } = await renderBlock({
      gaps: [
        {
          ...gap!,
          isBet: false,
          searchTerm: 'gravar pelo celular',
          evidence: [{ text: 'tutorial de 2021', url: 'https://www.youtube.com/watch?v=abc' }],
        },
      ],
    })

    expect(block.getByText('gravar pelo celular')).toBeInTheDocument()
    expect(block.queryByText('aposta')).not.toBeInTheDocument()
    expect(block.getByRole('link', { name: /tutorial de 2021/i })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=abc')
  })

  it('says when there is no gap', async () => {
    const { block } = await renderBlock({ gaps: [] })

    expect(block.getByText('Nenhuma lacuna na pesquisa.')).toBeInTheDocument()
  })
})
