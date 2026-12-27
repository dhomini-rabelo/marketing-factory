import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { checkRequiredWhen, validateFieldIssues } from '@domain/competitor-analysis/application/validation/field-issues'
import {
  checkMissingReasons,
  checkReasonsOfMeasuredFields,
  checkReasonsOfUnknownFields,
} from '@domain/competitor-analysis/application/validation/measured-fields'
import {
  checkPersonHandle,
  checkPersonHandlesInReasons,
} from '@domain/competitor-analysis/application/validation/person-handle'
import type {
  InstagramComment,
  InstagramCommentReading,
} from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'
import { FieldErrorCode, FieldIssue } from '@domain/projects'

const WRITTEN_FIELDS = ['text', 'subject', 'toolMentioned'] as const

export function validateInstagramCommentReadingDelivery(delivered: InstagramCommentReading): void {
  const comments = delivered.comments ?? []
  const isDateMissing = Number.isNaN(delivered.readAt.getTime())

  validateFieldIssues([
    isDateMissing ? { field: 'readAt', code: FieldErrorCode.REQUIRED } : null,
    ...checkPersonHandlesInReasons(delivered.notMeasured),
    ...comments.flatMap((comment, position) =>
      checkComment({ comment, field: `comments[${position}]` }),
    ),
    ...checkRepeatedNumbers(comments),
  ])
}

export function validateInstagramCommentReading(input: {
  reading: InstagramCommentReading
  delivered: InstagramCommentReading
}): void {
  const { reading, delivered } = input
  const deliveredReasons = {
    fields: { comments: delivered.comments },
    notMeasured: delivered.notMeasured,
  }

  validateFieldIssues([
    ...checkMissingReasons({
      fields: { comments: reading.comments },
      notMeasured: reading.notMeasured,
    }),
    ...checkReasonsOfMeasuredFields(deliveredReasons),
    ...checkReasonsOfUnknownFields(deliveredReasons),
  ])
}

function checkComment(input: { comment: InstagramComment; field: string }): (FieldIssue | null)[] {
  const { comment, field } = input

  return [
    checkRequiredWhen({ field: `${field}.text`, value: comment.text, isRequired: true }),
    ...WRITTEN_FIELDS.map((name) =>
      checkPersonHandle({ field: `${field}.${name}`, value: comment[name] ?? '' }),
    ),
  ]
}

function checkRepeatedNumbers(comments: InstagramComment[]): (FieldIssue | null)[] {
  const numbers = comments.map((comment) => comment.number)

  return numbers.map((number, position) =>
    numbers.indexOf(number) < position
      ? { field: `comments[${position}].number`, code: CompetitorAnalysisErrorCode.DUPLICATED_NAME }
      : null,
  )
}
