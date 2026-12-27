import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { validateFieldIssues } from '@domain/competitor-analysis/application/validation/field-issues'
import {
  checkMissingReasons,
  checkReasonsOfMeasuredFields,
  checkReasonsOfUnknownFields,
} from '@domain/competitor-analysis/application/validation/measured-fields'
import { checkPersonHandle } from '@domain/competitor-analysis/application/validation/person-handle'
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
  const stored = { fields: readMeasuredFields(input.post), notMeasured: input.post.notMeasured }
  const delivered = {
    fields: readMeasuredFields(input.delivered),
    notMeasured: input.delivered.notMeasured,
  }

  validateFieldIssues([
    ...checkMissingReasons(stored),
    ...checkReasonsOfMeasuredFields(delivered),
    ...checkReasonsOfUnknownFields(delivered),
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

export function checkPersonHandlesInSubjects(subjects: string[]): (FieldIssue | null)[] {
  return subjects.map((value, position) =>
    checkPersonHandle({ field: `claudeReading.narrowSubjects[${position}]`, value }),
  )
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
