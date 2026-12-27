import { createID } from '@domain/base'
import {
  XCompetitorData,
  XExpectedCompetitor,
  XRound,
  XRoundDocument,
  XRoundDocumentKind,
  XRoundDocumentProps,
  XTool,
  readSavedXCompetitor,
  readSavedXDocument,
} from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'

export type XRoundRecord = {
  id: string
  projectId: string
  tool: `${XTool}`
  startedAt: string
  note: string | null
  expectedCompetitors: string
  createdAt: string
}

export type XCompetitorRecord = {
  id: string
  roundId: string
  normalizedName: string
  name: string
  data: string
  savedAt: string
}

export type XDocumentRecord = {
  id: string
  roundId: string
  kind: `${XRoundDocumentKind}`
  data: string
  savedAt: string
}

export class XRoundMapper {
  static toPersistence(round: XRound): XRoundRecord {
    const { props } = round

    return {
      id: round.id.toValue(),
      projectId: props.projectId.toValue(),
      tool: props.tool,
      startedAt: props.startedAt,
      note: props.note,
      expectedCompetitors: JSON.stringify(props.expectedCompetitors),
      createdAt: props.createdAt.toISOString(),
    }
  }

  static toDomain(record: XRoundRecord): XRound {
    return XRound.reference(createID(record.id), {
      projectId: createID(record.projectId),
      tool: toEnumMember(XTool, record.tool),
      startedAt: record.startedAt,
      note: record.note,
      expectedCompetitors: JSON.parse(record.expectedCompetitors) as XExpectedCompetitor[],
      createdAt: new Date(record.createdAt),
    })
  }

  static competitorToPersistence(competitor: XCompetitorData): XCompetitorRecord {
    const { props } = competitor

    return {
      id: competitor.id.toValue(),
      roundId: props.roundId.toValue(),
      normalizedName: props.normalizedName,
      name: props.name,
      data: JSON.stringify(props.data),
      savedAt: props.savedAt.toISOString(),
    }
  }

  static competitorToDomain(record: XCompetitorRecord): XCompetitorData {
    return XCompetitorData.reference(createID(record.id), {
      roundId: createID(record.roundId),
      name: record.name,
      normalizedName: record.normalizedName,
      data: readSavedXCompetitor(JSON.parse(record.data)),
      savedAt: new Date(record.savedAt),
    })
  }

  static documentToPersistence(document: XRoundDocument): XDocumentRecord {
    const { props } = document

    return {
      id: document.id.toValue(),
      roundId: props.roundId.toValue(),
      kind: props.kind,
      data: JSON.stringify(props.data),
      savedAt: props.savedAt.toISOString(),
    }
  }

  static documentToDomain(record: XDocumentRecord): XRoundDocument {
    const kind = toEnumMember(XRoundDocumentKind, record.kind)

    return XRoundDocument.reference(createID(record.id), {
      roundId: createID(record.roundId),
      kind,
      data: readSavedXDocument(kind, JSON.parse(record.data)),
      savedAt: new Date(record.savedAt),
    } as XRoundDocumentProps)
  }
}
