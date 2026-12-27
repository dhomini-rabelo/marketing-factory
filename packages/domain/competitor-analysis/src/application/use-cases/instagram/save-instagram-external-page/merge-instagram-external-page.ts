import {
  keepReasonsOfEmptyFields,
  mergeMeasuredFields,
} from '@domain/competitor-analysis/application/utils/merge-measured-fields'
import { readInstagramExternalFactFields } from '@domain/competitor-analysis/application/validation/instagram-external-page'
import type {
  InstagramExternalFact,
  InstagramExternalFactBrand,
  InstagramExternalPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

type PageMerge = { page: InstagramExternalPage; conflictingFields: string[] }
type FactsMerge = { facts: InstagramExternalFact[]; conflictingFields: string[] }

export function mergeInstagramExternalPage(
  stored: InstagramExternalPage | null,
  delivered: InstagramExternalPage,
): PageMerge {
  if (!stored) {
    return { page: delivered, conflictingFields: [] }
  }

  const identity = mergeMeasuredFields<Pick<InstagramExternalPage, 'kind' | 'publisher'>>({
    stored: { kind: stored.kind, publisher: stored.publisher },
    incoming: { kind: delivered.kind, publisher: delivered.publisher },
  })
  const facts = mergeFacts(stored.facts, delivered.facts)
  const page = { ...stored, ...identity.merged, facts: facts.facts }
  const notMeasured = keepReasonsOfEmptyFields({
    fields: readInstagramExternalFactFields(page.facts),
    storedReasons: stored.notMeasured,
    incomingReasons: delivered.notMeasured,
  })

  return {
    page: { ...page, notMeasured },
    conflictingFields: [
      ...identity.conflictingFields,
      ...findReopeningFields(stored, delivered),
      ...facts.conflictingFields,
    ],
  }
}

function findReopeningFields(
  stored: InstagramExternalPage,
  delivered: InstagramExternalPage,
): string[] {
  const isReasonChanged =
    delivered.unavailableReason !== null && delivered.unavailableReason !== stored.unavailableReason
  const doesUnopenedPageReceiveFacts =
    stored.unavailableReason !== null && delivered.facts.length > 0

  if (isReasonChanged) {
    return ['unavailableReason']
  }

  return doesUnopenedPageReceiveFacts ? ['facts'] : []
}

function mergeFacts(
  stored: InstagramExternalFact[],
  delivered: InstagramExternalFact[],
): FactsMerge {
  const facts = new Map(stored.map((fact) => [fact.id, fact]))
  const conflictingFields: string[] = []

  delivered.forEach((incoming) => {
    const saved = facts.get(incoming.id)

    if (!saved) {
      facts.set(incoming.id, incoming)
      return
    }

    const { questionIds, brand, ...content } = incoming
    const merge = mergeMeasuredFields<InstagramExternalFact>({ stored: saved, incoming: content })

    const brandMerge = mergeBrand(saved.brand, brand)
    const conflicts = brandMerge.isOtherBrand
      ? [...merge.conflictingFields, 'brand']
      : merge.conflictingFields

    facts.set(incoming.id, {
      ...merge.merged,
      questionIds: [...new Set([...saved.questionIds, ...questionIds])],
      brand: brandMerge.brand,
    })
    conflictingFields.push(...conflicts.map((field) => `facts.${incoming.id}.${field}`))
  })

  return { facts: [...facts.values()], conflictingFields }
}

function mergeBrand(
  saved: InstagramExternalFactBrand | null,
  delivered: InstagramExternalFactBrand | null,
): { brand: InstagramExternalFactBrand | null; isOtherBrand: boolean } {
  if (!saved || !delivered) {
    return { brand: saved ?? delivered, isOtherBrand: false }
  }

  if (saved.competitorId !== delivered.competitorId) {
    return { brand: saved, isOtherBrand: true }
  }

  const fields = [...new Set([...saved.fields, ...delivered.fields])]

  return { brand: { competitorId: saved.competitorId, fields }, isOtherBrand: false }
}
