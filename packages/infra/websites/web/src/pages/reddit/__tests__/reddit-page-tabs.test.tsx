import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { renderRedditPage } from '@/pages/reddit/__tests__/utils/render-reddit-page'
import { buildResearchRoutes, PROJECT_ID } from '@/pages/reddit/__tests__/utils/research-fixture'

const initialRoutes = {
  [`GET ${API_ROUTES.channels.detail(PROJECT_ID, 'reddit')}`]: {
    body: {
      channel: 'reddit',
      partial: false,
      score: 4,
      rationale: 'Há conversa sobre o tema, mas pouca marca presente.',
      bestContent: { type: 'Pergunta de iniciante', evidence: 'Muitas respostas.', basis: 'fact' },
      findings: [],
      collectedAt: '2026-03-15T12:00:00.000Z',
    },
  },
  [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: { body: { approval: 'approved', competitors: [] } },
}

describe('RedditPage tabs', () => {
  it('should show the two tabs and the channel analysis on the initial one', async () => {
    renderRedditPage(initialRoutes, '')

    expect(await screen.findByText('Há conversa sobre o tema, mas pouca marca presente.')).toBeInTheDocument()
    const tabs = within(screen.getByRole('navigation', { name: 'Abas do Reddit' }))
    expect(tabs.getByRole('link', { name: 'Pesquisa inicial' })).toHaveAttribute('aria-current', 'page')
    expect(tabs.getByRole('link', { name: 'Pesquisa avançada' })).not.toHaveAttribute('aria-current')
    expect(screen.getAllByRole('heading', { level: 1, name: 'Reddit' })).toHaveLength(1)
  })

  it('should keep a single page title when the channel was not collected yet', async () => {
    const notCollected = { status: 404, body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem coleta' } } }
    renderRedditPage(
      { ...initialRoutes, [`GET ${API_ROUTES.channels.detail(PROJECT_ID, 'reddit')}`]: notCollected },
      '',
    )

    await waitFor(() => {
      expect(screen.getByText('Este canal ainda não foi coletado.')).toBeInTheDocument()
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    })
    expect(screen.getByRole('link', { name: 'Voltar ao projeto' })).toHaveAttribute('href', `/projects/${PROJECT_ID}`)
  })

  it('should open the advanced research from its tab', async () => {
    const view = renderRedditPage({ ...initialRoutes, ...buildResearchRoutes() }, '')

    await view.user.click(screen.getByRole('link', { name: 'Pesquisa avançada' }))

    expect(await screen.findByRole('region', { name: 'Síntese do mercado' })).toBeInTheDocument()
  })

  it('should send an unknown tab back to the initial research', async () => {
    renderRedditPage(initialRoutes, '/outra')

    expect(await screen.findByText('Há conversa sobre o tema, mas pouca marca presente.')).toBeInTheDocument()
  })
})
