import { FieldIssue } from '@domain/projects'
import { SearchPerformanceErrorCode } from '@domain/search-performance/application/errors/search-performance-error-code'
import { validateFieldIssues } from '@domain/search-performance/application/validation/field-issues'
import {
  MAX_SEARCH_ROWS,
  SearchIndexing,
  SearchMetrics,
  SearchPageRow,
  SearchQueryRow,
} from '@domain/search-performance/enterprise/entities/search-snapshot'

const MIN_POSITION = 1
const MAX_CTR = 100

export type SearchSnapshotInput = {
  property: string
  collectedAt: string
  periodStart: string
  periodEnd: string
  totals: SearchMetrics
  queries: SearchQueryRow[]
  pages: SearchPageRow[]
  indexing: SearchIndexing | null
}

export function validateSearchSnapshotInput(input: SearchSnapshotInput): void {
  const queriesFitLimit = input.queries.length <= MAX_SEARCH_ROWS
  const pagesFitLimit = input.pages.length <= MAX_SEARCH_ROWS

  const candidates = [
    checkRowsLimit('queries', input.queries),
    checkRowsLimit('pages', input.pages),
    ...checkMetrics('totals', input.totals),
    ...(queriesFitLimit ? checkListMetrics('queries', input.queries) : []),
    ...(pagesFitLimit ? checkListMetrics('pages', input.pages) : []),
    ...checkIndexing(input.indexing),
    ...checkDates(input),
    ...(queriesFitLimit ? checkQueriesSum(input) : []),
  ]

  validateFieldIssues(keepFirstIssuePerField(candidates))
}

function keepFirstIssuePerField(candidates: (FieldIssue | null)[]): (FieldIssue | null)[] {
  const seenFields = new Set<string>()

  return candidates.filter((issue) => {
    if (!issue) {
      return false
    }

    if (seenFields.has(issue.field)) {
      return false
    }

    seenFields.add(issue.field)
    return true
  })
}

function checkRowsLimit(field: string, rows: unknown[]): FieldIssue | null {
  if (rows.length > MAX_SEARCH_ROWS) {
    return {
      field,
      code: SearchPerformanceErrorCode.TOO_MANY_ROWS,
      variables: [String(MAX_SEARCH_ROWS)],
    }
  }

  return null
}

function checkListMetrics(listField: string, rows: SearchMetrics[]): (FieldIssue | null)[] {
  return rows.flatMap((row, index) => checkMetrics(`${listField}[${index}]`, row))
}

function checkMetrics(prefix: string, metrics: SearchMetrics): (FieldIssue | null)[] {
  return [
    checkClicks(prefix, metrics),
    checkNonNegative(`${prefix}.impressions`, metrics.impressions),
    checkCtr(prefix, metrics.ctr),
    checkPosition(prefix, metrics),
  ]
}

function checkClicks(prefix: string, metrics: SearchMetrics): FieldIssue | null {
  const field = `${prefix}.clicks`

  return (
    checkNonNegative(field, metrics.clicks) ??
    (metrics.impressions >= 0 && metrics.clicks > metrics.impressions
      ? { field, code: SearchPerformanceErrorCode.CLICKS_ABOVE_IMPRESSIONS }
      : null)
  )
}

function checkCtr(prefix: string, ctr: number): FieldIssue | null {
  if (ctr < 0 || ctr > MAX_CTR) {
    return { field: `${prefix}.ctr`, code: SearchPerformanceErrorCode.CTR_OUT_OF_RANGE }
  }

  return null
}

function checkPosition(prefix: string, metrics: SearchMetrics): FieldIssue | null {
  const field = `${prefix}.position`

  return (
    checkNonNegative(field, metrics.position) ??
    (metrics.impressions > 0 && metrics.position < MIN_POSITION
      ? { field, code: SearchPerformanceErrorCode.POSITION_BELOW_ONE }
      : null)
  )
}

function checkNonNegative(field: string, value: number): FieldIssue | null {
  if (value < 0) {
    return { field, code: SearchPerformanceErrorCode.NEGATIVE_NUMBER }
  }

  return null
}

function checkIndexing(indexing: SearchIndexing | null): (FieldIssue | null)[] {
  if (!indexing) {
    return []
  }

  return [
    checkNonNegative('indexing.indexed', indexing.indexed),
    checkNonNegative('indexing.notIndexed', indexing.notIndexed),
    ...indexing.reasons.map((reason, index) =>
      checkNonNegative(`indexing.reasons[${index}].pages`, reason.pages),
    ),
  ]
}

function checkDates(input: SearchSnapshotInput): (FieldIssue | null)[] {
  const periodStart = new Date(input.periodStart)
  const periodEnd = new Date(input.periodEnd)
  const collectedAt = new Date(input.collectedAt)

  if (periodEnd < periodStart) {
    return [{ field: 'periodEnd', code: SearchPerformanceErrorCode.END_BEFORE_START }]
  }

  if (periodEnd > collectedAt) {
    return [{ field: 'periodEnd', code: SearchPerformanceErrorCode.END_AFTER_COLLECTION }]
  }

  return []
}

function checkQueriesSum(input: SearchSnapshotInput): (FieldIssue | null)[] {
  return (['clicks', 'impressions'] as const).map((metric) => {
    const sum = input.queries.reduce((total, row) => total + row[metric], 0)

    if (sum > input.totals[metric]) {
      return {
        field: `totals.${metric}`,
        code: SearchPerformanceErrorCode.SUM_ABOVE_TOTAL,
        variables: [String(sum)],
      }
    }

    return null
  })
}
