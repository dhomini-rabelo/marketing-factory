import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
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
