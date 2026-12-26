import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { STUDY_RESEARCH } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { TOPICS_RESEARCH } from '@/pages/youtube/__tests__/utils/topics-fixture'
import { YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

const RESEARCH_ROUTE = `GET ${API_ROUTES.youtube.research('p1')}`

describe('YouTube advanced research', () => {
  it('shows a loading message while the research is on the way', () => {
    renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: () => new Promise(() => undefined) })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando a pesquisa do YouTube...')
  })

  it('tells that there is no research yet', async () => {
    renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: { status: 404, body: { error: { code: 'YOUTUBE_RESEARCH_NOT_FOUND', message: 'x' } } },
    })

    expect(await screen.findByText('Nenhuma pesquisa do YouTube gravada ainda para este projeto.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('offers to try again after a failure and shows the research when it works', async () => {
    let calls = 0
    const { user } = renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: () => {
        calls += 1
        if (calls === 1) return { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'x' } } }
        return { body: STUDY_RESEARCH }
      },
    })

    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })).toBeInTheDocument()
  })

  it('treats a research saved without chapters as not collected', async () => {
    renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: { body: YOUTUBE_RESEARCH } })

    expect(await screen.findByText('Nenhuma pesquisa do YouTube gravada ainda para este projeto.')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Capítulos da pesquisa' })).not.toBeInTheDocument()
  })

  it('names the videos of the bar as the ones with a full record when the research has topics', async () => {
    renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: { body: TOPICS_RESEARCH } })

    expect(await screen.findByText('· 385 vídeos com ficha completa')).toBeInTheDocument()
  })
})
