import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { RedditPage } from '@/pages/reddit/page'
import { PROJECT_ID } from '@/pages/reddit/__tests__/utils/research-fixture'

export function renderRedditPage(routes: MockRoutes, tabPath = '/pesquisa-avancada') {
  const api = mockApi(routes)
  const view = renderWithProviders(<RedditPage />, {
    initialEntry: `/projects/${PROJECT_ID}/channels/reddit${tabPath}`,
    routePath: '/projects/:projectId/channels/reddit/:tab?',
  })

  return { ...view, ...api }
}
