import { FieldIssue } from '@domain/projects'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  checkItemsLimit,
  checkOption,
  checkOptionalText,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXForbidden,
  checkXMinItems,
  checkXNumber,
} from '@domain/competitor-analysis/application/validation/x-fields'
import {
  XVideo,
  XVideoWatched,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MIN_BEATS = 2
const MAX_BEATS = 6

export function checkXVideo(input: {
  field: string
  video: XInput<XVideo>
}): (FieldIssue | null)[] {
  const { field, video } = input

  return [
    checkOption({
      field: `${field}.watched`,
      value: video.watched,
      options: Object.values(XVideoWatched),
    }),
    checkOptionalText({
      field: `${field}.firstScene`,
      value: video.firstScene,
      maxLength: X_MAX_LENGTH.EVIDENCE,
    }),
    checkOptionalText({
      field: `${field}.firstLine`,
      value: video.firstLine,
      maxLength: X_MAX_LENGTH.EVIDENCE,
    }),
    checkOptionalText({
      field: `${field}.finalCta`,
      value: video.finalCta,
      maxLength: X_MAX_LENGTH.SHORT_TEXT,
    }),
    ...checkBeats(field, video),
    checkXNumber({ field: `${field}.productAtSecond`, value: video.productAtSecond }),
    checkXForbidden({
      field: `${field}.productAtSecond`,
      isForbidden: video.productAtSecond !== null && video.productAppears !== true,
      options: ['null'],
    }),
    ...(video.watched === XVideoWatched.NOT_WATCHED ? checkNotWatched(field, video) : []),
  ]
}

function checkBeats(field: string, video: XInput<XVideo>): (FieldIssue | null)[] {
  const beatsField = `${field}.beats`
  const isWatched = video.watched !== XVideoWatched.NOT_WATCHED

  return [
    isWatched
      ? checkXMinItems({ field: beatsField, count: video.beats.length, minItems: MIN_BEATS })
      : null,
    checkItemsLimit({ field: beatsField, count: video.beats.length, maxItems: MAX_BEATS }),
    ...video.beats.flatMap((beat, index) => [
      checkXNumber({
        field: `${beatsField}[${index}].second`,
        value: beat.second,
        min: index === 0 ? 0 : Math.max(0, video.beats[index - 1].second),
      }),
      checkTextField({
        field: `${beatsField}[${index}].shows`,
        value: beat.shows,
        maxLength: X_MAX_LENGTH.SHORT_TEXT,
      }),
    ]),
  ]
}

function checkNotWatched(field: string, video: XInput<XVideo>): (FieldIssue | null)[] {
  const filledFields = {
    firstScene: video.firstScene,
    firstLine: video.firstLine,
    productAppears: video.productAppears,
    productAtSecond: video.productAtSecond,
    captions: video.captions,
    person: video.person,
    finalCta: video.finalCta,
  }

  return [
    ...Object.entries(filledFields).map(([key, value]) =>
      checkXForbidden({ field: `${field}.${key}`, isForbidden: value !== null, options: ['null'] }),
    ),
    checkXForbidden({
      field: `${field}.beats`,
      isForbidden: video.beats.length > 0,
      options: ['[]'],
    }),
  ]
}
