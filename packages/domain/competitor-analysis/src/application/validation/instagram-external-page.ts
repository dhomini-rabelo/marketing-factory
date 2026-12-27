import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import {
  checkItemsLimit,
  checkOption,
  checkRequiredWhen,
  checkUrl,
  validateFieldIssues,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  checkMissingReasons,
  checkReasonsOfMeasuredFields,
  checkReasonsOfUnknownFields,
} from '@domain/competitor-analysis/application/validation/measured-fields'
import {
  InstagramExternalFact,
  InstagramExternalPage,
  InstagramExternalPageKind,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'
import { INSTAGRAM_QUESTION_IDS } from '@domain/competitor-analysis/enterprise/entities/instagram-question'
import { FieldErrorCode, FieldIssue } from '@domain/projects'

const PERSON_HANDLE_PATTERN = /@[\p{L}\p{N}]/u
const KINDS_WRITTEN_BY_PEOPLE = [
  InstagramExternalPageKind.REVIEW,
  InstagramExternalPageKind.CONVERSATION,
]
const FIELDS_THAT_REQUIRE_REASON = ['sample', 'publishedAt', 'market', 'isSelfDeclared'] as const
const FIELDS_THAT_ACCEPT_REASON = ['figure', ...FIELDS_THAT_REQUIRE_REASON] as const

export function validateInstagramExternalPageDelivery(delivered: InstagramExternalPage): void {
  const isDateMissing = Number.isNaN(delivered.readAt.getTime())
  const isUnavailable = delivered.unavailableReason !== null

  validateFieldIssues([
    delivered.url
      ? checkUrl({ field: 'url', value: delivered.url })
      : { field: 'url', code: FieldErrorCode.REQUIRED },
    isDateMissing ? { field: 'readAt', code: FieldErrorCode.REQUIRED } : null,
    isUnavailable
      ? checkItemsLimit({ field: 'facts', count: delivered.facts.length, maxItems: 0 })
      : null,
    ...delivered.facts.flatMap((fact, position) =>
      checkFact({ fact, field: `facts[${position}]`, kind: delivered.kind }),
    ),
    ...checkRepeatedIds(delivered.facts),
  ])
}

export function validateInstagramExternalPage(input: {
  page: InstagramExternalPage
  delivered: InstagramExternalPage
  otherPages: InstagramExternalPage[]
}): void {
  const { page, delivered, otherPages } = input
  const takenIds = new Set(otherPages.flatMap((other) => other.facts.map((fact) => fact.id)))
  const deliveredReasons = {
    fields: readInstagramExternalFactFields(delivered.facts),
    notMeasured: delivered.notMeasured,
  }

  validateFieldIssues([
    checkRequiredWhen({
      field: 'publisher',
      value: page.publisher,
      isRequired: page.facts.length > 0,
    }),
    ...delivered.facts.map((fact, position) =>
      takenIds.has(fact.id)
        ? { field: `facts[${position}].id`, code: CompetitorAnalysisErrorCode.DUPLICATED_NAME }
        : null,
    ),
    ...checkMissingReasons({
      fields: readFactFields(page.facts, FIELDS_THAT_REQUIRE_REASON),
      notMeasured: page.notMeasured,
    }),
    ...checkReasonsOfMeasuredFields(deliveredReasons),
    ...checkReasonsOfUnknownFields(deliveredReasons),
  ])
}

export function readInstagramExternalFactFields(
  facts: InstagramExternalFact[],
): Record<string, unknown> {
  return readFactFields(facts, FIELDS_THAT_ACCEPT_REASON)
}

function readFactFields(
  facts: InstagramExternalFact[],
  names: readonly (keyof InstagramExternalFact)[],
): Record<string, unknown> {
  return Object.fromEntries(
    facts.flatMap((fact) => names.map((name) => [`facts.${fact.id}.${name}`, fact[name]])),
  )
}

function checkFact(input: {
  fact: InstagramExternalFact
  field: string
  kind: InstagramExternalPageKind
}): (FieldIssue | null)[] {
  const { fact, field, kind } = input
  const doesExcerptNamePerson =
    KINDS_WRITTEN_BY_PEOPLE.includes(kind) && PERSON_HANDLE_PATTERN.test(fact.excerpt)

  return [
    checkRequiredWhen({ field: `${field}.id`, value: fact.id, isRequired: true }),
    checkRequiredWhen({ field: `${field}.statement`, value: fact.statement, isRequired: true }),
    checkRequiredWhen({ field: `${field}.excerpt`, value: fact.excerpt, isRequired: true }),
    doesExcerptNamePerson
      ? {
          field: `${field}.excerpt`,
          code: CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED,
        }
      : null,
    ...fact.questionIds.map((questionId, position) =>
      checkOption({
        field: `${field}.questionIds[${position}]`,
        value: questionId,
        options: INSTAGRAM_QUESTION_IDS,
      }),
    ),
  ]
}

function checkRepeatedIds(facts: InstagramExternalFact[]): (FieldIssue | null)[] {
  const ids = facts.map((fact) => fact.id)

  return ids.map((id, position) =>
    ids.indexOf(id) < position
      ? { field: `facts[${position}].id`, code: CompetitorAnalysisErrorCode.DUPLICATED_NAME }
      : null,
  )
}
