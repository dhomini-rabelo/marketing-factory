import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import {
  checkCounts,
  checkWrittenCounts,
} from '@domain/competitor-analysis/application/validation/instagram-counts'
import {
  checkSources,
  InstagramCollectionMaterial,
  listPostReferences,
} from '@domain/competitor-analysis/application/validation/instagram-sources'
import {
  checkItemsLimit,
  validateFieldIssues,
} from '@domain/competitor-analysis/application/validation/field-issues'
import { checkPersonHandle } from '@domain/competitor-analysis/application/validation/person-handle'
import type {
  InstagramFinding,
  InstagramSummary,
} from '@domain/competitor-analysis/enterprise/entities/instagram-summary'
import { FieldErrorCode, FieldIssue } from '@domain/projects'

export const MAX_INSTAGRAM_FINDINGS = 6

export function validateInstagramSummary(input: {
  summary: InstagramSummary
  answeredQuestionIds: string[]
  material: InstagramCollectionMaterial
}): void {
  const { summary, answeredQuestionIds, material } = input

  validateFieldIssues([
    checkPersonHandle({ field: 'title', value: summary.title }),
    checkPersonHandle({ field: 'paragraph', value: summary.paragraph }),
    ...summary.questionIds.map((questionId, position) =>
      answeredQuestionIds.includes(questionId)
        ? null
        : {
            field: `questionIds[${position}]`,
            code: CompetitorAnalysisErrorCode.SOURCE_NOT_IN_COLLECTION,
          },
    ),
    checkItemsLimit({
      field: 'findings',
      count: summary.findings.length,
      maxItems: MAX_INSTAGRAM_FINDINGS,
    }),
    ...summary.findings.flatMap((finding, position) =>
      checkFinding({ finding, field: `findings[${position}]`, material }),
    ),
  ])
}

function checkFinding(input: {
  finding: InstagramFinding
  field: string
  material: InstagramCollectionMaterial
}): (FieldIssue | null)[] {
  const { finding, field, material } = input
  const texts = [
    { field: `${field}.title`, value: finding.title },
    { field: `${field}.detail`, value: finding.detail },
  ]

  return [
    finding.postCodes.length === 0
      ? { field: `${field}.postCodes`, code: FieldErrorCode.REQUIRED }
      : null,
    ...checkSources({
      references: listPostReferences(`${field}.postCodes`, finding.postCodes),
      material,
    }),
    ...checkCounts({ field: `${field}.counts`, counts: finding.counts, material }),
    ...checkWrittenCounts({ texts, counts: finding.counts, citedFacts: [] }),
    ...texts.map((text) => checkPersonHandle({ field: text.field, value: text.value ?? '' })),
  ]
}
