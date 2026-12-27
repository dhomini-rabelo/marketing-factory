import { orderXCompetitors } from '@domain/competitor-analysis/application/utils/order-x-competitors'
import {
  XCollectionStatus,
  XCompetitorData,
  XStages,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import { XRound, XRoundStatus } from '@domain/competitor-analysis/enterprise/entities/x-round'
import {
  XRoundDocument,
  XRoundDocumentKind,
  findXRoundDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export enum XMissingReason {
  NOT_SAVED = 'not_saved',
  PARTIAL = 'partial',
}

export type XMissingCompetitor = {
  name: string
  reason: XMissingReason
  stages: XStages | null
}

export type XRoundMissing = {
  competitors: XMissingCompetitor[]
  creators: XMissingReason | null
  category: XMissingReason | null
  synthesis: XMissingReason.NOT_SAVED | null
}

export type XRoundCheck = {
  status: XRoundStatus
  missing: XRoundMissing
  staleSynthesis: boolean
}

export function checkXRound(input: {
  round: XRound
  competitors: XCompetitorData[]
  documents: XRoundDocument[]
}): XRoundCheck {
  const saved = orderXCompetitors(input.round.props.expectedCompetitors, input.competitors)
  const creators = findXRoundDocument(input.documents, XRoundDocumentKind.CREATORS)
  const category = findXRoundDocument(input.documents, XRoundDocumentKind.CATEGORY)
  const synthesis = findXRoundDocument(input.documents, XRoundDocumentKind.SYNTHESIS)

  const missing: XRoundMissing = {
    competitors: listMissingCompetitors(input.round, saved),
    creators: getMissingReason(creators?.data.status),
    category: getMissingReason(category?.data.status),
    synthesis: synthesis ? null : XMissingReason.NOT_SAVED,
  }
  const isComplete =
    missing.competitors.length === 0 &&
    missing.creators === null &&
    missing.category === null &&
    missing.synthesis === null
  const readingDates = [
    ...saved.map((competitor) => competitor.props.savedAt),
    ...(creators ? [creators.savedAt] : []),
    ...(category ? [category.savedAt] : []),
  ]
  const isSynthesisStale =
    synthesis !== null && readingDates.some((savedAt) => savedAt > synthesis.savedAt)

  return {
    status: isComplete ? XRoundStatus.COMPLETE : XRoundStatus.PARTIAL,
    missing,
    staleSynthesis: isSynthesisStale,
  }
}

function listMissingCompetitors(round: XRound, saved: XCompetitorData[]): XMissingCompetitor[] {
  return round.props.expectedCompetitors.flatMap((expected) => {
    const competitor = saved.find((item) => item.props.normalizedName === expected.normalizedName)
    const reason = getMissingReason(competitor?.props.data.status)

    return reason
      ? [{ name: expected.name, reason, stages: competitor?.props.data.stages ?? null }]
      : []
  })
}

function getMissingReason(status: XCollectionStatus | undefined): XMissingReason | null {
  if (status === undefined) {
    return XMissingReason.NOT_SAVED
  }

  return status === XCollectionStatus.COMPLETE ? null : XMissingReason.PARTIAL
}
