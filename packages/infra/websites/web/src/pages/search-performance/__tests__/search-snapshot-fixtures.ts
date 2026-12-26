import type { SearchSnapshot, SearchSnapshotSummary } from '@/api/models/search-snapshot'
import { API_ROUTES } from '@/api/routes'
import type { MockRoutes } from '@/__tests__/utils/mock-api'

export const PROJECT_ID = 'p1'

export const LIST_ROUTE = `GET ${API_ROUTES.searchSnapshots.list(PROJECT_ID)}`

export function detailRoute(snapshotId: string): string {
  return `GET ${API_ROUTES.searchSnapshots.detail(PROJECT_ID, snapshotId)}`
}

export function buildSnapshotSummary(overrides: Partial<SearchSnapshotSummary> = {}): SearchSnapshotSummary {
  return {
    id: 's2',
    property: 'sc-domain:bancada.app',
    collectedAt: '2026-11-01',
    periodStart: '2026-08-01',
    periodEnd: '2026-10-31',
    isLatest: true,
    ...overrides,
  }
}

export function buildSearchSnapshot(overrides: Partial<SearchSnapshot> = {}): SearchSnapshot {
  const { isLatest: _isLatest, ...summary } = buildSnapshotSummary()
  return {
    ...summary,
    totals: { clicks: 1240, impressions: 58300, ctr: 2.1, position: 18.4 },
    queryCount: 54,
    pageCount: 28,
    indexing: {
      indexed: 120,
      notIndexed: 35,
      reasons: [{ reason: 'Rastreada, mas não indexada', pages: 35 }],
    },
    nearTopTen: {
      queries: [{ query: 'mesa de trabalho', clicks: 12, impressions: 900, ctr: 1.3, position: 9.2 }],
      pages: [{ page: 'https://bancada.app/mesas', clicks: 30, impressions: 1500, ctr: 2, position: 11.4 }],
    },
    warnings: [],
    ...overrides,
  }
}

export function buildSnapshotRoutes(
  summaries: SearchSnapshotSummary[],
  details: Record<string, SearchSnapshot>,
): MockRoutes {
  const routes: MockRoutes = { [LIST_ROUTE]: { body: { snapshots: summaries } } }
  for (const [snapshotId, snapshot] of Object.entries(details)) {
    routes[detailRoute(snapshotId)] = { body: snapshot }
  }
  return routes
}
