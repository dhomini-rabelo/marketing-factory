import { orderXCompetitors } from '@domain/competitor-analysis/application/utils/order-x-competitors'
import type { XCompetitorData } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import type { XExpectedCompetitor } from '@domain/competitor-analysis/enterprise/entities/x-round'
import {
  XRoundDocument,
  XRoundDocumentKind,
  findXRoundDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export function normalizeXSignalTopic(topic: string): string {
  return topic.trim().toLowerCase()
}

export function listXSignalTopics(input: {
  expectedCompetitors: XExpectedCompetitor[]
  competitors: XCompetitorData[]
  documents: XRoundDocument[]
}): string[] {
  const creators = findXRoundDocument(input.documents, XRoundDocumentKind.CREATORS)
  const category = findXRoundDocument(input.documents, XRoundDocumentKind.CATEGORY)
  const signals = [
    ...orderXCompetitors(input.expectedCompetitors, input.competitors).flatMap(
      (competitor) => competitor.props.data.signals,
    ),
    ...(creators?.data.signals ?? []),
    ...(category?.data.signals ?? []),
  ]
  const topics = new Map<string, string>()

  for (const signal of signals) {
    const normalizedTopic = normalizeXSignalTopic(signal.topic)

    if (!topics.has(normalizedTopic)) {
      topics.set(normalizedTopic, signal.topic.trim())
    }
  }

  return [...topics.values()]
}
