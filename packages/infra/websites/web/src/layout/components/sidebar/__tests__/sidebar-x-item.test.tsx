import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Channel, type ChannelSummary } from '@/api/models/channel-analysis'
import { type XRoundSummary, XRoundStatus, XTool } from '@/api/models/x'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { Sidebar } from '@/layout/components/sidebar/sidebar'
import { buildSummary } from '@/pages/x/__tests__/x-util-fixtures'

const PROJECT_ID = 'p1'
const roundsPath = API_ROUTES.xResearch.rounds(PROJECT_ID)

const channels: ChannelSummary[] = [Channel.LINKEDIN, Channel.X_NETWORK].map((channel) => ({
  channel,
  partial: true,
  collected: false,
  score: 3,
  collectedAt: null,
}))

async function renderXItem(rounds: MockRoutes[string]) {
  const api = mockApi({
    [`GET ${API_ROUTES.channels.list(PROJECT_ID)}`]: { body: { channels } },
    [`GET ${roundsPath}`]: rounds,
  })
  renderWithProviders(<Sidebar />, {
    initialEntry: `/projects/${PROJECT_ID}`,
    routePath: '/projects/:projectId/*',
  })
  const item = await screen.findByRole('link', { name: /X$|X\s*(parcial|em coleta)/ })

  return { ...api, item }
}

function replyRounds(...rounds: Partial<XRoundSummary>[]) {
  return { body: { rounds: rounds.map((round) => buildSummary(round)) } }
}

function expectAsBefore(item: HTMLElement) {
  expect(within(item).getByText('3')).toBeInTheDocument()
  expect(within(item).getByText('parcial sem login')).toBeInTheDocument()
  expect(within(item).getByText('sem coleta')).toBeInTheDocument()
  expect(within(item).queryByText('em coleta')).not.toBeInTheDocument()
}

describe('Sidebar X item', () => {
  it('should drop the score and the old seals and show "em coleta" while the latest real round is partial', async () => {
    const { item, requestsTo } = await renderXItem(
      replyRounds(
        {
          id: 'old',
          status: XRoundStatus.COMPLETE,
          startedAt: '2026-10-01T12:00:00.000Z',
          savedCompetitorsCount: 2,
        },
        { id: 'new', status: XRoundStatus.PARTIAL, savedCompetitorsCount: 0 },
      ),
    )

    expect(await within(item).findByText('em coleta')).toBeInTheDocument()
    expect(within(item).queryByText('3')).not.toBeInTheDocument()
    expect(within(item).queryByText('parcial sem login')).not.toBeInTheDocument()
    expect(within(item).queryByText('sem coleta')).not.toBeInTheDocument()
    expect(requestsTo('GET', roundsPath)).toHaveLength(1)
    expect(
      within(screen.getByRole('link', { name: /LinkedIn/ })).getByText('3'),
    ).toBeInTheDocument()
  })

  it('should show no seal when the latest real round is complete', async () => {
    const { item } = await renderXItem(
      replyRounds({ status: XRoundStatus.COMPLETE, savedCompetitorsCount: 1 }),
    )

    await waitFor(() => expect(within(item).queryByText('3')).not.toBeInTheDocument())
    expect(within(item).queryByText(/coleta|parcial/)).not.toBeInTheDocument()
  })

  it.each([
    ['only an example round', replyRounds({ tool: XTool.CLAUDE_CODE, savedCompetitorsCount: 6 })],
    ['a real round with nothing saved', replyRounds({ savedCompetitorsCount: 0 })],
    ['a failed request', { status: 500, body: { error: { code: 'internal', message: 'Falhou' } } }],
  ])('should stay as before with %s', async (_description, rounds) => {
    const { item, requestsTo } = await renderXItem(rounds)

    await waitFor(() => expect(requestsTo('GET', roundsPath).length).toBeGreaterThan(0))

    expectAsBefore(item)
  })
})
