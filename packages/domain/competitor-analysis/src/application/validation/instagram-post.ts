import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { validateFieldIssues } from '@domain/competitor-analysis/application/validation/field-issues'
import type {
  InstagramPost,
  InstagramPostTopic,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { FieldErrorCode, FieldIssue } from '@domain/projects'

export function validateInstagramPost(input: {
  post: InstagramPost
  delivered: InstagramPost
  topics: InstagramPostTopic[]
  isCompetitorAccount: boolean
}): void {
  validateFieldIssues([
    ...checkMissingReasons(input.post),
    ...checkReasonsOfMeasuredFields(input.delivered),
    ...checkReasonsOfUnknownFields(input.delivered),
    checkTopics(input),
  ])
}

export function checkRepeatedTopics(topics: Pick<InstagramPostTopic, 'topic'>[]): FieldIssue[] {
  return topics.flatMap(({ topic }, position) => {
    const isRepeated = topics.findIndex((other) => other.topic === topic) < position
    const field = `topics[${position}].topic`

    return isRepeated ? [{ field, code: CompetitorAnalysisErrorCode.DUPLICATED_NAME }] : []
  })
}

export function readMeasuredFields(post: InstagramPost): Record<string, unknown> {
  return {
    account: post.account,
    accountType: post.accountType,
    language: post.language,
    ...prefixFields('facts', post.facts),
    ...prefixFields('claudeReading', post.claudeReading),
  }
}

function checkMissingReasons(post: InstagramPost): FieldIssue[] {
  return Object.entries(readMeasuredFields(post))
    .filter(([field, value]) => {
      const hasReason = Boolean(post.notMeasured[field]?.trim())

      return value === null && !hasReason
    })
    .map(([field]) => ({ field, code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON }))
}

function checkReasonsOfMeasuredFields(delivered: InstagramPost): FieldIssue[] {
  const fields = new Map(Object.entries(readMeasuredFields(delivered)))

  return Object.keys(delivered.notMeasured)
    .filter((field) => (fields.get(field) ?? null) !== null)
    .map((field) => ({ field, code: CompetitorAnalysisErrorCode.REASON_FOR_MEASURED_FIELD }))
}

function checkReasonsOfUnknownFields(delivered: InstagramPost): FieldIssue[] {
  const fields = Object.keys(readMeasuredFields(delivered))

  return Object.keys(delivered.notMeasured)
    .filter((field) => !fields.includes(field))
    .map((field) => ({
      field: `notMeasured.${field}`,
      code: FieldErrorCode.INVALID_OPTION,
      variables: fields,
    }))
}

function checkTopics(input: {
  topics: InstagramPostTopic[]
  isCompetitorAccount: boolean
}): FieldIssue | null {
  const isMissing = input.topics.length === 0 && !input.isCompetitorAccount

  return isMissing ? { field: 'topics', code: FieldErrorCode.REQUIRED } : null
}

function prefixFields(prefix: string, fields: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fields).map(([field, value]) => [`${prefix}.${field}`, value]),
  )
}
