import type { XIndicator } from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import { normalizeXHandle } from '@domain/competitor-analysis/application/utils/x-handles'
import { toXReferenceKey } from '@domain/competitor-analysis/application/utils/x-url'
import type { XSynthesisReferences } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-references'
import type { XCompetitorData } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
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
  const posts = competitorDocuments.flatMap((document) => [
    ...document.posts,
    ...document.representatives.flatMap((representative) => representative.posts),
  ])
  const videos = creators?.creators.flatMap((creator) => creator.videos) ?? []
  const mentions = competitorDocuments.flatMap((document) => document.mentions)

  return {
    postKeys: toUrlKeys(posts),
    videoKeys: toUrlKeys(videos),
    mentionKeys: toUrlKeys(mentions),
    conversationKeys: toUrlKeys([...mentions, ...(category?.requests ?? [])]),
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
    creatorHandles: new Set(
      creators?.creators.map((creator) => normalizeXHandle(creator.handle)) ?? [],
    ),
  }
}

function toUrlKeys(items: { url: string }[]): Set<string> {
  return new Set(items.map((item) => toXReferenceKey(item.url)))
}

function toSignalIds(signals: { id: string }[]): Set<string> {
  return new Set(signals.map((signal) => signal.id.trim()))
}
