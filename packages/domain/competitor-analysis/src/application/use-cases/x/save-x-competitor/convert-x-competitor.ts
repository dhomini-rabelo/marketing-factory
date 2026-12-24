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
import type {
  XCompetitorDocument,
  XPositioningClaim,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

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
    mentions: data.mentions.map((mention) => ({
      ...mention,
      url: toXThirdPartyUrl(mention.url),
      text: redactXText(mention.text, keptHandles),
      textPt: redactXOptionalText(mention.textPt, keptHandles),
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
