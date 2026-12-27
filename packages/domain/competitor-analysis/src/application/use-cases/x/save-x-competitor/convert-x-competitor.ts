import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  convertXEvidenceUrls,
  convertXSignals,
  convertXSummary,
  redactXOptionalText,
  redactXText,
} from '@domain/competitor-analysis/application/utils/convert-x-content'
import { listXCompetitorHandles } from '@domain/competitor-analysis/application/utils/x-handles'
import { toXThirdPartyUrl } from '@domain/competitor-analysis/application/utils/x-url'
import {
  XBrandResponseAuthor,
  XCompetitorDocument,
  XPositioningClaim,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

type Mention = XInput<XCompetitorDocument>['mentions'][number]
type ReplyTo = NonNullable<XInput<XCompetitorDocument>['posts'][number]['replyTo']>
type BrandResponse = NonNullable<Mention['brandResponse']>

export function convertXCompetitor(input: {
  data: XInput<XCompetitorDocument>
  savedDocuments: XCompetitorDocument[]
}): XInput<XCompetitorDocument> {
  const { data, savedDocuments } = input
  const keptHandles = listXCompetitorHandles([...savedDocuments, data])
  const mentionUrls = data.mentions.map((mention) => mention.url)
  const convertClaim = (claim: XInput<XPositioningClaim> | null) =>
    claim && {
      ...claim,
      evidenceUrls: convertXEvidenceUrls(claim.evidenceUrls, mentionUrls),
    }

  return {
    ...data,
    posts: data.posts.map((post) => ({
      ...post,
      replyTo: post.replyTo && convertReplyTo(post.replyTo, keptHandles),
    })),
    mentions: data.mentions.map((mention) => convertMention(mention, keptHandles)),
    events: data.events.map((event) => ({
      ...event,
      title: redactXText(event.title, keptHandles),
      evidenceUrls: convertXEvidenceUrls(event.evidenceUrls, mentionUrls),
    })),
    signals: convertXSignals(data.signals, keptHandles),
    positioning: {
      promise: convertClaim(data.positioning.promise),
      audience: convertClaim(data.positioning.audience),
      proof: convertClaim(data.positioning.proof),
      difference: convertClaim(data.positioning.difference),
    },
    summary: convertXSummary(data.summary, mentionUrls),
  }
}

function convertReplyTo(replyTo: ReplyTo, keptHandles: Set<string>): ReplyTo {
  return {
    ...replyTo,
    url: toXThirdPartyUrl(replyTo.url),
    text: redactXOptionalText(replyTo.text, keptHandles),
    textPt: redactXOptionalText(replyTo.textPt, keptHandles),
  }
}

function convertMention(mention: Mention, keptHandles: Set<string>): Mention {
  const { speaker, brandResponse } = mention
  const change = mention.switch

  return {
    ...mention,
    url: toXThirdPartyUrl(mention.url),
    text: redactXText(mention.text, keptHandles),
    textPt: redactXOptionalText(mention.textPt, keptHandles),
    speaker: speaker && {
      ...speaker,
      evidence: redactXOptionalText(speaker.evidence, keptHandles),
    },
    switch: change && {
      ...change,
      from: redactXText(change.from, keptHandles),
      to: redactXOptionalText(change.to, keptHandles),
      reason: redactXOptionalText(change.reason, keptHandles),
    },
    brandResponse: brandResponse && convertBrandResponse(brandResponse, keptHandles),
  }
}

function convertBrandResponse(response: BrandResponse, keptHandles: Set<string>): BrandResponse {
  const isFromPerson = response.by === XBrandResponseAuthor.PERSON

  return {
    ...response,
    url: isFromPerson && response.url ? toXThirdPartyUrl(response.url) : response.url,
    text: redactXOptionalText(response.text, keptHandles),
    textPt: redactXOptionalText(response.textPt, keptHandles),
  }
}
