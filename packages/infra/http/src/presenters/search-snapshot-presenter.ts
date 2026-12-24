import type {
  GetSearchSnapshotUseCase,
  ListSearchSnapshotsUseCase,
  SaveSearchSnapshotUseCase,
  SearchIndexing,
  SearchMetrics,
  SearchPageRow,
  SearchQueryRow,
  SearchSnapshotWarning,
} from '@domain/search-performance'

type SaveSearchSnapshotResult = Awaited<ReturnType<SaveSearchSnapshotUseCase['execute']>>
type GetSearchSnapshotResult = Awaited<ReturnType<GetSearchSnapshotUseCase['execute']>>
type ListSearchSnapshotsResult = Awaited<ReturnType<ListSearchSnapshotsUseCase['execute']>>

const CALENDAR_DAY_LENGTH = 10

export type SearchSnapshotSummaryHttp = {
  id: string
  property: string
  collectedAt: string
  periodStart: string
  periodEnd: string
  isLatest: boolean
}

export type SearchSnapshotHttp = Omit<SearchSnapshotSummaryHttp, 'isLatest'> & {
  totals: SearchMetrics
  queryCount: number
  pageCount: number
  indexing: SearchIndexing | null
  nearTopTen: { queries: SearchQueryRow[]; pages: SearchPageRow[] }
  warnings: SearchSnapshotWarning[]
}

export class SearchSnapshotPresenter {
  static toSavedHttp(result: SaveSearchSnapshotResult): {
    id: string
    warnings: SearchSnapshotWarning[]
  } {
    return { id: result.snapshot.id.toValue(), warnings: result.warnings }
  }

  static toHttp(result: GetSearchSnapshotResult): SearchSnapshotHttp {
    const { snapshot } = result
    const { props } = snapshot

    return {
      id: snapshot.id.toValue(),
      property: props.property,
      collectedAt: toCalendarDay(props.collectedAt),
      periodStart: toCalendarDay(props.periodStart),
      periodEnd: toCalendarDay(props.periodEnd),
      totals: props.totals,
      queryCount: props.queries.length,
      pageCount: props.pages.length,
      indexing: props.indexing,
      nearTopTen: result.nearTopTen,
      warnings: result.warnings,
    }
  }

  static toListHttp(result: ListSearchSnapshotsResult): { snapshots: SearchSnapshotSummaryHttp[] } {
    return {
      snapshots: result.snapshots.map((header, index) => ({
        id: header.id.toValue(),
        property: header.property,
        collectedAt: toCalendarDay(header.collectedAt),
        periodStart: toCalendarDay(header.periodStart),
        periodEnd: toCalendarDay(header.periodEnd),
        isLatest: index === 0,
      })),
    }
  }
}

function toCalendarDay(date: Date): string {
  return date.toISOString().slice(0, CALENDAR_DAY_LENGTH)
}
