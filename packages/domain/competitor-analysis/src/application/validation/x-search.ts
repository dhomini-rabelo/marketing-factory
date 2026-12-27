import { FieldIssue } from '@domain/projects'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  checkOption,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXForbidden,
  checkXNumber,
} from '@domain/competitor-analysis/application/validation/x-fields'
import {
  XCollectionStatus,
  XMentionSearch,
  XSearchStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

export function checkXSearch(input: {
  field: string
  search: XInput<Pick<XMentionSearch, 'query' | 'status' | 'resultsRead' | 'valid'>>
}): (FieldIssue | null)[] {
  const { field, search } = input

  return [
    checkTextField({
      field: `${field}.query`,
      value: search.query,
      maxLength: X_MAX_LENGTH.SHORT_TEXT,
    }),
    checkOption({
      field: `${field}.status`,
      value: search.status,
      options: Object.values(XSearchStatus),
    }),
    checkXNumber({ field: `${field}.resultsRead`, value: search.resultsRead }),
    checkXNumber({ field: `${field}.valid`, value: search.valid }),
  ]
}

export function checkXCollectionStatus(input: {
  status: string
  searches: { status: string }[]
  expectedSearches: number
}): (FieldIssue | null)[] {
  const { status, searches, expectedSearches } = input
  const doneSearches = searches.filter((search) => search.status === XSearchStatus.DONE)
  const hasPendingSearch =
    doneSearches.length < searches.length || doneSearches.length < expectedSearches

  return [
    checkOption({
      field: 'status',
      value: status,
      options: Object.values(XCollectionStatus),
    }),
    checkXForbidden({
      field: 'status',
      isForbidden: status === XCollectionStatus.COMPLETE && hasPendingSearch,
      options: [XCollectionStatus.PARTIAL],
    }),
  ]
}
