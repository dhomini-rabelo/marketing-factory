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
  const section = await findOverviewSection('Tipos e temas')
  return { user, block: within(section) }
}

describe('YouTube types and themes', () => {
  it('shows each video type with its numbers and what was not measured', async () => {
    const { block } = await renderBlock()

    const table = block.getByRole('table', { name: 'Em português' })
    const row = within(table).getByRole('row', { name: /Tutorial/ })
    expect(row).toHaveTextContent('40')
    expect(row).toHaveTextContent('900')
    expect(row).toHaveTextContent('700')
    expect(within(row).getByText('não medido')).toBeInTheDocument()
    expect(block.queryByRole('table', { name: 'Em inglês' })).not.toBeInTheDocument()
  })

  it('shows the themes written by the research', async () => {
    const { block } = await renderBlock({
      notes: { ...YOUTUBE_RESEARCH.notes, themes: [{ title: 'Gravar', body: [{ text: '13 vídeos sobre gravação.', url: null }] }] },
    })

    expect(block.getByRole('heading', { name: 'Gravar' })).toBeInTheDocument()
    expect(block.getByText('13 vídeos sobre gravação.')).toBeInTheDocument()
  })

  it('says when there is no video type', async () => {
    const { block } = await renderBlock({ videoTypes: [] })

    expect(block.getByText('Nenhum tipo de vídeo na pesquisa.')).toBeInTheDocument()
    expect(block.queryByRole('table')).not.toBeInTheDocument()
  })
})
