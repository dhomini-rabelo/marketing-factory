import { z } from 'zod'
import { day, language, listOf, longText, shortText, webUrl } from './research-fields'

export const certainty = z.enum(['high', 'medium', 'low'])

const partialDate = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/)

function buildEvidenceFields<Market extends z.ZodType>(evidenceMarket: Market) {
  return z.strictObject({
    kind: z.enum(['video', 'comment', 'page', 'sample_count']),
    text: longText,
    isLiteral: z.boolean(),
    language,
    translation: longText.nullable(),
    sourceName: shortText,
    url: webUrl.nullable(),
    method: longText.nullable(),
    publishedAt: partialDate.nullable(),
    readAt: day,
    market: evidenceMarket,
    isInterested: z.boolean(),
    warnings: listOf(z.enum(['search_only', 'unverified_quote', 'approximate_date', 'market_from_language'])),
  })
}

type CheckedEvidence = {
  kind: string
  url: string | null
  method: string | null
  isLiteral: boolean
  language: string
  translation: string | null
  text: string
}

function checkEvidence(evidence: CheckedEvidence, context: z.RefinementCtx) {
  const isSampleCount = evidence.kind === 'sample_count'
  const hasUrl = evidence.url !== null
  const needsTranslation = evidence.isLiteral && evidence.language !== 'pt'
  const isComment = evidence.kind === 'comment'

  function refuse(field: 'url' | 'method' | 'translation' | 'text', message: string) {
    context.addIssue({ code: 'custom', path: [field], message })
  }

  if (isSampleCount && hasUrl) refuse('url', 'sample_count does not take a url')
  if (!isSampleCount && !hasUrl) refuse('url', 'url is required unless kind is sample_count')
  if (isSampleCount && evidence.method === null) refuse('method', 'method is required for sample_count')
  if (needsTranslation && evidence.translation === null) {
    refuse('translation', 'translation is required for a literal text that is not in Portuguese')
  }
  if (isComment && evidence.text.includes('@')) refuse('text', 'a comment cannot carry a profile handle')
  if (isComment && evidence.translation?.includes('@')) {
    refuse('translation', 'a comment cannot carry a profile handle')
  }
}

type EvidenceMarkets<Home extends string> = {
  homeMarket: Home
  chapterIds: readonly [string, ...string[]]
}

export function buildResearchSchemas<Home extends string, const ChapterIds extends readonly [string, ...string[]]>(
  input: EvidenceMarkets<Home> & { chapterIds: ChapterIds },
) {
  const studyMarket = z.enum([input.homeMarket, 'abroad'])
  const evidenceMarket = z.enum([input.homeMarket, 'abroad', 'unstated'])
  const chapterId = z.enum(input.chapterIds)
  const evidenceFields = buildEvidenceFields(evidenceMarket)
  const studyEvidence = evidenceFields.superRefine(checkEvidence)
  const chapterEvidence = evidenceFields.extend({ chapterId }).superRefine(checkEvidence)
  const requiredEvidences = listOf(studyEvidence).min(1)

  const claim = z.strictObject({ text: longText, evidences: listOf(studyEvidence) })
  const provenClaim = z.strictObject({ text: longText, evidences: requiredEvidences })

  const chapterOpening = z.strictObject({
    question: shortText,
    answers: z.strictObject({ [input.homeMarket]: longText, abroad: longText } as Record<
      Home | 'abroad',
      typeof longText
    >),
    certainty,
    certaintyReason: longText,
    unknowns: listOf(z.strictObject({ item: longText, searchedIn: longText })),
  })

  const findingFields = z.strictObject({
    id: shortText,
    tag: shortText.nullable(),
    title: shortText,
    reach: shortText.nullable(),
    market: evidenceMarket,
    certainty,
    counterpoint: longText.nullable(),
    evidences: requiredEvidences,
  })

  return {
    studyMarket,
    evidenceMarket,
    studyEvidence,
    chapterEvidence,
    requiredEvidences,
    claim,
    provenClaim,
    chapterOpening,
    findingFields,
  }
}

export function identifiedListOf<Item extends z.ZodType<{ id: string }>>(item: Item) {
  return listOf(item).superRefine((items, context) => {
    const seen = new Set<string>()

    items.forEach(({ id }, index) => {
      if (seen.has(id)) context.addIssue({ code: 'custom', path: [index, 'id'], message: `repeated id: ${id}` })
      seen.add(id)
    })
  })
}
