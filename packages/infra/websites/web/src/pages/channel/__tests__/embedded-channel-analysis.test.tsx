import { act, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { holdSecondReply, holdThirdReply, letQueriesRender, regainWindowFocus } from '@/__tests__/utils/hold-second-reply'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { Channel } from '@/api/models/channel-analysis'
import { API_ROUTES } from '@/api/routes'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'
import { EmbeddedChannelAnalysis } from '@/pages/channel/components/embedded-channel-analysis'
import { InitialResearchBlock } from '@/pages/seo/components/seo-tab/initial-research-block'
import { InitialResearch } from '@/pages/youtube/components/initial-research'

const PROJECT_ID = 'p1'
const NOT_COLLECTED = 'Este canal ainda não foi coletado.'

const notCollected = { status: 404, body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem coleta' } } }
const competitorsRoute = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`

const notCollectedChannel = (channel: Channel) => ({
  [`GET ${API_ROUTES.channels.detail(PROJECT_ID, channel)}`]: notCollected,
})

describe('ChannelAnalysis embedded in a tab', () => {
  it('shows the notice without a second page title, even while the competitors load', async () => {
    mockApi({
      ...notCollectedChannel(Channel.TIKTOK),
      [competitorsRoute]: () => new Promise<never>(() => undefined),
    })
    renderWithProviders(<ChannelAnalysis projectId={PROJECT_ID} channel={Channel.TIKTOK} embedded />)

    expect(await screen.findByText(NOT_COLLECTED)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it.each([
    ['YouTube', Channel.YOUTUBE, <InitialResearch projectId={PROJECT_ID} />],
    ['SEO', Channel.SITE_PRICING, <InitialResearchBlock projectId={PROJECT_ID} />],
    ['X', Channel.X_NETWORK, <EmbeddedChannelAnalysis projectId={PROJECT_ID} channel={Channel.X_NETWORK} />],
    ['TikTok', Channel.TIKTOK, <EmbeddedChannelAnalysis projectId={PROJECT_ID} channel={Channel.TIKTOK} />],
    ['Instagram', Channel.INSTAGRAM, <EmbeddedChannelAnalysis projectId={PROJECT_ID} channel={Channel.INSTAGRAM} />],
    ['Reddit', Channel.REDDIT, <EmbeddedChannelAnalysis projectId={PROJECT_ID} channel={Channel.REDDIT} />],
  ])('shows only the in-tab notice on %s', async (_name, channel, element) => {
    mockApi({ ...notCollectedChannel(channel), [competitorsRoute]: { body: { competitors: [] } } })
    renderWithProviders(element)

    expect(await screen.findByText(NOT_COLLECTED)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao projeto' })).toHaveAttribute('href', `/projects/${PROJECT_ID}`)
  })
})

describe('ChannelAnalysis of a channel not collected yet', () => {
  const detailPath = API_ROUTES.channels.detail(PROJECT_ID, Channel.TIKTOK)
  const noCompetitors = { [competitorsRoute]: { body: { competitors: [] } } }
  const failure = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'falhou' } } }

  it.each([
    ['in a tab', true],
    ['as a page', false],
  ])('keeps the notice %s when the window regains focus', async (_situation, embedded) => {
    const secondReply = holdSecondReply(notCollected)
    const { requestsTo } = mockApi({ [`GET ${detailPath}`]: secondReply.handler, ...noCompetitors })
    const { queryClient } = renderWithProviders(
      <ChannelAnalysis projectId={PROJECT_ID} channel={Channel.TIKTOK} embedded={embedded} />,
    )
    const notice = await screen.findByText(NOT_COLLECTED)
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    await regainWindowFocus()

    expect(requestsTo('GET', detailPath)).toHaveLength(2)
    expect(screen.getByText(NOT_COLLECTED)).toBe(notice)

    secondReply.release()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    expect(screen.getByText(NOT_COLLECTED)).toBe(notice)
  })

  it('turns into error when asking again fails', async () => {
    let calls = 0
    mockApi({ [`GET ${detailPath}`]: () => (calls++ === 0 ? notCollected : failure), ...noCompetitors })
    renderWithProviders(<ChannelAnalysis projectId={PROJECT_ID} channel={Channel.TIKTOK} embedded />)
    await screen.findByText(NOT_COLLECTED)

    await regainWindowFocus()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar o canal.')
    expect(screen.queryByText(NOT_COLLECTED)).not.toBeInTheDocument()
  })

  it('shows that it is trying again after a channel not collected yet failed to be asked again', async () => {
    const thirdReply = holdThirdReply(notCollected, failure)
    mockApi({ [`GET ${detailPath}`]: thirdReply.handler, ...noCompetitors })
    const { user } = renderWithProviders(<ChannelAnalysis projectId={PROJECT_ID} channel={Channel.TIKTOK} embedded />)
    await screen.findByText(NOT_COLLECTED)
    await regainWindowFocus()
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })

    await user.click(retry)
    await act(letQueriesRender)

    expect(retry).toBeInTheDocument()
    expect(retry).toHaveTextContent('Tentando de novo…')

    thirdReply.release()

    await waitFor(() => expect(retry).toHaveTextContent('Tentar de novo'))
  })

  it('shows the error, not the notice, when the project does not exist', async () => {
    mockApi({
      [`GET ${detailPath}`]: { status: 404, body: { error: { code: 'PROJECT_NOT_FOUND', message: 'sem projeto' } } },
      ...noCompetitors,
    })
    renderWithProviders(<ChannelAnalysis projectId={PROJECT_ID} channel={Channel.TIKTOK} embedded />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar o canal.')
    expect(screen.queryByText(NOT_COLLECTED)).not.toBeInTheDocument()
  })
})
