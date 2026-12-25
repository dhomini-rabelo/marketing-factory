export type SearchMetrics = {
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export type SearchQueryRow = SearchMetrics & { query: string }

export type SearchPageRow = SearchMetrics & { page: string }

export type SearchIndexingReason = { reason: string; pages: number }

export type SearchIndexing = {
  indexed: number
  notIndexed: number
  reasons: SearchIndexingReason[]
}

export enum SearchSnapshotWarningCheck {
  CTR_MISMATCH = 'ctrMismatch',
  REASONS_SUM = 'reasonsSum',
  PROPERTY_CHANGED = 'propertyChanged',
}

export type SearchSnapshotWarningList = 'totals' | 'queries' | 'pages'

export type SearchSnapshotWarning = {
  check: SearchSnapshotWarningCheck
  message: string
  list?: SearchSnapshotWarningList
  rows?: number
  reasonsSum?: number
  notIndexed?: number
  previousProperty?: string
  property?: string
}

export type SearchSnapshotSummary = {
  id: string
  property: string
  collectedAt: string
  periodStart: string
  periodEnd: string
  isLatest: boolean
}

export type SearchSnapshot = Omit<SearchSnapshotSummary, 'isLatest'> & {
  totals: SearchMetrics
  queryCount: number
  pageCount: number
  indexing: SearchIndexing | null
  nearTopTen: { queries: SearchQueryRow[]; pages: SearchPageRow[] }
  warnings: SearchSnapshotWarning[]
}
