import { convertXEvidenceUrls } from '@domain/competitor-analysis/application/utils/convert-x-content'
import type {
  XEvidenceInput,
  XSynthesisInput,
} from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-input'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import type { XCompetitorData } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import type { XExpectedCompetitor } from '@domain/competitor-analysis/enterprise/entities/x-round'
import {
  XEvidenceKind,
  XRoundDocument,
  XRoundDocumentKind,
  XSignalDocumentSource,
  findXRoundDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

type ConversionContext = {
  expectedCompetitors: XExpectedCompetitor[]
  thirdPartyUrls: string[]
}

export function convertXSynthesis(input: {
  data: XSynthesisInput
  expectedCompetitors: XExpectedCompetitor[]
  competitors: XCompetitorData[]
  documents: XRoundDocument[]
}): XSynthesisInput {
  const { data, expectedCompetitors } = input
  const context = {
    expectedCompetitors,
    thirdPartyUrls: listThirdPartyUrls(input.competitors, input.documents),
  }
  const convertItem = <Item extends { evidence: XEvidenceInput[] }>(item: Item): Item => ({
    ...item,
    evidence: item.evidence.map((evidence) => convertEvidence(evidence, context)),
  })

  return {
    ...data,
    conclusions: data.conclusions.map(convertItem),
    gaps: data.gaps.map(convertItem),
    agenda: data.agenda.map(convertItem),
    avoid: data.avoid.map(convertItem),
    conversations: data.conversations.map((conversation) => ({
      ...conversation,
      url: convertUrl(conversation.url, context),
    })),
  }
}

function listThirdPartyUrls(
  competitors: XCompetitorData[],
  documents: XRoundDocument[],
): string[] {
  const creators = findXRoundDocument(documents, XRoundDocumentKind.CREATORS)
  const category = findXRoundDocument(documents, XRoundDocumentKind.CATEGORY)

  return [
    ...competitors.flatMap((competitor) => competitor.props.data.mentions),
    ...(category?.data.requests ?? []),
    ...(creators?.data.outOfFilter ?? []),
  ].map((item) => item.url)
}

function convertEvidence(evidence: XEvidenceInput, context: ConversionContext): XEvidenceInput {
  const { kind, url, source, competitor, id, key } = evidence

  if (kind === XEvidenceKind.INDICATOR) {
    return { kind, key }
  }

  if (kind === XEvidenceKind.SIGNAL) {
    return {
      kind,
      source,
      competitor: convertCompetitorName(source, competitor, context),
      id: id?.trim(),
    }
  }

  return { kind, url: url === undefined ? url : convertUrl(url, context) }
}

function convertCompetitorName(
  source: string | undefined,
  competitor: string | null | undefined,
  context: ConversionContext,
): string | null {
  if (source !== XSignalDocumentSource.COMPETITOR || !competitor) {
    return competitor ?? null
  }

  const expected = context.expectedCompetitors.find(
    (item) => item.normalizedName === normalizeCompetitorName(competitor),
  )

  return expected?.name ?? competitor
}

function convertUrl(url: string, context: ConversionContext): string {
  return convertXEvidenceUrls([url], context.thirdPartyUrls)[0]
}
