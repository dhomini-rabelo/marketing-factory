import type { XIndicator } from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import { toXReferenceKey } from '@domain/competitor-analysis/application/utils/x-url'
import type { XSynthesisReferences } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-references'
import {
  XCompetitorData,
  XSpeakerInterest,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XRoundDocument,
  XRoundDocumentKind,
  XSignalDocumentSource,
  findXRoundDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export function listXSynthesisReferences(input: {
  competitors: XCompetitorData[]
  documents: XRoundDocument[]
  indicators: XIndicator[]
}): XSynthesisReferences {
  const creators = findXRoundDocument(input.documents, XRoundDocumentKind.CREATORS)?.data
  const category = findXRoundDocument(input.documents, XRoundDocumentKind.CATEGORY)?.data
  const competitorDocuments = input.competitors.map((competitor) => competitor.props.data)
  const posts = competitorDocuments.flatMap((document) => document.posts)
  const personPosts = competitorDocuments.flatMap((document) =>
    document.representatives.flatMap((representative) => representative.posts),
  )
  const categoryPosts = [...(category?.posts ?? []), ...(category?.requests ?? [])]
  const videos = creators?.creators.flatMap((creator) => creator.videos) ?? []
  const mentions = competitorDocuments.flatMap((document) => document.mentions)

  const quotableMentions = mentions.filter(
    (mention) => mention.speaker?.interest === XSpeakerInterest.NONE_DECLARED,
  )

  return {
    postKeys: toUrlKeys(posts),
    personPostKeys: toUrlKeys(personPosts),
    categoryPostKeys: toUrlKeys(categoryPosts),
    videoKeys: toUrlKeys(videos),
    mentionKeys: toUrlKeys(mentions),
    quotableMentionKeys: toUrlKeys(quotableMentions),
    competitorSignalIds: new Map(
      input.competitors.map((competitor) => [
        competitor.props.normalizedName,
        toSignalIds(competitor.props.data.signals),
      ]),
    ),
    documentSignalIds: {
      [XSignalDocumentSource.CREATORS]: toSignalIds(creators?.signals ?? []),
      [XSignalDocumentSource.CATEGORY]: toSignalIds(category?.signals ?? []),
    },
    indicatorKeys: new Set(
      input.indicators
        .filter((indicator) => indicator.value !== null)
        .map((indicator) => indicator.key),
    ),
  }
}

function toUrlKeys(items: { url: string }[]): Set<string> {
  return new Set(items.map((item) => toXReferenceKey(item.url)))
}

function toSignalIds(signals: { id: string }[]): Set<string> {
  return new Set(signals.map((signal) => signal.id.trim()))
}
