import {
  CTR_TOLERANCE,
  SearchMetrics,
  SearchSnapshot,
} from '@domain/search-performance/enterprise/entities/search-snapshot'

const PERCENT = 100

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

export function checkSearchSnapshot(
  snapshot: SearchSnapshot,
  previousProperty: string | null,
): SearchSnapshotWarning[] {
  return [
    ...checkCtrMismatch(snapshot),
    ...checkReasonsSum(snapshot),
    ...checkPropertyChanged(snapshot, previousProperty),
  ]
}

function checkCtrMismatch(snapshot: SearchSnapshot): SearchSnapshotWarning[] {
  const { totals, queries, pages } = snapshot.props
  const lists: { list: SearchSnapshotWarningList; rows: SearchMetrics[] }[] = [
    { list: 'totals', rows: [totals] },
    { list: 'queries', rows: queries },
    { list: 'pages', rows: pages },
  ]

  return lists.flatMap(({ list, rows }) => {
    const mismatched = rows.filter(hasCtrMismatch).length

    if (mismatched === 0) {
      return []
    }

    return [
      {
        check: SearchSnapshotWarningCheck.CTR_MISMATCH,
        list,
        rows: mismatched,
        message: `CTR does not match clicks / impressions in ${mismatched} rows of ${list}`,
      },
    ]
  })
}

function hasCtrMismatch(row: SearchMetrics): boolean {
  if (row.impressions <= 0) {
    return false
  }

  const expectedCtr = (row.clicks / row.impressions) * PERCENT

  return Math.abs(row.ctr - expectedCtr) > CTR_TOLERANCE
}

function checkReasonsSum(snapshot: SearchSnapshot): SearchSnapshotWarning[] {
  const { indexing } = snapshot.props

  if (!indexing) {
    return []
  }

  const reasonsSum = indexing.reasons.reduce((total, reason) => total + reason.pages, 0)

  if (reasonsSum === indexing.notIndexed) {
    return []
  }

  return [
    {
      check: SearchSnapshotWarningCheck.REASONS_SUM,
      reasonsSum,
      notIndexed: indexing.notIndexed,
      message: `Indexing reasons add up to ${reasonsSum} pages, but ${indexing.notIndexed} pages are not indexed`,
    },
  ]
}

function checkPropertyChanged(
  snapshot: SearchSnapshot,
  previousProperty: string | null,
): SearchSnapshotWarning[] {
  const { property } = snapshot.props

  if (previousProperty === null || previousProperty === property) {
    return []
  }

  return [
    {
      check: SearchSnapshotWarningCheck.PROPERTY_CHANGED,
      previousProperty,
      property,
      message: `Property changed from ${previousProperty} to ${property}, numbers are not comparable`,
    },
  ]
}
