import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'
import {
  buildSearchSnapshot,
  buildSnapshotRoutes,
  buildSnapshotSummary,
} from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

const REMINDER_LABEL = 'Lembrete de novo retrato'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 6, 12))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('Site no Google block reminder', () => {
  it('reminds to record a new snapshot when the latest one is 31 days old', async () => {
    renderSeoTab({
      tab: 'site-no-google',
      routes: buildSnapshotRoutes([buildSnapshotSummary({ collectedAt: '2026-11-05' })], {
        latest: buildSearchSnapshot({ collectedAt: '2026-11-05' }),
      }),
    })

    const reminder = await getRegion('Site no Google').findByRole('complementary', { name: REMINDER_LABEL })

    expect(reminder).toHaveTextContent('05/11/2026')
    expect(reminder).toHaveTextContent('31 dias')
  })

  it('shows no reminder when the latest snapshot is 30 days old', async () => {
    renderSeoTab({
      tab: 'site-no-google',
      routes: buildSnapshotRoutes([buildSnapshotSummary({ collectedAt: '2026-11-06' })], {
        latest: buildSearchSnapshot({ collectedAt: '2026-11-06' }),
      }),
    })

    const block = getRegion('Site no Google')
    await block.findByLabelText('Totais do retrato')

    expect(block.queryByRole('complementary', { name: REMINDER_LABEL })).not.toBeInTheDocument()
  })

  it('counts the reminder from the latest snapshot while an older one is open', async () => {
    renderSeoTab({
      tab: 'site-no-google',
      routes: buildSnapshotRoutes(
        [
          buildSnapshotSummary({ id: 's2', collectedAt: '2026-11-05', isLatest: true }),
          buildSnapshotSummary({ id: 's1', collectedAt: '2026-10-06', isLatest: false }),
        ],
        { s1: buildSearchSnapshot({ id: 's1', collectedAt: '2026-10-06' }) },
      ),
      search: '?snapshot=s1',
    })

    const reminder = await getRegion('Site no Google').findByRole('complementary', { name: REMINDER_LABEL })

    expect(reminder).toHaveTextContent('31 dias')
    expect(reminder).not.toHaveTextContent('61')
  })
})
