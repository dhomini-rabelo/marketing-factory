import { FieldIssue } from '@domain/projects'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  checkOption,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXNumber,
} from '@domain/competitor-analysis/application/validation/x-fields'
import {
  XMentionSearch,
  XSearchStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

export function checkXSearch(input: {
  field: string
  search: XInput<XMentionSearch>
}): (FieldIssue | null)[] {
  const { field, search } = input

  return [
    checkTextField({ field: `${field}.query`, value: search.query, maxLength: X_MAX_LENGTH.NAME }),
    checkOption({
      field: `${field}.status`,
      value: search.status,
      options: Object.values(XSearchStatus),
    }),
    checkXNumber({ field: `${field}.resultsRead`, value: search.resultsRead }),
    checkXNumber({ field: `${field}.valid`, value: search.valid }),
  ]
}
