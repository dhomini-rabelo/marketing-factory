import { Route, Routes, useLocation } from 'react-router'
import { Channel, FindingKind, type ChannelAnalysis } from '@/api/models/channel-analysis'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { YoutubePage } from '@/pages/youtube/page'
import { YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

export const YOUTUBE_PATH = '/projects/p1/channels/youtube'
export const ADVANCED_PATH = `${YOUTUBE_PATH}/pesquisa-avancada`

const YOUTUBE_ANALYSIS: ChannelAnalysis = {
  channel: Channel.YOUTUBE,
  partial: false,
  score: 4,
  rationale: 'Os concorrentes publicam pouco.',
  bestContent: { type: 'Tutorial em vídeo', evidence: 'Sem número público.', basis: FindingKind.HYPOTHESIS },
  findings: [],
  collectedAt: '2026-11-19T12:00:00.000Z',
}

export function buildYoutubeRoutes(overrides: MockRoutes = {}): MockRoutes {
  return {
    [`GET ${API_ROUTES.channels.detail('p1', 'youtube')}`]: { body: YOUTUBE_ANALYSIS },
    [`GET ${API_ROUTES.competitors.list('p1')}`]: { body: { approval: 'approved', competitors: [] } },
    [`GET ${API_ROUTES.youtube.research('p1')}`]: { body: YOUTUBE_RESEARCH },
    ...overrides,
  }
}

function CurrentLocation() {
  return <p data-testid="current-path">{useLocation().pathname}</p>
}

export function renderYoutubePage(path: string, overrides: MockRoutes = {}) {
  const api = mockApi(buildYoutubeRoutes(overrides))
  const view = renderWithProviders(
    <>
      <Routes>
        <Route path="/projects/:projectId/channels/youtube/:tab?" element={<YoutubePage />} />
      </Routes>
      <CurrentLocation />
    </>,
    { initialEntry: path },
  )
  return { ...view, api }
}
