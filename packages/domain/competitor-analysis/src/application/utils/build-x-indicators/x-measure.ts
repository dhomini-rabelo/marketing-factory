import {
  XIndicator,
  XIndicatorNote,
  XIndicatorUnit,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'

const MINIMUM_POSTS = 3
const SMALL_BASE_SAMPLE = 10
const DAY_IN_MILLISECONDS = 86_400_000
const ISO_DATE_LENGTH = 10

export const XMINIMUM_BASE_POSTS = MINIMUM_POSTS

export type XMeasure = {
  value: number | null
  sample: number
  missingNote?: XIndicatorNote
}

export function makeXIndicator(input: {
  key: string
  unit: XIndicatorUnit
  measure: XMeasure
  isAboutPosts?: boolean
}): XIndicator {
  return {
    key: input.key,
    value: input.measure.value,
    unit: input.unit,
    sample: input.measure.sample,
    note: getNote(input),
    previous: null,
  }
}

export function calculateXMedian(values: number[]): number | null {
  if (values.length === 0) {
    return null
  }

  const sorted = [...values].sort((first, second) => first - second)
  const middle = Math.floor(sorted.length / 2)

  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle]
}

export function measureXMedian(values: (number | null)[]): XMeasure {
  const shown = values.filter((value) => value !== null)

  return {
    value: calculateXMedian(shown),
    sample: shown.length,
    missingNote: values.length > 0 ? XIndicatorNote.NOT_SHOWN : XIndicatorNote.NOT_CALCULATED,
  }
}

export function measureXShare(part: number, total: number): XMeasure {
  return { value: total > 0 ? (part * 100) / total : null, sample: total }
}

export function countXDays(from: string, to: string): number {
  const difference =
    Date.parse(to.slice(0, ISO_DATE_LENGTH)) - Date.parse(from.slice(0, ISO_DATE_LENGTH))

  return Math.round(difference / DAY_IN_MILLISECONDS)
}

function getNote(input: {
  unit: XIndicatorUnit
  measure: XMeasure
  isAboutPosts?: boolean
}): XIndicatorNote | null {
  const { value, sample, missingNote } = input.measure

  if (value === null) {
    return missingNote ?? XIndicatorNote.NOT_CALCULATED
  }

  if (input.isAboutPosts && sample < MINIMUM_POSTS) {
    return XIndicatorNote.FEW_POSTS
  }

  if (input.unit === XIndicatorUnit.PERCENT && sample < SMALL_BASE_SAMPLE) {
    return XIndicatorNote.SMALL_BASE
  }

  return null
}
