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
  checkPersonHandle,
  checkPersonHandlesInReasons,
} from '@domain/competitor-analysis/application/validation/person-handle'
import {
  InstagramExternalFact,
  InstagramExternalPage,
  InstagramExternalPageKind,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'
import { INSTAGRAM_QUESTION_IDS } from '@domain/competitor-analysis/enterprise/entities/instagram-question'
import { FieldErrorCode, FieldIssue } from '@domain/projects'

const KINDS_WRITTEN_BY_PEOPLE = [
  InstagramExternalPageKind.REVIEW,
  InstagramExternalPageKind.CONVERSATION,
]
const FACT_FIELDS_CHECKED_FOR_HANDLES = [
  'statement',
  'excerpt',
  'figure',
  'sample',
  'subject',
] as const
const FIELDS_THAT_REQUIRE_REASON = ['sample', 'publishedAt', 'market', 'isSelfDeclared'] as const
const FIELDS_THAT_ACCEPT_REASON = ['figure', ...FIELDS_THAT_REQUIRE_REASON] as const

export function validateInstagramExternalPageDelivery(delivered: InstagramExternalPage): void {
  const isDateMissing = Number.isNaN(delivered.readAt.getTime())
  const isUnavailable = delivered.unavailableReason !== null
  const isWrittenByPeople = KINDS_WRITTEN_BY_PEOPLE.includes(delivered.kind)

  validateFieldIssues([
    delivered.url
      ? checkUrl({ field: 'url', value: delivered.url })
      : { field: 'url', code: FieldErrorCode.REQUIRED },
    isDateMissing ? { field: 'readAt', code: FieldErrorCode.REQUIRED } : null,
    isUnavailable
      ? checkItemsLimit({ field: 'facts', count: delivered.facts.length, maxItems: 0 })
      : null,
    isWrittenByPeople
      ? checkPersonHandle({ field: 'publisher', value: delivered.publisher ?? '' })
      : null,
    checkPersonHandle({ field: 'unavailableReason', value: delivered.unavailableReason ?? '' }),
    ...checkPersonHandlesInReasons(delivered.notMeasured),
    ...delivered.facts.flatMap((fact, position) =>
      checkFact({ fact, field: `facts[${position}]`, isWrittenByPeople }),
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
  isWrittenByPeople: boolean
}): (FieldIssue | null)[] {
  const { fact, field, isWrittenByPeople } = input
  const fieldsCheckedForHandles = isWrittenByPeople ? FACT_FIELDS_CHECKED_FOR_HANDLES : []

  return [
    checkRequiredWhen({ field: `${field}.id`, value: fact.id, isRequired: true }),
    checkRequiredWhen({ field: `${field}.statement`, value: fact.statement, isRequired: true }),
    checkRequiredWhen({ field: `${field}.excerpt`, value: fact.excerpt, isRequired: true }),
    checkRequiredWhen({
      field: `${field}.subject`,
      value: fact.subject,
      isRequired: fact.subjectMentions !== null,
    }),
    ...fieldsCheckedForHandles.map((name) =>
      checkPersonHandle({ field: `${field}.${name}`, value: fact[name] ?? '' }),
    ),
    ...fact.questionIds.map((questionId, position) =>
      checkOption({
        field: `${field}.questionIds[${position}]`,
        value: questionId,
        options: INSTAGRAM_QUESTION_IDS,
      }),
    ),
  ]
}

export function checkInstagramExternalFactBrands(input: {
  facts: InstagramExternalFact[]
  competitorIds: string[]
}): void {
  validateFieldIssues(
    input.facts.map((fact, position) =>
      fact.brand
        ? checkOption({
            field: `facts[${position}].brand.competitorId`,
            value: fact.brand.competitorId,
            options: input.competitorIds,
          })
        : null,
    ),
  )
}

function checkRepeatedIds(facts: InstagramExternalFact[]): (FieldIssue | null)[] {
  const ids = facts.map((fact) => fact.id)

  return ids.map((id, position) =>
    ids.indexOf(id) < position
      ? { field: `facts[${position}].id`, code: CompetitorAnalysisErrorCode.DUPLICATED_NAME }
      : null,
  )
}
