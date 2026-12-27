import { z } from 'zod'
import {
  buildResearchSchemas,
  certainty,
  identifiedListOf,
} from '../research/research-evidence-schemas'
import { listOf, longText, shortText } from '../research/research-fields'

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
  homeMarket: 'home',
  chapterIds: ['topics', 'competitors', 'channel', 'content', 'creators', 'opportunities'],
})

const findings = identifiedListOf(findingFields)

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
    notCollected: listOf(z.strictObject({ item: longText, reason: longText })),
  }),
})

const competitors = z.strictObject({
  opening: chapterOpening,
  ownChannelUse: findings,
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
  ).optional(),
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
  competitors,
  channel,
  content,
  creators,
  opportunities,
}

export const youtubeResearchChaptersSchema = z.strictObject(youtubeResearchChapterSchemas)
