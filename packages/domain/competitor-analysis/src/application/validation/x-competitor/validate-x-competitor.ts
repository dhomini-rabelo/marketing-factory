import { FieldIssue } from '@domain/projects'
import { getXPostNumber } from '@domain/competitor-analysis/application/utils/x-url'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { validateFieldIssues } from '@domain/competitor-analysis/application/validation/field-issues'
import {
  checkXCoverage,
  checkXProfile,
  checkXReadings,
  checkXStages,
} from '@domain/competitor-analysis/application/validation/x-competitor/collection'
import { checkXEvents } from '@domain/competitor-analysis/application/validation/x-competitor/events'
import { checkXNarrative } from '@domain/competitor-analysis/application/validation/x-competitor/findings'
import {
  checkXMentionSearches,
  checkXMentions,
} from '@domain/competitor-analysis/application/validation/x-competitor/mentions'
import {
  checkXPosts,
  checkXThemes,
} from '@domain/competitor-analysis/application/validation/x-competitor/posts'
import { checkXRepresentatives } from '@domain/competitor-analysis/application/validation/x-competitor/representatives'
import { checkXLimits } from '@domain/competitor-analysis/application/validation/x-limits'
import { checkXSignals } from '@domain/competitor-analysis/application/validation/x-signals'
import { checkXForbidden } from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXDateTime } from '@domain/competitor-analysis/application/validation/x-round'
import {
  XCompetitorDocument,
  XSignal,
  XSignalOrigin,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_SIGNALS = 222

export function validateXCompetitor(input: {
  data: XInput<XCompetitorDocument>
  topicsInUse: string[]
}): void {
  const { data, topicsInUse } = input

  validateFieldIssues([
    checkXDateTime({ field: 'collectedAt', value: data.collectedAt }),
    ...checkXStages(data),
    ...checkXProfile(data.profile),
    ...checkXReadings(data),
    ...checkXCoverage(data),
    ...checkXThemes(data.themes),
    ...checkXPosts(data),
    ...checkXSignals({
      signals: data.signals,
      allowedOrigins: [XSignalOrigin.REPLY, XSignalOrigin.MENTION],
      topicsInUse,
      maxItems: MAX_SIGNALS,
      isKnownSource: makeSourceMatcher(data),
    }),
    ...checkPersonSignals(data),
    ...checkXMentions(data),
    ...checkXMentionSearches(data),
    ...checkXEvents(data),
    ...checkXNarrative(data),
    ...checkXRepresentatives(data),
    ...checkXLimits(data.limits),
  ])
}

function makeSourceMatcher(data: XInput<XCompetitorDocument>) {
  const postNumbers = new Set(data.posts.map((post) => getXPostNumber(post.url)))
  const personPostNumbers = listPersonPostNumbers(data)
  const mentionNumbers = new Set(data.mentions.map((mention) => getXPostNumber(mention.url)))

  return (signal: XInput<XSignal>): boolean => {
    const number = getXPostNumber(signal.sourceUrl)

    return signal.origin === XSignalOrigin.REPLY
      ? postNumbers.has(number) || personPostNumbers.has(number)
      : mentionNumbers.has(number)
  }
}

function listPersonPostNumbers(data: XInput<XCompetitorDocument>) {
  return new Set(
    data.representatives.flatMap((representative) =>
      representative.posts.map((post) => getXPostNumber(post.url)),
    ),
  )
}

function checkPersonSignals(data: XInput<XCompetitorDocument>): (FieldIssue | null)[] {
  const postNumbers = new Set(data.posts.map((post) => getXPostNumber(post.url)))
  const personPostNumbers = listPersonPostNumbers(data)

  return data.signals.map((signal, index) => {
    const number = getXPostNumber(signal.sourceUrl)
    const isFromPerson = !postNumbers.has(number) && personPostNumbers.has(number)

    return checkXForbidden({
      field: `signals[${index}].brandReplied`,
      isForbidden:
        signal.origin === XSignalOrigin.REPLY && isFromPerson && signal.brandReplied !== null,
      options: ['null'],
    })
  })
}
