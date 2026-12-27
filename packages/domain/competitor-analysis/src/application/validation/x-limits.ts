import { FieldIssue } from '@domain/projects'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  checkItemsLimit,
  checkOptionalText,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXNumber,
} from '@domain/competitor-analysis/application/validation/x-fields'
import type { XLimits } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_MISSING_FIELDS = 40

export function checkXLimits(limits: XInput<XLimits>): (FieldIssue | null)[] {
  return [
    checkXNumber({ field: 'limits.postsSeen', value: limits.postsSeen }),
    checkOptionalText({
      field: 'limits.notes',
      value: limits.notes,
      maxLength: X_MAX_LENGTH.LONG_TEXT,
    }),
    checkItemsLimit({
      field: 'limits.missing',
      count: limits.missing.length,
      maxItems: MAX_MISSING_FIELDS,
    }),
    ...limits.missing.flatMap((missing, index) => [
      checkTextField({
        field: `limits.missing[${index}].field`,
        value: missing.field,
        maxLength: X_MAX_LENGTH.NAME,
      }),
      checkTextField({
        field: `limits.missing[${index}].reason`,
        value: missing.reason,
        maxLength: X_MAX_LENGTH.EVIDENCE,
      }),
    ]),
  ]
}
