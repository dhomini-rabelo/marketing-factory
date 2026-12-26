import { z } from 'zod'
import { MARKET_CHAPTER_IDS, MarketChapterId } from '@domain/competitor-analysis'
import { marketResearchChapterSchemas } from '@infra/http/routes/market-research/market-research-chapters-schemas'
import { day, shortText } from '@infra/http/routes/research/research-fields'

const homeMarket = z.strictObject({ name: shortText, language: shortText, currency: shortText })

export const marketResearchParamsSchema = z.object({ id: z.string() })

export const marketResearchChapterParamsSchema = z.object({
  id: z.string(),
  chapterId: z.enum(MARKET_CHAPTER_IDS),
})

export function marketResearchChapterBodySchema(chapterId: MarketChapterId) {
  return z.strictObject({
    researchedAt: day,
    homeMarket,
    data: marketResearchChapterSchemas[chapterId],
  })
}
