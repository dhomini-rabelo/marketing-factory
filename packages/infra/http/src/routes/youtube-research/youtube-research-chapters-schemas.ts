import { z } from 'zod'
import {
  buildResearchSchemas,
  certainty,
  identifiedListOf,
} from '../research/research-evidence-schemas'
import { count, listOf, longText, shortText } from '../research/research-fields'

const {
  studyMarket,
  evidenceMarket,
  studyEvidence,
  chapterEvidence,
  requiredEvidences,
  claim,
  provenClaim,
  chapterOpening,
  findingFields,
} = buildResearchSchemas({
  homeMarket: 'brazil',
  chapterIds: [
    'summary', 'market', 'customers', 'competitors', 'channel', 'content', 'creators', 'opportunities',
  ],
})

const findings = identifiedListOf(findingFields)
const brands = listOf(shortText)

const markets = z
  .array(studyMarket)
  .min(1)
  .max(2)
  .refine((values) => new Set(values).size === values.length, 'markets cannot repeat')

const summary = z.strictObject({
  opening: chapterOpening,
  conclusions: identifiedListOf(
    z.strictObject({
      id: shortText,
      text: longText,
      markets,
      certainty,
      evidences: listOf(chapterEvidence).min(1),
    }),
  ),
  reading: z.strictObject({
    pagesOpened: count,
    webSearches: count,
    notCollected: listOf(z.strictObject({ item: longText, reason: longText })),
  }),
})

const market = z.strictObject({
  opening: chapterOpening,
  usage: findings,
  sizes: identifiedListOf(
    z.strictObject({
      id: shortText,
      scope: longText,
      baseYear: shortText,
      value: shortText,
      projection: longText.nullable(),
      growth: longText.nullable(),
      evidence: studyEvidence,
    }),
  ),
  alternatives: identifiedListOf(
    z.strictObject({
      id: shortText,
      name: shortText,
      feature: longText,
      plan: longText,
      portuguese: longText,
      limit: longText,
      evidences: requiredEvidences,
    }),
  ),
  rules: identifiedListOf(
    z.strictObject({
      id: shortText,
      subject: z.enum(['recording', 'creator_advertising']),
      point: longText,
      origin: z.enum(['law', 'court', 'official_guide', 'third_party']),
      market: evidenceMarket,
      evidence: studyEvidence,
    }),
  ),
})

const customers = z.strictObject({
  opening: chapterOpening,
  situations: findings,
  goals: findings,
  barriers: findings,
  praises: findings,
  stages: findings,
  questions: findings,
  vocabulary: identifiedListOf(
    z.strictObject({
      id: shortText,
      expression: shortText,
      market: studyMarket,
      usedBy: z.enum(['customer', 'brand', 'press']),
      reveals: longText,
      reach: shortText.nullable(),
      evidence: studyEvidence,
    }),
  ),
})

const competitors = z.strictObject({
  opening: chapterOpening,
  profiles: listOf(
    z.strictObject({
      brand: shortText,
      promise: claim,
      audience: claim,
      highlights: claim,
      proof: claim,
      callToAction: claim,
      changes: claim,
      difference: claim,
      pricing: claim,
    }),
  ),
  promises: identifiedListOf(
    z.strictObject({
      id: shortText,
      promise: longText,
      reach: z.enum(['all', 'several', 'one', 'none']),
      brands,
      evidences: requiredEvidences,
    }),
  ),
  brazil: listOf(
    z.strictObject({
      brand: shortText,
      site: claim,
      priceInReais: claim,
      transcription: claim,
      brazilianCustomer: claim,
    }),
  ),
  criticisms: identifiedListOf(findingFields.extend({ brands })),
  ownChannelUse: findings,
  otherBrands: identifiedListOf(
    z.strictObject({ id: shortText, name: shortText, role: longText, evidences: requiredEvidences }),
  ),
})

const channel = z.strictObject({
  opening: chapterOpening,
  influence: findings,
  measures: identifiedListOf(
    z.strictObject({
      id: shortText,
      topic: shortText,
      finding: longText,
      sample: longText.nullable(),
      measuredBy: shortText,
      doesNotProve: longText,
      evidence: studyEvidence,
    }),
  ),
  searchOccupation: findings,
  cases: identifiedListOf(
    z.strictObject({
      id: shortText,
      company: shortText,
      measured: longText,
      forBusinesses: z.enum(['yes', 'no', 'unstated']),
      toldBy: shortText,
      evidence: studyEvidence,
    }),
  ),
})

const content = z.strictObject({
  opening: chapterOpening,
  construction: findings,
  themes: identifiedListOf(
    z.strictObject({
      id: shortText,
      theme: shortText,
      direction: z.enum(['growing', 'falling', 'saturated', 'unclear']),
      market: evidenceMarket,
      reading: longText,
      certainty,
      evidences: requiredEvidences,
    }),
  ),
  formats: findings,
})

const creators = z.strictObject({
  opening: chapterOpening,
  types: findings,
  earnings: findings,
  payments: identifiedListOf(
    z.strictObject({
      id: shortText,
      payer: shortText,
      network: shortText,
      value: shortText,
      rule: longText,
      market: evidenceMarket,
      evidence: studyEvidence,
    }),
  ),
})

const opportunities = z.strictObject({
  opening: chapterOpening,
  crossReading: identifiedListOf(
    z.strictObject({
      id: shortText,
      pain: longText,
      market: studyMarket,
      customers: claim,
      promisedBy: claim,
      criticized: claim,
      content: claim,
      suggests: longText,
      doesNotProve: longText,
    }),
  ),
  spaces: identifiedListOf(
    z.strictObject({
      id: shortText,
      title: shortText,
      pain: longText,
      market: studyMarket,
      missing: z.enum(['promise', 'content', 'answer']),
      proof: provenClaim,
      counterproof: claim,
      certainty,
      certaintyReason: longText,
      searchedIn: longText,
      wouldConfirm: longText,
    }),
  ),
})

export const youtubeResearchChapterSchemas = {
  summary,
  market,
  customers,
  competitors,
  channel,
  content,
  creators,
  opportunities,
}

export const youtubeResearchChaptersSchema = z.strictObject(youtubeResearchChapterSchemas)
