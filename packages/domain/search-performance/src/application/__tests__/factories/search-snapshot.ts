import { SearchSnapshotInput } from '@domain/search-performance/application/validation/search-snapshot'
import { SearchPageRow, SearchQueryRow } from '@domain/search-performance/enterprise/entities/search-snapshot'

export function makeSearchSnapshotInput(
  overrides: Partial<SearchSnapshotInput> = {},
): SearchSnapshotInput {
  return {
    property: 'sc-domain:bancada.test',
    collectedAt: '2026-11-02',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-28',
    totals: { clicks: 120, impressions: 4000, ctr: 3, position: 14.2 },
    queries: [
      { query: 'agenda de posts', clicks: 40, impressions: 800, ctr: 5, position: 9.4 },
      { query: 'calendario editorial', clicks: 10, impressions: 500, ctr: 2, position: 17.1 },
    ],
    pages: [
      { page: 'https://bancada.test/blog/agenda', clicks: 50, impressions: 1000, ctr: 5, position: 8.6 },
      { page: 'https://bancada.test/precos', clicks: 5, impressions: 250, ctr: 2, position: 22 },
    ],
    indexing: {
      indexed: 80,
      notIndexed: 30,
      reasons: [
        { reason: 'Crawled - currently not indexed', pages: 20 },
        { reason: 'Duplicate without user-selected canonical', pages: 10 },
      ],
    },
    ...overrides,
  }
}

export function makeQueryRows(count: number): SearchQueryRow[] {
  return Array.from({ length: count }, (_, index) => ({
    query: `query ${index}`,
    clicks: 0,
    impressions: 1,
    ctr: 0,
    position: 15,
  }))
}

export function makePageRows(count: number): SearchPageRow[] {
  return Array.from({ length: count }, (_, index) => ({
    page: `https://bancada.test/page-${index}`,
    clicks: 0,
    impressions: 1,
    ctr: 0,
    position: 15,
  }))
}
