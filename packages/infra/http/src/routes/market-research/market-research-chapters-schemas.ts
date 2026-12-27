import { z } from 'zod'
import { buildResearchSchemas, certainty, identifiedListOf } from '../research/research-evidence-schemas'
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
} = buildResearchSchemas({ homeMarket: 'home', chapterIds: ['market', 'customers', 'competitors'] })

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
  crossReading: identifiedListOf(
    z.strictObject({
      id: shortText,
      pain: longText,
      market: studyMarket,
      customers: claim,
      promisedBy: claim,
      criticized: claim,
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
  reading: z.strictObject({
    pagesOpened: count,
    webSearches: count,
    note: longText.nullable(),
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
      localLanguage: longText,
      limit: longText,
      evidences: requiredEvidences,
    }),
  ),
  rules: identifiedListOf(
    z.strictObject({
      id: shortText,
      subject: z.enum(['product_use', 'advertising']),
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
  homePresence: listOf(
    z.strictObject({
      brand: shortText,
      site: claim,
      localPrice: claim,
      localLanguage: claim,
      localCustomer: claim,
    }),
  ),
  criticisms: identifiedListOf(findingFields.extend({ brands })),
  otherBrands: identifiedListOf(
    z.strictObject({ id: shortText, name: shortText, role: longText, evidences: requiredEvidences }),
  ),
})

export const marketResearchChapterSchemas = { summary, market, customers, competitors }
