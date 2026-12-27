import { getXPostNumber } from '@domain/competitor-analysis/application/utils/x-url'
import {
  XMention,
  XMentionStance,
  XSignal,
  XSignalKind,
  XSignalOrigin,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

export enum XMentionGroup {
  COMPLAINTS = 'complaints',
  SWITCHES = 'switches',
  COMPARISONS = 'comparisons',
  REQUESTS = 'requests',
  PRAISE = 'praise',
  ONLY_MENTIONS = 'only_mentions',
}

const REQUEST_KINDS = [XSignalKind.QUESTION, XSignalKind.REQUEST, XSignalKind.OBJECTION]

export function getXMentionGroup(mention: XMention, signals: XSignal[]): XMentionGroup {
  const postNumber = getXPostNumber(mention.url)
  const kinds = signals
    .filter(
      (signal) =>
        signal.origin === XSignalOrigin.MENTION &&
        postNumber !== null &&
        getXPostNumber(signal.sourceUrl) === postNumber,
    )
    .map((signal) => signal.kind)
  const isComplaint = kinds.includes(XSignalKind.COMPLAINT)

  if (mention.switch && !isComplaint) {
    return XMentionGroup.SWITCHES
  }

  if (isComplaint || mention.stance === XMentionStance.CRITICISM) {
    return XMentionGroup.COMPLAINTS
  }

  if (mention.stance === XMentionStance.COMPARISON) {
    return XMentionGroup.COMPARISONS
  }

  if (kinds.some((kind) => REQUEST_KINDS.includes(kind))) {
    return XMentionGroup.REQUESTS
  }

  if (mention.stance === XMentionStance.PRAISE || kinds.includes(XSignalKind.PRAISE)) {
    return XMentionGroup.PRAISE
  }

  return XMentionGroup.ONLY_MENTIONS
}
