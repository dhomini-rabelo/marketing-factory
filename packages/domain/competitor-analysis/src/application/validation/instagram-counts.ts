import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import {
  checkSources,
  InstagramCollectionMaterial,
  listPostReferences,
} from '@domain/competitor-analysis/application/validation/instagram-sources'
import type {
  InstagramCount,
  InstagramPattern,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import type { InstagramExternalFact } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'
import type { FieldIssue } from '@domain/projects'

const WRITTEN_COUNT_PATTERN =
  /(?<![\p{N}.,])(\p{N}+(?:[.,]\p{N}+)*)\s+(?:de|dos|das)\s+(\p{N}+(?:[.,]\p{N}+)*)/giu
const THOUSANDS_SEPARATOR_PATTERN = /\.(?=\d{3}(?!\d))/g

export function checkCounts(input: {
  field: string
  counts: InstagramCount[]
  material: InstagramCollectionMaterial
}): (FieldIssue | null)[] {
  return input.counts.flatMap((count, position) => {
    const field = `${input.field}[${position}]`
    const isRepeatedId = input.counts.findIndex((other) => other.id === count.id) !== position

    return [
      isRepeatedId ? invalidCount(`${field}.id`) : null,
      isValidGroup(count) ? null : invalidCount(`${field}.group`),
      hasRepeatedItem(count.total) ? invalidCount(`${field}.total`) : null,
      ...checkSources({
        references: listPostReferences(`${field}.total`, count.total),
        material: input.material,
      }),
    ]
  })
}

export function checkPatternCounts(input: {
  field: string
  patterns: InstagramPattern[]
  counts: InstagramCount[]
}): (FieldIssue | null)[] {
  return input.patterns.map((pattern, position) => {
    const isSentCount =
      pattern.countId === null || input.counts.some((count) => count.id === pattern.countId)

    return isSentCount ? null : invalidCount(`${input.field}[${position}].countId`)
  })
}

export function checkWrittenCounts(input: {
  texts: { field: string; value: string | null }[]
  counts: InstagramCount[]
  citedFacts: InstagramExternalFact[]
}): (FieldIssue | null)[] {
  const knownCounts = new Set([
    ...input.counts.map((count) => `${count.group.length}/${count.total.length}`),
    ...input.citedFacts.flatMap((fact) =>
      [fact.figure, fact.sample].flatMap((text) =>
        readWrittenCounts(text ?? '').map((written) => written.key),
      ),
    ),
  ])

  return input.texts.map((text) => {
    const unknown = readWrittenCounts(text.value ?? '').find(
      (written) => !knownCounts.has(written.key),
    )

    return unknown === undefined
      ? null
      : {
          field: text.field,
          code: CompetitorAnalysisErrorCode.COUNT_DOES_NOT_MATCH,
          variables: [unknown.phrase],
        }
  })
}

function readWrittenCounts(text: string): { phrase: string; key: string }[] {
  return Array.from(text.matchAll(WRITTEN_COUNT_PATTERN), (match) => ({
    phrase: match[0],
    key: `${toPlainNumber(match[1])}/${toPlainNumber(match[2])}`,
  }))
}

function toPlainNumber(written: string): string {
  return written.replace(THOUSANDS_SEPARATOR_PATTERN, '')
}

function isValidGroup(count: InstagramCount): boolean {
  return !hasRepeatedItem(count.group) && count.group.every((code) => count.total.includes(code))
}

function hasRepeatedItem(items: string[]): boolean {
  return new Set(items).size !== items.length
}

function invalidCount(field: string): FieldIssue {
  return { field, code: CompetitorAnalysisErrorCode.INVALID_COUNT }
}
