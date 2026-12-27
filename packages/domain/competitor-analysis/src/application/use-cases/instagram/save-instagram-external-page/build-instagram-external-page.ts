import { ID } from '@domain/base'
import type {
  InstagramExternalFactDelivery,
  InstagramExternalPageDelivery,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-external-page/instagram-external-page-delivery'
import type {
  InstagramExternalFact,
  InstagramExternalPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

export function buildInstagramExternalPage(input: {
  collectionId: ID
  delivery: InstagramExternalPageDelivery
}): InstagramExternalPage {
  const { collectionId, delivery } = input

  return {
    collectionId,
    url: delivery.url.trim(),
    readAt: new Date(delivery.readAt),
    kind: delivery.kind,
    publisher: toFilledText(delivery.publisher),
    unavailableReason: toFilledText(delivery.unavailableReason),
    facts: delivery.facts.map(buildFact),
    notMeasured: delivery.notMeasured ?? {},
  }
}

function buildFact(fact: InstagramExternalFactDelivery): InstagramExternalFact {
  return {
    id: fact.id,
    statement: fact.statement,
    excerpt: fact.excerpt,
    excerptKind: fact.excerptKind,
    figure: fact.figure ?? null,
    sample: fact.sample ?? null,
    publishedAt: fact.publishedAt ?? null,
    market: fact.market ?? null,
    isSelfDeclared: fact.isSelfDeclared ?? null,
    questionIds: [...new Set(fact.questionIds)],
  }
}

function toFilledText(value: string | null | undefined): string | null {
  return value?.trim() ? value : null
}
