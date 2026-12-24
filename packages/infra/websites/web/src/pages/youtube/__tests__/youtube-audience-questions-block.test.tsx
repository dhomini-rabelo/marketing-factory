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
  const section = await findOverviewSection('O que o público pergunta')
  return { user, block: within(section) }
}

describe('what the YouTube audience asks', () => {
  it('groups the questions by subject with portuguese and distinct video counts', async () => {
    const [comment] = YOUTUBE_RESEARCH.comments
    const { block } = await renderBlock({
      comments: [comment!, { ...comment!, language: 'en' }, { ...comment!, kind: 'praise', topic: 'elogio solto' }],
    })

    const table = block.getByRole('table', { name: 'Perguntas por assunto' })
    expect(within(table).getByRole('row', { name: /celular/ })).toHaveTextContent('celular211')
    expect(within(table).queryByRole('row', { name: /elogio solto/ })).not.toBeInTheDocument()
  })

  it('opens every comment with a link, without inventing likes that were not measured', async () => {
    const [comment] = YOUTUBE_RESEARCH.comments
    const { block, user } = await renderBlock({ comments: [{ ...comment!, quote: null, likes: null }] })

    await user.click(block.getByRole('button', { name: 'ver todos os 1 comentários' }))

    const dialog = within(screen.getByRole('dialog', { name: 'Todos os comentários' }))
    expect(dialog.getByText('pergunta se funciona no celular')).toBeInTheDocument()
    expect(dialog.getByText(/curtidas não medidas/)).toBeInTheDocument()
    expect(dialog.getByRole('link', { name: 'Como gravar o Google Meet' })).toBeInTheDocument()
  })

  it('shows eight subjects with the catch-all last, and the rest on demand', async () => {
    const [comment] = YOUTUBE_RESEARCH.comments
    const topics = ['outros', 'outros', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito']
    const { block, user } = await renderBlock({ comments: topics.map((topic) => ({ ...comment!, topic })) })

    const table = within(block.getByRole('table', { name: 'Perguntas por assunto' }))
    expect(table.queryByRole('rowheader', { name: 'outros' })).not.toBeInTheDocument()
    await user.click(block.getByRole('button', { name: 'ver todos os 9 assuntos' }))

    expect(table.getAllByRole('rowheader').at(-1)).toHaveTextContent('outros')
  })

  it('says when there is no question', async () => {
    const { block } = await renderBlock({ comments: [] })

    expect(block.getByText('Nenhuma pergunta nos comentários.')).toBeInTheDocument()
    expect(block.queryByRole('button')).not.toBeInTheDocument()
  })
})
