import { createID } from '@domain/base'
import {
  SearchIndexing,
  SearchPageRow,
  SearchQueryRow,
  SearchSnapshot,
  SearchSnapshotHeader,
} from '@domain/search-performance'

const CALENDAR_DAY_LENGTH = 10

export type SearchSnapshotRecord = {
  id: string
  projectId: string
  property: string
  collectedAt: string
  periodStart: string
  periodEnd: string
  clicks: number
  impressions: number
  ctr: number
  position: number
  indexedPages: number | null
  notIndexedPages: number | null
  createdAt: string
}

export type SearchSnapshotHeaderRecord = {
  id: string
  property: string
  collectedAt: string
  periodStart: string
  periodEnd: string
}

export type SearchQueryRecord = SearchQueryRow & { snapshotId: string; rowNumber: number }

export type SearchPageRecord = SearchPageRow & { snapshotId: string; rowNumber: number }

export type SearchReasonRecord = {
  snapshotId: string
  rowNumber: number
  reason: string
  pages: number
}

export type SearchSnapshotPersistence = {
  snapshot: SearchSnapshotRecord
  queries: SearchQueryRecord[]
  pages: SearchPageRecord[]
  reasons: SearchReasonRecord[]
}

export class SearchSnapshotMapper {
  static toPersistence(snapshot: SearchSnapshot): SearchSnapshotPersistence {
    const { props } = snapshot
    const snapshotId = snapshot.id.toValue()

    return {
      snapshot: {
        id: snapshotId,
        projectId: props.projectId.toValue(),
        property: props.property,
        collectedAt: toCalendarDay(props.collectedAt),
        periodStart: toCalendarDay(props.periodStart),
        periodEnd: toCalendarDay(props.periodEnd),
        clicks: props.totals.clicks,
        impressions: props.totals.impressions,
        ctr: props.totals.ctr,
        position: props.totals.position,
        indexedPages: props.indexing?.indexed ?? null,
        notIndexedPages: props.indexing?.notIndexed ?? null,
        createdAt: props.createdAt.toISOString(),
      },
      queries: props.queries.map((row, rowNumber) => ({ ...row, snapshotId, rowNumber })),
      pages: props.pages.map((row, rowNumber) => ({ ...row, snapshotId, rowNumber })),
      reasons: (props.indexing?.reasons ?? []).map((reason, rowNumber) => ({
        ...reason,
        snapshotId,
        rowNumber,
      })),
    }
  }

  static toDomain(
    record: SearchSnapshotRecord,
    queries: SearchQueryRecord[],
    pages: SearchPageRecord[],
    reasons: SearchReasonRecord[],
  ): SearchSnapshot {
    return SearchSnapshot.reference(createID(record.id), {
      projectId: createID(record.projectId),
      property: record.property,
      collectedAt: new Date(record.collectedAt),
      periodStart: new Date(record.periodStart),
      periodEnd: new Date(record.periodEnd),
      totals: {
        clicks: record.clicks,
        impressions: record.impressions,
        ctr: record.ctr,
        position: record.position,
      },
      queries: queries.map(toQueryRow),
      pages: pages.map(toPageRow),
      indexing: toIndexing(record, reasons),
      createdAt: new Date(record.createdAt),
    })
  }

  static toHeader(record: SearchSnapshotHeaderRecord): SearchSnapshotHeader {
    return {
      id: createID(record.id),
      property: record.property,
      collectedAt: new Date(record.collectedAt),
      periodStart: new Date(record.periodStart),
      periodEnd: new Date(record.periodEnd),
    }
  }
}

function toCalendarDay(date: Date): string {
  return date.toISOString().slice(0, CALENDAR_DAY_LENGTH)
}

function toQueryRow(record: SearchQueryRecord): SearchQueryRow {
  return {
    query: record.query,
    clicks: record.clicks,
    impressions: record.impressions,
    ctr: record.ctr,
    position: record.position,
  }
}

function toPageRow(record: SearchPageRecord): SearchPageRow {
  return {
    page: record.page,
    clicks: record.clicks,
    impressions: record.impressions,
    ctr: record.ctr,
    position: record.position,
  }
}

function toIndexing(
  record: SearchSnapshotRecord,
  reasons: SearchReasonRecord[],
): SearchIndexing | null {
  if (record.indexedPages === null || record.notIndexedPages === null) {
    return null
  }

  return {
    indexed: record.indexedPages,
    notIndexed: record.notIndexedPages,
    reasons: reasons.map(({ reason, pages }) => ({ reason, pages })),
  }
}
