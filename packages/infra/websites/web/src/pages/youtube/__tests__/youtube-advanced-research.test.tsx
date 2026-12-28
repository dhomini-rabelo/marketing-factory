import { act, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CompetitorApproval, CompetitorRole } from '@/api/models/competitor'
import { API_ROUTES } from '@/api/routes'
import { holdSecondReply, holdThirdReply, letQueriesRender, regainWindowFocus } from '@/__tests__/utils/hold-second-reply'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { STUDY_RESEARCH } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { TOPICS_RESEARCH } from '@/pages/youtube/__tests__/utils/topics-fixture'
import { YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

const RESEARCH_API_PATH = API_ROUTES.youtube.research('p1')
const RESEARCH_ROUTE = `GET ${RESEARCH_API_PATH}`
const EMPTY_NOTICE = 'Nenhuma pesquisa avançada do YouTube gravada ainda.'

const notSaved = { status: 404, body: { error: { code: 'YOUTUBE_RESEARCH_NOT_FOUND', message: 'x' } } }
const failure = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'x' } } }

const approvedCompetitors = {
  body: {
    approval: CompetitorApproval.APPROVED,
    competitors: [
      {
        id: 'calendly',
        name: 'Calendly',
        role: CompetitorRole.MAIN,
        marketFocus: 'clínicas',
        services: 'agenda',
        features: 'lembretes',
        audience: 'recepção',
        rationale: 'disputa o mesmo cliente',
        url: null,
        incorrect: false,
        qualifiedAt: '2026-12-01T12:00:00.000Z',
      },
    ],
  },
}

describe('YouTube advanced research', () => {
  it('shows a loading message while the research is on the way', () => {
    renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: () => new Promise(() => undefined) })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando a pesquisa do YouTube...')
  })

  it('tells that there is no research yet', async () => {
    renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: { status: 404, body: { error: { code: 'YOUTUBE_RESEARCH_NOT_FOUND', message: 'x' } } },
    })

    expect(await screen.findByText('Nenhuma pesquisa avançada do YouTube gravada ainda.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps the empty notice and the open prompt when the window regains focus', async () => {
    const secondReply = holdSecondReply(notSaved)
    const { user, queryClient, api } = renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: secondReply.handler,
      [`GET ${API_ROUTES.competitors.list('p1')}`]: approvedCompetitors,
    })
    const notice = await screen.findByText(EMPTY_NOTICE)
    const [toggle] = await screen.findAllByText('Ver prompt')
    await user.click(toggle)
    const prompt = toggle.closest('details')
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    await regainWindowFocus()

    expect(api.requestsTo('GET', RESEARCH_API_PATH)).toHaveLength(2)
    expect(screen.getByText(EMPTY_NOTICE)).toBe(notice)
    expect(prompt).toBeInTheDocument()
    expect(prompt).toHaveAttribute('open')

    secondReply.release()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    expect(screen.getByText(EMPTY_NOTICE)).toBe(notice)
    expect(prompt).toHaveAttribute('open')
  })

  it('turns into error when asking again for a research not saved yet fails', async () => {
    let calls = 0
    renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: () => (calls++ === 0 ? notSaved : failure) })
    await screen.findByText(EMPTY_NOTICE)

    await regainWindowFocus()

    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
    expect(screen.queryByText(EMPTY_NOTICE)).not.toBeInTheDocument()
  })

  it('shows that it is trying again after a research not saved yet failed to be asked again', async () => {
    const thirdReply = holdThirdReply(notSaved, failure)
    const { user } = renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: thirdReply.handler })
    await screen.findByText(EMPTY_NOTICE)
    await regainWindowFocus()
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })

    await user.click(retry)
    await act(letQueriesRender)

    expect(retry).toBeInTheDocument()
    expect(retry).toHaveTextContent('Tentando de novo…')

    thirdReply.release()

    await waitFor(() => expect(retry).toHaveTextContent('Tentar de novo'))
  })

  it('shows the error, not the empty notice, when the project does not exist', async () => {
    renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: { status: 404, body: { error: { code: 'PROJECT_NOT_FOUND', message: 'x' } } },
    })

    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
    expect(screen.queryByText(EMPTY_NOTICE)).not.toBeInTheDocument()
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

    expect(await screen.findByText('Nenhuma pesquisa avançada do YouTube gravada ainda.')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Capítulos da pesquisa' })).not.toBeInTheDocument()
  })

  it('names the videos of the bar as the ones with a full record when the research has topics', async () => {
    renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: { body: TOPICS_RESEARCH } })

    expect(await screen.findByText('· 385 vídeos com ficha completa')).toBeInTheDocument()
  })
})
