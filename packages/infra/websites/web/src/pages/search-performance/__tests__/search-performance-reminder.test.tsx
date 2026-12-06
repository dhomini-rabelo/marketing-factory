import { screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { SearchPerformancePage } from '@/pages/search-performance/page'
import {
  PROJECT_ID,
  buildSearchSnapshot,
  buildSnapshotRoutes,
  buildSnapshotSummary,
} from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

const REMINDER_LABEL = 'Lembrete de novo retrato'

function renderPage(entry = `/projects/${PROJECT_ID}/search-performance`) {
  return renderWithProviders(<SearchPerformancePage />, {
    initialEntry: entry,
    routePath: '/projects/:projectId/search-performance',
  })
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 6, 12))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('SearchPerformancePage reminder', () => {
  it('reminds to record a new snapshot when the latest one is 31 days old', async () => {
    mockApi(
      buildSnapshotRoutes([buildSnapshotSummary({ collectedAt: '2026-11-05' })], {
        latest: buildSearchSnapshot({ collectedAt: '2026-11-05' }),
      }),
    )
    renderPage()

    const reminder = await screen.findByRole('complementary', { name: REMINDER_LABEL })

    expect(reminder).toHaveTextContent('05/11/2026')
    expect(reminder).toHaveTextContent('31 dias')
  })

  it('shows no reminder when the latest snapshot is 30 days old', async () => {
    mockApi(
      buildSnapshotRoutes([buildSnapshotSummary({ collectedAt: '2026-11-06' })], {
        latest: buildSearchSnapshot({ collectedAt: '2026-11-06' }),
      }),
    )
    renderPage()

    await screen.findByLabelText('Totais do retrato')

    expect(screen.queryByRole('complementary', { name: REMINDER_LABEL })).not.toBeInTheDocument()
  })

  it('counts the reminder from the latest snapshot while an older one is open', async () => {
    mockApi(
      buildSnapshotRoutes(
        [
          buildSnapshotSummary({ id: 's2', collectedAt: '2026-11-05', isLatest: true }),
          buildSnapshotSummary({ id: 's1', collectedAt: '2026-10-06', isLatest: false }),
        ],
        { s1: buildSearchSnapshot({ id: 's1', collectedAt: '2026-10-06' }) },
      ),
    )
    renderPage(`/projects/${PROJECT_ID}/search-performance?snapshot=s1`)

    const reminder = await screen.findByRole('complementary', { name: REMINDER_LABEL })

    expect(reminder).toHaveTextContent('31 dias')
    expect(reminder).not.toHaveTextContent('61')
  })
})
