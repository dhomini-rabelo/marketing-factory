import { FieldErrorCode, FieldIssue } from '@domain/projects'
import { toXReferenceKey } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkOption,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  checkXForbidden,
  checkXMinItems,
  checkXPostUrl,
  checkXReference,
} from '@domain/competitor-analysis/application/validation/x-fields'
import type { XEvidenceInput } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-input'
import type { XSynthesisReferences } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-references'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  XEvidenceKind,
  XSignalDocumentSource,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const MAX_EVIDENCE = 6

type EvidenceCheck = {
  field: string
  evidence: XEvidenceInput
  references: XSynthesisReferences
}

const CHECKS_BY_KIND: Record<XEvidenceKind, (input: EvidenceCheck) => (FieldIssue | null)[]> = {
  [XEvidenceKind.POST]: (input) => [checkUrlEvidence(input, input.references.postKeys)],
  [XEvidenceKind.PERSON_POST]: (input) => [
    checkUrlEvidence(input, input.references.personPostKeys),
  ],
  [XEvidenceKind.CATEGORY_POST]: (input) => [
    checkUrlEvidence(input, input.references.categoryPostKeys),
  ],
  [XEvidenceKind.VIDEO]: (input) => [checkUrlEvidence(input, input.references.videoKeys)],
  [XEvidenceKind.MENTION]: (input) => [checkUrlEvidence(input, input.references.mentionKeys)],
  [XEvidenceKind.SIGNAL]: checkSignalEvidence,
  [XEvidenceKind.INDICATOR]: checkIndicatorEvidence,
}

export function checkXEvidenceList(input: {
  field: string
  evidence: XEvidenceInput[]
  references: XSynthesisReferences
}): (FieldIssue | null)[] {
  const { field, evidence, references } = input

  return [
    checkXMinItems({ field, count: evidence.length, minItems: 1 }),
    checkItemsLimit({ field, count: evidence.length, maxItems: MAX_EVIDENCE }),
    ...evidence.flatMap((item, index) =>
      checkEvidence({ field: `${field}[${index}]`, evidence: item, references }),
    ),
  ]
}

function checkEvidence(input: EvidenceCheck): (FieldIssue | null)[] {
  const kindIssue = checkOption({
    field: `${input.field}.kind`,
    value: input.evidence.kind,
    options: Object.values(XEvidenceKind),
  })

  return kindIssue ? [kindIssue] : CHECKS_BY_KIND[input.evidence.kind as XEvidenceKind](input)
}

function checkUrlEvidence(input: EvidenceCheck, knownKeys: Set<string>): FieldIssue | null {
  const field = `${input.field}.url`
  const url = input.evidence.url ?? ''

  return (
    checkXPostUrl({ field, value: url }) ??
    checkXReference({ field, isKnown: knownKeys.has(toXReferenceKey(url)) })
  )
}

function checkIndicatorEvidence(input: EvidenceCheck): (FieldIssue | null)[] {
  const field = `${input.field}.key`
  const key = input.evidence.key

  return [
    checkPresentText(field, key) ??
      checkXReference({ field, isKnown: input.references.indicatorKeys.has(key ?? '') }),
  ]
}

function checkSignalEvidence(input: EvidenceCheck): (FieldIssue | null)[] {
  const { field, evidence } = input
  const source = evidence.source
  const sourceField = `${field}.source`
  const sourceIssue =
    checkPresentText(sourceField, source) ??
    checkOption({
      field: sourceField,
      value: source ?? '',
      options: Object.values(XSignalDocumentSource),
    })
  const idField = `${field}.id`
  const idIssue = checkPresentText(idField, evidence.id)

  if (sourceIssue) {
    return [sourceIssue, idIssue]
  }

  const { competitorIssue, signalIds } = findSignalDocument(input)

  return [
    competitorIssue,
    idIssue ??
      (signalIds &&
        checkXReference({ field: idField, isKnown: signalIds.has(evidence.id?.trim() ?? '') })),
  ]
}

function findSignalDocument(input: EvidenceCheck): {
  competitorIssue: FieldIssue | null
  signalIds: Set<string> | null
} {
  const { field, evidence, references } = input
  const competitorField = `${field}.competitor`
  const source = evidence.source as XSignalDocumentSource
  const competitor = evidence.competitor ?? null

  if (source !== XSignalDocumentSource.COMPETITOR) {
    return {
      competitorIssue: checkXForbidden({
        field: competitorField,
        isForbidden: competitor !== null,
        options: ['null'],
      }),
      signalIds: references.documentSignalIds[source],
    }
  }

  const signalIds =
    references.competitorSignalIds.get(normalizeCompetitorName(competitor ?? '')) ?? null

  return {
    competitorIssue:
      checkPresentText(competitorField, competitor) ??
      checkXReference({ field: competitorField, isKnown: signalIds !== null }),
    signalIds,
  }
}

function checkPresentText(field: string, value: string | null | undefined): FieldIssue | null {
  return value?.trim() ? null : { field, code: FieldErrorCode.REQUIRED }
}
