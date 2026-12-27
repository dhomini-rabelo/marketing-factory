import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { toXReferenceKey } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkOption,
  checkOptionalText,
  checkTextField,
  validateFieldIssues,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXPostUrl,
  checkXReference,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXDateTime } from '@domain/competitor-analysis/application/validation/x-round'
import { checkXEvidenceList } from '@domain/competitor-analysis/application/validation/x-synthesis/check-x-evidence'
import type { XSynthesisInput } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-input'
import type { XSynthesisReferences } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-references'
import {
  XCertainty,
  XConclusionChapter,
  XGapStrength,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const TITLE_MAX_LENGTH = 160
const MAX_CONCLUSIONS_PER_CHAPTER = 2
const MAX_ITEMS = {
  conclusions: 12,
  publicQuotes: 3,
  gaps: 6,
  saturated: 5,
}

export function validateXSynthesis(input: {
  data: XSynthesisInput
  references: XSynthesisReferences
}): void {
  const { data, references } = input

  validateFieldIssues([
    checkXDateTime({ field: 'writtenAt', value: data.writtenAt }),
    checkOptionalInterpretation('promiseGap', data.promiseGap),
    ...checkConclusions(data.conclusions, references),
    ...checkPublicQuotes(data.publicQuotes, references),
    ...checkGaps(data.gaps, references),
    ...checkSaturated(data.saturated, references),
  ])
}

function checkConclusions(
  conclusions: XSynthesisInput['conclusions'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('conclusions', conclusions.length),
    ...conclusions.flatMap((conclusion, index) => {
      const field = `conclusions[${index}]`
      const chapterField = `${field}.chapter`
      const chapterPosition = conclusions
        .slice(0, index + 1)
        .filter((item) => item.chapter === conclusion.chapter).length

      return [
        checkOption({
          field: chapterField,
          value: conclusion.chapter,
          options: Object.values(XConclusionChapter),
        }) ??
          checkItemsLimit({
            field: chapterField,
            count: chapterPosition,
            maxItems: MAX_CONCLUSIONS_PER_CHAPTER,
          }),
        checkTitle(`${field}.title`, conclusion.title),
        checkInterpretation(`${field}.support`, conclusion.support),
        checkOption({
          field: `${field}.certainty`,
          value: conclusion.certainty,
          options: Object.values(XCertainty),
        }),
        checkInterpretation(`${field}.certaintyReason`, conclusion.certaintyReason),
        checkInterpretation(`${field}.limit`, conclusion.limit),
        ...checkXEvidenceList({
          field: `${field}.evidence`,
          evidence: conclusion.evidence,
          references,
        }),
      ]
    }),
  ]
}

function checkPublicQuotes(
  publicQuotes: XSynthesisInput['publicQuotes'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('publicQuotes', publicQuotes.length),
    ...checkXUnique({
      keys: publicQuotes.map(toXReferenceKey),
      toField: (index) => `publicQuotes[${index}]`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_POST,
    }),
    ...publicQuotes.map((url, index) => {
      const field = `publicQuotes[${index}]`

      return (
        checkXPostUrl({ field, value: url }) ??
        checkXReference({
          field,
          isKnown: references.quotableMentionKeys.has(toXReferenceKey(url)),
        })
      )
    }),
  ]
}

function checkGaps(
  gaps: XSynthesisInput['gaps'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('gaps', gaps.length),
    ...gaps.flatMap((gap, index) => {
      const field = `gaps[${index}]`

      return [
        checkTitle(`${field}.title`, gap.title),
        checkInterpretation(`${field}.why`, gap.why),
        checkOption({
          field: `${field}.strength`,
          value: gap.strength,
          options: Object.values(XGapStrength),
        }),
        checkInterpretation(`${field}.couldBeWrong`, gap.couldBeWrong),
        ...checkXEvidenceList({ field: `${field}.evidence`, evidence: gap.evidence, references }),
      ]
    }),
  ]
}

function checkSaturated(
  saturated: XSynthesisInput['saturated'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('saturated', saturated.length),
    ...saturated.flatMap((item, index) => {
      const field = `saturated[${index}]`

      return [
        checkTitle(`${field}.title`, item.title),
        checkInterpretation(`${field}.why`, item.why),
        ...checkXEvidenceList({ field: `${field}.evidence`, evidence: item.evidence, references }),
      ]
    }),
  ]
}

function checkListLimit(
  field: keyof typeof MAX_ITEMS,
  count: number,
): FieldIssue | null {
  return checkItemsLimit({ field, count, maxItems: MAX_ITEMS[field] })
}

function checkTitle(field: string, value: string): FieldIssue | null {
  return checkTextField({ field, value, maxLength: TITLE_MAX_LENGTH })
}

function checkInterpretation(field: string, value: string): FieldIssue | null {
  return checkTextField({ field, value, maxLength: X_MAX_LENGTH.INTERPRETATION })
}

function checkOptionalInterpretation(field: string, value: string | null): FieldIssue | null {
  return checkOptionalText({ field, value, maxLength: X_MAX_LENGTH.INTERPRETATION })
}
