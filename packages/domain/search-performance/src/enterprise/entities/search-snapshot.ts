import { Entity, ID } from '@domain/base'

export const MAX_SEARCH_ROWS = 1000
export const NEAR_TOP_TEN_MIN_POSITION = 8
export const NEAR_TOP_TEN_MAX_POSITION = 20
export const CTR_TOLERANCE = 0.05

const MIN_NEAR_TOP_TEN_IMPRESSIONS = 1
const COLLATION_LOCALE = 'pt-BR'

export type SearchMetrics = {
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export type SearchQueryRow = SearchMetrics & { query: string }

export type SearchPageRow = SearchMetrics & { page: string }

export type SearchIndexing = {
  indexed: number
  notIndexed: number
  reasons: { reason: string; pages: number }[]
}

export interface SearchSnapshotProps {
  projectId: ID
  property: string
  collectedAt: Date
  periodStart: Date
  periodEnd: Date
  totals: SearchMetrics
  queries: SearchQueryRow[]
  pages: SearchPageRow[]
  indexing: SearchIndexing | null
  createdAt: Date
}

export type SearchSnapshotHeader = {
  id: ID
  property: string
  collectedAt: Date
  periodStart: Date
  periodEnd: Date
}

export class SearchSnapshot extends Entity<SearchSnapshotProps> {
  static create(props: SearchSnapshotProps) {
    return new SearchSnapshot(props)
  }

  static reference(id: ID, props: SearchSnapshotProps) {
    return new SearchSnapshot(props, id)
  }
}

export function selectNearTopTen<Row extends SearchMetrics>(
  rows: Row[],
  labelOf: (row: Row) => string,
): Row[] {
  return rows
    .filter(
      (row) =>
        row.impressions >= MIN_NEAR_TOP_TEN_IMPRESSIONS &&
        row.position >= NEAR_TOP_TEN_MIN_POSITION &&
        row.position <= NEAR_TOP_TEN_MAX_POSITION,
    )
    .sort(
      (first, second) =>
        second.impressions - first.impressions ||
        second.clicks - first.clicks ||
        labelOf(first).localeCompare(labelOf(second), COLLATION_LOCALE),
    )
}
