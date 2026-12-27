import { FieldIssue } from '@domain/projects'
import { checkXNumber } from '@domain/competitor-analysis/application/validation/x-fields'
import type { XMetrics } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

export function checkXMetrics(input: {
  field: string
  metrics: XMetrics
}): (FieldIssue | null)[] {
  const { field, metrics } = input

  return [
    checkXNumber({ field: `${field}.views`, value: metrics.views }),
    checkXNumber({ field: `${field}.likes`, value: metrics.likes }),
    checkXNumber({ field: `${field}.replies`, value: metrics.replies }),
    checkXNumber({ field: `${field}.reposts`, value: metrics.reposts }),
    checkXNumber({ field: `${field}.bookmarks`, value: metrics.bookmarks }),
  ]
}
