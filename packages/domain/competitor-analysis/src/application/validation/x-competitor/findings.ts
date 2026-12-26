import { FieldIssue } from '@domain/projects'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { toXReferenceKey } from '@domain/competitor-analysis/application/utils/x-url'
import { checkTextField } from '@domain/competitor-analysis/application/validation/field-issues'
import { X_MAX_LENGTH } from '@domain/competitor-analysis/application/validation/x-fields'
import {
  checkXEvidenceUrls,
  checkXSummary,
} from '@domain/competitor-analysis/application/validation/x-summary'
import {
  XCollectionStatus,
  XCompetitorDocument,
  XProfileStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_POSITIONING_EVIDENCE_URLS = 3
const MIN_COMPLETE_SUMMARY_ITEMS = 3

type Document = XInput<XCompetitorDocument>

export function checkXNarrative(data: Document): (FieldIssue | null)[] {
  const knownKeys = listEvidenceKeys(data)
  const hasFullSummary =
    data.status === XCollectionStatus.COMPLETE && data.profile.status === XProfileStatus.FOUND

  return [
    ...Object.entries(data.positioning).flatMap(([key, claim]) => {
      if (!claim) {
        return []
      }

      return [
        checkTextField({
          field: `positioning.${key}.text`,
          value: claim.text,
          maxLength: X_MAX_LENGTH.INTERPRETATION,
        }),
        ...checkXEvidenceUrls({
          field: `positioning.${key}.evidenceUrls`,
          urls: claim.evidenceUrls,
          maxItems: MAX_POSITIONING_EVIDENCE_URLS,
          knownKeys,
        }),
      ]
    }),
    ...checkXSummary({
      summary: data.summary,
      minItems: hasFullSummary ? MIN_COMPLETE_SUMMARY_ITEMS : 0,
      knownKeys,
    }),
  ]
}

function listEvidenceKeys(data: Document): Set<string> {
  const urls = [
    ...data.posts.map((post) => post.url),
    ...data.representatives.flatMap((representative) =>
      representative.posts.map((post) => post.url),
    ),
    ...data.mentions.map((mention) => mention.url),
    ...(data.profile.url === null ? [] : [data.profile.url]),
  ]

  return new Set(urls.map(toXReferenceKey))
}
