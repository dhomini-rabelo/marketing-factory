import { ID } from '@domain/base'
import { normalizeInstagramSubject } from '@domain/competitor-analysis/application/utils/normalize-instagram-subject'
import { toFilledText } from '@domain/competitor-analysis/application/utils/to-filled-text'
import type {
  InstagramExternalFactDelivery,
  InstagramExternalPageDelivery,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-external-page/instagram-external-page-delivery'
import type {
  InstagramExternalFact,
  InstagramExternalFactBrand,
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
    figure: toFilledText(fact.figure),
    sample: toFilledText(fact.sample),
    publishedAt: toFilledText(fact.publishedAt),
    market: fact.market ?? null,
    isSelfDeclared: fact.isSelfDeclared ?? null,
    questionIds: [...new Set(fact.questionIds)],
    brand: buildBrand(fact.brand ?? null),
    subject: buildSubject(fact.subject),
    subjectMentions: fact.subjectMentions ?? null,
  }
}

function buildSubject(subject: string | null | undefined): string | null {
  const filled = toFilledText(subject)

  return filled && normalizeInstagramSubject(filled)
}

function buildBrand(brand: InstagramExternalFactBrand | null): InstagramExternalFactBrand | null {
  return brand && { competitorId: brand.competitorId, fields: [...new Set(brand.fields)] }
}
